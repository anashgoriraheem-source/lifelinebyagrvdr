import { b, type Lesson } from "../types";

/** Level 2: metabolic, neurological and infectious conditions. */
export const COMMON_CONDITION_LESSONS: Lesson[] = [
  {
    id: "diabetes-hypoglycaemia",
    moduleId: "m8",
    title: b("Diabetes and low blood sugar", "मधुमेह और कम शर्करा"),
    summary: b(
      "Diabetes is about glucose control; the emergency to recognise is low blood sugar, which can become coma if untreated.",
      "मधुमेह शर्करा नियंत्रण की बीमारी है; पहचानने वाला आपातकाल कम शर्करा है, जो इलाज न मिले तो बेहोशी तक ले जा सकता है।",
    ),
    objectives: [
      b("Explain Type 1 and Type 2 diabetes simply.", "टाइप 1 और टाइप 2 मधुमेह सरल भाषा में समझाएँ।"),
      b("Recognise low blood sugar and act safely.", "कम शर्करा पहचानें और सुरक्षित कदम उठाएँ।"),
      b("Recognise diabetic ketoacidosis as an emergency.", "डायबिटिक कीटोएसिडोसिस को आपातकाल के रूप में पहचानें।"),
    ],
    whyItMatters: b(
      "Low blood sugar can cause confusion, seizures and coma within minutes, and it is reversible when treated early. High blood sugar with ketoacidosis is also life-threatening. Both are recognised by their pattern.",
      "कम शर्करा मिनटों में भ्रम, दौरे और बेहोशी ला सकती है, और जल्दी इलाज से ठीक हो सकती है। कीटोएसिडोसिस के साथ ज़्यादा शर्करा भी जानलेवा है। दोनों अपने पैटर्न से पहचाने जाते हैं।",
    ),
    plain: [
      b(
        "Glucose is the body's main fuel. Insulin is the key that lets glucose move from blood into cells. In Type 1 diabetes the body makes little or no insulin. In Type 2 diabetes insulin still exists but the body responds poorly, and eventually supply may fall.",
        "ग्लूकोज शरीर का मुख्य ईंधन है। इंसुलिन वह चाबी है जो ग्लूकोज को खून से कोशिकाओं में जाने देती है। टाइप 1 में शरीर बहुत कम या इंसुलिन नहीं बनाता। टाइप 2 में इंसुलिन होता है पर शरीर ठीक जवाब नहीं देता, और आगे चलकर मात्रा भी घट सकती है।",
      ),
      b(
        "Too much glucose over years damages small and large blood vessels, affecting eyes, kidneys, nerves, heart and feet. Too little glucose starves the brain quickly.",
        "सालों तक ज़्यादा ग्लूकोज छोटी और बड़ी रक्तवाहिकाओं को नुकसान पहुँचाता है, जिससे आँख, गुर्दे, तंत्रिकाएँ, हृदय और पैर प्रभावित होते हैं। बहुत कम ग्लूकोज मस्तिष्क को जल्दी भूखा कर देता है।",
      ),
      b(
        "Insulin and some other diabetes medicines can cause low blood sugar, especially if a meal is skipped or activity increases. This is the diabetic emergency a bystander is most likely to meet.",
        "इंसुलिन और कुछ अन्य मधुमेह दवाएँ कम शर्करा कर सकती हैं, विशेषकर भोजन छूटने या गतिविधि बढ़ने पर। यही मधुमेह आपातकाल है जो राहगीर को सबसे अधिक मिल सकता है।",
      ),
    ],
    definition: b(
      "Diabetes mellitus is a group of conditions with persistently raised blood glucose. Hypoglycaemia means blood glucose is too low for normal brain and body function — for most people with diabetes, below about 70 mg/dL (3.9 mmol/L), though thresholds vary. It is a medical emergency when consciousness or behaviour is affected.",
      "मधुमेह ऐसी स्थितियों का समूह है जिनमें खून में शर्करा लगातार बढ़ी रहती है। हाइपोग्लाइसीमिया का अर्थ है शर्करा सामान्य मस्तिष्क और शरीर के काम के लिए बहुत कम — अधिकांश मधुमेह वालों के लिए लगभग 70 mg/dL (3.9 mmol/L) से नीचे, पर सीमा बदलती है। जब चेतना या व्यवहार प्रभावित हो, यह आपातकाल है।",
    ),
    anatomy: b(
      "The pancreas releases insulin and glucagon. Insulin moves glucose into cells and stores the excess. Glucagon, adrenaline and other hormones raise glucose when it falls. In diabetes, this balancing system is impaired, and some medicines override it.",
      "अग्न्याशय इंसुलिन और ग्लूकागन निकालता है। इंसुलिन ग्लूकोज को कोशिकाओं में भेजता और अतिरिक्त संग्रह करता है। शर्करा गिरने पर ग्लूकागन, एड्रेनालिन और अन्य हार्मोन उसे बढ़ाते हैं। मधुमेह में यह संतुलन बिगड़ा होता है, और कुछ दवाएँ इसे और बिगाड़ती हैं।",
    ),
    causes: [
      b(
        "Type 1: an autoimmune attack on insulin-producing cells; needs insulin from the start.",
        "टाइप 1: इंसुलिन बनाने वाली कोशिकाओं पर ऑटोइम्यून हमला; शुरू से इंसुलिन चाहिए।",
      ),
      b(
        "Type 2: insulin resistance driven by genetics, excess weight, inactivity and age; management includes lifestyle and medicines.",
        "टाइप 2: आनुवंशिकता, अधिक वज़न, कम गतिविधि और उम्र से इंसुलिन प्रतिरोध; इलाज में जीवनशैली और दवाएँ शामिल हैं।",
      ),
      b(
        "Other types include gestational diabetes in pregnancy and diabetes from pancreatic disease or steroids.",
        "अन्य प्रकारों में गर्भावस्था का मधुमेह और अग्न्याशय रोग या स्टेरॉयड से मधुमेह शामिल है।",
      ),
    ],
    symptoms: {
      common: [
        b("Thirst and frequent urination", "प्यास और बार-बार पेशाब"),
        b("Tiredness and blurred vision", "थकान और धुंधला दिखना"),
        b("Slow-healing wounds or repeated infections", "देर से भरने वाले घाव या बार-बार संक्रमण"),
      ],
      lessCommon: [
        b("Unexplained weight loss (more typical of Type 1)", "बिना कारण वज़न घटना (टाइप 1 में अधिक)"),
        b("Tingling or numbness in feet", "पैरों में झुनझुनी या सुन्नपन"),
        b("Skin or genital itching", "त्वचा या गुप्तांग में खुजली"),
      ],
      serious: [
        b("Shaking, sweating, hunger and confusion (low sugar)", "कंपन, पसीना, भूख और भ्रम (कम शर्करा)"),
        b("Nausea, abdominal pain and deep rapid breathing (high sugar)", "उल्टी, पेट दर्द और गहरी तेज़ साँस (ज़्यादा शर्करा)"),
        b("Fruity-smelling breath", "फल जैसी गंध वाली साँस"),
      ],
      emergency: [
        b("Unconsciousness or a seizure from low sugar", "कम शर्करा से बेहोशी या दौरा"),
        b("Confusion with deep rapid breathing and dehydration", "गहरी तेज़ साँस और पानी की कमी के साथ भ्रम"),
        b("Unable to swallow safely", "सुरक्षित रूप से निगल न पाना"),
      ],
    },
    diagnosis: [
      b(
        "Diabetes is diagnosed with blood glucose tests (fasting, random or after a glucose drink) and HbA1c, which reflects average glucose over about three months.",
        "मधुमेह का निदान खून की शर्करा जाँच (खाली पेट, कभी भी, या ग्लूकोज पीने के बाद) और HbA1c से होता है, जो लगभग तीन महीनों की औसत शर्करा दिखाता है।",
      ),
      b(
        "A low reading with symptoms confirms hypoglycaemia; treatment should not wait for a laboratory result in a confused person.",
        "लक्षणों के साथ कम रीडिंग हाइपोग्लाइसीमिया की पुष्टि करती है; भ्रम वाले व्यक्ति में लैब रिपोर्ट का इंतज़ार नहीं करना चाहिए।",
      ),
    ],
    treatment: [
      b(
        "Type 1 needs insulin. Type 2 may be managed with lifestyle, tablets and sometimes insulin or other injections. The plan is individual.",
        "टाइप 1 में इंसुलिन ज़रूरी है। टाइप 2 जीवनशैली, गोलियों और कभी इंसुलिन या अन्य इंजेक्शन से संभलता है। योजना व्यक्ति के अनुसार होती है।",
      ),
      b(
        "Regular checks of eyes, kidneys, feet, blood pressure and cholesterol prevent complications.",
        "आँख, गुर्दे, पैर, रक्तचाप और कोलेस्ट्रॉल की नियमित जाँच जटिलताएँ रोकती है।",
      ),
      b(
        "Severe low sugar is treated with glucose or glucagon by trained people; ketoacidosis needs hospital fluids and insulin.",
        "गंभीर कम शर्करा का इलाज प्रशिक्षित लोग ग्लूकोज या ग्लूकागन से करते हैं; कीटोएसिडोसिस में अस्पताल में तरल और इंसुलिन चाहिए।",
      ),
    ],
    prevention: [
      b(
        "Take medicines as prescribed and do not skip meals around insulin or sugar-lowering tablets.",
        "दवाएँ लिखे अनुसार लें और इंसुलिन या शर्करा कम करने वाली गोलियों के आसपास भोजन न छोड़ें।",
      ),
      b("Carry a fast source of sugar if you use insulin or similar medicines.", "इंसुलिन या ऐसी दवाएँ लेते हों तो जल्दी काम करने वाली शर्करा साथ रखें।"),
      b("Check feet daily and wear well-fitting footwear.", "रोज़ पैर जाँचें और ठीक नाप के जूते पहनें।"),
      b("Keep blood pressure and cholesterol controlled and avoid smoking.", "रक्तचाप और कोलेस्ट्रॉल नियंत्रित रखें और धूम्रपान से बचें।"),
    ],
    doNow: [
      b(
        "If the person is awake and can swallow, give a small amount of fast-acting sugar, then recheck after about 15 minutes.",
        "अगर व्यक्ति होश में है और निगल सकता है, थोड़ी जल्दी काम करने वाली शर्करा दें, फिर लगभग 15 मिनट बाद दोबारा जाँचें।",
      ),
      b(
        "If they cannot swallow, are unconscious or fitting, give nothing by mouth, place them on their side and call emergency services.",
        "अगर निगल न सकें, बेहोश हों या दौरा आ रहा हो, मुँह से कुछ न दें, करवट पर लिटाएँ और आपातकालीन सेवा बुलाएँ।",
      ),
      b(
        "After recovery, give a longer-acting snack or meal so sugar does not fall again.",
        "सुधरने के बाद धीरे काम करने वाला नाश्ता या भोजन दें ताकि शर्करा फिर न गिरे।",
      ),
    ],
    avoid: [
      b(
        "Do not give insulin to someone with low blood sugar; it would make it worse.",
        "कम शर्करा वाले व्यक्ति को इंसुलिन न दें; इससे हालत बिगड़ेगी।",
      ),
      b(
        "Do not put food or drink in the mouth of an unconscious person.",
        "बेहोश व्यक्ति के मुँह में खाना या पानी न डालें।",
      ),
      b(
        "Do not stop diabetes medicines because you feel well; sugar can rise silently.",
        "अच्छा महसूस होने पर मधुमेह की दवा बंद न करें; शर्करा चुपचाप बढ़ सकती है।",
      ),
    ],
    scenario: {
      title: b("The confusion after a missed lunch", "दोपहर का खाना छूटने के बाद भ्रम"),
      body: b(
        "A man with Type 1 diabetes takes his insulin, then skips lunch because of work. An hour later he is sweating, shaking and confused. A colleague thinks he is drunk. Someone checks his glucose: it is low. Because he can still swallow, they give fast sugar and he improves. If he had been unconscious, the correct action would have been to call emergency services and give nothing by mouth.",
        "टाइप 1 मधुमेह वाला व्यक्ति इंसुलिन लेता है, फिर काम के कारण दोपहर का खाना छोड़ देता है। एक घंटे बाद पसीना, कंपन और भ्रम होता है। सहकर्मी सोचते हैं वह नशे में है। कोई शर्करा जाँचता है: कम है। वह निगल सकता है इसलिए जल्दी शर्करा देते हैं और वह सुधरता है। अगर वह बेहोश होता, सही कदम आपातकालीन सेवा बुलाना और मुँह से कुछ न देना होता।",
      ),
      takeaway: b(
        "Low sugar can look like drunkenness or a stroke; check glucose if you can.",
        "कम शर्करा नशे या स्ट्रोक जैसी दिख सकती है; संभव हो तो शर्करा जाँचें।",
      ),
    },
    terms: [
      {
        term: b("Insulin", "इंसुलिन"),
        meaning: b("A hormone that moves glucose from blood into cells.", "हार्मोन जो ग्लूकोज को खून से कोशिकाओं में भेजता है।"),
      },
      {
        term: b("Hypoglycaemia", "हाइपोग्लाइसीमिया"),
        meaning: b("Blood glucose that is too low.", "खून में शर्करा बहुत कम होना।"),
      },
      {
        term: b("Hyperglycaemia", "हाइपरग्लाइसीमिया"),
        meaning: b("Blood glucose that is too high.", "खून में शर्करा बहुत अधिक होना।"),
      },
      {
        term: b("HbA1c", "HbA1c"),
        meaning: b("A test of average blood glucose over about three months.", "लगभग तीन महीनों की औसत खून शर्करा की जाँच।"),
      },
      {
        term: b("Ketoacidosis", "कीटोएसिडोसिस"),
        meaning: b(
          "A dangerous build-up of acids when the body lacks insulin and burns fat.",
          "इंसुलिन की कमी में वसा जलने से खतरनाक अम्ल बनना।",
        ),
      },
    ],
    takeaways: [
      b("Diabetes is about glucose and insulin, and complications affect many organs.", "मधुमेह ग्लूकोज और इंसुलिन की बीमारी है, और जटिलताएँ कई अंगों पर असर डालती हैं।"),
      b("Low sugar can cause confusion, seizures and coma — treat it quickly.", "कम शर्करा भ्रम, दौरे और बेहोशी ला सकती है — जल्दी इलाज करें।"),
      b("Never give food or insulin to an unconscious person.", "बेहोश व्यक्ति को खाना या इंसुलिन न दें।"),
      b("High sugar with vomiting, abdominal pain and deep breathing needs emergency care.", "उल्टी, पेट दर्द और गहरी साँस के साथ ज़्यादा शर्करा में आपातकालीन इलाज चाहिए।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("Which type of diabetes always needs insulin from the start?", "किस प्रकार के मधुमेह में शुरू से इंसुलिन ज़रूरी है?"),
        options: [b("Type 1", "टाइप 1"), b("Type 2", "टाइप 2"), b("Neither", "कोई नहीं")],
        answer: 0,
        explanation: b(
          "In Type 1 the insulin-producing cells are destroyed, so insulin must be given.",
          "टाइप 1 में इंसुलिन बनाने वाली कोशिकाएँ नष्ट हो जाती हैं, इसलिए इंसुलिन देना पड़ता है।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which set suggests low blood sugar?", "कौन सा समूह कम शर्करा बताता है?"),
        options: [
          b("Shaking, sweating, hunger, confusion", "कंपन, पसीना, भूख, भ्रम"),
          b("Thirst, frequent urination, weight gain", "प्यास, बार-बार पेशाब, वज़न बढ़ना"),
          b("Slow healing wounds only", "केवल देर से भरने वाले घाव"),
        ],
        answer: 0,
        explanation: b(
          "A falling glucose triggers adrenaline (shaking, sweating) and starves the brain (confusion).",
          "गिरती शर्करा एड्रेनालिन बढ़ाती है (कंपन, पसीना) और मस्तिष्क को भूखा करती है (भ्रम)।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "You should give insulin to someone having a low blood sugar episode.",
          "कम शर्करा के दौरे वाले व्यक्ति को इंसुलिन देना चाहिए।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "Insulin lowers glucose further. Low sugar needs sugar, not insulin.",
          "इंसुलिन शर्करा और गिराता है। कम शर्करा में शर्करा चाहिए, इंसुलिन नहीं।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A person with diabetes is unconscious and breathing normally. What is the safest action?",
          "मधुमेह वाला व्यक्ति बेहोश है और सामान्य साँस ले रहा है। सबसे सुरक्षित कदम क्या है?",
        ),
        options: [
          b("Pour sugary drink into his mouth", "मुँह में मीठा पेय डालें"),
          b("Place him on his side and call emergency services", "करवट पर लिटाएँ और आपातकालीन सेवा बुलाएँ"),
          b("Give an insulin injection", "इंसुलिन का इंजेक्शन दें"),
        ],
        answer: 1,
        explanation: b(
          "An unconscious person cannot swallow safely. Protect the airway and get help.",
          "बेहोश व्यक्ति सुरक्षित निगल नहीं सकता। श्वास मार्ग बचाएँ और मदद लें।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Name two warning signs of diabetic ketoacidosis.",
          "डायबिटिक कीटोएसिडोसिस के दो चेतावनी संकेत बताएँ।",
        ),
        modelAnswer: b(
          "For example: nausea and vomiting, abdominal pain, deep rapid breathing, fruity breath, confusion or severe thirst.",
          "उदाहरण: उल्टी, पेट दर्द, गहरी तेज़ साँस, फल जैसी साँस, भ्रम या तेज़ प्यास।",
        ),
        explanation: b(
          "Ketoacidosis is an emergency and needs hospital treatment.",
          "कीटोएसिडोसिस आपातकाल है और अस्पताल में इलाज मांगता है।",
        ),
      },
    ],
    sourceIds: ["who-diabetes", "nhs-conditions", "icmr"],
    tags: [
      "diabetes",
      "sugar",
      "hypoglycaemia",
      "low blood sugar",
      "insulin",
      "dka",
      "मधुमेह",
      "शुगर",
      "कम शुगर",
      "इंसुलिन",
      "sugar ki bimari",
    ],
    emergencyTopic: true,
    readingMinutes: 8,
  },
  {
    id: "seizures",
    moduleId: "m7",
    title: b("Seizures and epilepsy", "दौरे और मिर्गी"),
    summary: b(
      "Most seizures stop on their own. Protect the person, time the seizure, and know when it becomes an emergency.",
      "अधिकांश दौरे अपने आप रुक जाते हैं। व्यक्ति को बचाएँ, समय देखें, और जानें कब यह आपातकाल बनता है।",
    ),
    objectives: [
      b("Recognise a generalised seizure.", "सामान्य दौरे को पहचानें।"),
      b("Give safe first aid during and after a seizure.", "दौरे के दौरान और बाद सुरक्षित प्राथमिक चिकित्सा दें।"),
      b("Know the signs that need emergency help.", "आपातकालीन मदद के संकेत जानें।"),
    ],
    whyItMatters: b(
      "Most injury during a seizure comes from the surroundings or from well-meaning bystanders. Simple protection and timing prevent harm, while a seizure lasting over five minutes needs emergency treatment.",
      "दौरे में अधिकांश चोट आसपास की चीज़ों या अच्छी नीयत वाले लोगों की गलत कोशिशों से होती है। सरल सुरक्षा और समय देखना नुकसान रोकता है, जबकि पाँच मिनट से अधिक चलने वाले दौरे में आपातकालीन इलाज चाहिए।",
    ),
    plain: [
      b(
        "The brain communicates with tiny electrical signals. A seizure is a sudden burst of abnormal electrical activity. It can change awareness, movement, sensation or behaviour for a short time.",
        "मस्तिष्क छोटे बिजली के संकेतों से बात करता है। दौरा असामान्य बिजली की अचानक बाढ़ है। यह थोड़ी देर के लिए चेतना, हरकत, अनुभव या व्यवहार बदल सकता है.",
      ),
      b(
        "Not every seizure is a full-body convulsion. Some are brief staring spells, unusual smells, or a limb jerking. Epilepsy means a tendency to have repeated unprovoked seizures.",
        "हर दौरा पूरे शरीर का ऐंठन नहीं होता। कुछ छोटी देर के लिए देखते रहना, अजीब गंध, या एक अंग का झटका होते हैं। मिर्गी का अर्थ है बार-बार बिना कारण दौरे पड़ने की प्रवृत्ति।",
      ),
      b(
        "During a convulsion the person cannot control their body and may not breathe normally for a short time. Do not hold them down or put anything in their mouth.",
        "ऐंठन के दौरान व्यक्ति अपने शरीर को नियंत्रित नहीं कर सकता और थोड़ी देर सामान्य साँस नहीं ले सकता। उन्हें दबाएँ नहीं और मुँह में कुछ न डालें।",
      ),
    ],
    definition: b(
      "A seizure is a transient event of abnormal brain electrical activity. Status epilepticus is a seizure lasting more than five minutes, or repeated seizures without recovering in between; it is a medical emergency.",
      "दौरा मस्तिष्क की असामान्य बिजली गतिविधि की अस्थायी घटना है। स्टेटस एपिलेप्टिकस पाँच मिनट से अधिक चलने वाला दौरा, या बीच में होश न आने वाले बार-बार दौरे हैं; यह चिकित्सकीय आपातकाल है।",
    ),
    anatomy: b(
      "The cortex — the outer layer of the brain — generates the signals. A seizure may start in one area (focal) or involve both sides (generalised). Where it starts decides what the person experiences. After a generalised seizure the brain is tired, and confusion or sleepiness for minutes to hours is common.",
      "मस्तिष्क की बाहरी परत कॉर्टेक्स संकेत बनाती है। दौरा एक हिस्से से शुरू हो सकता है (फोकल) या दोनों ओर फैल सकता है (जनरलाइज़्ड)। कहाँ से शुरू हो, इससे तय होता है व्यक्ति क्या अनुभव करेगा। सामान्य दौरे के बाद मस्तिष्क थका होता है, और मिनटों से घंटों तक भ्रम या नींद सामान्य है।",
    ),
    causes: [
      b(
        "Epilepsy, head injury, stroke, brain infection, low blood sugar, very low sodium, alcohol withdrawal and high fever in young children.",
        "मिर्गी, सिर की चोट, स्ट्रोक, मस्तिष्क संक्रमण, कम शर्करा, बहुत कम सोडियम, शराब छोड़ना और छोटे बच्चों में तेज़ बुखार।",
      ),
      b(
        "Missing epilepsy medicine, sleep deprivation and flashing lights can trigger seizures in some people.",
        "मिर्गी की दवा छूटना, नींद की कमी और चमकती रोशनी कुछ लोगों में दौरा भड़का सकते हैं।",
      ),
      b(
        "In pregnancy, a seizure can be a sign of a serious condition and needs emergency care.",
        "गर्भावस्था में दौरा गंभीर स्थिति का संकेत हो सकता है और आपातकालीन इलाज मांगता है।",
      ),
    ],
    symptoms: {
      common: [
        b("Staring, confusion or unusual behaviour", "देखते रहना, भ्रम या असामान्य व्यवहार"),
        b("Jerking of arms or legs", "हाथ-पैरों का झटका"),
        b("Loss of awareness", "होश खोना"),
      ],
      lessCommon: [
        b("Unusual smell, taste or visual experience before it", "दौरे से पहले अजीब गंध, स्वाद या दृश्य"),
        b("Tongue biting or urinary incontinence", "जीभ कटना या पेशाब निकलना"),
        b("Headache or muscle aches afterwards", "बाद में सिरदर्द या मांसपेशी दर्द"),
      ],
      serious: [
        b("First seizure ever", "जीवन का पहला दौरा"),
        b("Seizure with injury, pregnancy or diabetes", "चोट, गर्भावस्था या मधुमेह के साथ दौरा"),
        b("Slow recovery or difficulty breathing afterwards", "बाद में धीमा सुधार या साँस में कठिनाई"),
      ],
      emergency: [
        b("Seizure lasting more than five minutes", "पाँच मिनट से अधिक चलने वाला दौरा"),
        b("Repeated seizures without waking up between them", "बीच में होश आए बिना बार-बार दौरे"),
        b("Seizure in water or with serious injury", "पानी में दौरा या गंभीर चोट"),
      ],
    },
    diagnosis: [
      b(
        "A clinician takes a detailed account from witnesses, checks blood glucose and electrolytes, and may arrange an EEG and brain imaging.",
        "डॉक्टर गवाहों से विस्तृत विवरण लेते हैं, खून की शर्करा और इलेक्ट्रोलाइट जाँचते हैं, और ईईजी तथा मस्तिष्क इमेजिंग करा सकते हैं।",
      ),
      b(
        "Not every collapse is a seizure; fainting, low sugar, stroke and heart rhythm problems can look similar.",
        "हर गिरना दौरा नहीं है; बेहोशी, कम शर्करा, स्ट्रोक और धड़कन की गड़बड़ी एक जैसी दिख सकती हैं।",
      ),
    ],
    treatment: [
      b(
        "Anti-seizure medicines are chosen by a clinician; they must be taken regularly and not stopped suddenly.",
        "दौरे रोकने की दवाएँ डॉक्टर चुनते हैं; इन्हें नियमित लेना चाहिए और अचानक बंद नहीं करना चाहिए।",
      ),
      b(
        "Some people are helped by surgery or a special diet, assessed by a specialist team.",
        "कुछ लोगों को सर्जरी या विशेष आहार से लाभ होता है, जिसका आकलन विशेषज्ञ टीम करती है।",
      ),
      b(
        "Prolonged seizures are treated in hospital with emergency medicines.",
        "लंबे दौरों का अस्पताल में आपातकालीन दवाओं से इलाज होता है।",
      ),
    ],
    prevention: [
      b("Take epilepsy medicine on time and do not stop it without advice.", "मिर्गी की दवा समय पर लें और बिना सलाह बंद न करें।"),
      b("Sleep regularly and avoid known triggers such as missed meals or excess alcohol.", "नियमित सोएँ और भोजन छूटने या अधिक शराब जैसे ज्ञात ट्रिगर से बचें।"),
      b("Use a helmet for cycling and take head injury seriously.", "साइकिल चलाते समय हेलमेट पहनें और सिर की चोट को गंभीरता से लें।"),
      b(
        "If seizures are frequent, agree a safety plan for bathing, swimming and driving with your clinician.",
        "दौरे अधिक हों तो नहाने, तैरने और गाड़ी चलाने के लिए डॉक्टर के साथ सुरक्षा योजना बनाएँ।",
      ),
    ],
    doNow: [
      b(
        "Time the seizure and clear hard or sharp objects away. Put something soft under the head.",
        "दौरे का समय देखें और कठोर या नुकीली चीज़ें हटाएँ। सिर के नीचे कुछ मुलायम रखें।",
      ),
      b(
        "Do not restrain the person. Loosen anything tight around the neck.",
        "व्यक्ति को दबाएँ नहीं। गर्दन के आसपास तंग चीज़ें ढीली करें।",
      ),
      b(
        "When the jerking stops, place them on their side and stay until they are fully awake.",
        "झटके रुकने पर करवट पर लिटाएँ और पूरी तरह होश आने तक साथ रहें।",
      ),
    ],
    avoid: [
      b(
        "Do not put anything in the mouth — not a spoon, not your fingers, not water.",
        "मुँह में कुछ न डालें — न चम्मच, न उंगली, न पानी।",
      ),
      b("Do not hold the person down or try to stop the movements.", "व्यक्ति को दबाएँ नहीं या हरकत रोकने की कोशिश न करें।"),
      b(
        "Do not give food or drink until they are fully alert.",
        "पूरी तरह होश में आने तक खाना-पानी न दें।",
      ),
    ],
    scenario: {
      title: b("The crowd that made it worse", "वह भीड़ जिसने हालत बिगाड़ी"),
      body: b(
        "A young man collapses and jerks on a busy street. People try to hold his arms and force a key into his mouth. A shopkeeper stops them, moves a chair away, cushions his head and times the seizure. It stops after two minutes; he is turned on his side and gradually wakes. He is taken for assessment because it was his first seizure.",
        "व्यक्ति व्यस्त सड़क पर गिरता है और ऐंठता है। लोग उसके हाथ पकड़ने और मुँह में चाबी डालने की कोशिश करते हैं। दुकानदार उन्हें रोकता है, कुर्सी हटाता है, सिर के नीचे कुछ रखता है और समय देखता है। दो मिनट में दौरा रुकता है; उसे करवट पर लिटाया जाता है और धीरे होश आता है। पहला दौरा होने के कारण जाँच के लिए ले जाया जाता है।",
      ),
      takeaway: b(
        "Protect, time, turn on the side — never restrain or put anything in the mouth.",
        "बचाएँ, समय देखें, करवट पर लिटाएँ — दबाएँ नहीं और मुँह में कुछ न डालें।",
      ),
    },
    terms: [
      {
        term: b("Epilepsy", "मिर्गी"),
        meaning: b("A tendency to have repeated unprovoked seizures.", "बार-बार बिना कारण दौरे पड़ने की प्रवृत्ति।"),
      },
      {
        term: b("Focal seizure", "फोकल दौरा"),
        meaning: b("A seizure starting in one part of the brain.", "मस्तिष्क के एक हिस्से से शुरू होने वाला दौरा।"),
      },
      {
        term: b("Status epilepticus", "स्टेटस एपिलेप्टिकस"),
        meaning: b("A seizure over five minutes, or repeated seizures without recovery.", "पाँच मिनट से अधिक दौरा, या सुधार के बिना बार-बार दौरे।"),
      },
      {
        term: b("EEG", "ईईजी"),
        meaning: b("A recording of the brain's electrical activity.", "मस्तिष्क की बिजली गतिविधि की रिकॉर्डिंग।"),
      },
    ],
    takeaways: [
      b("Most seizures stop on their own; protection prevents injury.", "अधिकांश दौरे अपने आप रुकते हैं; सुरक्षा चोट रोकती है।"),
      b("Never restrain or put anything in the mouth.", "कभी दबाएँ नहीं या मुँह में कुछ न डालें।"),
      b("Time it; over five minutes or repeated seizures is an emergency.", "समय देखें; पाँच मिनट से अधिक या बार-बार दौरे आपातकाल हैं।"),
      b("Recovery position and monitoring after the seizure matter.", "दौरे के बाद करवट की स्थिति और निगरानी ज़रूरी है।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What should you put in someone's mouth during a seizure?", "दौरे के दौरान किसी के मुँह में क्या डालना चाहिए?"),
        options: [b("A spoon", "चम्मच"), b("Nothing", "कुछ नहीं"), b("Water", "पानी")],
        answer: 1,
        explanation: b(
          "Nothing. Objects can break teeth or block the airway, and the person cannot swallow.",
          "कुछ नहीं। चीज़ें दाँत तोड़ या श्वास मार्ग बंद कर सकती हैं, और व्यक्ति निगल नहीं सकता।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("When does a seizure become an emergency?", "दौरा कब आपातकाल बनता है?"),
        options: [
          b("When it lasts more than five minutes", "जब यह पाँच मिनट से अधिक चले"),
          b("Whenever the person is tired afterwards", "जब भी बाद में थकान हो"),
          b("Only if there is a diagnosis of epilepsy", "केवल अगर मिर्गी का निदान हो"),
        ],
        answer: 0,
        explanation: b(
          "Five minutes is the usual threshold, along with repeated seizures without recovery.",
          "पाँच मिनट सामान्य सीमा है, साथ में सुधार के बिना बार-बार दौरे।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "You should hold a person still during a seizure to stop the movements.",
          "दौरे के दौरान हरकत रोकने के लिए व्यक्ति को स्थिर पकड़ना चाहिए।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "Restraining can cause injury. Clear the space and protect the head instead.",
          "पकड़ने से चोट हो सकती है। जगह खाली करें और सिर बचाएँ।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A person's seizure stops after one minute but they remain sleepy. What should you do?",
          "एक मिनट बाद दौरा रुक जाता है पर व्यक्ति नींद में रहता है। क्या करें?",
        ),
        options: [
          b("Sit them up and give water", "बैठाकर पानी दें"),
          b("Place them on their side and monitor breathing", "करवट पर लिटाएँ और साँस देखें"),
          b("Leave them alone to sleep", "अकेला सोने के लिए छोड़ दें"),
        ],
        answer: 1,
        explanation: b(
          "The recovery position protects the airway while they wake. Stay with them.",
          "करवट की स्थिति होश आने तक श्वास मार्ग बचाती है। साथ रहें।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Give two reasons to call emergency services after a seizure.",
          "दौरे के बाद आपातकालीन सेवा बुलाने के दो कारण बताएँ।",
        ),
        modelAnswer: b(
          "For example: it lasts over five minutes, repeats without recovery, it is a first seizure, or there is injury, pregnancy, diabetes or it happened in water.",
          "उदाहरण: पाँच मिनट से अधिक, सुधार के बिना दोहराव, पहला दौरा, या चोट, गर्भावस्था, मधुमेह या पानी में हुआ हो।",
        ),
        explanation: b(
          "These situations carry a higher risk of a serious cause or prolonged seizure.",
          "इन स्थितियों में गंभीर कारण या लंबे दौरे का खतरा अधिक है।",
        ),
      },
    ],
    sourceIds: ["ifrc-first-aid", "nhs-first-aid", "who-emergency-care"],
    tags: [
      "seizure",
      "epilepsy",
      "convulsion",
      "fitting",
      "status epilepticus",
      "दौरा",
      "मिर्गी",
      "झटके",
      "बेहोशी",
      "mirgi",
    ],
    emergencyTopic: true,
    readingMinutes: 7,
  },
  {
    id: "sepsis",
    moduleId: "m10",
    title: b("Sepsis: when infection becomes an emergency", "सेप्सिस: जब संक्रमण आपातकाल बन जाए"),
    summary: b(
      "Sepsis is the body's extreme response to infection, damaging its own organs. It is treatable and time-critical.",
      "सेप्सिस संक्रमण के प्रति शरीर की अत्यधिक प्रतिक्रिया है, जो अपने ही अंगों को नुकसान पहुँचाती है। यह इलाज योग्य और समय-संवेदनशील है।",
    ),
    objectives: [
      b("Explain sepsis in plain language.", "सेप्सिस सरल भाषा में समझाएँ।"),
      b("Recognise the warning pattern in adults and children.", "वयस्कों और बच्चों में चेतावनी पैटर्न पहचानें।"),
      b("Act early and understand prevention.", "जल्दी कदम उठाएँ और रोकथाम समझें।"),
    ],
    whyItMatters: b(
      "Sepsis can progress to shock and organ failure within hours. Early antibiotics and fluids save lives, and the first sign is often confusion or breathlessness rather than a dramatic rash.",
      "सेप्सिस घंटों में शॉक और अंग विफलता तक बढ़ सकता है। जल्दी एंटीबायोटिक और तरल जीवन बचाते हैं, और पहला संकेत अक्सर नाटकीय दाने के बजाय भ्रम या साँस फूलना होता है।",
    ),
    plain: [
      b(
        "When the body fights an infection, the immune response usually stays local. In sepsis it spreads through the whole body, inflames blood vessels and harms organs. The infection may be in the lungs, urine, abdomen, skin or blood.",
        "जब शरीर संक्रमण से लड़ता है, प्रतिक्रिया आमतौर पर स्थानीय रहती है। सेप्सिस में यह पूरे शरीर में फैलती है, रक्तवाहिकाओं में सूजन लाती है और अंगों को नुकसान पहुँचाती है। संक्रमण फेफड़ों, पेशाब, पेट, त्वचा या खून में हो सकता है।",
      ),
      b(
        "Blood pressure can fall, tissues get less oxygen, and the person becomes confused. This is why sepsis looks like 'very sick, very fast' rather than a single symptom.",
        "रक्तचाप गिर सकता है, ऊतकों को कम ऑक्सीजन मिलती है, और व्यक्ति भ्रम में आ जाता है। इसीलिए सेप्सिस 'बहुत बीमार, बहुत तेज़' जैसा दिखता है, किसी एक लक्षण जैसा नहीं।",
      ),
      b(
        "It is not the same as having an infection. Many infections are mild. Sepsis means the response has begun to injure the body.",
        "यह संक्रमण होने के समान नहीं है। कई संक्रमण हल्के होते हैं। सेप्सिस का अर्थ है कि प्रतिक्रिया शरीर को नुकसान पहुँचाने लगी है।",
      ),
    ],
    definition: b(
      "Sepsis is life-threatening organ dysfunction caused by an abnormal response to infection. Septic shock is sepsis with a dangerous fall in blood pressure and inadequate blood flow to organs despite fluids.",
      "सेप्सिस संक्रमण के प्रति असामान्य प्रतिक्रिया से होने वाली जानलेवा अंग गड़बड़ी है। सेप्टिक शॉक सेप्सिस है जिसमें तरल देने के बावजूद रक्तचाप खतरनाक रूप से गिरता है और अंगों को पर्याप्त खून नहीं मिलता।",
    ),
    anatomy: b(
      "Blood vessels normally keep fluid inside and deliver oxygen to tissues. In sepsis, they leak, pressure falls and clotting changes. The heart has to work harder, the kidneys produce less urine, and the brain becomes confused from poor perfusion.",
      "रक्तवाहिकाएँ सामान्यतः तरल अंदर रखती हैं और ऊतकों तक ऑक्सीजन पहुँचाती हैं। सेप्सिस में वे रिसती हैं, दबाव गिरता है और थक्का बनने की प्रक्रिया बदलती है। हृदय को अधिक मेहनत करनी पड़ती है, गुर्दे कम पेशाब बनाते हैं, और खून की कमी से मस्तिष्क भ्रम में आता है।",
    ),
    causes: [
      b(
        "Common infections: pneumonia, urinary infection, abdominal infection, skin and wound infection, meningitis and bloodstream infection.",
        "आम संक्रमण: निमोनिया, मूत्र संक्रमण, पेट का संक्रमण, त्वचा और घाव का संक्रमण, मस्तिष्क ज्वर और खून का संक्रमण।",
      ),
      b(
        "Higher risk in newborns, older adults, pregnancy, diabetes, cancer treatment, immune suppression and after surgery.",
        "नवजात, वृद्ध, गर्भावस्था, मधुमेह, कैंसर इलाज, कम प्रतिरक्षा और सर्जरी के बाद अधिक जोखिम।",
      ),
      b(
        "Infections that are not treated early are more likely to progress.",
        "जिन संक्रमणों का जल्दी इलाज न हो, उनके बढ़ने की संभावना अधिक होती है।",
      ),
    ],
    symptoms: {
      common: [
        b("Fever, shivering or feeling very cold", "बुखार, कंपकंपी या बहुत ठंड लगना"),
        b("Fast breathing or breathlessness", "तेज़ साँस या साँस फूलना"),
        b("Fast heart rate and feeling very unwell", "तेज़ धड़कन और बहुत बीमार महसूस होना"),
      ],
      lessCommon: [
        b("Confusion or unusual sleepiness", "भ्रम या असामान्य नींद"),
        b("Mottled or blotchy skin", "धब्बेदार या चितकबरी त्वचा"),
        b("Very little urine", "बहुत कम पेशाब"),
      ],
      serious: [
        b("New confusion in an ill person", "बीमार व्यक्ति में नया भ्रम"),
        b("Systolic blood pressure below 90 or fainting", "सिस्टोलिक रक्तचाप 90 से नीचे या बेहोशी"),
        b("Cold hands and feet with a fast heart rate", "तेज़ धड़कन के साथ ठंडे हाथ-पैर"),
      ],
      emergency: [
        b("Confusion with fast breathing and a known infection", "ज्ञात संक्रमण के साथ भ्रम और तेज़ साँस"),
        b("A child who is limp, not feeding or hard to wake", "बच्चा ढीला, दूध न पी रहा या मुश्किल से जागे"),
        b("A rash that does not fade when pressed, with fever", "बुखार के साथ दबाने पर न मिटने वाला दाना"),
      ],
    },
    diagnosis: [
      b(
        "There is no single test for sepsis. Clinicians combine the story, vital signs, examination and tests such as blood counts, lactate, cultures and imaging.",
        "सेप्सिस की कोई एक जाँच नहीं है। डॉक्टर इतिहास, वाइटल साइन, परीक्षण और रक्त गणना, लैक्टेट, कल्चर व इमेजिंग जैसी जाँच मिलाते हैं।",
      ),
      b(
        "Lactate and organ function tests show how severe the response is; blood cultures look for the organism.",
        "लैक्टेट और अंग कार्य जाँच दिखाती हैं कि प्रतिक्रिया कितनी गंभीर है; ब्लड कल्चर कीटाणु खोजता है।",
      ),
      b(
        "Treatment begins before every result is back when sepsis is suspected.",
        "सेप्सिस का संदेह होने पर हर रिपोर्ट आने से पहले इलाज शुरू होता है।",
      ),
    ],
    treatment: [
      b(
        "Prompt antibiotics, intravenous fluids, oxygen and close monitoring. Surgery may be needed to drain an abscess or remove an infected source.",
        "जल्दी एंटीबायोटिक, नस में तरल, ऑक्सीजन और करीबी निगरानी। फोड़ा निकालने या संक्रमण का स्रोत हटाने के लिए सर्जरी चाहिए हो सकती है।",
      ),
      b(
        "Septic shock may need medicines to support blood pressure and intensive care.",
        "सेप्टिक शॉक में रक्तचाप संभालने की दवाएँ और गहन देखभाल चाहिए हो सकती है।",
      ),
      b(
        "Antibiotics are chosen by the treating team; do not start leftover antibiotics at home.",
        "एंटीबायोटिक इलाज करने वाली टीम चुनती है; घर पर बची हुई एंटीबायोटिक शुरू न करें।",
      ),
    ],
    prevention: [
      b("Take recommended vaccines, including for pneumonia and influenza where advised.", "सलाह अनुसार टीके लगवाएँ, जिनमें निमोनिया और फ्लू शामिल हैं।"),
      b("Clean wounds and keep them covered; seek care for spreading redness or pus.", "घाव साफ करें और ढककर रखें; फैलती लालिमा या पस के लिए डॉक्टर से मिलें।"),
      b("Treat infections early and finish prescribed antibiotics as directed.", "संक्रमण का जल्दी इलाज कराएँ और लिखी एंटीबायोटिक पूरी लें।"),
      b("Wash hands and follow food and water hygiene.", "हाथ धोएँ और भोजन-पानी की स्वच्छता रखें।"),
    ],
    doNow: [
      b(
        "If infection is suspected and the person is confused, breathing fast or very unwell, call emergency services.",
        "संक्रमण का संदेह हो और व्यक्ति भ्रम में, तेज़ साँस ले रहा या बहुत बीमार हो, तो आपातकालीन सेवा बुलाएँ।",
      ),
      b(
        "Say the word 'sepsis' and mention the suspected infection and when symptoms started.",
        "'सेप्सिस' शब्द कहें और संभावित संक्रमण तथा लक्षण शुरू होने का समय बताएँ।",
      ),
      b(
        "Do not wait for a rash; most sepsis does not have one.",
        "दाने का इंतज़ार न करें; अधिकांश सेप्सिस में दाना नहीं होता।",
      ),
    ],
    avoid: [
      b(
        "Do not assume a normal temperature means there is no infection; older adults may not develop fever.",
        "सामान्य तापमान का मतलब संक्रमण नहीं है, ऐसा न मानें; वृद्ध लोगों में बुखार नहीं भी आ सकता है।",
      ),
      b(
        "Do not give leftover antibiotics or someone else's medicines.",
        "बची हुई एंटीबायोटिक या किसी और की दवा न दें।",
      ),
      b(
        "Do not wait for 'one more day' when a person is getting worse quickly.",
        "व्यक्ति तेज़ी से बिगड़ रहा हो तो 'एक दिन और' का इंतज़ार न करें।",
      ),
    ],
    scenario: {
      title: b("The urinary infection that changed in a day", "वह मूत्र संक्रमण जो एक दिन में बदल गया"),
      body: b(
        "A 74-year-old woman has a urinary infection and is started on antibiotics. The next evening her daughter finds her confused, breathing fast and unusually sleepy. She has no rash and her temperature is only mildly raised. Thinking of sepsis, the daughter calls emergency services. The hospital finds low blood pressure and treats her urgently. Waiting for a fever would have lost time.",
        "74 वर्षीय महिला को मूत्र संक्रमण है और एंटीबायोटिक शुरू होती है। अगली शाम बेटी उन्हें भ्रम में, तेज़ साँस लेते और असामान्य नींद में पाती है। दाना नहीं है और तापमान हल्का बढ़ा है। सेप्सिस सोचकर बेटी आपातकालीन सेवा बुलाती है। अस्पताल में रक्तचाप कम मिलता है और तुरंत इलाज होता है। बुखार का इंतज़ार करने से समय खो जाता।",
      ),
      takeaway: b(
        "New confusion in an ill person is a sepsis warning, with or without fever.",
        "बीमार व्यक्ति में नया भ्रम सेप्सिस की चेतावनी है, बुखार हो या न हो।",
      ),
    },
    terms: [
      {
        term: b("Sepsis", "सेप्सिस"),
        meaning: b("Life-threatening organ dysfunction from an abnormal response to infection.", "संक्रमण के प्रति असामान्य प्रतिक्रिया से जानलेवा अंग गड़बड़ी।"),
      },
      {
        term: b("Septic shock", "सेप्टिक शॉक"),
        meaning: b("Sepsis with dangerously low blood pressure.", "सेप्सिस के साथ खतरनाक रूप से कम रक्तचाप।"),
      },
      {
        term: b("Lactate", "लैक्टेट"),
        meaning: b("A blood marker that rises when tissues lack oxygen.", "खून का संकेतक जो ऊतकों में ऑक्सीजन की कमी पर बढ़ता है।"),
      },
      {
        term: b("Antibiotic", "एंटीबायोटिक"),
        meaning: b("A medicine that treats bacterial infection, not viral illness.", "जीवाणु संक्रमण का इलाज करने वाली दवा, वायरस की बीमारी की नहीं।"),
      },
    ],
    takeaways: [
      b("Sepsis is the body's harmful whole-body response to infection.", "सेप्सिस संक्रमण के प्रति शरीर की हानिकारक पूरी प्रतिक्रिया है।"),
      b("Warning signs: confusion, fast breathing, very low urine, mottled skin.", "चेतावनी संकेत: भ्रम, तेज़ साँस, बहुत कम पेशाब, चितकबरी त्वचा।"),
      b("No fever does not exclude sepsis, especially in older adults.", "बुखार न होना सेप्सिस को बाहर नहीं करता, विशेषकर वृद्धों में।"),
      b("Early antibiotics and fluids save lives.", "जल्दी एंटीबायोटिक और तरल जीवन बचाते हैं।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What is sepsis?", "सेप्सिस क्या है?"),
        options: [
          b("A mild infection of the skin", "त्वचा का हल्का संक्रमण"),
          b("A life-threatening organ response to infection", "संक्रमण के प्रति जानलेवा अंग प्रतिक्रिया"),
          b("An allergic reaction to antibiotics", "एंटीबायोटिक से एलर्जी"),
        ],
        answer: 1,
        explanation: b(
          "Sepsis is organ dysfunction from an abnormal response to infection, not simply an infection.",
          "सेप्सिस संक्रमण के प्रति असामान्य प्रतिक्रिया से अंग गड़बड़ी है, केवल संक्रमण नहीं।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which is a sepsis warning sign in an older adult?", "वृद्ध में सेप्सिस का चेतावनी संकेत कौन है?"),
        options: [
          b("New confusion", "नया भ्रम"),
          b("A mild cough for one day", "एक दिन की हल्की खाँसी"),
          b("A bruise on the arm", "हाथ पर नील"),
        ],
        answer: 0,
        explanation: b(
          "New confusion is a key sign that the brain is not getting enough blood or is affected by infection.",
          "नया भ्रम मुख्य संकेत है कि मस्तिष्क को पर्याप्त खून नहीं मिल रहा या संक्रमण का असर है।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "If there is no fever, sepsis can be ruled out.",
          "अगर बुखार नहीं है, तो सेप्सिस को बाहर किया जा सकता है।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "Older adults and people with weakened immunity may not develop fever.",
          "वृद्ध और कम प्रतिरक्षा वाले लोगों में बुखार नहीं भी आ सकता है।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A child with a chest infection is breathing fast, limp and hard to wake. What do you do?",
          "छाती के संक्रमण वाला बच्चा तेज़ साँस ले रहा है, ढीला है और मुश्किल से जागता है। क्या करें?",
        ),
        options: [
          b("Give cough syrup and wait", "खाँसी की दवा देकर रुकें"),
          b("Call emergency services immediately", "तुरंत आपातकालीन सेवा बुलाएँ"),
          b("Put the child to bed for the night", "बच्चे को रात भर सुला दें"),
        ],
        answer: 1,
        explanation: b(
          "Fast breathing, limpness and difficulty waking are emergency signs in a child.",
          "तेज़ साँस, ढीलापन और जागने में कठिनाई बच्चे में आपातकालीन संकेत हैं।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Name two ways to reduce the risk of sepsis.",
          "सेप्सिस का खतरा कम करने के दो तरीके बताएँ।",
        ),
        modelAnswer: b(
          "For example: take recommended vaccines, clean and cover wounds, treat infections early, and finish prescribed antibiotics.",
          "उदाहरण: सलाह अनुसार टीके, घाव साफ और ढककर रखना, संक्रमण का जल्दी इलाज, लिखी एंटीबायोटिक पूरी करना।",
        ),
        explanation: b(
          "Prevention is mostly about stopping infections from taking hold and treating them early.",
          "रोकथाम मुख्यतः संक्रमण को पकड़ने से रोकने और जल्दी इलाज करने में है।",
        ),
      },
    ],
    sourceIds: ["who-sepsis", "cdc-sepsis", "ncdc-india"],
    tags: [
      "sepsis",
      "septic shock",
      "infection",
      "blood poisoning",
      "सेप्सिस",
      "संक्रमण",
      "खून में ज़हर",
      "बुखार",
      "confusion",
    ],
    emergencyTopic: true,
    readingMinutes: 8,
  },
  {
    id: "dengue-malaria-fever",
    moduleId: "m11",
    title: b("Dengue, malaria and fever that needs care", "डेंगू, मलेरिया और वह बुखार जिसे जाँच चाहिए"),
    summary: b(
      "Common mosquito-borne fevers in India, the warning signs of severe illness, and what not to take.",
      "भारत में मच्छर से फैलने वाले आम बुखार, गंभीर बीमारी के संकेत, और क्या न लें।",
    ),
    objectives: [
      b("Compare dengue, malaria and chikungunya.", "डेंगू, मलेरिया और चिकनगुनिया की तुलना करें।"),
      b("Recognise dengue warning signs.", "डेंगू के चेतावनी संकेत पहचानें।"),
      b("Explain prevention and safe supportive care.", "रोकथाम और सुरक्षित सहायक देखभाल समझाएँ।"),
    ],
    whyItMatters: b(
      "Dengue can become severe just as the fever begins to settle. Recognising abdominal pain, vomiting and bleeding signs means treatment starts in time.",
      "डेंगू तब गंभीर हो सकता है जब बुखार कम होने लगे। पेट दर्द, उल्टी और रक्तस्राव के संकेत पहचानने का मतलब है समय पर इलाज।",
    ),
    plain: [
      b(
        "Dengue and chikungunya are spread by Aedes mosquitoes, which bite mostly during the day and breed in clean standing water around homes. Malaria is spread by Anopheles mosquitoes, which bite mainly at night.",
        "डेंगू और चिकनगुनिया एडीज मच्छर से फैलते हैं, जो अधिकतर दिन में काटते हैं और घर के आसपास साफ जमा पानी में पनपते हैं। मलेरिया एनोफिलीज मच्छर से फैलता है, जो मुख्यतः रात में काटता है।",
      ),
      b(
        "All three cause fever, and fever alone cannot tell them apart. A test is needed. Most people recover with rest and fluids, but a small number become seriously ill.",
        "तीनों में बुखार होता है, और अकेला बुखार इनमें अंतर नहीं बता सकता। जाँच ज़रूरी है। अधिकांश लोग आराम और तरल से ठीक होते हैं, पर कुछ लोग गंभीर रूप से बीमार होते हैं।",
      ),
      b(
        "In dengue, the risky period is often when the fever drops. Do not assume recovery just because the temperature falls.",
        "डेंगू में खतरे का समय अक्सर तब होता है जब बुखार कम होता है। सिर्फ तापमान गिरने को ठीक होना न मानें।",
      ),
    ],
    definition: b(
      "Dengue is a viral infection with four related virus types. Severe dengue involves plasma leakage, bleeding or organ involvement. Malaria is a parasite infection; falciparum malaria can become severe. Chikungunya is a viral infection known for intense joint pain.",
      "डेंगू चार संबंधित वायरस प्रकारों का संक्रमण है। गंभीर डेंगू में प्लाज़्मा रिसाव, रक्तस्राव या अंग प्रभाव शामिल है। मलेरिया परजीवी संक्रमण है; फाल्सीपेरम मलेरिया गंभीर हो सकता है। चिकनगुनिया वायरल संक्रमण है जो तेज़ जोड़ों के दर्द के लिए जाना जाता है।",
    ),
    anatomy: b(
      "Dengue virus infects immune cells and affects small blood vessels, making them leaky. Platelets, which help clotting, often fall. Malaria parasites infect red blood cells and can block small vessels. Both can reduce oxygen delivery to organs.",
      "डेंगू वायरस प्रतिरक्षा कोशिकाओं को संक्रमित करता है और छोटी रक्तवाहिकाओं को प्रभावित करता है, जिससे वे रिसने लगती हैं। थक्का बनाने में मदद करने वाली प्लेटलेट अक्सर गिरती हैं। मलेरिया परजीवी लाल रक्त कोशिकाओं को संक्रमित करता है और छोटी वाहिकाएँ बंद कर सकता है। दोनों अंगों तक ऑक्सीजन कम कर सकते हैं।",
    ),
    causes: [
      b(
        "Dengue and chikungunya: bites from infected Aedes mosquitoes, especially around dawn and dusk.",
        "डेंगू और चिकनगुनिया: संक्रमित एडीज मच्छर का काटना, विशेषकर सुबह-शाम।",
      ),
      b(
        "Malaria: bites from infected female Anopheles mosquitoes, mainly at night.",
        "मलेरिया: संक्रमित मादा एनोफिलीज मच्छर का काटना, मुख्यतः रात में।",
      ),
      b(
        "Standing water, open containers, blocked drains and poor netting increase risk.",
        "जमा पानी, खुले बर्तन, बंद नालियाँ और कमजोर जाली खतरा बढ़ाते हैं।",
      ),
    ],
    symptoms: {
      common: [
        b("High fever", "तेज़ बुखार"),
        b("Headache and body or joint pain", "सिरदर्द और शरीर या जोड़ों में दर्द"),
        b("Nausea, vomiting or rash", "उल्टी, मतली या दाना"),
      ],
      lessCommon: [
        b("Pain behind the eyes (dengue)", "आँखों के पीछे दर्द (डेंगू)"),
        b("Chills and sweating cycles (malaria)", "ठंड लगना और पसीना आना (मलेरिया)"),
        b("Severe joint pain (chikungunya)", "गंभीर जोड़ों का दर्द (चिकनगुनिया)"),
      ],
      serious: [
        b("Severe abdominal pain or persistent vomiting", "गंभीर पेट दर्द या लगातार उल्टी"),
        b("Bleeding gums, nosebleed or blood in vomit/stool", "मसूड़ों से खून, नाक से खून या उल्टी/मल में खून"),
        b("Extreme tiredness, restlessness or cold skin", "अत्यधिक थकान, बेचैनी या ठंडी त्वचा"),
      ],
      emergency: [
        b("Dengue warning signs with fainting or shock", "बेहोशी या शॉक के साथ डेंगू चेतावनी संकेत"),
        b("Confusion, seizure or difficulty breathing (severe malaria)", "भ्रम, दौरा या साँस में कठिनाई (गंभीर मलेरिया)"),
        b("Bleeding that does not stop", "खून बहना जो रुके नहीं"),
      ],
    },
    diagnosis: [
      b(
        "Dengue tests include NS1 antigen early and dengue antibodies later; a full blood count tracks platelets and haematocrit.",
        "डेंगू की जाँच में शुरुआत में NS1 एंटीजन और बाद में एंटीबॉडी शामिल हैं; पूर्ण रक्त गणना प्लेटलेट और हेमेटोक्रिट देखती है।",
      ),
      b(
        "Malaria is diagnosed with a rapid test or blood smear; the parasite type guides treatment.",
        "मलेरिया की जाँच रैपिड टेस्ट या खून की स्लाइड से होती है; परजीवी का प्रकार इलाज तय करता है।",
      ),
      b(
        "A clinician decides which test fits your symptoms, travel and local outbreak.",
        "डॉक्टर तय करते हैं कौन सी जाँच आपके लक्षण, यात्रा और स्थानीय प्रकोप से मेल खाती है।",
      ),
    ],
    treatment: [
      b(
        "Most dengue is managed with rest, fluids and paracetamol as advised, with monitoring for warning signs.",
        "अधिकांश डेंगू आराम, तरल और सलाह अनुसार पैरासिटामोल से संभाला जाता है, चेतावनी संकेतों की निगरानी के साथ।",
      ),
      b(
        "Severe dengue needs hospital fluids and close monitoring. Malaria needs prescription antimalarial medicine.",
        "गंभीर डेंगू में अस्पताल में तरल और करीबी निगरानी चाहिए। मलेरिया में डॉक्टर की लिखी मलेरिया-रोधी दवा चाहिए।",
      ),
      b(
        "Antibiotics do not treat dengue, malaria or chikungunya. Do not take them for a viral fever.",
        "एंटीबायोटिक डेंगू, मलेरिया या चिकनगुनिया का इलाज नहीं करते। वायरल बुखार में इन्हें न लें।",
      ),
    ],
    prevention: [
      b(
        "Empty, scrub and cover water containers at least weekly; remove discarded tyres and pots.",
        "पानी के बर्तन हफ्ते में कम से कम एक बार खाली, साफ और ढकें; पुराने टायर और बर्तन हटाएँ।",
      ),
      b("Use repellent, long sleeves and mosquito nets, especially at night for malaria.", "रिपेलेंट, पूरी आस्तीन और मच्छरदानी उपयोग करें, मलेरिया के लिए रात में विशेष।"),
      b("Use window screens and keep drains flowing.", "खिड़की की जाली लगाएँ और नालियाँ बहती रखें।"),
      b("Seek care early for fever, especially in pregnancy or in a child.", "बुखार में जल्दी जाँच कराएँ, विशेषकर गर्भावस्था या बच्चे में।"),
    ],
    doNow: [
      b(
        "Note the fever pattern, fluid intake and urine output.",
        "बुखार का पैटर्न, तरल सेवन और पेशाब की मात्रा लिखें।",
      ),
      b(
        "Give fluids often and rest; use paracetamol only as advised by a clinician.",
        "बार-बार तरल दें और आराम करें; पैरासिटामोल केवल डॉक्टर की सलाह से लें।",
      ),
      b(
        "Go back for review if the fever drops but vomiting, abdominal pain or drowsiness begins.",
        "बुखार कम हो पर उल्टी, पेट दर्द या नींद शुरू हो तो दोबारा जाँच कराएँ।",
      ),
    ],
    avoid: [
      b(
        "Do not take aspirin, ibuprofen, diclofenac or other anti-inflammatory painkillers when dengue is suspected; they increase bleeding risk.",
        "डेंगू के संदेह में एस्पिरिन, आइबुप्रोफेन, डाइक्लोफेनाक या अन्य सूजन-रोधी दर्द निवारक न लें; इनसे रक्तस्राव का खतरा बढ़ता है।",
      ),
      b(
        "Do not take antibiotics for a fever without a clinician's advice.",
        "बिना डॉक्टर की सलाह बुखार में एंटीबायोटिक न लें।",
      ),
      b(
        "Do not use platelet counts from a single test to decide treatment yourself.",
        "अकेली जाँच की प्लेटलेट संख्या से खुद इलाज तय न करें।",
      ),
    ],
    scenario: {
      title: b("The fever that 'broke'", "वह बुखार जो 'उतर गया'"),
      body: b(
        "A 29-year-old man has three days of high fever and body aches. On day four the fever falls, and his family assumes he is recovering. That evening he has severe abdominal pain and vomits repeatedly. At hospital he is found to have warning signs of severe dengue and is treated with fluids. The fall in fever was the start of the dangerous phase, not the end of the illness.",
        "29 वर्षीय व्यक्ति को तीन दिन तेज़ बुखार और शरीर दर्द है। चौथे दिन बुखार उतरता है और परिवार मानता है वह ठीक हो रहा है। उस शाम तेज़ पेट दर्द और बार-बार उल्टी होती है। अस्पताल में गंभीर डेंगू के चेतावनी संकेत मिलते हैं और तरल से इलाज होता है। बुखार का उतरना खतरनाक चरण की शुरुआत थी, बीमारी का अंत नहीं।",
      ),
      takeaway: b(
        "In dengue, watch the warning signs as the fever falls.",
        "डेंगू में बुखार उतरते समय चेतावनी संकेत देखें।",
      ),
    },
    terms: [
      {
        term: b("Platelets", "प्लेटलेट"),
        meaning: b("Blood cell fragments that help stop bleeding.", "खून के छोटे हिस्से जो रक्तस्राव रोकने में मदद करते हैं।"),
      },
      {
        term: b("NS1 antigen", "NS1 एंटीजन"),
        meaning: b("An early dengue blood test marker.", "डेंगू की शुरुआती खून जाँच का संकेतक।"),
      },
      {
        term: b("Plasma leakage", "प्लाज़्मा रिसाव"),
        meaning: b("Fluid leaking out of blood vessels, a feature of severe dengue.", "रक्तवाहिकाओं से तरल का रिसना, गंभीर डेंगू की विशेषता।"),
      },
      {
        term: b("Aedes mosquito", "एडीज मच्छर"),
        meaning: b("The day-biting mosquito that spreads dengue and chikungunya.", "दिन में काटने वाला मच्छर जो डेंगू और चिकनगुनिया फैलाता है।"),
      },
    ],
    takeaways: [
      b("Dengue, malaria and chikungunya all cause fever; tests tell them apart.", "डेंगू, मलेरिया और चिकनगुनिया सभी में बुखार होता है; जाँच अंतर बताती है।"),
      b("Severe dengue warning signs can appear as the fever falls.", "गंभीर डेंगू के संकेत बुखार उतरते समय आ सकते हैं।"),
      b("Avoid aspirin and anti-inflammatory painkillers when dengue is suspected.", "डेंगू के संदेह में एस्पिरिन और सूजन-रोधी दर्द निवारक से बचें।"),
      b("Remove standing water and prevent mosquito bites.", "जमा पानी हटाएँ और मच्छर के काटने से बचें।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("Which mosquito spreads dengue?", "डेंगू कौन सा मच्छर फैलाता है?"),
        options: [b("Aedes, biting mostly by day", "एडीज, अधिकतर दिन में काटता है"), b("Anopheles, biting only at noon", "एनोफिलीज, केवल दोपहर में"), b("Housefly", "घरेलू मक्खी")],
        answer: 0,
        explanation: b(
          "Aedes mosquitoes breed in clean standing water and bite during the day.",
          "एडीज मच्छर साफ जमा पानी में पनपते और दिन में काटते हैं।",
        ),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which is a dengue warning sign?", "कौन सा डेंगू का चेतावनी संकेत है?"),
        options: [
          b("Severe abdominal pain and persistent vomiting", "गंभीर पेट दर्द और लगातार उल्टी"),
          b("A mild runny nose", "हल्की नाक बहना"),
          b("Sneezing in sunlight", "धूप में छींक"),
        ],
        answer: 0,
        explanation: b(
          "Abdominal pain, persistent vomiting, bleeding and lethargy are warning signs of severe dengue.",
          "पेट दर्द, लगातार उल्टी, रक्तस्राव और सुस्ती गंभीर डेंगू के संकेत हैं।",
        ),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b(
          "Aspirin is a good choice for dengue fever pain.",
          "डेंगू बुखार के दर्द में एस्पिरिन अच्छा विकल्प है।",
        ),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b(
          "Aspirin and anti-inflammatory painkillers increase bleeding risk in dengue.",
          "डेंगू में एस्पिरिन और सूजन-रोधी दर्द निवारक रक्तस्राव का खतरा बढ़ाते हैं।",
        ),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A person with dengue feels better as the fever falls but then becomes drowsy and complains of severe belly pain. What should you do?",
          "डेंगू वाले व्यक्ति को बुखार उतरने पर बेहतर लगता है, फिर नींद आती है और तेज़ पेट दर्द होता है। क्या करें?",
        ),
        options: [
          b("Celebrate recovery and stop fluids", "ठीक होना मानें और तरल बंद करें"),
          b("Seek urgent medical assessment", "तुरंत डॉक्टर से जाँच कराएँ"),
          b("Give aspirin for the pain", "दर्द के लिए एस्पिरिन दें"),
        ],
        answer: 1,
        explanation: b(
          "Drowsiness and severe abdominal pain during the fever-drop phase suggest severe dengue.",
          "बुखार उतरने के चरण में नींद और तेज़ पेट दर्द गंभीर डेंगू का संकेत है।",
        ),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b(
          "Name two ways to reduce mosquito breeding near your home.",
          "घर के पास मच्छर पनपना कम करने के दो तरीके बताएँ।",
        ),
        modelAnswer: b(
          "For example: empty and scrub water containers weekly, cover stored water, remove discarded tyres and pots, and keep drains flowing.",
          "उदाहरण: पानी के बर्तन हफ्ते में खाली और साफ करें, रखा पानी ढकें, पुराने टायर-बर्तन हटाएँ, नालियाँ बहती रखें।",
        ),
        explanation: b(
          "Mosquitoes need standing water to breed; removing it breaks the cycle.",
          "मच्छरों को पनपने के लिए जमा पानी चाहिए; उसे हटाना चक्र तोड़ता है।",
        ),
      },
    ],
    sourceIds: ["who-dengue", "ncdc-india", "who-tb"],
    tags: [
      "dengue",
      "malaria",
      "chikungunya",
      "fever",
      "mosquito",
      "platelets",
      "डेंगू",
      "मलेरिया",
      "चिकनगुनिया",
      "बुखार",
      "मच्छर",
    ],
    emergencyTopic: true,
    readingMinutes: 9,
  },
];
