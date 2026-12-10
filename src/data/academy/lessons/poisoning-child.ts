import { b, type Lesson } from "../types";

/** Level 4 and 5: poisoning, and the child fever that needs care. */
export const POISONING_CHILD_LESSONS: Lesson[] = [
  {
    id: "poisoning",
    moduleId: "m17",
    title: b("Poisoning and overdose", "ज़हर और दवा की अधिकता"),
    summary: b(
      "What to do — and never do — when something toxic is swallowed, inhaled or splashed on the skin.",
      "जब कोई ज़हरीली चीज़ निगली, साँस से ली या त्वचा पर गिरी हो, तब क्या करें और क्या कभी न करें।",
    ),
    objectives: [
      b("Recognise the signs of poisoning.", "ज़हर के संकेत पहचानें।"),
      b("Give safe first aid for swallowed, inhaled and skin exposure.", "निगला, साँस से लिया और त्वचा पर गिरे ज़हर में सुरक्षित प्राथमिक चिकित्सा दें।"),
      b("Explain why vomiting is never induced.", "उल्टी क्यों कभी न कराएँ, समझाएँ।"),
    ],
    whyItMatters: b(
      "Poisoning kills quickly and many 'common' home responses — forcing vomiting, giving milk, or waiting to see — make it worse. The safe action is almost always the same: remove the source, call for advice, and get to care.",
      "ज़हर जल्दी जान लेता है और कई 'आम' घरेलू कदम — उल्टी कराना, दूध पिलाना, या इंतज़ार करना — हालत बिगाड़ते हैं। सुरक्षित कदम लगभग हमेशा एक ही है: स्रोत हटाएँ, सलाह के लिए फोन करें, और इलाज तक पहुँचें।",
    ),
    plain: [
      b(
        "Poisons enter by mouth, lungs or skin. The first job is to stop more from entering, without putting yourself in danger.",
        "ज़हर मुँह, फेफड़ों या त्वचा से शरीर में जाता है। पहला काम है और ज़हर को अंदर जाने से रोकना, बिना खुद को खतरे में डाले।",
      ),
      b(
        "The label, the container and the time matter more than the amount you guess. Take the packet with you or photograph it.",
        "अनुमानित मात्रा से ज़्यादा लेबल, डिब्बा और समय मायने रखते हैं। पैकेट साथ ले जाएँ या फोटो लें।",
      ),
      b(
        "Carbon monoxide has no smell and no colour. Headache, nausea and sleepiness in a room with a fuel heater or generator can be poisoning, not flu.",
        "कार्बन मोनोऑक्साइड की गंध और रंग नहीं होता। ईंधन हीटर या जनरेटर वाले कमरे में सिरदर्द, उल्टी और नींद ज़हर हो सकती है, फ्लू नहीं।",
      ),
    ],
    definition: b(
      "Poisoning is harm from a substance that is not meant to be in the body, or from too much of a medicine. Overdose is poisoning by a medicine or drug. Severity depends on the substance, the amount, the route, the person's weight and how long ago it happened.",
      "ज़हर किसी ऐसी चीज़ से नुकसान है जो शरीर में नहीं होनी चाहिए, या दवा की बहुत अधिक मात्रा से। ओवरडोज़ दवा या नशे से ज़हर है। गंभीरता पदार्थ, मात्रा, रास्ता, व्यक्ति का वज़न और कितना समय बीता, पर निर्भर है।",
    ),
    anatomy: b(
      "The mouth and stomach absorb many substances within minutes; the liver then processes them and the kidneys remove them. Inhaled poisons cross into the blood through the lungs quickly. Skin absorbs some chemicals, especially if broken. Some poisons damage the airway, the heart rhythm, the brain or the liver directly.",
      "मुँह और पेट कई पदार्थ मिनटों में सोख लेते हैं; फिर लिवर उन्हें संसाधित और गुर्दे निकालते हैं। साँस से लिया ज़हर फेफड़ों से खून में जल्दी पहुँचता है। त्वचा कुछ रसायन सोखती है, विशेषकर कटी हो तो। कुछ ज़हर श्वास मार्ग, हृदय की लय, मस्तिष्क या लिवर को सीधे नुकसान पहुँचाते हैं।",
    ),
    causes: [
      b(
        "Common sources: medicines (including someone else's), pesticides, kerosene, cleaning fluids, bleach, carbon monoxide, alcohol, and wild plants or mushrooms.",
        "आम स्रोत: दवाएँ (किसी और की भी), कीटनाशक, मिट्टी का तेल, सफाई के तरल, ब्लीच, कार्बन मोनोऑक्साइड, शराब, और जंगली पौधे या मशरूम।",
      ),
      b(
        "Children are poisoned most often by unsecured medicines and household liquids; older adults by dose confusion and drug interactions.",
        "बच्चों में ज़हर अक्सर खुली दवाओं और घरेलू तरल से होता है; वृद्धों में मात्रा की गलती और दवाओं के आपसी असर से।",
      ),
      b("Snakebite and scorpion sting are environmental poisonings with their own first aid.", "साँप का काटना और बिच्छू का डंक अलग प्राथमिक चिकित्सा वाले पर्यावरणीय ज़हर हैं।"),
    ],
    symptoms: {
      common: [
        b("Nausea, vomiting or abdominal pain", "मतली, उल्टी या पेट दर्द"),
        b("Dizziness, drowsiness or confusion", "चक्कर, नींद या भ्रम"),
        b("Burns or stains around the mouth", "मुँह के आसपास जलन या दाग"),
      ],
      lessCommon: [
        b("Unusual smell on the breath", "साँस में असामान्य गंध"),
        b("Small or large pupils", "छोटी या बड़ी पुतलियाँ"),
        b("Slow or fast heartbeat", "धीमी या तेज़ धड़कन"),
      ],
      serious: [
        b("Difficulty breathing or noisy breathing", "साँस में कठिनाई या आवाज़"),
        b("Seizure or unresponsiveness", "दौरा या बेहोशी"),
        b("Burns in the mouth or throat, or chemical on the eye", "मुँह या गले की जलन, या आँख पर रसायन"),
      ],
      emergency: [
        b("Unconscious, fitting or not breathing normally", "बेहोश, दौरा या सामान्य साँस नहीं"),
        b("Swallowed pesticide, kerosene or a large medicine overdose", "कीटनाशक, मिट्टी का तेल या दवा की बड़ी मात्रा निगलना"),
        b("Carbon monoxide exposure with confusion or collapse", "भ्रम या गिरने के साथ कार्बन मोनोऑक्साइड संपर्क"),
      ],
    },
    diagnosis: [
      b(
        "Clinicians use the history, container, symptoms, blood tests and sometimes an ECG. There is no universal antidote; treatment depends on the substance.",
        "डॉक्टर इतिहास, डिब्बा, लक्षण, खून की जाँच और कभी ईसीजी उपयोग करते हैं। कोई सार्वभौमिक मारक नहीं; इलाज पदार्थ पर निर्भर है।",
      ),
      b("Calling a poison information service early can change the plan before symptoms worsen.", "शुरुआत में ज़हर सूचना सेवा को फोन करना लक्षण बिगड़ने से पहले योजना बदल सकता है।"),
    ],
    treatment: [
      b(
        "Swallowed: do not induce vomiting. If the person is awake and the substance is not corrosive or a petroleum product, small sips of water may be advised by the poison service. Follow their instruction.",
        "निगला हुआ: उल्टी न कराएँ। अगर व्यक्ति होश में है और पदार्थ संक्षारक या पेट्रोलियम उत्पाद नहीं है, ज़हर सेवा छोटे घूँट पानी की सलाह दे सकती है। उनके निर्देश मानें।",
      ),
      b(
        "Inhaled: move the person to fresh air, open windows, and do not enter a confined space with gas yourself. Call emergency services for carbon monoxide.",
        "साँस से: व्यक्ति को ताज़ी हवा में ले जाएँ, खिड़कियाँ खोलें, और गैस वाली बंद जगह में खुद न जाएँ। कार्बन मोनोऑक्साइड में आपातकालीन सेवा बुलाएँ।",
      ),
      b(
        "Skin or eye: remove contaminated clothing and rinse with plenty of running water for at least fifteen minutes; for eyes, rinse from the inner corner outward.",
        "त्वचा या आँख: दूषित कपड़े हटाएँ और कम से कम पंद्रह मिनट खूब बहता पानी डालें; आँख में भीतरी कोने से बाहर की ओर धोएँ।",
      ),
    ],
    prevention: [
      b("Store medicines and chemicals locked, labelled and out of children's reach.", "दवाएँ और रसायन ताले में, लेबल लगाकर और बच्चों की पहुँच से दूर रखें।"),
      b("Never decant fuel or cleaner into a water or soft-drink bottle.", "ईंधन या क्लीनर को पानी या कोल्ड ड्रिंक की बोतल में कभी न डालें।"),
      b("Use fuel heaters and generators only in ventilated areas, never indoors.", "ईंधन हीटर और जनरेटर केवल हवादार जगह, कभी घर के अंदर न चलाएँ।"),
      b("Read the dose every time, use the measuring spoon supplied, and never share prescriptions.", "हर बार मात्रा पढ़ें, दी गई मापने वाली चम्मच उपयोग करें, और पर्चे साझा न करें।"),
    ],
    doNow: [
      b("Move the person away from the source and check response and breathing.", "व्यक्ति को स्रोत से दूर ले जाएँ और प्रतिक्रिया व साँस जाँचें।"),
      b("Call emergency services or a poison information service and read the label.", "आपातकालीन सेवा या ज़हर सूचना सेवा को फोन करें और लेबल पढ़कर बताएँ।"),
      b("Keep the container, vomit or remaining substance for the treating team.", "डिब्बा, उल्टी या बचा पदार्थ इलाज करने वाली टीम के लिए रखें।"),
    ],
    avoid: [
      b("Do not force vomiting; corrosive substances burn twice.", "उल्टी न कराएँ; संक्षारक पदार्थ दो बार जलाते हैं।"),
      b("Do not give milk, salt water, oil or 'home antidotes'.", "दूध, नमक पानी, तेल या 'घरेलू मारक' न दें।"),
      b("Do not wait for symptoms before seeking advice.", "सलाह लेने से पहले लक्षण का इंतज़ार न करें।"),
    ],
    scenario: {
      title: b("The bottle that looked like water", "वह बोतल जो पानी जैसी दिखी"),
      body: b(
        "A child drinks from a soft-drink bottle filled with kerosene. She coughs and vomits. Her aunt wants to make her vomit again. A neighbour stops her, calls emergency services with the bottle in hand, and keeps the child sitting up. At hospital the team confirms there is no lung damage. Forcing vomiting could have pushed fuel into the lungs.",
        "बच्ची कोल्ड ड्रिंक की बोतल से पीती है जिसमें मिट्टी का तेल है। वह खाँसती और उल्टी करती है। मौसी उसे फिर उल्टी कराना चाहती है। पड़ोसी रोकता है, बोतल हाथ में लेकर आपातकालीन सेवा बुलाता है, और बच्ची को बैठाकर रखता है। अस्पताल में टीम फेफड़ों को नुकसान न होने की पुष्टि करती है। उल्टी कराना ईंधन फेफड़ों में धकेल सकता था।",
      ),
      takeaway: b("Never induce vomiting; call for advice and keep the container.", "कभी उल्टी न कराएँ; सलाह के लिए फोन करें और डिब्बा रखें।"),
    },
    terms: [
      {
        term: b("Poison", "ज़हर"),
        meaning: b("Any substance that harms the body when taken in.", "कोई भी पदार्थ जो शरीर में जाने पर नुकसान पहुँचाए।"),
      },
      {
        term: b("Overdose", "ओवरडोज़"),
        meaning: b("Too much of a medicine or drug.", "दवा या नशे की बहुत अधिक मात्रा।"),
      },
      {
        term: b("Corrosive", "संक्षारक"),
        meaning: b(
          "A substance that burns tissue, such as strong acid or bleach.",
          "ऊतक जलाने वाला पदार्थ, जैसे तेज़ अम्ल या ब्लीच।",
        ),
      },
      {
        term: b("Carbon monoxide", "कार्बन मोनोऑक्साइड"),
        meaning: b(
          "An invisible, odourless gas from burning fuel that displaces oxygen in blood.",
          "ईंधन जलने से बनी अदृश्य, गंधहीन गैस जो खून से ऑक्सीजन हटा देती है।",
        ),
      },
    ],
    takeaways: [
      b("Never induce vomiting or give home antidotes.", "कभी उल्टी न कराएँ या घरेलू मारक न दें।"),
      b("For skin and eyes, rinse with running water for at least fifteen minutes.", "त्वचा और आँखों को कम से कम पंद्रह मिनट बहते पानी से धोएँ।"),
      b("For inhaled gas, get to fresh air and do not enter the space yourself.", "गैस में ताज़ी हवा में जाएँ और खुद उस जगह में न जाएँ।"),
      b("Bring the container or a photo; the label guides treatment.", "डिब्बा या फोटो लाएँ; लेबल इलाज मार्गदर्शन करता है।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("What should you never do after a suspected poisoning?", "ज़हर के संदेह के बाद कभी क्या न करें?"),
        options: [b("Force vomiting", "उल्टी कराना"), b("Call for advice", "सलाह के लिए फोन करना"), b("Keep the container", "डिब्बा रखना")],
        answer: 0,
        explanation: b("Vomiting can burn the throat again or push chemicals into the lungs.", "उल्टी गले को फिर जला सकती या रसायन फेफड़ों में धकेल सकती है।"),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("How long should a chemical skin splash be rinsed?", "रसायन त्वचा पर गिरने पर कितनी देर धोएँ?"),
        options: [b("At least fifteen minutes", "कम से कम पंद्रह मिनट"), b("One minute", "एक मिनट"), b("Until it stops hurting", "जब तक दर्द न रुके")],
        answer: 0,
        explanation: b("Prolonged rinsing removes chemical still on the skin.", "लंबे समय तक धोना त्वचा पर बचा रसायन हटाता है।"),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("Milk is a good home treatment for swallowed poison.", "निगले ज़हर का अच्छा घरेलू इलाज दूध है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("Milk is not an antidote and can delay proper care.", "दूध मारक नहीं है और सही इलाज में देरी कर सकता है।"),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A family using a generator indoors all feel headache and drowsy. What is the first action?",
          "घर के अंदर जनरेटर चलाने वाला परिवार सिरदर्द और नींद महसूस करता है। पहला कदम क्या है?",
        ),
        options: [
          b("Open windows and get everyone into fresh air, then call for help", "खिड़कियाँ खोलें और सबको ताज़ी हवा में ले जाएँ, फिर मदद बुलाएँ"),
          b("Let them sleep it off", "सोने दें"),
          b("Give them strong tea", "तेज़ चाय दें"),
        ],
        answer: 0,
        explanation: b("This pattern suggests carbon monoxide; fresh air and emergency help are urgent.", "यह पैटर्न कार्बन मोनोऑक्साइड का संकेत है; ताज़ी हवा और आपातकालीन मदद ज़रूरी है।"),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("Name two ways to prevent child poisoning at home.", "घर पर बच्चों में ज़हर रोकने के दो तरीके बताएँ।"),
        modelAnswer: b(
          "For example: lock medicines and chemicals out of reach, never store fuel in drink bottles, and keep the poison service number visible.",
          "उदाहरण: दवाएँ और रसायन पहुँच से बाहर ताले में, ईंधन कभी पेय बोतल में नहीं, और ज़हर सेवा का नंबर दिखाई दे।",
        ),
        explanation: b("Most child poisonings happen with everyday items stored within reach.", "अधिकांश बाल-ज़हर रोज़ की चीज़ों से होता है जो पहुँच में रखी होती हैं।"),
      },
    ],
    sourceIds: ["nhs-poisoning", "aiims-poison", "who-first-aid"],
    tags: ["poisoning", "overdose", "carbon monoxide", "pesticide", "ज़हर", "ओवरडोज़", "दवा", "ज़हरीला", "kerosene"],
    emergencyTopic: true,
    readingMinutes: 8,
  },
  {
    id: "child-fever",
    moduleId: "m19",
    title: b("Fever and danger signs in children", "बच्चों में बुखार और खतरे के संकेत"),
    summary: b(
      "Most childhood fever is not dangerous, but a few signs mean a child needs care now. Learn to spot them.",
      "अधिकांश बचपन का बुखार खतरनाक नहीं होता, पर कुछ संकेत बताते हैं कि बच्चे को अभी इलाज चाहिए। उन्हें पहचानना सीखें।",
    ),
    objectives: [
      b("Measure and describe a child's fever accurately.", "बच्चे का बुखार सही मापें और बताएँ।"),
      b("List the danger signs that need same-day or emergency care.", "उसी दिन या आपातकालीन देखभाल वाले खतरे के संकेत बताएँ।"),
      b("Give safe supportive care at home.", "घर पर सुरक्षित सहायक देखभाल दें।"),
    ],
    whyItMatters: b(
      "Fever is a normal immune response, not an illness by itself. The risk is not the number alone but how the child looks, drinks, breathes and responds — and young infants are at higher risk.",
      "बुखार सामान्य प्रतिरक्षा प्रतिक्रिया है, अपने आप में बीमारी नहीं। खतरा केवल संख्या नहीं, बल्कि बच्चा कैसा दिखता, पीता, साँस लेता और प्रतिक्रिया देता है — और छोटे शिशुओं में खतरा अधिक है।",
    ),
    plain: [
      b(
        "A fever is a temperature above about 38°C measured properly. It helps the body fight infection but also makes children tired and thirsty.",
        "बुखार सही तरीके से मापा गया लगभग 38°C से ऊपर तापमान है। यह शरीर को संक्रमण से लड़ने में मदद करता है पर बच्चों को थका और प्यासा भी करता है।",
      ),
      b(
        "How a child behaves matters more than the exact number. A child who drinks, plays a little and responds to you is usually less concerning than one who is limp, confused or breathing fast.",
        "सटीक संख्या से ज़्यादा बच्चे का व्यवहार मायने रखता है। जो बच्चा पीता, थोड़ा खेलता और आपको पहचानता है वह उससे कम चिंताजनक है जो ढीला, भ्रमित या तेज़ साँस लेता है।",
      ),
      b(
        "A fever in a baby under three months is always a reason to seek medical advice the same day, even if the baby seems well.",
        "तीन महीने से छोटे शिशु में बुखार हमेशा उसी दिन डॉक्टर से सलाह लेने का कारण है, भले शिशु ठीक लगे।",
      ),
    ],
    definition: b(
      "Fever is a raised body temperature, usually from infection. In children, the important distinction is between a child who is otherwise well and one with a serious bacterial infection, dehydration or another emergency. 'Red flag' signs guide that decision, not the temperature alone.",
      "बुखार शरीर का बढ़ा तापमान है, आमतौर पर संक्रमण से। बच्चों में मुख्य अंतर यह है कि बच्चा अन्यथा ठीक है या उसे गंभीर जीवाणु संक्रमण, पानी की कमी या अन्य आपातकाल है। 'खतरे के संकेत' यह निर्णय तय करते हैं, अकेला तापमान नहीं।",
    ),
    anatomy: b(
      "The hypothalamus in the brain sets body temperature. During infection, chemicals called pyrogens raise that set point, so the child feels cold and shivers until the new temperature is reached. Children lose water faster than adults because they have more surface area for their weight, so fever and vomiting dehydrate them quickly.",
      "मस्तिष्क का हाइपोथैलेमस शरीर का तापमान तय करता है। संक्रमण में पायरोजेन नामक रसायन वह बिंदु बढ़ा देते हैं, इसलिए बच्चा ठंडा लगता और कंपकंपाता है जब तक नया तापमान न हो। बच्चे वज़न के अनुपात में अधिक सतह होने से वयस्कों से जल्दी पानी खोते हैं, इसलिए बुखार और उल्टी जल्दी निर्जलीकरण करते हैं।",
    ),
    causes: [
      b(
        "Most fever is viral: colds, influenza, hand-foot-and-mouth, roseola and other common viruses.",
        "अधिकांश बुखार वायरल है: सर्दी, फ्लू, हाथ-पैर-मुँह, रोज़ियोला और अन्य आम वायरस।",
      ),
      b(
        "Bacterial causes include ear infection, pneumonia, urinary infection, tonsillitis and, rarely, meningitis or sepsis.",
        "जीवाणु कारणों में कान का संक्रमण, निमोनिया, मूत्र संक्रमण, टॉन्सिलाइटिस और कभी-कभी मस्तिष्क ज्वर या सेप्सिस शामिल हैं।",
      ),
      b(
        "Fever can follow vaccination and is usually short-lived. Teething does not cause high fever.",
        "टीकाकरण के बाद बुखार आ सकता है और आमतौर पर थोड़े समय का होता है। दाँत निकलने से तेज़ बुखार नहीं होता।",
      ),
    ],
    symptoms: {
      common: [
        b("Hot forehead and body, shivering", "गर्म माथा और शरीर, कंपकंपी"),
        b("Poor appetite and irritability", "भूख कम और चिड़चिड़ापन"),
        b("Fast breathing and faster heartbeat", "तेज़ साँस और तेज़ धड़कन"),
      ],
      lessCommon: [
        b("Vomiting or loose stools", "उल्टी या पतला मल"),
        b("Rash after the fever settles", "बुखार उतरने के बाद दाना"),
        b("Febrile seizure (brief fit)", "बुखार से दौरा (छोटा)"),
      ],
      serious: [
        b("Not drinking, no urine for many hours, dry mouth", "न पीना, कई घंटे पेशाब नहीं, मुँह सूखा"),
        b("Fast or difficult breathing", "तेज़ या कठिन साँस"),
        b("Unusual sleepiness, inconsolable crying or a stiff neck", "असामान्य नींद, न रुकने वाला रोना या गर्दन अकड़ना"),
      ],
      emergency: [
        b("Baby under three months with fever", "तीन महीने से छोटा शिशु और बुखार"),
        b("Limp, unresponsive or hard to wake", "ढीला, बेहोश या मुश्किल से जागना"),
        b("Non-blanching rash with fever", "बुखार के साथ दबाने पर न मिटने वाला दाना"),
      ],
    },
    diagnosis: [
      b(
        "A clinician checks temperature, breathing, hydration, ears, throat, chest and skin, and looks at how the child behaves. Most fevers need no test.",
        "डॉक्टर तापमान, साँस, पानी की स्थिति, कान, गला, छाती और त्वचा जाँचते हैं, और बच्चे का व्यवहार देखते हैं। अधिकांश बुखार में कोई जाँच नहीं चाहिए।",
      ),
      b(
        "Urine, blood or imaging tests are chosen when the story or examination suggests a bacterial source.",
        "पेशाब, खून या इमेजिंग जाँच तब चुनी जाती है जब इतिहास या परीक्षण जीवाणु स्रोत बताए।",
      ),
    ],
    treatment: [
      b(
        "Fever medicine such as paracetamol is given at the weight-based dose on the packet or prescription, not more often than allowed. Never give aspirin to a child.",
        "बुखार की दवा जैसे पैरासिटामोल पैकेट या पर्चे की वज़न-आधारित मात्रा में दें, अनुमति से अधिक बार नहीं। बच्चे को एस्पिरिन कभी न दें।",
      ),
      b(
        "Fluids and rest matter more than bringing the number to normal. Offer small, frequent drinks and watch urine.",
        "संख्या सामान्य करने से ज़्यादा तरल और आराम मायने रखते हैं। थोड़ा-थोड़ा बार-बार पीने को दें और पेशाब देखें।",
      ),
      b(
        "Antibiotics are only for bacterial infection, prescribed by a clinician; they do nothing for viral fever.",
        "एंटीबायोटिक केवल जीवाणु संक्रमण के लिए, डॉक्टर की सलाह से; वायरल बुखार में वे कुछ नहीं करते।",
      ),
    ],
    prevention: [
      b("Follow the childhood vaccination schedule.", "बचपन का टीकाकरण कार्यक्रम मानें।"),
      b("Wash hands and keep feeding and water utensils clean.", "हाथ धोएँ और खाने-पीने के बर्तन साफ रखें।"),
      b("Keep the child comfortable: light clothing, a ventilated room, no heavy blankets.", "बच्चे को आरामदायक रखें: हल्के कपड़े, हवादार कमरा, भारी कंबल नहीं।"),
      b("Know the nearest paediatric emergency and the local ambulance number.", "नज़दीकी बाल आपातकाल और स्थानीय एम्बुलेंस नंबर जानें।"),
    ],
    doNow: [
      b("Measure the temperature properly and note the time and the child's behaviour.", "तापमान सही मापें और समय तथा बच्चे का व्यवहार लिखें।"),
      b("Offer fluids often and check that the child is passing urine.", "बार-बार तरल दें और देखें कि बच्चा पेशाब कर रहा है।"),
      b("If any danger sign is present, seek care immediately rather than waiting for the fever to break.", "कोई खतरे का संकेत हो तो बुखार उतरने का इंतज़ार न करें, तुरंत इलाज लें।"),
    ],
    avoid: [
      b("Do not sponge with ice or alcohol, and do not use cold baths.", "बर्फ या अल्कोहल से पोंछें नहीं, और ठंडे पानी के स्नान न कराएँ।"),
      b("Do not give aspirin or adult tablets to a child.", "बच्चे को एस्पिरिन या बड़ों की गोलियाँ न दें।"),
      b("Do not judge severity by the number alone; look at the child.", "गंभीरता केवल संख्या से न आँकें; बच्चे को देखें।"),
    ],
    scenario: {
      title: b("The fever that looked 'not too high'", "वह बुखार जो 'ज़्यादा नहीं' लगा"),
      body: b(
        "A two-year-old has a temperature of 38.6°C. By evening she is breathing fast, will not drink, and has not passed urine for eight hours. Her mother thinks the fever is 'not high enough' to worry. A neighbour recognises the dehydration and breathing signs and urges them to go to hospital. The child is treated for pneumonia and dehydration.",
        "दो वर्षीय बच्ची का तापमान 38.6°C है। शाम तक वह तेज़ साँस ले रही है, पी नहीं रही, और आठ घंटे से पेशाब नहीं हुआ। माँ सोचती है बुखार 'इतना ज़्यादा नहीं' कि चिंता हो। पड़ोसी पानी की कमी और साँस के संकेत पहचानकर अस्पताल जाने को कहता है। बच्ची का निमोनिया और निर्जलीकरण का इलाज होता है।",
      ),
      takeaway: b("Breathing, drinking and urine tell you more than the thermometer alone.", "साँस, पीना और पेशाब थर्मामीटर से अधिक बताते हैं।"),
    },
    terms: [
      {
        term: b("Febrile seizure", "बुखार से दौरा"),
        meaning: b(
          "A brief fit caused by a rapid rise in temperature, common between six months and five years.",
          "तापमान तेज़ी से बढ़ने से आने वाला छोटा दौरा, छह महीने से पाँच साल में आम।",
        ),
      },
      {
        term: b("Dehydration", "निर्जलीकरण"),
        meaning: b(
          "Too little water in the body, shown by dry mouth, few tears and little urine.",
          "शरीर में बहुत कम पानी, जो सूखे मुँह, कम आँसू और कम पेशाब से दिखता है।",
        ),
      },
      {
        term: b("Non-blanching rash", "न मिटने वाला दाना"),
        meaning: b(
          "A rash that stays when pressed; it can signal a serious infection.",
          "दबाने पर भी न मिटने वाला दाना; यह गंभीर संक्रमण का संकेत हो सकता है।",
        ),
      },
      {
        term: b("Pyrogen", "पायरोजेन"),
        meaning: b(
          "A substance that raises the body's temperature set point.",
          "शरीर के तापमान का लक्ष्य बिंदु बढ़ाने वाला पदार्थ।",
        ),
      },
    ],
    takeaways: [
      b("Most childhood fever is viral and settles with fluids and rest.", "अधिकांश बाल-बुखार वायरल है और तरल व आराम से ठीक होता है।"),
      b("Danger signs: poor drinking, no urine, fast breathing, unusual sleepiness, stiff neck.", "खतरे के संकेत: कम पीना, पेशाब नहीं, तेज़ साँस, असामान्य नींद, गर्दन अकड़ना।"),
      b("Fever in a baby under three months needs same-day medical advice.", "तीन महीने से छोटे शिशु के बुखार में उसी दिन डॉक्टर से सलाह लें।"),
      b("Never give aspirin to a child.", "बच्चे को कभी एस्पिरिन न दें।"),
    ],
    quiz: [
      {
        id: "q1",
        kind: "multiple-choice",
        prompt: b("Which sign in a febrile child needs urgent care?", "बुखार वाले बच्चे में कौन सा संकेत तत्काल इलाज मांगता है?"),
        options: [b("Fast breathing and no urine for hours", "तेज़ साँस और घंटों पेशाब नहीं"), b("Mild tiredness", "हल्की थकान"), b("A warm forehead", "गर्म माथा")],
        answer: 0,
        explanation: b("Fast breathing and low urine suggest pneumonia or dehydration.", "तेज़ साँस और कम पेशाब निमोनिया या निर्जलीकरण का संकेत हैं।"),
      },
      {
        id: "q2",
        kind: "multiple-choice",
        prompt: b("Which medicine should never be given to a child with fever?", "बुखार वाले बच्चे को कौन सी दवा कभी न दें?"),
        options: [b("Aspirin", "एस्पिरिन"), b("Paracetamol at the correct dose", "सही मात्रा में पैरासिटामोल"), b("Oral rehydration solution", "ओआरएस")],
        answer: 0,
        explanation: b("Aspirin is linked to a serious liver and brain reaction in children.", "एस्पिरिन बच्चों में गंभीर लिवर और मस्तिष्क प्रतिक्रिया से जुड़ी है।"),
      },
      {
        id: "q3",
        kind: "true-false",
        prompt: b("Teething causes high fever above 39°C.", "दाँत निकलने से 39°C से ऊपर तेज़ बुखार होता है।"),
        options: [b("True", "सही"), b("False", "गलत")],
        answer: 1,
        explanation: b("Teething may cause mild temperature rise, not high fever; look for another cause.", "दाँत निकलने से हल्की बढ़ोतरी हो सकती है, तेज़ बुखार नहीं; दूसरा कारण खोजें।"),
      },
      {
        id: "q4",
        kind: "scenario",
        prompt: b(
          "A six-week-old baby feels hot and is feeding poorly. What should you do?",
          "छह हफ्ते का शिशु गर्म लगता है और ठीक से दूध नहीं पी रहा। क्या करें?",
        ),
        options: [
          b("Give paracetamol and review tomorrow", "पैरासिटामोल देकर कल देखें"),
          b("Seek medical advice the same day", "उसी दिन डॉक्टर से सलाह लें"),
          b("Wait for a rash", "दाने का इंतज़ार करें"),
        ],
        answer: 1,
        explanation: b("Any fever in a baby under three months needs same-day assessment.", "तीन महीने से छोटे शिशु में कोई भी बुखार उसी दिन जाँच मांगता है।"),
      },
      {
        id: "q5",
        kind: "short-answer",
        prompt: b("Why is behaviour more important than the temperature number?", "तापमान की संख्या से व्यवहार अधिक महत्वपूर्ण क्यों है?"),
        modelAnswer: b(
          "Because the same temperature can be a mild viral illness in one child and a serious infection in another; drinking, breathing, alertness and urine show how the child is coping.",
          "क्योंकि एक ही तापमान एक बच्चे में हल्का वायरल और दूसरे में गंभीर संक्रमण हो सकता है; पीना, साँस, सतर्कता और पेशाब दिखाते हैं बच्चा कैसे संभल रहा है।",
        ),
        explanation: b("Fever is a response, not a measure of severity.", "बुखार प्रतिक्रिया है, गंभीरता का माप नहीं।"),
      },
    ],
    sourceIds: ["who-children", "nhm-india", "nhs-conditions"],
    tags: ["child fever", "baby", "dehydration", "febrile seizure", "बच्चा", "बुखार", "शिशु", "निर्जलीकरण", "दौरा", "ORS"],
    emergencyTopic: true,
    readingMinutes: 8,
  },
];
