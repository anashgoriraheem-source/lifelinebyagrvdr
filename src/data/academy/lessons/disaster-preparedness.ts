import { b, type Lesson } from "../types";

/**
 * Level 6: disaster preparedness.
 *
 * Written in Lifeline's own words from public-rescue and emergency-preparedness
 * guidance. It teaches household planning, safe evacuation and calling for
 * trained help — never water rescue, firefighting or electrical work.
 */

const FLOOD_WATER_SAFETY: Lesson = {
  id: "flood-water-safety",
  moduleId: "m28",
  title: b("Flood and water safety", "बाढ़ और पानी की सुरक्षा"),
  summary: b(
    "Floodwater hides hazards and moves faster than it looks. Keep out of it, call trained rescuers and protect clean water.",
    "बाढ़ का पानी खतरे छिपाता है और दिखने से ज़्यादा तेज़ बहता है। इसमें न जाएँ, प्रशिक्षित बचाव दल को बुलाएँ और साफ पानी बचाएँ।",
  ),
  objectives: [
    b("Explain why floodwater is unsafe to walk or drive through.", "समझाएँ कि बाढ़ के पानी में पैदल या वाहन से जाना क्यों खतरनाक है।"),
    b("Describe safe shore-based rescue actions: call, reach or throw, never enter.", "सुरक्षित किनारे से बचाव के कदम बताएँ: कॉल करें, हाथ या रस्सी बढ़ाएँ या तैरने वाली चीज़ फेंकें, खुद न उतरें।"),
    b("List safe steps for drinking water and hygiene after a flood.", "बाढ़ के बाद पीने के पानी और सफाई के सुरक्षित कदम बताएँ।"),
  ],
  whyItMatters: b(
    "Most flood deaths happen when people enter water to cross or rescue someone. Calling trained rescuers and using reach-or-throw help from solid ground saves lives without adding another casualty.",
    "बाढ़ में अधिकतर मौतें तब होती हैं जब लोग पार जाने या बचाने के लिए पानी में उतरते हैं। प्रशिक्षित बचाव दल को बुलाना और ठोस ज़मीन से हाथ या रस्सी बढ़ाकर मदद करना जान बचाता है और नया खतरा नहीं बनाता।",
  ),
  plain: [
    b(
      "Floodwater can be deeper and faster than it looks. It can hide open drains, sharp metal, live wires and sewage.",
      "बाढ़ का पानी दिखने से ज़्यादा गहरा और तेज़ हो सकता है। यह खुली नालियाँ, नुकीली धातु, जीवित तार और मलजल छिपा सकता है।",
    ),
    b(
      "If someone is in the water, call emergency services and stay on solid ground. Reach with a long stick or throw a rope or floating object — do not swim or wade in.",
      "अगर कोई पानी में है, तो आपातकालीन सेवाओं को कॉल करें और ठोस ज़मीन पर रहें। लंबी लाठी बढ़ाएँ या रस्सी या तैरने वाली चीज़ फेंकें — खुद तैरें या पानी में न उतरें।",
    ),
    b(
      "After a flood, assume tap water may be contaminated until the authorities say it is safe. Boil or use an approved treatment method.",
      "बाढ़ के बाद तब तक नल के पानी को दूषित मानें जब तक अधिकारी सुरक्षित न कहें। उबालें या स्वीकृत शुद्धि विधि अपनाएँ।",
    ),
  ],
  definition: b(
    "A flood is water covering land that is usually dry. Drowning happens when water blocks breathing and oxygen cannot reach the brain. Contaminated water can carry bacteria that cause diarrhoea and other infections.",
    "बाढ़ तब होती है जब पानी सामान्यतः सूखी ज़मीन पर भर जाता है। डूबने में पानी साँस रोकता है और ऑक्सीजन मस्तिष्क तक नहीं पहुँचती। दूषित पानी में जीवाणु हो सकते हैं जो दस्त और अन्य संक्रमण फैलाते हैं।",
  ),
  anatomy: b(
    "The lungs exchange oxygen with the blood; when water enters the airways, gas exchange stops. Even a near-drowning that seems to recover needs medical assessment because breathing problems can develop later.",
    "फेफड़े रक्त से ऑक्सीजन का आदान-प्रदान करते हैं; जब पानी वायुमार्ग में जाता है तो यह रुक जाता है। ऊपर से ठीक दिखने वाले डूबने के बाद भी चिकित्सकीय जाँच ज़रूरी है क्योंकि साँस की समस्या बाद में बढ़ सकती है।",
  ),
  causes: [
    b("Heavy rain, blocked drains, overflowing rivers and cyclones can raise water quickly.", "भारी बारिश, बंद नालियाँ, उफनती नदियाँ और चक्रवात पानी जल्दी बढ़ा सकते हैं।"),
    b("People are injured trying to cross floodwater, rescue others without training, or touch electrical lines in wet areas.", "लोग बाढ़ पार करने, बिना प्रशिक्षण दूसरों को बचाने या गीली जगह में बिजली के तार छूने से घायल होते हैं।"),
  ],
  symptoms: {
    common: [b("Water entering homes, roads and fields", "घरों, सड़कों और खेतों में पानी भरना"), b("Overflowing drains and muddy, fast-moving water", "नालियों का बहना और गंदा, तेज़ बहता पानी")],
    lessCommon: [b("Trouble breathing or coughing after being in water", "पानी में जाने के बाद साँस लेने में तकलीफ़ या खाँसी"), b("Stomach upset after drinking unsafe water", "असुरक्षित पानी पीने के बाद पेट खराब होना")],
    serious: [b("Someone swept off their feet or holding onto an object in moving water", "कोई बहता पानी में बह रहा हो या किसी चीज़ को पकड़े हो"), b("A person pulled from water with fast or noisy breathing", "पानी से निकाले गए व्यक्ति की साँस तेज़ या आवाज़ के साथ हो")],
    emergency: [b("Not breathing after being pulled from water", "पानी से निकाले जाने के बाद साँस न आना"), b("Confusion, drowsiness or unresponsiveness after a near-drowning", "डूबने के बाद भ्रम, सुस्ती या बेहोशी"), b("Downed electrical wires in or near floodwater", "बाढ़ के पानी में या पास गिरे बिजली के तार")],
  },
  diagnosis: [
    b("Trained clinicians assess breathing, oxygen level, temperature and injuries after a water incident. A person who feels fine still needs assessment if they breathed in water or were submerged.", "प्रशिक्षित चिकित्सक पानी की घटना के बाद साँस, ऑक्सीजन स्तर, तापमान और चोटों की जाँच करते हैं। जिसे अच्छा महसूस हो रहा हो, उसकी भी जाँच चाहिए यदि पानी साँस में गया हो या वह पानी में डूबा हो।"),
  ],
  treatment: [
    b("Professional care for a near-drowning supports breathing and oxygen. Diarrhoeal illness after floods may need oral rehydration salts and sometimes medical treatment.", "डूबने के बाद पेशेवर देखभाल साँस और ऑक्सीजन संभालती है। बाढ़ के बाद दस्त में ओरल रिहाइड्रेशन सॉल्ट और कभी-कभी चिकित्सकीय इलाज की ज़रूरत हो सकती है।"),
  ],
  prevention: [
    b("Follow official evacuation warnings and move to higher ground early with essential medicines and documents.", "आधिकारिक निकासी चेतावनियों का पालन करें और ज़रूरी दवाओं तथा दस्तावेज़ों के साथ जल्दी ऊँची जगह जाएँ।"),
    b("Store safe drinking water and keep food covered; wash hands with soap and safe water before eating.", "सुरक्षित पीने का पानी रखें और भोजन ढककर रखें; खाने से पहले साबुन और साफ पानी से हाथ धोएँ।"),
    b("Never drive or walk into moving water; use official routes and wait for clearance.", "बहते पानी में कभी वाहन या पैर से न जाएँ; आधिकारिक रास्ते अपनाएँ और साफ होने की प्रतीक्षा करें।"),
  ],
  doNow: [
    b("Move to higher ground and keep away from floodwater, drains and electrical lines.", "ऊँची जगह जाएँ और बाढ़ के पानी, नालियों तथा बिजली की लाइनों से दूर रहें।"),
    b("If someone is in danger in the water, call emergency services, stay on solid ground and use reach or throw aid while waiting for trained rescuers.", "अगर कोई पानी में खतरे में है, तो आपातकालीन सेवाओं को कॉल करें, ठोस ज़मीन पर रहें और प्रशिक्षित बचाव दल की प्रतीक्षा में हाथ या फेंकने वाली मदद का उपयोग करें।"),
    b("If a person is not breathing after rescue and you are trained, start CPR and call for an ambulance; follow the operator's instructions.", "बचाव के बाद व्यक्ति साँस न ले रहा हो और आप प्रशिक्षित हों, तो सीपीआर शुरू करें और एम्बुलेंस बुलाएँ; ऑपरेटर के निर्देश मानें।"),
  ],
  avoid: [
    b("Do not swim or wade into floodwater to rescue anyone; call trained rescuers.", "बचाने के लिए बाढ़ के पानी में तैरें या पैदल न उतरें; प्रशिक्षित बचाव दल को बुलाएँ।"),
    b("Do not touch electrical switches or appliances with wet hands or while standing in water.", "गीले हाथों से या पानी में खड़े होकर बिजली के स्विच या उपकरण न छुएँ।"),
    b("Do not drink tap or well water after a flood unless authorities confirm it is safe or you have treated it.", "बाढ़ के बाद नल या कुएँ का पानी तब तक न पिएँ जब तक अधिकारी सुरक्षित न कहें या आप उसे शुद्ध न करें।"),
  ],
  scenario: {
    title: b("A child is holding a tree in a flooded lane", "बाढ़ वाली गली में एक बच्चा पेड़ पकड़े है"),
    body: b(
      "You see a child clinging to a tree in fast-moving knee-to-waist-deep water. A neighbour is about to wade in. Your phone has signal.",
      "आप देखते हैं कि घुटने से कमर तक तेज़ बहते पानी में एक बच्चा पेड़ पकड़े है। एक पड़ोसी पानी में उतरने वाला है। आपके फोन में सिग्नल है।",
    ),
    takeaway: b("Stop the neighbour, call emergency services, and use a rope or long pole from solid ground while waiting for trained rescuers.", "पड़ोसी को रोकें, आपातकालीन सेवाओं को कॉल करें, और प्रशिक्षित बचाव दल की प्रतीक्षा में ठोस ज़मीन से रस्सी या लंबी लाठी का उपयोग करें।"),
  },
  terms: [
    { term: b("Floodwater", "बाढ़ का पानी"), meaning: b("Water that has overflowed onto normally dry land; it can be deeper and faster than it looks.", "जो पानी सामान्यतः सूखी ज़मीन पर भर गया हो; यह दिखने से गहरा और तेज़ हो सकता है।") },
    { term: b("Near-drowning", "लगभग डूबना"), meaning: b("Surviving a water incident where breathing was affected; medical assessment is still needed.", "पानी की घटना में बच जाना जिसमें साँस प्रभावित हुई हो; फिर भी चिकित्सकीय जाँच ज़रूरी है।") },
    { term: b("Reach or throw", "हाथ या रस्सी बढ़ाना"), meaning: b("Helping from solid ground using a pole or rope instead of entering the water.", "पानी में उतरने के बजाय ठोस ज़मीन से लाठी या रस्सी देकर मदद करना।") },
  ],
  takeaways: [
    b("Never enter floodwater to walk, drive or rescue.", "बाढ़ के पानी में चलने, गाड़ी चलाने या बचाने के लिए कभी न उतरें।"),
    b("Call trained rescuers and use reach or throw aid from solid ground.", "प्रशिक्षित बचाव दल को बुलाएँ और ठोस ज़मीन से हाथ या फेंकने वाली मदद करें।"),
    b("Treat water as unsafe until authorities confirm it.", "जब तक अधिकारी पुष्टि न करें, पानी को असुरक्षित मानें।"),
  ],
  quiz: [
    {
      id: "q1",
      kind: "multiple-choice",
      prompt: b("A person is struggling in fast-moving floodwater. What is the safest help from shore?", "तेज़ बहते बाढ़ के पानी में एक व्यक्ति संघर्ष कर रहा है। किनारे से सबसे सुरक्षित मदद क्या है?"),
      options: [
        b("Call emergency services and throw a rope or floating object", "आपातकालीन सेवाओं को कॉल करें और रस्सी या तैरने वाली चीज़ फेंकें"),
        b("Swim in and grab them", "तैरकर अंदर जाएँ और उन्हें पकड़ें"),
        b("Wade in with friends holding hands", "दोस्तों के साथ हाथ पकड़कर पानी में उतरें"),
        b("Wait until the water stops completely", "पानी पूरी तरह रुकने का इंतज़ार करें"),
      ],
      answer: 0,
      explanation: b("Entering moving water makes you another casualty. Throw-aid and trained rescuers are the safe response.", "बहते पानी में उतरने से आप भी घायल हो सकते हैं। फेंककर मदद और प्रशिक्षित बचाव दल सुरक्षित उपाय हैं।"),
      difficulty: 1,
    },
    {
      id: "q2",
      kind: "true-false",
      prompt: b("After a flood, tap water is automatically safe to drink.", "बाढ़ के बाद नल का पानी अपने आप पीने योग्य सुरक्षित होता है।"),
      options: [b("True", "सही"), b("False", "गलत")],
      answer: 1,
      explanation: b("Floodwater can contaminate water supplies. Use safe or treated water until authorities confirm it is safe.", "बाढ़ का पानी पानी की आपूर्ति दूषित कर सकता है। अधिकारियों की पुष्टि तक सुरक्षित या शुद्ध किया पानी उपयोग करें।"),
      difficulty: 1,
    },
    {
      id: "q3",
      kind: "multiple-answer",
      prompt: b("Which are flood safety actions? Select all that apply.", "कौन से बाढ़ सुरक्षा कदम हैं? सभी चुनें।"),
      options: [
        b("Move to higher ground", "ऊँची जगह जाएँ"),
        b("Avoid downed electrical wires", "गिरे बिजली के तारों से दूर रहें"),
        b("Store safe drinking water", "सुरक्षित पीने का पानी रखें"),
        b("Touch electrical switches with wet hands", "गीले हाथों से बिजली के स्विच छुएँ"),
      ],
      answers: [0, 1, 2],
      explanation: b("Higher ground, avoiding wires and safe water reduce harm. Wet switches risk electric shock.", "ऊँची जगह, तारों से दूर रहना और साफ पानी नुकसान कम करते हैं। गीले हाथों से स्विच छूने पर बिजली का झटका लग सकता है।"),
      difficulty: 2,
    },
    {
      id: "q4",
      kind: "short-answer",
      prompt: b("What should you do if someone is pulled from water and is not breathing?", "अगर किसी को पानी से निकाला गया हो और वह साँस न ले रहा हो, तो क्या करें?"),
      modelAnswer: b("Call emergency services immediately. If trained, start CPR and follow the operator's instructions until help takes over.", "तुरंत आपातकालीन सेवाओं को कॉल करें। यदि प्रशिक्षित हैं, तो सीपीआर शुरू करें और मदद आने तक ऑपरेटर के निर्देश मानें।"),
      explanation: b("Not breathing is an emergency needing immediate emergency services and CPR from a trained helper.", "साँस न आना आपात स्थिति है जिसमें तुरंत आपातकालीन सेवाएँ और प्रशिक्षित मददगार द्वारा सीपीआर चाहिए।"),
      difficulty: 2,
    },
  ],
  sourceIds: ["ifrc-first-aid", "who-emergency-care", "cdc-emergency", "erss-112", "indian-red-cross"],
  tags: ["flood", "drowning", "water safety", "baadh", "बाढ़", "डूबना", "evacuation"],
  readingMinutes: 5,
};

const FIRE_SMOKE_SAFETY: Lesson = {
  id: "fire-smoke-safety",
  moduleId: "m28",
  title: b("Fire, smoke and electrical safety", "आग, धुआँ और बिजली की सुरक्षा"),
  summary: b(
    "Get out, call from outside and keep everyone away. Firefighting, smoke-filled rooms and live electricity are for trained responders.",
    "बाहर निकलें, बाहर से कॉल करें और सबको दूर रखें। आग बुझाना, धुएँ वाले कमरे और जीवित बिजली प्रशिक्षित राहतकर्मियों का काम है।",
  ),
  objectives: [
    b("Describe safe evacuation from a burning building.", "जलती इमारत से सुरक्षित निकास का वर्णन करें।"),
    b("Recognise smoke and electrical hazards that make a scene unsafe.", "उन धुएँ और बिजली के खतरों को पहचानें जो जगह को असुरक्षित बनाते हैं।"),
    b("State when and how to call emergency services and help burns safely.", "बताएँ कि आपातकालीन सेवाओं को कब और कैसे बुलाएँ तथा जलन में सुरक्षित मदद कैसे करें।"),
  ],
  whyItMatters: b(
    "Smoke spreads faster than flames and can make a person unconscious in minutes. Leaving early and calling from outside protects you and helps responders reach the right place.",
    "धुआँ आग से तेज़ी से फैलता है और कुछ ही मिनटों में बेहोश कर सकता है। जल्दी निकलकर बाहर से कॉल करना आपकी रक्षा करता है और राहतकर्मियों को सही जगह पहुँचने में मदद करता है।",
  ),
  plain: [
    b(
      "If you hear an alarm or smell smoke, get everyone out by the nearest safe route. Use stairs, never a lift during a fire.",
      "अलार्म सुनाई दे या धुएँ की गंध आए, तो सबको नज़दीकी सुरक्षित रास्ते से बाहर निकालें। आग के समय सीढ़ियाँ उपयोग करें, लिफ्ट कभी नहीं।",
    ),
    b(
      "If smoke fills a space, stay low and keep your mouth covered with a cloth, but do not stay to fight a growing fire. Leave and call from outside.",
      "अगर कमरे में धुआँ भर जाए, तो नीचे झुककर रहें और कपड़े से मुँह ढकें, पर बढ़ती आग से लड़ने के लिए न रुकें। बाहर निकलें और बाहर से कॉल करें।",
    ),
    b(
      "For a fire involving electricity, do not throw water on it. Keep away, switch off power only if you can do so safely from a dry place, and call the fire service.",
      "बिजली से लगी आग पर पानी न डालें। दूर रहें, सूखी जगह से सुरक्षित हो तभी बिजली बंद करें, और फायर सेवा को कॉल करें।",
    ),
  ],
  definition: b(
    "Smoke inhalation is breathing in hot smoke and toxic gases from burning materials. It can cause airway swelling and block oxygen, even when there are no visible burns.",
    "धुआँ साँस में लेना जलती सामग्री के गर्म धुएँ और ज़हरीली गैसों को अंदर लेना है। यह वायुमार्ग की सूजन और ऑक्सीजन की रुकावट कर सकता है, भले बाहर से जलन दिखे नहीं।",
  ),
  anatomy: b(
    "The airway warms and filters air; hot smoke can injure it and the lungs, causing swelling that narrows breathing. Carbon monoxide from smoke enters the blood and reduces oxygen delivery.",
    "वायुमार्ग हवा को गर्म और छानता है; गर्म धुआँ उसे और फेफड़ों को नुकसान पहुँचा सकता है, जिससे सूजन और साँस की जगह कम होती है। धुएँ का कार्बन मोनोऑक्साइड खून में जाकर ऑक्सीजन की पहुँच घटाता है।",
  ),
  causes: [
    b("Cooking fires, unattended flames, faulty wiring, overloaded sockets and blocked heaters are common household causes.", "खाना पकाते समय लगने वाली आग, असुरक्षित लौ, खराब तार, ज़्यादा भरे सॉकेट और ढके हीटर घर में आग के आम कारण हैं।"),
    b("People are hurt when they re-enter a burning building, use water on electrical fires, or stay too long in smoke.", "लोग जलती इमारत में फिर लौटने, बिजली की आग पर पानी डालने या धुएँ में बहुत देर रुकने से घायल होते हैं।"),
  ],
  symptoms: {
    common: [b("Smoke smell or visible haze in a room", "कमरे में धुएँ की गंध या धुँधलापन"), b("Cough and throat irritation near smoke", "धुएँ के पास खाँसी और गले में जलन")],
    lessCommon: [b("Soot around the nose or mouth after a fire", "आग के बाद नाक या मुँह के आसपास कालिख"), b("Hoarse voice or trouble swallowing after smoke exposure", "धुएँ के संपर्क के बाद आवाज़ बैठना या निगलने में कठिनाई")],
    serious: [b("Fast or noisy breathing after smoke exposure", "धुएँ के संपर्क के बाद तेज़ या आवाज़ वाली साँस"), b("Deep or large burns, or burns on the face or hands", "गहरी या बड़ी जलन, या चेहरे या हाथों की जलन")],
    emergency: [b("Confusion, drowsiness or fainting in smoke", "धुएँ में भ्रम, सुस्ती या बेहोशी"), b("Not breathing or unresponsive", "साँस न आना या बेहोशी"), b("Someone is still inside a burning building", "कोई अभी भी जलती इमारत के अंदर हो")],
  },
  diagnosis: [
    b("Clinicians assess airway, breathing, oxygen and burn depth. Smoke exposure may need oxygen and monitoring even when skin burns look small.", "चिकित्सक वायुमार्ग, साँस, ऑक्सीजन और जलन की गहराई जाँचते हैं। धुएँ के संपर्क में ऑक्सीजन और निगरानी चाहिए, भले जलन छोटी दिखे।"),
  ],
  treatment: [
    b("Professional care supports breathing and treats burns with clean dressings and fluids when needed. Serious burns and smoke inhalation belong in hospital care.", "पेशेवर देखभाल साँस संभालती है और जलन का इलाज साफ पट्टी और ज़रूरत पर तरल से करती है। गंभीर जलन और धुआँ साँस में जाना अस्पताल की देखभाल में आता है।"),
  ],
  prevention: [
    b("Keep exits clear, never leave cooking unattended, and keep matches and lighters away from children.", "निकास रास्ते खाली रखें, खाना बिना देखे न छोड़ें, और माचिस व लाइटर बच्चों से दूर रखें।"),
    b("Check smoke alarms and electrical cords as advised by the manufacturer or local fire service; avoid overloading sockets.", "निर्माता या स्थानीय फायर सेवा की सलाह अनुसार स्मोक अलार्म और बिजली के तार जाँचें; सॉकेट पर ज़्यादा उपकरण न लगाएँ।"),
  ],
  doNow: [
    b("Raise the alarm, help everyone leave by stairs, and close doors behind you if it is safe.", "अलार्म बजाएँ, सबको सीढ़ियों से बाहर निकलने में मदद करें, और सुरक्षित हो तो पीछे दरवाज़े बंद करें।"),
    b("Call emergency services from outside and give the address, floor and whether anyone is missing.", "बाहर से आपातकालीन सेवाओं को कॉल करें और पता, मंज़िल तथा किसी के फँसे होने की जानकारी दें।"),
    b("For a small burn, cool it under clean running cool water and cover loosely with a clean non-fluffy dressing; do not apply ice, butter or toothpaste.", "छोटी जलन को साफ बहते ठंडे पानी के नीचे ठंडा करें और साफ बिना रोएँ वाली पट्टी से ढीला ढकें; बर्फ, मक्खन या टूथपेस्ट न लगाएँ।"),
  ],
  avoid: [
    b("Do not go back inside a burning building for belongings or pets; tell responders who is inside.", "सामान या पालतू जानवरों के लिए जलती इमारत में वापस न जाएँ; राहतकर्मियों को बताएँ कि अंदर कौन है।"),
    b("Do not use water on electrical or oil fires and do not use a lift during a fire.", "बिजली या तेल की आग पर पानी न डालें और आग के समय लिफ्ट का उपयोग न करें।"),
    b("Do not attempt to fight a fire that is spreading or blocking your exit.", "ऐसी आग से न लड़ें जो फैल रही हो या आपका रास्ता रोक रही हो।"),
  ],
  scenario: {
    title: b("Smoke in a stairwell", "सीढ़ी में धुआँ"),
    body: b(
      "A kitchen fire starts in a first-floor flat. Smoke is entering the stairwell. A resident wants to run back inside for a laptop.",
      "पहली मंज़िल के फ्लैट में रसोई में आग लगती है। धुआँ सीढ़ी में आ रहा है। एक निवासी लैपटॉप के लिए अंदर वापस जाना चाहता है।",
    ),
    takeaway: b("Stop them, help everyone leave by a safe stairwell, and call the fire service from outside. Nobody re-enters for belongings.", "उन्हें रोकें, सबको सुरक्षित सीढ़ी से बाहर निकलने में मदद करें, और बाहर से फायर सेवा को कॉल करें। सामान के लिए कोई वापस न जाए।"),
  },
  terms: [
    { term: b("Smoke inhalation", "धुआँ साँस में लेना"), meaning: b("Breathing in hot smoke and toxic gases, which can injure the airway and reduce oxygen.", "गर्म धुआँ और ज़हरीली गैसें साँस में लेना, जिससे वायुमार्ग घायल और ऑक्सीजन कम हो सकती है।") },
    { term: b("Evacuation", "निकासी"), meaning: b("Leaving a dangerous building by a safe route so everyone reaches a safe place.", "सुरक्षित रास्ते से खतरनाक इमारत छोड़ना ताकि सब सुरक्षित जगह पहुँचें।") },
    { term: b("Electrical fire", "बिजली की आग"), meaning: b("A fire involving live electricity; water can conduct current and must not be used.", "जीवित बिजली से लगी आग; पानी धारा पहुँचा सकता है और उसका उपयोग नहीं करना चाहिए।") },
  ],
  takeaways: [
    b("Get out by stairs, close doors if safe, and call from outside.", "सीढ़ियों से बाहर निकलें, सुरक्षित हो तो दरवाज़े बंद करें, और बाहर से कॉल करें।"),
    b("Keep low under smoke and never re-enter for belongings.", "धुएँ में नीचे रहें और सामान के लिए कभी वापस न जाएँ।"),
    b("Never use water on electrical fires; leave them to trained responders.", "बिजली की आग पर कभी पानी न डालें; उसे प्रशिक्षित राहतकर्मियों के लिए छोड़ें।"),
  ],
  quiz: [
    {
      id: "q1",
      kind: "multiple-choice",
      prompt: b("What is the safest way to leave a multi-storey building during a fire?", "आग के समय बहुमंज़िला इमारत से निकलने का सबसे सुरक्षित तरीका क्या है?"),
      options: [
        b("Use the stairs and stay low under smoke", "सीढ़ियों का उपयोग करें और धुएँ के नीचे झुककर रहें"),
        b("Use the lift", "लिफ्ट का उपयोग करें"),
        b("Wait in the room until the fire stops", "कमरे में आग रुकने तक इंतज़ार करें"),
        b("Go back for valuables first", "पहले कीमती सामान लेने जाएँ"),
      ],
      answer: 0,
      explanation: b("Stairs are safer than lifts in a fire, and staying low reduces smoke inhalation. Leave belongings behind.", "आग में सीढ़ियाँ लिफ्ट से सुरक्षित हैं, और नीचे रहने से धुआँ कम साँस में जाता है। सामान पीछे छोड़ें।"),
      difficulty: 1,
    },
    {
      id: "q2",
      kind: "true-false",
      prompt: b("You should throw water on an electrical fire to put it out.", "बिजली की आग बुझाने के लिए उस पर पानी डालना चाहिए।"),
      options: [b("True", "सही"), b("False", "गलत")],
      answer: 1,
      explanation: b("Water conducts electricity. Keep away, switch off power only from a dry safe place, and call the fire service.", "पानी बिजली का सुचालक है। दूर रहें, सूखी सुरक्षित जगह से ही बिजली बंद करें, और फायर सेवा को कॉल करें।"),
      difficulty: 1,
    },
    {
      id: "q3",
      kind: "multiple-answer",
      prompt: b("Which are safe actions for a small burn? Select all that apply.", "छोटी जलन के लिए कौन से सुरक्षित कदम हैं? सभी चुनें।"),
      options: [
        b("Cool with clean running cool water", "साफ बहते ठंडे पानी से ठंडा करें"),
        b("Cover loosely with a clean dressing", "साफ पट्टी से ढीला ढकें"),
        b("Apply butter or toothpaste", "मक्खन या टूथपेस्ट लगाएँ"),
        b("Seek help for large or deep burns", "बड़ी या गहरी जलन के लिए मदद लें"),
      ],
      answers: [0, 1, 3],
      explanation: b("Cooling water and clean covering help; home remedies like butter or toothpaste can trap heat and cause infection.", "ठंडा पानी और साफ ढकाव मदद करते हैं; मक्खन या टूथपेस्ट जैसे घरेलू नुस्खे गर्मी रोक सकते हैं और संक्रमण कर सकते हैं।"),
      difficulty: 2,
    },
    {
      id: "q4",
      kind: "short-answer",
      prompt: b("What information should you give the fire service when calling from outside?", "बाहर से कॉल करते समय फायर सेवा को क्या जानकारी देनी चाहिए?"),
      modelAnswer: b("The exact address or landmark, floor, what is burning, whether anyone is inside or missing, and your phone number.", "सटीक पता या पहचान, मंज़िल, क्या जल रहा है, कोई अंदर या लापता है या नहीं, और आपका फोन नंबर।"),
      explanation: b("Clear location and missing-person details help responders act quickly and safely.", "स्पष्ट स्थान और लापता व्यक्ति की जानकारी राहतकर्मियों को तेज़ी और सुरक्षा से काम करने में मदद करती है।"),
      difficulty: 2,
    },
  ],
  sourceIds: ["ifrc-first-aid", "who-emergency-care", "nhs-first-aid", "cdc-emergency", "erss-112"],
  tags: ["fire", "smoke", "burn", "electrical safety", "aag", "आग", "धुआँ", "जलन"],
  readingMinutes: 5,
};

const HOUSEHOLD_DISASTER_PREPAREDNESS: Lesson = {
  id: "household-disaster-preparedness",
  moduleId: "m28",
  title: b("Household disaster preparedness", "घर की आपदा तैयारी"),
  summary: b(
    "A simple plan, a small go-bag and agreed meeting points reduce panic when water, power or roads fail.",
    "सरल योजना, छोटा गो-बैग और तय मिलन स्थल पानी, बिजली या सड़क बंद होने पर घबराहट कम करते हैं।",
  ),
  objectives: [
    b("Make a household emergency plan with contacts and meeting points.", "संपर्क और मिलन स्थल के साथ घर की आपात योजना बनाएँ।"),
    b("List what belongs in a basic go-bag and how to keep documents safe.", "बुनियादी गो-बैग में क्या रखें और दस्तावेज़ सुरक्षित कैसे रखें, सूची बनाएँ।"),
    b("Plan support for children, older adults, disabled people and pets.", "बच्चों, वरिष्ठ नागरिकों, विकलांग लोगों और पालतू जानवरों के लिए सहायता की योजना बनाएँ।"),
  ],
  whyItMatters: b(
    "Disasters disrupt power, water, phones and roads at the same time. A plan made calmly before an emergency helps people act faster and look after those who need extra help.",
    "आपदा एक साथ बिजली, पानी, फोन और सड़कें बाधित करती है। शांति से पहले बनाई योजना लोगों को जल्दी कदम उठाने और ज़रूरतमंदों की देखभाल करने में मदद करती है।",
  ),
  plain: [
    b(
      "Pick a nearby meeting place and a second place outside your area. Agree who will check on children, older adults or neighbours who need help.",
      "पास का मिलन स्थल और इलाके के बाहर दूसरा स्थान चुनें। तय करें कि बच्चों, वरिष्ठ नागरिकों या ज़रूरतमंद पड़ोसियों का ध्यान कौन रखेगा।",
    ),
    b(
      "Keep a small go-bag with water, shelf-stable food, essential medicines, a torch, a power bank, copies of key documents and some cash.",
      "पानी, लंबे समय तक चलने वाला भोजन, ज़रूरी दवाएँ, टॉर्च, पावर बैंक, ज़रूरी दस्तावेज़ों की प्रतियाँ और थोड़ी नकदी के साथ छोटा गो-बैग रखें।",
    ),
    b(
      "Follow official alerts and evacuation instructions. Do not rely on rumours or social media forwards for danger warnings.",
      "आधिकारिक चेतावनियों और निकासी निर्देशों का पालन करें। खतरे की चेतावनी के लिए अफवाहों या सोशल मीडिया फॉरवर्ड पर भरोसा न करें।",
    ),
  ],
  definition: b(
    "Disaster preparedness is the practical planning and supplies a household keeps ready before an emergency. It supports, but does not replace, official emergency services.",
    "आपदा तैयारी वह व्यावहारिक योजना और आपूर्ति है जो घर आपात स्थिति से पहले तैयार रखता है। यह आधिकारिक आपातकालीन सेवाओं का सहारा है, उनका विकल्प नहीं।",
  ),
  anatomy: b(
    "There is no single organ here. Preparedness protects the whole household: it reduces injury risk, helps people with chronic illness continue essential medicines, and lowers stress on the heart and mind during danger.",
    "यहाँ कोई एक अंग नहीं है। तैयारी पूरे घर की रक्षा करती है: चोट का खतरा कम करती है, दीर्घकालिक बीमारी वालों को ज़रूरी दवाएँ जारी रखने में मदद करती है, और खतरे में हृदय व मन पर तनाव घटाती है।",
  ),
  causes: [
    b("Disruptions can come from floods, cyclones, earthquakes, heatwaves, fires, epidemics or long power cuts.", "व्यवधान बाढ़, चक्रवात, भूकंप, लू, आग, महामारी या लंबी बिजली कटौती से आ सकते हैं।"),
    b("Panic, unclear responsibilities and missing medicines or documents make the first hours harder.", "घबराहट, ज़िम्मेदारियों की अस्पष्टता और दवाओं या दस्तावेज़ों की कमी पहले घंटों को कठिन बनाती है।"),
  ],
  symptoms: {
    common: [b("Power cuts and phone network problems", "बिजली कटौती और फोन नेटवर्क की समस्या"), b("Family members separated or unsure what to do", "परिवार के सदस्य अलग या अनिश्चित हों कि क्या करें")],
    lessCommon: [b("Running out of drinking water or essential medicines", "पीने का पानी या ज़रूरी दवाएँ खत्म होना"), b("Anxiety and sleep problems during repeated alerts", "बार-बार चेतावनियों में चिंता और नींद की समस्या")],
    serious: [b("Someone with a chronic condition missing medicines or treatment", "दीर्घकालिक बीमारी वाले व्यक्ति की दवा या इलाज छूटना"), b("An unsafe shelter with no clean water or sanitation", "साफ पानी या शौचालय के बिना असुरक्षित आश्रय")],
    emergency: [b("Immediate danger from floodwater, fire, collapse or live wires", "बाढ़, आग, ढहने या जीवित तारों से तुरंत खतरा"), b("A medical emergency during a disaster", "आपदा के दौरान चिकित्सकीय आपात स्थिति")],
  },
  diagnosis: [
    b("There is no medical test for preparedness. Households review their plan, supplies and contacts regularly and replace expired items.", "तैयारी की कोई चिकित्सकीय जाँच नहीं है। घर नियमित रूप से अपनी योजना, आपूर्ति और संपर्क देखते हैं और एक्सपायर चीज़ें बदलते हैं।"),
  ],
  treatment: [
    b("During a disaster, follow official instructions and seek medical care for injuries or worsening illness. Community health workers and local services can guide people to medicines and care.", "आपदा के दौरान आधिकारिक निर्देश मानें और चोट या बिगड़ती बीमारी में चिकित्सकीय देखभाल लें। स्वास्थ्य कार्यकर्ता और स्थानीय सेवाएँ दवा व इलाज तक पहुँचने में मार्गदर्शन कर सकते हैं।"),
  ],
  prevention: [
    b("Keep important documents in a waterproof folder and store digital copies with a trusted family member.", "ज़रूरी दस्तावेज़ वॉटरप्रूफ फोल्डर में रखें और डिजिटल प्रतियाँ किसी भरोसेमंद परिवार के सदस्य के पास रखें।"),
    b("Review supplies every few months: water, torch batteries, medicines, first-aid items and phone charger.", "हर कुछ महीनों में आपूर्ति जाँचें: पानी, टॉर्च की बैटरी, दवाएँ, प्राथमिक चिकित्सा सामान और फोन चार्जर।"),
    b("Practise the plan at home and teach children how to call an emergency number and where to meet.", "घर पर योजना का अभ्यास करें और बच्चों को आपात नंबर पर कॉल करना तथा मिलन स्थल सिखाएँ।"),
  ],
  doNow: [
    b("Check your household's emergency numbers, meeting points and who needs help to move.", "अपने घर के आपात नंबर, मिलन स्थल और किसे चलने में मदद चाहिए, जाँचें।"),
    b("Pack a small go-bag and keep it where everyone can reach it, including a torch and power bank.", "छोटा गो-बैग बनाकर सबकी पहुँच में रखें, जिसमें टॉर्च और पावर बैंक हो।"),
    b("Listen to official local alerts and follow authorised evacuation routes when told.", "आधिकारिक स्थानीय चेतावनियाँ सुनें और कहने पर अधिकृत निकासी मार्ग अपनाएँ।"),
  ],
  avoid: [
    b("Do not rely on a single phone contact or a single exit.", "किसी एक फोन संपर्क या एक ही निकास पर भरोसा न करें।"),
    b("Do not spread unverified warnings or rumours.", "बिना जाँची चेतावनियाँ या अफवाहें न फैलाएँ।"),
    b("Do not use lifts, open flames or faulty wiring after a disaster.", "आपदा के बाद लिफ्ट, खुली लौ या खराब तारों का उपयोग न करें।"),
  ],
  scenario: {
    title: b("A cyclone warning arrives at night", "रात में चक्रवात की चेतावनी आती है"),
    body: b(
      "A cyclone warning is issued for your area. Your phone battery is low and your grandmother takes daily blood-pressure medicine. The family has no meeting point agreed.",
      "आपके इलाके के लिए चक्रवात की चेतावनी जारी होती है। फोन की बैटरी कम है और दादी रोज़ रक्तचाप की दवा लेती हैं। परिवार ने मिलन स्थल तय नहीं किया है।",
    ),
    takeaway: b("Follow official evacuation guidance, pack medicines, water, torch and power bank, agree a meeting point, and ask someone trusted to help your grandmother move safely.", "आधिकारिक निकासी मार्गदर्शन मानें, दवाएँ, पानी, टॉर्च और पावर बैंक लें, मिलन स्थल तय करें, और दादी को सुरक्षित ले जाने में मदद के लिए किसी भरोसेमंद को कहें।"),
  },
  terms: [
    { term: b("Go-bag", "गो-बैग"), meaning: b("A small packed bag with essentials to take if you must leave home quickly.", "जल्दी घर छोड़ना पड़े तो ज़रूरी चीज़ों वाला छोटा तैयार बैग।") },
    { term: b("Meeting point", "मिलन स्थल"), meaning: b("An agreed place where household members reconnect after being separated.", "अलग होने के बाद घर के सदस्य जहाँ दोबारा मिलने के लिए सहमत हों।") },
    { term: b("Official alert", "आधिकारिक चेतावनी"), meaning: b("A warning from a recognised authority such as the weather service or local administration.", "मान्यता प्राप्त संस्था जैसे मौसम सेवा या स्थानीय प्रशासन की चेतावनी।") },
  ],
  takeaways: [
    b("Agree a meeting point and who helps children, older adults and pets.", "मिलन स्थल तय करें और बच्चों, वरिष्ठ नागरिकों व पालतू जानवरों की मदद कौन करेगा।"),
    b("Keep a small go-bag with medicines, water, torch and documents.", "दवाएँ, पानी, टॉर्च और दस्तावेज़ों वाला छोटा गो-बैग रखें।"),
    b("Follow official alerts, not rumours.", "अफवाहों के बजाय आधिकारिक चेतावनियों का पालन करें।"),
  ],
  quiz: [
    {
      id: "q1",
      kind: "multiple-answer",
      prompt: b("Which items belong in a basic household go-bag? Select all that apply.", "बुनियादी घरेलू गो-बैग में कौन सी चीज़ें रखनी चाहिए? सभी चुनें।"),
      options: [
        b("Drinking water and essential medicines", "पीने का पानी और ज़रूरी दवाएँ"),
        b("Torch and power bank", "टॉर्च और पावर बैंक"),
        b("Copies of key documents", "ज़रूरी दस्तावेज़ों की प्रतियाँ"),
        b("All household furniture", "घर का सारा फर्नीचर"),
      ],
      answers: [0, 1, 2],
      explanation: b("Water, medicines, light, charging and documents are practical essentials; furniture is not.", "पानी, दवाएँ, रोशनी, चार्जिंग और दस्तावेज़ व्यावहारिक ज़रूरतें हैं; फर्नीचर नहीं।"),
      difficulty: 1,
    },
    {
      id: "q2",
      kind: "multiple-choice",
      prompt: b("Where should a household get evacuation instructions during a disaster?", "आपदा के दौरान घर को निकासी निर्देश कहाँ से लेने चाहिए?"),
      options: [
        b("Official local authorities and emergency services", "आधिकारिक स्थानीय प्रशासन और आपातकालीन सेवाएँ"),
        b("Random social media forwards", "सोशल मीडिया के अनजाने फॉरवर्ड"),
        b("Neighbours' guesses", "पड़ोसियों के अनुमान"),
        b("A rumour from the market", "बाज़ार की अफवाह"),
      ],
      answer: 0,
      explanation: b("Official sources give current, verified instructions. Rumours can send people toward danger.", "आधिकारिक स्रोत वर्तमान और जाँचे निर्देश देते हैं। अफवाहें लोगों को खतरे की ओर भेज सकती हैं।"),
      difficulty: 1,
    },
    {
      id: "q3",
      kind: "true-false",
      prompt: b("A household emergency plan should include help for children, older adults and people with disabilities.", "घर की आपात योजना में बच्चों, वरिष्ठ नागरिकों और विकलांग लोगों के लिए सहायता शामिल होनी चाहिए।"),
      options: [b("True", "सही"), b("False", "गलत")],
      answer: 0,
      explanation: b("People who need extra help should have a named helper and an accessible route in the plan.", "ज़्यादा मदद चाहने वालों के लिए योजना में नामित मददगार और सुलभ मार्ग होना चाहिए।"),
      difficulty: 1,
    },
    {
      id: "q4",
      kind: "short-answer",
      prompt: b("Name two ways to keep important documents safe for a disaster.", "आपदा के लिए ज़रूरी दस्तावेज़ सुरक्षित रखने के दो तरीके बताइए।"),
      modelAnswer: b("Keep originals in a waterproof folder and store digital copies with a trusted family member or secure account.", "मूल दस्तावेज़ वॉटरप्रूफ फोल्डर में रखें और डिजिटल प्रतियाँ भरोसेमंद परिवार के सदस्य या सुरक्षित अकाउंट में रखें।"),
      explanation: b("Waterproof storage and a trusted digital copy protect documents even if the home is damaged.", "वॉटरप्रूफ भंडारण और भरोसेमंद डिजिटल प्रति घर के नुकसान पर भी दस्तावेज़ बचाते हैं।"),
      difficulty: 2,
    },
  ],
  sourceIds: ["cdc-emergency", "ifrc-first-aid", "nhm-india", "indian-red-cross", "who-emergency-care"],
  tags: ["preparedness", "go-bag", "disaster plan", "taiyari", "आपदा", "तैयारी", "safety plan"],
  readingMinutes: 5,
};

export const DISASTER_PREPAREDNESS_LESSONS: Lesson[] = [
  FLOOD_WATER_SAFETY,
  FIRE_SMOKE_SAFETY,
  HOUSEHOLD_DISASTER_PREPAREDNESS,
];
