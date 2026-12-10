import { b, type Lesson } from "../types";

/** Level 2: cardiovascular and neurological conditions, plus severe asthma. */
export const CARDIO_NEURO_LESSONS: Lesson[] = [
  {
    id: "heart-attack-angina",
    moduleId: "m4",
    title: b("Heart attack and angina", "दिल का दौरा और एंजाइना"),
    summary: b(
      "Chest pressure that does not settle may be a blocked heart artery. Recognise it, call early, and know what not to do.",
      "सीने का दबाव जो शांत न हो, हृदय की बंद धमनी हो सकता है। इसे पहचानें, जल्दी मदद बुलाएँ, और क्या न करें जानें।",
    ),
    objectives: [
      b(
        "Tell the difference between stable angina and a possible heart attack.",
        "स्थिर एंजाइना और संभावित दिल के दौरे में अंतर बताएँ।",
      ),
      b(
        "Recognise typical and atypical warning signs.",
        "सामान्य और असामान्य चेतावनी संकेत पहचानें।",
      ),
      b(
        "Take safe first actions while waiting for help.",
        "मदद आने तक सुरक्षित पहला कदम उठाएँ।",
      ),
    ],
    whyItMatters: b(
      "In a heart attack, heart muscle is being damaged every minute. Treatment is most effective when it starts early, so recognising the pattern and calling emergency services quickly matters more than any home remedy.",
      "दिल के दौरे में हर मिनट हृदय की मांसपेशी को नुकसान होता है। इलाज जितनी जल्दी शुरू हो, उतना असरदार होता है, इसलिए पैटर्न पहचानना और तुरंत आपातकालीन सेवा बुलाना किसी भी घरेलू नुस्खे से अधिक महत्वपूर्ण है।",
    ),
    plain: [
      b(
        "The heart is a muscle that needs its own blood supply. Coronary arteries bring it oxygen. If a clot blocks one of these arteries, the muscle beyond it starts to starve. That is a heart attack.",
        "हृदय एक मांसपेशी है जिसे अपना खून चाहिए। कोरोनरी धमनियाँ उसे ऑक्सीजन पहुँचाती हैं। अगर थक्का इन धमनियों में से एक को बंद कर दे, तो आगे की मांसपेशी भूखी होने लगती है। यही दिल का दौरा है।",
      ),
      b(
        "Angina is chest discomfort from a narrowed artery that cannot deliver enough blood during exertion or stress. It usually settles with rest in a few minutes. A heart attack does not settle and can happen at rest.",
        "एंजाइना संकरी धमनी से सीने की बेचैनी है जो मेहनत या तनाव के समय पर्याप्त खून नहीं दे पाती। यह आमतौर पर कुछ मिनट आराम से शांत हो जाती है। दिल का दौरा शांत नहीं होता और आराम में भी हो सकता है।",
      ),
      b(
        "Not everyone feels the classic 'crushing' chest pain. Women, older adults, and people with diabetes or kidney disease may feel breathlessness, weakness, nausea or discomfort in the jaw, neck or back.",
        "सभी को 'चक्कर देने वाला' सीने का दर्द महसूस नहीं होता। महिलाएँ, वृद्ध, और मधुमेह या गुर्दा रोग वाले लोग साँस फूलना, कमज़ोरी, उल्टी या जबड़े, गर्दन या पीठ की बेचैनी महसूस कर सकते हैं।",
      ),
    ],
    definition: b(
      "A heart attack (myocardial infarction) means heart muscle is injured because its blood supply is suddenly reduced. Acute coronary syndrome is the umbrella term for a heart attack and unstable angina, where a plaque has ruptured and a clot is forming.",
      "दिल का दौरा (मायोकार्डियल इन्फार्क्शन) का अर्थ है हृदय की मांसपेशी को चोट, क्योंकि उसका खून अचानक कम हो गया। तीव्र कोरोनरी सिंड्रोम दिल के दौरे और अस्थिर एंजाइना का सामूहिक नाम है, जिसमें प्लाक फटता है और थक्का बनता है।",
    ),
    anatomy: b(
      "Coronary arteries run over the surface of the heart and branch into smaller vessels. A fatty plaque inside an artery can crack, attracting platelets and clotting factors. The clot narrows or blocks the vessel. The muscle it supplies becomes short of oxygen and, if the blockage is not reopened, begins to die.",
      "कोरोनरी धमनियाँ हृदय की सतह पर चलती हैं और छोटी शाखाओं में बँटती हैं। धमनी के भीतर वसायुक्त प्लाक चटक सकता है, जिससे प्लेटलेट और थक्का बनाने वाले तत्व आकर्षित होते हैं। थक्का नली को संकरा या बंद कर देता है। जिस मांसपेशी को वह खून देती है, उसमें ऑक्सीजन की कमी होती है और रुकावट न खुले तो वह मरने लगती है।",
    ),
    causes: [
      b(
        "Atherosclerosis: fatty plaques in coronary arteries, driven by smoking, high blood pressure, high cholesterol, diabetes and age.",
        "एथेरोस्क्लेरोसिस: कोरोनरी धमनियों में वसायुक्त प्लाक, जो धूम्रपान, उच्च रक्तचाप, उच्च कोलेस्ट्रॉल, मधुमेह और उम्र से बढ़ता है।",
      ),
      b(
        "A clot forming on a plaque, or an artery going into spasm.",
        "प्लाक पर थक्का बनना, या धमनी में ऐंठन।",
      ),
      b(
        "Rare causes include a tear in the artery wall, or a clot travelling from elsewhere.",
        "दुर्लभ कारणों में धमनी की दीवार का फटना, या कहीं और से आया थक्का शामिल है।",
      ),
    ],
    symptoms: {
      common: [
        b(
          "Chest pressure, tightness or heaviness lasting more than a few minutes",
          "कुछ मिनटों से अधिक रहने वाला सीने में दबाव, जकड़न या भारीपन",
        ),
        b("Discomfort spreading to the arm, jaw, neck or back", "बेचैनी का हाथ, जबड़ा, गर्दन या पीठ तक फैलना"),
        b("Sweating, nausea or breathlessness", "पसीना, उल्टी या साँस फूलना"),
      ],
      lessCommon: [
        b("Indigestion-like burning", "अपच जैसी जलन"),
        b("Unusual tiredness, especially in women", "असामान्य थकान, विशेषकर महिलाओं में"),
        b("A feeling of doom or anxiety", "डर या बेचैनी की भावना"),
      ],
      serious: [
        b("Pain at rest that lasts more than 15 minutes", "आराम में 15 मिनट से अधिक दर्द"),
        b("Breathlessness with chest discomfort", "सीने की बेचैनी के साथ साँस फूलना"),
        b("Fainting or near-fainting", "बेहोशी या बेहोशी जैसा लगना"),
      ],
      emergency: [
        b("Chest pressure with sweating, nausea or breathlessness", "पसीना, उल्टी या साँस फूलने के साथ सीने में दबाव"),
        b("Unresponsiveness or abnormal breathing", "बेहोशी या असामान्य साँस"),
        b("Sudden severe chest pain with tearing pain in the back", "पीठ में फटने जैसे दर्द के साथ अचानक तेज़ सीने का दर्द"),
      ],
    },
    diagnosis: [
      b(
        "An electrocardiogram (ECG) is done quickly and repeated. Blood tests measure troponin, a protein released when heart muscle is damaged.",
        "ईसीजी (हृदय की बिजली की रिपोर्ट) जल्दी की जाती है और दोहराई जाती है। खून की जाँच ट्रोपोनिन मापती है, जो हृदय की मांसपेशी क्षतिग्रस्त होने पर निकलता है।",
      ),
      b(
        "The history and ECG decide whether urgent treatment to reopen the artery is needed. A normal first ECG does not always exclude a heart attack.",
        "इतिहास और ईसीजी तय करते हैं कि धमनी खोलने का तत्काल इलाज चाहिए या नहीं। पहली सामान्य ईसीजी हमेशा दिल के दौरे को बाहर नहीं करती।",
      ),
      b(
        "An angiogram may be used to see the arteries and plan a procedure.",
        "धमनियाँ देखने और प्रक्रिया की योजना के लिए एंजियोग्राम उपयोग हो सकता है।",
      ),
    ],
    treatment: [
      b(
        "Emergency care aims to restore blood flow: medicines that reduce clotting, and a procedure to open the artery (angioplasty with a stent) or surgery when needed.",
        "आपातकालीन इलाज खून का प्रवाह बहाल करना है: थक्का कम करने वाली दवाएँ, और धमनी खोलने की प्रक्रिया (स्टेंट के साथ एंजियोप्लास्टी) या ज़रूरत पर सर्जरी।",
      ),
      b(
        "Afterwards, treatment usually includes medicines, cardiac rehabilitation and control of blood pressure, cholesterol and sugar.",
        "बाद में इलाज में आमतौर पर दवाएँ, हृदय पुनर्वास और रक्तचाप, कोलेस्ट्रॉल व शुगर का नियंत्रण शामिल है।",
      ),
    ],
    prevention: [
      b("Do not smoke, and avoid second-hand smoke.", "धूम्रपान न करें, और दूसरों के धुएँ से बचें।"),
      b(
        "Keep blood pressure, cholesterol and blood sugar in the range your clinician advises.",
        "रक्तचाप, कोलेस्ट्रॉल और शुगर को डॉक्टर की बताई सीमा में रखें।",
      ),
      b("Move regularly, eat more vegetables and less processed food.", "नियमित चलें-फिरें, सब्ज़ियाँ अधिक और प्रोसेस्ड खाना कम खाएँ।"),
      b("Know your risk if a parent or sibling had early heart disease.", "अगर माता-पिता या भाई-बहन को कम उम्र में हृदय रोग हुआ, अपना जोखिम जानें।"),
    ],
    doNow: [
      b(
        "Stop activity, sit or lie in a comfortable position and call emergency services immediately.",
        "गतिविधि रोकें, आरामदायक स्थिति में बैठें या लेटें और तुरंत आपातकालीन सेवा को फोन करें।",
      ),
      b(
        "Unlock the door, keep the phone nearby and ask someone to stay with you.",
        "दरवाज़ा खोलें, फोन पास रखें और किसी को अपने साथ रहने को कहें।",
      ),
      b(
        "If the person becomes unresponsive and is not breathing normally, start CPR and use an AED if available.",
        "अगर व्यक्ति बेहोश हो और सामान्य साँस न ले, सीपीआर शुरू करें और उपलब्ध हो तो एईडी उपयोग करें।",
      ),
    ],
    avoid: [
      b(
        "Do not drive yourself to hospital. You may collapse on the way.",
        "खुद गाड़ी चलाकर अस्पताल न जाएँ। रास्ते में बेहोश हो सकते हैं।",
      ),
      b(
        "Do not take aspirin, painkillers or 'heart' medicines unless a clinician or emergency dispatcher tells you to; some can harm in certain conditions.",
        "जब तक डॉक्टर या आपातकालीन ऑपरेटर न कहे, एस्पिरिन, दर्द की दवा या 'हृदय' की दवा न लें; कुछ स्थितियों में नुकसान कर सकती हैं।",
      ),
      b(
        "Do not wait for the pain to become unbearable, and do not 'sleep it off'.",
        "दर्द असहनीय होने का इंतज़ार न करें, और 'सोकर ठीक होने' की सोच न रखें।",
      ),
    ],
    scenario: {
      title: b("The pressure that did not pass", "वह दबाव जो गया नहीं"),
      body: b(
        "A 58-year-old woman feels heaviness in her chest while cooking. She sits down; ten minutes later it is still there and she is sweaty and nauseated. She thinks it is gas. Her daughter calls emergency services. At hospital an ECG and troponin test show a heart attack, and the artery is opened quickly. Waiting longer would have meant more damaged muscle.",
        "58 वर्षीय महिला खाना बनाते समय सीने में भारीपन महसूस करती हैं। वे बैठ जाती हैं; दस मिनट बाद भी दबाव है और पसीना व उल्टी जैसा लगता है। उन्हें गैस लगता है। बेटी आपातकालीन सेवा को फोन करती है। अस्पताल में ईसीजी और ट्रोपोनिन जाँच दिल का दौरा दिखाती है, और धमनी जल्दी खोली जाती है। और देर करने पर ज़्यादा मांसपेशी खराब होती।",
      ),
      takeaway: b(
        "Chest pressure that lasts and comes with sweating or nausea is an emergency until proven otherwise.",
        "लंबे समय तक रहने वाला सीने का दबाव, पसीने या उल्टी के साथ, साबित न होने तक आपातकाल है।",
      ),
    },
    terms: [
      {
        term: b("Angina", "एंजाइना"),
        meaning: b(
          "Chest discomfort from heart muscle not getting enough blood, often on exertion.",
          "मेहनत के समय हृदय की मांसपेशी को पर्याप्त खून न मिलने से सीने की बेचैनी।",
        ),
      },
      {
        term: b("Myocardial infarction", "मायोकार्डियल इन्फार्क्शन"),
        meaning: b("Heart attack: injury to heart muscle from blocked blood supply.", "दिल का दौरा: खून की रुकावट से हृदय की मांसपेशी को चोट।"),
      },
      {
        term: b("Coronary artery", "कोरोनरी धमनी"),
        meaning: b("An artery that supplies the heart muscle itself.", "हृदय की मांसपेशी को खून देने वाली धमनी।"),
      },
      {
        term: b("Troponin", "ट्रोपोनिन"),
        meaning: b("A blood marker released when heart muscle is damaged.", "हृदय की मांसपेशी क्षतिग्रस्त होने पर निकलने वाला खून का संकेतक।"),
      },
      {
        term: b("Stent", "स्टेंट"),
        meaning: b("A small mesh tube placed to keep an artery open.", "धमनी खुली रखने के लिए लगाई जाने वाली छोटी जालीदार नली।"),
      },
    ],
    takeaways: [
      b(
        "A heart attack is a blocked coronary artery damaging heart muscle; time is muscle.",
        "दिल का दौरा बंद कोरोनरी धमनी से हृदय की मांसपेशी को नुकसान है; समय ही मांसपेशी है।",
      ),
      b(
        "Symptoms can be atypical, especially in women, older adults and people with diabetes.",
        "लक्षण असामान्य हो सकते हैं, विशेषकर महिलाओं, वृद्धों और मधुमेह वालों में।",
      ),
      b("Call emergency services; do not drive yourself.", "आपातकालीन सेवा को फोन करें; खुद गाड़ी न चलाएँ।"),
      b(
        "CPR and an AED are for someone unresponsive and not breathing normally.",
        "सीपीआर और एईडी उस व्यक्ति के लिए हैं जो बेहोश हो और सामान्य साँस न ले।",
      ),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b(
          "What is the main difference between stable angina and a heart attack?",
          "स्थिर एंजाइना और दिल के दौरे में मुख्य अंतर क्या है?",
        ),
        options: [
          b("Angina usually settles with rest; a heart attack does not", "एंजाइना आमतौर पर आराम से ठीक होती है; दिल का दौरा नहीं"),
          b("Angina only happens in young people", "एंजाइना केवल युवाओं में होती है"),
          b("A heart attack never causes breathlessness", "दिल के दौरे में साँस कभी नहीं फूलती"),
        ],
        answer: 0,
        explanation: b(
          "Angina is temporary supply-demand mismatch. A heart attack means muscle is being damaged and needs urgent treatment.",
          "एंजाइना खून की अस्थायी कमी है। दिल के दौरे में मांसपेशी को नुकसान हो रहा होता है और तत्काल इलाज चाहिए।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which symptom pattern should make you call emergency services?", "कौन सा लक्षण पैटर्न आपातकालीन सेवा बुलाने का संकेत है?"),
        options: [
          b("Chest pressure for 20 minutes with sweating", "20 मिनट से सीने में दबाव और पसीना"),
          b("A brief twinge when stretching", "खिंचाव के समय क्षणिक झुनझुनी"),
          b("Mild heartburn after a large meal", "भारी भोजन के बाद हल्की जलन"),
        ],
        answer: 0,
        explanation: b(
          "Persistent chest pressure with sweating or nausea is a possible heart attack and needs emergency assessment.",
          "पसीने या उल्टी के साथ लगातार सीने का दबाव संभावित दिल का दौरा है और आपातकालीन जाँच मांगता है।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "If you suspect a heart attack, you should drive yourself to hospital to save time.",
          "दिल के दौरे का संदेह हो तो समय बचाने के लिए खुद गाड़ी चलाकर अस्पताल जाना चाहिए।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "You can collapse while driving. Call emergency services and let trained transport and monitoring take over.",
          "गाड़ी चलाते समय आप बेहोश हो सकते हैं। आपातकालीन सेवा बुलाएँ और प्रशिक्षित परिवहन को संभालने दें।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A man with diabetes feels very tired, slightly breathless and has indigestion-like discomfort. He has no classic chest pain. What should you do?",
          "मधुमेह वाले व्यक्ति को बहुत थकान, हल्की साँस फूलना और अपच जैसी बेचैनी है। उन्हें सामान्य सीने का दर्द नहीं है। क्या करें?",
        ),
        options: [
          b("Assume it is only indigestion and wait", "मान लें कि बस अपच है और रुकें"),
          b("Call emergency services and describe the symptoms", "आपातकालीन सेवा को फोन करें और लक्षण बताएँ"),
          b("Give him food and ask him to sleep", "उन्हें खाना दें और सोने को कहें"),
        ],
        answer: 1,
        explanation: b(
          "People with diabetes may have atypical heart attack symptoms. Let the emergency service assess the pattern.",
          "मधुमेह वालों में दिल के दौरे के लक्षण असामान्य हो सकते हैं। आपातकालीन सेवा को आँकने दें।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Someone becomes unresponsive and is not breathing normally after chest pain. What two actions matter most?",
          "सीने के दर्द के बाद व्यक्ति बेहोश हो जाता है और सामान्य साँस नहीं लेता। दो सबसे महत्वपूर्ण काम क्या हैं?",
        ),
        modelAnswer: b(
          "Call emergency services on speaker and start CPR; use an AED if someone brings one.",
          "आपातकालीन सेवा को स्पीकर पर फोन करें और सीपीआर शुरू करें; कोई एईडी लाए तो उपयोग करें।",
        ),
        explanation: b(
          "CPR keeps blood moving to the brain until help arrives. Interruptions reduce the chance of survival.",
          "सीपीआर मदद आने तक मस्तिष्क तक खून पहुँचाता है। रुकावट जीवित रहने की संभावना कम करती है।",
        ),
      },
    ],
    sourceIds: ["nhs-heart-attack", "who-cvd", "ifrc-first-aid"],
    tags: [
      "heart attack",
      "myocardial infarction",
      "angina",
      "chest pain",
      "coronary",
      "दिल का दौरा",
      "एंजाइना",
      "सीने में दर्द",
      "हार्ट अटैक",
      "dil ka daura",
    ],
    emergencyTopic: true,
    readingMinutes: 8,
  },
  {
    id: "stroke",
    moduleId: "m7",
    title: b("Stroke: recognise it with FAST", "स्ट्रोक: FAST से पहचानें"),
    summary: b(
      "A stroke is a brain attack. Face, arm, speech and time are the four checks that save brain and life.",
      "स्ट्रोक मस्तिष्क पर हमला है। चेहरा, हाथ, बोली और समय — चार जाँच जो मस्तिष्क और जीवन बचाती हैं।",
    ),
    objectives: [
      b("Use the FAST check to recognise a stroke.", "स्ट्रोक पहचानने के लिए FAST जाँच उपयोग करें।"),
      b("Explain why immediate hospital care matters.", "तुरंत अस्पताल जाना क्यों ज़रूरी है, समझाएँ।"),
      b("Describe safe actions and dangerous mistakes.", "सुरक्षित कदम और खतरनाक गलतियाँ बताएँ।"),
    ],
    whyItMatters: b(
      "Stroke treatments such as clot-dissolving medicine or clot removal work best within a short time window. Every minute without treatment costs brain cells, so calling for help immediately is the single most important action.",
      "स्ट्रोक का इलाज, जैसे थक्का घोलने वाली दवा या थक्का निकालना, कम समय में सबसे अधिक काम करता है। इलाज के बिना हर मिनट मस्तिष्क की कोशिकाएँ खत्म होती हैं, इसलिए तुरंत मदद बुलाना सबसे महत्वपूर्ण कदम है।",
    ),
    plain: [
      b(
        "The brain needs a constant supply of oxygen-rich blood. A stroke happens when a blood vessel in the brain is blocked or bursts. The part of the brain fed by that vessel stops working.",
        "मस्तिष्क को लगातार ऑक्सीजन वाला खून चाहिए। स्ट्रोक तब होता है जब मस्तिष्क की रक्तवाहिका बंद हो जाए या फट जाए। उस वाहिका से खून पाने वाला मस्तिष्क का हिस्सा काम करना बंद कर देता है।",
      ),
      b(
        "Because one side of the brain controls the opposite side of the body, a stroke often shows up as one-sided weakness, a drooping face or slurred speech.",
        "चूँकि मस्तिष्क का एक हिस्सा शरीर के दूसरी ओर को नियंत्रित करता है, स्ट्रोक अक्सर एक तरफ कमज़ोरी, चेहरा लटकना या बोली लड़खड़ाने के रूप में दिखता है।",
      ),
      b(
        "A transient ischaemic attack (TIA) is a temporary blockage with symptoms that resolve. It is a warning: the risk of a major stroke is high soon after, so it still needs urgent assessment.",
        "क्षणिक इस्केमिक हमला (TIA) अस्थायी रुकावट है जिसके लक्षण ठीक हो जाते हैं। यह चेतावनी है: इसके तुरंत बाद बड़े स्ट्रोक का खतरा अधिक होता है, इसलिए इसकी भी तत्काल जाँच ज़रूरी है।",
      ),
    ],
    definition: b(
      "Stroke is sudden injury to brain tissue from interrupted blood flow (ischaemic stroke, about four in five cases) or bleeding into or around the brain (haemorrhagic stroke).",
      "स्ट्रोक खून के प्रवाह में रुकावट (इस्केमिक स्ट्रोक, लगभग पाँच में से चार) या मस्तिष्क में/चारों ओर रक्तस्राव (रक्तस्रावी स्ट्रोक) से मस्तिष्क के ऊतक को अचानक चोट है।",
    ),
    anatomy: b(
      "The brain is supplied by large arteries — the carotid and vertebral arteries — and their branches. Blockage stops oxygen and glucose reaching a region; bleeding raises pressure and damages tissue. Which region is affected decides which function is lost.",
      "मस्तिष्क को बड़ी धमनियाँ — कैरोटिड और वर्टेब्रल — और उनकी शाखाएँ खून देती हैं। रुकावट किसी हिस्से तक ऑक्सीजन और ग्लूकोज पहुँचना रोक देती है; रक्तस्राव दबाव बढ़ाकर ऊतक को नुकसान पहुँचाता है। कौन सा हिस्सा प्रभावित हुआ, इससे तय होता है कौन सा काम छीना गया।",
    ),
    causes: [
      b(
        "Clot in a brain artery, often from a plaque in the neck or heart rhythm problems such as atrial fibrillation.",
        "मस्तिष्क की धमनी में थक्का, अक्सर गर्दन के प्लाक या धड़कन की गड़बड़ी जैसे एट्रियल फिब्रिलेशन से।",
      ),
      b(
        "Bleeding from a weakened vessel, often linked to high blood pressure.",
        "कमज़ोर वाहिका से रक्तस्राव, अक्सर उच्च रक्तचाप से जुड़ा।",
      ),
      b(
        "Risk factors include high blood pressure, smoking, diabetes, high cholesterol, atrial fibrillation and age.",
        "जोखिम कारकों में उच्च रक्तचाप, धूम्रपान, मधुमेह, उच्च कोलेस्ट्रॉल, एट्रियल फिब्रिलेशन और उम्र शामिल हैं।",
      ),
    ],
    symptoms: {
      common: [
        b("Sudden weakness or numbness on one side", "एक तरफ अचानक कमज़ोरी या सुन्नपन"),
        b("Face drooping on one side", "चेहरे का एक तरफ लटकना"),
        b("Slurred or lost speech", "बोली लड़खड़ाना या बोल न पाना"),
      ],
      lessCommon: [
        b("Sudden blurred or lost vision", "अचानक धुंधला या खत्म होता दिखना"),
        b("Severe headache with vomiting", "उल्टी के साथ तेज़ सिरदर्द"),
        b("Dizziness, loss of balance or trouble walking", "चक्कर, संतुलन खोना या चलने में परेशानी"),
      ],
      serious: [
        b("Any FAST sign that comes and goes", "कोई भी FAST संकेत जो आए और जाए"),
        b("Confusion or trouble understanding words", "भ्रम या शब्द समझने में परेशानी"),
        b("Sudden severe headache", "अचानक तेज़ सिरदर्द"),
      ],
      emergency: [
        b("Face droop, arm weakness or speech difficulty — call now", "चेहरा लटकना, हाथ में कमज़ोरी या बोली की परेशानी — अभी फोन करें"),
        b("Unresponsiveness or a seizure", "बेहोशी या दौरा"),
        b("Sudden loss of vision in one eye", "एक आँख से अचानक दिखना बंद होना"),
      ],
    },
    diagnosis: [
      b(
        "A brain scan (usually CT first) separates bleeding from blockage and guides treatment. Blood tests and an ECG look for causes.",
        "मस्तिष्क का स्कैन (आमतौर पर पहले सीटी) रक्तस्राव और रुकावट में अंतर करता है और इलाज तय करता है। खून की जाँच और ईसीजी कारण खोजते हैं।",
      ),
      b(
        "Time of symptom onset is critical, because clot-dissolving treatment and clot removal have time limits.",
        "लक्षण शुरू होने का समय महत्वपूर्ण है, क्योंकि थक्का घोलने वाले इलाज और थक्का निकालने की समय-सीमा होती है।",
      ),
    ],
    treatment: [
      b(
        "Ischaemic stroke may be treated with clot-dissolving medicine or a procedure to remove the clot, if within the window and appropriate.",
        "इस्केमिक स्ट्रोक में समय-सीमा के भीतर और उपयुक्त होने पर थक्का घोलने वाली दवा या थक्का निकालने की प्रक्रिया हो सकती है।",
      ),
      b(
        "Haemorrhagic stroke needs pressure control and sometimes surgery. Rehabilitation — physiotherapy, speech and occupational therapy — starts early.",
        "रक्तस्रावी स्ट्रोक में दबाव नियंत्रण और कभी सर्जरी चाहिए। पुनर्वास — फिज़ियोथेरेपी, बोली और रोज़मर्रा की गतिविधि की चिकित्सा — जल्दी शुरू होता है।",
      ),
    ],
    prevention: [
      b("Control blood pressure — the single biggest risk factor.", "रक्तचाप नियंत्रित रखें — सबसे बड़ा जोखिम कारक।"),
      b("Do not smoke and limit alcohol.", "धूम्रपान न करें और शराब सीमित करें।"),
      b(
        "Treat atrial fibrillation and diabetes, and stay active.",
        "एट्रियल फिब्रिलेशन और मधुमेह का इलाज कराएँ, और सक्रिय रहें।",
      ),
      b("Learn FAST so you can act for someone else.", "FAST सीखें ताकि किसी और के लिए काम कर सकें।"),
    ],
    doNow: [
      b(
        "Note the exact time symptoms started. It decides treatment options.",
        "लक्षण शुरू होने का सटीक समय लिखें। यह इलाज के विकल्प तय करता है।",
      ),
      b(
        "Call emergency services immediately and say 'possible stroke'.",
        "तुरंत आपातकालीन सेवा को फोन करें और कहें 'संभावित स्ट्रोक'।",
      ),
      b(
        "Keep the person safe, do not give food or drink, and stay with them.",
        "व्यक्ति को सुरक्षित रखें, खाना-पानी न दें, और उनके साथ रहें।",
      ),
    ],
    avoid: [
      b(
        "Do not give aspirin or any medicine; the stroke may be caused by bleeding.",
        "एस्पिरिन या कोई दवा न दें; स्ट्रोक रक्तस्राव से हो सकता है।",
      ),
      b(
        "Do not let the person 'sleep it off' or wait for symptoms to pass.",
        "व्यक्ति को 'सोकर ठीक होने' न दें या लक्षण जाने का इंतज़ार न करें।",
      ),
      b(
        "Do not give food, drink or tablets if swallowing is difficult.",
        "निगलने में कठिनाई हो तो खाना, पानी या गोली न दें।",
      ),
    ],
    scenario: {
      title: b("The cup that slipped", "वह कप जो छूट गया"),
      body: b(
        "At breakfast a 67-year-old man suddenly drops his cup. His right arm feels heavy, his face droops on the right and his words are unclear. His wife notes the time and calls emergency services. At hospital a scan shows a blocked artery, and treatment starts within the window. His wife's quick FAST check and the recorded time made that possible.",
        "नाश्ते में 67 वर्षीय व्यक्ति का कप अचानक छूट जाता है। दाहिना हाथ भारी लगता है, चेहरा दाहिनी ओर लटकता है और शब्द स्पष्ट नहीं हैं। पत्नी समय लिखकर आपातकालीन सेवा को फोन करती है। अस्पताल में स्कैन बंद धमनी दिखाता है और समय-सीमा में इलाज शुरू होता है। पत्नी की तेज़ FAST जाँच और लिखा समय इसकी वजह बने।",
      ),
      takeaway: b(
        "Note the time, use FAST, and call immediately.",
        "समय लिखें, FAST उपयोग करें, और तुरंत फोन करें।",
      ),
    },
    terms: [
      {
        term: b("FAST", "FAST"),
        meaning: b(
          "Face, Arms, Speech, Time — the public stroke check.",
          "चेहरा, हाथ, बोली, समय — स्ट्रोक की जन-जाँच।",
        ),
      },
      {
        term: b("Ischaemic stroke", "इस्केमिक स्ट्रोक"),
        meaning: b("Stroke caused by a blocked artery.", "बंद धमनी से होने वाला स्ट्रोक।"),
      },
      {
        term: b("Haemorrhagic stroke", "रक्तस्रावी स्ट्रोक"),
        meaning: b("Stroke caused by bleeding in or around the brain.", "मस्तिष्क में या उसके आसपास रक्तस्राव से होने वाला स्ट्रोक।"),
      },
      {
        term: b("TIA", "TIA"),
        meaning: b(
          "Transient ischaemic attack: stroke-like symptoms that resolve, a major warning.",
          "क्षणिक इस्केमिक हमला: ठीक हो जाने वाले स्ट्रोक जैसे लक्षण, बड़ी चेतावनी।",
        ),
      },
    ],
    takeaways: [
      b("Stroke is a brain attack and a medical emergency.", "स्ट्रोक मस्तिष्क पर हमला और चिकित्सकीय आपातकाल है।"),
      b("Use FAST: face, arms, speech, time.", "FAST: चेहरा, हाथ, बोली, समय।"),
      b("Record the onset time and call emergency services immediately.", "शुरुआत का समय लिखें और तुरंत आपातकालीन सेवा बुलाएँ।"),
      b("Do not give aspirin or food; bleeding must be excluded first.", "एस्पिरिन या खाना न दें; पहले रक्तस्राव बाहर करना ज़रूरी है।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What does the 'T' in FAST stand for?", "FAST में 'T' का क्या अर्थ है?"),
        options: [b("Time", "समय"), b("Tongue", "जीभ"), b("Temperature", "तापमान")],
        answer: 0,
        explanation: b(
          "Time matters because stroke treatment has a narrow window.",
          "समय मायने रखता है क्योंकि स्ट्रोक के इलाज की सीमित अवधि होती है।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which is a classic stroke sign?", "कौन सा स्ट्रोक का सामान्य संकेत है?"),
        options: [
          b("Sudden one-sided face droop", "अचानक एक तरफ चेहरा लटकना"),
          b("Both legs aching after a walk", "चलने के बाद दोनों पैरों में दर्द"),
          b("Sneezing in the morning", "सुबह छींक आना"),
        ],
        answer: 0,
        explanation: b(
          "One-sided face, arm or speech change is the core FAST pattern.",
          "एक तरफ का चेहरा, हाथ या बोली बदलना FAST का मुख्य पैटर्न है।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "Stroke symptoms that disappear on their own do not need medical assessment.",
          "अपने आप गायब होने वाले स्ट्रोक लक्षणों की जाँच की ज़रूरत नहीं।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "A TIA is a warning of a possible major stroke and needs urgent assessment.",
          "TIA बड़े स्ट्रोक की चेतावनी है और तत्काल जाँच मांगता है।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A woman's speech is slurred and her left arm is weak. She wants to rest. What should you do?",
          "महिला की बोली लड़खड़ा रही है और बायाँ हाथ कमज़ोर है। वे आराम करना चाहती हैं। क्या करें?",
        ),
        options: [
          b("Let her sleep and check in the evening", "सोने दें और शाम को देखें"),
          b("Call emergency services now and note the time", "अभी आपातकालीन सेवा बुलाएँ और समय लिखें"),
          b("Give her tea and aspirin", "चाय और एस्पिरिन दें"),
        ],
        answer: 1,
        explanation: b(
          "Slurred speech and arm weakness are stroke signs. Treatment is time-limited, and aspirin may be harmful.",
          "लड़खड़ाती बोली और हाथ की कमज़ोरी स्ट्रोक संकेत हैं। इलाज समय-सीमित है, और एस्पिरिन नुकसान कर सकती है।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Why is the time symptoms started so important?",
          "लक्षण शुरू होने का समय इतना महत्वपूर्ण क्यों है?",
        ),
        modelAnswer: b(
          "Clot-dissolving treatment and clot removal are only suitable within a time window, so the hospital needs to know when the stroke began.",
          "थक्का घोलने वाला इलाज और थक्का निकालना समय-सीमा के भीतर ही उपयुक्त होते हैं, इसलिए अस्पताल को शुरुआत का समय पता होना चाहिए।",
        ),
        explanation: b(
          "The clock decides which treatments can be offered.",
          "समय तय करता है कि कौन सा इलाज दिया जा सकता है।",
        ),
      },
    ],
    sourceIds: ["nhs-stroke", "who-cvd", "erss-112"],
    tags: [
      "stroke",
      "brain attack",
      "fast",
      "tia",
      "face droop",
      "slurred speech",
      "स्ट्रोक",
      "लकवा",
      "मस्तिष्क",
      "बोली",
      "दिमागी दौरा",
    ],
    emergencyTopic: true,
    readingMinutes: 8,
  },
  {
    id: "asthma",
    moduleId: "m5",
    title: b("Asthma and severe breathing difficulty", "दमा और गंभीर साँस की तकलीफ"),
    summary: b(
      "Asthma narrows the airways and is usually manageable — but a severe attack is an emergency.",
      "दमा श्वास मार्ग को संकरा करता है और आमतौर पर नियंत्रित रहता है — पर गंभीर दौरा आपातकाल है।",
    ),
    objectives: [
      b("Explain what happens in the airways during asthma.", "दमे में श्वास मार्ग में क्या होता है, समझाएँ।"),
      b("Recognise a severe attack.", "गंभीर दौरे को पहचानें।"),
      b("Know the difference between reliever and preventer inhalers.", "राहत और बचाव वाले इनहेलर में अंतर जानें।"),
      b("Act safely during an attack.", "दौरे के समय सुरक्षित कदम उठाएँ।"),
    ],
    whyItMatters: b(
      "Asthma is common, including in India, and most attacks can be controlled early. Recognising a severe attack and getting help without delay prevents deaths.",
      "दमा आम है, भारत में भी, और अधिकांश दौरे शुरुआत में नियंत्रित हो सकते हैं। गंभीर दौरे को पहचानना और बिना देर मदद लेना मौतें रोकता है।",
    ),
    plain: [
      b(
        "The airways are tubes that carry air into the lungs. In asthma they are sensitive and inflamed. Triggers make the muscle around them tighten, the lining swell and mucus build up. The tubes narrow, so air is harder to move, especially out.",
        "श्वास मार्ग वे नलियाँ हैं जो फेफड़ों में हवा ले जाती हैं। दमे में ये संवेदनशील और सूजी होती हैं। ट्रिगर से उनके आसपास की मांसपेशी सिकुड़ती है, परत सूजती है और बलगम बनता है। नलियाँ संकरी हो जाती हैं, इसलिए हवा चलाना कठिन होता है, विशेषकर बाहर निकालना।",
      ),
      b(
        "A reliever inhaler opens the airway quickly. A preventer inhaler reduces inflammation over weeks. They do different jobs, and a preventer is not for an attack.",
        "राहत वाला इनहेलर मार्ग जल्दी खोलता है। बचाव वाला इनहेलर हफ्तों में सूजन कम करता है। दोनों के काम अलग हैं, और बचाव वाला इनहेलर दौरे के लिए नहीं है।",
      ),
      b(
        "A severe attack is not just 'wheezing louder'. Signs of danger include not finishing a sentence, lips turning blue, exhaustion, drowsiness or a silent chest.",
        "गंभीर दौरा सिर्फ 'तेज़ घरघराहट' नहीं है। खतरे के संकेत हैं: वाक्य पूरा न कर पाना, होंठ नीले होना, थकावट, नींद आना या छाती का शांत हो जाना।",
      ),
    ],
    definition: b(
      "Asthma is a chronic inflammatory condition of the airways with variable obstruction and symptoms such as wheeze, cough, chest tightness and breathlessness. Severity is judged by how the person looks and speaks, not by wheeze volume alone.",
      "दमा श्वास मार्ग की दीर्घकालिक सूजन वाली बीमारी है, जिसमें बदलती रुकावट और घरघराहट, खाँसी, सीने में जकड़न व साँस फूलना जैसे लक्षण होते हैं। गंभीरता व्यक्ति कैसा दिखता और बोलता है, इससे आँकी जाती है, केवल घरघराहट की आवाज़ से नहीं।",
    ),
    anatomy: b(
      "Air passes through the nose or mouth into the trachea, then into branching bronchi and smaller bronchioles, ending in air sacs where oxygen enters the blood. In asthma, smooth muscle, swollen lining and mucus narrow those branches. Air trapping makes it harder to breathe out than in.",
      "हवा नाक या मुँह से श्वास नली में, फिर शाखाओं वाली ब्रोंकाई और छोटी ब्रोंकिओल्स में जाती है, और अंत में वायु थैलियों में जहाँ ऑक्सीजन खून में जाता है। दमे में चिकनी मांसपेशी, सूजी परत और बलगम इन शाखाओं को संकरा करते हैं। हवा फँसने से साँस छोड़ना लेना से कठिन हो जाता है।",
    ),
    causes: [
      b(
        "A mix of genetics and environment: allergies, eczema, family history and early-life exposures.",
        "आनुवंशिकता और वातावरण का मिश्रण: एलर्जी, एक्ज़िमा, पारिवारिक इतिहास और शुरुआती जीवन के संपर्क।",
      ),
      b(
        "Triggers include dust mites, pollen, mould, pet dander, cold air, smoke, strong smells, exercise and respiratory infections.",
        "ट्रिगर में डस्ट माइट, पराग, फफूँद, पालतू जानवर की रूसी, ठंडी हवा, धुआँ, तेज़ गंध, व्यायाम और श्वसन संक्रमण शामिल हैं।",
      ),
      b(
        "Some medicines, such as certain painkillers, can trigger attacks in sensitive people.",
        "कुछ दवाएँ, जैसे कुछ दर्द निवारक, संवेदनशील लोगों में दौरा भड़का सकती हैं।",
      ),
    ],
    symptoms: {
      common: [
        b("Wheeze or whistling breath", "घरघराहट या सीटी जैसी साँस"),
        b("Cough, often worse at night or with exercise", "खाँसी, अक्सर रात में या व्यायाम से बढ़ना"),
        b("Chest tightness", "सीने में जकड़न"),
      ],
      lessCommon: [
        b("Difficulty sleeping because of breathing", "साँस की वजह से नींद में परेशानी"),
        b("Tiredness during activity", "गतिविधि में थकान"),
        b("Frequent colds that settle on the chest", "बार-बार सर्दी जो छाती में जमती है"),
      ],
      serious: [
        b("Cannot finish a sentence in one breath", "एक साँस में वाक्य पूरा न कर पाना"),
        b("Reliever inhaler not helping or needed again quickly", "राहत वाला इनहेलर असर न करे या जल्दी दोबारा चाहिए"),
        b("Struggling to speak, feed or walk", "बोलने, खाने या चलने में संघर्ष"),
      ],
      emergency: [
        b("Blue lips or face", "नीले होंठ या चेहरा"),
        b("Drowsiness, confusion or exhaustion", "नींद, भ्रम या थकावट"),
        b("A silent chest with severe distress", "गंभीर हालत में छाती का शांत हो जाना"),
      ],
    },
    diagnosis: [
      b(
        "Diagnosis uses history, examination and breathing tests (spirometry), sometimes with a bronchodilator to show reversibility.",
        "निदान इतिहास, परीक्षण और साँस की जाँच (स्पाइरोमेट्री) से होता है, कभी ब्रोंकोडाइलेटर के साथ सुधार दिखाकर।",
      ),
      b(
        "Allergy testing and a peak-flow diary can help identify triggers and track control.",
        "एलर्जी जाँच और पीक-फ्लो डायरी ट्रिगर पहचानने और नियंत्रण देखने में मदद कर सकती है।",
      ),
      b(
        "A chest X-ray may be done to exclude other causes, especially in a first severe episode.",
        "पहले गंभीर दौरे में अन्य कारण बाहर करने के लिए छाती का एक्स-रे हो सकता है।",
      ),
    ],
    treatment: [
      b(
        "Most people use a reliever inhaler for quick symptom relief and, if prescribed, a preventer inhaler (often containing a steroid) every day to reduce inflammation.",
        "अधिकांश लोग लक्षणों में तुरंत राहत के लिए राहत वाला इनहेलर और, अगर लिखा हो, सूजन कम करने के लिए रोज़ बचाव वाला इनहेलर (अक्सर स्टेरॉयड युक्त) उपयोग करते हैं।",
      ),
      b(
        "A written action plan says exactly what to do when symptoms worsen. Ask your clinician for one.",
        "लिखित कार्य योजना बताती है कि लक्षण बिगड़ने पर क्या करना है। डॉक्टर से यह मांगें।",
      ),
      b(
        "Severe attacks need emergency treatment with oxygen and inhaled or injected medicines given by clinicians.",
        "गंभीर दौरों में डॉक्टरों द्वारा ऑक्सीजन और इनहेल या इंजेक्शन वाली दवाओं से आपातकालीन इलाज चाहिए।",
      ),
    ],
    prevention: [
      b("Take the preventer regularly as prescribed, even when well.", "अच्छा महसूस होने पर भी बचाव वाला इनहेलर नियमित लें।"),
      b("Avoid tobacco smoke and known triggers.", "तंबाकू के धुएँ और ज्ञात ट्रिगर से बचें।"),
      b("Keep the reliever inhaler with you and check the dose counter.", "राहत वाला इनहेलर साथ रखें और उसकी मात्रा गिनती देखें।"),
      b("Get recommended vaccines, including influenza where advised.", "सलाह अनुसार टीके लगवाएँ, जिनमें फ्लू शामिल है।"),
    ],
    doNow: [
      b(
        "Sit the person upright, loosen tight clothing and help them use their own reliever inhaler as prescribed.",
        "व्यक्ति को सीधा बैठाएँ, तंग कपड़े ढीले करें और उनका अपना राहत वाला इनहेलर लिखे अनुसार उपयोग करने में मदद करें।",
      ),
      b(
        "Stay calm, keep the room ventilated and remove the trigger if you can.",
        "शांत रहें, कमरे में हवा रखें और संभव हो तो ट्रिगर हटाएँ।",
      ),
      b(
        "Call emergency services if there is no improvement, the person is exhausted, blue or drowsy, or cannot speak.",
        "सुधार न हो, व्यक्ति थका, नीला या नींद में हो, या बोल न पाए तो आपातकालीन सेवा बुलाएँ।",
      ),
    ],
    avoid: [
      b("Do not lie the person flat; breathing is harder lying down.", "व्यक्ति को लिटाएँ नहीं; लेटने में साँस लेना कठिन होता है।"),
      b(
        "Do not give a preventer inhaler during an attack; it does not relieve it.",
        "दौरे के समय बचाव वाला इनहेलर न दें; वह तुरंत राहत नहीं देता।",
      ),
      b(
        "Do not delay calling for help because the wheeze sounds quieter; a silent chest can be worse.",
        "घरघराहट धीमी लगने पर मदद बुलाने में देर न करें; शांत छाती अधिक खतरनाक हो सकती है।",
      ),
    ],
    scenario: {
      title: b("The sentence she could not finish", "वह वाक्य जो वे पूरा न कर सकीं"),
      body: b(
        "A teenager with asthma uses her reliever after a dust storm. Ten minutes later she still cannot finish a sentence and is breathing fast. Her mother sits her upright, helps her use the inhaler again as prescribed and calls emergency services. The hospital gives oxygen and treatment. Waiting for the wheeze to stop would have been dangerous.",
        "धूल भरी आँधी के बाद दमे वाली किशोरी अपना राहत वाला इनहेलर लेती है। दस मिनट बाद भी वह वाक्य पूरा नहीं कर पाती और तेज़ साँस ले रही है। माँ उसे सीधा बैठाती है, लिखे अनुसार इनहेलर दोबारा लेने में मदद करती है और आपातकालीन सेवा बुलाती है। अस्पताल में ऑक्सीजन और इलाज मिलता है। घरघराहट रुकने का इंतज़ार खतरनाक होता।",
      ),
      takeaway: b(
        "Not finishing a sentence is a severe attack sign.",
        "वाक्य पूरा न कर पाना गंभीर दौरे का संकेत है।",
      ),
    },
    terms: [
      {
        term: b("Reliever inhaler", "राहत वाला इनहेलर"),
        meaning: b("A quick-acting inhaler that opens narrowed airways.", "संकरे श्वास मार्ग को जल्दी खोलने वाला इनहेलर।"),
      },
      {
        term: b("Preventer inhaler", "बचाव वाला इनहेलर"),
        meaning: b("A daily inhaler, often a steroid, that reduces airway inflammation.", "रोज़ लिया जाने वाला इनहेलर, अक्सर स्टेरॉयड, जो श्वास मार्ग की सूजन कम करता है।"),
      },
      {
        term: b("Wheeze", "घरघराहट"),
        meaning: b("A whistling sound from narrowed airways.", "संकरे श्वास मार्ग से आने वाली सीटी जैसी आवाज़।"),
      },
      {
        term: b("Spirometry", "स्पाइरोमेट्री"),
        meaning: b("A breathing test that measures how much and how fast air moves.", "साँस की जाँच जो मापती है कितनी और कितनी तेज़ी से हवा चलती है।"),
      },
    ],
    takeaways: [
      b("Asthma is inflamed, sensitive airways; triggers cause narrowing.", "दमा सूजे, संवेदनशील श्वास मार्ग है; ट्रिगर संकरापन पैदा करते हैं।"),
      b("Reliever and preventer inhalers do different jobs.", "राहत और बचाव वाले इनहेलर के काम अलग हैं।"),
      b("Severe signs: cannot speak, blue lips, exhaustion, drowsiness.", "गंभीर संकेत: बोल न पाना, नीले होंठ, थकावट, नींद।"),
      b("Sit upright, use the reliever as prescribed, call for help early.", "सीधा बैठाएँ, लिखे अनुसार राहत वाला इनहेलर दें, जल्दी मदद बुलाएँ।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What does a reliever inhaler do?", "राहत वाला इनहेलर क्या करता है?"),
        options: [
          b("Opens the airways quickly", "श्वास मार्ग जल्दी खोलता है"),
          b("Cures asthma permanently", "दमा हमेशा के लिए ठीक करता है"),
          b("Prevents all infections", "सभी संक्रमण रोकता है"),
        ],
        answer: 0,
        explanation: b(
          "It relaxes airway muscle for quick relief. It does not cure asthma or treat infection.",
          "यह जल्दी राहत के लिए श्वास मार्ग की मांसपेशी ढीली करता है। यह दमा ठीक या संक्रमण का इलाज नहीं करता।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which sign suggests a severe asthma attack?", "कौन सा संकेत गंभीर दमे का दौरा बताता है?"),
        options: [
          b("Occasional wheeze after exercise", "व्यायाम के बाद कभी-कभी घरघराहट"),
          b("Cannot finish a sentence", "वाक्य पूरा न कर पाना"),
          b("Mild cough at night", "रात में हल्की खाँसी"),
        ],
        answer: 1,
        explanation: b(
          "Inability to speak in full sentences is a red flag for a severe attack.",
          "पूरे वाक्य बोल न पाना गंभीर दौरे का खतरे का संकेत है।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "Lying flat helps someone during an asthma attack.",
          "दमे के दौरे में किसी को लिटाना मदद करता है।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "Sitting upright makes breathing easier. Lying flat can worsen distress.",
          "सीधा बैठना साँस लेना आसान करता है। लेटने से तकलीफ बढ़ सकती है।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A child with asthma is drowsy, has blue lips and is barely responding after using an inhaler. What do you do?",
          "दमे वाला बच्चा नींद में है, होंठ नीले हैं और इनहेलर के बाद भी मुश्किल से प्रतिक्रिया दे रहा है। क्या करें?",
        ),
        options: [
          b("Wait for the inhaler to work", "इनहेलर के असर का इंतज़ार करें"),
          b("Call emergency services immediately", "तुरंत आपातकालीन सेवा बुलाएँ"),
          b("Give water and put him to bed", "पानी दें और सुला दें"),
        ],
        answer: 1,
        explanation: b(
          "Blue lips and drowsiness are life-threatening signs. Call emergency services now.",
          "नीले होंठ और नींद जानलेवा संकेत हैं। अभी आपातकालीन सेवा बुलाएँ।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "What is the difference between a reliever and a preventer inhaler?",
          "राहत वाले और बचाव वाले इनहेलर में क्या अंतर है?",
        ),
        modelAnswer: b(
          "A reliever acts within minutes to open the airway during symptoms. A preventer is taken regularly, usually daily, to reduce inflammation and prevent attacks; it is not for immediate relief.",
          "राहत वाला इनहेलर लक्षणों में मिनटों में मार्ग खोलता है। बचाव वाला नियमित, आमतौर पर रोज़, सूजन कम करने और दौरे रोकने के लिए लिया जाता है; यह तुरंत राहत के लिए नहीं है।",
        ),
        explanation: b(
          "Confusing the two is a common and dangerous mistake.",
          "दोनों में भ्रम एक आम और खतरनाक गलती है।",
        ),
      },
    ],
    sourceIds: ["who-asthma", "nhs-conditions", "who-first-aid"],
    tags: [
      "asthma",
      "wheeze",
      "inhaler",
      "breathing",
      "attack",
      "दमा",
      "साँस",
      "इनहेलर",
      "घरघराहट",
      "saans",
    ],
    emergencyTopic: true,
    readingMinutes: 8,
  },
];
