import { b, type Lesson } from "../types";

/**
 * Level 7: advanced medical literacy.
 *
 * Covers consent, confidentiality, dignity and shared decisions in plain
 * language. It describes principles, not legal advice or clinical policy, and
 * remains awaiting clinical review.
 */

export const ETHICS_CONSENT_LESSON: Lesson = {
  id: "ethics-consent",
  moduleId: "m29",
  title: b("Consent, confidentiality and dignity", "सहमति, गोपनीयता और गरिमा"),
  summary: b(
    "People have the right to understand their care, agree or refuse, and have their privacy protected — even in an emergency.",
    "लोगों को अपनी देखभाल समझने, सहमति या इनकार करने और अपनी निजता सुरक्षित रखने का अधिकार है — आपात स्थिति में भी।",
  ),
  objectives: [
    b("Explain informed consent in everyday words.", "सूचित सहमति को रोज़मर्रा के शब्दों में समझाएँ।"),
    b("Describe how a helper protects privacy and dignity.", "बताएँ कि मददगार निजता और गरिमा की रक्षा कैसे करता है।"),
    b("Recognise when an emergency limits consent and who can decide for someone who cannot.", "पहचानें कि आपात स्थिति में सहमति कब सीमित होती है और जो निर्णय नहीं ले सकता उसके लिए कौन तय कर सकता है।"),
  ],
  whyItMatters: b(
    "Respect affects whether people seek care and follow advice. Consent and confidentiality are practical protections, not paperwork — they keep care honest, safe and dignified.",
    "सम्मान तय करता है कि लोग इलाज लेंगे और सलाह मानेंगे या नहीं। सहमति और गोपनीयता व्यावहारिक सुरक्षा हैं, कागज़ी औपचारिकता नहीं — ये देखभाल को ईमानदार, सुरक्षित और सम्मानजनक रखती हैं।",
  ),
  plain: [
    b(
      "Consent means a person agrees to care after hearing what it is, why it is suggested and what the alternatives are. A signature without understanding is not informed consent.",
      "सहमति का अर्थ है व्यक्ति यह सुनकर इलाज मानता है कि वह क्या है, क्यों सुझाया गया और विकल्प क्या हैं। समझे बिना दिया हस्ताक्षर सूचित सहमति नहीं है।",
    ),
    b(
      "Privacy means sharing only what is needed for care. Do not post someone's injury, test result or location online without permission.",
      "निजता का अर्थ है केवल वही साझा करना जो देखभाल के लिए ज़रूरी हो। किसी की चोट, जाँच रिपोर्ट या स्थान उसकी अनुमति के बिना ऑनलाइन न डालें।",
    ),
    b(
      "In a life-threatening emergency, a person who cannot respond may receive necessary immediate care. Once able, they can accept or refuse further treatment.",
      "जानलेवा आपात स्थिति में जो व्यक्ति जवाब नहीं दे सकता, उसे तत्काल ज़रूरी इलाज मिल सकता है। होश आने पर वह आगे के इलाज को मान या मना सकता है।",
    ),
  ],
  definition: b(
    "Informed consent is a voluntary decision made with understandable information about a proposed test or treatment. Confidentiality is the duty to keep personal health information private and share it only for care or where the law requires.",
    "सूचित सहमति प्रस्तावित जाँच या इलाज की समझने योग्य जानकारी के साथ स्वेच्छा से लिया निर्णय है। गोपनीयता व्यक्तिगत स्वास्थ्य जानकारी को निजी रखने और केवल देखभाल या कानून की आवश्यकता पर साझा करने की ज़िम्मेदारी है।",
  ),
  anatomy: b(
    "Decision-making involves memory, understanding, communication and reasoning, supported by the brain. Illness, pain, stress, sleep loss or some medical conditions can temporarily affect these abilities; a clinician assesses capacity rather than assuming it.",
    "निर्णय लेने में स्मृति, समझ, संवाद और तर्क शामिल हैं, जिन्हें मस्तिष्क सहारा देता है। बीमारी, दर्द, तनाव, नींद की कमी या कुछ स्थितियाँ इन क्षमताओं को अस्थायी रूप से प्रभावित कर सकती हैं; क्षमता की जाँच चिकित्सक करता है, अनुमान नहीं लगाता।",
  ),
  causes: [
    b("Consent can be undermined by jargon, fear, hurry, language barriers or power differences between patient and staff.", "कठिन शब्दावली, डर, जल्दबाज़ी, भाषा की बाधा या मरीज़ और स्टाफ के बीच सत्ता का अंतर सहमति को कमज़ोर कर सकता है।"),
    b("Confidentiality can be broken by careless talk, shared phones, visible screens or social media posts.", "गोपनीयता लापरवाह बातचीत, साझा फोन, दिखती स्क्रीन या सोशल मीडिया पोस्ट से टूट सकती है।"),
  ],
  symptoms: {
    common: [b("Not understanding what a test or medicine is for", "जाँच या दवा किस लिए है, यह न समझ पाना"), b("Fear of asking a doctor or nurse a question", "डॉक्टर या नर्स से सवाल पूछने का डर")],
    lessCommon: [b("Family members being spoken to instead of the patient", "मरीज़ के बजाय परिवार से बात की जाना"), b("Feeling rushed into a decision", "निर्णय के लिए जल्दबाज़ी महसूस होना")],
    serious: [b("Being asked to sign a form without explanation", "बिना समझाए फॉर्म पर हस्ताक्षर करने को कहा जाना"), b("Health information shared without permission", "बिना अनुमति स्वास्थ्य जानकारी साझा होना")],
    emergency: [b("A person is unconscious or unable to decide and needs immediate life-saving care", "व्यक्ति बेहोश या निर्णय में अक्षम हो और तुरंत जीवन रक्षक देखभाल चाहिए"), b("Someone is being pressured or harmed", "किसी पर दबाव डाला जा रहा हो या नुकसान हो रहा हो")],
  },
  diagnosis: [
    b("Capacity is assessed by a qualified clinician by talking with the person and checking whether they understand the decision, its risks and alternatives. No app can assess capacity.", "क्षमता की जाँच योग्य चिकित्सक व्यक्ति से बात करके करता है कि वह निर्णय, उसके जोखिम और विकल्प समझता है या नहीं। कोई ऐप क्षमता की जाँच नहीं कर सकता।"),
  ],
  treatment: [
    b("Clinicians should explain in plain language, use a qualified interpreter when needed, accept refusal when the person has capacity, and involve a legally authorised decision-maker only when capacity is lacking.", "चिकित्सकों को सरल भाषा में समझाना चाहिए, ज़रूरत पर योग्य दुभाषिए का उपयोग करना चाहिए, क्षमता होने पर इनकार स्वीकार करना चाहिए, और क्षमता न होने पर ही कानूनी रूप से अधिकृत निर्णयकर्ता को शामिल करना चाहिए।"),
  ],
  prevention: [
    b("Ask questions until you understand: What is this? Why now? What are the benefits, risks and alternatives? What if we wait?", "तब तक सवाल पूछें जब तक समझ न आए: यह क्या है? अभी क्यों? लाभ, जोखिम और विकल्प क्या हैं? इंतज़ार करें तो क्या होगा?"),
    b("Keep personal health documents private and share them only with people involved in your care.", "व्यक्तिगत स्वास्थ्य दस्तावेज़ निजी रखें और केवल देखभाल से जुड़े लोगों के साथ साझा करें।"),
  ],
  doNow: [
    b("Speak directly to the person, not only around them, and respect their decisions.", "व्यक्ति से सीधे बात करें, उनके आसपास के लोगों से ही नहीं, और उनके निर्णयों का सम्मान करें।"),
    b("Ask before sharing photos, details or the person's location online, even during an emergency.", "आपात स्थिति में भी फोटो, जानकारी या स्थान ऑनलाइन साझा करने से पहले अनुमति लें।"),
    b("Use a professional interpreter for important decisions rather than a child or bystander.", "ज़रूरी निर्णयों के लिए बच्चे या आसपास के व्यक्ति के बजाय पेशेवर दुभाषिए का उपयोग करें।"),
  ],
  avoid: [
    b("Do not assume a person cannot decide because they are old, disabled, poor or speak another language.", "किसी को बूढ़ा, विकलांग, गरीब या दूसरी भाषा बोलने वाला मानकर यह न मानें कि वह निर्णय नहीं ले सकता।"),
    b("Do not force treatment on someone who understands and refuses, except where the law and immediate danger require it.", "जो समझता है और मना करता है, उस पर इलाज ज़बरदस्ती न करें, सिवाय जहाँ कानून और तत्काल खतरा आवश्यक बनाए।"),
    b("Do not share a patient's name, diagnosis or photo with friends, groups or on social media.", "मरीज़ का नाम, निदान या फोटो दोस्तों, ग्रुप्स या सोशल मीडिया पर साझा न करें।"),
  ],
  scenario: {
    title: b("A neighbour wants to post a photo", "पड़ोसी फोटो पोस्ट करना चाहता है"),
    body: b(
      "An ambulance is attending a neighbour who collapsed at a public event. Another neighbour starts recording and asks you to describe her medical history in a local group chat.",
      "एक सार्वजनिक कार्यक्रम में गिरी पड़ोसन की मदद के लिए एम्बुलेंस आ रही है। दूसरा पड़ोसी वीडियो बनाने लगता है और आपसे स्थानीय ग्रुप चैट में उसकी बीमारी बताने को कहता है।",
    ),
    takeaway: b("Move the recording away, avoid sharing her name or diagnosis, and let responders communicate with the family. Privacy and dignity continue during an emergency.", "वीडियो बनाने वाले को दूर हटाएँ, उसका नाम या बीमारी साझा न करें, और राहतकर्मियों को परिवार से बात करने दें। आपात स्थिति में भी निजता और गरिमा बनी रहती है।"),
  },
  terms: [
    { term: b("Informed consent", "सूचित सहमति"), meaning: b("Agreeing to care after understanding what it is, why it is offered and its alternatives.", "इलाज क्या है, क्यों दिया जा रहा है और विकल्प क्या हैं, समझकर सहमति देना।") },
    { term: b("Confidentiality", "गोपनीयता"), meaning: b("Keeping personal health information private and sharing it only for care or legal duties.", "व्यक्तिगत स्वास्थ्य जानकारी निजी रखना और केवल देखभाल या कानूनी ज़िम्मेदारी पर साझा करना।") },
    { term: b("Capacity", "क्षमता"), meaning: b("A person's ability to understand a decision and its consequences at a given time.", "किसी व्यक्ति की उस समय निर्णय और उसके परिणाम समझने की योग्यता।") },
  ],
  takeaways: [
    b("Consent must be informed and voluntary; refusal is a right when capacity is present.", "सहमति सूचित और स्वेच्छा से हो; क्षमता होने पर इनकार अधिकार है।"),
    b("Protect privacy and dignity especially during emergencies.", "आपात स्थिति में विशेष रूप से निजता और गरिमा की रक्षा करें।"),
    b("Life-saving care can start when someone cannot respond; ask for explanation when able.", "जब कोई जवाब न दे सके तब जीवन रक्षक देखभाल शुरू हो सकती है; सक्षम होने पर व्याख्या माँगें।"),
  ],
  quiz: [
    {
      id: "q1",
      kind: "multiple-choice",
      prompt: b("What makes consent 'informed'?", "सहमति को 'सूचित' क्या बनाता है?"),
      options: [
        b("The person understands the care, its benefits, risks and alternatives", "व्यक्ति देखभाल, उसके लाभ, जोखिम और विकल्प समझता है"),
        b("A relative signs without asking the person", "परिवार का सदस्य व्यक्ति से पूछे बिना हस्ताक्षर करता है"),
        b("The person signs without reading", "व्यक्ति बिना पढ़े हस्ताक्षर करता है"),
        b("The doctor decides and does not explain", "डॉक्टर तय करता है और नहीं समझाता"),
      ],
      answer: 0,
      explanation: b("Informed consent requires understandable information and a voluntary choice.", "सूचित सहमति के लिए समझने योग्य जानकारी और स्वेच्छा से निर्णय चाहिए।"),
      difficulty: 1,
    },
    {
      id: "q2",
      kind: "true-false",
      prompt: b("Posting a patient's photo online is acceptable if the photo gets many likes.", "मरीज़ की फोटो ऑनलाइन पोस्ट करना ठीक है यदि उसे कई लाइक मिलें।"),
      options: [b("True", "सही"), b("False", "गलत")],
      answer: 1,
      explanation: b("Privacy does not depend on popularity. Sharing a patient's image without permission violates dignity and confidentiality.", "निजता लोकप्रियता पर निर्भर नहीं है। बिना अनुमति मरीज़ की छवि साझा करना गरिमा और गोपनीयता का उल्लंघन है।"),
      difficulty: 1,
    },
    {
      id: "q3",
      kind: "multiple-answer",
      prompt: b("Which actions respect a person's dignity during care? Select all that apply.", "देखभाल के दौरान कौन से कदम व्यक्ति की गरिमा का सम्मान करते हैं? सभी चुनें।"),
      options: [
        b("Speaking directly to the person", "व्यक्ति से सीधे बात करना"),
        b("Explaining in plain language", "सरल भाषा में समझाना"),
        b("Sharing details in a group chat", "ग्रुप चैट में जानकारी साझा करना"),
        b("Asking permission before sharing information", "जानकारी साझा करने से पहले अनुमति लेना"),
      ],
      answers: [0, 1, 3],
      explanation: b("Direct communication, clear explanation and permission protect dignity. Public sharing breaks confidentiality.", "सीधा संवाद, स्पष्ट व्याख्या और अनुमति गरिमा बचाते हैं। सार्वजनिक साझा करना गोपनीयता तोड़ता है।"),
      difficulty: 2,
    },
    {
      id: "q4",
      kind: "short-answer",
      prompt: b("What should you do if you do not understand a doctor's explanation?", "अगर डॉक्टर की बात समझ न आए तो क्या करें?"),
      modelAnswer: b("Ask the doctor or nurse to explain again in simpler words or through a qualified interpreter until you understand the options.", "डॉक्टर या नर्स से फिर से सरल शब्दों में या योग्य दुभाषिए के ज़रिए समझाने को कहें जब तक विकल्प समझ न आएँ।"),
      explanation: b("You have the right to understand your care before agreeing to it.", "सहमति देने से पहले अपनी देखभाल समझने का आपको अधिकार है।"),
      difficulty: 2,
    },
  ],
  sourceIds: ["who-emergency-care", "ifrc-first-aid", "indian-red-cross", "who-children", "who-first-aid"],
  tags: ["ethics", "consent", "privacy", "dignity", "confidentiality", "सहमति", "नैतिकता", "गोपनीयता"],
  readingMinutes: 5,
};
