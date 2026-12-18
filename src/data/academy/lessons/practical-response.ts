import { b, type Lesson } from "../types";

/**
 * Level 4: practical civilian response.
 *
 * Written in Lifeline's own words from lay-rescuer and emergency-calling
 * guidance. It teaches awareness, calling and safe support — never dangerous
 * procedures, medication doses or a claim of clinical review.
 */

const SCENE_SAFETY_CALLING: Lesson = {
  id: "scene-safety-calling",
  moduleId: "m27",
  title: b("Scene safety and calling for help", "जगह की सुरक्षा और मदद बुलाना"),
  summary: b(
    "Check the scene, call the right emergency number, and give the information the operator needs without putting yourself in danger.",
    "जगह की जाँच करें, सही आपातकालीन नंबर पर कॉल करें, और खुद को खतरे में डाले बिना ऑपरेटर को ज़रूरी जानकारी दें।",
  ),
  objectives: [
    b("List the hazards that make a scene unsafe to approach.", "उन खतरों की सूची बनाएँ जो जगह को पास जाने के लिए असुरक्षित बनाते हैं।"),
    b("Make a clear emergency call using location, what happened and how many people are hurt.", "स्थान, क्या हुआ और कितने लोग घायल हैं — बताकर स्पष्ट आपात कॉल करें।"),
    b("Explain what a bystander should hand over when responders arrive.", "राहतकर्मी पहुँचने पर पास के व्यक्ति को क्या जानकारी सौंपनी चाहिए, समझाएँ।"),
  ],
  whyItMatters: b(
    "A responder who becomes a second casualty helps no one. A calm, accurate call sends the right help to the right place sooner.",
    "जो मददगार खुद दूसरा मरीज़ बन जाए, वह किसी की मदद नहीं कर पाता। शांत और सही कॉल से सही मदद सही जगह जल्दी पहुँचती है।",
  ),
  plain: [
    b(
      "Before you touch anyone, stop and look for danger: traffic, live wires, fire, gas, deep water, falling debris or violence.",
      "किसी को छूने से पहले रुकें और खतरा देखें: ट्रैफ़िक, बिजली के तार, आग, गैस, गहरा पानी, गिरता मलबा या हिंसा।",
    ),
    b(
      "If the scene is not safe, call for help from a safe distance and warn others. Do not enter to rescue someone without training and equipment.",
      "जगह सुरक्षित न हो तो सुरक्षित दूरी से मदद बुलाएँ और दूसरों को चेताएँ। बिना प्रशिक्षण और उपकरण के बचाने के लिए अंदर न जाएँ।",
    ),
    b(
      "When you call, say where you are first, then what happened and who needs help. Stay on the line until the operator ends the call.",
      "कॉल पर पहले अपना स्थान बताएँ, फिर क्या हुआ और किसे मदद चाहिए। ऑपरेटर के कहने तक लाइन पर रहें।",
    ),
  ],
  definition: b(
    "Scene safety means checking that the place where someone is hurt will not also injure you or others. Triage over the phone is the operator deciding which help to send first.",
    "जगह की सुरक्षा का अर्थ है यह देखना कि जहाँ कोई घायल है वह जगह आपको या दूसरों को भी चोट न पहुँचाए। फोन पर ट्राइएज का अर्थ है ऑपरेटर तय करता है कि पहले कौन सी मदद भेजनी है।",
  ),
  anatomy: b(
    "There is no single organ here. The 'patient' is the whole scene: people, traffic, fire, water, electricity and the space around the injured person.",
    "यहाँ कोई एक अंग नहीं है। 'मरीज़' पूरी जगह है: लोग, ट्रैफ़िक, आग, पानी, बिजली और घायल व्यक्ति के आसपास की जगह।",
  ),
  causes: [
    b("Most bystander injuries happen when someone rushes into traffic, water, smoke or a live electrical hazard.", "अधिकतर मददगार तब घायल होते हैं जब कोई ट्रैफ़िक, पानी, धुएँ या बिजली के खतरे में जल्दबाज़ी में घुसता है।"),
    b("Confusion about the emergency number or language can delay the call.", "आपातकालीन नंबर या भाषा को लेकर भ्रम कॉल में देरी कर सकता है।"),
  ],
  symptoms: {
    common: [b("A crowd gathering around an injured person near a road", "सड़क के पास घायल व्यक्ति के आसपास जमा भीड़"), b("Someone unsure which number to call", "किसी को समझ न आ रहा हो कि कौन सा नंबर मिलाना है")],
    lessCommon: [b("A fire alarm or gas smell near the scene", "घटनास्थल के पास फायर अलार्म या गैस की गंध"), b("A downed wire or flooded road", "गिरा हुआ तार या डूबी सड़क")],
    serious: [b("Traffic moving fast beside an injured person", "घायल व्यक्ति के पास तेज़ ट्रैफ़िक"), b("Smoke or flames spreading toward people", "धुआँ या आग लोगों की ओर बढ़ रही हो")],
    emergency: [b("The scene is unsafe for anyone to approach", "जगह किसी के भी पास जाने के लिए असुरक्षित हो"), b("A responder or bystander is also injured", "कोई मददगार या राहगीर भी घायल हो")],
  },
  diagnosis: [
    b("There is no medical test here; a responder or operator checks the scene for hazards and works out how many people need help.", "यहाँ कोई चिकित्सकीय जाँच नहीं है; राहतकर्मी या ऑपरेटर जगह के खतरे देखते हैं और तय करते हैं कि कितने लोगों को मदद चाहिए।"),
  ],
  treatment: [
    b("Calling emergency services, keeping the area clear and following the operator's instructions are the core actions. Trained responders provide medical treatment.", "आपातकालीन सेवाओं को कॉल करना, जगह खाली रखना और ऑपरेटर के निर्देश मानना मुख्य कदम हैं। चिकित्सकीय इलाज प्रशिक्षित राहतकर्मी करते हैं।"),
  ],
  prevention: [
    b("Save your local emergency number and your country's number before you need them.", "ज़रूरत पड़ने से पहले अपना स्थानीय आपात नंबर और देश का नंबर याद रखें या सहेजें।"),
    b("Agree with family or colleagues who will call and who will guide responders.", "परिवार या साथियों से तय करें कि कौन कॉल करेगा और कौन राहतकर्मियों का रास्ता देखेगा।"),
  ],
  doNow: [
    b("Move yourself and others to a safe place before calling if there is traffic, fire, gas or water.", "ट्रैफ़िक, आग, गैस या पानी का खतरा हो तो कॉल से पहले खुद को और दूसरों को सुरक्षित जगह ले जाएँ।"),
    b("Tell the operator your exact location or nearest landmark, what happened, how many people are hurt, and your phone number.", "ऑपरेटर को अपना सटीक स्थान या नज़दीकी पहचान, क्या हुआ, कितने लोग घायल हैं और अपना फोन नंबर बताएँ।"),
    b("Stay on the line, keep the area clear, and send someone to guide responders if it is safe.", "लाइन पर रहें, जगह खाली रखें, और सुरक्षित हो तो किसी को राहतकर्मियों का रास्ता दिखाने भेजें।"),
  ],
  avoid: [
    b("Do not enter moving traffic, deep water, smoke or an electrical hazard to reach someone.", "किसी तक पहुँचने के लिए तेज़ ट्रैफ़िक, गहरे पानी, धुएँ या बिजली के खतरे में न घुसें।"),
    b("Do not hang up before the operator says you can, and do not share the scene on social media while responders are on the way.", "ऑपरेटर के कहने से पहले फोन न काटें, और राहतकर्मियों के रास्ते में घटनास्थल का वीडियो सोशल मीडिया पर न डालें।"),
  ],
  scenario: {
    title: b("A fall beside a busy road", "व्यस्त सड़क के किनारे गिरना"),
    body: b(
      "You see a cyclist fall near a busy junction. Traffic is still moving fast. A bystander is about to run across the road to lift the cyclist up.",
      "आप देखते हैं कि एक साइकिल सवार व्यस्त चौराहे के पास गिर जाता है। ट्रैफ़िक अभी तेज़ी से चल रहा है। एक राहगीर साइकिल सवार को उठाने के लिए सड़क पार करने वाला है।",
    ),
    takeaway: b("Stop the bystander, call emergency services from the pavement, and wait for trained help unless the cyclist is in immediate danger from traffic.", "राहगीर को रोकें, फुटपाथ से आपातकालीन सेवाओं को कॉल करें, और जब तक साइकिल सवार को ट्रैफ़िक से तुरंत खतरा न हो तब तक प्रशिक्षित मदद का इंतज़ार करें।"),
  },
  terms: [
    { term: b("Scene safety", "जगह की सुरक्षा"), meaning: b("Checking for hazards before approaching so helpers do not become casualties.", "पास जाने से पहले खतरे देखना ताकि मददगार खुद घायल न हों।") },
    { term: b("Emergency number", "आपातकालीन नंबर"), meaning: b("The official number that connects you to police, ambulance or fire services, such as 112 in India.", "वह आधिकारिक नंबर जो पुलिस, एम्बुलेंस या फायर सेवा से जोड़ता है, जैसे भारत में 112।") },
    { term: b("Handover", "जानकारी सौंपना"), meaning: b("Telling arriving responders what you saw, what was done and what changed.", "आने वाले राहतकर्मियों को बताना कि आपने क्या देखा, क्या किया गया और क्या बदला।") },
  ],
  takeaways: [
    b("Your safety comes first; call from a safe place.", "आपकी सुरक्षा पहले है; सुरक्षित जगह से कॉल करें।"),
    b("Location first, then what happened and how many people need help.", "पहले स्थान, फिर क्या हुआ और कितने लोगों को मदद चाहिए।"),
    b("Stay on the line and keep the area clear for responders.", "लाइन पर रहें और राहतकर्मियों के लिए जगह खाली रखें।"),
  ],
  quiz: [
    {
      id: "q1",
      kind: "sequence",
      prompt: b("Put the emergency call steps in the safest order.", "आपात कॉल के चरणों को सबसे सुरक्षित क्रम में रखें।"),
      items: [
        b("Move to a safe place and check for hazards", "सुरक्षित जगह जाएँ और खतरे देखें"),
        b("Call the emergency number", "आपातकालीन नंबर पर कॉल करें"),
        b("Say your location, what happened and how many are hurt", "अपना स्थान, क्या हुआ और कितने घायल हैं बताएँ"),
        b("Stay on the line until the operator ends the call", "ऑपरेटर के कहने तक लाइन पर रहें"),
      ],
      explanation: b("Safety, the call, clear information and staying on the line keep the response accurate and timely.", "सुरक्षा, कॉल, स्पष्ट जानकारी और लाइन पर रहना मदद को सही और समय पर पहुँचाते हैं।"),
      difficulty: 2,
    },
    {
      id: "q2",
      kind: "multiple-choice",
      prompt: b("A car has hit a pole and a wire is down across the road. What is the safest action?", "एक कार खंभे से टकराई है और तार सड़क पर गिरा है। सबसे सुरक्षित कदम क्या है?"),
      options: [
        b("Keep everyone away and call emergency services from a safe distance", "सबको दूर रखें और सुरक्षित दूरी से आपातकालीन सेवाओं को कॉल करें"),
        b("Drag the wire away with your hands", "तार को हाथों से खींचकर हटाएँ"),
        b("Ask the driver to step out and move the car", "ड्राइवर से कार से बाहर निकलकर कार हटाने को कहें"),
        b("Wait for someone else to call and leave", "किसी और के कॉल करने का इंतज़ार करें और चले जाएँ"),
      ],
      answer: 0,
      explanation: b("A downed wire can carry live electricity. Keep a safe distance and call for trained help.", "गिरा हुआ तार बिजली का झटका दे सकता है। सुरक्षित दूरी रखें और प्रशिक्षित मदद बुलाएँ।"),
      difficulty: 1,
    },
    {
      id: "q3",
      kind: "true-false",
      prompt: b("If you are unsure of your exact address, you should describe the nearest landmark and road.", "अगर आपको अपना सटीक पता नहीं पता, तो नज़दीकी पहचान और सड़क बतानी चाहिए।"),
      options: [b("True", "सही"), b("False", "गलत")],
      answer: 0,
      explanation: b("A landmark helps responders find the location when an address is unclear.", "पता स्पष्ट न होने पर पहचान राहतकर्मियों को स्थान ढूँढने में मदद करती है।"),
      difficulty: 1,
    },
    {
      id: "q4",
      kind: "short-answer",
      prompt: b("Name three things you should tell the emergency operator.", "तीन बातें बताइए जो आप आपातकालीन ऑपरेटर को बतानी चाहिए।"),
      modelAnswer: b("Your location or nearest landmark, what happened, how many people are hurt and their condition, and your phone number.", "आपका स्थान या नज़दीकी पहचान, क्या हुआ, कितने लोग घायल हैं और उनकी हालत, और आपका फोन नंबर।"),
      explanation: b("These details decide what help is sent and how it reaches you.", "ये जानकारियाँ तय करती हैं कि कौन सी मदद भेजी जाए और वह आप तक कैसे पहुँचे।"),
      difficulty: 2,
    },
  ],
  sourceIds: ["ifrc-first-aid", "indian-red-cross", "erss-112", "who-emergency-care", "nhs-first-aid"],
  tags: ["scene safety", "emergency call", "112", "handover", "first responder", "आपात कॉल", "सुरक्षा"],
  readingMinutes: 5,
};

const SUPPORTING_DISTRESS: Lesson = {
  id: "supporting-distress",
  moduleId: "m27",
  title: b("Supporting someone in distress", "मुश्किल में किसी को सहारा देना"),
  summary: b(
    "Calm presence, clear information and connecting someone to real help — without diagnosing them or making promises you cannot keep.",
    "शांत उपस्थिति, स्पष्ट जानकारी और किसी को असली मदद से जोड़ना — बिना निदान किए और बिना ऐसे वादे किए जो निभा न सकें।",
  ),
  objectives: [
    b("Use simple listening and grounding steps for a person in acute distress.", "तेज़ मानसिक संकट में व्यक्ति के लिए सरल सुनने और संभालने के कदम अपनाएँ।"),
    b("Recognise when distress needs urgent emergency or mental-health help.", "पहचानें कि कब संकट में तत्काल आपात या मानसिक स्वास्थ्य मदद चाहिए।"),
    b("Support someone without diagnosing or promising confidentiality you cannot guarantee.", "बिना निदान किए और ऐसी गोपनीयता का वादा किए जो निभा न सकें, किसी को सहारा दें।"),
  ],
  whyItMatters: b(
    "How people are treated in the first minutes of distress affects whether they accept further help. Respectful support can connect someone to care.",
    "संकट के पहले कुछ मिनटों में लोगों के साथ व्यवहार तय करता है कि वे आगे मदद लेंगे या नहीं। सम्मानजनक सहारा किसी को देखभाल से जोड़ सकता है।",
  ),
  plain: [
    b(
      "Stay calm and stay near. Introduce yourself, ask what they need, and speak slowly in short sentences.",
      "शांत रहें और पास रहें। अपना परिचय दें, पूछें कि उन्हें क्या चाहिए, और धीरे-धीरे छोटे वाक्यों में बोलें।",
    ),
    b(
      "If someone is panicking, help them notice their surroundings and breathe slowly. Do not restrain them or shout.",
      "अगर कोई घबरा रहा है, तो उन्हें आसपास देखने और धीरे साँस लेने में मदद करें। उन्हें ज़ोर से पकड़ें या चिल्लाएँ नहीं।",
    ),
    b(
      "If they talk about ending their life or hurting themselves, take it seriously and help them reach emergency services or a mental-health professional now. Do not leave them alone if they are in immediate danger.",
      "अगर वे खुद को नुकसान पहुँचाने की बात करें, तो उसे गंभीरता से लें और उन्हें अभी आपातकालीन सेवाओं या मानसिक स्वास्थ्य पेशेवर तक पहुँचने में मदद करें। तुरंत खतरा हो तो उन्हें अकेला न छोड़ें।",
    ),
  ],
  definition: b(
    "Psychological first aid is calm, practical support that helps a person feel safe and connected to care. It is not therapy, diagnosis or a substitute for professional treatment.",
    "मनोवैज्ञानिक प्राथमिक सहायता शांत और व्यावहारिक सहारा है जो व्यक्ति को सुरक्षित महसूस कराता है और देखभाल से जोड़ता है। यह चिकित्सा, निदान या पेशेवर इलाज का विकल्प नहीं है।",
  ),
  anatomy: b(
    "The brain's threat response can make breathing fast and thoughts race. Slow breathing and a calm voice help lower immediate arousal; they do not treat an underlying condition.",
    "मस्तिष्क की खतरा प्रतिक्रिया से साँस तेज़ और विचार बेचैन हो सकते हैं। धीमी साँस और शांत आवाज़ तत्काल तनाव कम करने में मदद करती है; यह किसी बीमारी का इलाज नहीं है।",
  ),
  causes: [
    b("Sudden loss, accidents, violence, disaster, isolation or ongoing stress can overwhelm someone's usual coping.", "अचानक हानि, दुर्घटना, हिंसा, आपदा, अकेलापन या लगातार तनाव किसी की सामान्य सहनशीलता को बहा सकते हैं।"),
    b("Physical illness, pain, lack of sleep and some medicines can worsen distress; a clinician should assess those causes.", "शारीरिक बीमारी, दर्द, नींद की कमी और कुछ दवाएँ संकट बढ़ा सकती हैं; उन कारणों की जाँच चिकित्सक करे।"),
  ],
  symptoms: {
    common: [b("Shaking, crying, fast breathing or feeling numb", "काँपना, रोना, तेज़ साँस या सुन्न महसूस होना"), b("Trouble concentrating or making decisions", "ध्यान लगाने या निर्णय लेने में कठिनाई")],
    lessCommon: [b("Feeling detached from the surroundings", "आसपास से अलग महसूस होना"), b("Anger or irritability", "गुस्सा या चिड़चिड़ापन")],
    serious: [b("Saying they cannot cope or feel unsafe", "कहना कि वे संभाल नहीं सकते या असुरक्षित महसूस करते हैं"), b("Not eating, sleeping or caring for themselves for days", "कई दिनों तक न खाना, न सोना या अपना ध्यान न रखना")],
    emergency: [b("Talking of suicide or self-harm", "आत्महत्या या खुद को नुकसान पहुँचाने की बात"), b("Being in immediate danger from themselves or someone else", "खुद से या किसी और से तुरंत खतरा"), b("Confusion, unresponsiveness or a seizure", "भ्रम, बेहोशी या दौरा")],
  },
  diagnosis: [
    b("Only a qualified mental-health professional can diagnose a condition. A helper observes and listens, and does not label the person.", "केवल योग्य मानसिक स्वास्थ्य पेशेवर निदान कर सकता है। मददगार देखता और सुनता है, व्यक्ति पर लेबल नहीं लगाता।"),
  ],
  treatment: [
    b("Professional care may include talking therapies, social support and sometimes medicines prescribed by a clinician. A lay helper does not recommend medicines.", "पेशेवर देखभाल में बातचीत की चिकित्सा, सामाजिक सहारा और कभी-कभी चिकित्सक द्वारा लिखी दवाएँ शामिल हो सकती हैं। आम मददगार दवा की सलाह नहीं देता।"),
  ],
  prevention: [
    b("Learn to recognise warning signs in friends and family and keep helpline numbers handy.", "दोस्तों और परिवार में चेतावनी संकेत पहचानना सीखें और हेल्पलाइन नंबर पास रखें।"),
    b("Sleep, regular meals, movement and staying connected with people help protect mental health.", "नींद, नियमित भोजन, गतिविधि और लोगों से जुड़ाव मानसिक स्वास्थ्य की रक्षा में मदद करते हैं।"),
  ],
  doNow: [
    b("Stay with the person, keep your voice calm and ask simple questions such as 'Are you safe right now?'", "व्यक्ति के पास रहें, आवाज़ शांत रखें और सरल सवाल पूछें जैसे 'क्या आप अभी सुरक्षित हैं?'"),
    b("If there is immediate danger, call emergency services and do not leave them alone.", "तुरंत खतरा हो तो आपातकालीन सेवाओं को कॉल करें और उन्हें अकेला न छोड़ें।"),
    b("Help them contact a trusted person or a mental-health professional, and stay until someone else takes over.", "उन्हें किसी भरोसेमंद व्यक्ति या मानसिक स्वास्थ्य पेशेवर से संपर्क करने में मदद करें, और जब तक कोई और ज़िम्मेदारी न ले तब तक साथ रहें।"),
  ],
  avoid: [
    b("Do not say 'calm down', 'others have it worse' or promise that everything will be fine.", "यह न कहें 'शांत हो जाओ', 'दूसरों के साथ इससे बुरा हुआ है' या वादा न करें कि सब ठीक हो जाएगा।"),
    b("Do not diagnose, give medicine, or promise total confidentiality if someone is in danger.", "निदान न करें, दवा न दें, और खतरे की स्थिति में पूरी गोपनीयता का वादा न करें।"),
  ],
  scenario: {
    title: b("A friend who stops answering", "एक दोस्त जो जवाब देना बंद कर देता है"),
    body: b(
      "After a family bereavement, a colleague stops replying to messages and says 'there is no point in anything'. They are at home alone tonight.",
      "परिवार में किसी की मृत्यु के बाद एक सहकर्मी संदेशों का जवाब देना बंद कर देता है और कहता है 'अब किसी बात का मतलब नहीं'। वह आज रात घर पर अकेला है।",
    ),
    takeaway: b("Take the statement seriously, contact them directly, involve a trusted person or emergency help if they are in immediate danger, and do not leave them alone.", "बात को गंभीरता से लें, सीधे संपर्क करें, तुरंत खतरा हो तो किसी भरोसेमंद व्यक्ति या आपात मदद को शामिल करें, और उन्हें अकेला न छोड़ें।"),
  },
  terms: [
    { term: b("Psychological first aid", "मनोवैज्ञानिक प्राथमिक सहायता"), meaning: b("Calm, practical support that helps someone feel safe and connected to care.", "शांत, व्यावहारिक सहारा जो किसी को सुरक्षित महसूस कराता है और देखभाल से जोड़ता है।") },
    { term: b("Panic attack", "पैनिक अटैक"), meaning: b("A sudden episode of intense fear with fast heartbeat, breathing changes and a sense of losing control; it should be assessed if new or severe.", "तेज़ डर का अचानक दौरा जिसमें धड़कन तेज़, साँस बदली हुई और नियंत्रण खोने का एहसास हो; नया या गंभीर हो तो जाँच कराएँ।") },
    { term: b("Active listening", "सक्रिय सुनना"), meaning: b("Giving full attention and checking you understood, without judging or interrupting.", "पूरा ध्यान देना और बिना जज किए या टोके समझ की पुष्टि करना।") },
  ],
  takeaways: [
    b("Stay calm, stay near and listen without judgment.", "शांत रहें, पास रहें और बिना जज किए सुनें।"),
    b("Any talk of self-harm is an emergency: help them reach real help now.", "खुद को नुकसान की कोई बात आपात स्थिति है: उन्हें अभी असली मदद तक पहुँचाएँ।"),
    b("You support; qualified professionals diagnose and treat.", "आप सहारा देते हैं; निदान और इलाज योग्य पेशेवर करते हैं।"),
  ],
  quiz: [
    {
      id: "q1",
      kind: "multiple-answer",
      prompt: b("Which actions are appropriate psychological first aid? Select all that apply.", "कौन से कदम उचित मनोवैज्ञानिक प्राथमिक सहायता हैं? सभी चुनें।"),
      options: [
        b("Listening calmly without judging", "बिना जज किए शांत रहकर सुनना"),
        b("Helping them contact a trusted person or professional", "उन्हें भरोसेमंद व्यक्ति या पेशेवर से संपर्क करने में मदद करना"),
        b("Diagnosing them with a mental illness", "उन्हें मानसिक बीमारी का निदान देना"),
        b("Keeping them safe if there is immediate danger", "तुरंत खतरा हो तो उन्हें सुरक्षित रखना"),
      ],
      answers: [0, 1, 3],
      explanation: b("Listening, linking to help and safety support are first aid. Diagnosis belongs to a qualified professional.", "सुनना, मदद से जोड़ना और सुरक्षा सहारा प्राथमिक सहायता है। निदान योग्य पेशेवर का काम है।"),
      difficulty: 2,
    },
    {
      id: "q2",
      kind: "rapid-check",
      prompt: b("Someone says they want to end their life tonight. What should you do?", "कोई कहता है कि वह आज रात अपनी जान लेना चाहता है। आप क्या करेंगे?"),
      options: [
        b("Take it seriously and help them get emergency help now; do not leave them alone", "गंभीरता से लें और उन्हें अभी आपात मदद दिलाएँ; अकेला न छोड़ें"),
        b("Tell them to sleep and call tomorrow", "कहें कि सो जाएँ और कल कॉल करें"),
        b("Promise to keep it a secret and do nothing else", "राज़दारी का वादा करें और कुछ न करें"),
        b("Argue that they have no reason to feel this way", "बहस करें कि उनके पास ऐसा महसूस करने का कारण नहीं है"),
      ],
      answer: 0,
      explanation: b("Immediate risk of self-harm needs immediate help. Stay with them and connect them to emergency or crisis services.", "खुद को नुकसान का तत्काल खतरा हो तो तुरंत मदद चाहिए। साथ रहें और उन्हें आपात या संकट सेवा से जोड़ें।"),
      difficulty: 1,
    },
    {
      id: "q3",
      kind: "true-false",
      prompt: b("A lay helper can diagnose depression and recommend a medicine dose.", "आम मददगार अवसाद का निदान कर सकता है और दवा की मात्रा बता सकता है।"),
      options: [b("True", "सही"), b("False", "गलत")],
      answer: 1,
      explanation: b("Diagnosis and prescribing belong to qualified professionals. Lay helpers support and connect people to care.", "निदान और दवा लिखना योग्य पेशेवरों का काम है। आम मददगार सहारा देते हैं और देखभाल से जोड़ते हैं।"),
      difficulty: 1,
    },
    {
      id: "q4",
      kind: "scenario",
      prompt: b("A person is breathing fast and shaking after a road accident but is physically uninjured. What is the best response?", "सड़क दुर्घटना के बाद एक व्यक्ति तेज़ साँस ले रहा है और काँप रहा है पर शारीरिक रूप से घायल नहीं है। सबसे अच्छा उत्तर क्या है?"),
      options: [
        b("Speak calmly, keep them warm and safe, and help slow breathing", "शांत बोलें, उन्हें गर्म और सुरक्षित रखें, और साँस धीमी करने में मदद करें"),
        b("Tell them to stop overreacting", "कहें कि नाटक बंद करें"),
        b("Give them a sedative from your bag", "अपने बैग से नींद की दवा दें"),
        b("Leave them alone so they can recover", "अकेला छोड़ दें ताकि ठीक हो जाएँ"),
      ],
      answer: 0,
      explanation: b("Calm presence and a safe space help acute distress. Breathing disturbance after an accident still needs medical assessment if it persists or worsens.", "शांत उपस्थिति और सुरक्षित जगह तीव्र संकट में मदद करते हैं। दुर्घटना के बाद साँस की गड़बड़ी बनी रहे या बिगड़े तो चिकित्सकीय जाँच ज़रूरी है।"),
      difficulty: 2,
    },
  ],
  sourceIds: ["who-mental-health", "telemanas", "ifrc-first-aid", "who-emergency-care"],
  tags: ["psychological first aid", "mental health crisis", "listening", "self-harm", "support", "मानसिक स्वास्थ्य", "सहारा"],
  readingMinutes: 6,
};

export const PRACTICAL_RESPONSE_LESSONS: Lesson[] = [
  SCENE_SAFETY_CALLING,
  SUPPORTING_DISTRESS,
];
