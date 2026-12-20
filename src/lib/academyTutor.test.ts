import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { academyLessonById } from "@/data/academy";
import { ACADEMY2_PUBLISHED_UNITS } from "@/data/academy/v2";
import { answerAcademyTutor } from "./academyTutor";
import { emptyProfile } from "./academy2";

const now = new Date("2026-12-20T10:00:00Z");

describe("Academy learning tutor", () => {
  it("stops the lesson for a possible emergency happening now", () => {
    for (const query of [
      "I have chest pain and sweating",
      "my father has chest pain right now",
      "what should I do, my father has chest pain",
      "I am having a heart attack",
      "I am learning about first aid because my father has chest pain",
      "मुझे अभी सीने में दर्द है",
    ]) {
      const answer = answerAcademyTutor(query, { now });
      expect(answer.kind, query).toBe("emergency");
      expect(answer.emergency, query).toBe(true);
      expect(answer.lessons, query).toHaveLength(0);
      expect(answer.followUps, query).toHaveLength(0);
      expect(answer.paragraphs.map((p) => p.en).join(" ")).toMatch(/call your local emergency number/i);
    }
  });

  it("teaches an emergency topic asked as a learning question, with the call panel", () => {
    for (const query of [
      "what is a heart attack",
      "heart attack warning signs",
      "I am learning about a heart attack",
      "explain stroke",
    ]) {
      const answer = answerAcademyTutor(query, { now });
      expect(answer.emergency, query).toBe(false);
      expect(answer.emergencyNotice, query).toBe(true);
      expect(answer.kind, query).toBe("lesson");
      expect(answer.lessons.length, query).toBeGreaterThan(0);
      expect(answer.paragraphs.map((p) => p.en).join(" "), query).toMatch(/educational information only/i);
    }
  });

  it("answers a topic from published lessons and cites real lesson ids", () => {
    const answer = answerAcademyTutor("what is the heart", { now });
    expect(answer.kind).toBe("lesson");
    expect(answer.emergency).toBe(false);
    expect(answer.emergencyNotice).toBeUndefined();
    expect(answer.paragraphs.length).toBeGreaterThan(1);
    expect(answer.lessons.length).toBeGreaterThan(0);
    const published = new Set(ACADEMY2_PUBLISHED_UNITS.flatMap((unit) => unit.lessonIds));
    for (const ref of answer.lessons) {
      expect(academyLessonById(ref.lessonId), ref.lessonId).toBeDefined();
      expect(published.has(ref.lessonId), ref.lessonId).toBe(true);
    }
  });

  it("explains a dictionary term from the existing glossary", () => {
    const answer = answerAcademyTutor("anaphylaxis", { now });
    expect(answer.paragraphs.map((p) => p.en).join(" ")).toMatch(/Anaphylaxis/i);
    expect(answer.paragraphs.map((p) => p.hi).join(" ")).toMatch(/एनाफिलैक्सिस/);
  });

  it("returns not-found rather than inventing an answer", () => {
    const answer = answerAcademyTutor("zzzz quantum banana", { now });
    expect(answer.kind).toBe("not-found");
    expect(answer.emergency).toBe(false);
    expect(answer.lessons).toHaveLength(0);
    expect(answer.paragraphs.map((p) => p.en).join(" ")).toMatch(/will not invent an answer/i);
  });

  it("uses progress for revision and never changes the profile", () => {
    const profile = emptyProfile(now, "Asia/Kolkata");
    const before = JSON.stringify(profile);
    const answer = answerAcademyTutor("what should I revise", { profile, now });
    expect(answer.kind).toBe("revision");
    expect(answer.emergency).toBe(false);
    expect(answer.paragraphs.length).toBeGreaterThan(0);
    expect(JSON.stringify(profile)).toBe(before);
  });

  it("stays separate from emergency actions in source", () => {
    const source = readFileSync(resolve(process.cwd(), "src/lib/academyTutor.ts"), "utf8");
    for (const needle of [
      'from "@/lib/sos"',
      'from "@/lib/alerts',
      'from "@/lib/dispatch',
      'from "@/lib/alertDispatch',
      "raiseAlarm",
      "dispatchEmergency",
      "navigator.share",
      "geolocation",
    ]) {
      expect(source.includes(needle), `academyTutor must not use ${needle}`).toBe(false);
    }
  });
});
