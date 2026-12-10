import { b, type Lesson } from "../types";

/** Level 3: public first aid that any bystander can use. */
export const FIRST_AID_LESSONS: Lesson[] = [
  {
    id: "cpr-choking",
    moduleId: "m13",
    title: b("CPR and choking", "सीपीआर और दम घुटना"),
    summary: b(
      "Two skills that buy time: chest compressions for someone unresponsive and not breathing, and back blows for a blocked airway.",
      "दो कौशल जो समय खरीदते हैं: बेहोश और साँस न लेने वाले के लिए छाती का दबाव, और बंद श्वास मार्ग के लिए पीठ पर थपकियाँ।",
    ),
    objectives: [
      b("Decide when CPR is needed and when it is not.", "सीपीआर कब चाहिए और कब नहीं, तय करें।"),
      b("Describe adult chest compressions in plain steps.", "वयस्क में छाती के दबाव के सरल चरण बताएँ।"),
      b("Act safely for a choking person who is conscious or unconscious.", "दम घुटने वाले होश में या बेहोश व्यक्ति के लिए सुरक्षित कदम उठाएँ।"),
    ],
    whyItMatters: b(
      "When the heart stops, brain damage begins within a few minutes. A bystander's compressions and an AED are often the difference between survival and death, long before an ambulance arrives.",
      "हृदय रुकने पर कुछ ही मिनटों में मस्तिष्क को नुकसान शुरू होता है। राहगीर की छाती का दबाव और एईडी अक्सर जीवन और मृत्यु का अंतर होते हैं, एम्बुलेंस पहुँचने से बहुत पहले।",
    ),
    plain: [
      b(
        "CPR is not a cure. It is a manual pump that keeps some oxygenated blood moving to the brain while professionals are on the way.",
        "सीपीआर इलाज नहीं है। यह हाथ से चलाया गया पंप है जो विशेषज्ञों के आने तक मस्तिष्क तक कुछ ऑक्सीजन वाला खून पहुँचाता रहता है।",
      ),
      b(
        "Choking happens when food or an object blocks the airway. If the person can cough forcefully, the cough is working. If they cannot breathe, speak or cough, act at once.",
        "दम घुटना तब होता है जब खाना या कोई चीज़ श्वास मार्ग रोक दे। अगर व्यक्ति ज़ोर से खाँस सकता है, खाँसी काम कर रही है। अगर साँस, बोली या खाँसी न आए, तुरंत काम करें।",
      ),
      b(
        "Unresponsive and not breathing normally means CPR. Unresponsive but breathing normally means the recovery position and a call for help — not compressions.",
        "बेहोश और सामान्य साँस न लेना सीपीआर का संकेत है। बेहोश पर सामान्य साँस लेना करवट की स्थिति और मदद बुलाने का संकेत है — दबाव का नहीं।",
      ),
    ],
    definition: b(
      "Cardiopulmonary resuscitation (CPR) is chest compression, with rescue breaths if you are trained and willing, used when a person is unresponsive and not breathing normally. An AED is a public defibrillator that analyses the heart rhythm and shocks only if needed.",
      "सीपीआर (कार्डियोपल्मोनरी रिससिटेशन) छाती का दबाव है, प्रशिक्षित और इच्छुक होने पर कृत्रिम साँस के साथ, जो तब उपयोग होता है जब व्यक्ति बेहोश हो और सामान्य साँस न ले। एईडी सार्वजनिक डिफिब्रिलेटर है जो हृदय की लय जाँचता है और केवल ज़रूरत पर झटका देता है।",
    ),
    anatomy: b(
      "The heart sits behind the breastbone. Rhythmic pressure on the lower half of the breastbone squeezes the heart between it and the spine, pushing blood out. Between compressions the chest recoils and the heart refills. The airway runs from the mouth through the throat to the lungs; a blockage above the lungs stops oxygen entering.",
      "हृदय छाती की हड्डी (स्टर्नम) के पीछे है। स्टर्नम के निचले आधे हिस्से पर लयबद्ध दबाव हृदय को हड्डी और रीढ़ के बीच दबाकर खून बाहर धकेलता है। दबाव के बीच छाती लौटती है और हृदय फिर भरता है। श्वास मार्ग मुँह से गले होकर फेफड़ों तक जाता है; फेफड़ों के ऊपर रुकावट ऑक्सीजन रोक देती है।",
    ),
    causes: [
      b(
        "Cardiac arrest is usually caused by a dangerous heart rhythm during a heart attack, but can also follow drowning, choking, severe bleeding, electrocution or drug overdose.",
        "हृदय रुकना आमतौर पर दिल के दौरे में खतरनाक लय से होता है, पर डूबना, दम घुटना, गंभीर रक्तस्राव, करंट या दवा की अधिकता से भी हो सकता है।",
      ),
      b(
        "Choking is most common with food, especially when eating fast, talking or laughing while eating, or with reduced swallowing after a stroke.",
        "दम घुटना खाने से सबसे आम है, विशेषकर जल्दी खाने, बोलते या हँसते खाने, या स्ट्रोक के बाद निगलने में कमी से।",
      ),
    ],
    symptoms: {
      common: [
        b("Sudden collapse with no response", "अचानक गिरना और कोई प्रतिक्रिया न होना"),
        b("No normal breathing, or only occasional gasps", "सामान्य साँस न होना, या कभी-कभी हाँफना"),
        b("Hands at the throat, unable to speak", "गले पर हाथ, बोल न पाना"),
      ],
      lessCommon: [
        b("A silent cough or wheeze", "शांत खाँसी या घरघराहट"),
        b("Turning blue around the lips", "होंठों के आसपास नीला होना"),
        b("Panic and pointing at the throat", "घबराहट और गले की ओर इशारा"),
      ],
      serious: [
        b("Cannot breathe, speak or cough effectively", "प्रभावी साँस, बोली या खाँसी न आना"),
        b("Collapse during a choking episode", "दम घुटने के दौरान गिर जाना"),
        b("Unresponsive but still breathing", "बेहोश पर साँस ले रहा हो"),
      ],
      emergency: [
        b("Unresponsive and not breathing normally — start CPR", "बेहोश और सामान्य साँस नहीं — सीपीआर शुरू करें"),
        b("Choking with loss of consciousness", "दम घुटना और होश चला जाना"),
        b("Cardiac arrest in water or after electrocution", "पानी में या करंट के बाद हृदय रुकना"),
      ],
    },
    diagnosis: [
      b(
        "There is no test in the first seconds. You check response and breathing, and act. Professionals later confirm arrest with rhythm monitoring and look for the cause.",
        "पहले कुछ सेकंड में कोई जाँच नहीं होती। आप प्रतिक्रिया और साँस जाँचते हैं, और काम करते हैं। विशेषज्ञ बाद में लय की निगरानी से पुष्टि करते और कारण खोजते हैं।",
      ),
      b(
        "Agonal gasps are not normal breathing; they are a sign to start CPR, not to wait.",
        "एगोनल हाँफना सामान्य साँस नहीं है; यह सीपीआर शुरू करने का संकेत है, रुकने का नहीं।",
      ),
    ],
    treatment: [
      b(
        "Call emergency services, start hard and fast compressions in the centre of the chest at about 100–120 per minute, and let the chest rise fully between them.",
        "आपातकालीन सेवा बुलाएँ, छाती के बीच में तेज़ और गहरा दबाव लगभग 100–120 प्रति मिनट दें, और बीच में छाती को पूरा लौटने दें।",
      ),
      b(
        "Use an AED as soon as it arrives and follow its voice prompts; it will not shock a rhythm that does not need it.",
        "एईडी आते ही उपयोग करें और उसकी आवाज़ के निर्देश मानें; जिस लय को झटका नहीं चाहिए उसे वह झटका नहीं देगा।",
      ),
      b(
        "For choking in a conscious adult: five back blows between the shoulder blades, then five abdominal thrusts, repeating until the object clears or the person collapses.",
        "होश में वयस्क के दम घुटने पर: कंधों के बीच पाँच थपकियाँ, फिर पेट पर पाँच दबाव, दोहराते रहें जब तक चीज़ न निकले या व्यक्ति गिर न जाए।",
      ),
    ],
    prevention: [
      b("Cut food small and chew well; avoid talking or laughing with a full mouth.", "खाना छोटा काटें और अच्छी तरह चबाएँ; मुँह भरा हो तो बोलें या हँसें नहीं।"),
      b("Keep small objects away from young children.", "छोटी चीज़ें छोटे बच्चों से दूर रखें।"),
      b("Learn CPR from a recognised trainer; a short course makes a real difference.", "मान्यता प्राप्त प्रशिक्षक से सीपीआर सीखें; छोटा कोर्स बड़ा अंतर लाता है।"),
      b("Supervise children near water and fence swimming areas.", "बच्चों को पानी के पास निगरानी में रखें और तैरने की जगह घेरें।"),
    ],
    doNow: [
      b("Check response, then check breathing for no more than ten seconds.", "प्रतिक्रिया जाँचें, फिर दस सेकंड से अधिक नहीं साँस जाँचें।"),
      b("Call emergency services on speaker and ask for an AED.", "आपातकालीन सेवा को स्पीकर पर फोन करें और एईडी मांगें।"),
      b("Start compressions on a firm surface and swap with another trained person every two minutes if possible.", "सख्त सतह पर दबाव शुरू करें और संभव हो तो हर दो मिनट में किसी प्रशिक्षित व्यक्ति से बदलें।"),
    ],
    avoid: [
      b("Do not start CPR on someone who is breathing normally.", "सामान्य साँस लेने वाले पर सीपीआर शुरू न करें।"),
      b("Do not put your fingers blindly into a choking person's mouth.", "दम घुटने वाले के मुँह में बिना देखे उंगली न डालें।"),
      b("Do not stop compressions to search for a pulse unless you are trained and told to.", "प्रशिक्षित और कहा गया हो तब तक नाड़ी खोजने के लिए दबाव न रोकें।"),
    ],
    scenario: {
      title: b("The collapse at the market", "बाज़ार में गिरना"),
      body: b(
        "A man collapses near a vegetable stall. A shopper checks: no response, no normal breathing. She calls emergency services on speaker, starts compressions and shouts for the AED at the metro entrance. A guard brings it; the device advises one shock and she resumes compressions until paramedics arrive. Her early action kept blood moving to his brain.",
        "सब्ज़ी की दुकान के पास एक व्यक्ति गिरता है। एक खरीदार जाँचती है: कोई प्रतिक्रिया नहीं, सामान्य साँस नहीं। वह स्पीकर पर आपातकालीन सेवा बुलाती है, दबाव शुरू करती है और मेट्रो प्रवेश के एईडी के लिए पुकारती है। सुरक्षाकर्मी उसे लाता है; उपकरण एक झटका सुझाता है और वह पैरामेडिक्स आने तक दबाव जारी रखती है। उसके शुरुआती कदम ने मस्तिष्क तक खून पहुँचाया।",
      ),
      takeaway: b(
        "No response and no normal breathing means CPR now, not later.",
        "प्रतिक्रिया नहीं और सामान्य साँस नहीं का अर्थ है अभी सीपीआर, बाद में नहीं।",
      ),
    },
    terms: [
      {
        term: b("Cardiac arrest", "हृदय रुकना"),
        meaning: b("When the heart stops pumping effectively.", "जब हृदय प्रभावी रूप से पंप करना बंद कर दे।"),
      },
      {
        term: b("Compression", "दबाव"),
        meaning: b("A firm push on the lower breastbone to squeeze the heart.", "हृदय दबाने के लिए स्टर्नम के निचले हिस्से पर ज़ोरदार दबाव।"),
      },
      {
        term: b("AED", "एईडी"),
        meaning: b("Automated external defibrillator: a public device that can restart a dangerous rhythm.", "स्वचालित बाहरी डिफिब्रिलेटर: सार्वजनिक उपकरण जो खतरनाक लय सुधार सकता है।"),
      },
      {
        term: b("Recovery position", "करवट की स्थिति"),
        meaning: b("Lying on the side so the airway stays open and vomit can drain.", "करवट पर लेटना ताकि श्वास मार्ग खुला रहे और उल्टी निकल सके।"),
      },
    ],
    takeaways: [
      b("Check response and breathing; start CPR if unresponsive and not breathing normally.", "प्रतिक्रिया और साँस जाँचें; बेहोश और सामान्य साँस न हो तो सीपीआर शुरू करें।"),
      b("Compressions should be hard, fast and uninterrupted.", "दबाव तेज़, गहरा और बिना रुकावट होना चाहिए।"),
      b("An AED is safe to use and gives a shock only when needed.", "एईडी सुरक्षित है और केवल ज़रूरत पर झटका देता है।"),
      b("For choking: five back blows, then five abdominal thrusts, repeat.", "दम घुटने पर: पाँच पीठ पर थपकियाँ, फिर पाँच पेट पर दबाव, दोहराएँ।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("When should you start CPR?", "सीपीआर कब शुरू करें?"),
        options: [
          b("When the person is unresponsive and not breathing normally", "जब व्यक्ति बेहोश हो और सामान्य साँस न ले"),
          b("Whenever someone faints", "जब भी कोई बेहोश हो"),
          b("Only after a doctor confirms cardiac arrest", "जब डॉक्टर हृदय रुकना बताए"),
        ],
        answer: 0,
        explanation: b(
          "Waiting for confirmation loses brain time. Unresponsive and not breathing normally is enough to start.",
          "पुष्टि का इंतज़ार मस्तिष्क का समय खोता है। बेहोश और सामान्य साँस न होना शुरू करने के लिए काफी है।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("What is the usual compression rate for an adult?", "वयस्क में सामान्य दबाव की गति क्या है?"),
        options: [b("About 100–120 per minute", "लगभग 100–120 प्रति मिनट"), b("About 30 per minute", "लगभग 30 प्रति मिनट"), b("As fast as possible", "जितना तेज़ संभव हो")],
        answer: 0,
        explanation: b(
          "Around two compressions per second keeps blood moving without preventing the heart from refilling.",
          "लगभग दो दबाव प्रति सेकंड खून चलाते रहते हैं और हृदय को फिर भरने देते हैं।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("An AED can shock a person who does not need it.", "एईडी उस व्यक्ति को झटका दे सकता है जिसे ज़रूरत नहीं।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "An AED analyses the rhythm and will not advise a shock for a normal rhythm.",
          "एईडी लय जाँचता है और सामान्य लय पर झटका नहीं सुझाता।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A woman is choking, cannot speak, and is still conscious. What do you do first?",
          "महिला का दम घुट रहा है, बोल नहीं पा रही और होश में है। पहले क्या करें?",
        ),
        options: [
          b("Five back blows between the shoulder blades", "कंधों के बीच पाँच थपकियाँ"),
          b("Give her water", "पानी दें"),
          b("Lay her flat", "लिटा दें"),
        ],
        answer: 0,
        explanation: b(
          "Back blows are the first step for a conscious choking adult; water or lying flat can worsen the blockage.",
          "होश में दम घुटने वाले वयस्क के लिए पीठ पर थपकियाँ पहला कदम हैं; पानी या लिटाना रुकावट बढ़ा सकता है।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("List the four steps of the adult chain of survival.", "वयस्क जीवन-श्रृंखला के चार चरण बताएँ।"),
        modelAnswer: b(
          "Recognise and call for help; start CPR; use an AED as soon as possible; advanced care and hospital treatment.",
          "पहचानें और मदद बुलाएँ; सीपीआर शुरू करें; जल्द से जल्द एईडी उपयोग करें; विशेषज्ञ देखभाल और अस्पताल इलाज।",
        ),
        explanation: b(
          "Each link buys time for the next; the first two are usually a bystander's job.",
          "हर कड़ी अगली के लिए समय खरीदती है; पहली दो आमतौर पर राहगीर का काम हैं।",
        ),
      },
    ],
    sourceIds: ["who-first-aid", "ifrc-first-aid", "nhs-first-aid"],
    tags: ["cpr", "choking", "cardiac arrest", "aed", "resuscitation", "सीपीआर", "दम घुटना", "हृदय रुकना", "बेहोशी", "first aid"],
    emergencyTopic: true,
    readingMinutes: 8,
  },
  {
    id: "severe-bleeding-burns",
    moduleId: "m13",
    title: b("Severe bleeding, burns and fractures", "गंभीर रक्तस्राव, जलन और फ्रैक्चर"),
    summary: b(
      "Stop what is bleeding, cool what is burned, and immobilise what is broken — without causing new harm.",
      "जो बह रहा है उसे रोकें, जो जला है उसे ठंडा करें, और जो टूटा है उसे हिलाएँ नहीं — बिना नया नुकसान पहुँचाए।",
    ),
    objectives: [
      b("Control severe external bleeding with direct pressure.", "सीधे दबाव से गंभीर बाहरी रक्तस्राव रोकें।"),
      b("Cool a burn correctly and know what never to apply.", "जलन को सही तरह ठंडा करें और क्या कभी न लगाएँ जानें।"),
      b("Recognise a fracture or internal injury that needs emergency care.", "ऐसा फ्रैक्चर या अंदरूनी चोट पहचानें जिसे आपातकालीन देखभाल चाहिए।"),
    ],
    whyItMatters: b(
      "Severe bleeding can kill in minutes, and the wrong burn remedy can deepen the injury. Simple, correct first aid prevents both.",
      "गंभीर रक्तस्राव मिनटों में जान ले सकता है, और गलत जलन-उपचार चोट गहरी कर सकता है। सरल, सही प्राथमिक चिकित्सा दोनों रोकती है।",
    ),
    plain: [
      b(
        "Pressure, not panic, stops bleeding. Firm continuous pressure on the wound lets the body's clotting work.",
        "खून घबराहट से नहीं, दबाव से रुकता है। घाव पर लगातार मजबूत दबाव शरीर के थक्के बनने को काम करने देता है।",
      ),
      b(
        "A burn is damage from heat, chemicals, electricity or radiation. Cool running water for about twenty minutes limits the depth; ice, toothpaste, oil and ash make it worse.",
        "जलन गर्मी, रसायन, बिजली या विकिरण से होती है। लगभग बीस मिनट बहता ठंडा पानी गहराई सीमित करता है; बर्फ, टूथपेस्ट, तेल और राख इसे बिगाड़ते हैं।",
      ),
      b(
        "A broken bone may look bent, swollen or simply too painful to use. Immobilise it in the position found and let professionals move it.",
        "टूटी हड्डी मुड़ी, सूजी या बस इतनी दर्दभरी दिख सकती है कि उपयोग न हो सके। जैसी है वैसी ही स्थिर करें और हिलाना विशेषज्ञों को दें।",
      ),
    ],
    definition: b(
      "Severe bleeding is blood loss that does not stop with brief pressure or soaks through dressings. A burn is classified by depth and area; large or deep burns, burns of the face, hands, joints, genitals or airway, and electrical or chemical burns need hospital care. A fracture is a broken or cracked bone; an open fracture has skin broken over it.",
      "गंभीर रक्तस्राव वह है जो थोड़े दबाव से न रुके या पट्टी भिगो दे। जलन गहराई और क्षेत्र से आँकी जाती है; बड़ी या गहरी जलन, चेहरे, हाथ, जोड़, गुप्तांग या श्वास मार्ग की जलन, और बिजली या रसायन की जलन में अस्पताल चाहिए। फ्रैक्चर हड्डी का टूटना या दरार है; खुला फ्रैक्चर तब जब उस पर त्वचा फटी हो।",
    ),
    anatomy: b(
      "Blood vessels are tubes of three layers; a cut or tear lets blood escape. Pressure slows flow and allows platelets and clotting factors to plug the gap. Skin has an outer barrier and deeper layers; a superficial burn reddens, a partial-thickness burn blisters, and a full-thickness burn may be white, brown or charred and painless. Bone needs blood and a stable position to heal.",
      "रक्तवाहिकाएँ तीन परतों की नलियाँ हैं; कट या फटाव खून बहने देता है। दबाव प्रवाह धीमा करता और प्लेटलेट व थक्का कारकों को छेद बंद करने देता है। त्वचा की बाहरी परत और गहरी परतें हैं; हल्की जलन लाल होती है, आंशिक गहराई में छाले पड़ते हैं, और पूरी गहराई की जलन सफेद, भूरी या जली हुई और दर्दरहित हो सकती है। हड्डी को ठीक होने के लिए खून और स्थिर स्थिति चाहिए।",
    ),
    causes: [
      b(
        "Cuts, road traffic injury, falls, machinery, animal bites and knife wounds cause external bleeding; internal bleeding follows blunt injury or fractures.",
        "कट, सड़क दुर्घटना, गिरना, मशीन, जानवर का काटना और चाकू के घाव बाहरी रक्तस्राव करते हैं; अंदरूनी रक्तस्राव चोट या फ्रैक्चर से होता है।",
      ),
      b(
        "Burns come from flames, hot liquids, steam, hot surfaces, electricity, chemicals and strong sun; children are most often scalded by hot water or tea.",
        "जलन आग, गर्म तरल, भाप, गर्म सतह, बिजली, रसायन और तेज़ धूप से होती है; बच्चों में अक्सर गर्म पानी या चाय से जलन होती है।",
      ),
      b(
        "Fractures are common after falls, sports injury and road crashes, and are more likely with weak bones in older adults.",
        "फ्रैक्चर गिरने, खेल की चोट और सड़क दुर्घटना के बाद आम हैं, और वृद्धों की कमज़ोर हड्डियों में अधिक संभावित।",
      ),
    ],
    symptoms: {
      common: [
        b("Bleeding that soaks a cloth or drips steadily", "पट्टी भिगोता या लगातार टपकता रक्तस्राव"),
        b("Pain, swelling and redness at the injury", "चोट पर दर्द, सूजन और लालिमा"),
        b("A limb that cannot bear weight", "अंग जिस पर वज़न न डाल सकें"),
      ],
      lessCommon: [
        b("Blisters after a burn", "जलन के बाद छाले"),
        b("Numbness or tingling below an injury", "चोट के नीचे सुन्नपन या झुनझुनी"),
        b("A bent or shortened limb", "मुड़ा या छोटा दिखता अंग"),
      ],
      serious: [
        b("Bleeding that does not slow with ten minutes of firm pressure", "दस मिनट मजबूत दबाव के बाद भी न धीमा होने वाला रक्तस्राव"),
        b("Pale, cold, clammy skin with weakness or thirst", "कमज़ोरी या प्यास के साथ पीली, ठंडी, चिपचिपी त्वचा"),
        b("A burn larger than the person's palm, or on face, hands, joints or genitals", "हथेली से बड़ी जलन, या चेहरे, हाथ, जोड़ या गुप्तांग पर"),
      ],
      emergency: [
        b("Bleeding that spurts or will not stop", "फुहार वाला या न रुकने वाला रक्तस्राव"),
        b("Burns of the face, mouth or airway, or with smoke inhalation", "चेहरे, मुँह या श्वास मार्ग की जलन, या धुआँ लेना"),
        b("An open fracture, crush injury or limb that is cold and blue", "खुला फ्रैक्चर, कुचलने की चोट, या ठंडा-नीला अंग"),
      ],
    },
    diagnosis: [
      b(
        "Clinicians assess the depth and area of a burn, check pulses, sensation and movement below an injury, and look for shock: fast pulse, low blood pressure, cool skin and reduced urine.",
        "डॉक्टर जलन की गहराई और क्षेत्र आँकते हैं, चोट के नीचे नाड़ी, संवेदना और हरकत जाँचते हैं, और शॉक देखते हैं: तेज़ नाड़ी, कम रक्तचाप, ठंडी त्वचा और कम पेशाब।",
      ),
      b("X-rays or scans confirm fractures and hidden internal injury.", "एक्स-रे या स्कैन फ्रैक्चर और छिपी अंदरूनी चोट की पुष्टि करते हैं।"),
    ],
    treatment: [
      b(
        "For bleeding: press firmly with a clean cloth, add layers without removing the first, and keep pressing. A tourniquet is for life-threatening limb bleeding when trained to use one.",
        "रक्तस्राव में: साफ कपड़े से मजबूती से दबाएँ, पहली परत हटाए बिना और परतें जोड़ें, और दबाते रहें। टूर्निकेट जानलेवा अंग-रक्तस्राव के लिए है जब उसका प्रशिक्षण हो।",
      ),
      b(
        "For burns: cool with running water for about twenty minutes, remove jewellery and loose clothing that is not stuck, and cover loosely with a clean non-fluffy dressing.",
        "जलन में: लगभग बीस मिनट बहता पानी डालें, गहने और ढीले कपड़े हटाएँ जो चिपके न हों, और साफ बिना रोएँ वाली पट्टी से ढीला ढकें।",
      ),
      b(
        "For fractures: support the limb in the position found, pad around any splint, and check fingers or toes for warmth and colour.",
        "फ्रैक्चर में: अंग को जैसा है वैसा सहारा दें, खपच्ची के चारों ओर गद्दी रखें, और उंगलियों या पैर की उंगलियों की गर्मी और रंग जाँचें।",
      ),
    ],
    prevention: [
      b("Keep hot liquids and cooking vessels away from table edges and children.", "गर्म तरल और बर्तन मेज़ के किनारे और बच्चों से दूर रखें।"),
      b("Use gloves and eye protection with chemicals, and store them locked away.", "रसायन के साथ दस्ताने और आँखों की सुरक्षा पहनें, और उन्हें ताले में रखें।"),
      b("Fit smoke alarms and keep a fire extinguisher in the kitchen.", "धुआँ अलार्म लगाएँ और रसोई में आग बुझाने का यंत्र रखें।"),
      b("Improve lighting and remove loose rugs to prevent falls in older adults.", "वृद्धों में गिरने से बचने के लिए रोशनी सुधारें और ढीले कालीन हटाएँ।"),
    ],
    doNow: [
      b("Make sure the scene is safe, then control the biggest problem first: bleeding before fractures.", "पहले जगह सुरक्षित करें, फिर सबसे बड़ी समस्या रोकें: फ्रैक्चर से पहले रक्तस्राव।"),
      b("Call emergency services for severe bleeding, large or deep burns, or an open fracture.", "गंभीर रक्तस्राव, बड़ी या गहरी जलन, या खुले फ्रैक्चर में आपातकालीन सेवा बुलाएँ।"),
      b("Keep the person warm and still, and do not give food or drink in case surgery is needed.", "व्यक्ति को गर्म और स्थिर रखें, और सर्जरी की संभावना से खाना-पानी न दें।"),
    ],
    avoid: [
      b("Do not put ice, toothpaste, butter, oil, turmeric or ash on a burn.", "जलन पर बर्फ, टूथपेस्ट, मक्खन, तेल, हल्दी या राख न लगाएँ।"),
      b("Do not peel clothing that is stuck to a burn.", "जलन से चिपके कपड़े को खींचकर न हटाएँ।"),
      b("Do not try to straighten a bent limb or push a bone back in.", "मुड़े अंग को सीधा करने या हड्डी को अंदर धकेलने की कोशिश न करें।"),
    ],
    scenario: {
      title: b("The pressure that held", "वह दबाव जो टिका"),
      body: b(
        "A kitchen accident leaves a deep cut on a man's forearm. Blood soaks through a towel in under a minute. His neighbour presses firmly with a clean cloth, adds a second layer without lifting the first, elevates the arm and calls emergency services. At hospital the bleeding is controlled and the wound repaired. Lifting the first cloth to 'check' would have restarted the bleed.",
        "रसोई की दुर्घटना में व्यक्ति के अग्रबाहु पर गहरा कट लगता है। एक मिनट में तौलिया भीग जाता है। पड़ोसी साफ कपड़े से मजबूती से दबाता है, पहली परत उठाए बिना दूसरी जोड़ता है, हाथ ऊपर उठाता है और आपातकालीन सेवा बुलाता है। अस्पताल में रक्तस्राव नियंत्रित होकर घाव सिला जाता है। 'देखने' के लिए पहला कपड़ा उठाना खून फिर शुरू कर देता।",
      ),
      takeaway: b("Press and keep pressing; do not lift the dressing to look.", "दबाएँ और दबाते रहें; देखने के लिए पट्टी न उठाएँ।"),
    },
    terms: [
      { term: b("Direct pressure", "सीधा दबाव"), meaning: b("Pressing firmly on the bleeding point.", "रक्तस्राव के स्थान पर मजबूती से दबाना।") },
      { term: b("Tourniquet", "टूर्निकेट"), meaning: b("A tight band used for life-threatening limb bleeding.", "जानलेवा अंग-रक्तस्राव में उपयोग होने वाली कसी पट्टी।") },
      { term: b("Partial-thickness burn", "आंशिक गहराई की जलन"), meaning: b("A burn that blisters and is painful but heals from deeper skin.", "छाले वाली जलन जो दर्दभरी है पर गहरी त्वचा से ठीक होती है।") },
      { term: b("Open fracture", "खुला फ्रैक्चर"), meaning: b("A broken bone with broken skin over it.", "टूटी हड्डी जिस पर त्वचा भी फटी हो।") },
    ],
    takeaways: [
      b("Firm, continuous direct pressure stops most external bleeding.", "मजबूत, लगातार सीधा दबाव अधिकांश बाहरी रक्तस्राव रोकता है।"),
      b("Cool burns with running water for about twenty minutes; never use ice or home pastes.", "जलन पर लगभग बीस मिनट बहता पानी डालें; बर्फ या घरेलू लेप कभी न लगाएँ।"),
      b("Immobilise a suspected fracture in the position found.", "संभावित फ्रैक्चर को जैसा है वैसा स्थिर करें।"),
      b("Pale, cold, clammy skin after injury suggests shock — call for help.", "चोट के बाद पीली, ठंडी, चिपचिपी त्वचा शॉक का संकेत है — मदद बुलाएँ।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What is the first step for severe external bleeding?", "गंभीर बाहरी रक्तस्राव में पहला कदम क्या है?"),
        options: [b("Firm direct pressure", "मजबूत सीधा दबाव"), b("Washing with hot water", "गर्म पानी से धोना"), b("Applying ash", "राख लगाना")],
        answer: 0,
        explanation: b("Pressure lets clotting work and slows flow immediately.", "दबाव थक्का बनने देता और प्रवाह तुरंत धीमा करता है।"),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("How long should a burn be cooled with running water?", "जलन पर कितनी देर बहता पानी डालें?"),
        options: [b("About twenty minutes", "लगभग बीस मिनट"), b("Ten seconds", "दस सेकंड"), b("Two hours", "दो घंटे")],
        answer: 0,
        explanation: b("About twenty minutes of cool running water limits burn depth.", "लगभग बीस मिनट ठंडा बहता पानी जलन की गहराई सीमित करता है।"),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("Butter or toothpaste helps a burn heal.", "मक्खन या टूथपेस्ट जलन भरने में मदद करते हैं।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("They trap heat and introduce infection risk.", "ये गर्मी फँसाते और संक्रमण का खतरा बढ़ाते हैं।"),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A cyclist falls and his forearm is bent with bone visible. What should you do?",
          "साइकिल चालक गिरता है और उसका अग्रबाहु मुड़ा है तथा हड्डी दिख रही है। क्या करें?",
        ),
        options: [
          b("Straighten the arm before help arrives", "मदद आने से पहले हाथ सीधा करें"),
          b("Cover the wound, support the limb as found and call emergency services", "घाव ढकें, अंग को जैसा है सहारा दें और आपातकालीन सेवा बुलाएँ"),
          b("Ask him to shake it off", "उसे हिलाने को कहें"),
        ],
        answer: 1,
        explanation: b("Straightening can damage vessels and nerves. Immobilise and get help.", "सीधा करना वाहिकाओं और तंत्रिकाओं को नुकसान पहुँचा सकता है। स्थिर करें और मदद लें।"),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("Name two signs that a burn or injury needs emergency care.", "जलन या चोट में आपातकालीन देखभाल के दो संकेत बताएँ।"),
        modelAnswer: b(
          "For example: a burn larger than the palm, a burn on the face, hands, joints or genitals, an open fracture, or signs of shock.",
          "उदाहरण: हथेली से बड़ी जलन, चेहरे, हाथ, जोड़ या गुप्तांग की जलन, खुला फ्रैक्चर, या शॉक के संकेत।",
        ),
        explanation: b("These carry higher risk of infection, scarring, airway damage or hidden blood loss.", "इनमें संक्रमण, निशान, श्वास मार्ग क्षति या छिपे खून की कमी का खतरा अधिक है।"),
      },
    ],
    sourceIds: ["nhs-burns", "who-first-aid", "ifrc-first-aid"],
    tags: ["bleeding", "burn", "fracture", "first aid", "wound", "रक्तस्राव", "जलन", "फ्रैक्चर", "चोट", "खून"],
    emergencyTopic: true,
    readingMinutes: 8,
  },
];
