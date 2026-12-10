import type { Bi } from "@/data/academy";
import { UI, type UiKey } from "./copy";

export type Lang = "en" | "hi";

/** Every academy surface reads one field of a bilingual pair through this. */
export function pick(lang: Lang, text: Bi): string {
  return text[lang];
}

export function uiText(lang: Lang, key: UiKey): string {
  return UI[key][lang];
}

export function formatDate(lang: Lang, value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function percent(completed: number, total: number): number {
  return total > 0 ? Math.round((completed / total) * 100) : 0;
}

/**
 * "1 lesson" / "3 lessons" / "3 पाठ". Hindi nouns here do not inflect after a
 * numeral, so the Hindi form is passed once.
 */
export function countLabel(
  lang: Lang,
  count: number,
  enSingular: string,
  hi: string,
  enPlural = `${enSingular}s`,
): string {
  return lang === "hi" ? `${count} ${hi}` : `${count} ${count === 1 ? enSingular : enPlural}`;
}

/** Join a sentence from parts without leaving double spaces in Hindi or English. */
export function joinText(...parts: Array<string | null | undefined | false>): string {
  return parts.filter(Boolean).join(" ");
}
