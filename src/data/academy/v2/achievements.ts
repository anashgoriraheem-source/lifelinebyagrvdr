import { b, type Bi } from "../types";

/** Achievement badges. Every description says it is educational progress. */
export interface Achievement {
  id: string;
  title: Bi;
  description: Bi;
  /** Lucide icon name. */
  icon: string;
  /** What the badge recognises; shown under the title. */
  requirement: Bi;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-steps",
    title: b("First Steps", "पहला कदम"),
    description: b(
      "You completed your first academy lesson. Education only — not a qualification.",
      "आपने अकादमी का पहला पाठ पूरा किया। केवल शिक्षा — कोई योग्यता नहीं।",
    ),
    icon: "Footprints",
    requirement: b("Complete one lesson", "एक पाठ पूरा करें"),
  },
  {
    id: "anatomy-explorer",
    title: b("Anatomy Explorer", "शरीर-रचना अन्वेषक"),
    description: b(
      "You completed the human body world and can explain how its systems fit together.",
      "आपने मानव शरीर की दुनिया पूरी की और उसके तंत्रों का संबंध समझा।",
    ),
    icon: "PersonStanding",
    requirement: b("Complete every published lesson in World 1", "दुनिया 1 के सभी प्रकाशित पाठ पूरे करें"),
  },
  {
    id: "first-aid-awareness",
    title: b("First Aid Awareness", "प्राथमिक चिकित्सा जागरूकता"),
    description: b(
      "You completed the first-aid world. Awareness is not certified training.",
      "आपने प्राथमिक चिकित्सा की दुनिया पूरी की। जागरूकता प्रमाणित प्रशिक्षण नहीं है।",
    ),
    icon: "HandHeart",
    requirement: b("Complete every published first-aid lesson", "सभी प्रकाशित प्राथमिक चिकित्सा पाठ पूरे करें"),
  },
  {
    id: "knowledge-seeker",
    title: b("Knowledge Seeker", "ज्ञान के खोजी"),
    description: b(
      "You completed 25 lessons across the academy.",
      "आपने अकादमी भर में 25 पाठ पूरे किए।",
    ),
    icon: "Search",
    requirement: b("Complete 25 lessons", "25 पाठ पूरे करें"),
  },
  {
    id: "consistency-champion",
    title: b("Consistency Champion", "निरंतरता का चैंपियन"),
    description: b(
      "You met your daily learning goal on seven consecutive days.",
      "आपने सात लगातार दिन अपना दैनिक लक्ष्य पूरा किया।",
    ),
    icon: "CalendarCheck",
    requirement: b("Maintain a 7-day streak", "7 दिन की लय बनाए रखें"),
  },
  {
    id: "medical-scholar",
    title: b("Medical Scholar", "चिकित्सा विद्वान"),
    description: b(
      "You completed the advanced academy stage. This is an educational milestone, not a medical qualification.",
      "आपने अकादमी का उन्नत चरण पूरा किया। यह शैक्षिक उपलब्धि है, चिकित्सकीय योग्यता नहीं।",
    ),
    icon: "GraduationCap",
    requirement: b("Complete every published advanced-stage lesson", "उन्नत चरण के सभी प्रकाशित पाठ पूरे करें"),
  },
  {
    id: "heart-guardian",
    title: b("Heart Guardian", "हृदय रक्षक"),
    description: b(
      "You completed the cardiovascular literacy lessons and can name the warning signs.",
      "आपने हृदय साक्षरता के पाठ पूरे किए और चेतावनी संकेत बता सकते हैं।",
    ),
    icon: "HeartPulse",
    requirement: b("Complete blood pressure, heart attack and cardiac arrest lessons", "रक्तचाप, दिल का दौरा और हृदय रुकने के पाठ पूरे करें"),
  },
  {
    id: "disease-detective",
    title: b("Disease Detective", "रोग जाँचकर्ता"),
    description: b(
      "You completed the common-diseases world and can distinguish everyday illness from danger.",
      "आपने सामान्य बीमारियों की दुनिया पूरी की और रोज़ की बीमारी को खतरे से अलग पहचान सकते हैं।",
    ),
    icon: "Stethoscope",
    requirement: b("Complete every published lesson in World 6", "दुनिया 6 के सभी प्रकाशित पाठ पूरे करें"),
  },
  {
    id: "lifeline-scholar",
    title: b("Lifeline Scholar", "लाइफलाइन विद्वान"),
    description: b(
      "You completed every published lesson in the academy and passed the final examination.",
      "आपने अकादमी के सभी प्रकाशित पाठ पूरे किए और अंतिम परीक्षा उत्तीर्ण की।",
    ),
    icon: "Award",
    requirement: b("Complete the curriculum and the final examination", "पाठ्यक्रम और अंतिम परीक्षा पूरी करें"),
  },
];

export const ACHIEVEMENT_INDEX = new Map(ACHIEVEMENTS.map((achievement) => [achievement.id, achievement]));

/** Streak milestones celebrated by the UI. The wording never punishes a miss. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 365] as const;
