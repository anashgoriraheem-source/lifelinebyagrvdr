import { b, type Lesson } from "../types";

/**
 * Level 1 lessons. Written in Lifeline's own words from the linked public
 * sources; no source text is reproduced and nothing here is clinically reviewed.
 */
export const FOUNDATION_LESSONS: Lesson[] = [
  {
    id: "body-organisation",
    moduleId: "m1",
    title: b("How the body is organised", "शरीर कैसे व्यवस्थित है"),
    summary: b(
      "Cells build tissues, tissues build organs, and organs work in systems that keep the whole body steady.",
      "कोशिकाएँ ऊतक बनाती हैं, ऊतक अंग बनाते हैं, और अंग मिलकर ऐसे तंत्र बनाते हैं जो पूरे शरीर को संतुलित रखते हैं।",
    ),
    objectives: [
      b(
        "Describe how cells, tissues, organs and systems fit together.",
        "बताएँ कि कोशिकाएँ, ऊतक, अंग और तंत्र आपस में कैसे जुड़े हैं।",
      ),
      b(
        "Explain homeostasis with an everyday example.",
        "रोज़मर्रा के उदाहरण से आंतरिक संतुलन (होमियोस्टेसिस) समझाएँ।",
      ),
      b(
        "Name the major organ systems and what each one does.",
        "प्रमुख अंग तंत्रों के नाम और उनका काम बताएँ।",
      ),
      b(
        "Recognise when a change in the body needs medical assessment.",
        "शरीर में किस बदलाव पर डॉक्टर से जाँच करानी चाहिए, यह पहचानें।",
      ),
    ],
    whyItMatters: b(
      "Almost every health lesson later in this academy assumes you know the difference between a symptom, an organ and a system. This lesson gives you that map, so the rest is easier to follow.",
      "इस अकादमी का लगभग हर आगे का पाठ मानता है कि आप लक्षण, अंग और तंत्र के बीच का अंतर जानते हैं। यह पाठ वह नक्शा देता है, जिससे बाकी सब समझना आसान हो जाता है।",
    ),
    plain: [
      b(
        "Think of the body as a very large city. Cells are the people doing the work. Similar cells group together into tissues, the way people with the same job form a department.",
        "शरीर को एक बहुत बड़े शहर की तरह सोचें। कोशिकाएँ वे लोग हैं जो काम करते हैं। एक जैसी कोशिकाएँ मिलकर ऊतक बनाती हैं, जैसे एक ही काम करने वाले लोग एक विभाग बनाते हैं।",
      ),
      b(
        "Tissues build organs — the heart, lungs, liver, kidneys and brain. Organs do not work alone. They form systems: the heart and blood vessels form the circulatory system, the lungs and airways form the respiratory system.",
        "ऊतक अंग बनाते हैं — हृदय, फेफड़े, लिवर, गुर्दे और मस्तिष्क। अंग अकेले काम नहीं करते। वे तंत्र बनाते हैं: हृदय और रक्तवाहिकाएँ संचार तंत्र बनाते हैं, फेफड़े और श्वास मार्ग श्वसन तंत्र।",
      ),
      b(
        "The city needs constant adjustment: water, temperature, fuel and waste removal. The body does the same automatically. That self-adjustment is called homeostasis.",
        "शहर को लगातार समायोजन चाहिए: पानी, तापमान, ऊर्जा और कचरा निकालना। शरीर यह सब खुद करता है। इस स्व-समायोजन को होमियोस्टेसिस कहते हैं।",
      ),
    ],
    definition: b(
      "Anatomy is the study of the body's structure. Physiology is the study of how that structure works. Health is not a single number; it is many systems staying close enough to their useful range.",
      "एनाटॉमी शरीर की संरचना का अध्ययन है। फिज़ियोलॉजी यह अध्ययन है कि वह संरचना कैसे काम करती है। स्वास्थ्य कोई एक संख्या नहीं है; यह कई तंत्रों का अपनी उपयोगी सीमा के पास बने रहना है।",
    ),
    anatomy: b(
      "There are four basic tissue types: lining tissue (skin and the inner surfaces of organs), connective tissue (bone, fat, blood), muscle tissue, and nerve tissue. These combine into the eleven systems named below.",
      "ऊतक के चार बुनियादी प्रकार हैं: ढकने वाला ऊतक (त्वचा और अंगों की भीतरी सतह), जोड़ने वाला ऊतक (हड्डी, वसा, रक्त), मांसपेशी ऊतक और तंत्रिका ऊतक। इनसे नीचे बताए गए ग्यारह तंत्र बनते हैं।",
    ),
    causes: [
      b(
        "Homeostasis is disturbed by infection, dehydration, blood loss, extreme heat or cold, poor nutrition, and long-term conditions such as diabetes or kidney disease.",
        "संक्रमण, पानी की कमी, खून बहना, अत्यधिक गर्मी या ठंड, खराब पोषण, और मधुमेह या गुर्दा रोग जैसी दीर्घकालिक बीमारियाँ संतुलन बिगाड़ती हैं।",
      ),
      b(
        "Medicines, alcohol and some drugs also change the body's set points, which is why doses and interactions matter.",
        "दवाएँ, शराब और कुछ नशे शरीर के संतुलन-बिंदु बदल देते हैं, इसीलिए मात्रा और दवाओं का आपसी असर मायने रखता है।",
      ),
      b(
        "Age changes reserve: a young body may compensate for a while before showing obvious signs, while an older body can decompensate quickly.",
        "उम्र से शरीर की सहनशक्ति बदलती है: युवा शरीर कुछ समय तक भीतर से संभाल लेता है, जबकि वृद्ध शरीर जल्दी बिगड़ सकता है।",
      ),
    ],
    symptoms: {
      common: [
        b("Tiredness or low energy", "थकान या कम ऊर्जा"),
        b("Thirst or dark urine", "प्यास लगना या गाढ़ा पेशाब"),
        b("Feeling unusually hot or cold", "असामान्य रूप से गर्म या ठंडा लगना"),
      ],
      lessCommon: [
        b("Dizziness on standing", "खड़े होने पर चक्कर आना"),
        b("Muscle cramps", "मांसपेशियों में ऐंठन"),
        b("Poor appetite", "भूख कम लगना"),
      ],
      serious: [
        b("Confusion or unusual sleepiness", "भ्रम या असामान्य नींद"),
        b("Very little urine for many hours", "कई घंटों तक बहुत कम पेशाब"),
        b("Breathing faster than usual", "सामान्य से तेज़ साँस लेना"),
      ],
      emergency: [
        b("Unresponsiveness or a seizure", "बेहोशी या दौरा"),
        b("Severe difficulty breathing", "साँस लेने में गंभीर कठिनाई"),
        b("Cold, clammy skin with weakness", "ठंडी, चिपचिपी त्वचा के साथ कमज़ोरी"),
      ],
    },
    diagnosis: [
      b(
        "A clinician starts with your story: what changed, when, and what else is going on. Then they examine you and may measure temperature, pulse, breathing, blood pressure and oxygen.",
        "डॉक्टर आपकी बात से शुरू करते हैं: क्या बदला, कब बदला, और और क्या चल रहा है। फिर जाँच करते हैं और तापमान, नाड़ी, साँस, रक्तचाप और ऑक्सीजन माप सकते हैं।",
      ),
      b(
        "Blood or urine tests and scans are chosen to test a specific question. A test result without your symptoms and examination is rarely enough on its own.",
        "खून या पेशाब की जाँच और स्कैन किसी विशेष सवाल का जवाब पाने के लिए चुने जाते हैं। बिना लक्षण और जाँच के अकेला परिणाम शायद ही काफी होता है।",
      ),
    ],
    treatment: [
      b(
        "Treatment always depends on the cause: fluids for dehydration, antibiotics for a bacterial infection when appropriate, insulin for diabetes, and so on.",
        "इलाज हमेशा कारण पर निर्भर है: पानी की कमी में तरल, जब उचित हो तो जीवाणु संक्रमण में एंटीबायोटिक, मधुमेह में इंसुलिन, इत्यादि।",
      ),
      b(
        "Do not take medicine intended for someone else, and do not change a prescribed medicine without asking the prescriber.",
        "किसी और के लिए लिखी दवा न लें, और बिना पूछे लिखी हुई दवा न बदलें।",
      ),
    ],
    prevention: [
      b("Drink water through the day, more in heat or illness.", "दिन भर पानी पिएँ, गर्मी या बीमारी में और अधिक।"),
      b("Eat a varied diet with vegetables, pulses, fruit and enough protein.", "सब्ज़ी, दाल, फल और पर्याप्त प्रोटीन वाला विविध भोजन करें।"),
      b("Move regularly and sleep enough for your age.", "नियमित रूप से चलें-फिरें और अपनी उम्र के अनुसार पर्याप्त नींद लें।"),
      b("Take vaccines your clinician recommends and treat long-term conditions consistently.", "डॉक्टर की सलाह से टीके लगवाएँ और दीर्घकालिक बीमारी का इलाज नियमित रखें।"),
    ],
    doNow: [
      b(
        "If something feels different, note what changed, when it started and what makes it better or worse.",
        "अगर कुछ अलग लगे, तो लिखें कि क्या बदला, कब शुरू हुआ, और किससे बेहतर या बदतर होता है।",
      ),
      b("Drink water and rest if you are mildly unwell.", "हल्की तबीयत खराब हो तो पानी पिएँ और आराम करें।"),
      b(
        "Seek care if a change lasts or worsens, or if you are worried.",
        "अगर बदलाव बना रहे या बढ़े, या आपको चिंता हो, तो डॉक्टर से मिलें।",
      ),
    ],
    avoid: [
      b(
        "Do not diagnose yourself from one symptom. Many conditions share the same early signs.",
        "एक लक्षण से खुद को निदान न दें। कई बीमारियों के शुरुआती संकेत एक जैसे होते हैं।",
      ),
      b(
        "Do not take very large doses of vitamins or supplements to 'boost' the body; some are harmful in excess.",
        "शरीर को 'मज़बूत' करने के लिए विटामिन या सप्लीमेंट की बहुत बड़ी मात्रा न लें; कुछ अधिकता में नुकसान करते हैं।",
      ),
      b(
        "Do not ignore confusion, very low urine output or fast breathing in an unwell person.",
        "बीमार व्यक्ति में भ्रम, बहुत कम पेशाब या तेज़ साँस को नज़रअंदाज़ न करें।",
      ),
    ],
    scenario: {
      title: b("The uncle who stopped drinking", "वह चाचा जिन्होंने पानी पीना बंद कर दिया"),
      body: b(
        "An 82-year-old man has a mild fever. For two days he has eaten little and drunk almost nothing. On the third morning he is confused and has passed very little urine. His family first thinks it is 'just old age'. Confusion with reduced urine in an older person is a sign of a body out of balance — often dehydration or infection — and needs same-day medical assessment.",
        "82 वर्षीय व्यक्ति को हल्का बुखार है। दो दिन से उन्होंने बहुत कम खाया और लगभग पानी नहीं पिया। तीसरे दिन सुबह वे भ्रम में हैं और बहुत कम पेशाब हुआ है। परिवार पहले सोचता है कि 'बस उम्र का असर' है। वृद्ध व्यक्ति में भ्रम और कम पेशाब शरीर के असंतुलन — अक्सर पानी की कमी या संक्रमण — का संकेत है और उसी दिन डॉक्टर को दिखाना चाहिए।",
      ),
      takeaway: b(
        "In older adults, confusion is a medical sign, not a personality change.",
        "वृद्ध लोगों में भ्रम एक चिकित्सकीय संकेत है, स्वभाव का बदलाव नहीं।",
      ),
    },
    terms: [
      {
        term: b("Cell", "कोशिका"),
        meaning: b("The smallest living unit of the body.", "शरीर की सबसे छोटी जीवित इकाई।"),
      },
      {
        term: b("Tissue", "ऊतक"),
        meaning: b("A group of similar cells doing a shared job.", "एक जैसी कोशिकाओं का समूह जो मिलकर एक काम करता है।"),
      },
      {
        term: b("Organ", "अंग"),
        meaning: b("A body part made of several tissues, such as the heart or kidney.", "कई ऊतकों से बना शरीर का हिस्सा, जैसे हृदय या गुर्दा।"),
      },
      {
        term: b("Homeostasis", "होमियोस्टेसिस (आंतरिक संतुलन)"),
        meaning: b(
          "The body keeping temperature, water, sugar and other levels close to what it needs.",
          "शरीर का तापमान, पानी, शर्करा और अन्य स्तरों को ज़रूरत के करीब बनाए रखना।",
        ),
      },
      {
        term: b("Metabolism", "चयापचय"),
        meaning: b(
          "All the chemical work the body does to turn food into energy and building material.",
          "भोजन को ऊर्जा और निर्माण सामग्री में बदलने का शरीर का पूरा रासायनिक काम।",
        ),
      },
    ],
    takeaways: [
      b(
        "The body is organised from cells up to systems, and the systems constantly adjust to stay balanced.",
        "शरीर कोशिकाओं से तंत्रों तक व्यवस्थित है, और तंत्र लगातार संतुलन बनाए रखने के लिए समायोजित होते हैं।",
      ),
      b(
        "One symptom rarely names a disease; context, examination and tests matter.",
        "एक लक्षण से बीमारी का नाम शायद ही तय होता है; संदर्भ, जाँच और परीक्षण मायने रखते हैं।",
      ),
      b(
        "Confusion, very low urine and fast breathing in an unwell person are serious signs.",
        "बीमार व्यक्ति में भ्रम, बहुत कम पेशाब और तेज़ साँस गंभीर संकेत हैं।",
      ),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b(
          "Which list is ordered from smallest to largest?",
          "कौन सी सूची सबसे छोटी से सबसे बड़ी के क्रम में है?",
        ),
        options: [
          b("Organ → tissue → cell → system", "अंग → ऊतक → कोशिका → तंत्र"),
          b("Cell → tissue → organ → system", "कोशिका → ऊतक → अंग → तंत्र"),
          b("System → organ → cell → tissue", "तंत्र → अंग → कोशिका → ऊतक"),
        ],
        answer: 1,
        explanation: b(
          "Cells group into tissues, tissues into organs, and organs into systems.",
          "कोशिकाएँ मिलकर ऊतक, ऊतक मिलकर अंग, और अंग मिलकर तंत्र बनाते हैं।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("What does homeostasis mean?", "होमियोस्टेसिस का क्या अर्थ है?"),
        options: [
          b("The body's ability to keep internal conditions steady", "शरीर की भीतरी स्थितियों को स्थिर रखने की क्षमता"),
          b("The body's ability to fight every infection", "हर संक्रमण से लड़ने की शरीर की क्षमता"),
          b("A test that measures blood pressure", "रक्तचाप मापने की जाँच"),
        ],
        answer: 0,
        explanation: b(
          "Homeostasis is balance: temperature, water, sugar and other levels stay near the range the body needs.",
          "होमियोस्टेसिस संतुलन है: तापमान, पानी, शर्करा और अन्य स्तर शरीर की ज़रूरत की सीमा के पास रहते हैं।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "A single symptom is usually enough to diagnose a disease.",
          "आमतौर पर एक लक्षण ही बीमारी का निदान करने के लिए काफी होता है।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "Many conditions share early signs. Diagnosis needs the story, examination and often tests.",
          "कई बीमारियों के शुरुआती संकेत एक जैसे होते हैं। निदान के लिए इतिहास, परीक्षण और अक्सर जाँच चाहिए।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "An older relative with fever becomes confused and has passed very little urine. What is the safest next step?",
          "बुखार वाले वृद्ध रिश्तेदार भ्रम में हैं और बहुत कम पेशाब हुआ है। सबसे सुरक्षित अगला कदम क्या है?",
        ),
        options: [
          b("Wait a day and see if it passes", "एक दिन रुककर देखें कि ठीक होता है या नहीं"),
          b("Arrange same-day medical assessment", "उसी दिन डॉक्टर से जाँच कराएँ"),
          b("Give a large dose of a vitamin", "विटामिन की बड़ी मात्रा दें"),
        ],
        answer: 1,
        explanation: b(
          "Confusion and low urine output suggest dehydration or infection and can worsen quickly in older adults.",
          "भ्रम और कम पेशाब पानी की कमी या संक्रमण का संकेत है और वृद्ध लोगों में जल्दी बिगड़ सकता है।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Name two things you can do to help your body stay balanced.",
          "शरीर को संतुलित रखने के लिए दो काम बताएँ।",
        ),
        modelAnswer: b(
          "For example: drink water through the day, eat a varied diet, sleep enough, move regularly, or take prescribed medicines consistently.",
          "उदाहरण: दिन भर पानी पिएँ, विविध भोजन करें, पर्याप्त सोएँ, नियमित चलें, या लिखी हुई दवाएँ नियमित लें।",
        ),
        explanation: b(
          "There is no single answer. The habits that support hydration, nutrition, sleep, activity and treatment all help.",
          "एक ही सही उत्तर नहीं है। पानी, पोषण, नींद, गतिविधि और इलाज को सहारा देने वाली आदतें मदद करती हैं।",
        ),
      },
    ],
    sourceIds: ["medlineplus", "nhs-conditions", "who-first-aid"],
    tags: [
      "body",
      "cells",
      "tissue",
      "organ system",
      "homeostasis",
      "physiology",
      "anatomy",
      "शरीर",
      "कोशिका",
      "अंग",
      "संतुलन",
      "how the body works",
    ],
    readingMinutes: 7,
  },
  {
    id: "vital-signs",
    moduleId: "m3",
    title: b("Vital signs and what they mean", "वाइटल साइन्स और उनका अर्थ"),
    summary: b(
      "Pulse, breathing, temperature, oxygen and blood pressure are clues — not verdicts. Here is how to read them in context.",
      "नाड़ी, साँस, तापमान, ऑक्सीजन और रक्तचाप संकेत हैं, फैसले नहीं। इन्हें संदर्भ में पढ़ना सीखें।",
    ),
    objectives: [
      b(
        "Name the five common vital signs and what each measures.",
        "पाँच सामान्य वाइटल साइन के नाम और हर एक क्या मापता है, बताएँ।",
      ),
      b(
        "Understand that normal ranges vary with age and situation.",
        "समझें कि सामान्य सीमा उम्र और परिस्थिति के साथ बदलती है।",
      ),
      b(
        "Recognise readings that need urgent help.",
        "ऐसी रीडिंग पहचानें जिनमें तुरंत मदद चाहिए।",
      ),
    ],
    whyItMatters: b(
      "A number on a screen can frighten or falsely reassure. Knowing what is measured, and what is not, helps you act on the right signal.",
      "स्क्रीन पर दिखी संख्या डरा भी सकती है और झूठा भरोसा भी दे सकती है। यह जानना कि क्या मापा गया है और क्या नहीं, सही संकेत पर काम करने में मदद करता है।",
    ),
    plain: [
      b(
        "Vital signs are the body's basic operating readings. Clinicians check them first because they change quickly when something is wrong.",
        "वाइटल साइन शरीर की बुनियादी चाल की रीडिंग हैं। डॉक्टर इन्हें पहले देखते हैं क्योंकि कुछ गड़बड़ होने पर ये जल्दी बदलती हैं।",
      ),
      b(
        "A phone or watch can estimate some of these. Estimates are useful for trends, not for diagnosis. A device can be wrong, especially with movement, cold hands or a loose cuff.",
        "फोन या घड़ी कुछ अनुमान लगा सकते हैं। अनुमान रुझान के लिए उपयोगी हैं, निदान के लिए नहीं। उपकरण गलत हो सकता है, खासकर हिलने, ठंडे हाथ या ढीले कफ से।",
      ),
      b(
        "Context decides meaning: a pulse of 110 is normal during hard exercise and concerning at rest with dizziness.",
        "अर्थ संदर्भ से तय होता है: कड़ी मेहनत के दौरान 110 की नाड़ी सामान्य है, लेकिन आराम में चक्कर के साथ चिंता की बात है।",
      ),
    ],
    definition: b(
      "The five common vital signs are body temperature, pulse rate, breathing rate, blood pressure and oxygen saturation. Pain is often called the 'fifth vital sign' in hospital practice, and consciousness is always assessed alongside them.",
      "पाँच सामान्य वाइटल साइन हैं: शरीर का तापमान, नाड़ी की गति, साँस की गति, रक्तचाप और ऑक्सीजन संतृप्ति। अस्पताल में दर्द को अक्सर 'पाँचवाँ वाइटल साइन' कहा जाता है, और इनके साथ हमेशा चेतना का आकलन होता है।",
    ),
    anatomy: b(
      "The heart pumps blood, the lungs exchange oxygen and carbon dioxide, and blood vessels carry the blood. Temperature reflects the balance of heat made by the body and heat lost from the skin. Oxygen saturation estimates how much of the haemoglobin in your blood is carrying oxygen.",
      "हृदय खून पंप करता है, फेफड़े ऑक्सीजन और कार्बन डाइऑक्साइड का आदान-प्रदान करते हैं, और रक्तवाहिकाएँ खून पहुँचाती हैं। तापमान शरीर में बनी और त्वचा से निकली गर्मी के संतुलन को दिखाता है। ऑक्सीजन संतृप्ति बताती है कि खून की हीमोग्लोबिन में से कितनी ऑक्सीजन ले रही है।",
    ),
    causes: [
      b(
        "Fever, infection, pain, fear, dehydration, bleeding, medicines and exercise all move vital signs.",
        "बुखार, संक्रमण, दर्द, डर, पानी की कमी, खून बहना, दवाएँ और व्यायाम सभी वाइटल साइन बदलते हैं।",
      ),
      b(
        "Some conditions change one reading more than others: severe bleeding lowers blood pressure, while an asthma attack raises breathing rate and lowers oxygen.",
        "कुछ बीमारियाँ एक रीडिंग को अधिक बदलती हैं: गंभीर रक्तस्राव रक्तचाप गिराता है, जबकि दमे का दौरा साँस की गति बढ़ाता और ऑक्सीजन गिराता है।",
      ),
      b(
        "Measurement error is common: a cuff that is too small, a cold finger, talking during breathing counting, or a wrist device held wrongly.",
        "माप में गलती आम है: बहुत छोटा कफ, ठंडी उंगली, साँस गिनते समय बोलना, या कलाई का उपकरण गलत पकड़ना।",
      ),
    ],
    symptoms: {
      common: [
        b("Feeling hot, shivery or sweaty", "गर्म, कंपकंपी या पसीना लगना"),
        b("A pulse you can feel in your neck or chest", "गर्दन या छाती में धड़कन महसूस होना"),
        b("Breathing faster after activity", "गतिविधि के बाद तेज़ साँस लेना"),
      ],
      lessCommon: [
        b("Dizziness when standing", "खड़े होने पर चक्कर"),
        b("Cold or blue fingertips", "ठंडी या नीली उंगलियाँ"),
        b("Unusual tiredness", "असामान्य थकान"),
      ],
      serious: [
        b("Oxygen saturation staying below 92% at rest", "आराम में ऑक्सीजन 92% से नीचे रहना"),
        b("Breathing rate above 25 per minute at rest", "आराम में साँस 25 प्रति मिनट से अधिक"),
        b("Systolic blood pressure below 90 with weakness", "कमज़ोरी के साथ सिस्टोलिक रक्तचाप 90 से नीचे"),
      ],
      emergency: [
        b("Oxygen below 90% or severe breathlessness", "ऑक्सीजन 90% से नीचे या गंभीर साँस फूलना"),
        b("Temperature above 40°C with confusion", "भ्रम के साथ 40°C से अधिक तापमान"),
        b("Pulse above 150 or below 40 with fainting", "बेहोशी के साथ नाड़ी 150 से ऊपर या 40 से नीचे"),
      ],
    },
    diagnosis: [
      b(
        "A clinician measures with the right technique and repeats an abnormal reading before acting on it, unless the person is clearly unwell.",
        "डॉक्टर सही तरीके से मापते हैं और स्पष्ट रूप से बीमार न होने पर असामान्य रीडिंग दोबारा लेते हैं।",
      ),
      b(
        "Trends matter more than single readings: a temperature rising over hours, or oxygen falling when walking, tells a story.",
        "एक रीडिंग से ज़्यादा रुझान मायने रखता है: घंटों में बढ़ता तापमान या चलने पर गिरती ऑक्सीजन एक कहानी बताती है।",
      ),
      b(
        "Vital signs guide which tests come next; they do not replace examination or history.",
        "वाइटल साइन तय करते हैं कि आगे कौन सी जाँच हो; ये परीक्षण या इतिहास की जगह नहीं लेते।",
      ),
    ],
    treatment: [
      b(
        "Treatment targets the cause: fluids for dehydration, oxygen for low saturation when prescribed, antibiotics for bacterial infection when indicated.",
        "इलाज कारण पर होता है: पानी की कमी में तरल, कम ऑक्सीजन में जब लिखा हो तो ऑक्सीजन, जब संकेत हो तो जीवाणु संक्रमण में एंटीबायोटिक।",
      ),
      b(
        "Never adjust oxygen or medicine at home based on a consumer device alone; follow the treating team's plan.",
        "अकेले घरेलू उपकरण के आधार पर घर पर ऑक्सीजन या दवा न बदलें; इलाज करने वाली टीम की योजना मानें।",
      ),
    ],
    prevention: [
      b(
        "Know your own usual readings when well, so a change is easier to notice.",
        "स्वस्थ रहते समय अपनी सामान्य रीडिंग जानें, ताकि बदलाव पहचानना आसान हो।",
      ),
      b(
        "Use a validated device and the correct technique; rest five minutes before a blood pressure reading.",
        "प्रमाणित उपकरण और सही तरीका उपयोग करें; रक्तचाप मापने से पहले पाँच मिनट आराम करें।",
      ),
      b(
        "Do not share cuffs, oximeters or medicines without cleaning and advice.",
        "बिना सफाई और सलाह के कफ, ऑक्सीमीटर या दवाएँ साझा न करें।",
      ),
    ],
    doNow: [
      b(
        "If a reading looks alarming, check the person first: are they breathing, awake and speaking normally?",
        "अगर रीडिंग डरावनी लगे, पहले व्यक्ति को देखें: क्या वे साँस ले रहे हैं, होश में हैं और सामान्य बोल रहे हैं?",
      ),
      b(
        "Repeat the measurement correctly after a few minutes, and write down both readings and the time.",
        "कुछ मिनट बाद सही तरीके से दोबारा मापें, और दोनों रीडिंग और समय लिखें।",
      ),
      b(
        "If the person looks very unwell, call emergency services rather than waiting for another reading.",
        "अगर व्यक्ति बहुत बीमार दिखे, दूसरी रीडिंग का इंतज़ार करने के बजाय आपातकालीन सेवा को फोन करें।",
      ),
    ],
    avoid: [
      b(
        "Do not treat a single number. A reading without symptoms and technique is incomplete.",
        "एक संख्या का इलाज न करें। लक्षण और सही तकनीक के बिना रीडिंग अधूरी है।",
      ),
      b(
        "Do not take extra medicine because a home reading is high; call the prescriber.",
        "घर की रीडिंग ऊँची होने पर अतिरिक्त दवा न लें; दवा लिखने वाले को फोन करें।",
      ),
      b(
        "Do not rely on a smartwatch to rule out a heart attack or stroke.",
        "दिल का दौरा या स्ट्रोक को खारिज करने के लिए स्मार्टवॉच पर भरोसा न करें।",
      ),
    ],
    scenario: {
      title: b("The reading that looked worse than the person", "वह रीडिंग जो व्यक्ति से ज़्यादा डरावनी थी"),
      body: b(
        "A woman checks her oxygen with a wrist device after gardening. It shows 88%. She is not breathless, is speaking in full sentences and has warm pink hands. After warming her hands and resting, a finger oximeter reads 97%. Cold hands and a cheap device had distorted the first reading. The lesson is not to ignore low oxygen — it is to check the person and repeat the measurement properly before panicking.",
        "एक महिला बागवानी के बाद कलाई के उपकरण से ऑक्सीजन देखती हैं। वह 88% दिखाता है। उन्हें साँस की तकलीफ नहीं है, पूरे वाक्य बोल रही हैं और हाथ गर्म-गुलाबी हैं। हाथ गर्म करके आराम के बाद उंगली का ऑक्सीमीटर 97% दिखाता है। ठंडे हाथ और सस्ते उपकरण ने पहली रीडिंग बिगाड़ी थी। सबक यह नहीं कि कम ऑक्सीजन को नज़रअंदाज़ करें — बल्कि यह कि घबराने से पहले व्यक्ति को देखें और सही तरीके से दोबारा मापें।",
      ),
      takeaway: b(
        "Check the person, then the device. Repeat an abnormal reading correctly.",
        "पहले व्यक्ति को देखें, फिर उपकरण को। असामान्य रीडिंग सही तरीके से दोबारा लें।",
      ),
    },
    terms: [
      {
        term: b("Pulse rate", "नाड़ी की गति"),
        meaning: b("How many times the heart beats in one minute.", "एक मिनट में हृदय कितनी बार धड़कता है।"),
      },
      {
        term: b("Respiratory rate", "श्वसन गति"),
        meaning: b("How many breaths a person takes in one minute at rest.", "आराम में एक मिनट में कितनी साँसें ली जाती हैं।"),
      },
      {
        term: b("Systolic pressure", "सिस्टोलिक दबाव"),
        meaning: b(
          "The higher blood pressure number, when the heart squeezes.",
          "रक्तचाप की ऊपरी संख्या, जब हृदय सिकुड़ता है।",
        ),
      },
      {
        term: b("Diastolic pressure", "डायस्टोलिक दबाव"),
        meaning: b(
          "The lower blood pressure number, when the heart relaxes between beats.",
          "रक्तचाप की निचली संख्या, जब हृदय धड़कनों के बीच ढीला होता है।",
        ),
      },
      {
        term: b("Oxygen saturation (SpO₂)", "ऑक्सीजन संतृप्ति (SpO₂)"),
        meaning: b(
          "An estimate of how much oxygen your red blood cells are carrying.",
          "अनुमान कि आपकी लाल रक्त कोशिकाएँ कितनी ऑक्सीजन ले रही हैं।",
        ),
      },
    ],
    takeaways: [
      b(
        "The five common vital signs are temperature, pulse, breathing, blood pressure and oxygen.",
        "पाँच सामान्य वाइटल साइन हैं: तापमान, नाड़ी, साँस, रक्तचाप और ऑक्सीजन।",
      ),
      b(
        "Normal ranges vary by age, activity and situation; one reading is not a diagnosis.",
        "सामान्य सीमा उम्र, गतिविधि और परिस्थिति से बदलती है; एक रीडिंग निदान नहीं है।",
      ),
      b(
        "If the person looks very unwell, act on the person, not the number.",
        "अगर व्यक्ति बहुत बीमार दिखे, संख्या पर नहीं, व्यक्ति पर काम करें।",
      ),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("Which is NOT one of the five common vital signs?", "इनमें से कौन पाँच सामान्य वाइटल साइन में नहीं है?"),
        options: [
          b("Body temperature", "शरीर का तापमान"),
          b("Blood cholesterol", "खून का कोलेस्ट्रॉल"),
          b("Breathing rate", "साँस की गति"),
        ],
        answer: 1,
        explanation: b(
          "Cholesterol is a blood test result, not a vital sign. Clinicians check it over months, not minute to minute.",
          "कोलेस्ट्रॉल खून की जाँच का परिणाम है, वाइटल साइन नहीं। डॉक्टर इसे महीनों में देखते हैं, मिनट-दर-मिनट नहीं।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b(
          "A resting adult usually breathes about how many times a minute?",
          "आराम में वयस्क सामान्यतः एक मिनट में कितनी साँस लेता है?",
        ),
        options: [b("4–8", "4–8"), b("12–20", "12–20"), b("30–40", "30–40")],
        answer: 1,
        explanation: b(
          "Around 12–20 breaths a minute is usual for a resting adult; rates differ in children and in illness.",
          "आराम में वयस्क के लिए लगभग 12–20 साँस प्रति मिनट सामान्य है; बच्चों और बीमारी में दर अलग होती है।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "A smartwatch reading alone can safely rule out a heart attack.",
          "अकेली स्मार्टवॉच रीडिंग दिल का दौरा सुरक्षित रूप से खारिज कर सकती है।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "Consumer devices are not diagnostic. Symptoms and a clinical assessment decide.",
          "उपभोक्ता उपकरण निदान नहीं करते। लक्षण और डॉक्टर की जाँच निर्णय करते हैं।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A finger oximeter shows 89% but the person is warm, talking normally and not breathless. What should you do first?",
          "उंगली का ऑक्सीमीटर 89% दिखाता है, लेकिन व्यक्ति गर्म है, सामान्य बोल रहा है और साँस नहीं फूल रही। पहले क्या करें?",
        ),
        options: [
          b("Ignore it completely", "इसे पूरी तरह नज़रअंदाज़ करें"),
          b("Warm the hand, check technique and repeat", "हाथ गर्म करें, तकनीक जाँचें और दोबारा मापें"),
          b("Give oxygen immediately", "तुरंत ऑक्सीजन दें"),
        ],
        answer: 1,
        explanation: b(
          "Cold hands and poor technique cause false low readings. Repeat correctly, and seek help if it stays low or the person becomes unwell.",
          "ठंडे हाथ और गलत तकनीक झूठी कम रीडिंग देते हैं। सही तरीके से दोबारा मापें, और अगर कम रहे या व्यक्ति बिगड़े तो मदद लें।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Why does one high blood pressure reading not prove hypertension?",
          "एक ऊँची रक्तचाप रीडिंग उच्च रक्तचाप की पुष्टि क्यों नहीं करती?",
        ),
        modelAnswer: b(
          "Blood pressure changes with activity, stress, pain, caffeine and measurement error. Diagnosis needs repeated readings on separate occasions, and often home or ambulatory monitoring.",
          "रक्तचाप गतिविधि, तनाव, दर्द, कैफीन और माप की गलती से बदलता है। निदान के लिए अलग-अलग अवसरों पर दोबारा रीडिंग, और अक्सर घर या 24 घंटे की निगरानी चाहिए।",
        ),
        explanation: b(
          "A single reading is a snapshot, not a pattern. Clinicians repeat it and look at the whole picture.",
          "एक रीडिंग तस्वीर है, पैटर्न नहीं। डॉक्टर इसे दोहराते हैं और पूरी स्थिति देखते हैं।",
        ),
      },
    ],
    sourceIds: ["nhs-conditions", "medlineplus", "who-hypertension"],
    tags: [
      "vital signs",
      "pulse",
      "temperature",
      "oxygen",
      "spo2",
      "breathing rate",
      "blood pressure",
      "नाड़ी",
      "तापमान",
      "ऑक्सीजन",
      "साँस",
      "रक्तचाप",
      "normal range",
    ],
    readingMinutes: 8,
  },
  {
    id: "blood-pressure",
    moduleId: "m3",
    title: b("Blood pressure and high blood pressure", "रक्तचाप और उच्च रक्तचाप"),
    summary: b(
      "What the two numbers mean, why hypertension is usually silent, and when a high reading is an emergency.",
      "दो संख्याओं का अर्थ, उच्च रक्तचाप अक्सर बिना लक्षण क्यों रहता है, और कब ऊँची रीडिंग आपातकाल है।",
    ),
    objectives: [
      b(
        "Explain systolic and diastolic pressure in plain language.",
        "सिस्टोलिक और डायस्टोलिक दबाव सरल भाषा में समझाएँ।",
      ),
      b(
        "Describe why hypertension often has no symptoms.",
        "बताएँ कि उच्च रक्तचाप में अक्सर लक्षण क्यों नहीं होते।",
      ),
      b(
        "Recognise the warning signs of a hypertensive emergency.",
        "उच्च रक्तचाप आपातकाल के चेतावनी संकेत पहचानें।",
      ),
      b(
        "List evidence-based ways to lower risk.",
        "जोखिम कम करने के प्रमाण-आधारित तरीके बताएँ।",
      ),
    ],
    whyItMatters: b(
      "High blood pressure is one of the most common long-term conditions and a major driver of heart attack, stroke, kidney disease and heart failure. It is also one of the most treatable.",
      "उच्च रक्तचाप सबसे आम दीर्घकालिक बीमारियों में है और दिल का दौरा, स्ट्रोक, गुर्दा रोग और हृदय विफलता का बड़ा कारण है। यह सबसे अधिक इलाज योग्य भी है।",
    ),
    plain: [
      b(
        "Blood pressure is the force of blood pushing against the walls of your arteries. Every heartbeat sends a wave of pressure; between beats the pressure falls but does not reach zero.",
        "रक्तचाप वह बल है जिससे खून आपकी धमनियों की दीवारों पर दबाव डालता है। हर धड़कन दबाव की लहर भेजती है; धड़कनों के बीच दबाव गिरता है पर शून्य नहीं होता।",
      ),
      b(
        "The higher number (systolic) is the pressure when the heart squeezes. The lower number (diastolic) is the pressure when it relaxes. A reading is written as systolic over diastolic, for example 120/80.",
        "ऊपरी संख्या (सिस्टोलिक) तब का दबाव है जब हृदय सिकुड़ता है। निचली संख्या (डायस्टोलिक) तब का दबाव है जब वह ढीला होता है। रीडिंग को 120/80 जैसे ऊपर/नीचे लिखा जाता है।",
      ),
      b(
        "When pressure stays high for months or years, it quietly damages arteries. That is why it is often called a silent condition: most people feel nothing at all.",
        "जब दबाव महीनों या सालों तक ऊँचा रहे, तो वह चुपचाप धमनियों को नुकसान पहुँचाता है। इसीलिए इसे अक्सर 'साइलेंट' बीमारी कहते हैं: ज़्यादातर लोगों को कुछ महसूस नहीं होता।",
      ),
    ],
    definition: b(
      "Hypertension means persistently raised arterial blood pressure. International thresholds differ slightly: many guidelines diagnose from 140/90 mmHg in a clinic, while home readings and some other guidelines use lower cut-offs. The exact number matters less than repeated, correctly measured readings and your overall risk.",
      "उच्च रक्तचाप का अर्थ है धमनियों का लगातार बढ़ा हुआ दबाव। अंतरराष्ट्रीय सीमाएँ थोड़ी अलग हैं: कई दिशानिर्देश क्लिनिक में 140/90 mmHg से निदान मानते हैं, जबकि घर की रीडिंग और कुछ अन्य दिशानिर्देश कम सीमा उपयोग करते हैं। सटीक संख्या से ज़्यादा बार-बार सही मापी गई रीडिंग और आपका समग्र जोखिम मायने रखता है।",
    ),
    anatomy: b(
      "Arteries are muscular tubes that carry blood away from the heart. Their inner lining is smooth and flexible. Long-standing high pressure thickens and stiffens that lining, narrows the space for blood, and makes blockages and weak spots more likely. The heart must then pump against a heavier load.",
      "धमनियाँ मांसपेशीय नलियाँ हैं जो खून को हृदय से दूर ले जाती हैं। इनकी भीतरी परत चिकनी और लचीली होती है। लंबे समय तक ऊँचा दबाव उस परत को मोटा और कड़ा करता है, खून के लिए जगह घटाता है, और रुकावट व कमज़ोर हिस्सों की संभावना बढ़ाता है। फिर हृदय को भारी बोझ के विरुद्ध पंप करना पड़ता है।",
    ),
    causes: [
      b(
        "Most adults have primary hypertension, with no single cause. Genetics, age, high salt intake, excess weight, inactivity, alcohol, smoking and stress contribute.",
        "अधिकांश वयस्कों में प्राथमिक उच्च रक्तचाप होता है, जिसका कोई एक कारण नहीं। आनुवंशिकता, उम्र, अधिक नमक, अधिक वज़न, कम गतिविधि, शराब, धूम्रपान और तनाव योगदान देते हैं।",
      ),
      b(
        "Secondary hypertension has a specific cause, such as kidney disease, thyroid disease, sleep apnoea, some medicines, or narrowing of the artery to a kidney. It is more likely in younger people or when pressure is very hard to control.",
        "द्वितीयक उच्च रक्तचाप का एक विशेष कारण होता है, जैसे गुर्दा रोग, थायरॉइड रोग, नींद में साँस रुकना, कुछ दवाएँ, या गुर्दे की धमनी का संकरा होना। यह युवाओं में या जब दबाव कठिनाई से नियंत्रित हो, अधिक संभावित है।",
      ),
      b(
        "Pain, anxiety, caffeine, a full bladder and a poorly fitting cuff can raise a single reading without meaning you have hypertension.",
        "दर्द, चिंता, कैफीन, भरी मूत्र थैली और गलत कफ एक रीडिंग बढ़ा सकते हैं, बिना इसके कि आपको उच्च रक्तचाप हो।",
      ),
    ],
    types: [
      b(
        "Primary (essential) hypertension: no single identifiable cause; the great majority of cases.",
        "प्राथमिक (आवश्यक) उच्च रक्तचाप: कोई एक पहचानने योग्य कारण नहीं; अधिकांश मामले।",
      ),
      b(
        "Secondary hypertension: caused by another condition or medicine.",
        "द्वितीयक उच्च रक्तचाप: किसी अन्य बीमारी या दवा के कारण।",
      ),
      b(
        "Hypertensive emergency: very high pressure with damage to organs such as the brain, heart, kidneys or eyes. This needs emergency care.",
        "उच्च रक्तचाप आपातकाल: बहुत ऊँचा दबाव और मस्तिष्क, हृदय, गुर्दे या आँखों जैसे अंगों को नुकसान। इसमें आपातकालीन इलाज चाहिए।",
      ),
    ],
    symptoms: {
      common: [
        b("Usually none at all", "आमतौर पर कोई भी नहीं"),
        b("Headache (not a reliable sign)", "सिरदर्द (भरोसेमंद संकेत नहीं)"),
      ],
      lessCommon: [
        b("Dizziness or blurred vision", "चक्कर या धुंधला दिखना"),
        b("Nosebleeds", "नाक से खून आना"),
        b("Fatigue", "थकान"),
      ],
      serious: [
        b("Chest pain or pressure", "सीने में दर्द या दबाव"),
        b("Sudden weakness or trouble speaking", "अचानक कमज़ोरी या बोलने में परेशानी"),
        b("Breathlessness or swelling", "साँस फूलना या सूजन"),
      ],
      emergency: [
        b(
          "Very high pressure (for example 180/120 or above) with chest pain, breathlessness, confusion, severe headache or vision loss",
          "बहुत ऊँचा दबाव (जैसे 180/120 या अधिक) के साथ सीने में दर्द, साँस फूलना, भ्रम, तेज़ सिरदर्द या दिखना बंद होना",
        ),
        b("Sudden face droop, arm weakness or slurred speech", "चेहरा लटकना, हाथ में कमज़ोरी या बोली लड़खड़ाना"),
        b("Severe headache with vomiting and drowsiness", "उल्टी और नींद के साथ तेज़ सिरदर्द"),
      ],
    },
    diagnosis: [
      b(
        "Diagnosis is based on repeated measurements taken correctly on separate occasions, not one reading. Home monitoring or a 24-hour ambulatory monitor may be used.",
        "निदान अलग-अलग अवसरों पर सही तरीके से ली गई बार-बार की रीडिंग पर होता है, एक रीडिंग पर नहीं। घर की निगरानी या 24 घंटे का मॉनिटर उपयोग हो सकता है।",
      ),
      b(
        "A clinician looks for causes and consequences: kidney function, blood sugar, cholesterol, heart tracing, urine protein and sometimes hormone tests.",
        "डॉक्टर कारण और परिणाम खोजते हैं: गुर्दे की कार्यक्षमता, शुगर, कोलेस्ट्रॉल, हृदय की रिपोर्ट, पेशाब में प्रोटीन और कभी हार्मोन जाँच।",
      ),
      b(
        "They also assess your overall cardiovascular risk, because pressure is one factor among several.",
        "वे आपका समग्र हृदय जोखिम भी आँकते हैं, क्योंकि दबाव कई कारकों में से एक है।",
      ),
    ],
    treatment: [
      b(
        "Treatment combines lifestyle change with medicines when needed. Which medicine, and at what dose, is a decision for a qualified prescriber.",
        "इलाज में जीवनशैली में बदलाव और ज़रूरत पर दवाएँ शामिल हैं। कौन सी दवा और कितनी मात्रा, यह योग्य डॉक्टर का निर्णय है।",
      ),
      b(
        "Medicines work only while taken. Do not stop them because you feel well or because a reading improved.",
        "दवाएँ तभी काम करती हैं जब ली जाएँ। अच्छा महसूस होने या रीडिंग सुधरने पर उन्हें बंद न करें।",
      ),
      b(
        "If side effects bother you, tell the prescriber; do not simply stop or halve the dose yourself.",
        "अगर दुष्प्रभाव परेशान करें, डॉक्टर को बताएँ; खुद से दवा बंद या आधी न करें।",
      ),
    ],
    prevention: [
      b(
        "Reduce salt, especially from packaged snacks, pickles and ready-made foods.",
        "नमक कम करें, विशेषकर पैकेट के स्नैक, अचार और तैयार खाने से।",
      ),
      b(
        "Aim for regular activity, a healthy weight and enough sleep.",
        "नियमित गतिविधि, स्वस्थ वज़न और पर्याप्त नींद का लक्ष्य रखें।",
      ),
      b("Limit alcohol and do not smoke.", "शराब सीमित करें और धूम्रपान न करें।"),
      b(
        "Check blood pressure regularly after age 30, or earlier if it runs in your family.",
        "30 वर्ष के बाद नियमित रक्तचाप जाँचें, और अगर परिवार में है तो पहले से।",
      ),
    ],
    doNow: [
      b(
        "Sit quietly for five minutes, feet flat, arm supported, and measure twice a minute apart.",
        "पाँच मिनट शांति से बैठें, पैर सपाट, हाथ सहारे पर, और एक मिनट के अंतर से दो बार मापें।",
      ),
      b(
        "Record the date, time and readings so a pattern is visible.",
        "तारीख, समय और रीडिंग लिखें ताकि पैटर्न दिखे।",
      ),
      b(
        "If the reading is very high with symptoms, call emergency services; do not wait to see if it settles.",
        "अगर रीडिंग बहुत ऊँची है और लक्षण हैं, आपातकालीन सेवा को फोन करें; ठीक होने का इंतज़ार न करें।",
      ),
    ],
    avoid: [
      b(
        "Do not take an extra dose of blood pressure medicine because one reading is high.",
        "एक रीडिंग ऊँची होने पर रक्तचाप की अतिरिक्त दवा न लें।",
      ),
      b(
        "Do not use 'blood pressure' apps or gadgets that claim to measure through the camera as if they were a cuff.",
        "ऐसे ऐप या गैजेट का उपयोग न करें जो कैमरे से रक्तचाप मापने का दावा करते हैं, जैसे वे कफ हों।",
      ),
      b(
        "Do not assume you are safe because you feel fine; hypertension usually feels like nothing.",
        "यह मानकर न चलें कि अच्छा महसूस होने का मतलब सुरक्षित होना है; उच्च रक्तचाप अक्सर कुछ महसूस नहीं कराता।",
      ),
    ],
    scenario: {
      title: b("The headache that was not 'just stress'", "वह सिरदर्द जो 'बस तनाव' नहीं था"),
      body: b(
        "A 54-year-old man has a severe headache, blurred vision and vomiting. His home monitor reads 196/118. He wants to sleep it off. Very high pressure with neurological symptoms can mean organ damage and is a hypertensive emergency. His wife calls emergency services; he is assessed and treated in hospital.",
        "54 वर्षीय व्यक्ति को तेज़ सिरदर्द, धुंधला दिखना और उल्टी है। घर का मॉनिटर 196/118 दिखाता है। वे सोकर ठीक होने की सोचते हैं। बहुत ऊँचा दबाव और तंत्रिका लक्षण अंगों को नुकसान का संकेत हो सकते हैं और यह उच्च रक्तचाप आपातकाल है। पत्नी आपातकालीन सेवा को फोन करती है; अस्पताल में जाँच और इलाज होता है।",
      ),
      takeaway: b(
        "Very high pressure plus symptoms is an emergency, not a wait-and-see problem.",
        "बहुत ऊँचा दबाव और लक्षण आपातकाल है, प्रतीक्षा करने की समस्या नहीं।",
      ),
    },
    terms: [
      {
        term: b("Hypertension", "उच्च रक्तचाप"),
        meaning: b("Persistently raised arterial blood pressure.", "धमनियों का लगातार बढ़ा हुआ रक्तचाप।"),
      },
      {
        term: b("Systolic / diastolic", "सिस्टोलिक / डायस्टोलिक"),
        meaning: b("The pressure while the heart squeezes / while it relaxes.", "हृदय सिकुड़ते समय / ढीला होते समय का दबाव।"),
      },
      {
        term: b("mmHg", "mmHg"),
        meaning: b(
          "Millimetres of mercury, the unit blood pressure is written in.",
          "पारे के मिलीमीटर, रक्तचाप लिखने की इकाई।",
        ),
      },
      {
        term: b("Ambulatory monitoring", "एम्बुलेटरी निगरानी"),
        meaning: b(
          "A cuff worn for 24 hours that measures pressure at intervals during normal life.",
          "24 घंटे पहना जाने वाला कफ जो सामान्य दिनचर्या में समय-समय पर दबाव मापता है।",
        ),
      },
    ],
    takeaways: [
      b(
        "Blood pressure is written systolic over diastolic; both numbers matter.",
        "रक्तचाप सिस्टोलिक/डायस्टोलिक लिखा जाता है; दोनों संख्याएँ मायने रखती हैं।",
      ),
      b(
        "Hypertension usually has no symptoms, so measurement is the only reliable way to find it.",
        "उच्च रक्तचाप में आमतौर पर लक्षण नहीं होते, इसलिए माप ही भरोसेमंद तरीका है।",
      ),
      b(
        "Very high pressure with chest pain, breathlessness, confusion or stroke signs needs emergency care.",
        "बहुत ऊँचा दबाव सीने में दर्द, साँस फूलना, भ्रम या स्ट्रोक संकेतों के साथ आपातकालीन इलाज मांगता है।",
      ),
      b(
        "Lifestyle change helps, but prescribed medicine should not be stopped without advice.",
        "जीवनशैली बदलाव मदद करता है, पर लिखी दवा बिना सलाह बंद न करें।",
      ),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("In 130/85, what does 130 represent?", "130/85 में 130 क्या दर्शाता है?"),
        options: [
          b("Systolic pressure", "सिस्टोलिक दबाव"),
          b("Diastolic pressure", "डायस्टोलिक दबाव"),
          b("Pulse rate", "नाड़ी की गति"),
        ],
        answer: 0,
        explanation: b(
          "The top number is systolic, the pressure when the heart squeezes.",
          "ऊपरी संख्या सिस्टोलिक है, हृदय सिकुड़ते समय का दबाव।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b(
          "Which is the most reliable way to know whether you have high blood pressure?",
          "उच्च रक्तचाप है या नहीं, यह जानने का सबसे भरोसेमंद तरीका कौन है?",
        ),
        options: [
          b("How you feel each morning", "हर सुबह आप कैसा महसूस करते हैं"),
          b("Repeated correct measurements over time", "समय के साथ बार-बार सही माप"),
          b("A single reading at a pharmacy", "फार्मेसी में एक रीडिंग"),
        ],
        answer: 1,
        explanation: b(
          "Hypertension is usually silent, and one reading can be misleading. A pattern of correct readings is needed.",
          "उच्च रक्तचाप आमतौर पर बिना लक्षण होता है, और एक रीडिंग भ्रमित कर सकती है। सही रीडिंग का पैटर्न चाहिए।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "If your blood pressure improves, you can stop your medicine without asking.",
          "अगर रक्तचाप सुधर जाए, तो बिना पूछे दवा बंद कर सकते हैं।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "The medicine may be why it improved. Stopping suddenly can cause a rebound. Ask the prescriber.",
          "सुधार शायद दवा की वजह से है। अचानक बंद करने से दबाव फिर बढ़ सकता है। डॉक्टर से पूछें।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A neighbour's monitor reads 190/115 and she has chest tightness and breathlessness. What do you do?",
          "पड़ोसी का मॉनिटर 190/115 दिखाता है और उनके सीने में जकड़न व साँस फूल रही है। आप क्या करें?",
        ),
        options: [
          b("Ask her to lie down for an hour", "उन्हें एक घंटा लेटने को कहें"),
          b("Call emergency services now", "अभी आपातकालीन सेवा को फोन करें"),
          b("Give her an extra blood pressure tablet", "उन्हें रक्तचाप की अतिरिक्त गोली दें"),
        ],
        answer: 1,
        explanation: b(
          "Very high pressure with chest symptoms suggests a possible emergency. Do not give extra medicine; get help.",
          "बहुत ऊँचा दबाव और सीने के लक्षण संभावित आपातकाल है। अतिरिक्त दवा न दें; मदद बुलाएँ।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Name three lifestyle changes that can help lower blood pressure.",
          "रक्तचाप कम करने में मदद करने वाले तीन जीवनशैली बदलाव बताएँ।",
        ),
        modelAnswer: b(
          "For example: less salt, regular activity, healthy weight, less alcohol, no smoking, better sleep.",
          "उदाहरण: कम नमक, नियमित गतिविधि, स्वस्थ वज़न, कम शराब, धूम्रपान नहीं, बेहतर नींद।",
        ),
        explanation: b(
          "Several small changes together lower risk more than one big change alone.",
          "कई छोटे बदलाव मिलकर जोखिम को एक बड़े बदलाव से अधिक कम करते हैं।",
        ),
      },
    ],
    sourceIds: ["who-hypertension", "nhs-conditions", "who-cvd"],
    tags: [
      "blood pressure",
      "hypertension",
      "high bp",
      "systolic",
      "diastolic",
      "silent killer",
      "रक्तचाप",
      "उच्च रक्तचाप",
      "बीपी",
      "हाई बीपी",
      "दबाव",
    ],
    readingMinutes: 9,
  },
];
