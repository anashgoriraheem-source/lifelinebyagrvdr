import { b, type Lesson } from "../types";

/** Level 6: medicines and misinformation. */
export const MEDICINES_MYTHS_LESSONS: Lesson[] = [
  {
    id: "medication-safety",
    moduleId: "m25",
    title: b("Medicines: using them safely", "दवाएँ: सुरक्षित उपयोग"),
    summary: b(
      "Right medicine, right dose, right time — and the interactions and mistakes that cause harm.",
      "सही दवा, सही मात्रा, सही समय — और वे परस्पर असर व गलतियाँ जो नुकसान करती हैं।",
    ),
    objectives: [
      b("Read a prescription and a medicine label correctly.", "पर्चा और दवा का लेबल सही पढ़ें।"),
      b("Recognise common causes of medication harm.", "दवा से नुकसान के आम कारण पहचानें।"),
      b("Store, take and dispose of medicines safely.", "दवाएँ सुरक्षित रखें, लें और नष्ट करें।"),
    ],
    whyItMatters: b(
      "The same medicine can help or harm depending on dose, interaction and the person. Most medication injuries are preventable with a simple written list and a few questions.",
      "एक ही दवा मात्रा, परस्पर असर और व्यक्ति के अनुसार मदद या नुकसान कर सकती है। अधिकांश दवा-चोटें सरल लिखित सूची और कुछ सवालों से रोकी जा सकती हैं।",
    ),
    plain: [
      b(
        "A medicine is a chemical with an intended effect and other effects. Dose is the amount taken; it is chosen for your weight, age, kidneys and liver.",
        "दवा एक रसायन है जिसका एक इच्छित असर और अन्य असर होते हैं। मात्रा ली गई राशि है; यह आपके वज़न, उम्र, गुर्दे और लिवर के अनुसार चुनी जाती है।",
      ),
      b(
        "Two medicines can interact even when both are prescribed correctly. Tell every prescriber and pharmacist everything you take, including ayurvedic, homeopathic and over-the-counter products.",
        "दो दवाएँ सही तरीके से लिखी होने पर भी परस्पर असर कर सकती हैं। हर डॉक्टर और फार्मासिस्ट को बताएँ कि आप क्या लेते हैं, आयुर्वेदिक, होम्योपैथिक और बिना पर्चे की चीज़ें भी।",
      ),
      b(
        "Antibiotics are for bacterial infections. Using them for a cold or stopping early helps resistant bacteria survive.",
        "एंटीबायोटिक जीवाणु संक्रमण के लिए हैं। सर्दी में लेना या बीच में छोड़ना प्रतिरोधी जीवाणुओं को बचने देता है।",
      ),
    ],
    definition: b(
      "Medication safety means taking the right medicine, in the right dose, by the right route, at the right time, for the right reason. An adverse drug reaction is an unwanted effect; an interaction is one medicine changing another's effect. Antibiotic resistance is when bacteria survive and multiply despite the drug.",
      "दवा सुरक्षा का अर्थ है सही दवा, सही मात्रा, सही रास्ते, सही समय और सही कारण से लेना। प्रतिकूल दवा प्रतिक्रिया अनचाहा असर है; परस्पर असर में एक दवा दूसरी का असर बदलती है। एंटीबायोटिक प्रतिरोध तब जब जीवाणु दवा के बावजूद बचे रहें और बढ़ें।",
    ),
    anatomy: b(
      "The liver processes most medicines and the kidneys remove them. If either is impaired, a normal dose can build up. The stomach and gut decide how fast a tablet is absorbed. Some medicines need food, others an empty stomach, and some are destroyed by certain foods.",
      "लिवर अधिकांश दवाएँ संसाधित और गुर्दे उन्हें निकालते हैं। किसी में कमी हो तो सामान्य मात्रा भी जमा हो सकती है। पेट और आंत तय करते हैं गोली कितनी जल्दी सोखी जाए। कुछ दवाएँ भोजन के साथ, कुछ खाली पेट, और कुछ कुछ खाने से बेअसर हो जाती हैं।",
    ),
    causes: [
      b(
        "Common errors: double doses, missed doses, the same drug under two brand names, sharing medicines, and using old prescriptions.",
        "आम गलतियाँ: दोहरी मात्रा, छूटी मात्रा, दो ब्रांड नाम में एक ही दवा, दवा साझा करना, और पुराने पर्चे का उपयोग।",
      ),
      b("Risk rises with many medicines, older age, kidney or liver disease, pregnancy and alcohol.", "कई दवाएँ, वृद्धावस्था, गुर्दा या लिवर रोग, गर्भावस्था और शराब से खतरा बढ़ता है।"),
      b("Self-medicating with antibiotics, steroids or painkillers is a major avoidable cause of harm.", "एंटीबायोटिक, स्टेरॉयड या दर्द निवारक खुद लेना नुकसान का बड़ा टाला जा सकने वाला कारण है।"),
    ],
    symptoms: {
      common: [
        b("Nausea, stomach upset or loose stools after a new medicine", "नई दवा के बाद मतली, पेट खराब या पतला मल"),
        b("Rash or itching", "दाना या खुजली"),
        b("Feeling unusually sleepy or dizzy", "असामान्य नींद या चक्कर"),
      ],
      lessCommon: [
        b("Swelling of lips or face", "होंठ या चेहरे की सूजन"),
        b("Unusual bruising or bleeding", "असामान्य नील या रक्तस्राव"),
        b("Confusion in an older adult after a new medicine", "वृद्ध में नई दवा के बाद भ्रम"),
      ],
      serious: [
        b("Difficulty breathing or a spreading rash", "साँस में कठिनाई या फैलता दाना"),
        b("Very fast or irregular heartbeat", "बहुत तेज़ या अनियमित धड़कन"),
        b("Severe vomiting or inability to keep fluids down", "गंभीर उल्टी या तरल न रुक पाना"),
      ],
      emergency: [
        b("Swelling of the tongue or throat with breathing difficulty", "जीभ या गले की सूजन के साथ साँस में कठिनाई"),
        b("Collapse or seizure after a dose", "मात्रा के बाद बेहोशी या दौरा"),
        b("Suspected overdose", "संभावित ओवरडोज़"),
      ],
    },
    diagnosis: [
      b(
        "A clinician reviews the full list, timing of symptoms, kidney and liver tests, and sometimes drug levels. Bring the actual packets, not just names.",
        "डॉक्टर पूरी सूची, लक्षणों का समय, गुर्दा-लिवर जाँच और कभी दवा का स्तर देखते हैं। नाम नहीं, असली पैकेट लाएँ।",
      ),
      b("An allergy noted in one record is not always a true allergy; ask for it to be verified.", "एक रिकॉर्ड में लिखी एलर्जी हमेशा सच्ची एलर्जी नहीं; उसे सत्यापित करने को कहें।"),
    ],
    treatment: [
      b(
        "Treatment of a reaction is to stop the culprit only under medical advice, treat the symptoms, and record the reaction clearly.",
        "प्रतिक्रिया का इलाज चिकित्सकीय सलाह से दोषी दवा रोकना, लक्षणों का इलाज और प्रतिक्रिया स्पष्ट लिखना है।",
      ),
      b("Never 'make up' a missed dose by doubling the next one unless a clinician says so.", "छूटी मात्रा अगली दुगनी करके 'पूरी' न करें जब तक डॉक्टर न कहे।"),
      b("For serious reactions, emergency treatment may include oxygen, fluids and adrenaline for anaphylaxis.", "गंभीर प्रतिक्रिया में आपातकालीन इलाज में ऑक्सीजन, तरल और एनाफिलैक्सिस के लिए एड्रेनालिन शामिल हो सकता है।"),
    ],
    prevention: [
      b("Keep one written list of all medicines, doses and times, and update it.", "सभी दवाओं, मात्राओं और समय की एक लिखित सूची रखें और अपडेट करें।"),
      b("Use the same pharmacy where possible so interactions can be checked.", "संभव हो एक ही फार्मेसी उपयोग करें ताकि परस्पर असर जाँचा जा सके।"),
      b("Finish prescribed antibiotics exactly as directed, and never share them.", "लिखी एंटीबायोटिक ठीक निर्देश अनुसार पूरी करें, और कभी साझा न करें।"),
      b("Store medicines dry and out of reach; check expiry dates and dispose of them safely.", "दवाएँ सूखी और पहुँच से बाहर रखें; समाप्ति तिथि देखें और सुरक्षित नष्ट करें।"),
    ],
    doNow: [
      b("Read the label aloud: name, strength, dose, route and timing.", "लेबल पढ़ें: नाम, शक्ति, मात्रा, रास्ता और समय।"),
      b("Ask the pharmacist to check for interactions with everything you take.", "फार्मासिस्ट से आपकी सभी दवाओं के साथ परस्पर असर जाँचने को कहें।"),
      b("If a new symptom appears after a new medicine, contact the prescriber.", "नई दवा के बाद नया लक्षण आए तो लिखने वाले से संपर्क करें।"),
    ],
    avoid: [
      b("Do not take someone else's medicine or share yours.", "किसी और की दवा न लें या अपनी साझा न करें।"),
      b("Do not use antibiotics for viral illnesses such as a common cold.", "सामान्य सर्दी जैसी वायरल बीमारी में एंटीबायोटिक न लें।"),
      b("Do not crush, split or chew a tablet unless the label or pharmacist says it is safe.", "जब तक लेबल या फार्मासिस्ट सुरक्षित न कहे, गोली को तोड़ें, काटें या चबाएँ नहीं।"),
    ],
    scenario: {
      title: b("The two white tablets", "दो सफेद गोलियाँ"),
      body: b(
        "An older man takes a blood thinner and adds a painkiller for knee pain without telling anyone. Two days later he notices unusual bruising and dark stools. At hospital the team finds the combination increased bleeding risk. A single medication list would have caught it.",
        "वृद्ध व्यक्ति खून पतला करने वाली दवा लेता है और बिना बताए घुटने के दर्द के लिए दर्द निवारक जोड़ देता है। दो दिन बाद असामान्य नील और काले मल दिखते हैं। अस्पताल में टीम पाती है कि मेल से रक्तस्राव का खतरा बढ़ा। एक दवा सूची इसे पकड़ लेती।",
      ),
      takeaway: b("Tell every clinician everything you take, including painkillers.", "हर डॉक्टर को बताएँ कि आप क्या लेते हैं, दर्द निवारक भी।"),
    },
    terms: [
      {
        term: b("Dose", "मात्रा"),
        meaning: b("The amount of medicine taken at one time.", "एक बार में ली गई दवा की राशि।"),
      },
      {
        term: b("Interaction", "परस्पर असर"),
        meaning: b("When one medicine or food changes another's effect.", "जब एक दवा या भोजन दूसरी का असर बदले।"),
      },
      {
        term: b("Adverse reaction", "प्रतिकूल प्रतिक्रिया"),
        meaning: b("An unwanted harmful effect of a medicine.", "दवा का अनचाहा हानिकारक असर।"),
      },
      {
        term: b("Antibiotic resistance", "एंटीबायोटिक प्रतिरोध"),
        meaning: b("Bacteria surviving a drug that used to kill them.", "जीवाणुओं का ऐसी दवा से बचना जो पहले उन्हें मारती थी।"),
      },
    ],
    takeaways: [
      b("Keep one written list of every medicine, dose and time.", "हर दवा, मात्रा और समय की एक लिखित सूची रखें।"),
      b("Interactions are common; tell every prescriber and pharmacist everything.", "परस्पर असर आम हैं; हर डॉक्टर और फार्मासिस्ट को सब बताएँ।"),
      b("Antibiotics are for bacterial infection and must be finished as directed.", "एंटीबायोटिक जीवाणु संक्रमण के लिए और निर्देश अनुसार पूरी करें।"),
      b("Never share medicines or double a missed dose.", "दवाएँ साझा न करें और छूटी मात्रा दुगनी न करें।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What should you do if you missed a dose?", "मात्रा छूट जाए तो क्या करें?"),
        options: [
          b("Check the label or ask a pharmacist; do not automatically double the next dose", "लेबल देखें या फार्मासिस्ट से पूछें; अगली मात्रा अपने आप दुगनी न करें"),
          b("Double the next dose", "अगली मात्रा दुगनी करें"),
          b("Stop the medicine", "दवा बंद करें"),
        ],
        answer: 0,
        explanation: b("Doubling can cause toxicity. The correct action depends on the medicine.", "दुगनी करना ज़हर बन सकता है। सही कदम दवा पर निर्भर है।"),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("When are antibiotics appropriate?", "एंटीबायोटिक कब उपयुक्त हैं?"),
        options: [
          b("For a bacterial infection, as prescribed", "जीवाणु संक्रमण में, लिखे अनुसार"),
          b("For every fever", "हर बुखार में"),
          b("For the common cold", "सामान्य सर्दी में"),
        ],
        answer: 0,
        explanation: b("They do not treat viruses and misuse fuels resistance.", "वे वायरस का इलाज नहीं करते और दुरुपयोग प्रतिरोध बढ़ाता है।"),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("It is safe to take a medicine prescribed for a relative.", "रिश्तेदार के लिए लिखी दवा लेना सुरक्षित है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("Doses and risks are individual; sharing can cause harm.", "मात्रा और जोखिम व्यक्तिगत हैं; साझा करना नुकसान कर सकता है।"),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A new medicine is followed by facial swelling and difficulty breathing. What do you do?",
          "नई दवा के बाद चेहरे की सूजन और साँस लेने में कठिनाई होती है। क्या करें?",
        ),
        options: [
          b("Take another dose and lie down", "दूसरी मात्रा लें और लेटें"),
          b("Call emergency services immediately", "तुरंत आपातकालीन सेवा बुलाएँ"),
          b("Wait to see if it settles", "देखें कि ठीक होता है या नहीं"),
        ],
        answer: 1,
        explanation: b("Facial swelling with breathing difficulty suggests anaphylaxis, a life-threatening emergency.", "चेहरे की सूजन और साँस की कठिनाई एनाफिलैक्सिस का संकेत है, जानलेवा आपातकाल।"),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("Name two ways to prevent medication errors at home.", "घर पर दवा की गलतियाँ रोकने के दो तरीके बताएँ।"),
        modelAnswer: b(
          "For example: keep one written medicine list, use a pill organiser, check labels each time, and keep medicines out of children's reach.",
          "उदाहरण: एक लिखित दवा सूची, गोली का डिब्बा, हर बार लेबल जाँचना, और दवाएँ बच्चों की पहुँच से बाहर रखना।",
        ),
        explanation: b("Most errors come from routine, not carelessness; systems help.", "अधिकांश गलतियाँ दिनचर्या से आती हैं, लापरवाही से नहीं; व्यवस्था मदद करती है।"),
      },
    ],
    sourceIds: ["nhs-antibiotics", "medlineplus", "who-mental-health"],
    tags: ["medicine", "dose", "antibiotic", "interaction", "side effect", "दवा", "मात्रा", "एंटीबायोटिक", "दुष्प्रभाव", "tablet"],
    readingMinutes: 8,
  },
  {
    id: "health-myths",
    moduleId: "m26",
    title: b("Health myths and misleading claims", "स्वास्थ्य भ्रांतियाँ और भ्रामक दावे"),
    summary: b(
      "Common remedies that harm, claims that sound scientific, and how to judge a health source before trusting it.",
      "नुकसान करने वाले आम नुस्खे, वैज्ञानिक लगने वाले दावे, और भरोसा करने से पहले स्रोत को कैसे परखें।",
    ),
    objectives: [
      b("Recognise common unsafe health beliefs.", "आम असुरक्षित स्वास्थ्य धारणाएँ पहचानें।"),
      b("Apply a simple checklist to a health claim.", "स्वास्थ्य दावे पर सरल जाँच सूची लगाएँ।"),
      b("Explain why 'natural' does not mean safe.", "'प्राकृतिक' का अर्थ सुरक्षित नहीं, समझाएँ।"),
    ],
    whyItMatters: b(
      "Misinformation delays real treatment and can cause direct harm. A few simple questions separate useful advice from advertising dressed as science.",
      "गलत जानकारी असली इलाज में देरी और सीधा नुकसान करती है। कुछ सरल सवाल विज्ञान के वेश में विज्ञापन से उपयोगी सलाह अलग करते हैं।",
    ),
    plain: [
      b(
        "A health claim is testable. Ask: what exactly is claimed, what evidence is shown, who paid for it, and does it promise a miracle?",
        "स्वास्थ्य दावा जाँचने योग्य होता है। पूछें: दावा ठीक क्या है, कौन सा प्रमाण दिखाया, किसने पैसा दिया, और क्या चमत्कार का वादा है?",
      ),
      b(
        "Personal stories are not evidence. One person improving after a remedy does not prove the remedy worked; many recover anyway, and some improve because of belief.",
        "व्यक्तिगत कहानियाँ प्रमाण नहीं। एक व्यक्ति के नुस्खे के बाद सुधरने से यह साबित नहीं होता कि नुस्खे ने काम किया; कई अपने आप सुधरते और कुछ विश्वास से।",
      ),
      b(
        "Emergency warning signs never wait for a home remedy. Chest pain, stroke signs, severe breathlessness and uncontrolled bleeding need emergency care immediately.",
        "आपातकालीन संकेत घरेलू नुस्खे का इंतज़ार नहीं करते। सीने का दर्द, स्ट्रोक संकेत, गंभीर साँस फूलना और न रुकने वाला रक्तस्राव तुरंत इलाज मांगते हैं।",
      ),
    ],
    definition: b(
      "Health misinformation is a claim about health that is false or misleading and spread without adequate evidence. It includes fake cures, exaggerated supplements, misused statistics and fear-based advertising. Evidence-based information comes from recognised bodies, is peer-reviewed where possible, and states its limits.",
      "स्वास्थ्य गलत जानकारी वह दावा है जो झूठा या भ्रामक हो और पर्याप्त प्रमाण बिना फैले। इसमें नकली इलाज, बढ़ा-चढ़ाकर सप्लीमेंट, दुरुपयोग किए आँकड़े और डर आधारित विज्ञापन शामिल हैं। प्रमाण-आधारित जानकारी मान्यता प्राप्त संस्थाओं से आती, जहाँ संभव हो समीक्षित होती और अपनी सीमाएँ बताती है।",
    ),
    anatomy: b(
      "The body heals many illnesses on its own, which is why almost any remedy seems to work sometimes. Placebo effects are real but modest and do not treat infection, cancer, stroke or a blocked artery. Some 'natural' products contain active drugs, heavy metals or unlisted ingredients that damage the liver or kidneys.",
      "शरीर कई बीमारियाँ खुद ठीक करता है, इसीलिए लगभग कोई भी नुस्खा कभी काम करता लगता है। प्लेसीबो असर वास्तविक पर सीमित है और संक्रमण, कैंसर, स्ट्रोक या बंद धमनी का इलाज नहीं करता। कुछ 'प्राकृतिक' उत्पादों में सक्रिय दवाएँ, भारी धातु या बिना लिखे तत्व होते हैं जो लिवर या गुर्दे को नुकसान पहुँचाते हैं।",
    ),
    causes: [
      b(
        "Why myths spread: they are simple, emotional, shared by trusted people, and often sold with urgency and scarcity.",
        "भ्रांतियाँ क्यों फैलती हैं: वे सरल, भावनात्मक, भरोसेमंद लोगों द्वारा साझा, और अक्सर जल्दबाज़ी व कमी के साथ बेची जाती हैं।",
      ),
      b(
        "Common harmful beliefs: stopping prescribed medicine when feeling better, using antibiotics for colds, applying toothpaste to burns, and 'detox' products.",
        "आम हानिकारक धारणाएँ: अच्छा लगने पर लिखी दवा बंद करना, सर्दी में एंटीबायोटिक, जलन पर टूथपेस्ट, और 'डिटॉक्स' उत्पाद।",
      ),
      b("Statistics are often misused: relative risk without absolute numbers, or a single small study presented as proof.", "आँकड़ों का दुरुपयोग आम है: बिना पूर्ण संख्या के सापेक्ष जोखिम, या एक छोटी जाँच को प्रमाण बताना।"),
    ],
    symptoms: {
      common: [
        b("A claim promising a quick cure for a long-term disease", "पुरानी बीमारी का जल्दी इलाज का दावा"),
        b("Testimonials instead of evidence", "प्रमाण के बजाय अनुभव-कहानियाँ"),
        b("Pressure to buy immediately", "तुरंत खरीदने का दबाव"),
      ],
      lessCommon: [
        b("'Doctors don't want you to know' language", "'डॉक्टर नहीं चाहते कि आप जानें' जैसी भाषा"),
        b("A single ingredient claimed to treat many unrelated conditions", "एक तत्व जो कई असंबंधित बीमारियों का इलाज बताया जाए"),
        b("No named author, date or source", "कोई नाम, तारीख या स्रोत नहीं"),
      ],
      serious: [
        b("Advice to stop prescribed medicine", "लिखी दवा बंद करने की सलाह"),
        b("A remedy substituted for emergency care", "आपातकालीन देखभाल की जगह नुस्खा"),
        b("Products with hidden steroids or heavy metals", "छिपे स्टेरॉयड या भारी धातु वाले उत्पाद"),
      ],
      emergency: [
        b("A child or pregnant woman given an unverified remedy instead of care", "बच्चे या गर्भवती को देखभाल की जगह बिना जाँच नुस्खा"),
        b("Symptoms worsening while a remedy is tried", "नुस्खा आजमाते समय लक्षण बिगड़ना"),
        b("Any emergency sign treated with a home remedy", "आपातकालीन संकेत पर घरेलू नुस्खा"),
      ],
    },
    diagnosis: [
      b(
        "Evaluating a claim: who says it, what is the evidence, was it tested in people, how large and how long, and has it been repeated?",
        "दावा परखना: कौन कहता, क्या प्रमाण, लोगों पर जाँचा गया, कितना बड़ा और कितना लंबा, और दोहराया गया?",
      ),
      b("Check whether a recognised health body or peer-reviewed journal says the same thing.", "देखें कि कोई मान्यता प्राप्त स्वास्थ्य संस्था या समीक्षित पत्रिका वही कहती है या नहीं।"),
    ],
    treatment: [
      b(
        "If a remedy has caused harm, stop it, keep the packaging and seek medical advice.",
        "नुस्खे से नुकसान हुआ हो तो रोकें, पैकेट रखें और डॉक्टर से सलाह लें।",
      ),
      b("Real treatment is chosen for the diagnosis, not for the story around a product.", "असली इलाज निदान के लिए चुना जाता, उत्पाद की कहानी के लिए नहीं।"),
    ],
    prevention: [
      b("Use recognised sources: WHO, national health ministries, and peer-reviewed guidance.", "मान्यता प्राप्त स्रोत उपयोग करें: WHO, राष्ट्रीय स्वास्थ्य मंत्रालय और समीक्षित मार्गदर्शन।"),
      b("Be sceptical of miracle cures, secret formulas and urgency.", "चमत्कारी इलाज, गुप्त फॉर्मूले और जल्दबाज़ी पर संदेह रखें।"),
      b("Ask a pharmacist or clinician before starting any supplement.", "कोई सप्लीमेंट शुरू करने से पहले फार्मासिस्ट या डॉक्टर से पूछें।"),
      b("Teach children to check before sharing health advice.", "बच्चों को सिखाएँ कि स्वास्थ्य सलाह साझा करने से पहले जाँचें।"),
    ],
    doNow: [
      b("Pause before sharing a health post; check the original source.", "स्वास्थ्य पोस्ट साझा करने से पहले रुकें; मूल स्रोत जाँचें।"),
      b("Write down the claim and ask what evidence would prove it wrong.", "दावा लिखें और पूछें कौन सा प्रमाण इसे गलत साबित करेगा।"),
      b("For any emergency sign, act first and question the remedy later.", "किसी भी आपातकालीन संकेत में पहले काम करें, नुस्खे पर बाद में सोचें।"),
    ],
    avoid: [
      b("Do not replace prescribed treatment with an unverified remedy.", "लिखे इलाज की जगह बिना जाँच नुस्खा न लें।"),
      b("Do not apply toothpaste, ash, oil or cow dung to wounds or burns.", "घाव या जलन पर टूथपेस्ट, राख, तेल या गोबर न लगाएँ।"),
      b("Do not trust a claim because it is 'natural' or 'ancient'.", "किसी दावे पर 'प्राकृतिक' या 'प्राचीन' होने से भरोसा न करें।"),
    ],
    scenario: {
      title: b("The powder that replaced insulin", "वह पाउडर जो इंसुलिन की जगह लेने लगा"),
      body: b(
        "A man with Type 1 diabetes sees an advertisement for a herbal powder that 'replaces insulin'. He stops his insulin after two days. He becomes breathless and confused and is brought to hospital with ketoacidosis. The powder could never replace a hormone his body cannot make.",
        "टाइप 1 मधुमेह वाला व्यक्ति 'इंसुलिन की जगह' लेने वाले हर्बल पाउडर का विज्ञापन देखता है। दो दिन बाद इंसुलिन बंद कर देता है। साँस फूलने और भ्रम के साथ कीटोएसिडोसिस में अस्पताल पहुँचता है। पाउडर उस हार्मोन की जगह कभी नहीं ले सकता जो शरीर नहीं बना सकता।",
      ),
      takeaway: b("No supplement replaces a hormone the body cannot produce.", "कोई सप्लीमेंट उस हार्मोन की जगह नहीं ले सकता जो शरीर नहीं बना सकता।"),
    },
    terms: [
      {
        term: b("Evidence", "प्रमाण"),
        meaning: b("Information from well-designed studies, not just stories.", "सुनियोजित अध्ययनों से जानकारी, केवल कहानियाँ नहीं।"),
      },
      {
        term: b("Placebo effect", "प्लेसीबो असर"),
        meaning: b("Improvement from belief or expectation rather than an active ingredient.", "सक्रिय तत्व के बजाय विश्वास या अपेक्षा से सुधार।"),
      },
      {
        term: b("Peer review", "समीक्षा"),
        meaning: b("Independent experts checking a study before publication.", "प्रकाशन से पहले स्वतंत्र विशेषज्ञों द्वारा अध्ययन की जाँच।"),
      },
      {
        term: b("Relative risk", "सापेक्ष जोखिम"),
        meaning: b("How much a risk changes compared with another group, which can sound bigger than it is.", "दूसरे समूह की तुलना में जोखिम कितना बदलता है, जो वास्तविकता से बड़ा लग सकता है।"),
      },
    ],
    takeaways: [
      b("'Natural' does not mean safe, and 'ancient' does not mean proven.", "'प्राकृतिक' सुरक्षित नहीं और 'प्राचीन' प्रमाणित नहीं।"),
      b("Personal stories and testimonials are not evidence.", "व्यक्तिगत कहानियाँ और प्रशंसापत्र प्रमाण नहीं।"),
      b("Never replace prescribed treatment or emergency care with a remedy.", "लिखे इलाज या आपातकालीन देखभाल की जगह नुस्खा कभी न लें।"),
      b("Check who says it, what evidence exists and whether it has been repeated.", "देखें कौन कहता, क्या प्रमाण और क्या दोहराया गया।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("Which is the strongest sign of a misleading health claim?", "भ्रामक स्वास्थ्य दावे का सबसे मजबूत संकेत कौन है?"),
        options: [
          b("A promise to replace prescribed medicine with a supplement", "लिखी दवा की जगह सप्लीमेंट का वादा"),
          b("A named author and a date", "नामित लेखक और तारीख"),
          b("A link to a recognised health body", "मान्यता प्राप्त स्वास्थ्य संस्था का लिंक"),
        ],
        answer: 0,
        explanation: b("Replacing proven treatment is the most dangerous kind of claim.", "प्रमाणित इलाज बदलना सबसे खतरनाक दावा है।"),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("What does 'natural' on a product label prove?", "'प्राकृतिक' लेबल क्या साबित करता है?"),
        options: [b("Nothing about safety or effectiveness", "सुरक्षा या असर के बारे में कुछ नहीं"), b("It is always safe", "यह हमेशा सुरक्षित है"), b("It is clinically tested", "यह चिकित्सकीय रूप से जाँचा गया है")],
        answer: 0,
        explanation: b("Many natural substances are toxic, and the label says nothing about testing.", "कई प्राकृतिक पदार्थ ज़हरीले हैं, और लेबल जाँच के बारे में कुछ नहीं कहता।"),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("One person's recovery proves a remedy works.", "एक व्यक्ति का सुधरना नुस्खे का असर साबित करता है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("People often recover without treatment; controlled studies are needed.", "लोग अक्सर बिना इलाज सुधरते हैं; नियंत्रित अध्ययन चाहिए।"),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A neighbour recommends stopping blood pressure medicine and drinking a herbal juice instead. What is the safest response?",
          "पड़ोसी रक्तचाप की दवा बंद कर हर्बल जूस पीने की सलाह देता है। सबसे सुरक्षित जवाब क्या है?",
        ),
        options: [
          b("Try it for a month", "एक महीना आजमाएँ"),
          b("Keep taking the medicine and ask the prescriber about the juice", "दवा लेते रहें और डॉक्टर से जूस के बारे में पूछें"),
          b("Stop the medicine immediately", "दवा तुरंत बंद करें"),
        ],
        answer: 1,
        explanation: b("Never stop prescribed medicine on lay advice; ask the prescriber.", "बिना पेशेवर सलाह लिखी दवा बंद न करें; डॉक्टर से पूछें।"),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("List three questions to ask about a health claim.", "स्वास्थ्य दावे के बारे में पूछने के तीन सवाल बताएँ।"),
        modelAnswer: b(
          "For example: who is making the claim, what evidence is shown, was it tested in people, and has it been repeated by independent researchers?",
          "उदाहरण: दावा कौन कर रहा, क्या प्रमाण, लोगों पर जाँचा गया, और स्वतंत्र शोधकर्ताओं ने दोहराया?",
        ),
        explanation: b("These questions quickly separate evidence from advertising.", "ये सवाल प्रमाण को विज्ञापन से जल्दी अलग करते हैं।"),
      },
    ],
    sourceIds: ["who-mental-health", "icmr", "medlineplus"],
    tags: ["myth", "misinformation", "fake cure", "natural", "भ्रांति", "गलत जानकारी", "नुस्खा", "सप्लीमेंट", "detox", "health claim"],
    readingMinutes: 8,
  },
];
