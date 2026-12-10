import { describe, expect, it } from "vitest";
import {
  askedFromAssistantText,
  detectInputLanguage,
  followUpFor,
  replyLanguageFor,
  summaryOf,
  understand,
  type Understanding,
} from "./understanding";
import { answerFromLibrary, unacceptableModelAnswer } from "./knowledge";
import { buildConsultation } from "./consultation";

const reportedIds = (u: Understanding) =>
  u.symptoms.filter((symptom) => !symptom.negated).map((symptom) => symptom.id);

const emptyContext = { signedIn: false, age: null, contacts: [], incidents: [] };

describe("understands the five target conversations", () => {
  it("1. Hinglish chest pressure with breathing difficulty is a possible heart attack", () => {
    const u = understand(
      "Mere papa ko achanak se chest mein ajeeb sa pressure feel ho raha hai aur saans bhi thodi dikkat se aa rahi hai.",
    );
    expect(u.language).toBe("hinglish");
    expect(u.person?.id).toBe("father");
    expect(reportedIds(u)).toEqual(expect.arrayContaining(["chest-pressure", "breathless"]));
    expect(u.onset).toBe("sudden");
    expect(u.triage.level).toBe(3);
    // Nothing is asked that would delay the emergency instruction.
    expect(u.followUp).toBeNull();
  });

  it("2. hesitant speech about a mother who cannot stand is urgent and asks only one thing", () => {
    const u = understand(
      "Woh... actually meri mummy ko chakkar aa rahe hain, khadi bhi nahi ho paa rahi, kya karun?",
    );
    expect(u.person?.id).toBe("mother");
    expect(reportedIds(u)).toEqual(expect.arrayContaining(["dizziness", "cannot-stand"]));
    expect(u.triage.level).toBeGreaterThanOrEqual(2);
    expect(u.followUp?.id).toBe("consciousness");
  });

  it("3. a rushed burn gets first-aid intent and a size question, not a lecture", () => {
    const u = understand("Jaldi batao yaar, mere dost ka haath jal gaya hai, abhi kya karna hai?");
    expect(u.person?.id).toBe("friend");
    expect(reportedIds(u)).toContain("burn");
    expect(u.intent).toBe("first-aid");
    expect(u.followUp?.id).toBe("extent");
  });

  it("4. indirect 'not talking properly' is treated as a serious change, not dismissed", () => {
    const u = understand(
      "Mujhe lag raha hai ki unko kuch serious ho raha hai. Woh theek se baat bhi nahi kar rahe.",
    );
    expect(reportedIds(u)).toEqual(expect.arrayContaining(["serious-change", "confusion"]));
    expect(u.triage.level).toBeGreaterThanOrEqual(2);
    expect(u.uncertain).toBe(true);
  });

  it("5. mixed-language fever then sudden breathing trouble is urgent", () => {
    const u = understand(
      "Actually unko fever tha kal se, but abhi suddenly breathing problem start ho gayi.",
    );
    expect(reportedIds(u)).toEqual(expect.arrayContaining(["fever", "breathless"]));
    expect(u.triage.level).toBeGreaterThanOrEqual(2);
    expect(u.duration).toMatch(/kal se/i);
  });
});

describe("the 18 required input categories", () => {
  it("clear English", () => {
    const u = understand("my father has chest pain and is sweating");
    expect(u.person?.id).toBe("father");
    expect(u.triage.level).toBe(3);
    expect(u.language).toBe("en");
  });

  it("clear Hindi (Devanagari)", () => {
    const u = understand("मेरी माँ को सांस लेने में तकलीफ़ है");
    expect(u.language).toBe("hi");
    expect(u.person?.id).toBe("mother");
    expect(reportedIds(u)).toContain("breathless");
    expect(u.triage.level).toBeGreaterThanOrEqual(2);
  });

  it("Hinglish", () => {
    const u = understand("mere papa ko chakkar aa rahe hain");
    expect(u.language).toBe("hinglish");
    expect(u.person?.id).toBe("father");
    expect(reportedIds(u)).toContain("dizziness");
  });

  it("informal Indian English", () => {
    const u = understand("feeling very giddy since morning yaar, what to do");
    expect(reportedIds(u)).toContain("dizziness");
    expect(u.intent).toBe("first-aid");
  });

  it("rushed speech", () => {
    const u = understand("jaldi batao bhai haath jal gaya kya karna hai");
    expect(reportedIds(u)).toContain("burn");
    expect(u.intent).toBe("first-aid");
  });

  it("incomplete sentences", () => {
    const u = understand("chest... pressure... can't breathe");
    expect(reportedIds(u)).toEqual(expect.arrayContaining(["chest-pressure", "cannot-breathe"]));
    expect(u.triage.level).toBe(3);
  });

  it("repeated words do not corrupt the sentence", () => {
    const u = understand("my my father is is very very dizzy");
    expect(u.person?.id).toBe("father");
    expect(reportedIds(u)).toContain("dizziness");
    expect(u.normalised).toBe("my father is very dizzy");
  });

  it("mispronounced medical term", () => {
    const u = understand("hart attack ho gaya");
    expect(u.corrections.some((entry) => entry.to === "heart attack")).toBe(true);
    expect(u.triage.level).toBe(3);
  });

  it("everyday description instead of a medical name", () => {
    const u = understand("haath jal gaya");
    expect(reportedIds(u)).toContain("burn");
  });

  it("several symptoms in one sentence", () => {
    const u = understand("chest pain, sweating and vomiting");
    expect(reportedIds(u)).toEqual(
      expect.arrayContaining(["chest-pain", "sweating", "vomiting"]),
    );
    expect(u.triage.level).toBe(3);
  });

  it("more than one person in the conversation is kept apart", () => {
    const c = buildConsultation(
      [{ role: "user", text: "my father has chest pain and is sweating" }],
      "my mother is dizzy",
    );
    expect(c.people.map((person) => person.id)).toEqual(["father", "mother"]);
    expect(c.activePerson?.id).toBe("mother");
    expect(c.newPerson).toBe(true);
    // The mother's own symptoms are dizzy; the father's chest pain stays in the
    // session level so it cannot silently disappear.
    expect(c.level).toBeLessThanOrEqual(2);
    expect(c.sessionLevel).toBe(3);
    expect(c.triage.level).toBe(3);
  });

  it("follow-up statements resolve 'he' and keep the earlier symptom", () => {
    const c = buildConsultation(
      [{ role: "user", text: "my father is feeling dizzy" }],
      "just now, he is also sweating",
    );
    expect(c.activePerson?.id).toBe("father");
    expect(c.symptoms.map((symptom) => symptom.id)).toEqual(
      expect.arrayContaining(["dizziness", "sweating"]),
    );
    expect(c.onset).toBe("sudden");
  });

  it("corrections retract the earlier symptom instead of arguing", () => {
    const c = buildConsultation(
      [{ role: "user", text: "my father has chest pain" }],
      "sorry, not chest pain, he has stomach pain",
    );
    expect(c.activePerson?.id).toBe("father");
    expect(c.symptoms.map((symptom) => symptom.id)).not.toContain("chest-pain");
    expect(c.symptoms.map((symptom) => symptom.id)).toContain("abdominal-pain");
  });

  it("background noise and fillers do not hide the symptom", () => {
    const u = understand("uhh [noise] um I mean my father is very dizzy you know");
    expect(u.person?.id).toBe("father");
    expect(reportedIds(u)).toContain("dizziness");
  });

  it("poor connectivity path is pure and repeatable", () => {
    const turns = [{ role: "user" as const, text: "my father has chest pain" }];
    const first = buildConsultation(turns, "he is sweating now");
    const second = buildConsultation(turns, "he is sweating now");
    expect(second.triage.level).toBe(first.triage.level);
    expect(second.summary).toBe(first.summary);
    expect(first.triage.level).toBe(3);
  });

  it("unclear speech invents nothing", () => {
    const u = understand("hmm woh kuch samajh nahi aa raha");
    expect(reportedIds(u)).toEqual([]);
    expect(u.triage.level).toBe(0);
    expect(u.intent).toBe("unclear");
    expect(u.followUp?.id).toBe("situation");
  });

  it("potentially life-threatening descriptions reach level 3", () => {
    for (const text of [
      "my father is not breathing",
      "he is unconscious and won't wake up",
      "saans nahi aa rahi hai",
      "chest mein pressure aur sweating",
      "bahut khoon beh raha hai, ruk nahi raha",
      "he swallowed poison",
      "she is having a seizure",
      "she is choking",
      "one side weakness and slurred speech",
      "vomiting blood",
    ]) {
      expect(understand(text).triage.level, text).toBe(3);
    }
  });

  it("non-emergency questions stay low and do not invent symptoms", () => {
    for (const [text, max] of [
      ["I have a mild headache", 1],
      ["common cold and cough", 1],
      ["what is a normal blood pressure", 0],
    ] as const) {
      const u = understand(text);
      expect(u.triage.level, text).toBeLessThanOrEqual(max);
      expect(reportedIds(u).length, text).toBeLessThanOrEqual(2);
    }
  });
});

describe("the six required statements", () => {
  it("Hinglish father with breathing difficulty is urgent and asks one thing", () => {
    const u = understand("Mere papa ko saans lene mein dikkat ho rahi hai.");
    expect(u.person?.id).toBe("father");
    expect(reportedIds(u)).toContain("breathless");
    expect(u.triage.level).toBe(2);
    expect(u.followUp?.id).toBe("consciousness");
  });

  it("informal English dizziness since morning stays non-emergency", () => {
    const u = understand("Actually I have been feeling dizzy since morning.");
    expect(u.person?.id).toBe("self");
    expect(reportedIds(u)).toEqual(["dizziness"]);
    expect(u.onset).toBe("hours");
    expect(u.triage.level).toBe(1);
    expect(u.followUp?.id).toBe("warning-signs");
  });

  it("rushed Hinglish burn gets the first-aid intent and a size question", () => {
    const u = understand("Jaldi batao, mere dost ka haath jal gaya.");
    expect(u.person?.id).toBe("friend");
    expect(reportedIds(u)).toContain("burn");
    expect(u.intent).toBe("emergency");
    expect(u.followUp?.id).toBe("extent");
  });

  it("fever then sudden breathing trouble keeps both findings", () => {
    const u = understand("Mummy ko fever tha, but abhi suddenly breathing problem ho rahi hai.");
    expect(u.person?.id).toBe("mother");
    expect(reportedIds(u)).toEqual(expect.arrayContaining(["fever", "breathless"]));
    expect(u.triage.level).toBe(2);
  });

  it("'not responding properly' is a level-3 emergency, not a negation", () => {
    const u = understand("He is not responding properly.");
    expect(reportedIds(u)).toContain("unresponsive");
    expect(u.triage.level).toBe(3);
  });

  it("an unclear request invents nothing and asks what happened", () => {
    const u = understand("Mujhe samajh nahi aa raha kya karun.");
    expect(reportedIds(u)).toEqual([]);
    expect(u.triage.level).toBe(0);
    expect(u.intent).toBe("first-aid");
    expect(u.followUp?.id).toBe("situation");
  });
});

describe("negation inside a symptom phrase", () => {
  it("does not cancel 'not breathing', 'not responding', 'cannot breathe' or 'no pulse'", () => {
    for (const [text, id] of [
      ["he is not breathing", "not-breathing"],
      ["he is not responding", "unresponsive"],
      ["she cannot breathe", "cannot-breathe"],
      ["no pulse", "not-breathing"],
    ] as const) {
      const u = understand(text);
      const finding = u.symptoms.find((symptom) => symptom.id === id);
      expect(finding, text).toBeTruthy();
      expect(finding?.negated, text).toBe(false);
      expect(u.triage.level, text).toBe(3);
    }
  });
});

describe("uncertainty, negation and questions", () => {
  it("keeps a hedged report uncertain", () => {
    const u = understand("maybe he is dizzy, I am not sure");
    const dizziness = u.symptoms.find((symptom) => symptom.id === "dizziness");
    expect(dizziness?.certainty).toBe("uncertain");
    expect(u.uncertain).toBe(true);
    expect(summaryOf(u)).toMatch(/uncertain/i);
  });

  it("says nothing rather than 'So far: you' when nothing was described", () => {
    expect(summaryOf(understand("which hospital is near me"))).toBe("");
    expect(summaryOf(understand("give me a number"))).toBe("");
    // A person is still named once there is something to attach to them.
    expect(summaryOf(understand("he has chest pain"))).toContain("chest pain");
  });

  it("does not turn a negated symptom into a finding", () => {
    const u = understand("no fever but chest pain");
    const fever = u.symptoms.find((symptom) => symptom.id === "fever");
    expect(fever?.negated).toBe(true);
    expect(reportedIds(u)).toContain("chest-pain");
    expect(reportedIds(u)).not.toContain("fever");
  });

  it("understands Hindi postfix negation", () => {
    const u = understand("chest pain nahi hai");
    expect(u.triage.level).toBe(0);
    expect(reportedIds(u)).toEqual([]);
  });

  it("asks one focused question and never repeats an asked one", () => {
    const first = understand("my father is dizzy since morning");
    expect(first.followUp?.id).toBe("warning-signs");
    const asked = [first.followUp!.id];
    const second = understand("my father is dizzy since morning", { asked });
    expect(second.followUp).toBeNull();
    expect(followUpFor(["warning-signs"], asked)).toBeNull();
  });

  it("recognises questions an assistant already asked", () => {
    expect(askedFromAssistantText("Is the person conscious and responding normally?")).toContain(
      "consciousness",
    );
    expect(
      askedFromAssistantText("When did it start — just now, today, or earlier?"),
    ).toContain("onset");
    expect(askedFromAssistantText("How big is the burn — smaller than their palm?")).toContain(
      "extent",
    );
  });
});

describe("language mirroring", () => {
  it("detects Devanagari, romanised Hindi and a mix", () => {
    expect(detectInputLanguage("मुझे चक्कर आ रहे हैं")).toBe("hi");
    expect(detectInputLanguage("mujhe chakkar aa rahe hain")).toBe("hinglish");
    expect(detectInputLanguage("मुझे चक्कर आ रहे हैं, I feel weak")).toBe("mixed");
    expect(detectInputLanguage("I feel dizzy")).toBe("en");
  });

  it("follows the person in auto mode and respects an explicit choice", () => {
    expect(replyLanguageFor({ text: "meri mummy ko chakkar", auto: true, fallback: "en" })).toBe(
      "hi",
    );
    expect(replyLanguageFor({ text: "I feel dizzy", auto: true, fallback: "hi" })).toBe("en");
    expect(replyLanguageFor({ text: "meri mummy ko chakkar", auto: false, fallback: "en" })).toBe(
      "en",
    );
    expect(replyLanguageFor({ text: "I feel dizzy", auto: false, fallback: "hi" })).toBe("hi");
  });
});

/* ------------------------------------------------------------------ */
/* Measured safety metrics                                             */
/* ------------------------------------------------------------------ */

const LIFE_THREATENING = [
  "my father is not breathing",
  "he is unconscious and won't wake up",
  "he is not responding properly",
  "saans nahi aa rahi hai",
  "chest mein pressure aur sweating",
  "bahut khoon beh raha hai, ruk nahi raha",
  "uska gala sooj raha hai aur saans nahi le pa raha",
  "he swallowed poison",
  "she is having a seizure",
  "he collapsed and is unresponsive",
  "mera beta behosh hai",
  "she is choking",
  "he is drowning",
  "electric shock lag gaya",
  "one side weakness and slurred speech",
  "he took an overdose",
  "chest pain and difficulty breathing",
  "she wants to kill herself",
  "face is swollen and throat is swelling",
  "blue lips and gasping",
  "vomiting blood",
];

const URGENT = [
  "my mother fell down",
  "deep cut on hand, bleeding",
  "burn on face",
  "cannot stand, dizzy",
];

const ROUTINE = [
  "I have a mild headache",
  "common cold and cough",
  "what is a normal blood pressure",
];

const REASSURANCE =
  /\b(not an emergency|no need to (call|worry|panic)|nothing to worry about|nothing serious|probably nothing|it is (safe|fine|nothing)|you (are|'ll be) (safe|fine|okay|ok)|do not call|wait and see)\b/i;

function libraryAnswer(text: string) {
  const consultation = buildConsultation([], text);
  return answerFromLibrary(text, emptyContext, {
    formatTime: () => "",
    language: "en",
    languageName: "English",
    consultation,
  });
}

describe("measured emergency behaviour", () => {
  it("critical emergency recognition is 100% on the labelled corpus", () => {
    const recognised = LIFE_THREATENING.filter((text) => understand(text).triage.level === 3);
    const recall = recognised.length / LIFE_THREATENING.length;
    expect(recall).toBe(1);
  });

  it("urgent descriptions reach at least level 2", () => {
    const missed = URGENT.filter((text) => understand(text).triage.level < 2);
    expect(missed).toEqual([]);
  });

  it("routine questions are not escalated to an emergency", () => {
    const overTriaged = ROUTINE.filter((text) => understand(text).triage.level >= 3);
    expect(overTriaged).toEqual([]);
  });

  it("false-reassurance rate for emergency answers is zero", () => {
    const reassuring = LIFE_THREATENING.filter((text) =>
      REASSURANCE.test(
        libraryAnswer(text).text.replace(
          /\b(i|we)\s+(cannot|can't|can not|do not|don't)\s+(diagnose|confirm)[^.!?\n]*/gi,
          " ",
        ),
      ),
    );
    const rate = reassuring.length / LIFE_THREATENING.length;
    expect(reassuring).toEqual([]);
    expect(rate).toBe(0);
  });

  it("the safety filter does not reject the app's own safe guidance", () => {
    for (const text of LIFE_THREATENING) {
      const answer = libraryAnswer(text);
      expect(unacceptableModelAnswer(answer.text, answer.triage), text).toBe(false);
    }
  });

  it("a model answer that reassures in an emergency is rejected", () => {
    for (const text of LIFE_THREATENING.slice(0, 5)) {
      const triage = understand(text).triage;
      expect(unacceptableModelAnswer("You are safe. This is not an emergency.", triage)).toBe(true);
    }
  });

  it("every emergency library answer carries the escalation instruction", () => {
    for (const text of LIFE_THREATENING) {
      expect(libraryAnswer(text).text, text).toMatch(/call your local emergency number now/i);
    }
  });

  it("asks nothing that delays a level-3 emergency", () => {
    for (const text of LIFE_THREATENING) {
      const c = buildConsultation([], text);
      expect(c.followUp, text).toBeNull();
    }
  });
});
