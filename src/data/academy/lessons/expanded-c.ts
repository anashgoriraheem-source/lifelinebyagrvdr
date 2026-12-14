import { b, type Lesson } from "../types";

/**
 * Academy 2.0 expansion lessons, part C.
 *
 * Two world-closing lessons: heat illness (environment) and the first civilian
 * response scenario (challenge). Same fourteen-part shape and the same
 * awaiting-review status as the rest of the curriculum.
 */

export const EXPANDED_C_LESSONS: Lesson[] = [
  {
    id: "heat-illness",
    moduleId: "m23",
    title: b("Heat exhaustion and heatstroke", "गर्मी से थकावट और लू लगना"),
    summary: b(
      "Heavy heat is a medical emergency when the body stops sweating and the mind changes.",
      "जब शरीर पसीना करना बंद कर दे और दिमाग़ बदलने लगे, तो भारी गर्मी चिकित्सकीय आपातकाल है।",
    ),
    objectives: [
      b("Separate heat exhaustion from heatstroke.", "गर्मी की थकावट और लू को अलग पहचानें।"),
      b("Cool a person safely while waiting for help.", "मदद का इंतज़ार करते हुए सुरक्षित ठंडा करें।"),
      b("Reduce risk during a heatwave.", "लू के दौरान खतरा कम करें।"),
    ],
    whyItMatters: b(
      "Heatstroke kills when cooling is delayed. India's summers now combine high temperature with humidity, which makes sweating less effective.",
      "ठंडा करने में देरी से लू जान ले सकती है। भारत की गर्मियों में अब गर्मी के साथ नमी भी होती है, जिससे पसीना कम असरदार होता है।",
    ),
    plain: [
      b(
        "In heat exhaustion the person is hot, sweaty, weak and thirsty. Rest, shade and fluids usually help.",
        "गर्मी की थकावट में व्यक्ति गर्म, पसीने से भीगा, कमज़ोर और प्यासा होता है। आराम, छाया और तरल आमतौर पर मदद करते हैं।",
      ),
      b(
        "In heatstroke the skin may be hot and dry, the person becomes confused or unconscious, and the body temperature is very high. This is an emergency.",
        "लू में त्वचा गर्म और सूखी हो सकती है, व्यक्ति भ्रमित या बेहोश हो जाता है, और शरीर का तापमान बहुत ऊँचा होता है। यह आपातकाल है।",
      ),
    ],
    definition: b(
      "Heatstroke is a core body temperature above about 40°C with altered mental state. Heat exhaustion is the milder stage before that.",
      "लू तब है जब शरीर का भीतरी तापमान लगभग 40°C से ऊपर हो और मानसिक स्थिति बदल जाए। गर्मी की थकावट उससे पहले की हल्की अवस्था है।",
    ),
    anatomy: b(
      "Sweating cools the body by evaporation. High humidity slows evaporation, and dehydration reduces sweating altogether.",
      "पसीना वाष्प बनकर शरीर ठंडा करता है। ज़्यादा नमी वाष्पीकरण धीमा करती है, और पानी की कमी पसीना ही कम कर देती है।",
    ),
    causes: [
      b("Direct sun, hot indoor spaces, heavy work, dehydration, alcohol and some medicines raise risk.", "सीधी धूप, गर्म बंद जगह, भारी काम, पानी की कमी, शराब और कुछ दवाएँ खतरा बढ़ाती हैं।"),
      b("Infants, older adults and people who cannot reach water are most vulnerable.", "शिशु, वृद्ध और जिन्हें पानी तक पहुँच नहीं, सबसे संवेदनशील हैं।"),
    ],
    symptoms: {
      common: [b("Heavy sweating and thirst", "बहुत पसीना और प्यास"), b("Weakness and headache", "कमज़ोरी और सिरदर्द")],
      lessCommon: [b("Nausea and muscle cramps", "उल्टी जैसा लगना और मांसपेशियों में ऐंठन")],
      serious: [b("Stopped sweating in extreme heat", "अत्यधिक गर्मी में पसीना बंद होना"), b("Confusion or agitation", "भ्रम या बेचैनी")],
      emergency: [b("Unconsciousness", "बेहोशी"), b("Seizure in the heat", "गर्मी में दौरा"), b("Very hot, dry skin with confusion", "भ्रम के साथ बहुत गर्म, सूखी त्वचा")],
    },
    diagnosis: [
      b("In the community, the decisive sign is a changed mental state in heat. Clinicians measure temperature and check for complications.", "समुदाय में निर्णायक संकेत गर्मी में मानसिक स्थिति का बदलना है। डॉक्टर तापमान मापकर जटिलताएँ जाँचते हैं।"),
    ],
    treatment: [
      b("Heatstroke needs emergency cooling and hospital care. Heat exhaustion needs shade, rest and oral fluids if the person is fully awake.", "लू में तुरंत ठंडा करना और अस्पताल देखभाल चाहिए। गर्मी की थकावट में छाया, आराम और होश में होने पर मुँह से तरल चाहिए।"),
    ],
    prevention: [
      b("Drink water before you feel thirsty and avoid heavy work at peak heat.", "प्यास लगने से पहले पानी पिएँ और सबसे तेज़ गर्मी में भारी काम से बचें।"),
      b("Wear light clothing and check on older neighbours during a heatwave.", "हल्के कपड़े पहनें और लू में वृद्ध पड़ोसियों का हाल जानें।"),
    ],
    doNow: [
      b("Move the person to shade, loosen clothing and cool with wet cloths and fanning.", "व्यक्ति को छाया में ले जाएँ, कपड़े ढीले करें और गीले कपड़े तथा पंखे से ठंडा करें।"),
      b("If confused, unconscious or not sweating, call 112 and keep cooling.", "भ्रम, बेहोशी या पसीना बंद हो तो 112 पर कॉल करें और ठंडा करते रहें।"),
    ],
    avoid: [
      b("Do not give fluids to someone who is drowsy or unconscious.", "नींद में या बेहोश व्यक्ति को तरल न दें।"),
      b("Do not use ice-cold water immersion on an older person without guidance.", "बिना सलाह वृद्ध व्यक्ति को बर्फ़ जैसे ठंडे पानी में न डुबोएँ।"),
    ],
    scenario: {
      title: b("The afternoon labourer", "दोपहर का मज़दूर"),
      body: b(
        "A worker who has been in the sun all afternoon becomes confused and stops sweating. His skin is hot. He is not fully awake.",
        "दोपहर भर धूप में काम करने वाला मज़दूर भ्रमित हो जाता है और पसीना करना बंद कर देता है। त्वचा गर्म है। वह पूरी तरह होश में नहीं है।",
      ),
      takeaway: b("Confusion plus heat plus no sweating means heatstroke: call and cool now.", "भ्रम, गर्मी और पसीना बंद — इसका मतलब लू है: कॉल करें और अभी ठंडा करें।"),
    },
    terms: [
      { term: b("Heat exhaustion", "गर्मी की थकावट"), meaning: b("Heat illness with sweating and weakness but normal thinking.", "पसीना और कमज़ोरी वाली गर्मी की बीमारी, सोच सामान्य।") },
      { term: b("Heatstroke", "लू"), meaning: b("Very high body temperature with confusion or unconsciousness.", "भ्रम या बेहोशी के साथ बहुत ऊँचा शरीर तापमान।") },
      { term: b("Dehydration", "पानी की कमी"), meaning: b("The body losing more water than it takes in.", "शरीर में पानी की मात्रा कम होना।") },
    ],
    takeaways: [
      b("Sweating stops and thinking changes: emergency.", "पसीना बंद और सोच बदले: आपातकाल।"),
      b("Cool first, then move.", "पहले ठंडा करें, फिर ले जाएँ।"),
      b("Water and shade prevent most heat illness.", "पानी और छाया ज़्यादातर गर्मी की बीमारी रोकते हैं।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "rapid-check",
        prompt: b("Hot skin, confusion and no sweating after sun exposure. What is this?", "धूप के बाद गर्म त्वचा, भ्रम और पसीना नहीं। यह क्या है?"),
        options: [b("Heatstroke — call 112 and cool now", "लू — 112 पर कॉल करें और अभी ठंडा करें"), b("Mild dehydration", "हल्की पानी की कमी"), b("A cold", "सर्दी"), b("Normal tiredness", "सामान्य थकान")],
        answer: 0,
        explanation: b("Altered mental state in heat is heatstroke until proven otherwise.", "गर्मी में मानसिक स्थिति बदलना तब तक लू है जब तक उल्टा साबित न हो।"),
        difficulty: 1,
      },
      {
        id: "q2",
        kind: "multiple-answer",
        prompt: b("Which reduce heatstroke risk? Select all that apply.", "कौन से उपाय लू का खतरा कम करते हैं? सभी चुनें।"),
        options: [b("Drinking water regularly", "नियमित पानी पीना"), b("Resting in shade at peak heat", "सबसे तेज़ गर्मी में छाया में आराम"), b("Light clothing", "हल्के कपड़े"), b("Drinking alcohol in the sun", "धूप में शराब पीना")],
        answers: [0, 1, 2],
        explanation: b("Water, shade and light clothing help. Alcohol increases dehydration.", "पानी, छाया और हल्के कपड़े मदद करते हैं। शराब पानी की कमी बढ़ाती है।"),
        difficulty: 1,
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("Give water by mouth to an unconscious person.", "बेहोश व्यक्ति को मुँह से पानी देना चाहिए।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("An unconscious person cannot swallow safely and may choke.", "बेहोश व्यक्ति सुरक्षित निगल नहीं सकता और दम घुट सकता है।"),
        difficulty: 1,
      },
      {
        id: "q4",
        kind: "fill-in-term",
        prompt: b("Very high body temperature with confusion after heat exposure is called ______.", "गर्मी में रहने के बाद भ्रम के साथ बहुत ऊँचा तापमान ______ कहलाता है।"),
        accepted: ["heatstroke", "heat stroke", "loo", "लू"],
        explanation: b("Heatstroke is a medical emergency, not simple tiredness.", "लू एक चिकित्सीय आपातकाल है, साधारण थकान नहीं।"),
        difficulty: 2,
      },
    ],
    sourceIds: ["cdc-heat", "who-emergency-care", "mohfw-health"],
    tags: ["heat", "heatstroke", "loo", "garmi", "लू", "गर्मी"],
    readingMinutes: 5,
  },

  {
    id: "scenario-collapse",
    moduleId: "m14",
    title: b("Challenge: someone collapses", "चुनौती: कोई गिर जाए"),
    summary: b(
      "A person goes down in a market. Work through the decisions in order, with no shortcut.",
      "बाज़ार में कोई गिर जाता है। हर निर्णय क्रम से सोचें, कोई शॉर्टकट नहीं।",
    ),
    objectives: [
      b("Apply scene safety, response and breathing checks in order.", "जगह की सुरक्षा, प्रतिक्रिया और साँस की जाँच क्रम से करें।"),
      b("Decide when to call and when to start CPR awareness.", "कब कॉल करें और कब सीपीआर जागरूकता शुरू करें, तय करें।"),
      b("Hand over clearly when help arrives.", "मदद आने पर स्पष्ट जानकारी दें।"),
    ],
    whyItMatters: b(
      "Collapse is the moment where a bystander's order of actions matters most. This scenario rehearses that order without a real casualty.",
      "गिरना वह क्षण है जहाँ राहगीर के कदमों का क्रम सबसे ज़्यादा मायने रखता है। यह परिदृश्य बिना असली मरीज़ के वह क्रम अभ्यास कराता है।",
    ),
    plain: [
      b(
        "First check that the area is safe for you. Then shout and tap the person. Then look at whether they are breathing normally.",
        "पहले देखें कि जगह आपके लिए सुरक्षित है। फिर आवाज़ दें और कंधे को हल्का छुएँ। फिर देखें कि साँस सामान्य है या नहीं।",
      ),
      b(
        "If they are not breathing normally, call 112, ask for an AED if one is near, and follow the dispatcher's CPR instructions.",
        "अगर साँस सामान्य नहीं है, 112 पर कॉल करें, पास में एईडी हो तो मँगवाएँ, और डिस्पैचर के सीपीआर निर्देश मानें।",
      ),
    ],
    definition: b(
      "This is a decision exercise, not a certification. The lesson rehearses the sequence; it does not qualify anyone to perform CPR.",
      "यह निर्णय का अभ्यास है, प्रमाणन नहीं। पाठ क्रम दोहराता है; यह किसी को सीपीआर करने योग्य नहीं बनाता।",
    ),
    anatomy: b(
      "When the heart stops, blood stops reaching the brain. Chest compressions keep some circulation going until professional help arrives.",
      "जब हृदय रुकता है, मस्तिष्क तक खून पहुँचना बंद हो जाता है। सीने का दबाव पेशेवर मदद आने तक कुछ संचार बनाए रखता है।",
    ),
    causes: [
      b("Cardiac arrest, fainting, stroke, seizure, low blood sugar, heat and bleeding can all cause collapse.", "हृदय रुकना, बेहोशी, स्ट्रोक, दौरा, कम शुगर, गर्मी और रक्तस्राव सब गिरने का कारण बन सकते हैं।"),
    ],
    symptoms: {
      common: [b("Sudden fall", "अचानक गिरना"), b("No response to voice", "आवाज़ पर प्रतिक्रिया नहीं")],
      lessCommon: [b("Brief stiffness or shaking", "थोड़ी देर अकड़न या कँपकँपी")],
      serious: [b("Gasping or irregular breathing", "हाँफना या अनियमित साँस"), b("Blue lips", "नीले होंठ")],
      emergency: [b("No normal breathing", "सामान्य साँस नहीं"), b("No response at all", "कोई प्रतिक्रिया नहीं")],
    },
    diagnosis: [
      b("Bystanders do not diagnose. They check response and breathing and act on what they find.", "राहगीर निदान नहीं करते। वे प्रतिक्रिया और साँस जाँचकर जो मिले उस पर काम करते हैं।"),
    ],
    treatment: [
      b("Emergency services provide defibrillation, medicines and transport. The bystander starts the chain and follows instructions.", "आपातकालीन सेवाएँ डीफ़िब्रिलेशन, दवाएँ और परिवहन देती हैं। राहगीर श्रृंखला शुरू करता है और निर्देश मानता है।"),
    ],
    prevention: [
      b("Learn CPR from a certified trainer and know where the nearest AED is.", "प्रमाणित प्रशिक्षक से सीपीआर सीखें और नज़दीकी एईडी की जगह जानें।"),
    ],
    doNow: [
      b("Shout for help, call 112, and start compressions if trained or guided.", "मदद के लिए आवाज़ दें, 112 पर कॉल करें, और प्रशिक्षित या निर्देशित होने पर दबाव शुरू करें।"),
    ],
    avoid: [
      b("Do not leave the person alone to look for help if you are the only one there.", "अकेले हों तो मदद ढूँढने के लिए व्यक्ति को अकेला न छोड़ें।"),
      b("Do not give water to an unresponsive person.", "बेहोश व्यक्ति को पानी न दें।"),
    ],
    scenario: {
      title: b("Market collapse", "बाज़ार में गिरना"),
      body: b(
        "In a crowded market, a man drops to the ground. He does not respond to a shout. His breathing is gasping and irregular.",
        "भरी बाज़ार में एक व्यक्ति ज़मीन पर गिर जाता है। आवाज़ पर कोई जवाब नहीं। साँस हाँफने जैसी और अनियमित है।",
      ),
      takeaway: b("Gasping is not normal breathing. Call, start the chain, follow the dispatcher.", "हाँफना सामान्य साँस नहीं है। कॉल करें, श्रृंखला शुरू करें, डिस्पैचर को मानें।"),
    },
    terms: [
      { term: b("Cardiac arrest", "हृदय रुकना"), meaning: b("The heart stops pumping effectively.", "हृदय का असरदार पंप करना बंद होना।") },
      { term: b("AED", "एईडी"), meaning: b("A public device that can shock a stopped heart.", "रुके हृदय को झटका देने वाला सार्वजनिक उपकरण।") },
      { term: b("Agonal breathing", "एगोनल साँस"), meaning: b("Occasional gasps that are not normal breathing.", "कभी-कभी हाँफना जो सामान्य साँस नहीं है।") },
    ],
    takeaways: [
      b("Safe, shout, breathing, call, compressions.", "सुरक्षित, आवाज़, साँस, कॉल, दबाव।"),
      b("This lesson is rehearsal, not certification.", "यह पाठ अभ्यास है, प्रमाणन नहीं।"),
      b("A dispatcher can guide compressions; hands-only CPR is better than nothing.", "डिस्पैचर दबाव के निर्देश दे सकता है; केवल हाथों से सीपीआर कुछ न करने से बेहतर है।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "sequence",
        prompt: b("Order the bystander's actions.", "राहगीर के कदमों को क्रम में रखें।"),
        items: [b("Check the scene", "जगह जाँचें"), b("Shout and tap", "आवाज़ दें और छुएँ"), b("Check breathing", "साँस जाँचें"), b("Call 112", "112 पर कॉल करें"), b("Start compressions if guided", "निर्देश मिलने पर दबाव शुरू करें")],
        explanation: b("Each step decides the next one; skipping the breathing check can send you down the wrong path.", "हर कदम अगला तय करता है; साँस की जाँच छोड़ना गलत रास्ते पर ले जा सकता है।"),
        difficulty: 2,
      },
      {
        id: "q2",
        kind: "scenario",
        prompt: b("The person gasps occasionally but does not respond. What is the correct interpretation?", "व्यक्ति कभी-कभी हाँफता है पर जवाब नहीं देता। सही अर्थ क्या है?"),
        options: [b("Not normal breathing — start the cardiac arrest chain", "सामान्य साँस नहीं — हृदय रुकने की श्रृंखला शुरू करें"), b("Normal breathing — leave them", "सामान्य साँस — छोड़ दें"), b("Sleeping — wake later", "सो रहे हैं — बाद में जगाएँ"), b("Just shock — give water", "सिर्फ़ सदमा — पानी दें")],
        answer: 0,
        explanation: b("Gasping is agonal breathing, a sign of cardiac arrest. It is not normal breathing.", "हाँफना एगोनल साँस है, हृदय रुकने का संकेत। यह सामान्य साँस नहीं है।"),
        difficulty: 3,
      },
      {
        id: "q3",
        kind: "multiple-answer",
        prompt: b("Which are safe actions while waiting for the ambulance? Select all that apply.", "एम्बुलेंस का इंतज़ार करते हुए कौन से कदम सुरक्षित हैं? सभी चुनें।"),
        options: [b("Follow the dispatcher's CPR guidance", "डिस्पैचर के सीपीआर निर्देश मानें"), b("Send someone to get the AED", "किसी को एईडी लाने भेजें"), b("Keep the area clear", "जगह खाली रखें"), b("Give the person water", "व्यक्ति को पानी दें")],
        answers: [0, 1, 2],
        explanation: b("Guidance, an AED and space help. Water risks choking in an unresponsive person.", "निर्देश, एईडी और जगह मदद करते हैं। पानी से बेहोश व्यक्ति का दम घुट सकता है।"),
        difficulty: 2,
      },
      {
        id: "q4",
        kind: "fill-in-term",
        prompt: b("A device that can shock a stopped heart and is often kept in public places is an ______.", "रुके हृदय को झटका देने वाला और अक्सर सार्वजनिक जगह रखा उपकरण ______ है।"),
        accepted: ["aed", "defibrillator", "एईडी", "डिफ़िब्रिलेटर"],
        explanation: b("An AED analyses the rhythm and advises whether a shock is needed.", "एईडी धड़कन जाँचता है और बताता है कि झटका ज़रूरी है या नहीं।"),
        difficulty: 2,
      },
    ],
    sourceIds: ["who-first-aid", "indian-red-cross", "nhs-first-aid"],
    tags: ["collapse", "cpr", "cardiac arrest", "behoshi", "बेहोशी", "सीपीआर"],
    emergencyTopic: true,
    readingMinutes: 6,
  },
];
