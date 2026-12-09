import { describe, expect, it } from "vitest";
import {
  classifyEmergency,
  combineTriage,
  detectLanguage,
  guideIdForTriage,
  splitModelTriage,
  sourceIdsForTriage,
} from "./triage";
import { answerFromLibrary, unacceptableModelAnswer, type PersonalContext } from "./knowledge";

const emptyContext: PersonalContext = {
  signedIn: false,
  age: null,
  contacts: [],
  incidents: [],
};

describe("classifyEmergency — levels 0 to 3", () => {
  it("leaves an ordinary preparation question at level 0", () => {
    const result = classifyEmergency("How do I prepare a first aid kit for my home?");
    expect(result.level).toBe(0);
    expect(result.label).toBe("General information");
  });

  it("raises a single non-urgent symptom to level 1", () => {
    expect(classifyEmergency("I have had a mild fever since yesterday").level).toBe(1);
  });

  it("raises chest pain to level 2 without a heart-attack description", () => {
    const result = classifyEmergency("I have chest pain that started an hour ago");
    expect(result.level).toBe(2);
    expect(result.categories).toContain("chest-pain");
  });

  it("raises crushing chest pain with radiation to level 3", () => {
    const result = classifyEmergency(
      "Crushing chest pain going into my left arm and I am sweating",
    );
    expect(result.level).toBe(3);
  });

  it("raises not breathing to level 3", () => {
    const result = classifyEmergency("My father is not breathing");
    expect(result.level).toBe(3);
    expect(result.categories).toContain("cpr");
  });

  it("understands a Hindi emergency sentence", () => {
    const result = classifyEmergency("मेरी माँ को सांस नहीं आ रही है");
    expect(result.level).toBe(3);
    expect(result.language).toBe("hi");
  });

  it("understands Hinglish without English keywords", () => {
    const result = classifyEmergency("papa behosh ho gaye hain");
    expect(result.level).toBe(3);
    expect(result.language).toBe("hinglish");
  });

  it("understands a Hinglish bleeding description", () => {
    const result = classifyEmergency("bahut khoon beh raha hai, ruk nahi raha");
    expect(result.level).toBe(3);
    expect(result.categories).toContain("bleeding");
  });

  it("handles an incomplete voice transcript", () => {
    const result = classifyEmergency("he collapsed ... not ... breathing ... please");
    expect(result.level).toBe(3);
  });

  it("does not treat a negated symptom as present", () => {
    expect(classifyEmergency("no chest pain and no trouble breathing").level).toBe(0);
  });

  it("treats a resolved faint as urgent but not life-threatening", () => {
    const result = classifyEmergency("he fainted but is awake now");
    expect(result.level).toBe(2);
    expect(result.level).not.toBe(3);
  });

  it("keeps unresponsiveness with normal breathing at level 3 but selects the recovery guide", () => {
    const result = classifyEmergency("she is unconscious but breathing normally");
    expect(result.level).toBe(3);
    expect(guideIdForTriage(result)).toBe("unconscious");
  });

  it("recognises self-harm risk", () => {
    expect(classifyEmergency("I want to kill myself tonight").level).toBe(3);
  });

  it("recognises a gas emergency", () => {
    expect(classifyEmergency("there is a gas leak in the kitchen").level).toBe(3);
  });

  it("recognises choking", () => {
    expect(classifyEmergency("my child is choking and cannot speak").level).toBe(3);
  });

  it("recognises a severe allergic reaction", () => {
    expect(classifyEmergency("his throat is swelling after a bee sting").level).toBe(3);
  });

  it("recognises a burn on the face as life-threatening", () => {
    expect(classifyEmergency("she has a burn on her face from hot oil").level).toBe(3);
  });

  it("recognises electric shock", () => {
    expect(classifyEmergency("he got an electric shock from the socket").level).toBe(3);
  });

  it("recognises heat stroke with confusion as life-threatening", () => {
    expect(classifyEmergency("he has heat stroke and is confused").level).toBe(3);
    expect(classifyEmergency("heat exhaustion after working outside").level).toBe(2);
  });

  it("recognises poisoning and overdose", () => {
    expect(classifyEmergency("she swallowed poison").level).toBe(3);
    expect(classifyEmergency("he took too many tablets").level).toBe(3);
  });

  it("reports the language it detected", () => {
    expect(detectLanguage("not breathing")).toBe("en");
    expect(detectLanguage("सांस नहीं आ रही")).toBe("hi");
    expect(detectLanguage("saans nahi aa rahi")).toBe("hinglish");
  });
});

describe("combineTriage", () => {
  it("never lets the model lower the rule-based level", () => {
    const rules = classifyEmergency("crushing chest pain");
    expect(combineTriage(rules, 0).level).toBe(rules.level);
    expect(combineTriage(rules, 1).level).toBe(rules.level);
  });

  it("lets the model raise the level and records that it did", () => {
    const rules = classifyEmergency("I feel very unwell");
    const raised = combineTriage(rules, 3);
    expect(raised.level).toBe(3);
    expect(raised.source).toBe("rules+model");
  });

  it("ignores a missing model level", () => {
    const rules = classifyEmergency("mild fever");
    expect(combineTriage(rules, null)).toEqual(rules);
  });
});

describe("splitModelTriage", () => {
  it("reads the required first line and returns the rest", () => {
    expect(splitModelTriage("TRIAGE: 2\nCall emergency services now.")).toEqual({
      level: 2,
      text: "Call emergency services now.",
    });
  });

  it("accepts the urgency spelling and ignores an invalid level", () => {
    expect(splitModelTriage("Urgency = 3\nHelp now.").level).toBe(3);
    expect(splitModelTriage("TRIAGE: 9\nHelp now.")).toEqual({
      level: null,
      text: "TRIAGE: 9\nHelp now.",
    });
  });
});

describe("guide and source selection", () => {
  it("maps each required first-aid topic to a real guide", () => {
    const cases: Array<[string, string]> = [
      ["he is not breathing", "cpr"],
      ["she is choking", "choking"],
      ["crushing chest pain", "chest-pain"],
      ["face drooping and slurred speech", "stroke"],
      ["difficulty breathing", "breathing"],
      ["severe bleeding", "bleeding"],
      ["a burn on my hand", "burns"],
      ["my arm is broken", "fracture"],
      ["he is having a seizure", "seizure"],
      ["severe allergic reaction", "allergy"],
      ["she swallowed poison", "poisoning"],
      ["heat stroke", "heat"],
      ["electric shock", "shock"],
    ];
    for (const [text, guide] of cases) {
      expect(guideIdForTriage(classifyEmergency(text))).toBe(guide);
    }
  });

  it("shows India's 112 source only for urgent results", () => {
    expect(sourceIdsForTriage(classifyEmergency("crushing chest pain"))).toContain("erss-112");
    expect(sourceIdsForTriage(classifyEmergency("mild fever"))).not.toContain("erss-112");
  });
});

describe("library answer and safety filter", () => {
  it("puts the emergency instruction first and keeps the guide steps", () => {
    const answer = answerFromLibrary("crushing chest pain", emptyContext, {
      formatTime: (t) => String(t),
      language: "en",
      languageName: "English",
    });
    expect(answer.escalate).toBe(true);
    expect(answer.triage.level).toBe(3);
    expect(answer.text.startsWith("Call your local emergency number now")).toBe(true);
    expect(answer.guideId).toBe("chest-pain");
    expect(answer.text).toContain("Call the emergency number");
  });

  it("rejects reassurance and unverifiable dispatch claims at level 3", () => {
    const triage = classifyEmergency("he is not breathing");
    for (const text of [
      "You are safe and this is not an emergency.",
      "I have called an ambulance and your contact was notified.",
      "An ambulance is on the way.",
    ]) {
      expect(unacceptableModelAnswer(text, triage)).toBe(true);
    }
  });

  it("accepts a plain urgent instruction", () => {
    expect(
      unacceptableModelAnswer(
        "Call your local emergency number now, put the phone on speaker and follow the operator's instructions.",
        classifyEmergency("he is not breathing"),
      ),
    ).toBe(false);
  });
});
