import { b, type Bi } from "../types";

/**
 * Academy 2.0 curriculum spine.
 *
 * Twelve worlds, each broken into units. A unit lists the lesson ids that are
 * actually written (`lessonIds`) and, separately, the topics still to be
 * written (`planned`). The resolver only exposes published lessons; an
 * unwritten topic is shown as "in preparation" with its planned subject, never
 * as an empty lesson or an invented chapter.
 *
 * Lessons are the same fourteen-part bilingual records the original academy
 * ships, so existing progress and every safety rule keep applying.
 */

export type AcademyStageId = "foundation" | "explorer" | "practitioner" | "advanced" | "scholar";

export interface AcademyStage {
  id: AcademyStageId;
  index: 1 | 2 | 3 | 4 | 5;
  title: Bi;
  subtitle: Bi;
  description: Bi;
  /** The disclaiming line every stage repeats. */
  note: Bi;
}

const STAGE_NOTE: Bi = b(
  "Educational level, not a medical qualification.",
  "शैक्षिक स्तर, चिकित्सकीय योग्यता नहीं।",
);

export const ACADEMY_STAGES: AcademyStage[] = [
  {
    id: "foundation",
    index: 1,
    title: b("Foundation", "नींव"),
    subtitle: b("How the body and disease work", "शरीर और बीमारी कैसे काम करते हैं"),
    description: b(
      "Start with the body itself and the science behind health, disease and infection.",
      "शरीर से शुरुआत करें और स्वास्थ्य, बीमारी तथा संक्रमण के पीछे का विज्ञान समझें।",
    ),
    note: STAGE_NOTE,
  },
  {
    id: "explorer",
    index: 2,
    title: b("Explorer", "अन्वेषक"),
    subtitle: b("Common conditions, medicines and public health", "सामान्य बीमारियाँ, दवाएँ और जन स्वास्थ्य"),
    description: b(
      "Recognise common conditions, understand medicines and see how health moves through a community.",
      "सामान्य बीमारियों को पहचानें, दवाओं को समझें और समुदाय में स्वास्थ्य कैसे फैलता है देखें।",
    ),
    note: STAGE_NOTE,
  },
  {
    id: "practitioner",
    index: 3,
    title: b("Practitioner", "अभ्यासकर्ता"),
    subtitle: b("Emergency awareness and safe first response", "आपातकालीन समझ और सुरक्षित पहली प्रतिक्रिया"),
    description: b(
      "Learn the warning signs that need help now and the safe civilian actions while help is coming.",
      "उन चेतावनी संकेतों को जानें जिनमें तुरंत मदद चाहिए, और मदद आने तक सुरक्षित नागरिक कदम।",
    ),
    note: b(
      "Awareness only. This is not certified first-aid training.",
      "केवल जागरूकता। यह प्रमाणित प्राथमिक चिकित्सा प्रशिक्षण नहीं है।",
    ),
  },
  {
    id: "advanced",
    index: 4,
    title: b("Advanced Learner", "उन्नत शिक्षार्थी"),
    subtitle: b("Critical events, disasters and complex care", "गंभीर घटनाएँ, आपदाएँ और जटिल देखभाल"),
    description: b(
      "Go deeper into time-critical emergencies and the systems that respond to them.",
      "समय-संवेदनशील आपातकाल और उनका सामना करने वाली व्यवस्थाओं में गहराई तक जाएँ।",
    ),
    note: b(
      "Educational level, not a clinical qualification.",
      "शैक्षिक स्तर, नैदानिक योग्यता नहीं।",
    ),
  },
  {
    id: "scholar",
    index: 5,
    title: b("Medical Scholar", "चिकित्सा विद्वान"),
    subtitle: b("Evidence, research and civilian readiness", "साक्ष्य, शोध और नागरिक तैयारी"),
    description: b(
      "Read evidence carefully, understand how medicine is studied, and bring everything together in realistic scenarios.",
      "साक्ष्य ध्यान से पढ़ें, चिकित्सा का अध्ययन कैसे होता है समझें, और वास्तविक परिदृश्यों में सब जोड़ें।",
    ),
    note: b(
      "The highest academy level is still education, never a professional qualification.",
      "अकादमी का सबसे ऊँचा स्तर भी शिक्षा है, पेशेवर योग्यता कभी नहीं।",
    ),
  },
];

export interface AcademyUnit {
  id: string;
  worldId: string;
  index: number;
  title: Bi;
  summary: Bi;
  /** Published lesson ids. The resolver drops any id that has no lesson record. */
  lessonIds: string[];
  /** Subjects planned for this unit but not written yet. Shown as in preparation. */
  planned: Bi[];
}

export interface AcademyWorld {
  id: string;
  index: number;
  stage: AcademyStageId;
  title: Bi;
  subtitle: Bi;
  description: Bi;
  /** Lucide icon name rendered by the UI. */
  icon: string;
  units: AcademyUnit[];
}

const unit = (
  worldId: string,
  index: number,
  id: string,
  title: Bi,
  summary: Bi,
  lessonIds: string[],
  planned: Bi[] = [],
): AcademyUnit => ({ id, worldId, index, title, summary, lessonIds, planned });

export const ACADEMY_WORLDS: AcademyWorld[] = [
  {
    id: "body",
    index: 1,
    stage: "foundation",
    title: b("Understanding the human body", "मानव शरीर को समझना"),
    subtitle: b("Cells, organs and the systems that keep you alive", "कोशिकाएँ, अंग और जीवन बनाए रखने वाले तंत्र"),
    description: b(
      "Build the map first: how cells become tissues, how organs work together, and what a normal reading actually means.",
      "पहले नक्शा बनाएँ: कोशिकाएँ ऊतक कैसे बनती हैं, अंग मिलकर कैसे काम करते हैं, और सामान्य रीडिंग का अर्थ क्या है।",
    ),
    icon: "PersonStanding",
    units: [
      unit("body", 1, "body-u1", b("The body's organisation", "शरीर की व्यवस्था"), b("Cells, tissues, organs and homeostasis.", "कोशिकाएँ, ऊतक, अंग और आंतरिक संतुलन।"), [
        "body-organisation",
        "cells-tissues",
        "homeostasis-and-feedback",
        "inside-the-cell",
      ]),
      unit("body", 2, "body-u2", b("Bones, muscles and nerves", "हड्डियाँ, मांसपेशियाँ और तंत्रिकाएँ"), b("How the body supports, moves and controls itself.", "शरीर खुद को सहारा, गति और नियंत्रण कैसे देता है।"), [
        "vital-signs",
        "nervous-system-map",
        "bones-joints-and-muscles",
      ]),
      unit("body", 3, "body-u3", b("Heart, blood and breath", "हृदय, रक्त और साँस"), b("Circulation, oxygen and the measurements that reveal them.", "संचार, ऑक्सीजन और उन्हें दिखाने वाले माप।"), [
        "heart-circulation",
        "blood-pressure",
        "heart-structure-and-ecg",
        "how-breathing-works",
        "digestive-journey",
        "kidney-filtration",
      ]),
      unit("body", 4, "body-u4", b("Hormones, skin and defence", "हार्मोन, त्वचा और रक्षा"), b("The endocrine, skin and immune systems working quietly.", "अंतःस्रावी, त्वचा और प्रतिरक्षा तंत्र की शांत कार्यप्रणाली।"), [
        "skin-barrier-and-wounds",
      ], [
        b("Hormone glands in depth", "हार्मोन ग्रंथियाँ गहराई में"),
        b("The immune barrier in depth", "प्रतिरक्षा ढाल गहराई में"),
      ]),
      unit("body", 5, "body-u5", b("Body maps and the senses", "शरीर के नक्शे और इंद्रियाँ"), b("Directions, planes, landmarks — and how eyes, ears, nose and throat sample the world.", "दिशाएँ, तल, पहचान-चिह्न — और आँखें, कान, नाक और गला दुनिया का नमूना कैसे लेते हैं।"), [
        "anatomy-directions-planes",
        "sensory-organs",
      ]),
    ],
  },
  {
    id: "medical-science",
    index: 2,
    stage: "foundation",
    title: b("Understanding medical science", "चिकित्सा विज्ञान को समझना"),
    subtitle: b("Disease, infection, immunity and evidence", "बीमारी, संक्रमण, प्रतिरक्षा और साक्ष्य"),
    description: b(
      "What a disease actually is, how infections spread, how immunity works, and how to judge a health claim.",
      "बीमारी वास्तव में क्या है, संक्रमण कैसे फैलता है, प्रतिरक्षा कैसे काम करती है, और स्वास्थ्य दावे को कैसे परखें।",
    ),
    icon: "Microscope",
    units: [
      unit("medical-science", 1, "ms-u1", b("Disease and infection", "बीमारी और संक्रमण"), b("Acute, chronic, infectious and non-infectious conditions.", "तीव्र, दीर्घकालिक, संक्रामक और असंक्रामक स्थितियाँ।"), [
        "infection-basics",
        "genes-inheritance-and-risk",
        "bacteria-viruses-fungi",
      ], [b("Fever patterns that need assessment", "बुखार के वे पैटर्न जिनमें जाँच चाहिए")]),
      unit("medical-science", 2, "ms-u2", b("Immunity and inflammation", "प्रतिरक्षा और सूजन"), b("Defence, allergy, autoimmunity and sepsis.", "रक्षा, एलर्जी, ऑटोइम्यून और सेप्सिस।"), [
        "immune-response",
        "blood-cells-and-groups",
      ]),
      unit("medical-science", 3, "ms-u3", b("Tests, evidence and ethics", "जाँच, साक्ष्य और नैतिकता"), b("What tests measure, how evidence is built, and how consent and privacy protect people.", "जाँच क्या मापती है, साक्ष्य कैसे बनता है, और सहमति व निजता लोगों की रक्षा कैसे करती है।"), [
        "medical-tests",
        "evidence-literacy",
        "ethics-consent",
        "medicine-and-evidence",
        "understanding-lab-reports",
        "healthcare-system-and-teams",
      ]),
      unit("medical-science", 4, "ms-u4", b("Myths and misleading claims", "भ्रांतियाँ और भ्रामक दावे"), b("How to spot a dangerous health claim.", "खतरनाक स्वास्थ्य दावे को कैसे पहचानें।"), [
        "health-myths",
      ]),
    ],
  },
  {
    id: "emergency-recognition",
    index: 3,
    stage: "explorer",
    title: b("Emergency recognition", "आपातकाल की पहचान"),
    subtitle: b("Know when help cannot wait", "जानें कब मदद इंतज़ार नहीं कर सकती"),
    description: b(
      "The signs that mean call now, a civilian ABCDE awareness framework, and the difference between shock and a scare.",
      "वे संकेत जिनका अर्थ है अभी फोन करें, नागरिक ABCDE ढाँचा, और शॉक तथा साधारण डर का अंतर।",
    ),
    icon: "Siren",
    units: [
      unit("emergency-recognition", 1, "er-u1", b("Is this an emergency?", "क्या यह आपातकाल है?"), b("Warning signs that should never be ignored.", "चेतावनी संकेत जिन्हें कभी नज़रअंदाज़ न करें।"), [
        "emergency-recognition",
      ]),
      unit("emergency-recognition", 2, "er-u2", b("The ABCDE awareness frame", "ABCDE जागरूकता ढाँचा"), b("Airway, breathing, circulation, disability, exposure — as awareness, not a procedure.", "वायुमार्ग, साँस, संचार, विकलांगता, संपर्क — जागरूकता के रूप में, प्रक्रिया के रूप में नहीं।"), [
        "emergency-abcde-awareness",
      ]),
      unit("emergency-recognition", 3, "er-u3", b("Time-critical warning signs", "समय-संवेदनशील चेतावनी संकेत"), b("Heart attack, stroke and severe asthma.", "दिल का दौरा, स्ट्रोक और गंभीर दमा।"), [
        "heart-attack-angina",
        "stroke",
        "asthma",
      ]),
      unit("emergency-recognition", 4, "er-u4", b("Shock, allergy and seizures", "शॉक, एलर्जी और दौरे"), b("Whole-body reactions that can worsen quickly.", "पूरे शरीर की प्रतिक्रियाएँ जो जल्दी बिगड़ सकती हैं।"), [
        "seizures",
        "shock-and-severe-allergy",
      ]),
    ],
  },
  {
    id: "first-aid",
    index: 4,
    stage: "practitioner",
    title: b("First aid and immediate response", "प्राथमिक चिकित्सा और तत्काल प्रतिक्रिया"),
    subtitle: b("Safe civilian action while help is coming", "मदद आने तक सुरक्षित नागरिक कदम"),
    description: b(
      "Scene safety, calling for help, CPR awareness, choking, bleeding, burns and the injuries where movement can harm.",
      "जगह की सुरक्षा, मदद बुलाना, सीपीआर जागरूकता, दम घुटना, रक्तस्राव, जलन और वे चोटें जिनमें हिलाना नुकसान कर सकता है।",
    ),
    icon: "HandHeart",
    units: [
      unit("first-aid", 1, "fa-u1", b("First aid foundations", "प्राथमिक चिकित्सा की नींव"), b("Safety, consent, calling and handover.", "सुरक्षा, सहमति, कॉल और हैंडओवर।"), [
        "first-aid-foundations",
        "scene-safety-calling",
      ]),
      unit("first-aid", 2, "fa-u2", b("CPR and choking", "सीपीआर और दम घुटना"), b("Cardiac arrest awareness and airway obstruction.", "हृदय रुकने की जागरूकता और वायुमार्ग में रुकावट।"), [
        "cpr-choking",
      ]),
      unit("first-aid", 3, "fa-u3", b("Bleeding, burns and injuries", "रक्तस्राव, जलन और चोटें"), b("Control bleeding, cool burns, protect injuries.", "रक्तस्राव रोकें, जलन ठंडा करें, चोट बचाएँ।"), [
        "severe-bleeding-burns",
        "fractures-and-head-injury",
      ]),
      unit("first-aid", 4, "fa-u4", b("Heat, cold and bites", "गर्मी, ठंड और काटना"), b("Temperature illness, animal bites and stings.", "तापमान से बीमारी, जानवर का काटना और डंक।"), [], [
        b("Cold exposure, bites and stings", "ठंड लगना, काटना और डंक"),
      ]),
    ],
  },
  {
    id: "major-emergencies",
    index: 5,
    stage: "advanced",
    title: b("Major medical emergencies", "बड़े चिकित्सकीय आपातकाल"),
    subtitle: b("Critical recognition, explained plainly", "गंभीर पहचान, सरल भाषा में"),
    description: b(
      "Cardiac arrest, severe allergic reactions, diabetic crises, meningitis and acute abdominal emergencies.",
      "हृदय रुकना, गंभीर एलर्जी, मधुमेह संकट, मस्तिष्क ज्वर और पेट की तीव्र आपात स्थितियाँ।",
    ),
    icon: "HeartPulse",
    units: [
      unit("major-emergencies", 1, "me-u1", b("Heart and circulation", "हृदय और संचार"), b("Cardiac arrest and the chain of survival.", "हृदय रुकना और जीवन रक्षा श्रृंखला।"), [], [
        b("Cardiac arrest and the chain of survival", "हृदय रुकना और जीवन रक्षा श्रृंखला"),
      ]),
      unit("major-emergencies", 2, "me-u2", b("Breathing and allergy", "साँस और एलर्जी"), b("Severe asthma, anaphylaxis and airway swelling.", "गंभीर दमा, एनाफिलैक्सिस और वायुमार्ग की सूजन।"), [], [
        b("Severe asthma and anaphylaxis", "गंभीर दमा और एनाफिलैक्सिस"),
      ]),
      unit("major-emergencies", 3, "me-u3", b("Metabolic and infection", "चयापचय और संक्रमण"), b("Hypoglycaemia, ketoacidosis, sepsis and meningitis.", "कम शर्करा, कीटोएसिडोसिस, सेप्सिस और मस्तिष्क ज्वर।"), [
        "sepsis",
      ], [
        b("Diabetic emergencies", "मधुमेह संकट"),
      ]),
      unit("major-emergencies", 4, "me-u4", b("Bleeding and the abdomen", "रक्तस्राव और पेट"), b("Internal bleeding and acute abdominal pain.", "अंदरूनी रक्तस्राव और पेट का तीव्र दर्द।"), [], [
        b("Internal bleeding", "अंदरूनी रक्तस्राव"),
        b("Meningitis and the acute abdomen", "मस्तिष्क ज्वर और तीव्र पेट दर्द"),
      ]),
    ],
  },
  {
    id: "common-diseases",
    index: 6,
    stage: "explorer",
    title: b("Common diseases and conditions", "सामान्य बीमारियाँ और स्थितियाँ"),
    subtitle: b("Everyday health intelligence", "रोज़मर्रा की स्वास्थ्य समझ"),
    description: b(
      "High blood pressure, diabetes, asthma, infections, digestive and kidney conditions, and long-term illness.",
      "उच्च रक्तचाप, मधुमेह, दमा, संक्रमण, पाचन और गुर्दा संबंधी स्थितियाँ, और दीर्घकालिक बीमारी।",
    ),
    icon: "Stethoscope",
    units: [
      unit("common-diseases", 1, "cd-u1", b("Heart and metabolic conditions", "हृदय और चयापचय संबंधी बीमारियाँ"), b("Blood pressure and diabetes, the two most common long-term conditions.", "रक्तचाप और मधुमेह, दो सबसे आम दीर्घकालिक बीमारियाँ।"), [
        "diabetes-hypoglycaemia",
        "thyroid-explained",
      ], [b("Living with high blood pressure", "उच्च रक्तचाप के साथ जीना")]),
      unit("common-diseases", 2, "cd-u2", b("Lungs and fever", "फेफड़े और बुखार"), b("Asthma and fevers that need assessment.", "दमा और वे बुखार जिनमें जाँच चाहिए।"), [
        "dengue-malaria-fever",
      ], [b("Everyday asthma control", "रोज़ का दमा नियंत्रण")]),
      unit("common-diseases", 3, "cd-u3", b("Digestion and kidneys", "पाचन और गुर्दे"), b("Reflux, diarrhoea, stones and urinary infection.", "रिफ्लक्स, दस्त, पथरी और मूत्र संक्रमण।"), [], [
        b("Digestive conditions", "पाचन संबंधी स्थितियाँ"),
        b("Kidney and urinary conditions", "गुर्दा और मूत्र संबंधी स्थितियाँ"),
      ]),
      unit("common-diseases", 4, "cd-u4", b("Living with a long-term condition", "दीर्घकालिक बीमारी के साथ जीना"), b("Consistent care, warning signs and cancer awareness.", "नियमित देखभाल, चेतावनी संकेत और कैंसर की समझ।"), [
        "cancer-basics-and-screening",
      ], [
        b("Living with a long-term condition", "दीर्घकालिक बीमारी के साथ जीना"),
      ]),
    ],
  },
  {
    id: "public-health",
    index: 7,
    stage: "explorer",
    title: b("Public health and community medicine", "जन स्वास्थ्य और सामुदायिक चिकित्सा"),
    subtitle: b("Protecting the people around you", "अपने आसपास के लोगों की रक्षा"),
    description: b(
      "How disease spreads through communities, clean water, food safety, vaccination, vectors, TB and health misinformation.",
      "बीमारी समुदाय में कैसे फैलती है, साफ पानी, खाद्य सुरक्षा, टीकाकरण, वाहक, तपेदिक और स्वास्थ्य भ्रांतियाँ।",
    ),
    icon: "Users",
    units: [
      unit("public-health", 1, "ph-u1", b("Public health basics", "जन स्वास्थ्य की बुनियाद"), b("Outbreaks, vaccination and community immunity.", "प्रकोप, टीकाकरण और सामुदायिक प्रतिरक्षा।"), [
        "public-health",
        "vaccines-how-they-protect",
      ]),
      unit("public-health", 2, "ph-u2", b("Water, food and hygiene", "पानी, भोजन और स्वच्छता"), b("The everyday routes that carry infection.", "संक्रमण फैलाने वाले रोज़मर्रा के रास्ते।"), [
        "food-nutrients-and-labels",
      ], [
        b("Safe water and sanitation at home", "घर पर सुरक्षित पानी और स्वच्छता"),
      ]),
      unit("public-health", 3, "ph-u3", b("Vectors and tuberculosis", "वाहक और तपेदिक"), b("Mosquito-borne illness and TB awareness.", "मच्छर से फैलने वाली बीमारी और टीबी की समझ।"), [], [
        b("Mosquito-borne illness", "मच्छर से फैलने वाली बीमारी"),
        b("Tuberculosis awareness", "तपेदिक की समझ"),
      ]),
      unit("public-health", 4, "ph-u4", b("Misinformation", "गलत जानकारी"), b("Why a confident claim is not evidence.", "भरोसेमंद दिखने वाला दावा साक्ष्य क्यों नहीं है।"), [
        "evaluating-health-claims",
      ]),
    ],
  },
  {
    id: "environment-disaster",
    index: 8,
    stage: "practitioner",
    title: b("Environmental and disaster medicine", "पर्यावरण और आपदा चिकित्सा"),
    subtitle: b("Crisis preparedness for ordinary people", "आम लोगों के लिए संकट की तैयारी"),
    description: b(
      "Heatwaves, floods, drowning, fires, smoke, electrical injury and the first hour of a disaster.",
      "लू, बाढ़, डूबना, आग, धुआँ, बिजली की चोट और आपदा का पहला घंटा।",
    ),
    icon: "CloudLightning",
    units: [
      unit("environment-disaster", 1, "ed-u1", b("Heat and cold", "गर्मी और ठंड"), b("Heat exhaustion, heatstroke and cold exposure.", "गर्मी से थकावट, लू लगना और ठंड लगना।"), [
        "heat-illness",
      ], [
        b("Cold exposure and hypothermia", "ठंड लगना और हाइपोथर्मिया"),
      ]),
      unit("environment-disaster", 2, "ed-u2", b("Water and flooding", "पानी और बाढ़"), b("Drowning, flood safety and contaminated water.", "डूबना, बाढ़ सुरक्षा और दूषित पानी।"), [
        "flood-water-safety",
      ]),
      unit("environment-disaster", 3, "ed-u3", b("Fire, smoke and electricity", "आग, धुआँ और बिजली"), b("Scene safety and smoke inhalation.", "जगह की सुरक्षा और धुआँ अंदर जाना।"), [
        "fire-smoke-safety",
      ]),
      unit("environment-disaster", 4, "ed-u4", b("Preparedness", "तैयारी"), b("What to keep ready and how to communicate.", "क्या तैयार रखें और संवाद कैसे करें।"), [
        "household-disaster-preparedness",
      ]),
    ],
  },
  {
    id: "medicines",
    index: 9,
    stage: "explorer",
    title: b("Medicines and treatment literacy", "दवाएँ और इलाज की समझ"),
    subtitle: b("Understand treatment without self-medicating", "खुद दवा लिए बिना इलाज समझें"),
    description: b(
      "Labels, prescriptions, interactions, antibiotics, storage, expiry and why sharing medicine is dangerous.",
      "लेबल, पर्चे, परस्पर असर, एंटीबायोटिक, भंडारण, एक्सपायरी और दवा साझा करना खतरनाक क्यों है।",
    ),
    icon: "Pill",
    units: [
      unit("medicines", 1, "med-u1", b("Safe medicine use", "सुरक्षित दवा उपयोग"), b("Right medicine, dose, time and route.", "सही दवा, मात्रा, समय और रास्ता।"), [
        "medication-safety",
        "how-medicines-work",
      ], [
        b("Reading a medicine label", "दवा का लेबल पढ़ना"),
      ]),
      unit("medicines", 2, "med-u2", b("Antibiotics and resistance", "एंटीबायोटिक और प्रतिरोध"), b("Why finishing a course matters and when antibiotics do nothing.", "कोर्स पूरा करना क्यों ज़रूरी है और एंटीबायोटिक कब कुछ नहीं करते।"), [
        "antibiotics-and-resistance",
      ]),
      unit("medicines", 3, "med-u3", b("Myths about treatment", "इलाज की भ्रांतियाँ"), b("Unsafe remedies and misleading claims.", "असुरक्षित नुस्खे और भ्रामक दावे।"), [], [
        b("Unsafe home remedies", "असुरक्षित घरेलू नुस्खे"),
      ]),
    ],
  },
  {
    id: "mental-health",
    index: 10,
    stage: "practitioner",
    title: b("Mental health and psychological first aid", "मानसिक स्वास्थ्य और मनोवैज्ञानिक प्राथमिक सहायता"),
    subtitle: b("Understanding human wellbeing", "मानव कल्याण को समझना"),
    description: b(
      "Stress, anxiety, panic, depression, sleep and how to support someone in distress without diagnosing them.",
      "तनाव, चिंता, पैनिक, अवसाद, नींद और मुश्किल में किसी का साथ देना, बिना निदान किए।",
    ),
    icon: "Brain",
    units: [
      unit("mental-health", 1, "mh-u1", b("Understanding distress", "मुश्किल को समझना"), b("Depression, anxiety and panic attacks.", "अवसाद, चिंता और पैनिक अटैक।"), [
        "depression-anxiety",
      ]),
      unit("mental-health", 2, "mh-u2", b("Mental health crises", "मानसिक स्वास्थ्य संकट"), b("When someone is not safe and needs urgent help.", "जब कोई सुरक्षित न हो और तुरंत मदद चाहिए।"), [], [
        b("Mental health crises and urgent help", "मानसिक स्वास्थ्य संकट और तुरंत मदद"),
      ]),
      unit("mental-health", 3, "mh-u3", b("Psychological first aid", "मनोवैज्ञानिक प्राथमिक सहायता"), b("Listening, safety and professional support.", "सुनना, सुरक्षा और पेशेवर सहायता।"), [
        "supporting-distress",
      ]),
    ],
  },
  {
    id: "special-populations",
    index: 11,
    stage: "practitioner",
    title: b("Special population medical literacy", "विशेष समूहों की चिकित्सा समझ"),
    subtitle: b("Different bodies, different warning signs", "अलग शरीर, अलग चेतावनी संकेत"),
    description: b(
      "Children, pregnant people, older adults and people with disabilities: what changes and when to escalate.",
      "बच्चे, गर्भवती, वरिष्ठ नागरिक और विकलांग लोग: क्या बदलता है और कब तुरंत मदद लें।",
    ),
    icon: "Baby",
    units: [
      unit("special-populations", 1, "sp-u1", b("Children", "बच्चे"), b("Fever, dehydration and the signs that need care now.", "बुखार, पानी की कमी और तुरंत जाँच वाले संकेत।"), [
        "child-fever",
        "poisoning",
      ]),
      unit("special-populations", 2, "sp-u2", b("Pregnancy", "गर्भावस्था"), b("Warning signs that should never wait.", "चेतावनी संकेत जिन्हें कभी इंतज़ार नहीं करना चाहिए।"), [
        "puberty-menstrual-health",
        "pregnancy-warning-signs",
      ]),
      unit("special-populations", 3, "sp-u3", b("Older adults and disability", "वरिष्ठ नागरिक और विकलांगता"), b("Falls, confusion, medication and safe support.", "गिरना, भ्रम, दवा और सुरक्षित सहायता।"), [
        "ageing-falls-and-frailty",
      ]),
    ],
  },
  {
    id: "challenge",
    index: 12,
    stage: "scholar",
    title: b("The civilian medical response challenge", "नागरिक चिकित्सा प्रतिक्रिया चुनौती"),
    subtitle: b("Bring the whole academy together", "पूरी अकादमी को साथ जोड़ें"),
    description: b(
      "Realistic situations with several decisions each — scene safety, recognition, escalation and the safe civilian action.",
      "वास्तविक परिदृश्य, हर एक में कई निर्णय — जगह की सुरक्षा, पहचान, तुरंत मदद और सुरक्षित नागरिक कदम।",
    ),
    icon: "ShieldCheck",
    units: [
      unit("challenge", 1, "ch-u1", b("Collapse and stroke", "बेहोशी और स्ट्रोक"), b("A person goes down; someone's face changes.", "कोई गिर जाता है; किसी का चेहरा बदल जाता है।"), [
        "scenario-collapse",
      ], [
        b("Scenario: the face that changes", "परिदृश्य: बदलता चेहरा"),
      ]),
      unit("challenge", 2, "ch-u2", b("Breathing and allergy", "साँस और एलर्जी"), b("Severe breathlessness and a fast allergic reaction.", "गंभीर साँस फूलना और तेज़ एलर्जी प्रतिक्रिया।"), [], [
        b("Scenario: severe breathlessness", "परिदृश्य: गंभीर साँस फूलना"),
      ]),
      unit("challenge", 3, "ch-u3", b("Injury and heat", "चोट और गर्मी"), b("A road collision and dehydration in a heatwave.", "सड़क दुर्घटना और लू में पानी की कमी।"), [], [
        b("Scenario: road collision", "परिदृश्य: सड़क दुर्घटना"),
        b("Scenario: heatwave dehydration", "परिदृश्य: लू में पानी की कमी"),
      ]),
      unit("challenge", 4, "ch-u4", b("Final readiness", "अंतिम तैयारी"), b("Infection, the abdomen and the final examination.", "संक्रमण, पेट और अंतिम परीक्षा।"), [], [
        b("Scenario: abdominal infection", "परिदृश्य: पेट का संक्रमण"),
        b("The final examination", "अंतिम परीक्षा"),
      ]),
    ],
  },
];

/** The advanced tracks named in the brief. Only units with lessons are published. */
export interface AcademyTrack {
  id: string;
  title: Bi;
  description: Bi;
  lessonIds: string[];
  planned: Bi[];
}

const track = (
  id: string,
  title: Bi,
  description: Bi,
  lessonIds: string[],
  planned: Bi[] = [],
): AcademyTrack => ({ id, title, description, lessonIds, planned });

export const ACADEMY_SCHOLAR_TRACK: AcademyTrack[] = [
  track("pathology", b("Human pathology", "मानव रोग विज्ञान"), b("How cells and tissues change in disease.", "बीमारी में कोशिकाएँ और ऊतक कैसे बदलते हैं।"), [], [
    b("Cell injury and repair", "कोशिका की चोट और मरम्मत"),
  ]),
  track("immunology", b("Immunology", "प्रतिरक्षा विज्ञान"), b("The immune system in health and disease.", "स्वास्थ्य और बीमारी में प्रतिरक्षा तंत्र।"), ["immune-response"]),
  track("microbiology", b("Microbiology", "सूक्ष्मजीव विज्ञान"), b("Bacteria, viruses, fungi and parasites.", "जीवाणु, विषाणु, कवक और परजीवी।"), ["infection-basics"]),
  track("genetics", b("Medical genetics", "चिकित्सा आनुवंशिकी"), b("Genes, inheritance and genetic conditions.", "जीन, वंशानुक्रम और अनुवांशिक स्थितियाँ।"), [], [
    b("How traits are inherited", "गुण कैसे विरासत में मिलते हैं"),
  ]),
  track("neuroscience", b("Neuroscience", "तंत्रिका विज्ञान"), b("How the brain and nerves produce movement, thought and feeling.", "मस्तिष्क और तंत्रिकाएँ गति, विचार और भावना कैसे बनाते हैं।"), [], [
    b("How nerves carry signals", "तंत्रिकाएँ संकेत कैसे ले जाती हैं"),
  ]),
  track("epidemiology", b("Epidemiology", "महामारी विज्ञान"), b("How disease is counted and controlled in populations.", "आबादी में बीमारी कैसे गिनी और नियंत्रित की जाती है।"), ["public-health"]),
  track("research-literacy", b("Clinical research literacy", "नैदानिक शोध साक्षरता"), b("Trials, bias, effect size and uncertainty.", "परीक्षण, पूर्वाग्रह, प्रभाव आकार और अनिश्चितता।"), ["evidence-literacy"]),
  track("ethics", b("Medical ethics", "चिकित्सा नैतिकता"), b("Consent, confidentiality, equity and dignity.", "सहमति, गोपनीयता, समानता और गरिमा।"), ["ethics-consent"]),
  track("evidence-based-medicine", b("Evidence-based medicine", "साक्ष्य-आधारित चिकित्सा"), b("Why guidelines change and how to read them.", "दिशानिर्देश क्यों बदलते हैं और उन्हें कैसे पढ़ें।"), ["evidence-literacy"]),
  track("healthcare-systems", b("Healthcare systems", "स्वास्थ्य सेवा व्यवस्था"), b("PHC, CHC, district hospitals and referral in India.", "भारत में पीएचसी, सीएचसी, जिला अस्पताल और रेफरल।"), ["public-health"]),
];

export const ACADEMY_CONTENT_VERSION = "2026.12.4";
