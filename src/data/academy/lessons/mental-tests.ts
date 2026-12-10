import { b, type Lesson } from "../types";

/** Level 5 and 6: mental health literacy, and understanding medical tests. */
export const MENTAL_TESTS_LESSONS: Lesson[] = [
  {
    id: "depression-anxiety",
    moduleId: "m22",
    title: b("Depression, anxiety and panic", "अवसाद, चिंता और पैनिक"),
    summary: b(
      "Mental health conditions are common, treatable and not a character flaw. Learn the patterns and when to seek help.",
      "मानसिक स्वास्थ्य स्थितियाँ आम, इलाज योग्य और चरित्र की कमी नहीं हैं। पैटर्न और मदद लेने का समय जानें।",
    ),
    objectives: [
      b("Describe depression and anxiety without stigma.", "बिना कलंक के अवसाद और चिंता समझाएँ।"),
      b("Recognise a panic attack and distinguish it from an emergency.", "पैनिक अटैक पहचानें और आपातकाल से अलग करें।"),
      b("Know when and where to seek help, including crisis lines.", "कब और कहाँ मदद लें, संकट लाइनों सहित जानें।"),
    ],
    whyItMatters: b(
      "Untreated depression is a leading cause of disability, and it is treatable. Anxiety and panic are frightening but manageable. Recognising them early helps a person get care instead of suffering in silence or being dismissed as 'just stress'.",
      "इलाज न मिला अवसाद विकलांगता का बड़ा कारण है, और यह इलाज योग्य है। चिंता और पैनिक डरावने पर संभालने योग्य हैं। जल्दी पहचान मदद दिलाती है, चुपचाप सहने या 'बस तनाव' कहे जाने के बजाय।",
    ),
    plain: [
      b(
        "Everyone feels low or worried sometimes. A condition is suspected when the feeling lasts weeks, affects sleep, appetite, work and relationships, and does not lift with ordinary changes.",
        "हर कोई कभी उदास या चिंतित होता है। स्थिति का संदेह तब होता है जब यह हफ्तों रहे, नींद, भूख, काम और रिश्तों को प्रभावित करे, और सामान्य बदलावों से न सुधरे।",
      ),
      b(
        "A panic attack is a sudden surge of fear with a racing heart, breathlessness, sweating and a feeling of doom. It peaks within minutes and is not dangerous to the heart, though it feels like it is.",
        "पैनिक अटैक अचानक डर की बाढ़ है जिसमें तेज़ धड़कन, साँस फूलना, पसीना और डर की भावना होती है। यह मिनटों में चरम पर होता और हृदय के लिए खतरनाक नहीं, भले वैसा लगे।",
      ),
      b(
        "Talking about suicide does not plant the idea. Asking directly can open a door. If someone is in danger, stay with them and connect them to emergency or crisis help.",
        "आत्महत्या की बात करना विचार नहीं बोती। सीधे पूछना दरवाज़ा खोल सकता है। अगर कोई खतरे में है, उसके साथ रहें और आपातकाल या संकट सहायता से जोड़ें।",
      ),
    ],
    definition: b(
      "Depression is a persistent low mood or loss of interest with changes in sleep, appetite, energy, concentration and self-worth for at least two weeks. Anxiety disorders involve excessive fear or worry that interferes with daily life. Panic disorder is recurrent unexpected panic attacks with worry about further attacks.",
      "अवसाद कम से कम दो हफ्ते तक लगातार उदासी या रुचि की कमी है, नींद, भूख, ऊर्जा, ध्यान और आत्म-मूल्य में बदलाव के साथ। चिंता विकार अत्यधिक डर या चिंता है जो दैनिक जीवन बाधित करे। पैनिक विकार बार-बार बिना कारण पैनिक अटैक और आगे के अटैक की चिंता है।",
    ),
    anatomy: b(
      "Mood and anxiety involve brain circuits that process threat, reward and stress hormones. Sleep, light, exercise, illness, pain, substances and social circumstances all influence them. This is why treatment combines talking therapy, sometimes medicine, and practical changes rather than a single fix.",
      "मनोदशा और चिंता में मस्तिष्क के वे तंत्र शामिल हैं जो खतरा, इनाम और तनाव हार्मोन संभालते हैं। नींद, रोशनी, व्यायाम, बीमारी, दर्द, नशे और सामाजिक परिस्थिति सब उन्हें प्रभावित करते हैं। इसीलिए इलाज बातचीत की चिकित्सा, कभी दवा और व्यावहारिक बदलाव मिलाकर होता है, किसी एक उपाय से नहीं।",
    ),
    causes: [
      b(
        "A mix of biology, life events, loss, chronic illness, pain, isolation, financial stress and childhood adversity.",
        "जैविक कारण, जीवन की घटनाएँ, हानि, दीर्घकालिक बीमारी, दर्द, अकेलापन, आर्थिक तनाव और बचपन की कठिनाइयाँ मिलकर।",
      ),
      b("Substance use, poor sleep and some medical conditions can cause or worsen symptoms.", "नशा, खराब नींद और कुछ चिकित्सकीय स्थितियाँ लक्षण पैदा या बिगाड़ सकती हैं।"),
      b("Thyroid disease, anaemia and some medicines can imitate depression and anxiety, so a clinician may check them.", "थायरॉइड रोग, खून की कमी और कुछ दवाएँ अवसाद और चिंता जैसी दिख सकती हैं, इसलिए डॉक्टर जाँच कर सकते हैं।"),
    ],
    symptoms: {
      common: [
        b("Persistent sadness, emptiness or excessive worry", "लगातार उदासी, खालीपन या अत्यधिक चिंता"),
        b("Sleep and appetite change", "नींद और भूख में बदलाव"),
        b("Loss of interest or pleasure", "रुचि या आनंद की कमी"),
      ],
      lessCommon: [
        b("Irritability, guilt or feeling worthless", "चिड़चिड़ापन, अपराधबोध या बेकार लगना"),
        b("Unexplained aches and headaches", "बिना कारण दर्द और सिरदर्द"),
        b("Avoiding people, places or tasks", "लोगों, जगहों या कामों से बचना"),
      ],
      serious: [
        b("Not eating or drinking, or not getting out of bed for days", "कई दिन खाना-पानी न करना या बिस्तर से न उठना"),
        b("Hopelessness or thoughts of self-harm", "निराशा या खुद को नुकसान के विचार"),
        b("Panic attacks that keep returning", "बार-बार लौटने वाले पैनिक अटैक"),
      ],
      emergency: [
        b("Thoughts of suicide or a plan to act", "आत्महत्या के विचार या करने की योजना"),
        b("Someone in immediate danger to themselves or others", "कोई खुद या दूसरों के लिए तत्काल खतरे में"),
        b("Severe agitation with confusion or hallucinations", "भ्रम या मतिभ्रम के साथ गंभीर बेचैनी"),
      ],
    },
    diagnosis: [
      b(
        "A clinician or trained counsellor asks about symptoms, duration, function, sleep, substance use and safety, and may use a structured questionnaire. There is no blood test for depression.",
        "डॉक्टर या प्रशिक्षित काउंसलर लक्षण, अवधि, दैनिक काम, नींद, नशा और सुरक्षा पूछते और संरचित प्रश्नावली उपयोग कर सकते हैं। अवसाद की कोई खून जाँच नहीं है।",
      ),
      b("Physical causes such as thyroid disease or anaemia may be checked to rule them out.", "थायरॉइड रोग या खून की कमी जैसे शारीरिक कारण बाहर करने के लिए जाँच हो सकती है।"),
    ],
    treatment: [
      b(
        "Talking therapies such as cognitive behavioural therapy are effective. Medicines, when prescribed, take weeks to work and should not be stopped suddenly.",
        "संज्ञानात्मक व्यवहार चिकित्सा जैसी बातचीत की चिकित्सा असरदार है। लिखी गई दवाएँ असर दिखाने में हफ्ते लेती हैं और अचानक बंद नहीं करनी चाहिए।",
      ),
      b(
        "Sleep, daily movement, regular meals, less alcohol and staying connected help, but they are not a substitute for care when symptoms are significant.",
        "नींद, रोज़ चलना, नियमित भोजन, कम शराब और जुड़े रहना मदद करते हैं, पर लक्षण गंभीर हों तो ये इलाज का विकल्प नहीं।",
      ),
      b(
        "Crisis support is available by phone and should be used without hesitation. Lifeline itself cannot provide counselling.",
        "फोन पर संकट सहायता उपलब्ध है और बिना झिझक उपयोग करनी चाहिए। लाइफलाइन स्वयं काउंसलिंग नहीं दे सकती।",
      ),
    ],
    prevention: [
      b("Protect sleep and daily routine, and keep some social contact even when low.", "नींद और दिनचर्या बचाएँ, और उदासी में भी कुछ सामाजिक संपर्क रखें।"),
      b("Move your body most days and limit alcohol.", "अधिकांश दिन शरीर हिलाएँ और शराब सीमित करें।"),
      b("Talk early to someone you trust or a clinician; early help is easier than crisis help.", "जल्दी किसी भरोसेमंद या डॉक्टर से बात करें; शुरुआती मदद संकट की मदद से आसान है।"),
      b("If you support someone, ask directly how they are and listen without judging.", "किसी का साथ दें तो सीधे पूछें कैसे हैं और बिना जज किए सुनें।"),
    ],
    doNow: [
      b("Name what you feel and how long it has lasted; write it down if that helps.", "जो महसूस हो और कितने समय से, उसे नाम दें; मदद मिले तो लिखें।"),
      b("Tell one trusted person or contact a clinician or helpline today.", "आज एक भरोसेमंद व्यक्ति को बताएँ या डॉक्टर या हेल्पलाइन से संपर्क करें।"),
      b("If there is any risk of self-harm, stay with the person and call emergency or crisis services.", "खुद को नुकसान का कोई जोखिम हो तो व्यक्ति के साथ रहें और आपातकाल या संकट सेवा को फोन करें।"),
    ],
    avoid: [
      b("Do not tell someone to 'just be positive' or 'snap out of it'.", "किसी को 'बस सकारात्मक रहो' या 'बाहर निकल आओ' न कहें।"),
      b("Do not stop prescribed mental health medicine suddenly.", "लिखी मानसिक स्वास्थ्य दवा अचानक बंद न करें।"),
      b("Do not use alcohol or drugs to manage anxiety or low mood.", "चिंता या उदासी संभालने के लिए शराब या नशा न लें।"),
    ],
    scenario: {
      title: b("The 'lazy' student", "वह 'आलसी' छात्र"),
      body: b(
        "A college student stops attending classes, sleeps most of the day and has lost interest in cricket. His family calls him lazy. A cousin notices he has also stopped eating and asks directly whether he has thought about harming himself. He admits he has. She stays with him and helps him call a helpline and a clinician. What looked like laziness was depression.",
        "कॉलेज का छात्र कक्षाएँ छोड़ देता है, दिन भर सोता और क्रिकेट में रुचि खो देता है। परिवार उसे आलसी कहता है। चचेरा भाई देखता है कि उसने खाना भी छोड़ दिया और सीधे पूछता है कि क्या उसने खुद को नुकसान पहुँचाने के बारे में सोचा। वह स्वीकार करता है। भाई उसके साथ रहता और हेल्पलाइन व डॉक्टर को फोन करने में मदद करता है। जो आलस लगा था वह अवसाद था।",
      ),
      takeaway: b("Ask directly about safety; it does not create risk.", "सुरक्षा के बारे में सीधे पूछें; इससे खतरा नहीं बनता।"),
    },
    terms: [
      {
        term: b("Depression", "अवसाद"),
        meaning: b("Persistent low mood or loss of interest that interferes with daily life.", "लगातार उदासी या रुचि की कमी जो दैनिक जीवन बाधित करे।"),
      },
      {
        term: b("Anxiety", "चिंता"),
        meaning: b("Excessive worry or fear that is hard to control.", "अत्यधिक चिंता या डर जिसे नियंत्रित करना कठिन हो।"),
      },
      {
        term: b("Panic attack", "पैनिक अटैक"),
        meaning: b("A sudden intense fear response with physical symptoms.", "शारीरिक लक्षणों के साथ अचानक तीव्र डर प्रतिक्रिया।"),
      },
      {
        term: b("Cognitive behavioural therapy", "संज्ञानात्मक व्यवहार चिकित्सा"),
        meaning: b("A structured talking therapy that changes unhelpful thought and behaviour patterns.", "संरचित बातचीत चिकित्सा जो अनुपयोगी विचार और व्यवहार बदलती है।"),
      },
    ],
    takeaways: [
      b("Depression and anxiety are common, real and treatable.", "अवसाद और चिंता आम, वास्तविक और इलाज योग्य हैं।"),
      b("Ask directly about self-harm; it opens a door rather than planting an idea.", "खुद को नुकसान के बारे में सीधे पूछें; यह दरवाज़ा खोलता है, विचार नहीं बोता।"),
      b("Panic attacks feel dangerous but are not a heart attack.", "पैनिक अटैक खतरनाक लगते पर दिल का दौरा नहीं हैं।"),
      b("Help is available by phone; use it early.", "फोन पर मदद उपलब्ध है; जल्दी उपयोग करें।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("How long must low mood and loss of interest last to suggest depression?", "अवसाद का संकेत देने के लिए उदासी और रुचि की कमी कितने समय रहनी चाहिए?"),
        options: [b("At least two weeks", "कम से कम दो हफ्ते"), b("One bad evening", "एक बुरी शाम"), b("One year only", "केवल एक साल")],
        answer: 0,
        explanation: b("Two weeks of persistent symptoms affecting daily life is the usual threshold.", "दैनिक जीवन प्रभावित करने वाले लगातार लक्षणों की सामान्य सीमा दो हफ्ते है।"),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which is true of a panic attack?", "पैनिक अटैक के बारे में क्या सही है?"),
        options: [
          b("It peaks within minutes and is not a heart attack", "यह मिनटों में चरम पर होता और दिल का दौरा नहीं है"),
          b("It always means a heart problem", "यह हमेशा हृदय की समस्या है"),
          b("It lasts for days without stopping", "यह बिना रुके दिनों चलता है"),
        ],
        answer: 0,
        explanation: b("Panic symptoms are intense but usually settle within minutes; new chest pain still needs assessment.", "पैनिक लक्षण तीव्र पर आमतौर पर मिनटों में शांत होते हैं; नया सीने का दर्द फिर भी जाँच मांगता है।"),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("Asking someone about suicide increases their risk.", "किसी से आत्महत्या के बारे में पूछना उसका खतरा बढ़ाता है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("Direct, caring questions can help someone disclose and get help.", "सीधे, सहानुभूतिपूर्ण प्रश्न किसी को बताने और मदद लेने में मदद कर सकते हैं।"),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A friend says he sees no point in living. What should you do?",
          "मित्र कहता है कि जीने का कोई अर्थ नहीं। आप क्या करें?",
        ),
        options: [
          b("Change the subject", "विषय बदल दें"),
          b("Ask directly about safety, stay with him and connect him to crisis help", "सुरक्षा के बारे में सीधे पूछें, साथ रहें और संकट सहायता से जोड़ें"),
          b("Tell him to be grateful", "कहें कि कृतज्ञ रहे"),
        ],
        answer: 1,
        explanation: b("Direct questions and company reduce risk; a trained crisis line can guide the next step.", "सीधे प्रश्न और साथ रहना खतरा घटाते हैं; प्रशिक्षित संकट लाइन अगला कदम बताती है।"),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("Name two things that help recovery from depression.", "अवसाद से सुधार में मदद करने वाली दो चीज़ें बताएँ।"),
        modelAnswer: b(
          "For example: talking therapy, prescribed medicine taken regularly, sleep and routine, daily movement, and staying connected to people.",
          "उदाहरण: बातचीत की चिकित्सा, नियमित लिखी दवा, नींद और दिनचर्या, रोज़ चलना, और लोगों से जुड़े रहना।",
        ),
        explanation: b("Recovery is usually gradual and benefits from more than one kind of support.", "सुधार आमतौर पर धीरे होता और एक से अधिक सहारे से लाभ मिलता है।"),
      },
    ],
    sourceIds: ["who-mental-health", "telemanas", "nhs-conditions"],
    tags: ["depression", "anxiety", "panic attack", "mental health", "अवसाद", "चिंता", "पैनिक", "मानसिक स्वास्थ्य", "stress", "tanav"],
    readingMinutes: 9,
  },
  {
    id: "medical-tests",
    moduleId: "m24",
    title: b("Understanding medical tests", "चिकित्सकीय जाँच को समझना"),
    summary: b(
      "What blood tests, ECGs, X-rays and biopsies actually tell you — and why a result needs context.",
      "खून की जाँच, ईसीजी, एक्स-रे और बायोप्सी वास्तव में क्या बताते हैं — और परिणाम को संदर्भ क्यों चाहिए।",
    ),
    objectives: [
      b("Explain what common tests measure.", "आम जाँच क्या मापती हैं, समझाएँ।"),
      b("Understand reference ranges and false results.", "संदर्भ सीमा और गलत परिणाम समझें।"),
      b("Prepare safely for a test and ask useful questions.", "जाँच के लिए सुरक्षित तैयारी करें और उपयोगी प्रश्न पूछें।"),
    ],
    whyItMatters: b(
      "A report full of numbers can frighten or falsely reassure. Knowing what a test measures, and what it cannot, prevents both panic and missed care.",
      "संख्याओं से भरी रिपोर्ट डरा भी सकती और झूठा भरोसा भी दे सकती है। यह जानना कि जाँच क्या मापती और क्या नहीं, घबराहट और छूटी देखभाल दोनों रोकता है।",
    ),
    plain: [
      b(
        "A test is a question put to the body. The result only makes sense with your symptoms, examination and history. The same number can be normal for one person and important for another.",
        "जाँच शरीर से पूछा गया सवाल है। परिणाम आपके लक्षण, परीक्षण और इतिहास के साथ ही अर्थ रखता है। एक ही संख्या किसी के लिए सामान्य और किसी के लिए महत्वपूर्ण हो सकती है।",
      ),
      b(
        "Reference ranges cover most healthy people, not everyone. A result just outside the range is often not disease, and a result inside it does not always mean healthy.",
        "संदर्भ सीमा अधिकांश स्वस्थ लोगों को कवर करती है, सबको नहीं। सीमा से थोड़ा बाहर परिणाम अक्सर बीमारी नहीं, और सीमा के भीतर परिणाम हमेशा स्वस्थता नहीं।",
      ),
      b(
        "Some tests are screening (looking for hidden disease in well people), some are diagnostic (explaining symptoms), and some monitor a known condition. They answer different questions.",
        "कुछ जाँच स्क्रीनिंग हैं (स्वस्थ लोगों में छिपी बीमारी खोजना), कुछ निदान की (लक्षण समझाना), और कुछ ज्ञात बीमारी की निगरानी। ये अलग सवालों के जवाब देती हैं।",
      ),
    ],
    definition: b(
      "A complete blood count measures red cells, white cells and platelets. Glucose and HbA1c assess sugar control. Lipid, liver and kidney panels measure fats, enzymes and waste products. An ECG records the heart's electrical activity; echocardiography shows structure and pumping. X-ray, CT, MRI and ultrasound show anatomy. A biopsy removes tissue for examination under a microscope.",
      "पूर्ण रक्त गणना लाल कोशिकाएँ, श्वेत कोशिकाएँ और प्लेटलेट मापती है। ग्लूकोज और HbA1c शर्करा नियंत्रण आँकते हैं। लिपिड, लिवर और गुर्दा पैनल वसा, एंजाइम और अपशिष्ट मापते हैं। ईसीजी हृदय की बिजली गतिविधि रिकॉर्ड करता; इकोकार्डियोग्राफी संरचना और पंपिंग दिखाती है। एक्स-रे, सीटी, एमआरआई और अल्ट्रासाउंड शरीर की बनावट दिखाते हैं। बायोप्सी सूक्ष्मदर्शी जाँच के लिए ऊतक निकालती है।",
    ),
    anatomy: b(
      "Blood carries cells, sugar, fats, proteins and waste from every organ, so a blood sample is a window on many systems at once. The heart's electrical signal spreads in a fixed pattern that an ECG traces. Imaging uses X-rays, magnetic fields or sound waves to show density, water content and structure.",
      "खून हर अंग से कोशिकाएँ, शर्करा, वसा, प्रोटीन और अपशिष्ट लेकर चलता है, इसलिए खून का नमूना एक साथ कई तंत्रों की खिड़की है। हृदय का बिजली संकेत तय पैटर्न में फैलता है जिसे ईसीजी दर्शाता है। इमेजिंग एक्स-रे, चुंबकीय क्षेत्र या ध्वनि तरंगों से घनत्व, पानी और बनावट दिखाती है।",
    ),
    causes: [
      b(
        "Tests are ordered to confirm a diagnosis, exclude a serious cause, monitor treatment or screen before symptoms appear.",
        "जाँच निदान पुष्टि, गंभीर कारण बाहर करने, इलाज निगरानी या लक्षण से पहले स्क्रीनिंग के लिए कराई जाती है।",
      ),
      b(
        "Many factors change results: food, exercise, dehydration, stress, medicines, pregnancy, altitude and how the sample was handled.",
        "कई कारक परिणाम बदलते हैं: भोजन, व्यायाम, पानी की कमी, तनाव, दवाएँ, गर्भावस्था, ऊँचाई और नमूना कैसे संभाला गया।",
      ),
      b("A poorly taken sample or a delayed laboratory process can produce a wrong result.", "गलत तरीके से लिया या देर से पहुँचा नमूना गलत परिणाम दे सकता है।"),
    ],
    symptoms: {
      common: [
        b("A result marked 'high' or 'low'", "परिणाम पर 'उच्च' या 'निम्न' लिखा होना"),
        b("Numbers you do not understand", "ऐसी संख्याएँ जो समझ न आएँ"),
        b("Worry before a scan or biopsy", "स्कैन या बायोप्सी से पहले चिंता"),
      ],
      lessCommon: [
        b("Mild bruising after a blood sample", "खून के नमूने के बाद हल्का नील"),
        b("Tiredness after fasting for a test", "जाँच के लिए खाली पेट रहने के बाद थकान"),
        b("Anxiety about an incidental finding", "अनजाने में मिली बात की चिंता"),
      ],
      serious: [
        b("A critical result your clinician asks you to act on immediately", "गंभीर परिणाम जिस पर डॉक्टर तुरंत काम करने को कहें"),
        b("New symptoms while waiting for a result", "परिणाम की प्रतीक्षा में नए लक्षण"),
        b("A result you cannot reach anyone to explain", "ऐसा परिणाम जिसे समझाने वाला कोई न मिले"),
      ],
      emergency: [
        b("Chest pain, breathlessness or stroke signs while waiting for results", "परिणाम की प्रतीक्षा में सीने का दर्द, साँस फूलना या स्ट्रोक संकेत"),
        b("Severe bleeding after a biopsy or procedure", "बायोप्सी या प्रक्रिया के बाद गंभीर रक्तस्राव"),
        b("An allergic reaction during a scan with contrast", "कंट्रास्ट वाले स्कैन में एलर्जी प्रतिक्रिया"),
      ],
    },
    diagnosis: [
      b(
        "Clinicians compare a result to the reference range for your age, sex and situation, and to your previous results. Trends are more informative than a single value.",
        "डॉक्टर परिणाम को आपकी उम्र, लिंग और स्थिति की संदर्भ सीमा और पिछले परिणामों से तुलना करते हैं। रुझान एक मान से अधिक जानकारी देते हैं।",
      ),
      b(
        "When a result does not fit the story, repeating the test or choosing a different one is often more useful than treating the number.",
        "जब परिणाम कहानी से मेल न खाए, जाँच दोहराना या दूसरी चुनना अक्सर संख्या का इलाज करने से अधिक उपयोगी है।",
      ),
    ],
    treatment: [
      b(
        "Treatment follows a diagnosis, not a single abnormal number. Ask what the test was for and what the result changes.",
        "इलाज निदान पर होता है, एक असामान्य संख्या पर नहीं। पूछें जाँच किस लिए थी और परिणाम क्या बदलता है।",
      ),
      b(
        "Some findings need only monitoring; others need urgent action. Your clinician's interpretation decides which.",
        "कुछ निष्कर्षों में केवल निगरानी, कुछ में तत्काल कदम चाहिए। आपके डॉक्टर की व्याख्या तय करती है कौन सा।",
      ),
    ],
    prevention: [
      b("Follow preparation instructions: fasting, hydration, medicines and timing.", "तैयारी के निर्देश मानें: खाली पेट, पानी, दवाएँ और समय।"),
      b("Carry previous reports so trends can be compared.", "पिछली रिपोर्ट साथ रखें ताकि रुझान तुलना हो सके।"),
      b("Ask which tests are truly needed; more tests are not always better.", "पूछें कौन सी जाँच वास्तव में ज़रूरी है; अधिक जाँच हमेशा बेहतर नहीं।"),
      b("Keep a simple record of your conditions and medicines.", "अपनी बीमारियों और दवाओं का सरल रिकॉर्ड रखें।"),
    ],
    doNow: [
      b("Read the report with the reference range printed beside each value.", "रिपोर्ट को हर मान के साथ छपी संदर्भ सीमा के साथ पढ़ें।"),
      b("Write down your questions before the appointment.", "मुलाकात से पहले अपने प्रश्न लिखें।"),
      b("Do not change medicine based on a report alone; ask the prescriber.", "अकेली रिपोर्ट से दवा न बदलें; लिखने वाले से पूछें।"),
    ],
    avoid: [
      b("Do not diagnose yourself from an internet search of one number.", "एक संख्या की इंटरनेट खोज से खुद को निदान न दें।"),
      b("Do not skip a repeat test because the first result was normal.", "पहला परिणाम सामान्य होने पर दोहराई जाँच न छोड़ें।"),
      b("Do not take supplements to 'correct' a result without advice.", "'सुधारने' के लिए बिना सलाह सप्लीमेंट न लें।"),
    ],
    scenario: {
      title: b("The number that was not the disease", "वह संख्या जो बीमारी नहीं थी"),
      body: b(
        "A man's cholesterol report shows one value just above the range. He stops eating altogether for a week and buys an unregulated supplement. He feels weak and dizzy. His clinician repeats the test after a proper fast and explains that the first sample may have been affected by the previous night's meal, and that diet changes, not starvation, are the safe response.",
        "व्यक्ति की कोलेस्ट्रॉल रिपोर्ट में एक मान सीमा से थोड़ा ऊपर है। वह हफ्ते भर खाना लगभग बंद कर देता और बिना नियंत्रण वाला सप्लीमेंट खरीदता है। कमज़ोरी और चक्कर होते हैं। डॉक्टर सही खाली पेट के बाद जाँच दोहराते और बताते हैं कि पहला नमूना पिछली रात के भोजन से प्रभावित हो सकता था, और सुरक्षित जवाब आहार में बदलाव है, भूखा रहना नहीं।",
      ),
      takeaway: b("A result is a clue, not a verdict; ask what it changes.", "परिणाम सुराग है, फैसला नहीं; पूछें यह क्या बदलता है।"),
    },
    terms: [
      {
        term: b("Reference range", "संदर्भ सीमा"),
        meaning: b("The values seen in most healthy people of a similar group.", "समान समूह के अधिकांश स्वस्थ लोगों में दिखने वाले मान।"),
      },
      {
        term: b("Screening test", "स्क्रीनिंग जाँच"),
        meaning: b("A test in people without symptoms to find hidden disease early.", "बिना लक्षण वाले लोगों में छिपी बीमारी जल्दी खोजने की जाँच।"),
      },
      {
        term: b("False positive", "झूठा धनात्मक"),
        meaning: b("A result that says disease is present when it is not.", "ऐसा परिणाम जो बीमारी बताए जबकि न हो।"),
      },
      {
        term: b("Biopsy", "बायोप्सी"),
        meaning: b("A small tissue sample examined under a microscope.", "सूक्ष्मदर्शी जाँच के लिए ऊतक का छोटा नमूना।"),
      },
    ],
    takeaways: [
      b("A test only means something with symptoms, examination and history.", "जाँच का अर्थ लक्षण, परीक्षण और इतिहास के साथ ही होता है।"),
      b("Reference ranges cover most healthy people, not all.", "संदर्भ सीमा अधिकांश स्वस्थ लोगों को कवर करती, सबको नहीं।"),
      b("Ask what a test was for and what the result changes.", "पूछें जाँच किस लिए थी और परिणाम क्या बदलता है।"),
      b("Never change medicine based on a report alone.", "अकेली रिपोर्ट से दवा कभी न बदलें।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What does HbA1c reflect?", "HbA1c क्या दर्शाता है?"),
        options: [b("Average blood glucose over about three months", "लगभग तीन महीनों की औसत खून शर्करा"), b("Sugar in one meal", "एक भोजन की शर्करा"), b("Kidney function today", "आज की गुर्दा कार्यक्षमता")],
        answer: 0,
        explanation: b("HbA1c measures glucose attached to haemoglobin over the life of red cells.", "HbA1c लाल कोशिकाओं की आयु में हीमोग्लोबिन से जुड़ी शर्करा मापता है।"),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Why can one normal result not prove you are healthy?", "एक सामान्य परिणाम स्वस्थ होने का प्रमाण क्यों नहीं?"),
        options: [
          b("It may be a false negative or unrelated to the question", "यह झूठा ऋणात्मक या सवाल से असंबंधित हो सकता है"),
          b("Normal results are always wrong", "सामान्य परिणाम हमेशा गलत होते हैं"),
          b("Tests never detect disease", "जाँच कभी बीमारी नहीं पकड़ती"),
        ],
        answer: 0,
        explanation: b("No test is perfect, and a test only answers the question it was designed for.", "कोई जाँच पूर्ण नहीं, और जाँच केवल वही सवाल जवाब देती है जिसके लिए बनी है।"),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("A value just outside the reference range always means disease.", "संदर्भ सीमा से थोड़ा बाहर मान हमेशा बीमारी है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("Ranges are statistical; small deviations are common and often harmless.", "सीमाएँ सांख्यिकीय हैं; छोटे अंतर आम और अक्सर हानिरहित होते हैं।"),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "Your report shows a high value. What is the best next step?",
          "आपकी रिपोर्ट में एक मान ऊँचा है। सबसे अच्छा अगला कदम क्या है?",
        ),
        options: [
          b("Start a supplement you saw online", "ऑनलाइन देखा सप्लीमेंट शुरू करें"),
          b("Ask the clinician what the test was for and what the result changes", "डॉक्टर से पूछें जाँच किस लिए थी और परिणाम क्या बदलता है"),
          b("Stop all your medicines", "सभी दवाएँ बंद करें"),
        ],
        answer: 1,
        explanation: b("Interpretation requires context and should come from the clinician who ordered it.", "व्याख्या के लिए संदर्भ चाहिए और वह जाँच लिखने वाले डॉक्टर से आनी चाहिए।"),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("Name two ways to prepare properly for a blood test.", "खून की जाँच की सही तैयारी के दो तरीके बताएँ।"),
        modelAnswer: b(
          "For example: follow fasting instructions, drink water if allowed, take medicines only as directed, and carry previous reports.",
          "उदाहरण: खाली पेट के निर्देश मानें, अनुमति हो तो पानी पिएँ, दवाएँ निर्देश अनुसार लें, और पिछली रिपोर्ट साथ रखें।",
        ),
        explanation: b("Preparation reduces avoidable error and makes trends comparable.", "तैयारी टाली जा सकने वाली गलती घटाती और रुझान तुलनीय बनाती है।"),
      },
    ],
    sourceIds: ["medlineplus", "icmr", "nhs-conditions"],
    tags: ["blood test", "ecg", "x-ray", "mri", "biopsy", "report", "जाँच", "रिपोर्ट", "खून की जाँच", "ईसीजी", "lab report"],
    readingMinutes: 8,
  },
];
