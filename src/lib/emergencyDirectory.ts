import {
  EMERGENCY_DIRECTORY,
  HARYANA_ENTRY_IDS,
  type DirectoryCategoryId,
  type DirectoryEntry,
} from "@/data/emergencyDirectory";
import type { TriageResult } from "./triage";

export const SAATH_FAVOURITES_KEY = "lifeline:saath:favourites:v1";
export const SAATH_RECENTS_KEY = "lifeline:saath:recents:v1";
export const MAX_FAVOURITES = 12;
export const MAX_RECENTS = 6;

/** `tel:` link built from the digits we publish, never from free text. */
export function dialHref(entry: DirectoryEntry) {
  return `tel:${entry.dial.replace(/[^\d+]/g, "")}`;
}

function normalise(value: string) {
  return value
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP = new Set([
  "the",
  "and",
  "for",
  "are",
  "you",
  "your",
  "i",
  "am",
  "is",
  "on",
  "at",
  "to",
  "of",
  "a",
  "an",
  "my",
  "me",
  "we",
  "our",
  "it",
  "in",
  "with",
  "please",
  "need",
  "help",
  "there",
  "have",
  "has",
  "been",
  "being",
  "was",
  "were",
  "someone",
  "something",
  "this",
  "that",
  "what",
  "happened",
  "now",
  "call",
  "number",
  "want",
  "get",
  "can",
  "could",
  "should",
  "would",
  "ka",
  "ki",
  "ko",
  "hai",
  "ho",
  "gaya",
  "gayi",
  "mein",
  "meri",
  "mera",
  // Hindi function words. Matching these as substrings made every long
  // description score against every question, so they are removed instead.
  "है",
  "हैं",
  "को",
  "का",
  "की",
  "के",
  "में",
  "से",
  "पर",
  "और",
  "था",
  "थी",
  "थे",
  "हुआ",
  "हुई",
  "रहा",
  "रही",
  "रहे",
  "नहीं",
  "कर",
  "करने",
  "लिए",
  "जा",
  "हो",
  "हम",
  "वह",
  "यह",
  "कुछ",
  "बहुत",
  "क्या",
  "कैसे",
  "क्यों",
  "कब",
  "कहाँ",
  "मुझे",
  "मेरा",
  "मेरी",
  "मेरे",
  "अपना",
  "अपनी",
  "जो",
  "भी",
  "तो",
  "ही",
  "कोई",
]);

function tokens(value: string) {
  return normalise(value)
    .split(" ")
    .filter((token) => token.length > 1 && !STOP.has(token));
}

function haystack(entry: DirectoryEntry) {
  return [
    entry.name.en,
    entry.name.hi,
    entry.description.en,
    entry.description.hi,
    entry.number,
    ...entry.searchTerms,
  ].join(" ");
}

const EMERGENCY_WORDS =
  /\b(emergency|urgent|dying|unconscious|unresponsive|not breathing|severe bleeding|life threatening|sos|immediate|khatra|aapada|turant)\b|(?:बेहोश|खतरा|आपातकाल|तुरंत|सांस|मदद|गंभीर|खून)/;

export interface DirectoryFilters {
  query?: string;
  category?: DirectoryCategoryId | "all";
  /** Two-letter Indian state name, e.g. "Haryana"; national entries stay visible. */
  state?: string | null;
}

function inRegion(entry: DirectoryEntry, state?: string | null) {
  if (!state) return !entry.states || entry.states.length === 0;
  if (!entry.states || entry.states.length === 0) return true;
  return entry.states.includes(state);
}

function searchScore(entry: DirectoryEntry, query: string) {
  if (!query) return 0;
  const q = normalise(query);
  if (!q) return 0;
  let score = 0;
  for (const term of entry.searchTerms) {
    const candidate = normalise(term);
    if (candidate.length >= 2 && q.includes(candidate)) {
      score += 6 + Math.min(candidate.length, 20) / 20;
    }
  }
  // Whole-token membership, not substring: "है" inside "चाहिए" is not a match.
  const nameTokens = new Set(tokens(entry.name.en + " " + entry.name.hi));
  const textTokens = new Set(tokens(haystack(entry)));
  for (const token of tokens(query)) {
    if (nameTokens.has(token)) score += 4;
    else if (textTokens.has(token)) score += 2;
  }
  if (EMERGENCY_WORDS.test(q) && entry.emergency) score += 2;
  if (entry.id === "erss-112" && EMERGENCY_WORDS.test(q)) score += 1;
  return score;
}

/** Pure ranking used by the Saath page and its tests. */
export function rankDirectory(
  entries: DirectoryEntry[] = EMERGENCY_DIRECTORY,
  filters: DirectoryFilters = {},
): DirectoryEntry[] {
  const category = filters.category ?? "all";
  const visible = entries.filter(
    (entry) =>
      (category === "all" || entry.category === category) && inRegion(entry, filters.state),
  );
  const query = (filters.query ?? "").trim();
  if (!query) {
    return [...visible].sort((a, b) => {
      if (a.emergency !== b.emergency) return a.emergency ? -1 : 1;
      if (a.id === "erss-112") return -1;
      if (b.id === "erss-112") return 1;
      return a.name.en.localeCompare(b.name.en);
    });
  }
  return visible
    .map((entry) => ({ entry, score: searchScore(entry, query) }))
    // An emergency-only boost is not a content match: without this floor every
    // emergency line matched every "सांस"/"urgent" query.
    .filter((row) => row.score >= 4)
    .sort((a, b) => b.score - a.score || a.entry.name.en.localeCompare(b.entry.name.en))
    .map((row) => row.entry);
}

const AMBULANCE = /\b(ambulance|एम्बुलेंस|emri|108)\b/;
const POLICE = /\b(police|पुलिस|theft|चोरी|chor|harassment)\b/;
const FIRE = /\b(fire|aag|आग|smoke|dhuan|धुआँ|burning)\b/;
const MENTAL = /\b(mental|anxiety|depression|suicide|self harm|counsel|मानसिक|तनाव|आत्महत्या|घबराहट)\b/;
const CYBER = /\b(cyber|upi|online fraud|scam|hacked|ठगी|धोखाधड़ी|साइबर)\b/;
const GAS = /\b(gas|lpg|cylinder|गैस|सिलेंडर)\b/;
const HIGHWAY = /\b(highway|राजमार्ग|nhai|breakdown|puncture|towing)\b/;
const CHILD = /\b(child|bachcha|baccha|बच्चा|बाल)\b/;
const WOMEN = /\b(woman|women|mahila|महिला|domestic violence)\b/;
const POISON = /\b(poison|overdose|swallowed|zehar|जहर|ज़हर|विष)\b/;

function entry(id: string) {
  return EMERGENCY_DIRECTORY.find((row) => row.id === id) ?? null;
}

/**
 * The only place an assistant answer is mapped to a phone number. It is
 * deterministic and backed by the directory above; the language model never
 * chooses or invents a contact. 112 leads whenever the rules say this may be
 * an emergency.
 */
export function recommendedHelplines(triage: TriageResult, question = ""): DirectoryEntry[] {
  const text = question.toLowerCase();
  const ids: string[] = [];
  const push = (id: string) => {
    if (!ids.includes(id) && entry(id)) ids.push(id);
  };

  if (triage.level >= 2) push("erss-112");
  if (triage.level >= 2 || AMBULANCE.test(text)) push("ambulance-108");
  if (FIRE.test(text) || triage.categories.includes("fire")) push("fire-101");
  if (POLICE.test(text)) push("police-100");
  if (POISON.test(text) || triage.categories.includes("poisoning")) push("poison-1800");
  if (MENTAL.test(text) || triage.categories.includes("mental-health")) push("telemanas-14416");
  if (CYBER.test(text)) push("cyber-1930");
  if (GAS.test(text)) push("lpg-1906");
  if (HIGHWAY.test(text)) push("highway-1033");
  if (CHILD.test(text)) push("child-1098");
  if (WOMEN.test(text)) push("women-181");
  if (triage.level === 1) push("health-104");

  if (ids.length === 0 && triage.level >= 1) push("erss-112");
  return ids
    .map((id) => entry(id))
    .filter((row): row is DirectoryEntry => Boolean(row))
    .slice(0, 3);
}

/** Parse a stored id list without trusting localStorage contents. */
export function parseStoredIds(raw: string | null, valid: Set<string>, limit: number): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const value of parsed) {
      if (typeof value !== "string" || !valid.has(value) || seen.has(value)) continue;
      seen.add(value);
      out.push(value);
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function toggleId(list: string[], id: string, limit = MAX_FAVOURITES): string[] {
  return list.includes(id) ? list.filter((value) => value !== id) : [id, ...list].slice(0, limit);
}

export function addRecentId(list: string[], id: string, limit = MAX_RECENTS): string[] {
  return [id, ...list.filter((value) => value !== id)].slice(0, limit);
}

export function haryanaEntries(entries: DirectoryEntry[] = EMERGENCY_DIRECTORY) {
  return entries.filter((row) => HARYANA_ENTRY_IDS.includes(row.id));
}
