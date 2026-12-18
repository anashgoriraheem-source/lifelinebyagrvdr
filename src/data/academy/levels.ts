import { b, type AcademyLevel, type AcademyLevelId, type AcademyModule } from "./types";

/**
 * The curriculum spine: seven levels and the twenty-nine modules the academy is
 * written against. Modules are always visible so a learner can see the whole
 * path; only modules with published lessons claim to have lessons.
 *
 * Module ids stay stable (`m1`–`m29`) because lessons reference them; the
 * exported order, level and display number are derived from `LEVEL_PLAN`.
 */
export const ACADEMY_LEVELS: AcademyLevel[] = [
  {
    id: 1,
    title: b("Foundations", "नींव"),
    subtitle: b("How the body works", "शरीर कैसे काम करता है"),
    description: b(
      "Start with the body itself: cells, organs, systems, and the measurements clinicians use every day.",
      "शरीर से शुरुआत करें: कोशिकाएँ, अंग, तंत्र और वे माप जो डॉक्टर हर दिन उपयोग करते हैं।",
    ),
    audience: b("For anyone new to health subjects", "उन लोगों के लिए जो स्वास्थ्य विषय में नए हैं"),
  },
  {
    id: 2,
    title: b("First Aid Foundations", "प्राथमिक चिकित्सा की नींव"),
    subtitle: b("Safe first actions while help is coming", "मदद आने तक सुरक्षित पहले कदम"),
    description: b(
      "Scene safety, calling for help, CPR awareness, choking, bleeding, burns, seizures and the everyday injuries a bystander can help with.",
      "जगह की सुरक्षा, मदद बुलाना, सीपीआर की जानकारी, दम घुटना, रक्तस्राव, जलन, दौरे और रोज़मर्रा की वे चोटें जिनमें पास का व्यक्ति मदद कर सकता है।",
    ),
    audience: b("For every household", "हर घर के लिए"),
  },
  {
    id: 3,
    title: b("Emergency Recognition", "आपातकाल की पहचान"),
    subtitle: b("Recognise danger and act safely", "खतरे को पहचानें और सुरक्षित कदम उठाएँ"),
    description: b(
      "Learn the warning signs that need help now, and how to tell a serious emergency from something that can wait.",
      "उन चेतावनी संकेतों को जानें जिनमें तुरंत मदद चाहिए, और गंभीर आपातकाल को उस स्थिति से अलग पहचानें जो इंतज़ार कर सकती है।",
    ),
    audience: b("For every household", "हर घर के लिए"),
  },
  {
    id: 4,
    title: b("Practical Civilian Response", "व्यावहारिक नागरिक प्रतिक्रिया"),
    subtitle: b("What a bystander can safely do", "पास का व्यक्ति सुरक्षित रूप से क्या कर सकता है"),
    description: b(
      "Communication, handover to responders, psychological first aid and safe support for people in distress — without dangerous procedures.",
      "संवाद, राहतकर्मियों को जानकारी सौंपना, मनोवैज्ञानिक प्राथमिक सहायता और मुश्किल में लोगों को सुरक्षित सहारा — बिना खतरनाक प्रक्रियाओं के।",
    ),
    audience: b("For confident learners and caregivers", "आत्मविश्वासी शिक्षार्थियों और देखभाल करने वालों के लिए"),
  },
  {
    id: 5,
    title: b("Medical Knowledge", "चिकित्सा ज्ञान"),
    subtitle: b("Common and serious conditions, explained plainly", "सामान्य और गंभीर स्थितियाँ, सरल भाषा में"),
    description: b(
      "Heart, lung, brain, digestive, metabolic, infectious and critical conditions, plus children, women, older adults and mental health.",
      "हृदय, फेफड़े, मस्तिष्क, पाचन, चयापचय, संक्रामक और गंभीर स्थितियाँ, साथ ही बच्चे, महिलाएँ, वरिष्ठ नागरिक और मानसिक स्वास्थ्य।",
    ),
    audience: b("For adults, caregivers and confident learners", "वयस्कों, देखभाल करने वालों और आत्मविश्वासी शिक्षार्थियों के लिए"),
  },
  {
    id: 6,
    title: b("Disaster Preparedness", "आपदा तैयारी"),
    subtitle: b("Plan before a disruption", "व्यवधान से पहले योजना बनाएँ"),
    description: b(
      "Household plans, supplies, important documents and safe first actions for floods, fires, heatwaves and power cuts.",
      "घर की योजना, आपूर्ति, ज़रूरी दस्तावेज़ और बाढ़, आग, लू तथा बिजली कटौती के लिए सुरक्षित पहले कदम।",
    ),
    audience: b("For every household", "हर घर के लिए"),
  },
  {
    id: 7,
    title: b("Advanced Medical Literacy", "उन्नत चिकित्सा साक्षरता"),
    subtitle: b("Prevention, tests, healthcare and evidence", "रोकथाम, जाँच, स्वास्थ्य सेवा और साक्ष्य"),
    description: b(
      "Prevention, medical tests, medication safety, the health system, evidence and ethics, and how to tell reliable health information from noise.",
      "रोकथाम, जाँच, दवा सुरक्षा, स्वास्थ्य व्यवस्था, साक्ष्य और नैतिकता, और भरोसेमंद स्वास्थ्य जानकारी को शोर से अलग कैसे पहचानें।",
    ),
    audience: b("For every learner", "हर शिक्षार्थी के लिए"),
  },
];

const BASE_MODULES: AcademyModule[] = [
  {
    id: "m1",
    level: 1,
    number: 1,
    title: b("Understanding the human body", "मानव शरीर को समझना"),
    description: b(
      "Cells, tissues, organs and systems, and how the body keeps itself steady.",
      "कोशिकाएँ, ऊतक, अंग और तंत्र, और शरीर खुद को संतुलित कैसे रखता है।",
    ),
    topics: [
      b("Cells, tissues and organs", "कोशिकाएँ, ऊतक और अंग"),
      b("Organ systems working together", "अंग तंत्र का साथ काम करना"),
      b("Homeostasis", "आंतरिक संतुलन (होमियोस्टेसिस)"),
      b("Basic physiology", "बुनियादी शरीर-क्रिया"),
      b("Temperature, pulse, blood pressure, breathing, oxygen", "तापमान, नाड़ी, रक्तचाप, साँस, ऑक्सीजन"),
      b("Hydration and electrolytes", "पानी और इलेक्ट्रोलाइट संतुलन"),
    ],
  },
  {
    id: "m2",
    level: 1,
    number: 2,
    title: b("The major organ systems", "शरीर के प्रमुख अंग तंत्र"),
    description: b(
      "A tour of eleven systems: what each does, what goes wrong, and which signs matter.",
      "ग्यारह तंत्रों की यात्रा: हर एक क्या करता है, क्या गड़बड़ होती है, और कौन से संकेत मायने रखते हैं।",
    ),
    topics: [
      b("Cardiovascular", "हृदय और रक्तवाहिका"),
      b("Respiratory", "श्वसन"),
      b("Nervous", "तंत्रिका"),
      b("Digestive", "पाचन"),
      b("Musculoskeletal", "मांसपेशी और कंकाल"),
      b("Urinary", "मूत्र"),
      b("Endocrine", "अंतःस्रावी (हार्मोन)"),
      b("Immune and lymphatic", "प्रतिरक्षा और लसीका"),
      b("Skin (integumentary)", "त्वचा"),
      b("Reproductive", "प्रजनन"),
    ],
  },
  {
    id: "m3",
    level: 1,
    number: 3,
    title: b("Understanding medical measurements", "चिकित्सकीय माप को समझना"),
    description: b(
      "What a reading means, what it does not mean, and why context changes everything.",
      "कोई रीडिंग क्या बताती है, क्या नहीं बताती, और संदर्भ सब कुछ क्यों बदल देता है।",
    ),
    topics: [
      b("Blood pressure", "रक्तचाप"),
      b("Blood glucose", "खून में शर्करा"),
      b("Body temperature", "शरीर का तापमान"),
      b("Pulse and breathing rate", "नाड़ी और साँस की गति"),
      b("Oxygen saturation", "ऑक्सीजन संतृप्ति"),
      b("BMI and its limits", "बीएमआई और उसकी सीमाएँ"),
      b("Reading a laboratory report", "लैब रिपोर्ट पढ़ना"),
      b("Why one reading is not a diagnosis", "एक रीडिंग निदान क्यों नहीं है"),
    ],
  },
  {
    id: "m4",
    level: 2,
    number: 4,
    title: b("Cardiovascular conditions", "हृदय और रक्तवाहिका की बीमारियाँ"),
    description: b(
      "High and low blood pressure, coronary disease, heart attack, heart failure, rhythm problems and stroke.",
      "उच्च और निम्न रक्तचाप, हृदय की धमनी रोग, दिल का दौरा, हृदय विफलता, धड़कन की गड़बड़ी और स्ट्रोक।",
    ),
    topics: [
      b("High and low blood pressure", "उच्च और निम्न रक्तचाप"),
      b("Coronary artery disease and angina", "हृदय धमनी रोग और एंजाइना"),
      b("Heart attack", "दिल का दौरा"),
      b("Heart failure", "हृदय विफलता"),
      b("Arrhythmias", "धड़कन की गड़बड़ी"),
      b("Stroke and TIA", "स्ट्रोक और क्षणिक इस्केमिक हमला"),
      b("Peripheral vascular disease", "पेरिफेरल वैस्कुलर रोग"),
      b("DVT and pulmonary embolism", "गहरी शिरा घनास्त्रता और फुफ्फुसीय एम्बोलिज़्म"),
    ],
  },
  {
    id: "m5",
    level: 2,
    number: 5,
    title: b("Respiratory conditions", "श्वसन संबंधी बीमारियाँ"),
    description: b(
      "Asthma, infections, COPD, tuberculosis, sleep apnoea and severe breathing difficulty.",
      "दमा, संक्रमण, सीओपीडी, तपेदिक, नींद में साँस रुकना और गंभीर साँस लेने में कठिनाई।",
    ),
    topics: [
      b("Asthma", "दमा"),
      b("Bronchitis and pneumonia", "ब्रोंकाइटिस और निमोनिया"),
      b("Tuberculosis", "तपेदिक"),
      b("COPD", "सीओपीडी"),
      b("Respiratory infections", "श्वसन संक्रमण"),
      b("Allergic respiratory reactions", "एलर्जी से साँस की प्रतिक्रिया"),
      b("Sleep apnoea", "नींद में साँस रुकना"),
      b("Pulmonary embolism", "फुफ्फुसीय एम्बोलिज़्म"),
    ],
  },
  {
    id: "m6",
    level: 2,
    number: 6,
    title: b("Digestive conditions", "पाचन संबंधी बीमारियाँ"),
    description: b(
      "Reflux, ulcers, food poisoning, diarrhoea, appendicitis, gallstones, hepatitis and bowel disease.",
      "एसिड रिफ्लक्स, अल्सर, फूड पॉइज़निंग, दस्त, अपेंडिसाइटिस, पित्त की पथरी, हेपेटाइटिस और आंत की बीमारी।",
    ),
    topics: [
      b("Acid reflux and GERD", "एसिड रिफ्लक्स और जीईआरडी"),
      b("Gastritis and peptic ulcers", "गैस्ट्राइटिस और पेप्टिक अल्सर"),
      b("Food poisoning and gastroenteritis", "फूड पॉइज़निंग और गैस्ट्रोएंटेराइटिस"),
      b("Diarrhoea and constipation", "दस्त और कब्ज़"),
      b("Appendicitis", "अपेंडिसाइटिस"),
      b("Gallstones and pancreatitis", "पित्त की पथरी और अग्न्याशय की सूजन"),
      b("Hepatitis and liver disease", "हेपेटाइटिस और लिवर रोग"),
      b("Inflammatory bowel disease", "आंत की सूजन संबंधी बीमारी"),
      b("Intestinal obstruction", "आंत में रुकावट"),
    ],
  },
  {
    id: "m7",
    level: 2,
    number: 7,
    title: b("Neurological conditions", "तंत्रिका तंत्र की बीमारियाँ"),
    description: b(
      "Headache, epilepsy, stroke, infections of the brain, nerve damage and dementia.",
      "सिरदर्द, मिर्गी, स्ट्रोक, मस्तिष्क का संक्रमण, तंत्रिका क्षति और भूलने की बीमारी।",
    ),
    topics: [
      b("Migraine and tension headache", "माइग्रेन और तनाव सिरदर्द"),
      b("Epilepsy and seizures", "मिर्गी और दौरे"),
      b("Stroke", "स्ट्रोक"),
      b("Meningitis and encephalitis", "मस्तिष्क ज्वर और मस्तिष्क की सूजन"),
      b("Peripheral neuropathy", "पेरिफेरल न्यूरोपैथी"),
      b("Parkinson's disease", "पार्किंसन रोग"),
      b("Dementia", "भूलने की बीमारी (डिमेंशिया)"),
      b("Brain injury and loss of consciousness", "मस्तिष्क की चोट और बेहोशी"),
    ],
  },
  {
    id: "m8",
    level: 2,
    number: 8,
    title: b("Endocrine and metabolic conditions", "अंतःस्रावी और चयापचय संबंधी बीमारियाँ"),
    description: b(
      "Diabetes, low and high blood sugar, thyroid problems, metabolic syndrome and electrolytes.",
      "मधुमेह, कम और ज़्यादा शुगर, थायरॉइड की गड़बड़ी, मेटाबॉलिक सिंड्रोम और इलेक्ट्रोलाइट।",
    ),
    topics: [
      b("Type 1 and Type 2 diabetes", "टाइप 1 और टाइप 2 मधुमेह"),
      b("Hypoglycaemia and hyperglycaemia", "कम और ज़्यादा शर्करा"),
      b("Diabetic ketoacidosis", "डायबिटिक कीटोएसिडोसिस"),
      b("Hypothyroidism and hyperthyroidism", "थायरॉइड की कमी और अधिकता"),
      b("Metabolic syndrome", "मेटाबॉलिक सिंड्रोम"),
      b("Obesity as a medical topic", "मोटापा एक चिकित्सकीय विषय"),
      b("Electrolyte imbalance", "इलेक्ट्रोलाइट असंतुलन"),
    ],
  },
  {
    id: "m9",
    level: 2,
    number: 9,
    title: b("Kidney and urinary conditions", "गुर्दे और मूत्र संबंधी बीमारियाँ"),
    description: b(
      "Urinary infections, stones, kidney injury, chronic kidney disease and dehydration.",
      "मूत्र संक्रमण, पथरी, गुर्दे की चोट, दीर्घकालिक गुर्दा रोग और पानी की कमी।",
    ),
    topics: [
      b("Urinary tract infection", "मूत्र मार्ग संक्रमण"),
      b("Kidney stones", "गुर्दे की पथरी"),
      b("Kidney infection", "गुर्दे का संक्रमण"),
      b("Acute kidney injury", "गुर्दे की तीव्र चोट"),
      b("Chronic kidney disease", "दीर्घकालिक गुर्दा रोग"),
      b("Urinary retention", "पेशाब रुकना"),
      b("Dehydration", "पानी की कमी"),
    ],
  },
  {
    id: "m10",
    level: 2,
    number: 10,
    title: b("Blood and immune system conditions", "रक्त और प्रतिरक्षा तंत्र की बीमारियाँ"),
    description: b(
      "Anaemia, clotting problems, inherited blood disorders, allergies, autoimmunity and sepsis.",
      "खून की कमी, थक्का बनने की गड़बड़ी, अनुवांशिक रक्त रोग, एलर्जी, ऑटोइम्यून और सेप्सिस।",
    ),
    topics: [
      b("Anaemia and iron deficiency", "खून की कमी और आयरन की कमी"),
      b("Vitamin B12 deficiency", "विटामिन बी12 की कमी"),
      b("Clotting disorders and haemophilia", "थक्का रोग और हीमोफीलिया"),
      b("Sickle cell disease and thalassaemia", "सिकल सेल और थैलेसीमिया"),
      b("Blood cancers", "रक्त कैंसर"),
      b("Allergies and autoimmune disease", "एलर्जी और ऑटोइम्यून रोग"),
      b("Sepsis", "सेप्सिस"),
      b("Immune deficiency", "प्रतिरक्षा की कमी"),
    ],
  },
  {
    id: "m11",
    level: 2,
    number: 11,
    title: b("Infectious diseases", "संक्रामक रोग"),
    description: b(
      "How infections spread, how they are prevented, and which symptoms need assessment.",
      "संक्रमण कैसे फैलता है, कैसे रोका जाता है, और कौन से लक्षण जाँच मांगते हैं।",
    ),
    topics: [
      b("Dengue, malaria and chikungunya", "डेंगू, मलेरिया और चिकनगुनिया"),
      b("Typhoid and cholera", "टाइफाइड और हैजा"),
      b("Tuberculosis", "तपेदिक"),
      b("Influenza and COVID-19", "फ्लू और कोविड-19"),
      b("Hepatitis", "हेपेटाइटिस"),
      b("Rabies and tetanus", "रेबीज़ और टिटनेस"),
      b("Measles and chickenpox", "खसरा और चेचक"),
      b("Meningitis", "मस्तिष्क ज्वर"),
      b("Vaccination and prevention", "टीकाकरण और रोकथाम"),
    ],
  },
  {
    id: "m12",
    level: 3,
    number: 12,
    title: b("Recognising medical emergencies", "चिकित्सकीय आपातकाल को पहचानना"),
    description: b(
      "The signs that mean call now: heart, stroke, breathing, allergy, bleeding, shock, burns and more.",
      "वे संकेत जिनका अर्थ है अभी फोन करें: हृदय, स्ट्रोक, साँस, एलर्जी, रक्तस्राव, शॉक, जलन और अन्य।",
    ),
    topics: [
      b("Heart attack and stroke warning signs", "दिल का दौरा और स्ट्रोक के चेतावनी संकेत"),
      b("Severe breathing difficulty and anaphylaxis", "गंभीर साँस की तकलीफ और एनाफिलैक्सिस"),
      b("Unconsciousness, seizures and shock", "बेहोशी, दौरे और शॉक"),
      b("Severe bleeding, burns and head injury", "गंभीर रक्तस्राव, जलन और सिर की चोट"),
      b("Poisoning and heatstroke", "ज़हर और लू लगना"),
      b("Drowning and hypothermia", "डूबना और शरीर का ठंडा होना"),
    ],
  },
  {
    id: "m13",
    level: 3,
    number: 13,
    title: b("First aid and immediate response", "प्राथमिक चिकित्सा और तत्काल प्रतिक्रिया"),
    description: b(
      "Safe public first aid: scene safety, calling for help, CPR awareness, bleeding, burns, seizures and more.",
      "सुरक्षित जन-प्राथमिक चिकित्सा: जगह की सुरक्षा, मदद बुलाना, सीपीआर की जानकारी, रक्तस्राव, जलन, दौरे और अन्य।",
    ),
    topics: [
      b("Scene safety and calling for help", "जगह की सुरक्षा और मदद बुलाना"),
      b("CPR and AED awareness", "सीपीआर और एईडी की जानकारी"),
      b("Choking", "दम घुटना"),
      b("Bleeding control", "रक्तस्राव रोकना"),
      b("Burns and fractures", "जलन और फ्रैक्चर"),
      b("Seizures and fainting", "दौरे और बेहोशी"),
      b("Heat illness and hypothermia", "लू और शरीर का ठंडा होना"),
      b("Animal bites and snakebite", "जानवर के काटने और साँप का काटना"),
      b("Eye injuries, nosebleeds, sprains", "आँख की चोट, नाक से खून, मोच"),
    ],
  },
  {
    id: "m14",
    level: 4,
    number: 14,
    title: b("Critical cardiovascular and respiratory events", "गंभीर हृदय और श्वसन घटनाएँ"),
    description: b(
      "Acute coronary syndrome, dangerous rhythms, pulmonary embolism, respiratory failure and ARDS.",
      "तीव्र कोरोनरी सिंड्रोम, खतरनाक धड़कन, फुफ्फुसीय एम्बोलिज़्म, श्वसन विफलता और एआरडीएस।",
    ),
    topics: [
      b("Acute coronary syndrome", "तीव्र कोरोनरी सिंड्रोम"),
      b("Heart failure exacerbation", "हृदय विफलता का बिगड़ना"),
      b("Dangerous arrhythmias", "खतरनाक धड़कन विकार"),
      b("Pulmonary embolism", "फुफ्फुसीय एम्बोलिज़्म"),
      b("Respiratory failure and severe asthma", "श्वसन विफलता और गंभीर दमा"),
      b("Pneumothorax", "फेफड़े में हवा भरना"),
      b("Severe pneumonia and ARDS", "गंभीर निमोनिया और एआरडीएस"),
    ],
  },
  {
    id: "m15",
    level: 4,
    number: 15,
    title: b("Critical neurological conditions", "गंभीर तंत्रिका संबंधी स्थितियाँ"),
    description: b(
      "Stroke types, status epilepticus, brain infection, raised pressure, brain and spinal injury.",
      "स्ट्रोक के प्रकार, लगातार दौरे, मस्तिष्क संक्रमण, बढ़ा दबाव, मस्तिष्क और रीढ़ की चोट।",
    ),
    topics: [
      b("Ischaemic and haemorrhagic stroke", "इस्केमिक और रक्तस्रावी स्ट्रोक"),
      b("Transient ischaemic attack", "क्षणिक इस्केमिक हमला"),
      b("Status epilepticus", "लगातार आने वाले दौरे"),
      b("Meningitis and encephalitis", "मस्तिष्क ज्वर और मस्तिष्क की सूजन"),
      b("Raised intracranial pressure", "मस्तिष्क में बढ़ा दबाव"),
      b("Traumatic brain and spinal cord injury", "मस्तिष्क और रीढ़ की चोट"),
    ],
  },
  {
    id: "m16",
    level: 4,
    number: 16,
    title: b("Critical systemic conditions", "गंभीर पूरे शरीर की स्थितियाँ"),
    description: b(
      "Sepsis and shock, severe dehydration, acute kidney injury, ketoacidosis and major electrolyte disturbance.",
      "सेप्सिस और शॉक, गंभीर निर्जलीकरण, गुर्दे की तीव्र चोट, कीटोएसिडोसिस और गंभीर इलेक्ट्रोलाइट गड़बड़ी।",
    ),
    topics: [
      b("Sepsis and septic shock", "सेप्सिस और सेप्टिक शॉक"),
      b("Anaphylactic and hypovolemic shock", "एनाफिलैक्टिक और हाइपोवोलेमिक शॉक"),
      b("Multi-organ dysfunction", "एक से अधिक अंगों की गड़बड़ी"),
      b("Severe dehydration", "गंभीर निर्जलीकरण"),
      b("Acute kidney injury", "गुर्दे की तीव्र चोट"),
      b("Diabetic ketoacidosis and severe hypoglycaemia", "डीकेए और गंभीर कम शर्करा"),
    ],
  },
  {
    id: "m17",
    level: 4,
    number: 17,
    title: b("Poisoning and toxic exposure", "ज़हर और विषाक्त संपर्क"),
    description: b(
      "Recognition, prevention and safe first action for poisoning — never a dose calculation.",
      "ज़हर की पहचान, रोकथाम और सुरक्षित पहला कदम — कभी भी मात्रा की गणना नहीं।",
    ),
    topics: [
      b("Food poisoning versus toxic poisoning", "फूड पॉइज़निंग बनाम विषाक्त ज़हर"),
      b("Medication overdose awareness", "दवा की अधिक मात्रा"),
      b("Chemical and household exposure", "रसायन और घरेलू पदार्थ"),
      b("Carbon monoxide poisoning", "कार्बन मोनोऑक्साइड"),
      b("Alcohol poisoning", "शराब की अधिकता"),
      b("Pesticide and snake envenomation", "कीटनाशक और साँप का ज़हर"),
      b("When to contact emergency or poison services", "आपातकाल या ज़हर सेवा से कब संपर्क करें"),
    ],
  },
  {
    id: "m18",
    level: 4,
    number: 18,
    title: b("Trauma and major injuries", "आघात और बड़ी चोटें"),
    description: b(
      "Road traffic injury, head, spine, chest and abdominal trauma, crush injury and internal bleeding.",
      "सड़क दुर्घटना, सिर, रीढ़, छाती और पेट की चोट, कुचलने की चोट और अंदरूनी रक्तस्राव।",
    ),
    topics: [
      b("Road traffic injuries", "सड़क दुर्घटना की चोटें"),
      b("Head and spinal injury", "सिर और रीढ़ की चोट"),
      b("Chest and abdominal trauma", "छाती और पेट की चोट"),
      b("Fractures and crush injury", "हड्डी टूटना और कुचलने की चोट"),
      b("Severe burns", "गंभीर जलन"),
      b("Multiple injuries and internal bleeding", "कई चोटें और अंदरूनी रक्तस्राव"),
    ],
  },
  {
    id: "m19",
    level: 5,
    number: 19,
    title: b("Children's health", "बच्चों का स्वास्थ्य"),
    description: b(
      "Fever, dehydration, breathing problems, febrile seizures, newborn signs and vaccination.",
      "बुखार, पानी की कमी, साँस की तकलीफ, बुखार से दौरे, नवजात के संकेत और टीकाकरण।",
    ),
    topics: [
      b("Childhood fever and danger signs", "बच्चों का बुखार और खतरे के संकेत"),
      b("Dehydration and diarrhoea", "पानी की कमी और दस्त"),
      b("Respiratory infections and asthma", "श्वसन संक्रमण और दमा"),
      b("Febrile seizures", "बुखार से आने वाले दौरे"),
      b("Allergic reactions", "एलर्जी प्रतिक्रिया"),
      b("Newborn warning signs", "नवजात के चेतावनी संकेत"),
      b("Vaccination awareness", "टीकाकरण की जानकारी"),
    ],
  },
  {
    id: "m20",
    level: 5,
    number: 20,
    title: b("Women's health", "महिलाओं का स्वास्थ्य"),
    description: b(
      "Menstrual health, PCOS, endometriosis, pregnancy basics, danger signs and menopause.",
      "मासिक स्वास्थ्य, पीसीओएस, एंडोमेट्रियोसिस, गर्भावस्था की बुनियाद, खतरे के संकेत और रजोनिवृत्ति।",
    ),
    topics: [
      b("Menstrual health", "मासिक स्वास्थ्य"),
      b("PCOS and endometriosis", "पीसीओएस और एंडोमेट्रियोसिस"),
      b("Pregnancy basics", "गर्भावस्था की बुनियाद"),
      b("Ectopic pregnancy awareness", "असामान्य गर्भावस्था की जानकारी"),
      b("Preeclampsia and pregnancy complications", "प्रीक्लेम्पसिया और गर्भावस्था की जटिलताएँ"),
      b("Postpartum complications", "प्रसव के बाद की जटिलताएँ"),
      b("Menopause and breast health", "रजोनिवृत्ति और स्तन स्वास्थ्य"),
    ],
  },
  {
    id: "m21",
    level: 5,
    number: 21,
    title: b("Older adults' health", "वरिष्ठ नागरिकों का स्वास्थ्य"),
    description: b(
      "Falls, fractures, stroke, dementia, delirium, medication safety and hydration.",
      "गिरना, हड्डी टूटना, स्ट्रोक, डिमेंशिया, डेलिरियम, दवा सुरक्षा और पानी।",
    ),
    topics: [
      b("Falls and fractures", "गिरना और हड्डी टूटना"),
      b("Stroke and heart conditions", "स्ट्रोक और हृदय रोग"),
      b("Dementia and delirium", "डिमेंशिया और डेलिरियम"),
      b("Medication safety", "दवा सुरक्षा"),
      b("Dehydration and mobility", "पानी की कमी और चलना-फिरना"),
      b("Age-related health changes", "उम्र के साथ होने वाले बदलाव"),
    ],
  },
  {
    id: "m22",
    level: 5,
    number: 22,
    title: b("Mental health literacy", "मानसिक स्वास्थ्य की समझ"),
    description: b(
      "Anxiety, depression, panic, stress, PTSD, sleep, substance use and supporting someone.",
      "चिंता, अवसाद, पैनिक, तनाव, पीटीएसडी, नींद, नशा और किसी का साथ देना।",
    ),
    topics: [
      b("Understanding mental health", "मानसिक स्वास्थ्य को समझना"),
      b("Anxiety and panic attacks", "चिंता और पैनिक अटैक"),
      b("Depression", "अवसाद"),
      b("Stress and PTSD", "तनाव और पीटीएसडी"),
      b("Sleep disorders", "नींद की समस्याएँ"),
      b("Substance-use disorders", "नशे की लत"),
      b("Supporting someone in distress", "मुश्किल में किसी का साथ देना"),
    ],
  },
  {
    id: "m23",
    level: 6,
    number: 23,
    title: b("Preventive healthcare", "निवारक स्वास्थ्य सेवा"),
    description: b(
      "Hygiene, nutrition, activity, sleep, vaccination, screening and infection prevention.",
      "स्वच्छता, पोषण, गतिविधि, नींद, टीकाकरण, जाँच और संक्रमण रोकथाम।",
    ),
    topics: [
      b("Hygiene and infection prevention", "स्वच्छता और संक्रमण रोकथाम"),
      b("Nutrition literacy", "पोषण की समझ"),
      b("Physical activity and sleep", "शारीरिक गतिविधि और नींद"),
      b("Vaccination", "टीकाकरण"),
      b("Preventive screening", "निवारक जाँच"),
      b("Lifestyle-related risk", "जीवनशैली से जुड़ा खतरा"),
    ],
  },
  {
    id: "m24",
    level: 6,
    number: 24,
    title: b("Understanding medical tests", "चिकित्सकीय जाँच को समझना"),
    description: b(
      "Blood tests, ECG, imaging and biopsies: what they measure and why context is required.",
      "खून की जाँच, ईसीजी, इमेजिंग और बायोप्सी: क्या मापती हैं और संदर्भ क्यों ज़रूरी है।",
    ),
    topics: [
      b("Complete blood count", "पूर्ण रक्त गणना"),
      b("Glucose and HbA1c", "शर्करा और एचबीए1सी"),
      b("Lipid, liver and kidney panels", "लिपिड, लिवर और गुर्दा पैनल"),
      b("Thyroid tests and urine analysis", "थायरॉइड जाँच और मूत्र विश्लेषण"),
      b("ECG and echocardiography", "ईसीजी और इकोकार्डियोग्राफी"),
      b("X-ray, CT, MRI and ultrasound", "एक्स-रे, सीटी, एमआरआई और अल्ट्रासाउंड"),
      b("Blood cultures and biopsy concepts", "ब्लड कल्चर और बायोप्सी"),
    ],
  },
  {
    id: "m25",
    level: 6,
    number: 25,
    title: b("Understanding healthcare", "स्वास्थ्य सेवा को समझना"),
    description: b(
      "Talking to clinicians, describing symptoms, prescriptions, antibiotic resistance and consent.",
      "डॉक्टर से बात करना, लक्षण बताना, पर्चे, एंटीबायोटिक प्रतिरोध और सहमति।",
    ),
    topics: [
      b("Communicating with clinicians", "डॉक्टर से संवाद"),
      b("Describing symptoms and history", "लक्षण और इतिहास बताना"),
      b("Medication reconciliation and safety", "दवाओं की सूची और सुरक्षा"),
      b("Antibiotic resistance", "एंटीबायोटिक प्रतिरोध"),
      b("Hospital departments, emergency and ICU", "अस्पताल विभाग, आपातकाल और आईसीयू"),
      b("Surgery, consent and second opinions", "सर्जरी, सहमति और दूसरी राय"),
      b("Follow-up care", "आगे की देखभाल"),
    ],
  },
  {
    id: "m26",
    level: 6,
    number: 26,
    title: b("Medical myths and misinformation", "चिकित्सकीय भ्रांतियाँ और गलत जानकारी"),
    description: b(
      "Common unsafe remedies, misleading claims, and how to judge a health source.",
      "आम असुरक्षित घरेलू नुस्खे, भ्रामक दावे, और स्वास्थ्य स्रोत को कैसे परखें।",
    ),
    topics: [
      b("Common health myths", "आम स्वास्थ्य भ्रांतियाँ"),
      b("Unsafe home remedies", "असुरक्षित घरेलू नुस्खे"),
      b("Misleading health claims", "भ्रामक स्वास्थ्य दावे"),
      b("Judging a health source", "स्वास्थ्य स्रोत को परखना"),
      b("Social media and advertising", "सोशल मीडिया और विज्ञापन"),
    ],
  },
];

/** Modules added for the seven-level curriculum (levels 4, 6 and 7). */
const NEW_MODULES: AcademyModule[] = [
  {
    id: "m27",
    level: 4,
    number: 27,
    title: b("Practical civilian response", "व्यावहारिक नागरिक प्रतिक्रिया"),
    description: b(
      "What a bystander can safely do: scene safety, calling for help, handover, communication and psychological first aid.",
      "पास का व्यक्ति सुरक्षित रूप से क्या कर सकता है: जगह की सुरक्षा, मदद बुलाना, जानकारी सौंपना, संवाद और मनोवैज्ञानिक प्राथमिक सहायता।",
    ),
    topics: [
      b("Scene safety and hazards", "जगह की सुरक्षा और खतरे"),
      b("Calling emergency services and what to say", "आपातकालीन सेवाओं को कॉल करना और क्या बताना है"),
      b("Handover to responders", "राहतकर्मियों को जानकारी सौंपना"),
      b("Consent and communication", "सहमति और संवाद"),
      b("Psychological first aid", "मनोवैज्ञानिक प्राथमिक सहायता"),
      b("Moving an injured person only when in danger", "चोटिल व्यक्ति को केवल खतरे में हिलाना"),
    ],
  },
  {
    id: "m28",
    level: 6,
    number: 28,
    title: b("Disaster preparedness", "आपदा तैयारी"),
    description: b(
      "Household plans, supplies, documents and safe first actions for floods, fires, heatwaves and power cuts.",
      "घर की योजना, आपूर्ति, दस्तावेज़ और बाढ़, आग, लू तथा बिजली कटौती के लिए सुरक्षित पहले कदम।",
    ),
    topics: [
      b("Household emergency plan", "घर की आपात योजना"),
      b("Go-bag and essential supplies", "गो-बैग और ज़रूरी आपूर्ति"),
      b("Important documents and records", "ज़रूरी दस्तावेज़ और रिकॉर्ड"),
      b("Communication and meeting points", "संवाद और मिलन स्थल"),
      b("Flood and water safety", "बाढ़ और पानी की सुरक्षा"),
      b("Fire, smoke and electrical hazards", "आग, धुआँ और बिजली के खतरे"),
      b("Heatwaves, cold and power cuts", "लू, ठंड और बिजली कटौती"),
    ],
  },
  {
    id: "m29",
    level: 7,
    number: 29,
    title: b("Advanced medical literacy", "उन्नत चिकित्सा साक्षरता"),
    description: b(
      "Evidence, ethics, consent, confidentiality and how to judge a health claim or system.",
      "साक्ष्य, नैतिकता, सहमति, गोपनीयता और स्वास्थ्य दावे या व्यवस्था को कैसे परखें।",
    ),
    topics: [
      b("Evidence and study design", "साक्ष्य और अध्ययन डिज़ाइन"),
      b("Medical ethics and consent", "चिकित्सा नैतिकता और सहमति"),
      b("Confidentiality and dignity", "गोपनीयता और गरिमा"),
      b("Shared decision-making", "साझा निर्णय"),
      b("Health misinformation", "स्वास्थ्य की गलत जानकारी"),
      b("Healthcare systems and referral", "स्वास्थ्य व्यवस्था और रेफरल"),
    ],
  },
];

/** Module order and level assignment for the seven-level curriculum. */
const LEVEL_PLAN: Array<{ level: AcademyLevelId; moduleIds: string[] }> = [
  { level: 1, moduleIds: ["m1", "m2", "m3"] },
  { level: 2, moduleIds: ["m13"] },
  { level: 3, moduleIds: ["m12"] },
  { level: 4, moduleIds: ["m27"] },
  {
    level: 5,
    moduleIds: [
      "m4",
      "m5",
      "m6",
      "m7",
      "m8",
      "m9",
      "m10",
      "m11",
      "m14",
      "m15",
      "m16",
      "m17",
      "m18",
      "m19",
      "m20",
      "m21",
      "m22",
    ],
  },
  { level: 6, moduleIds: ["m28"] },
  { level: 7, moduleIds: ["m23", "m24", "m25", "m26", "m29"] },
];

const ALL_MODULE_RECORDS = new Map(
  [...BASE_MODULES, ...NEW_MODULES].map((module) => [module.id, module]),
);

let nextModuleNumber = 0;
export const ACADEMY_MODULES: AcademyModule[] = LEVEL_PLAN.flatMap(({ level, moduleIds }) =>
  moduleIds.map((id) => {
    const base = ALL_MODULE_RECORDS.get(id);
    if (!base) throw new Error(`Academy level plan references missing module ${id}`);
    nextModuleNumber += 1;
    return { ...base, level, number: nextModuleNumber };
  }),
);

if (nextModuleNumber !== ALL_MODULE_RECORDS.size) {
  throw new Error("Academy level plan must include every module exactly once");
}
