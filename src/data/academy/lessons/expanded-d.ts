import { b, type Lesson } from "../types";

/**
 * Public health lesson for Academy 2.0.
 *
 * Written in Lifeline's own words from the linked official sources. India's
 * service structure (ASHA, PHC, CHC, district hospital) is described as it is
 * published by NHM; nothing here is clinically reviewed.
 */

export const PUBLIC_HEALTH_LESSON: Lesson = {
  id: "public-health",
  moduleId: "m23",
  title: b("Public health and the Indian health system", "जन स्वास्थ्य और भारतीय स्वास्थ्य व्यवस्था"),
  summary: b(
    "Prevention works at the level of a whole community, and India's system has a named first point of contact.",
    "रोकथाम पूरे समुदाय के स्तर पर काम करती है, और भारत की व्यवस्था का पहला संपर्क-बिंदु तय है।",
  ),
  objectives: [
    b("Explain how vaccination protects a community, not only a person.", "टीकाकरण व्यक्ति के साथ समुदाय को कैसे बचाता है, समझाएँ।"),
    b("Name the levels of India's public health system.", "भारत की जन स्वास्थ्य व्यवस्था के स्तर बताएँ।"),
    b("Recognise an outbreak signal in your own area.", "अपने इलाके में प्रकोप का संकेत पहचानें।"),
  ],
  whyItMatters: b(
    "Clean water, vaccination and early outbreak reporting prevent more illness than any single treatment. Knowing where to go also prevents delay.",
    "साफ़ पानी, टीकाकरण और शुरुआती प्रकोप की सूचना किसी भी एक इलाज से ज़्यादा बीमारी रोकते हैं। यह जानना भी ज़रूरी है कि कहाँ जाना है, ताकि देरी न हो।",
  ),
  plain: [
    b(
      "Public health asks what makes a whole village or city sick, not only one patient. Water, air, food, housing and vaccination are its tools.",
      "जन स्वास्थ्य पूछता है कि पूरा गाँव या शहर क्यों बीमार होता है, केवल एक मरीज़ क्यों नहीं। पानी, हवा, भोजन, आवास और टीकाकरण इसके साधन हैं।",
    ),
    b(
      "When many people fall ill at once with the same symptoms, that pattern is a signal to report, not to treat each case quietly.",
      "जब एक साथ कई लोगों को एक जैसे लक्षण हों, तो यह पैटर्न सूचना देने का संकेत है, हर मामले को चुपचाप इलाज करने का नहीं।",
    ),
  ],
  definition: b(
    "Epidemiology is the study of how disease is distributed and controlled in populations. An outbreak is more cases than expected in a place and time.",
    "महामारी विज्ञान यह अध्ययन है कि बीमारी आबादी में कैसे फैलती और नियंत्रित होती है। प्रकोप किसी जगह और समय में अपेक्षा से ज़्यादा मामले हैं।",
  ),
  anatomy: b(
    "There is no single organ here. The population is the patient: its water, air, food, housing and access to care.",
    "यहाँ कोई एक अंग नहीं है। आबादी ही मरीज़ है: उसका पानी, हवा, भोजन, आवास और इलाज तक पहुँच।",
  ),
  causes: [
    b("Contaminated water, poor sanitation, crowding, low vaccine coverage and delayed reporting drive outbreaks.", "दूषित पानी, खराब स्वच्छता, भीड़, कम टीकाकरण और देर से सूचना प्रकोप बढ़ाते हैं।"),
    b("Antibiotic resistance and climate change are making some outbreaks harder to control.", "एंटीबायोटिक प्रतिरोध और जलवायु परिवर्तन कुछ प्रकोपों को काबू करना मुश्किल बना रहे हैं।"),
  ],
  symptoms: {
    common: [b("Several people with fever or diarrhoea at once", "एक साथ कई लोगों को बुखार या दस्त"), b("A shared water source after illness", "बीमारी के बाद साझा पानी का स्रोत")],
    lessCommon: [b("Unusual number of cases at a clinic", "क्लिनिक में असामान्य संख्या में मामले")],
    serious: [b("Deaths from a fever cluster", "बुखार के समूह में मौतें"), b("Illness after a mass gathering", "बड़े जमावड़े के बाद बीमारी")],
    emergency: [b("A cluster of severe breathing illness", "गंभीर साँस की बीमारी का समूह"), b("Sudden deaths in water or food", "पानी या भोजन से अचानक मौतें")],
  },
  diagnosis: [
    b("Public health teams test samples, trace contacts and compare counts with the usual baseline.", "जन स्वास्थ्य टीमें नमूने जाँचती, संपर्क खोजती और संख्या की सामान्य आधार से तुलना करती हैं।"),
  ],
  treatment: [
    b("Control means breaking transmission: safe water, hygiene, vaccination, vector control and isolation when needed.", "नियंत्रण का अर्थ संचरण तोड़ना है: सुरक्षित पानी, स्वच्छता, टीकाकरण, वाहक नियंत्रण और ज़रूरत पर अलग रखना।"),
  ],
  prevention: [
    b("Vaccinate on schedule; community protection depends on enough people being vaccinated.", "समय पर टीके लगवाएँ; सामुदायिक सुरक्षा पर्याप्त लोगों के टीकाकरण पर निर्भर है।"),
    b("Treat drinking water, wash hands and keep food covered.", "पीने का पानी साफ़ करें, हाथ धोएँ और खाना ढककर रखें।"),
  ],
  doNow: [
    b("Report a cluster of similar illness to the local health worker or health centre.", "एक जैसी बीमारी के समूह की सूचना स्थानीय स्वास्थ्य कार्यकर्ता या केंद्र को दें।"),
    b("For an urgent emergency, call 112; for ambulance where available, 108.", "तत्काल आपातकाल में 112; जहाँ उपलब्ध हो एम्बुलेंस के लिए 108 पर कॉल करें।"),
  ],
  avoid: [
    b("Do not assume a cluster is 'just seasonal' without reporting it.", "बिना सूचना दिए यह न मानें कि समूह 'बस मौसमी' है।"),
    b("Do not share antibiotics across a community.", "समुदाय में एंटीबायोटिक साझा न करें।"),
  ],
  scenario: {
    title: b("Six cases in one lane", "एक गली में छह मामले"),
    body: b(
      "Six households in one lane report fever and loose stools within two days. They share a hand pump.",
      "एक गली के छह घरों में दो दिन में बुखार और दस्त की सूचना है। सब एक हैंडपंप साझा करते हैं।",
    ),
    takeaway: b("Report the cluster and stop using the suspect water while it is tested.", "समूह की सूचना दें और जाँच तक संदिग्ध पानी का उपयोग रोकें।"),
  },
  terms: [
    { term: b("ASHA worker", "आशा कार्यकर्ता"), meaning: b("A trained community health worker and first link to the health system.", "प्रशिक्षित सामुदायिक स्वास्थ्य कार्यकर्ता और व्यवस्था की पहली कड़ी।") },
    { term: b("PHC", "पीएचसी"), meaning: b("Primary Health Centre: the first facility for basic care and referral.", "प्राथमिक स्वास्थ्य केंद्र: बुनियादी देखभाल और रेफरल की पहली सुविधा।") },
    { term: b("CHC", "सीएचसी"), meaning: b("Community Health Centre: a larger referral facility than a PHC.", "सामुदायिक स्वास्थ्य केंद्र: पीएचसी से बड़ी रेफरल सुविधा।") },
  ],
  takeaways: [
    b("Prevention is a community action.", "रोकथाम सामुदायिक कार्रवाई है।"),
    b("ASHA → PHC → CHC → district hospital.", "आशा → पीएचसी → सीएचसी → जिला अस्पताल।"),
    b("Reporting a cluster early can stop an outbreak.", "समूह की जल्दी सूचना प्रकोप रोक सकती है।"),
  ],
  quiz: [
    {
      id: "q1",
      kind: "multiple-answer",
      prompt: b("Which are core public health actions? Select all that apply.", "कौन से मूल जन स्वास्थ्य कदम हैं? सभी चुनें।"),
      options: [b("Safe drinking water", "सुरक्षित पीने का पानी"), b("Vaccination", "टीकाकरण"), b("Outbreak reporting", "प्रकोप की सूचना"), b("Selling antibiotics without a prescription", "बिना पर्चे एंटीबायोटिक बेचना")],
      answers: [0, 1, 2],
      explanation: b("Water, vaccines and reporting protect populations. Unregulated antibiotics increase resistance.", "पानी, टीके और सूचना आबादी बचाते हैं। बिना नियंत्रण एंटीबायोटिक प्रतिरोध बढ़ाते हैं।"),
      difficulty: 2,
    },
    {
      id: "q2",
      kind: "fill-in-term",
      prompt: b("A trained community health worker in India is called an ______ worker.", "भारत में प्रशिक्षित सामुदायिक स्वास्थ्य कार्यकर्ता को ______ कार्यकर्ता कहते हैं।"),
      accepted: ["asha", "aasha"],
      explanation: b("ASHA workers link households to the public health system.", "आशा कार्यकर्ता घरों को जन स्वास्थ्य व्यवस्था से जोड़ती हैं।"),
      difficulty: 2,
    },
    {
      id: "q3",
      kind: "rapid-check",
      prompt: b("Many people in one lane fall ill with the same symptoms. What should you do?", "एक गली में कई लोगों को एक जैसे लक्षण होते हैं। क्या करें?"),
      options: [b("Report the cluster to the health worker", "समूह की सूचना स्वास्थ्य कार्यकर्ता को दें"), b("Wait for the season to change", "मौसम बदलने का इंतज़ार करें"), b("Treat only your own family", "केवल अपने परिवार का इलाज करें"), b("Share one antibiotic", "एक एंटीबायोटिक साझा करें")],
      answer: 0,
      explanation: b("A cluster is a signal. Reporting starts the investigation and control.", "समूह एक संकेत है। सूचना से जाँच और नियंत्रण शुरू होता है।"),
      difficulty: 1,
    },
    {
      id: "q4",
      kind: "true-false",
      prompt: b("A Community Health Centre (CHC) is a larger referral facility than a Primary Health Centre (PHC).", "सामुदायिक स्वास्थ्य केंद्र (सीएचसी) प्राथमिक स्वास्थ्य केंद्र (पीएचसी) से बड़ी रेफरल सुविधा है।"),
      options: [b("True", "सही"), b("False", "गलत")],
      answer: 0,
      explanation: b("The public system moves from ASHA and PHC towards CHC and district hospital as needs grow.", "ज़रूरत बढ़ने पर जन व्यवस्था आशा और पीएचसी से सीएचसी और जिला अस्पताल की ओर जाती है।"),
      difficulty: 2,
    },
  ],
  sourceIds: ["nhm-india", "mohfw-health", "ncdc-india", "who-emergency-care"],
  tags: ["public health", "epidemic", "vaccine", "asha", "phc", "जन स्वास्थ्य", "प्रकोप"],
  readingMinutes: 6,
};

export const PUBLIC_HEALTH_LESSONS: Lesson[] = [PUBLIC_HEALTH_LESSON];
