import { b, type Lesson } from "../types";

/**
 * Academy 2.0 expansion lessons, part B.
 *
 * Same fourteen-part shape and the same review status as the rest of the
 * curriculum: awaiting clinical review, written in Lifeline's own words from
 * the linked public sources. These lessons complete the assessment-format
 * coverage with fill-in-the-term and rapid-check questions.
 */

export const EXPANDED_B_LESSONS: Lesson[] = [
  {
    id: "infection-basics",
    moduleId: "m11",
    title: b("How infection spreads", "संक्रमण कैसे फैलता है"),
    summary: b(
      "A germ needs a route in, a place to multiply and a way out. Break one link and it stops.",
      "कीटाणु को अंदर आने का रास्ता, बढ़ने की जगह और बाहर निकलने का रास्ता चाहिए। एक कड़ी तोड़ें, रुक जाता है।",
    ),
    objectives: [
      b("Name the six links in the chain of infection.", "संक्रमण की श्रृंखला की छह कड़ियाँ बताएँ।"),
      b("Match common illnesses to their route of spread.", "आम बीमारियों को उनके फैलने के रास्ते से मिलाएँ।"),
      b("Explain why antibiotics do not treat viral illness.", "एंटीबायोटिक वायरस की बीमारी का इलाज क्यों नहीं करते, समझाएँ।"),
    ],
    whyItMatters: b(
      "Most everyday prevention — handwashing, safe water, covering a cough, mosquito nets — works by breaking one link in this chain.",
      "रोज़ की ज़्यादातर रोकथाम — हाथ धोना, साफ़ पानी, खाँसी ढकना, मच्छरदानी — इस श्रृंखला की एक कड़ी तोड़कर काम करती है।",
    ),
    plain: [
      b(
        "Germs are tiny living things: bacteria, viruses, fungi and parasites. Not all cause disease, and the body normally keeps most of them out.",
        "कीटाणु सूक्ष्म जीव हैं: जीवाणु, विषाणु, कवक और परजीवी। सब बीमारी नहीं करते, और शरीर आमतौर पर ज़्यादातर को बाहर रखता है।",
      ),
      b(
        "Infection happens when a germ gets in, finds food and warmth, and multiplies faster than the body can clear it.",
        "संक्रमण तब होता है जब कीटाणु अंदर आकर भोजन और गर्माहट पाकर शरीर के साफ़ करने से तेज़ बढ़ने लगता है।",
      ),
    ],
    definition: b(
      "The chain of infection is: pathogen, reservoir, exit, transmission, entry, susceptible host. Breaking any link prevents spread.",
      "संक्रमण की श्रृंखला है: रोगाणु, भंडार, निकास, संचरण, प्रवेश, संवेदनशील मेज़बान। कोई भी कड़ी तोड़ने से फैलाव रुकता है।",
    ),
    anatomy: b(
      "Entry points include the nose, mouth, broken skin, insect bites and medical lines. The gut, lungs and skin are common reservoirs.",
      "प्रवेश के रास्ते हैं नाक, मुँह, टूटी त्वचा, कीड़े का काटना और मेडिकल लाइनें। आंत, फेफड़े और त्वचा आम भंडार हैं।",
    ),
    causes: [
      b("Crowding, poor ventilation, unsafe water and missed vaccines raise the chance of spread.", "भीड़, कम हवादार जगह, असुरक्षित पानी और छूटे टीके फैलाव का खतरा बढ़ाते हैं।"),
      b("Antibiotic misuse lets resistant bacteria survive and spread.", "एंटीबायोटिक का गलत उपयोग प्रतिरोधी जीवाणुओं को बचाकर फैलने देता है।"),
    ],
    symptoms: {
      common: [b("Fever and chills", "बुखार और ठंड लगना"), b("Cough, sore throat or loose stools", "खाँसी, गले में दर्द या दस्त")],
      lessCommon: [b("A wound that becomes red and warm", "घाव का लाल और गर्म होना")],
      serious: [b("Fever with fast breathing", "तेज़ साँस के साथ बुखार"), b("Confusion in an older adult", "वृद्ध व्यक्ति में भ्रम")],
      emergency: [b("Blue lips or gasping", "नीले होंठ या हाँफना"), b("A rash that does not fade under pressure with fever", "बुखार के साथ दबाने पर न मिटने वाला दाना")],
    },
    diagnosis: [
      b(
        "Clinicians use the story, examination and sometimes a sample (blood, urine, sputum or swab) to identify the germ.",
        "डॉक्टर बातचीत, जाँच और कभी-कभी नमूने (खून, पेशाब, बलगम या स्वैब) से कीटाणु पहचानते हैं।",
      ),
    ],
    treatment: [
      b(
        "Treatment targets the cause: antibiotics only for bacterial infection, antivirals for some viruses, and supportive care for many illnesses.",
        "इलाज कारण पर होता है: जीवाणु संक्रमण में ही एंटीबायोटिक, कुछ विषाणुओं में एंटीवायरल, और कई बीमारियों में सहायक देखभाल।",
      ),
    ],
    prevention: [
      b("Wash hands with soap and water before food and after the toilet.", "खाने से पहले और शौच के बाद साबुन-पानी से हाथ धोएँ।"),
      b("Drink safe water, cover a cough, and keep vaccines up to date.", "सुरक्षित पानी पिएँ, खाँसी ढकें और टीके समय पर लगवाएँ।"),
    ],
    doNow: [
      b("Rest, drink fluids and watch for warning signs.", "आराम करें, तरल पिएँ और चेतावनी संकेत देखें।"),
      b("Seek care if fever is high, lasts more than a few days, or comes with breathlessness or confusion.", "तेज़ बुखार, कुछ दिनों से ज़्यादा बुखार, या साँस फूलने या भ्रम के साथ बुखार में जाँच कराएँ।"),
    ],
    avoid: [
      b("Do not take antibiotics for a common cold.", "सामान्य सर्दी-जुकाम में एंटीबायोटिक न लें।"),
      b("Do not share leftover antibiotics with anyone.", "बची हुई एंटीबायोटिक किसी को न दें।"),
    ],
    scenario: {
      title: b("The shared water bottle", "साझा पानी की बोतल"),
      body: b(
        "Four children in a hostel share one bottle during a trip. Two days later, three have vomiting and loose stools. The likely route is contaminated water and hands.",
        "यात्रा में एक हॉस्टल के चार बच्चे एक बोतल साझा करते हैं। दो दिन बाद तीन को उल्टी और दस्त हैं। संभावित रास्ता दूषित पानी और हाथ हैं।",
      ),
      takeaway: b(
        "Clean water, separate bottles and handwashing break the same chain.",
        "साफ़ पानी, अलग बोतलें और हाथ धोना वही श्रृंखला तोड़ते हैं।",
      ),
    },
    terms: [
      { term: b("Pathogen", "रोगाणु"), meaning: b("A germ that can cause disease.", "बीमारी कर सकने वाला कीटाणु।") },
      { term: b("Incubation period", "उद्भवन काल"), meaning: b("The time between exposure and the first symptoms.", "संपर्क से पहले लक्षण तक का समय।") },
      { term: b("Antibiotic resistance", "एंटीबायोटिक प्रतिरोध"), meaning: b("When bacteria survive the drugs that used to kill them.", "जब जीवाणु उन दवाओं से बच जाते हैं जो पहले उन्हें मारती थीं।") },
    ],
    takeaways: [
      b("Break one link to stop spread.", "फैलाव रोकने के लिए एक कड़ी तोड़ें।"),
      b("Antibiotics do not treat viruses.", "एंटीबायोटिक विषाणु का इलाज नहीं करते।"),
      b("Taking antibiotics only when prescribed slows resistance.", "एंटीबायोटिक केवल पर्चे पर लेने से प्रतिरोध धीमा होता है।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "fill-in-term",
        prompt: b("The time between exposure to a germ and the first symptoms is the ______ period.", "कीटाणु के संपर्क और पहले लक्षण के बीच के समय को ______ काल कहते हैं।"),
        accepted: ["incubation", "incubation period", "inkubation", "inkubeshun"],
        explanation: b(
          "The incubation period explains why someone can feel well for days and still be infected.",
          "उद्भवन काल बताता है कि कोई कई दिन ठीक क्यों महसूस कर सकता है और फिर भी संक्रमित हो।",
        ),
        difficulty: 2,
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which illness do antibiotics treat?", "एंटीबायोटिक किस बीमारी का इलाज करते हैं?"),
        options: [b("A bacterial wound infection", "जीवाणु से घाव का संक्रमण"), b("A common cold", "सामान्य सर्दी"), b("Influenza", "इन्फ्लुएंज़ा"), b("Chickenpox", "चेचक")],
        answer: 0,
        explanation: b(
          "Antibiotics act on bacteria, not viruses. A wound infection is usually bacterial.",
          "एंटीबायोटिक जीवाणुओं पर काम करते हैं, विषाणुओं पर नहीं। घाव का संक्रमण आमतौर पर जीवाणु से होता है।",
        ),
        difficulty: 1,
      },
      {
        id: "q3",
        kind: "sequence",
        prompt: b("Order the chain of infection.", "संक्रमण की श्रृंखला को क्रम में रखें।"),
        items: [b("Pathogen", "रोगाणु"), b("Reservoir", "भंडार"), b("Exit", "निकास"), b("Transmission", "संचरण"), b("Entry", "प्रवेश"), b("Susceptible host", "संवेदनशील मेज़बान")],
        explanation: b("Breaking any link stops the chain.", "कोई भी कड़ी तोड़ने से श्रृंखला रुक जाती है।"),
        difficulty: 2,
      },
      {
        id: "q4",
        kind: "true-false",
        prompt: b("Stopping antibiotics early because you feel better can help bacteria become resistant.", "बेहतर महसूस होने पर एंटीबायोटिक बीच में छोड़ना जीवाणुओं को प्रतिरोधी बनने में मदद कर सकता है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 0,
        explanation: b("Surviving bacteria can multiply and pass on resistance. Follow the prescribed course unless a clinician tells you to stop.", "बचे हुए जीवाणु बढ़कर प्रतिरोध आगे दे सकते हैं। डॉक्टर के कहने तक पूरा कोर्स करें।"),
        difficulty: 2,
      },
    ],
    sourceIds: ["ncdc-india", "nhs-antibiotics", "who-emergency-care"],
    tags: ["infection", "germ", "bacteria", "virus", "sankraman", "संक्रमण"],
    readingMinutes: 6,
  },

  {
    id: "immune-response",
    moduleId: "m10",
    title: b("Immunity, inflammation and allergy", "प्रतिरक्षा, सूजन और एलर्जी"),
    summary: b(
      "The immune system defends the body, remembers past invaders and sometimes overreacts.",
      "प्रतिरक्षा तंत्र शरीर की रक्षा करता है, पुराने हमलावरों को याद रखता है और कभी-कभी ज़्यादा प्रतिक्रिया देता है।",
    ),
    objectives: [
      b("Separate innate from adaptive immunity.", "जन्मजात और अनुकूली प्रतिरक्षा में अंतर बताएँ।"),
      b("List the four classic signs of inflammation.", "सूजन के चार पारंपरिक संकेत बताएँ।"),
      b("Recognise anaphylaxis as an emergency.", "एनाफिलैक्सिस को आपातकाल के रूप में पहचानें।"),
    ],
    whyItMatters: b(
      "Inflammation is helpful in small amounts and dangerous when it becomes whole-body. Allergy can go from a rash to a blocked airway in minutes.",
      "सूजन थोड़ी मात्रा में मददगार और पूरे शरीर में फैलने पर खतरनाक है। एलर्जी मिनटों में दाने से बंद वायुमार्ग तक पहुँच सकती है।",
    ),
    plain: [
      b(
        "Innate immunity is the fast, general response: skin, mucus, and white cells that attack anything foreign.",
        "जन्मजात प्रतिरक्षा तेज़ और सामान्य प्रतिक्रिया है: त्वचा, बलगम और श्वेत कोशिकाएँ जो हर बाहरी चीज़ पर हमला करती हैं।",
      ),
      b(
        "Adaptive immunity is slower and precise. It makes antibodies against one specific germ and remembers it.",
        "अनुकूली प्रतिरक्षा धीमी और सटीक है। यह एक खास कीटाणु के खिलाफ एंटीबॉडी बनाती है और उसे याद रखती है।",
      ),
      b(
        "Allergy is the same machinery reacting to something harmless, such as pollen, a food or a medicine.",
        "एलर्जी वही तंत्र है जो किसी हानिरहित चीज़ पर प्रतिक्रिया करता है, जैसे पराग, भोजन या दवा।",
      ),
    ],
    definition: b(
      "Inflammation is the local response to injury or infection: redness, heat, swelling and pain. Sepsis is a dangerous whole-body response to infection.",
      "सूजन चोट या संक्रमण की स्थानीय प्रतिक्रिया है: लालिमा, गर्माहट, सूजन और दर्द। सेप्सिस संक्रमण की खतरनाक पूरे शरीर की प्रतिक्रिया है।",
    ),
    anatomy: b(
      "White blood cells travel in blood and lymph. Lymph nodes, the spleen and the thymus help coordinate the response.",
      "श्वेत रक्त कोशिकाएँ खून और लसीका में चलती हैं। लसीका ग्रंथियाँ, प्लीहा और थाइमस प्रतिक्रिया को समन्वित करते हैं।",
    ),
    causes: [
      b("Infection, injury, burns and autoimmune disease can all trigger inflammation.", "संक्रमण, चोट, जलन और ऑटोइम्यून रोग सब सूजन पैदा कर सकते हैं।"),
      b("Vaccines train adaptive immunity without causing the disease.", "टीके बीमारी पैदा किए बिना अनुकूली प्रतिरक्षा को प्रशिक्षित करते हैं।"),
    ],
    symptoms: {
      common: [b("Redness, warmth, swelling and pain", "लालिमा, गर्माहट, सूजन और दर्द"), b("Mild fever after a vaccine", "टीके के बाद हल्का बुखार")],
      lessCommon: [b("Itchy rash or sneezing", "खुजली वाले दाने या छींक")],
      serious: [b("Hives spreading with vomiting", "उल्टी के साथ फैलते पित्ती"), b("Wheezing after a food or sting", "भोजन या डंक के बाद घरघराहट")],
      emergency: [b("Swelling of lips or tongue with difficulty breathing", "साँस लेने में कठिनाई के साथ होंठ या जीभ की सूजन"), b("Collapse after a sting or injection", "डंक या इंजेक्शन के बाद गिरना")],
    },
    diagnosis: [
      b("Allergy history, examination and sometimes skin or blood tests identify triggers.", "एलर्जी का इतिहास, जाँच और कभी-कभी त्वचा या खून की जाँच कारण पहचानती है।"),
    ],
    treatment: [
      b("Treatment depends on severity: antihistamines for mild allergy, adrenaline for anaphylaxis, and immune medicines for autoimmune disease.", "इलाज गंभीरता पर निर्भर है: हल्की एलर्जी में एंटीहिस्टामिन, एनाफिलैक्सिस में एड्रेनालिन, और ऑटोइम्यून रोग में प्रतिरक्षा दवाएँ।"),
    ],
    prevention: [
      b("Avoid known triggers and carry prescribed emergency medicine if one is provided.", "ज्ञात कारणों से बचें और अगर दी गई हो तो आपातकालीन दवा साथ रखें।"),
      b("Keep vaccines up to date.", "टीके समय पर लगवाएँ।"),
    ],
    doNow: [
      b("For lip or tongue swelling, breathing trouble or collapse, call emergency help and use prescribed adrenaline if available.", "होंठ-जीभ की सूजन, साँस की तकलीफ़ या गिरने पर आपातकालीन मदद बुलाएँ और दी गई एड्रेनालिन हो तो दें।"),
    ],
    avoid: [
      b("Do not wait for an antihistamine to work when the airway is swelling.", "वायुमार्ग सूज रहा हो तो एंटीहिस्टामिन के असर का इंतज़ार न करें।"),
    ],
    scenario: {
      title: b("Hives after a meal", "खाने के बाद पित्ती"),
      body: b(
        "Ten minutes after peanuts, a teenager has spreading hives, a hoarse voice and wheezing. This is anaphylaxis until proven otherwise.",
        "मूँगफली के दस मिनट बाद एक किशोर को फैलती पित्ती, भारी आवाज़ और घरघराहट है। इसे तब तक एनाफिलैक्सिस मानें जब तक उल्टा साबित न हो।",
      ),
      takeaway: b("Airway swelling plus a known trigger is an emergency, not a rash to watch.", "वायुमार्ग की सूजन और ज्ञात कारण आपातकाल है, देखने लायक दाना नहीं।"),
    },
    terms: [
      { term: b("Antibody", "एंटीबॉडी"), meaning: b("A protein that targets one specific germ.", "एक खास कीटाणु को पहचानने वाला प्रोटीन।") },
      { term: b("Anaphylaxis", "एनाफिलैक्सिस"), meaning: b("A severe, fast, whole-body allergic reaction.", "तेज़, गंभीर, पूरे शरीर की एलर्जी प्रतिक्रिया।") },
      { term: b("Vaccine", "टीका"), meaning: b("A safe exposure that trains the immune system to remember a germ.", "सुरक्षित संपर्क जो प्रतिरक्षा तंत्र को कीटाणु याद रखना सिखाता है।") },
    ],
    takeaways: [
      b("Inflammation is local; sepsis is whole-body.", "सूजन स्थानीय है; सेप्सिस पूरे शरीर की।"),
      b("Anaphylaxis needs emergency help and adrenaline.", "एनाफिलैक्सिस में आपातकालीन मदद और एड्रेनालिन चाहिए।"),
      b("Vaccines build memory without causing the disease.", "टीके बीमारी पैदा किए बिना याद बनाते हैं।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-answer",
        prompt: b("Which are classic signs of inflammation? Select all that apply.", "सूजन के पारंपरिक संकेत कौन हैं? सभी चुनें।"),
        options: [b("Redness", "लालिमा"), b("Heat", "गर्माहट"), b("Swelling", "सूजन"), b("Pain", "दर्द"), b("Bleeding", "खून बहना")],
        answers: [0, 1, 2, 3],
        explanation: b("Redness, heat, swelling and pain are the four classic signs. Bleeding is a separate event.", "लालिमा, गर्माहट, सूजन और दर्द चार पारंपरिक संकेत हैं। खून बहना अलग घटना है।"),
        difficulty: 1,
      },
      {
        id: "q2",
        kind: "match",
        prompt: b("Match each term with its meaning.", "हर शब्द को उसके अर्थ से मिलाएँ।"),
        pairs: [
          { left: b("Innate immunity", "जन्मजात प्रतिरक्षा"), right: b("Fast, general defence", "तेज़, सामान्य रक्षा") },
          { left: b("Adaptive immunity", "अनुकूली प्रतिरक्षा"), right: b("Targeted and remembered", "सटीक और याद रखने वाली") },
          { left: b("Allergy", "एलर्जी"), right: b("Reaction to a harmless trigger", "हानिरहित कारण पर प्रतिक्रिया") },
        ],
        explanation: b("All three use the same cells differently; only allergy targets something harmless.", "तीनों एक ही कोशिकाओं का अलग तरह से उपयोग करते हैं; केवल एलर्जी हानिरहित चीज़ पर होती है।"),
        difficulty: 2,
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("A vaccine can prevent disease by training the immune system without causing the disease.", "टीका बीमारी पैदा किए बिना प्रतिरक्षा तंत्र को सिखाकर बीमारी रोक सकता है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 0,
        explanation: b("That is the principle of vaccination: a safe exposure that builds memory.", "यही टीकाकरण का सिद्धांत है: सुरक्षित संपर्क जो याद बनाता है।"),
        difficulty: 1,
      },
      {
        id: "q4",
        kind: "rapid-check",
        prompt: b("After a wasp sting, the throat feels tight and the voice is hoarse. What is the priority?", "ततैया के डंक के बाद गला कसता है और आवाज़ भारी है। प्राथमिकता क्या है?"),
        options: [b("Call 112 and use the person's adrenaline auto-injector if prescribed", "112 पर कॉल करें और यदि लिखा हो तो व्यक्ति का एड्रेनालिन ऑटो-इंजेक्टर दें"), b("Apply toothpaste to the sting", "डंक पर टूथपेस्ट लगाएँ"), b("Wait to see if it settles", "देखें कि ठीक होता है या नहीं"), b("Give a large meal", "भरपेट खाना दें")],
        answer: 0,
        explanation: b("Airway swelling is anaphylaxis: emergency help first. A prescribed auto-injector is used as directed while waiting.", "वायुमार्ग की सूजन एनाफिलैक्सिस है: पहले आपातकालीन मदद। इंतज़ार में लिखा हुआ ऑटो-इंजेक्टर निर्देश के अनुसार दें।"),
        difficulty: 3,
      },
    ],
    sourceIds: ["who-emergency-care", "medlineplus", "nhs-conditions"],
    tags: ["immunity", "inflammation", "allergy", "anaphylaxis", "rog pratirodhak", "प्रतिरक्षा"],
    readingMinutes: 6,
  },

  {
    id: "evidence-literacy",
    moduleId: "m24",
    title: b("How to read a health claim", "स्वास्थ्य दावे को कैसे पढ़ें"),
    summary: b(
      "A confident claim is not evidence. Good evidence names its source, its size and its uncertainty.",
      "भरोसेमंद दावा साक्ष्य नहीं है। अच्छा साक्ष्य अपना स्रोत, आकार और अनिश्चितता बताता है।",
    ),
    objectives: [
      b("Distinguish correlation from causation.", "सहसंबंध और कारण में अंतर करें।"),
      b("Recognise warning signs of a misleading claim.", "भ्रामक दावे के चेतावनी संकेत पहचानें।"),
      b("Explain why one study rarely settles a question.", "एक अध्ययन एक सवाल का जवाब क्यों नहीं देता, समझाएँ।"),
    ],
    whyItMatters: b(
      "Health misinformation delays real treatment and can cause direct harm. Reading evidence is a safety skill.",
      "स्वास्थ्य की गलत जानकारी असली इलाज में देरी करती है और सीधा नुकसान कर सकती है। साक्ष्य पढ़ना एक सुरक्षा कौशल है।",
    ),
    plain: [
      b(
        "Two things happening together does not mean one caused the other. Ice-cream sales and drowning both rise in summer.",
        "दो चीज़ें साथ होना यह नहीं कहता कि एक ने दूसरी को किया। गर्मियों में आइसक्रीम और डूबने दोनों बढ़ते हैं।",
      ),
      b(
        "A single small study is a hint, not a rule. Repeated, larger and independent studies build confidence.",
        "एक छोटा अध्ययन संकेत है, नियम नहीं। दोहराए गए, बड़े और स्वतंत्र अध्ययन भरोसा बनाते हैं।",
      ),
      b(
        "Words like 'miracle', 'secret' and 'doctors hate this' are marketing, not evidence.",
        "'चमत्कार', 'गुप्त' और 'डॉक्टर यह नहीं चाहते' जैसे शब्द विज्ञापन हैं, साक्ष्य नहीं।",
      ),
    ],
    definition: b(
      "Evidence-based medicine combines the best available research, clinical judgement and the person's own values and situation.",
      "साक्ष्य-आधारित चिकित्सा सर्वोत्तम उपलब्ध शोध, चिकित्सकीय निर्णय और व्यक्ति के मूल्यों तथा स्थिति को जोड़ती है।",
    ),
    anatomy: b(
      "There is no anatomy here; the subject is method. Randomisation, blinding and a control group reduce bias.",
      "यहाँ एनाटॉमी नहीं है; विषय विधि है। यादृच्छिकरण, ब्लाइंडिंग और नियंत्रण समूह पूर्वाग्रह कम करते हैं।",
    ),
    causes: [
      b("Small samples, conflicts of interest and selective reporting create false confidence.", "छोटे नमूने, हितों का टकराव और चुनिंदा रिपोर्टिंग झूठा भरोसा बनाते हैं।"),
      b("Social media rewards certainty and speed over accuracy.", "सोशल मीडिया सटीकता से ज़्यादा दावे और तेज़ी को इनाम देता है।"),
    ],
    symptoms: {
      common: [b("A claim with no named source", "बिना स्रोत वाला दावा"), b("A promise of a quick cure", "तेज़ इलाज का वादा")],
      lessCommon: [b("Testimonials instead of data", "आँकड़ों के बजाय लोगों के अनुभव")],
      serious: [b("Advice to stop prescribed treatment", "लिखी हुई दवा बंद करने की सलाह"), b("A product sold only by one seller", "सिर्फ़ एक विक्रेता से मिलने वाला उत्पाद")],
      emergency: [b("Advice to delay emergency care", "आपातकालीन इलाज में देरी की सलाह")],
    },
    diagnosis: [
      b("Ask: who says this, based on what study, in how many people, and who paid for it?", "पूछें: कौन कह रहा है, किस अध्ययन के आधार पर, कितने लोगों में, और पैसा किसने दिया?"),
    ],
    treatment: [
      b("Bring the claim to a qualified clinician rather than acting on it alone.", "दावे पर अकेले अमल करने के बजाय योग्य डॉक्टर से पूछें।"),
    ],
    prevention: [
      b("Prefer official health sources and check the date of the guidance.", "आधिकारिक स्वास्थ्य स्रोत पसंद करें और सलाह की तारीख देखें।"),
    ],
    doNow: [
      b("Check whether a second, independent source says the same thing.", "देखें कि कोई दूसरा, स्वतंत्र स्रोत भी वही कहता है या नहीं।"),
    ],
    avoid: [
      b("Do not stop a prescribed medicine because of a video.", "किसी वीडियो के कारण लिखी दवा बंद न करें।"),
      b("Do not share a claim you have not checked.", "बिना जाँचा दावा साझा न करें।"),
    ],
    scenario: {
      title: b("The miracle powder", "चमत्कारी पाउडर"),
      body: b(
        "A relative offers a powder that 'cures diabetes in 30 days' and advises stopping insulin. The claim names no study and asks the person to stop prescribed treatment.",
        "एक रिश्तेदार ऐसा पाउडर देते हैं जो '30 दिन में मधुमेह ठीक' करता है और इंसुलिन बंद करने को कहते हैं। दावे में कोई अध्ययन नहीं और लिखी दवा बंद करने की सलाह है।",
      ),
      takeaway: b(
        "A claim that asks you to stop treatment is the most dangerous kind. Ask the clinician first.",
        "जो दावा इलाज बंद करने को कहे वह सबसे खतरनाक है। पहले डॉक्टर से पूछें।",
      ),
    },
    terms: [
      { term: b("Correlation", "सहसंबंध"), meaning: b("Two things changing together, without proof of cause.", "दो चीज़ें साथ बदलना, कारण का सबूत बिना।") },
      { term: b("Placebo", "प्लेसिबो"), meaning: b("A treatment with no active ingredient, used for comparison.", "बिना सक्रिय तत्व वाला उपचार, तुलना के लिए।") },
      { term: b("Double-blind", "दोहरा गुप्त"), meaning: b("Neither participant nor researcher knows the assignment.", "न प्रतिभागी न शोधकर्ता को पता हो कि कौन किस समूह में है।") },
    ],
    takeaways: [
      b("Correlation is not causation.", "सहसंबंध कारण नहीं है।"),
      b("Check the source, the size and the date.", "स्रोत, आकार और तारीख जाँचें।"),
      b("A single study is a clue, not a conclusion.", "एक अकेला अध्ययन सुराग है, निष्कर्ष नहीं।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "rapid-check",
        prompt: b("A headline says 'coffee drinkers live longer'. What can you conclude?", "शीर्षक कहता है 'कॉफ़ी पीने वाले ज़्यादा जीते हैं'। आप क्या निष्कर्ष निकाल सकते हैं?"),
        options: [b("Coffee may be linked to longer life, but cause is unproven", "कॉफ़ी लंबी उम्र से जुड़ी हो सकती है, पर कारण साबित नहीं"), b("Coffee definitely causes longer life", "कॉफ़ी निश्चित रूप से लंबी उम्र का कारण है"), b("Coffee is dangerous", "कॉफ़ी खतरनाक है"), b("The study proves nothing at all", "अध्ययन कुछ साबित नहीं करता")],
        answer: 0,
        explanation: b("A link is a starting point. Only controlled studies can support a causal claim.", "संबंध शुरुआत है। कारण का दावा केवल नियंत्रित अध्ययन से बनता है।"),
        difficulty: 2,
      },
      {
        id: "q2",
        kind: "multiple-answer",
        prompt: b("Which make a health claim more trustworthy? Select all that apply.", "कौन से बातें स्वास्थ्य दावे को ज़्यादा भरोसेमंद बनाती हैं? सभी चुनें।"),
        options: [b("A named study and sample size", "नामित अध्ययन और नमूने का आकार"), b("A publication date", "प्रकाशन की तारीख"), b("An independent second source", "स्वतंत्र दूसरा स्रोत"), b("A celebrity endorsement", "सेलिब्रिटी का समर्थन")],
        answers: [0, 1, 2],
        explanation: b("Evidence, recency and independence matter. Celebrity status is not evidence.", "साक्ष्य, नई जानकारी और स्वतंत्रता मायने रखते हैं। सेलिब्रिटी होना साक्ष्य नहीं है।"),
        difficulty: 2,
      },
      {
        id: "q3",
        kind: "fill-in-term",
        prompt: b("A trial where neither participants nor researchers know who gets the treatment is called ______.", "जिस परीक्षण में न प्रतिभागी न शोधकर्ता जानते हैं कि किसे दवा मिली, उसे ______ कहते हैं।"),
        accepted: ["double blind", "double-blind", "doubleblind"],
        explanation: b("Double-blinding reduces bias from expectations on both sides.", "दोहरी ब्लाइंडिंग दोनों तरफ़ की अपेक्षाओं से पूर्वाग्रह कम करती है।"),
        difficulty: 3,
      },
      {
        id: "q4",
        kind: "match",
        prompt: b("Match each term with what it means.", "हर शब्द को उसके अर्थ से मिलाएँ।"),
        pairs: [
          { left: b("Correlation", "सहसंबंध"), right: b("Two things move together", "दो चीज़ें साथ बदलती हैं") },
          { left: b("Placebo", "प्लेसिबो"), right: b("An inactive comparison treatment", "बिना सक्रिय तत्व वाला तुलनात्मक उपचार") },
          { left: b("Peer review", "समीक्षा"), right: b("Checking by independent experts", "स्वतंत्र विशेषज्ञों द्वारा जाँच") },
        ],
        explanation: b("These three ideas decide how much weight a health claim deserves.", "ये तीन विचार तय करते हैं कि स्वास्थ्य दावे को कितना महत्व दें।"),
        difficulty: 2,
      },
    ],
    sourceIds: ["medlineplus", "icmr", "who-emergency-care"],
    tags: ["evidence", "research", "myth", "misinformation", "saksya", "साक्ष्य", "भ्रांति"],
    readingMinutes: 6,
  },

  {
    id: "emergency-recognition",
    moduleId: "m12",
    title: b("Is this an emergency?", "क्या यह आपातकाल है?"),
    summary: b(
      "Some signs mean call emergency help immediately, even if the person says they are fine.",
      "कुछ संकेतों का अर्थ है तुरंत आपातकालीन मदद बुलाएँ, चाहे व्यक्ति कहे कि वे ठीक हैं।",
    ),
    objectives: [
      b("Recognise the time-critical warning signs.", "समय-संवेदनशील चेतावनी संकेत पहचानें।"),
      b("Use India's 112 and 108 correctly.", "भारत के 112 और 108 का सही उपयोग करें।"),
      b("Give a clear handover to the dispatcher.", "डिस्पैचर को स्पष्ट जानकारी दें।"),
    ],
    whyItMatters: b(
      "Minutes matter in stroke, cardiac arrest, severe bleeding and anaphylaxis. Recognition is the step that starts everything else.",
      "स्ट्रोक, हृदय रुकने, गंभीर रक्तस्राव और एनाफिलैक्सिस में मिनट मायने रखते हैं। पहचान वह कदम है जो बाकी सब शुरू करता है।",
    ),
    plain: [
      b(
        "If someone is not breathing normally, is unresponsive, is bleeding heavily, or has sudden weakness or face drooping, call for emergency help now.",
        "अगर कोई सामान्य साँस नहीं ले रहा, बेहोश है, बहुत खून बह रहा है, या अचानक कमज़ोरी या चेहरा लटक रहा है, तो अभी आपातकालीन मदद बुलाएँ।",
      ),
      b(
        "In India, 112 is the all-emergency number. 108 is ambulance service in many states; availability varies, so 112 is the safe first call.",
        "भारत में 112 सभी आपातकालीन सेवाओं का नंबर है। 108 कई राज्यों में एम्बुलेंस सेवा है; उपलब्धता बदलती है, इसलिए 112 पहला सुरक्षित कॉल है।",
      ),
    ],
    definition: b(
      "An emergency is a condition where delay risks death or serious harm. It is defined by the pattern of signs, not by how calm the person appears.",
      "आपातकाल वह स्थिति है जिसमें देरी से मृत्यु या गंभीर नुकसान का खतरा है। यह संकेतों के पैटर्न से तय होता है, व्यक्ति कितना शांत दिखता है इससे नहीं।",
    ),
    anatomy: b(
      "The brain, heart and lungs tolerate interruption of oxygen for only minutes. That is why breathing and circulation lead every assessment.",
      "मस्तिष्क, हृदय और फेफड़े ऑक्सीजन बंद होने को कुछ ही मिनट सहते हैं। इसीलिए साँस और संचार हर जाँच में पहले आते हैं।",
    ),
    causes: [
      b("Heart attack, stroke, severe infection, major bleeding, airway obstruction, seizure and severe allergy are common causes.", "दिल का दौरा, स्ट्रोक, गंभीर संक्रमण, भारी रक्तस्राव, वायुमार्ग रुकावट, दौरा और गंभीर एलर्जी आम कारण हैं।"),
    ],
    symptoms: {
      common: [b("Sudden severe pain", "अचानक तेज़ दर्द"), b("Fast or laboured breathing", "तेज़ या कठिन साँस")],
      lessCommon: [b("Sudden confusion", "अचानक भ्रम")],
      serious: [b("Face drooping or arm weakness", "चेहरा लटकना या बाँह की कमज़ोरी"), b("Speech that is slurred or absent", "लड़खड़ाती या बंद बोली"), b("Bleeding that soaks a cloth", "कपड़ा भिगोने वाला रक्तस्राव")],
      emergency: [b("Not breathing normally", "सामान्य साँस न लेना"), b("Unresponsive", "बेहोश"), b("Seizure lasting more than five minutes", "पाँच मिनट से ज़्यादा दौरा")],
    },
    diagnosis: [
      b("At home, recognition replaces diagnosis. The question is not 'what is it?' but 'is this time-critical?'", "घर पर पहचान निदान की जगह लेती है। सवाल 'क्या है?' नहीं, 'क्या यह समय-संवेदनशील है?' है।"),
    ],
    treatment: [
      b("Emergency services bring oxygen, monitoring, medicines and transport. The civilian's job is to call early and keep the person safe.", "आपातकालीन सेवाएँ ऑक्सीजन, निगरानी, दवाएँ और परिवहन लाती हैं। नागरिक का काम जल्दी कॉल करना और व्यक्ति को सुरक्षित रखना है।"),
    ],
    prevention: [
      b("Know your local emergency numbers and the nearest hospital before you need them.", "ज़रूरत से पहले अपने स्थानीय आपातकालीन नंबर और नज़दीकी अस्पताल जानें।"),
    ],
    doNow: [
      b("Call 112, give the location, the person's condition and your number.", "112 पर कॉल करें, जगह, व्यक्ति की स्थिति और अपना नंबर बताएँ।"),
      b("Stay with the person and follow the dispatcher's instructions.", "व्यक्ति के साथ रहें और डिस्पैचर के निर्देश मानें।"),
    ],
    avoid: [
      b("Do not drive yourself if you may be the patient.", "अगर आप मरीज़ हो सकते हैं तो खुद गाड़ी न चलाएँ।"),
      b("Do not wait to see if stroke symptoms pass.", "स्ट्रोक के लक्षण ठीक होते हैं या नहीं, इसका इंतज़ार न करें।"),
    ],
    scenario: {
      title: b("Sudden slurred speech", "अचानक लड़खड़ाती बोली"),
      body: b(
        "At dinner, a man's speech becomes slurred and his right hand cannot hold a glass. His family wants to wait until morning.",
        "रात के खाने में एक व्यक्ति की बोली लड़खड़ाने लगती है और दायाँ हाथ गिलास नहीं पकड़ पाता। परिवार सुबह तक इंतज़ार करना चाहता है।",
      ),
      takeaway: b("Sudden face, arm or speech change is a stroke until proven otherwise. Call 112 now.", "अचानक चेहरे, बाँह या बोली में बदलाव स्ट्रोक है जब तक उल्टा साबित न हो। अभी 112 पर कॉल करें।"),
    },
    terms: [
      { term: b("Time-critical", "समय-संवेदनशील"), meaning: b("A condition where delay causes serious harm.", "वह स्थिति जिसमें देरी गंभीर नुकसान करती है।") },
      { term: b("Dispatcher", "डिस्पैचर"), meaning: b("The person who answers the emergency call and sends help.", "आपातकालीन कॉल लेकर मदद भेजने वाला व्यक्ति।") },
      { term: b("FAST", "फास्ट"), meaning: b("Face, Arm, Speech, Time: the stroke check.", "चेहरा, बाँह, बोली, समय: स्ट्रोक की जाँच।") },
    ],
    takeaways: [
      b("112 first; 108 ambulance where available.", "पहले 112; जहाँ उपलब्ध हो 108 एम्बुलेंस।"),
      b("Call early rather than watching and waiting.", "देखते-इंतज़ार करने के बजाय जल्दी कॉल करें।"),
      b("Say the exact location and what changed first.", "सटीक जगह और पहले क्या बदला, यह स्पष्ट बताएँ।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "rapid-check",
        prompt: b("Someone's face droops and their speech is slurred. What is the first action?", "किसी का चेहरा लटक रहा है और बोली लड़खड़ा रही है। पहला कदम क्या है?"),
        options: [b("Call 112 immediately", "तुरंत 112 पर कॉल करें"), b("Give water", "पानी दें"), b("Wait an hour", "एक घंटा रुकें"), b("Massage the arm", "बाँह की मालिश करें")],
        answer: 0,
        explanation: b("Stroke treatment is time-critical. Calling first starts the chain of care.", "स्ट्रोक का इलाज समय-संवेदनशील है। पहले कॉल करना देखभाल शुरू करता है।"),
        difficulty: 1,
      },
      {
        id: "q2",
        kind: "multiple-answer",
        prompt: b("Which signs mean call for emergency help now? Select all that apply.", "कौन से संकेत तुरंत आपातकालीन मदद बुलाने का मतलब हैं? सभी चुनें।"),
        options: [b("Not breathing normally", "सामान्य साँस न लेना"), b("Heavy bleeding that will not stop", "न रुकने वाला भारी रक्तस्राव"), b("Sudden arm weakness", "अचानक बाँह की कमज़ोरी"), b("Mild tiredness after work", "काम के बाद हल्की थकान")],
        answers: [0, 1, 2],
        explanation: b("Airway, bleeding and sudden neurological change are time-critical. Ordinary tiredness is not.", "वायुमार्ग, रक्तस्राव और अचानक तंत्रिका बदलाव समय-संवेदनशील हैं। साधारण थकान नहीं।"),
        difficulty: 1,
      },
      {
        id: "q3",
        kind: "scenario",
        prompt: b("A seizure stops after two minutes. The person is confused but breathing. What next?", "दौरा दो मिनट में रुक जाता है। व्यक्ति भ्रमित है पर साँस ले रहा है। अब क्या?"),
        options: [b("Keep them safe on their side and get medical advice", "उन्हें करवट पर सुरक्षित रखें और डॉक्टरी सलाह लें"), b("Hold them down", "उन्हें दबाकर पकड़ें"), b("Put a spoon in the mouth", "मुँह में चम्मच डालें"), b("Give them water immediately", "तुरंत पानी दें")],
        answer: 0,
        explanation: b("After a seizure, protect the airway by rolling them onto their side and seek advice. Do not restrain or put anything in the mouth.", "दौरे के बाद करवट पर लिटाकर वायुमार्ग बचाएँ और सलाह लें। पकड़ें नहीं और मुँह में कुछ न डालें।"),
        difficulty: 2,
      },
      {
        id: "q4",
        kind: "fill-in-term",
        prompt: b("The stroke check uses the letters F-A-S-T, where T stands for ______.", "स्ट्रोक जाँच में F-A-S-T अक्षर हैं, जिनमें T का अर्थ ______ है।"),
        accepted: ["time", "samay", "टाइम", "समय"],
        explanation: b("Time matters because stroke treatment is counted in minutes.", "समय मायने रखता है क्योंकि स्ट्रोक का इलाज मिनटों में गिना जाता है।"),
        difficulty: 2,
      },
    ],
    sourceIds: ["erss-112", "who-emergency-care", "indian-red-cross"],
    tags: ["emergency", "112", "108", "stroke", "aapatkal", "आपातकाल"],
    emergencyTopic: true,
    readingMinutes: 6,
  },

  {
    id: "first-aid-foundations",
    moduleId: "m13",
    title: b("First aid foundations", "प्राथमिक चिकित्सा की नींव"),
    summary: b(
      "Safety, consent, calling for help and a clear handover come before any technique.",
      "किसी भी तकनीक से पहले सुरक्षा, सहमति, मदद बुलाना और स्पष्ट जानकारी देना आता है।",
    ),
    objectives: [
      b("Check scene safety before helping.", "मदद से पहले जगह की सुरक्षा जाँचें।"),
      b("Ask for consent when the person is responsive.", "होश में व्यक्ति से सहमति लें।"),
      b("Give a structured handover to emergency services.", "आपातकालीन सेवा को क्रमबद्ध जानकारी दें।"),
    ],
    whyItMatters: b(
      "A helper who becomes a second casualty makes everything worse. Scene safety and a clear call save more lives than improvised technique.",
      "जो मददगार खुद दूसरा मरीज़ बन जाए, वह सब बिगाड़ देता है। जगह की सुरक्षा और स्पष्ट कॉल अनुमानित तकनीक से ज़्यादा जान बचाते हैं।",
    ),
    plain: [
      b(
        "Before touching anyone, look for traffic, fire, electricity, water or violence. If the scene is unsafe, stay back and call for help.",
        "किसी को छूने से पहले गाड़ी, आग, बिजली, पानी या हिंसा देखें। जगह असुरक्षित हो तो दूर रहें और मदद बुलाएँ।",
      ),
      b(
        "If the person is awake, say who you are and ask if you may help. If they are unresponsive, act and call emergency help.",
        "अगर व्यक्ति होश में है, अपना परिचय दें और मदद की अनुमति माँगें। बेहोश हो तो कदम उठाएँ और आपातकालीन मदद बुलाएँ।",
      ),
    ],
    definition: b(
      "First aid is immediate, temporary care given by a bystander until professional help arrives. It is not diagnosis or definitive treatment.",
      "प्राथमिक चिकित्सा पेशेवर मदद आने तक राहगीर द्वारा दी गई तत्काल, अस्थायी देखभाल है। यह निदान या पक्का इलाज नहीं है।",
    ),
    anatomy: b(
      "Airway, breathing and circulation are checked first because they fail fastest. Disability (consciousness) and exposure follow.",
      "वायुमार्ग, साँस और संचार पहले जाँचे जाते हैं क्योंकि ये सबसे तेज़ी से बिगड़ते हैं। फिर चेतना और शरीर का पूरा निरीक्षण।",
    ),
    causes: [
      b("Road collisions, falls, burns, choking, drowning and sudden illness are common first-aid situations.", "सड़क दुर्घटना, गिरना, जलना, दम घुटना, डूबना और अचानक बीमारी आम प्राथमिक चिकित्सा स्थितियाँ हैं।"),
    ],
    symptoms: {
      common: [b("Bleeding or bruising", "खून बहना या नील"), b("Pain and swelling", "दर्द और सूजन")],
      lessCommon: [b("Dizziness after a fall", "गिरने के बाद चक्कर")],
      serious: [b("Confusion or repeated vomiting after a head injury", "सिर की चोट के बाद भ्रम या बार-बार उल्टी"), b("A limb that looks bent or cannot bear weight", "मुड़ा हुआ अंग या जिस पर वज़न न पड़े")],
      emergency: [b("Not breathing", "साँस न लेना"), b("Heavy bleeding", "भारी रक्तस्राव"), b("Unconsciousness", "बेहोशी")],
    },
    diagnosis: [
      b("In first aid you observe and report; you do not diagnose. Note what you saw, what you did and when.", "प्राथमिक चिकित्सा में आप देखते और बताते हैं; निदान नहीं करते। लिखें कि क्या देखा, क्या किया और कब।"),
    ],
    treatment: [
      b("Keep the person warm, still and safe; control visible bleeding; do not move a suspected spinal injury unless there is immediate danger.", "व्यक्ति को गर्म, स्थिर और सुरक्षित रखें; दिखने वाला रक्तस्राव रोकें; तत्काल खतरा न हो तो रीढ़ की संभावित चोट को हिलाएँ नहीं।"),
    ],
    prevention: [
      b("Keep a basic kit, know the emergency numbers and learn first aid from a certified trainer.", "बुनियादी किट रखें, आपातकालीन नंबर जानें और प्रमाणित प्रशिक्षक से प्राथमिक चिकित्सा सीखें।"),
    ],
    doNow: [
      b("Make the scene safe, call 112, and stay with the person.", "जगह सुरक्षित करें, 112 पर कॉल करें और व्यक्ति के साथ रहें।"),
    ],
    avoid: [
      b("Do not move someone with a suspected neck or spine injury.", "गर्दन या रीढ़ की संभावित चोट वाले को न हिलाएँ।"),
      b("Do not give food or water to someone who is drowsy or vomiting.", "नींद में या उल्टी करने वाले को खाना-पानी न दें।"),
    ],
    scenario: {
      title: b("A fall on the road", "सड़क पर गिरना"),
      body: b(
        "A cyclist lies in a busy lane after a fall, awake but confused. Traffic is still moving around them.",
        "गिरने के बाद एक साइकिल चालक व्यस्त लेन में पड़ा है, होश में पर भ्रमित। गाड़ियाँ अभी भी चारों ओर चल रही हैं।",
      ),
      takeaway: b("Stop traffic before helping. Scene safety is the first treatment.", "मदद से पहले गाड़ियाँ रोकें। जगह की सुरक्षा पहला इलाज है।"),
    },
    terms: [
      { term: b("Consent", "सहमति"), meaning: b("Permission to help, given by the person.", "व्यक्ति द्वारा मदद की अनुमति।") },
      { term: b("Handover", "जानकारी हस्तांतरण"), meaning: b("A short, clear report to the arriving team.", "आने वाली टीम को छोटी, स्पष्ट जानकारी।") },
      { term: b("Scene safety", "जगह की सुरक्षा"), meaning: b("Checking that the place is safe before you approach.", "पास जाने से पहले जगह सुरक्षित होने की जाँच।") },
    ],
    takeaways: [
      b("Safety, consent, call, handover.", "सुरक्षा, सहमति, कॉल, जानकारी।"),
      b("Do not create a second casualty.", "दूसरा मरीज़ न बनाएँ।"),
      b("Ask before you touch; an unresponsive adult is assumed to consent to lifesaving help.", "छूने से पहले पूछें; बेहोश वयस्क को जीवनरक्षक मदद की सहमति माना जाता है।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "sequence",
        prompt: b("Put first aid actions in order.", "प्राथमिक चिकित्सा के कदम क्रम में रखें।"),
        items: [b("Check the scene is safe", "जगह सुरक्षित जाँचें"), b("Check response", "प्रतिक्रिया जाँचें"), b("Call for emergency help", "आपातकालीन मदद बुलाएँ"), b("Give care until help arrives", "मदद आने तक देखभाल करें")],
        explanation: b("You cannot help safely until the scene is safe, and help must be called early.", "जगह सुरक्षित हुए बिना सुरक्षित मदद नहीं कर सकते, और मदद जल्दी बुलानी चाहिए।"),
        difficulty: 1,
      },
      {
        id: "q2",
        kind: "multiple-answer",
        prompt: b("Which belong in a handover to emergency services? Select all that apply.", "आपातकालीन सेवा को दी जाने वाली जानकारी में क्या आता है? सभी चुनें।"),
        options: [b("Exact location", "सटीक जगह"), b("What happened and when", "क्या हुआ और कब"), b("Whether the person is breathing", "व्यक्ति साँस ले रहा है या नहीं"), b("Your opinion about the diagnosis", "निदान के बारे में आपकी राय")],
        answers: [0, 1, 2],
        explanation: b("Location, event and condition help the team prepare. A bystander's diagnosis is not needed.", "जगह, घटना और स्थिति टीम को तैयार करती है। राहगीर का निदान ज़रूरी नहीं।"),
        difficulty: 2,
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("You should move a person with a suspected spine injury immediately in every case.", "रीढ़ की संभावित चोट वाले व्यक्ति को हर हाल में तुरंत हिलाना चाहिए।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("Move only if there is immediate danger such as fire or traffic.", "केवल तभी हिलाएँ जब आग या गाड़ी जैसा तत्काल खतरा हो।"),
        difficulty: 1,
      },
      {
        id: "q4",
        kind: "fill-in-term",
        prompt: b("Asking an injured person whether you may help is asking for ______.", "घायल व्यक्ति से मदद की अनुमति माँगना ______ माँगना है।"),
        accepted: ["consent", "sahmati", "सहमति", "permission"],
        explanation: b("Consent respects the person's choice. If they refuse, call for help and stay nearby.", "सहमति व्यक्ति की पसंद का सम्मान है। मना करें तो मदद बुलाएँ और पास रहें।"),
        difficulty: 1,
      },
    ],
    sourceIds: ["who-first-aid", "indian-red-cross", "nhs-first-aid"],
    tags: ["first aid", "scene safety", "consent", "prathmik chikitsa", "प्राथमिक चिकित्सा"],
    readingMinutes: 6,
  },
];
