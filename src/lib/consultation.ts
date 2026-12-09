/**
 * Conversation state for the assistant.
 *
 * A frightened person does not speak in complete, isolated questions. They say
 * "my father is dizzy", then "he is also sweating", then "no, not dizzy, he
 * collapsed". Each turn only makes sense with the ones before it.
 *
 * This module folds the visible conversation into one state:
 *  - which person is being discussed (and keeps different people apart)
 *  - the symptoms established so far for that person
 *  - onset, severity and warning signs, updated as new turns arrive
 *  - corrections that retract an earlier symptom
 *  - questions already asked, so none is asked twice
 *  - what is still missing, and the single most useful next question
 *
 * It is pure and synchronous. The deterministic triage engine remains the
 * safety floor: the folded state can raise the level, never lower it.
 */
import {
  classifyEmergency,
  combineTriage,
  type TriageLanguage,
  type TriageLevel,
  type TriageResult,
} from "./triage";
import {
  askedFromAssistantText,
  followUpFor,
  missingInformation,
  riskLevelOf,
  summaryOf,
  understand,
  type FollowUp,
  type Intent,
  type MissingId,
  type NextAction,
  type Onset,
  type PersonId,
  type PersonMention,
  type Severity,
  type SpeechCorrection,
  type SymptomFinding,
  type Understanding,
} from "./understanding";

export interface ConsultationTurn {
  role: "user" | "assistant";
  text: string;
}

interface Bucket {
  person: PersonMention;
  symptoms: SymptomFinding[];
  onset: Onset;
  severity: Severity;
  text: string;
  triage: TriageResult;
  level: TriageLevel;
}

export interface Consultation {
  /** The person the current statement is about. */
  activePerson: PersonMention | null;
  /** Distinct people named in this consultation. */
  people: PersonMention[];
  symptoms: SymptomFinding[];
  onset: Onset;
  duration: string | null;
  severity: Severity;
  language: TriageLanguage;
  redFlags: string[];
  /** Level for the current person/situation. */
  level: TriageLevel;
  /** Highest level seen anywhere in this conversation. */
  sessionLevel: TriageLevel;
  triage: TriageResult;
  uncertain: boolean;
  intent: Intent;
  nextAction: NextAction;
  missing: MissingId[];
  followUp: FollowUp | null;
  /** Question ids already asked, including the returned follow-up. */
  asked: string[];
  summary: string;
  /** The active person's own words, for guide retrieval. */
  searchText: string;
  confidence: number;
  corrections: SpeechCorrection[];
  understanding: Understanding;
  /** True when this turn switched to a different person. */
  newPerson: boolean;
  turns: number;
}

const NOBODY: PersonMention = {
  id: "unknown",
  label: "someone",
  pronoun: null,
  explicit: false,
  confidence: 0.2,
};

function bucketFor(
  buckets: Map<PersonId, Bucket>,
  person: PersonMention | null,
): Bucket {
  const key = person?.id ?? "unknown";
  const existing = buckets.get(key);
  if (existing) return existing;
  const created: Bucket = {
    person: person ?? NOBODY,
    symptoms: [],
    onset: "unknown",
    severity: "unknown",
    text: "",
    triage: classifyEmergency(""),
    level: 0,
  };
  buckets.set(key, created);
  return created;
}

function mergeSymptoms(bucket: Bucket, symptoms: SymptomFinding[]) {
  const retracted = new Set(
    symptoms.filter((symptom) => symptom.negated).map((symptom) => symptom.id),
  );
  if (retracted.size) {
    bucket.symptoms = bucket.symptoms.filter((symptom) => !retracted.has(symptom.id));
  }
  for (const symptom of symptoms) {
    if (symptom.negated) continue;
    const existing = bucket.symptoms.find((entry) => entry.id === symptom.id);
    if (!existing) {
      bucket.symptoms.push({ ...symptom });
      continue;
    }
    // A later definite report replaces an earlier hedge; never the reverse.
    if (existing.certainty === "uncertain" && symptom.certainty === "reported") {
      existing.certainty = "reported";
    }
  }
}

export interface BuildConsultationOptions {
  /** Question ids the client already recorded. */
  asked?: string[];
  /** Language for the follow-up question. */
  replyLanguage?: "en" | "hi";
}

/**
 * Fold the visible conversation and the current question into one state.
 *
 * Only user turns carry facts. Assistant turns are read for the questions they
 * already asked, so the next question is never a repeat.
 */
export function buildConsultation(
  history: ConsultationTurn[],
  question: string,
  options: BuildConsultationOptions = {},
): Consultation {
  const asked = new Set(options.asked ?? []);
  for (const turn of history) {
    if (turn.role !== "assistant") continue;
    for (const id of askedFromAssistantText(turn.text)) asked.add(id);
  }

  const buckets = new Map<PersonId, Bucket>();
  const people: PersonMention[] = [];
  const corrections: SpeechCorrection[] = [];
  let active: PersonMention | null = null;
  let newPerson = false;

  const consume = (text: string) => {
    const understanding = understand(text, {
      activePerson: active,
      asked: [...asked],
      replyLanguage: options.replyLanguage,
    });
    corrections.push(...understanding.corrections);

    if (understanding.person?.explicit) {
      const candidate = understanding.person;
      if (!active || active.id !== candidate.id) {
        newPerson = people.length > 0;
        // Questions asked about a different person do not apply to this one.
        if (newPerson) asked.clear();
        active = candidate;
      } else {
        active = { ...active, pronoun: candidate.pronoun, label: candidate.label };
      }
    } else if (understanding.person && !active) {
      active = understanding.person;
    }
    if (active && !people.some((person) => person.id === active!.id)) people.push(active);

    const bucket = bucketFor(buckets, active);
    mergeSymptoms(bucket, understanding.symptoms);
    if (understanding.onset !== "unknown") bucket.onset = understanding.onset;
    if (understanding.severity !== "unknown") bucket.severity = understanding.severity;
    bucket.text = `${bucket.text}\n${understanding.normalised}`.trim().slice(-1400);
    return understanding;
  };

  let current = understand("", { replyLanguage: options.replyLanguage });
  let turns = 0;
  for (const turn of history) {
    if (turn.role !== "user" || !turn.text.trim()) continue;
    current = consume(turn.text);
    turns += 1;
  }
  current = consume(question);
  turns += 1;

  // Recompute each person from their own words only, so two people's symptoms
  // can never form one emergency.
  let sessionLevel: TriageLevel = 0;
  for (const bucket of buckets.values()) {
    bucket.triage = combineTriage(classifyEmergency(bucket.text), riskLevelOf(bucket.symptoms));
    bucket.level = bucket.triage.level;
    if (bucket.level > sessionLevel) sessionLevel = bucket.level;
  }

  const activeBucket = bucketFor(buckets, active);
  // The safety floor for the whole consultation is the most urgent person
  // discussed. Switching to a second person must not erase the first person's
  // emergency from the answer.
  const triage = combineTriage(activeBucket.triage, sessionLevel);
  const level = activeBucket.level;

  const missing = missingInformation({
    level,
    symptoms: activeBucket.symptoms,
    person: active,
    onset: activeBucket.onset,
    severity: activeBucket.severity,
    text: activeBucket.text,
  });
  const followUp =
    triage.level >= 3 ? null : followUpFor(missing, [...asked], options.replyLanguage);
  if (followUp) asked.add(followUp.id);

  return {
    activePerson: active,
    people,
    symptoms: activeBucket.symptoms,
    onset: activeBucket.onset,
    duration: current.duration,
    severity: activeBucket.severity,
    language: current.language,
    redFlags: triage.redFlags,
    level,
    sessionLevel,
    triage,
    uncertain: current.uncertain,
    intent: current.intent,
    nextAction: current.nextAction,
    missing,
    followUp,
    asked: [...asked],
    summary: summaryOf({
      person: active,
      symptoms: activeBucket.symptoms,
      onset: activeBucket.onset,
      severity: activeBucket.severity,
    }),
    searchText: activeBucket.text.trim() || question,
    confidence: current.confidence,
    corrections,
    understanding: current,
    newPerson,
    turns,
  };
}
