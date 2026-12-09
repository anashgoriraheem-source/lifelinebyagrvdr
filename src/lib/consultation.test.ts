import { describe, expect, it } from "vitest";
import { buildConsultation, type ConsultationTurn } from "./consultation";

const turn = (text: string): ConsultationTurn => ({ role: "user", text });

describe("consultation folding", () => {
  it("keeps one person's symptoms across a follow-up", () => {
    const c = buildConsultation([turn("my father is feeling dizzy")], "he is also sweating");
    expect(c.activePerson?.id).toBe("father");
    expect(c.symptoms.map((symptom) => symptom.id)).toEqual(
      expect.arrayContaining(["dizziness", "sweating"]),
    );
    expect(c.turns).toBe(2);
  });

  it("raises the level when a follow-up adds a warning sign", () => {
    const first = buildConsultation([], "my father is feeling dizzy");
    expect(first.triage.level).toBeLessThan(3);
    const second = buildConsultation(
      [turn("my father is feeling dizzy")],
      "he also has pressure in the chest and is sweating",
    );
    expect(second.activePerson?.id).toBe("father");
    expect(second.triage.level).toBe(3);
  });

  it("does not mix two people's symptoms into one emergency", () => {
    const c = buildConsultation(
      [turn("my father has chest pain and is sweating")],
      "my mother is dizzy",
    );
    expect(c.people.map((person) => person.id)).toEqual(["father", "mother"]);
    expect(c.activePerson?.id).toBe("mother");
    expect(c.newPerson).toBe(true);
    expect(c.level).toBeLessThanOrEqual(1);
    // The earlier emergency is still carried by the consultation floor.
    expect(c.sessionLevel).toBe(3);
    expect(c.triage.level).toBe(3);
  });

  it("retracts a corrected symptom and accepts a new one", () => {
    const c = buildConsultation(
      [turn("my father has chest pain")],
      "sorry, not chest pain, he has stomach pain",
    );
    const ids = c.symptoms.map((symptom) => symptom.id);
    expect(ids).not.toContain("chest-pain");
    expect(ids).toContain("abdominal-pain");
    expect(c.intent).toBe("correction");
  });

  it("resolves pronouns only for the active person", () => {
    const c = buildConsultation([turn("my mother is unwell")], "she cannot stand");
    expect(c.activePerson?.id).toBe("mother");
    expect(c.symptoms.map((symptom) => symptom.id)).toContain("cannot-stand");
  });

  it("does not repeat a question the assistant already asked", () => {
    const history: ConsultationTurn[] = [
      turn("my father is dizzy"),
      { role: "assistant", text: "When did it start — just now, today, or earlier?" },
    ];
    const c = buildConsultation(history, "since this morning");
    expect(c.asked).toContain("onset");
    const askedAgain = c.followUp ? c.asked.filter((id) => id === c.followUp!.id) : [];
    expect(askedAgain.length).toBeLessThanOrEqual(1);
    // The onset is now known, so the question is not asked again.
    expect(c.onset).toBe("hours");
  });

  it("starts a new question set when the conversation moves to a new person", () => {
    const history: ConsultationTurn[] = [
      turn("my father is dizzy"),
      { role: "assistant", text: "When did it start — just now, today, or earlier?" },
      turn("this morning"),
    ];
    const c = buildConsultation(history, "my mother has chest pain");
    expect(c.newPerson).toBe(true);
    expect(c.activePerson?.id).toBe("mother");
    expect(c.asked).not.toContain("onset");
    expect(c.followUp?.id).toBe("consciousness");
  });

  it("asks about the situation before anything else when no symptom was given", () => {
    const c = buildConsultation([], "kya karna chahiye?");
    expect(c.symptoms).toEqual([]);
    expect(c.followUp?.id).toBe("situation");
  });

  it("never asks a question for a level-3 description", () => {
    const c = buildConsultation([], "he is not breathing");
    expect(c.triage.level).toBe(3);
    expect(c.followUp).toBeNull();
  });

  it("ignores empty and assistant-only history without inventing facts", () => {
    const c = buildConsultation(
      [
        { role: "assistant", text: "How can I help?" },
        { role: "user", text: "   " },
      ],
      "I have a mild headache",
    );
    expect(c.activePerson?.id).toBe("self");
    expect(c.symptoms.map((symptom) => symptom.id)).toContain("headache");
    expect(c.turns).toBe(1);
  });

  it("is deterministic, so the offline path gives the same result", () => {
    const history = [turn("my father has chest pain")];
    const a = buildConsultation(history, "he is sweating");
    const b = buildConsultation(history, "he is sweating");
    expect(a).toMatchObject({
      level: b.level,
      sessionLevel: b.sessionLevel,
      summary: b.summary,
      missing: b.missing,
      followUp: b.followUp,
    });
  });
});
