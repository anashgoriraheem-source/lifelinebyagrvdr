import { b, type Lesson } from "../types";

/**
 * Academy 2.0 foundation lessons, part A.
 *
 * Written in Lifeline's own words from the linked public sources. No source
 * text is reproduced and nothing here is clinically reviewed. These lessons
 * introduce the ten assessment formats; each wrong option carries its own
 * explanation so a mistake teaches instead of only scoring.
 */

export const EXPANDED_A_LESSONS: Lesson[] = [
  {
    id: "cells-tissues",
    moduleId: "m1",
    title: b("Cells, tissues and organs", "कोशिकाएँ, ऊतक और अंग"),
    summary: b(
      "The body is built in layers, and every layer can fail in its own way.",
      "शरीर परतों में बना है, और हर परत अपने तरीके से बिगड़ सकती है।",
    ),
    objectives: [
      b("Order the body's building blocks from smallest to largest.", "शरीर की इकाइयों को छोटे से बड़े क्रम में रखें।"),
      b("Match each level with an everyday example.", "हर स्तर को रोज़मर्रा के उदाहरण से मिलाएँ।"),
      b("Name the four basic tissue types.", "ऊतक के चार बुनियादी प्रकार बताएँ।"),
    ],
    whyItMatters: b(
      "Knowing which layer a problem sits in explains why a skin wound, a broken bone and a failing organ need different help.",
      "यह जानना कि समस्या किस परत में है, समझाता है कि त्वचा का घाव, टूटी हड्डी और बिगड़ता अंग अलग-अलग मदद क्यों माँगते हैं।",
    ),
    plain: [
      b(
        "A cell is the smallest unit that can carry out the work of life. Your body has trillions of them, each with a job.",
        "कोशिका जीवन का सबसे छोटा काम करने वाला हिस्सा है। आपके शरीर में अरबों कोशिकाएँ हैं, हर एक का अपना काम है।",
      ),
      b(
        "Similar cells join into tissue, tissues join into an organ, organs work in a system, and the systems together make you.",
        "एक जैसी कोशिकाएँ मिलकर ऊतक, ऊतक मिलकर अंग, अंग मिलकर तंत्र, और सारे तंत्र मिलकर आप बनाते हैं।",
      ),
      b(
        "This order matters in first aid: you can see a skin injury, but an organ injury may only show as pain, weakness or confusion.",
        "यह क्रम प्राथमिक चिकित्सा में मायने रखता है: त्वचा की चोट दिखती है, लेकिन अंग की चोट सिर्फ़ दर्द, कमज़ोरी या भ्रम से दिख सकती है।",
      ),
    ],
    definition: b(
      "Histology is the study of tissues. An organ is a structure made of at least two tissue types working together, such as the stomach or the heart.",
      "हिस्टोलॉजी ऊतकों का अध्ययन है। अंग कम से कम दो प्रकार के ऊतकों से बनी वह संरचना है जो मिलकर काम करती है, जैसे पेट या हृदय।",
    ),
    anatomy: b(
      "The four basic tissues are lining (epithelial), connective, muscle and nerve tissue. Blood and bone are connective tissue; the skin surface is lining tissue.",
      "चार बुनियादी ऊतक हैं: ढकने वाला (एपिथीलियल), जोड़ने वाला, मांसपेशी और तंत्रिका ऊतक। रक्त और हड्डी जोड़ने वाले ऊतक हैं; त्वचा की सतह ढकने वाला ऊतक है।",
    ),
    causes: [
      b(
        "Injury, infection, poor blood flow, toxins and genetic changes can damage cells at any level.",
        "चोट, संक्रमण, खून का कम पहुँचना, विष और आनुवंशिक बदलाव किसी भी स्तर पर कोशिकाओं को नुकसान पहुँचा सकते हैं।",
      ),
      b(
        "Because tissue has a blood supply, a problem in one layer can spread to the next.",
        "चूँकि ऊतक में खून पहुँचता है, एक परत की समस्या अगली परत तक फैल सकती है।",
      ),
    ],
    symptoms: {
      common: [
        b("Local pain or swelling", "स्थानीय दर्द या सूजन"),
        b("Redness or warmth over an area", "किसी जगह पर लालिमा या गर्माहट"),
        b("Tiredness when a system is affected", "तंत्र प्रभावित होने पर थकान"),
      ],
      lessCommon: [
        b("A wound that does not heal", "घाव जो भरता नहीं"),
        b("Unexplained bruising", "बिना कारण अकड़न या नील"),
      ],
      serious: [
        b("Spreading redness with fever", "फैलती लालिमा के साथ बुखार"),
        b("New weakness in an arm or leg", "हाथ या पैर में नई कमज़ोरी"),
      ],
      emergency: [
        b("Confusion with a fast heartbeat", "तेज़ धड़कन के साथ भ्रम"),
        b("A wound that will not stop bleeding", "घाव जिससे खून रुकता नहीं"),
      ],
    },
    diagnosis: [
      b(
        "Clinicians combine the story, an examination and, when needed, a sample of tissue examined under a microscope (a biopsy).",
        "डॉक्टर बातचीत, जाँच और ज़रूरत पड़ने पर माइक्रोस्कोप में देखे जाने वाले ऊतक के नमूने (बायोप्सी) को मिलाकर निर्णय करते हैं।",
      ),
      b(
        "A single test rarely explains everything; the same result can mean different things in different people.",
        "एक अकेली जाँच शायद ही सब कुछ बताती है; एक ही परिणाम अलग-अलग लोगों में अलग अर्थ रख सकता है।",
      ),
    ],
    treatment: [
      b(
        "Treatment follows the damaged layer: cleaning and dressing a wound, resting a muscle, or treating an organ condition with medicine or surgery.",
        "इलाज नुकसान की परत के अनुसार होता है: घाव साफ़ करके पट्टी, मांसपेशी को आराम, या अंग की बीमारी का दवा या सर्जरी से इलाज।",
      ),
    ],
    prevention: [
      b("Protect skin and eyes at work and during travel.", "काम और सफ़र में त्वचा और आँखों की सुरक्षा करें।"),
      b("Treat infections early rather than waiting for them to spread.", "संक्रमण को फैलने का इंतज़ार करने के बजाय शुरू में ही इलाज कराएँ।"),
    ],
    doNow: [
      b("Clean a small wound with clean water and cover it.", "छोटे घाव को साफ़ पानी से धोकर ढक दें।"),
      b("Rest an injured limb and avoid moving a suspected broken bone.", "चोट लगे अंग को आराम दें और टूटी हड्डी के संदेह में हिलाएँ नहीं।"),
    ],
    avoid: [
      b("Do not put mud, ash or toothpaste on a wound.", "घाव पर मिट्टी, राख या टूथपेस्ट न लगाएँ।"),
      b("Do not ignore spreading redness with fever.", "फैलती लालिमा और बुखार को नज़रअंदाज़ न करें।"),
    ],
    scenario: {
      title: b("A small cut that spreads", "छोटा कट जो फैलता है"),
      body: b(
        "Two days after a garden cut, the skin around it is red, warm and spreading, and the person has a fever. This is no longer a surface problem.",
        "बगीचे में लगे कट के दो दिन बाद उसके आसपास की त्वचा लाल, गर्म और फैलती है, और व्यक्ति को बुखार है। यह अब सतह की समस्या नहीं है।",
      ),
      takeaway: b(
        "A spreading skin infection needs medical assessment the same day; do not wait for it to settle.",
        "फैलता त्वचा संक्रमण उसी दिन डॉक्टर से जाँच चाहता है; ठीक होने का इंतज़ार न करें।",
      ),
    },
    terms: [
      { term: b("Cell", "कोशिका"), meaning: b("The smallest living unit of the body.", "शरीर की सबसे छोटी जीवित इकाई।") },
      { term: b("Tissue", "ऊतक"), meaning: b("A group of similar cells doing one job.", "एक जैसी कोशिकाओं का समूह जो एक काम करता है।") },
      { term: b("Organ", "अंग"), meaning: b("Two or more tissues working as one structure.", "दो या अधिक ऊतक जो एक संरचना की तरह काम करते हैं।") },
      { term: b("System", "तंत्र"), meaning: b("Organs that work together for a shared function.", "मिलकर एक काम करने वाले अंग।") },
    ],
    takeaways: [
      b("Cell → tissue → organ → system → you.", "कोशिका → ऊतक → अंग → तंत्र → आप।"),
      b("The level of damage decides the kind of help needed.", "नुकसान का स्तर तय करता है कि कैसी मदद चाहिए।"),
      b("A spreading infection in one layer can reach the next, so fever with spreading redness needs same-day care.", "एक परत का फैलता संक्रमण अगली परत तक पहुँच सकता है, इसलिए फैलती लालिमा के साथ बुखार में उसी दिन जाँच कराएँ।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "image",
        imageId: "cell",
        prompt: b("What does this illustration show?", "यह चित्र क्या दिखाता है?"),
        options: [b("A cell", "एक कोशिका"), b("A tissue", "एक ऊतक"), b("An organ", "एक अंग"), b("A system", "एक तंत्र")],
        answer: 0,
        explanation: b(
          "The outer membrane and the nucleus inside mark the smallest living unit: a cell.",
          "बाहरी झिल्ली और अंदर का केंद्रक सबसे छोटी जीवित इकाई बताते हैं: कोशिका।",
        ),
        whyWrong: [
          b("Correct.", "सही।"),
          b("A tissue is a group of similar cells, not one cell.", "ऊतक एक जैसी कोशिकाओं का समूह है, एक कोशिका नहीं।"),
          b("An organ is made of several tissues working together.", "अंग कई ऊतकों से मिलकर बनता है।"),
          b("A system is a set of organs with one shared function.", "तंत्र एक ही काम करने वाले अंगों का समूह है।"),
        ],
        difficulty: 1,
      },
      {
        id: "q2",
        kind: "sequence",
        prompt: b("Put the levels of organisation in order, smallest first.", "व्यवस्था के स्तरों को छोटे से बड़े क्रम में रखें।"),
        items: [b("Cell", "कोशिका"), b("Tissue", "ऊतक"), b("Organ", "अंग"), b("System", "तंत्र")],
        explanation: b(
          "Cells form tissues, tissues form organs, and organs form systems that keep the whole body working.",
          "कोशिकाएँ ऊतक बनाती हैं, ऊतक अंग बनाते हैं, और अंग तंत्र बनाते हैं जो पूरे शरीर को चलाते हैं।",
        ),
        difficulty: 1,
      },
      {
        id: "q3",
        kind: "match",
        prompt: b("Match each level to its example.", "हर स्तर को उसके उदाहरण से मिलाएँ।"),
        pairs: [
          { left: b("Cell", "कोशिका"), right: b("A red blood cell", "लाल रक्त कोशिका") },
          { left: b("Tissue", "ऊतक"), right: b("Muscle fibres together", "मांसपेशी के रेशे मिलकर") },
          { left: b("Organ", "अंग"), right: b("The heart", "हृदय") },
          { left: b("System", "तंत्र"), right: b("Heart and blood vessels", "हृदय और रक्तवाहिकाएँ") },
        ],
        explanation: b(
          "Each example sits one level higher than the one before it, so the order is cell, tissue, organ, system.",
          "हर उदाहरण पिछले से एक स्तर ऊपर है, इसलिए क्रम है कोशिका, ऊतक, अंग, तंत्र।",
        ),
        difficulty: 2,
      },
      {
        id: "q4",
        kind: "multiple-answer",
        prompt: b("Which of these are connective tissue? Select all that apply.", "इनमें से कौन जोड़ने वाला ऊतक है? सभी चुनें।"),
        options: [b("Bone", "हड्डी"), b("Fat", "वसा"), b("Blood", "रक्त"), b("Nerve tissue", "तंत्रिका ऊतक")],
        answers: [0, 1, 2],
        explanation: b(
          "Bone, fat and blood all connect and support the body's structures. Nerve tissue carries signals instead.",
          "हड्डी, वसा और रक्त शरीर की संरचनाओं को जोड़ते और सहारा देते हैं। तंत्रिका ऊतक इसके बजाय संकेत ले जाता है।",
        ),
        difficulty: 2,
      },
    ],
    sourceIds: ["medlineplus", "nhs-conditions"],
    tags: ["cell", "tissue", "organ", "homeostasis", "cell kya hai", "ऊतक"],
    readingMinutes: 6,
  },

  {
    id: "heart-circulation",
    moduleId: "m2",
    title: b("How the heart moves blood", "हृदय खून कैसे भेजता है"),
    summary: b(
      "A four-chamber pump sends blood to the lungs for oxygen, then to the body to deliver it.",
      "चार कक्षों वाला पंप खून को ऑक्सीजन के लिए फेफड़ों और फिर शरीर तक पहुँचाने भेजता है।",
    ),
    objectives: [
      b("Trace blood through the heart in order.", "हृदय में खून का क्रम बताएँ।"),
      b("Explain why the heart has two separate circulations.", "हृदय में दो अलग संचार क्यों हैं, समझाएँ।"),
      b("Name the signs of reduced blood flow.", "खून का कम पहुँचना कैसे दिखता है, बताएँ।"),
    ],
    whyItMatters: b(
      "Heart attack, stroke, shock and fainting all come down to blood flow. This lesson makes those warning signs readable.",
      "दिल का दौरा, स्ट्रोक, शॉक और बेहोशी सब खून के बहाव से जुड़े हैं। यह पाठ उन चेतावनी संकेतों को समझने लायक बनाता है।",
    ),
    plain: [
      b(
        "The heart is a pump with four rooms. The right side collects used blood and sends it to the lungs; the left side receives fresh blood and sends it to the body.",
        "हृदय चार कमरों वाला पंप है। दायाँ हिस्सा इस्तेमाल हुआ खून इकट्ठा करके फेफड़ों भेजता है; बायाँ हिस्सा ताज़ा खून लेकर शरीर भेजता है।",
      ),
      b(
        "Valves keep blood moving one way. When a valve or a vessel narrows, the pump has to work harder.",
        "वाल्व खून को एक ही दिशा में रखते हैं। जब वाल्व या नली संकरी होती है, पंप को ज़्यादा मेहनत करनी पड़ती है।",
      ),
      b(
        "Blood carries oxygen, food and heat, and takes waste away. Reduced flow starves tissue within minutes.",
        "खून ऑक्सीजन, भोजन और गर्मी पहुँचाता है और कचरा ले जाता है। बहाव कम होने पर ऊतक मिनटों में भूखा रह जाता है।",
      ),
    ],
    definition: b(
      "The circulatory system has two loops: pulmonary (heart to lungs and back) and systemic (heart to body and back).",
      "संचार तंत्र में दो चक्र हैं: फुफ्फुसीय (हृदय से फेफड़ों तक और वापस) और दैहिक (हृदय से शरीर तक और वापस)।",
    ),
    anatomy: b(
      "Deoxygenated blood enters the right atrium, goes to the right ventricle, and is pumped through the pulmonary artery to the lungs. Oxygenated blood returns to the left atrium, enters the left ventricle, and leaves through the aorta.",
      "ऑक्सीजन-रहित खून दाएँ अलिंद में आता है, दाएँ निलय में जाता है, और फुफ्फुसीय धमनी से फेफड़ों में पहुँचता है। ऑक्सीजन वाला खून बाएँ अलिंद, फिर बाएँ निलय में आकर महाधमनी से बाहर जाता है।",
    ),
    causes: [
      b(
        "Blocked arteries (atherosclerosis), high blood pressure, abnormal rhythms, valve disease and anaemia all interfere with flow.",
        "अवरुद्ध धमनियाँ (एथेरोस्क्लेरोसिस), उच्च रक्तचाप, अनियमित धड़कन, वाल्व रोग और खून की कमी सब बहाव में रुकावट डालते हैं।",
      ),
      b(
        "Smoking, untreated diabetes and kidney disease speed up vessel damage.",
        "धूम्रपान, बिना इलाज मधुमेह और गुर्दा रोग नसों का नुकसान तेज़ करते हैं।",
      ),
    ],
    symptoms: {
      common: [
        b("Breathlessness on effort", "मेहनत पर साँस फूलना"),
        b("Tiredness or poor stamina", "थकान या कम सहनशक्ति"),
        b("Swelling of the ankles", "टखनों में सूजन"),
      ],
      lessCommon: [
        b("Cold hands and feet", "ठंडे हाथ-पैर"),
        b("Palpitations", "धड़कन का तेज़ महसूस होना"),
      ],
      serious: [
        b("Chest tightness at rest", "आराम में भी सीने में जकड़न"),
        b("Fainting on standing", "खड़े होने पर बेहोशी"),
      ],
      emergency: [
        b("Crushing chest pain spreading to the arm or jaw", "बाँह या जबड़े तक फैलता सीने में भारी दर्द"),
        b("Severe breathlessness with cold, clammy skin", "ठंडी, चिपचिपी त्वचा के साथ गंभीर साँस फूलना"),
      ],
    },
    diagnosis: [
      b(
        "Pulse, blood pressure, an electrocardiogram (ECG), blood tests and ultrasound are used to see how the heart is working.",
        "नाड़ी, रक्तचाप, ईसीजी, खून की जाँच और अल्ट्रासाउंड से देखा जाता है कि हृदय कैसे काम कर रहा है।",
      ),
      b(
        "One normal test does not rule out a heart problem; clinicians repeat tests when symptoms continue.",
        "एक सामान्य जाँच से हृदय की समस्या खत्म नहीं होती; लक्षण बने रहने पर डॉक्टर जाँच दोहराते हैं।",
      ),
    ],
    treatment: [
      b(
        "Treatment depends on the cause: blood pressure medicine, rhythm control, stents or surgery, and cardiac rehabilitation.",
        "इलाज कारण पर निर्भर है: रक्तचाप की दवा, धड़कन नियंत्रण, स्टेंट या सर्जरी, और हृदय पुनर्वास।",
      ),
      b(
        "Never start, stop or change a heart medicine without the prescriber's advice.",
        "डॉक्टर की सलाह के बिना हृदय की दवा शुरू, बंद या बदलें नहीं।",
      ),
    ],
    prevention: [
      b("Keep blood pressure and blood sugar in the range your clinician sets.", "रक्तचाप और शुगर उस सीमा में रखें जो डॉक्टर तय करें।"),
      b("Avoid tobacco and limit very salty, fried food.", "तंबाकू से बचें और बहुत नमकीन, तला भोजन कम करें।"),
      b("Walk or move most days and sleep enough.", "ज़्यादातर दिन चलें-फिरें और पर्याप्त नींद लें।"),
    ],
    doNow: [
      b("For chest pain at rest or with sweating, call emergency help now.", "आराम में सीने में दर्द या पसीने के साथ तुरंत आपातकालीन मदद बुलाएँ।"),
      b("Sit the person down and keep them calm until help arrives.", "व्यक्ति को बैठाएँ और मदद आने तक शांत रखें।"),
    ],
    avoid: [
      b("Do not ask someone with chest pain to walk it off.", "सीने में दर्द वाले को चलकर ठीक होने की सलाह न दें।"),
      b("Do not give aspirin unless a clinician or emergency dispatcher advises it.", "डॉक्टर या आपातकालीन सहायता के कहे बिना एस्पिरिन न दें।"),
    ],
    scenario: {
      title: b("Breathless on the stairs", "सीढ़ियों पर साँस फूलना"),
      body: b(
        "A 58-year-old who usually climbs two floors stops after half a flight with tightness in the chest and sweating. Rest helps a little, but the tightness returns.",
        "58 वर्षीय व्यक्ति जो आमतौर पर दो मंज़िल चढ़ते हैं, आधी मंज़िल पर सीने में जकड़न और पसीने के साथ रुक जाते हैं। आराम से थोड़ा फ़ायदा होता है, पर जकड़न लौट आती है।",
      ),
      takeaway: b(
        "Chest tightness that comes with effort and returns is a warning sign, not ordinary tiredness.",
        "मेहनत पर आने वाली और लौटने वाली सीने की जकड़न चेतावनी संकेत है, साधारण थकान नहीं।",
      ),
    },
    terms: [
      { term: b("Artery", "धमनी"), meaning: b("A vessel carrying blood away from the heart.", "हृदय से खून दूर ले जाने वाली नली।") },
      { term: b("Vein", "शिरा"), meaning: b("A vessel carrying blood back to the heart.", "खून को हृदय तक वापस लाने वाली नली।") },
      { term: b("Atrium", "अलिंद"), meaning: b("An upper collecting chamber of the heart.", "हृदय का ऊपरी इकट्ठा करने वाला कक्ष।") },
      { term: b("Ventricle", "निलय"), meaning: b("A lower pumping chamber of the heart.", "हृदय का निचला पंप करने वाला कक्ष।") },
    ],
    takeaways: [
      b("Right side to the lungs, left side to the body.", "दायाँ हिस्सा फेफड़ों को, बायाँ शरीर को।"),
      b("Chest tightness, breathlessness and fainting are warning signs.", "सीने में जकड़न, साँस फूलना और बेहोशी चेतावनी संकेत हैं।"),
      b("Arteries carry blood away from the heart; veins bring it back.", "धमनियाँ खून हृदय से दूर ले जाती हैं; शिराएँ वापस लाती हैं।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "sequence",
        prompt: b("Put the blood's journey in the right order.", "खून की यात्रा को सही क्रम में रखें।"),
        items: [
          b("Right atrium", "दायाँ अलिंद"),
          b("Right ventricle", "दायाँ निलय"),
          b("Lungs", "फेफड़े"),
          b("Left atrium", "बायाँ अलिंद"),
          b("Left ventricle", "बायाँ निलय"),
          b("Body", "शरीर"),
        ],
        explanation: b(
          "Used blood is collected on the right, refreshed in the lungs, and pumped to the body from the left.",
          "इस्तेमाल हुआ खून दाईं ओर इकट्ठा होता है, फेफड़ों में ताज़ा होता है, और बाईं ओर से शरीर में पंप होता है।",
        ),
        difficulty: 2,
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which vessel carries oxygen-rich blood away from the heart to the body?", "कौन सी नली ऑक्सीजन-युक्त खून को हृदय से शरीर ले जाती है?"),
        options: [b("The aorta", "महाधमनी"), b("The pulmonary artery", "फुफ्फुसीय धमनी"), b("A vein from the leg", "पैर की शिरा"), b("The windpipe", "श्वास नली")],
        answer: 0,
        explanation: b(
          "The aorta is the main artery leaving the left ventricle with oxygen-rich blood.",
          "महाधमनी बाएँ निलय से ऑक्सीजन-युक्त खून लेकर निकलने वाली मुख्य धमनी है।",
        ),
        whyWrong: [
          b("Correct.", "सही।"),
          b("The pulmonary artery carries oxygen-poor blood to the lungs.", "फुफ्फुसीय धमनी ऑक्सीजन-रहित खून फेफड़ों ले जाती है।"),
          b("Veins return blood towards the heart, not away from it.", "शिराएँ खून को हृदय की ओर लाती हैं, दूर नहीं ले जातीं।"),
          b("The windpipe carries air, not blood.", "श्वास नली हवा ले जाती है, खून नहीं।"),
        ],
        difficulty: 2,
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("The left ventricle pumps blood to the lungs.", "बायाँ निलय खून को फेफड़ों में पंप करता है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "The right ventricle pumps to the lungs. The left ventricle pumps to the whole body and is therefore more muscular.",
          "दायाँ निलय फेफड़ों में पंप करता है। बायाँ निलय पूरे शरीर में पंप करता है और इसीलिए ज़्यादा मांसपेशीदार है।",
        ),
        difficulty: 1,
      },
      {
        id: "q4",
        kind: "match",
        prompt: b("Match each vessel to its direction of flow.", "हर नली को उसकी दिशा से मिलाएँ।"),
        pairs: [
          { left: b("Artery", "धमनी"), right: b("Away from the heart", "हृदय से दूर") },
          { left: b("Vein", "शिरा"), right: b("Back to the heart", "हृदय की ओर वापस") },
          { left: b("Capillary", "केशिका"), right: b("Exchange with tissues", "ऊतकों से लेन-देन") },
        ],
        explanation: b(
          "Arteries flow away, veins return, and capillaries are the fine network where oxygen and waste are exchanged.",
          "धमनियाँ दूर ले जाती हैं, शिराएँ वापस लाती हैं, और केशिकाएँ वह महीन जाल हैं जहाँ ऑक्सीजन और अपशिष्ट का लेन-देन होता है।",
        ),
        difficulty: 2,
      },
    ],
    sourceIds: ["who-cvd", "nhs-heart-attack", "medlineplus"],
    tags: ["heart", "circulation", "blood flow", "dil", "hriday", "हृदय", "रक्त"],
    readingMinutes: 7,
  },
];
