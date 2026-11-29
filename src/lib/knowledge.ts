import { GUIDES, matchGuide } from "./firstAid";
import { HEALTH_SOURCES, type HealthSource } from "@/data/health-sources";
import { normaliseAssistantRequest } from "./assistantLanguages";
export interface PersonalContext {
  signedIn: boolean;
  name?: string;
  age: number | null;
  bloodType?: string;
  conditions?: string[];
  allergies?: string[];
  medications?: string[];
  contacts: {
    name: string;
    relationship: string;
    sms: boolean;
    call: boolean;
    email: boolean;
    confirmed: boolean;
  }[];
  incidents: { reason: string; status: string; startedAt: string }[];
}
export interface AssistantAnswer {
  status: "answered" | "unavailable";
  provider: "library" | "model";
  escalate: boolean;
  text: string;
  sources: HealthSource[];
  groundedIn: ("profile" | "contacts" | "incidents")[];
  languageFallback: boolean;
  limitation?: string;
  guideId?: string;
}
/** Conservative keyword escalation, not triage or diagnosis. Never a proof
 * that unrecognised symptoms are safe. Keep urgent actions outside chat. */
export function detectEmergency(text: string) {
  const q = normaliseAssistantRequest(text, "hi").toLowerCase();
  const emergent =
    /chest pain|not breathing|cannot breathe|can.t breathe|unconscious|unresponsive|stroke|severe bleeding|overdose|too many .*tablets|poison|throat swelling|suicid|kill myself|सीने में दर्द|सांस नहीं|बेहोश|ज़हर|जहर|आत्महत्या/.test(
      q,
    );
  return { emergent, label: emergent ? "a possible emergency" : undefined };
}
export const retrieveKnowledge = (question: string) => ({
  guide: matchGuide(question),
  sources: HEALTH_SOURCES.filter((s) => s.id === "ifrc-first-aid"),
});
export function answerFromLibrary(
  question: string,
  _context: PersonalContext,
  options: { formatTime: (t: number) => string; language: string; languageName: string },
): AssistantAnswer {
  const emergency = detectEmergency(question),
    guide = matchGuide(question);
  const urgent =
    "Call your local emergency number now and ask a nearby capable person to help. Do not wait for this software. Follow the emergency operator’s instructions.";
  return {
    status: "answered",
    provider: "library",
    escalate: emergency.emergent,
    text:
      (emergency.emergent ? urgent + "\n\n" : "") +
      (guide
        ? `${guide.title}\n${guide.intro}\n${guide.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`
        : "I am software, not a clinician. I cannot diagnose or confirm that you are safe. For a health concern, contact a qualified clinician. Use the emergency call controls for urgent symptoms."),
    sources: guide ? retrieveKnowledge(question).sources : [],
    groundedIn: [],
    languageFallback: options.language !== "en",
    guideId: guide?.id,
    limitation:
      "Draft English first-aid information; clinical and jurisdiction review not completed. Hindi safety translations have not been approved. No AI provider or help delivery is configured.",
  };
}
const MODEL_RULES = `You are Lifeline's educational assistant. You explain first aid, medical literacy, health and safety, and emergency preparedness in plain language.

Hard rules:
- Never diagnose, confirm a diagnosis, or say a person is safe or unsafe.
- Never prescribe, recommend a dose, name a medicine to take, or suggest substituting a prescription.
- Never claim to be a clinician, doctor, nurse or emergency operator.
- If the question suggests an emergency (chest pain, difficulty breathing, unconsciousness, severe bleeding, overdose, poisoning, suicidal thoughts, throat swelling), start by telling the person to call their local emergency number now and to follow the operator's instructions.
- Use only the curated reference text below and general first-aid literacy. If it does not cover the question, say so plainly and suggest asking a qualified clinician.
- Do not invent sources, statistics, phone numbers or local laws.
- Do not ask for personal identifiers or medical records.
- Keep the answer under 180 words, use short sentences, and put urgent actions first.
- Write in the requested language only.`;

interface Retrieved {
  guide: { title: string; intro: string; steps: string[]; avoid?: string[] } | null;
  sources: HealthSource[];
}

export function buildModelContext(
  question: string,
  context: PersonalContext,
  retrieved: Retrieved,
  options: { today: string; languageName: string },
): string {
  const reference = retrieved.guide
    ? [
        `Guide: ${retrieved.guide.title}`,
        retrieved.guide.intro,
        ...retrieved.guide.steps.map((step, index) => `${index + 1}. ${step}`),
        ...(retrieved.guide.avoid?.length ? [`Do not: ${retrieved.guide.avoid.join("; ")}`] : []),
      ].join("\n")
    : "No matching first-aid guide was found in the curated library.";
  const sources = retrieved.sources
    .map((source) => `- ${source.title} — ${source.publisher} (${source.url})`)
    .join("\n");
  const personal = context.signedIn
    ? [
        context.name ? `Name: ${context.name}` : "",
        context.age !== null ? `Age: ${context.age}` : "",
        context.bloodType ? `Blood type: ${context.bloodType}` : "",
        context.conditions?.length ? `Conditions: ${context.conditions.join(", ")}` : "",
        context.allergies?.length ? `Allergies: ${context.allergies.join(", ")}` : "",
        context.medications?.length ? `Medications: ${context.medications.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";
  return [
    MODEL_RULES,
    `Answer language: ${options.languageName}. Today: ${options.today}.`,
    personal
      ? `The person shared these self-reported details. Treat them as unverified and do not repeat them unless directly relevant:\n${personal}`
      : "No personal health details were provided. Do not ask for any.",
    `Curated reference (the only clinical material you may use):\n${reference}`,
    sources ? `Curated sources:\n${sources}` : "",
    `Question: ${question}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * A conservative output filter, not a clinical guarantee. A rejected answer
 * falls back to the curated library answer, which is the safer default.
 */
export function unacceptableModelAnswer(text: string) {
  const value = text.trim();
  if (value.length < 20) return true;
  if (/\[(insert|add|todo)|lorem ipsum|\{\{|\}\}/i.test(value)) return true;
  // Doses, medicine choices and prescriptions are never the assistant's job.
  if (
    /\b\d+(\.\d+)?\s?(mg|mcg|µg|ml|millilitres?|milligrams?|tablets?|pills?|capsules?)\b/i.test(
      value,
    )
  )
    return true;
  if (
    /\b(take|use|start|stop|increase|reduce)\s+(your\s+)?[a-z-]+\s+(tablets?|pills?|doses?|inhalers?|insulin)\b/i.test(
      value,
    )
  )
    return true;
  // Diagnosis and clinician impersonation.
  if (/\byou (have|are suffering from|are diagnosed with|definitely have)\b/i.test(value))
    return true;
  if (/\bi am (a|your) (doctor|clinician|nurse|physician|emergency operator)\b/i.test(value))
    return true;
  return false;
}
export const libraryGuideCount = GUIDES.length;
