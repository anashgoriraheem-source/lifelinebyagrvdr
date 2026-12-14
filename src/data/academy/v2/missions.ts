import { b, type Bi } from "../types";

/**
 * Daily missions and weekly challenges.
 *
 * They only ever ask for real learning actions the academy already records:
 * a completed lesson, answered questions, a revision answer, or XP earned.
 * Nothing is rewarded for merely opening the app.
 */

export type MissionMetric = "lessons" | "questions" | "revision" | "xp";

export interface MissionTemplate {
  id: string;
  title: Bi;
  description: Bi;
  metric: MissionMetric;
  target: number;
  xp: number;
}

export const DAILY_MISSIONS: MissionTemplate[] = [
  {
    id: "one-lesson",
    title: b("Learn one lesson", "एक पाठ सीखें"),
    description: b("Complete any lesson assessment today.", "आज कोई भी पाठ मूल्यांकन पूरा करें।"),
    metric: "lessons",
    target: 1,
    xp: 10,
  },
  {
    id: "five-questions",
    title: b("Answer five questions", "पाँच प्रश्नों के उत्तर दें"),
    description: b("Answer five automatically graded questions today.", "आज पाँच स्वतः जाँचे गए प्रश्नों के उत्तर दें।"),
    metric: "questions",
    target: 5,
    xp: 8,
  },
  {
    id: "revise-three",
    title: b("Revise three concepts", "तीन बातों का दोहराव करें"),
    description: b("Answer three revision questions today.", "आज तीन दोहराव प्रश्नों के उत्तर दें।"),
    metric: "revision",
    target: 3,
    xp: 10,
  },
  {
    id: "earn-thirty",
    title: b("Earn 30 XP", "30 XP कमाएँ"),
    description: b("Reach 30 XP from real learning today.", "आज असली सीख से 30 XP तक पहुँचें।"),
    metric: "xp",
    target: 30,
    xp: 10,
  },
  {
    id: "two-lessons",
    title: b("Complete two lessons", "दो पाठ पूरे करें"),
    description: b("A longer session, only if it suits your day.", "लंबा सत्र, केवल अगर आपके दिन में फिट हो।"),
    metric: "lessons",
    target: 2,
    xp: 15,
  },
  {
    id: "one-world-step",
    title: b("Take one path step", "पथ पर एक कदम"),
    description: b("Finish any lesson on the learning path.", "सीखने के पथ पर कोई भी पाठ पूरा करें।"),
    metric: "lessons",
    target: 1,
    xp: 8,
  },
];

export const WEEKLY_CHALLENGES: MissionTemplate[] = [
  {
    id: "weekly-three-lessons",
    title: b("Three lessons this week", "इस सप्ताह तीन पाठ"),
    description: b("Complete three lessons before the week ends.", "सप्ताह खत्म होने से पहले तीन पाठ पूरे करें।"),
    metric: "lessons",
    target: 3,
    xp: 40,
  },
  {
    id: "weekly-twenty-questions",
    title: b("Twenty questions this week", "इस सप्ताह बीस प्रश्न"),
    description: b("Answer twenty automatically graded questions.", "बीस स्वतः जाँचे गए प्रश्नों के उत्तर दें।"),
    metric: "questions",
    target: 20,
    xp: 35,
  },
  {
    id: "weekly-six-revisions",
    title: b("Six revision answers", "छह दोहराव उत्तर"),
    description: b("Keep earlier knowledge alive with six revision answers.", "छह दोहराव उत्तरों से पुराना ज्ञान जीवित रखें।"),
    metric: "revision",
    target: 6,
    xp: 35,
  },
  {
    id: "weekly-150-xp",
    title: b("150 XP this week", "इस सप्ताह 150 XP"),
    description: b("Reach 150 XP across the week from learning activities.", "सप्ताह भर की सीख से 150 XP तक पहुँचें।"),
    metric: "xp",
    target: 150,
    xp: 45,
  },
];

/** Deterministic selection so the same day shows the same missions after a reload. */
export function missionsForDate(dateKey: string, count = 3): MissionTemplate[] {
  const seed = [...dateKey].reduce((total, char) => total + char.charCodeAt(0), 0);
  const start = seed % DAILY_MISSIONS.length;
  return Array.from({ length: Math.min(count, DAILY_MISSIONS.length) }, (_, index) =>
    DAILY_MISSIONS[(start + index * 2) % DAILY_MISSIONS.length],
  );
}

export function weeklyChallengeFor(weekKey: string): MissionTemplate {
  const seed = [...weekKey].reduce((total, char) => total + char.charCodeAt(0), 0);
  return WEEKLY_CHALLENGES[seed % WEEKLY_CHALLENGES.length];
}
