import { b, type Bi } from "../types";
import { P, type Pair } from "./lessonBuilder";

/**
 * Branching civilian case studies (Academy 3.0).
 *
 * Practice-only simulations: they teach recognition and safe next steps,
 * never diagnosis of the reader, and they write no XP, streak or progress.
 * Each decision has exactly one safe option; feedback explains why. Cases
 * about emergencies surface emergency links in the debrief, and the player
 * itself contains no dialler, SOS, share or sensor action.
 */

export interface CaseDecision {
  id: string;
  prompt: Bi;
  options: Array<{ text: Bi; safe: boolean; feedback: Bi }>;
}

export interface AcademyCase {
  id: string;
  title: Bi;
  intro: Bi;
  /** Published lesson that teaches this case's core recognition. */
  lessonId: string;
  emergency?: boolean;
  decisions: CaseDecision[];
  debrief: Bi;
  /** What a healthcare professional might investigate next (literacy level). */
  professionalNext: Bi;
}

const opt = (text: Pair, safe: boolean, feedback: Pair) => ({
  text: b(text[0], text[1]),
  safe,
  feedback: b(feedback[0], feedback[1]),
});

export const ACADEMY_CASES: AcademyCase[] = [
  {
    id: "case-breathlessness",
    title: P("Sentences shrink to words", "वाक्य शब्दों में सिकुड़ जाते हैं"),
    intro: P(
      "A neighbour with asthma sits tripod-style, shoulders rising, speaking two words at a time. Her lips look dusky.",
      "दमा वाली पड़ोसी त्रिपोड मुद्रा में बैठी है, कंधे उठ रहे हैं, दो शब्दों में बोल रही है। उसके होंठ धूसर दिखते हैं।",
    ),
    lessonId: "asthma",
    emergency: true,
    decisions: [
      {
        id: "recognise",
        prompt: P("What do you notice first?", "आप सबसे पहले क्या नोटिस करते हैं?"),
        options: [
          opt(["Severe breathlessness — broken speech plus effort signals danger", "गंभीर साँस फूलना — टूटी बोली और प्रयास खतरा संकेत देते हैं"], true, ["Speech fragmentation plus accessory-muscle effort marks severe respiratory distress.", "बोली टूटना और सहायक मांसपेशी प्रयास गंभीर श्वसन संकट दर्शाते हैं।"]),
          opt(["She is probably just anxious, wait", "वह शायद केवल चिंतित है, रुकें"], false, ["Anxiety does not cause dusky lips and tripod posture together; treat breathlessness as medical until assessed.", "चिंता धूसर होंठ और त्रिपोड मुद्रा साथ नहीं करती; जाँच तक साँस फूलने को चिकित्सकीय मानें।"]),
          opt(["Offer food and drink to calm her", "शांत करने के लिए भोजन-पेय दें"], false, ["Nothing by mouth in severe breathlessness; aspiration risk rises as effort grows.", "गंभीर साँस फूलने में मुँह से कुछ नहीं; प्रयास बढ़ने पर आकांक्षा जोखिम बढ़ता है।"]),
        ],
      },
      {
        id: "position",
        prompt: P("How do you position her while help comes?", "मदद आने तक आप उसे कैसे स्थिति देते हैं?"),
        options: [
          opt(["Keep her upright, loosen tight clothing, stay with her", "उसे सीधी रखें, तंग कपड़े ढीले करें, साथ रहें"], true, ["Upright posture eases breathing mechanics; reassurance and presence matter.", "सीधी मुद्रा साँस यांत्रिकी आसान करती है; आश्वासन और उपस्थिति मायने रखते हैं।"]),
          opt(["Lay her flat to rest", "आराम के लिए लिटाएँ"], false, ["Flat worsens breathlessness in most severe respiratory distress.", "लेटना अधिकांश गंभीर श्वसन संकट में साँस फूलना बिगाड़ता है।"]),
          opt(["Make her walk to fresh air outside", "ताज़ा हवा के लिए बाहर चलवाएँ"], false, ["Exertion consumes the oxygen reserve she does not have.", "मेहनत वह ऑक्सीजन भंडार ख़र्च करती है जो उसके पास नहीं है।"]),
        ],
      },
      {
        id: "escalate",
        prompt: P("What about emergency services?", "आपातकालीन सेवाओं का क्या?"),
        options: [
          opt(["Call emergency services now and report speech, effort and colour", "अभी आपातकालीन सेवाएँ बुलाएँ और बोली, प्रयास, रंग बताएँ"], true, ["ABCDE-ordered reporting helps responders arrive prepared.", "एबीसीडीई क्रम से रिपोर्ट राहतकर्मियों को तैयार पहुँचने में मदद करती है।"]),
          opt(["Wait to see if her own inhaler works first", "पहले देखें कि उसका अपना इन्हेलर काम करता है या नहीं"], false, ["Her prescribed inhaler may be used by her; waiting to call delays definitive care.", "उसका निर्धारित इन्हेलर वह उपयोग कर सकती है; कॉल में देरी निश्चित देखभाल टालती है।"]),
          opt(["Drive her yourself slowly if she worsens", "बिगड़े तो स्वयं धीरे गाड़ी चलाएँ"], false, ["Deterioration en route without monitoring is the riskiest transport.", "निगरानी बिना रास्ते में बिगाड़ सबसे जोखिम भरा परिवहन है।"]),
        ],
      },
    ],
    debrief: P(
      "Severe breathlessness is a call-now emergency. Your jobs were recognition by speech and effort, upright positioning, and an ordered emergency call.",
      "गंभीर साँस फूलना अभी-कॉल आपातकाल है। आपके काम थे बोली और प्रयास से पहचान, सीधी स्थिति, और क्रमबद्ध आपातकालीन कॉल।",
    ),
    professionalNext: P(
      "Responders secure airway and breathing, measure oxygen, and treat the narrowed airways in hospital; the cause of this attack is then reviewed.",
      "राहतकर्मी वायुमार्ग और साँस सुरक्षित करते हैं, ऑक्सीजन मापते हैं, और अस्पताल में सँकरे वायुमार्गों का इलाज करते हैं; फिर इस दौरे का कारण समीक्षा होती है।",
    ),
  },
  {
    id: "case-chest-discomfort",
    title: P("Chest pressure with sweat", "पसीने के साथ छाती दबाव"),
    intro: P(
      "A 58-year-old man stops walking, hand pressed to his chest, sweating, saying it feels like pressure spreading to his arm.",
      "58 वर्षीय व्यक्ति चलना रोकता है, हाथ छाती पर दबाए, पसीने के साथ, कहता है बाँह तक फैलता दबाव जैसा लग रहा है।",
    ),
    lessonId: "heart-attack-angina",
    emergency: true,
    decisions: [
      {
        id: "recognise",
        prompt: P("How do you read this presentation?", "आप इस प्रस्तुति को कैसे पढ़ते हैं?"),
        options: [
          opt(["Possible heart attack pattern — emergency until proven otherwise", "संभावित दिल दौरा पैटर्न — साबित होने तक आपातकाल"], true, ["Central pressure with sweat and radiation is the classic warning cluster.", "पसीने और विकिरण के साथ केंद्रीय दबाव क्लासिक चेतावनी समूह है।"]),
          opt(["Probably indigestion, give antacid and wait", "शायद अपच है, एंटासिड देकर रुकें"], false, ["Indigestion is a diagnosis of exclusion after cardiac causes are assessed.", "हृदय कारण जाँचे जाने बाद ही अपच बहिष्करण निदान है।"]),
          opt(["Acid reflux is common, walk it off", "एसिड रिफ्लक्स आम है, चलकर ठीक करें"], false, ["Exertion during possible cardiac ischaemia raises demand and risk.", "संभावित हृदय अरक्तता में मेहनत माँग और जोखिम बढ़ाती है।"]),
        ],
      },
      {
        id: "act",
        prompt: P("What do you do in the next minutes?", "अगले मिनटों में आप क्या करते हैं?"),
        options: [
          opt(["Sit him down, call emergency now, note the time symptoms began", "उसे बिठाएँ, अभी आपातकाल बुलाएँ, लक्षण शुरू होने का समय नोट करें"], true, ["Rest lowers oxygen demand; onset time guides hospital assessment.", "विश्राम ऑक्सीजन माँग घटाता है; शुरुआत समय अस्पताल जाँच मार्गदर्शन करता है।"]),
          opt(["Drive him to the nearest chemist", "उसे सबसे निकट केमिस्ट तक गाड़ी चलाएँ"], false, ["A chemist cannot assess or treat a possible heart attack.", "केमिस्ट संभावित दिल दौरे का मूल्यांकन या इलाज नहीं कर सकता।"]),
          opt(["Give home painkillers and observe", "घर दर्दनिवारक देकर देखें"], false, ["Masking with analgesia delays the ECG and treatment window.", "दर्द सामन से ईसीजी और इलाज अवधि में देरी होती है।"]),
        ],
      },
      {
        id: "handover",
        prompt: P("What handover helps most?", "कौन सा हैंडओवर सबसे मदद करता है?"),
        options: [
          opt(["Onset time, pain character, medicines taken, known heart history", "शुरुआत समय, दर्द स्वभाव, ली गई दवाएँ, ज्ञात हृदय इतिहास"], true, ["Time, character, medicines and history shape the first hospital decisions.", "समय, स्वभाव, दवाएँ और इतिहास पहले अस्पताल निर्णय बनाते हैं।"]),
          opt(["Only his age and address", "केवल उम्र और पता"], false, ["Clinical pattern matters more than demographics alone.", "नैदानिक पैटर्न जनसांख्यिकी से अधिक मायने रखता है।"]),
          opt(["Nothing — let doctors find out", "कुछ नहीं — डॉक्टरों को खोजने दें"], false, ["Bystander timelines routinely change emergency decisions.", "पास के व्यक्ति की समयरेखाएँ नियमित आपातकालीन निर्णय बदलती हैं।"]),
        ],
      },
    ],
    debrief: P(
      "Chest pressure with sweating is a time-critical pattern. Rest, call, and time-note are the civilian contributions that matter most.",
      "पसीने के साथ छाती दबाव समय-महत्वपूर्ण पैटर्न है। विश्राम, कॉल और समय-नोट नागरिक योगदान हैं जो सबसे मायने रखते हैं।",
    ),
    professionalNext: P(
      "An ECG and blood markers distinguish heart attack from mimics while treatment to restore flow is arranged.",
      "ईसीजी और रक्त चिह्न प्रवाह बहाल करने का इलाज व्यवस्थित होते हुए दिल दौरे को नक़लों से अलग करते हैं।",
    ),
  },
  {
    id: "case-child-dehydration",
    title: P("A toddler who cannot drink", "छोटा बच्चा जो पी नहीं पाता"),
    intro: P(
      "A two-year-old with two days of diarrhoea refuses fluids, has a dry mouth, no tears when crying, and passes little urine.",
      "दो वर्षीय बच्चे को दो दिन दस्त हैं, तरल मना करता है, मुँह सूखा है, रोते समय आँसू नहीं, और कम मूत्र करता है।",
    ),
    lessonId: "child-fever",
    emergency: true,
    decisions: [
      {
        id: "recognise",
        prompt: P("What pattern is this?", "यह कौन सा पैटर्न है?"),
        options: [
          opt(["Dehydration with danger signs — same-day urgent assessment", "खतरे के संकेतों के साथ निर्जलीकरण — उसी दिन तत्काल जाँच"], true, ["Dry mouth, absent tears and oliguria in a toddler with diarrhoea are dehydration danger signs.", "दस्त वाले छोटे बच्चे में सूखा मुँह, अनुपस्थित आँसू और कम मूत्र निर्जलीकरण खतरे के संकेत हैं।"]),
          opt(["Normal toddler behaviour, wait a week", "सामान्य छोटा-बच्चा व्यवहार, एक हफ़्ते रुकें"], false, ["These are physiological danger signs, not temperament.", "ये शारीरिक खतरे के संकेत हैं, स्वभाव नहीं।"]),
          opt(["Give concentrated juice to compensate", "क्षतिपूर्ति के लिए गाढ़ा जूस दें"], false, ["Sugary concentrates can worsen osmotic diarrhoea.", "चीनी गाढ़ापन ऑस्मोटिक दस्त बिगाड़ सकता है।"]),
        ],
      },
      {
        id: "fluids",
        prompt: P("What fluids are appropriate now?", "अभी कौन से तरल उपयुक्त हैं?"),
        options: [
          opt(["Small frequent sips of oral rehydration solution as advised, while seeking care", "देखभाल खोजते हुए सलाह अनुसार मौखिक पुनर्जलीकरण घोल के छोटे बार-बार घूँट"], true, ["ORS replaces water and salts in balanced proportion; small sips suit a refusing toddler.", "ओआरएस संतुलित अनुपात में पानी और लवण बदलता है; छोटे घूँट मना करते छोटे बच्चे के अनुकूल हैं।"]),
          opt(["Plain water only, large volumes", "केवल सादा पानी, बड़ी मात्रा"], false, ["Large plain-water volumes without salts can dilute blood sodium dangerously.", "लवण बिना बड़ी मात्रा सादा पानी रक्त सोडियम ख़तरनाक पतला कर सकता है।"]),
          opt(["Stop all fluids to rest the gut", "आंत आराम के लिए सभी तरल रोकें"], false, ["Continuing losses without replacement deepen dehydration.", "प्रतिस्थापन बिना जारी हानियाँ निर्जलीकरण गहरा करती हैं।"]),
        ],
      },
      {
        id: "escalate",
        prompt: P("What about seeking care?", "देखभाल खोजने का क्या?"),
        options: [
          opt(["Urgent same-day paediatric assessment now", "अभी तत्काल उसी दिन बाल चिकित्सा जाँच"], true, ["Danger-sign dehydration in toddlers deteriorates fast; assessment cannot wait.", "छोटे बच्चों में खतरा-संकेत निर्जलीकरण तेज़ बिगड़ता है; जाँच रुक नहीं सकती।"]),
          opt(["Home remedies for a few more days", "कुछ दिन और घरेलू नुस्ख़े"], false, ["Days are the deterioration window here.", "यहाँ दिन बिगाड़ अवधि हैं।"]),
          opt(["Antibiotic from a neighbour", "पड़ोसी की एंटीबायोटिक"], false, ["Diarrhoea dehydration needs fluids and assessment; borrowed antibiotics miss both.", "दस्त निर्जलीकरण को तरल और जाँच चाहिए; उधार एंटीबायोटिक दोनों चूकती है।"]),
        ],
      },
    ],
    debrief: P(
      "Toddler dehydration declares itself through mouth, tears and urine — three bedside signs every caregiver can learn.",
      "छोटे बच्चे का निर्जलीकरण मुँह, आँसुओं और मूत्र से स्वयं घोषित करता है — तीन बिस्तर संकेत जो हर देखभालकर्ता सीख सकता है।",
    ),
    professionalNext: P(
      "Clinicians grade dehydration, give fluids by mouth or vein as needed, and search for the diarrhoea cause.",
      "डॉक्टर निर्जलीकरण श्रेणीबद्ध करते हैं, ज़रूरत अनुसार मुँह या शिरा से तरल देते हैं, और दस्त कारण खोजते हैं।",
    ),
  },
  {
    id: "case-older-confusion",
    title: P("Suddenly confused, over two days", "दो दिनों में अचानक भ्रमित"),
    intro: P(
      "An 80-year-old grandmother, sharp last week, is now fluctuating — lucid at breakfast, confused and sleepy by evening, with burning on urination.",
      "80 वर्षीय दादी, पिछले हफ़्ते तेज़, अब उतार-चढ़ाव में है — नाश्ते पर स्पष्ट, शाम तक भ्रमित और उनींदी, मूत्र में जलन के साथ।",
    ),
    lessonId: "ageing-falls-and-frailty",
    emergency: true,
    decisions: [
      {
        id: "pattern",
        prompt: P("How do you name this pattern?", "आप इस पैटर्न को क्या नाम देंगे?"),
        options: [
          opt(["Delirium — sudden fluctuating confusion needing same-day cause search", "डेलिरियम — कारण खोज चाहने वाला अचानक उतार-चढ़ाव भ्रम"], true, ["Hours-to-days fluctuation with a urinary symptom fits delirium, not dementia.", "घंटों-दिनों उतार-चढ़ाव मूत्र लक्षण के साथ डेलिरियम बैठता है, डिमेंशिया नहीं।"]),
          opt(["Ageing — she is getting old", "उम्र बढ़ना — वह बूढ़ी हो रही है"], false, ["Ageing does not fluctuate over two days.", "उम्र बढ़ना दो दिनों में उतार-चढ़ाव नहीं करता।"]),
          opt(["Dementia starting suddenly", "अचानक शुरू होता डिमेंशिया"], false, ["Dementia creeps over years; this arrived over days.", "डिमेंशिया वर्षों में रेंगता है; यह दिनों में आया।"]),
        ],
      },
      {
        id: "cause",
        prompt: P("What causes do you raise with the clinician?", "आप डॉक्टर के साथ कौन से कारण उठाते हैं?"),
        options: [
          opt(["Urinary infection, dehydration, constipation, new medicines", "मूत्र संक्रमण, निर्जलीकरण, कब्ज़, नई दवाएँ"], true, ["Delirium causes in older adults are often mundane and reversible.", "वरिष्ठों में डेलिरियम कारण अक्सर साधारण और उलटने योग्य होते हैं।"]),
          opt(["Only brain scan matters", "केवल मस्तिष्क स्कैन मायने रखता है"], false, ["Reversible systemic causes are checked first and relieve fastest.", "उलटने योग्य प्रणालीगत कारण पहले जाँचे जाते हैं और सबसे तेज़ राहत देते हैं।"]),
          opt(["Family stress, nothing medical", "पारिवारिक तनाव, कुछ चिकित्सकीय नहीं"], false, ["Fluctuating confusion is medical information, not family commentary.", "उतार-चढ़ाव भ्रम चिकित्सकीय जानकारी है, पारिवारिक टिप्पणी नहीं।"]),
        ],
      },
      {
        id: "act",
        prompt: P("What happens today?", "आज क्या होता है?"),
        options: [
          opt(["Same-day medical assessment; bring the full medicine list", "उसी दिन चिकित्सकीय जाँच; पूरी दवा सूची ले जाएँ"], true, ["Medicine review plus infection and hydration screens usually find the driver.", "दवा समीक्षा और संक्रमण-जलयोजन जाँच आमतौर पर चालक खोजती हैं।"]),
          opt(["Wait a month to see the pattern", "पैटर्न देखने के लिए महीना रुकें"], false, ["Delirium causes worsen with waiting in older adults.", "डेलिरियम कारण वरिष्ठों में इंतज़ार से बिगड़ते हैं।"]),
          opt(["Start a neighbour's sleeping tablet", "पड़ोसी की नींद गोली शुरू करें"], false, ["Sedatives deepen delirium.", "नींद दवाएँ डेलिरियम गहरा करती हैं।"]),
        ],
      },
    ],
    debrief: P(
      "Sudden confusion in an older adult is delirium until proven otherwise — find infection, dehydration or drug causes the same day.",
      "वरिष्ठ में अचानक भ्रम साबित होने तक डेलिरियम है — उसी दिन संक्रमण, निर्जलीकरण या दवा कारण खोजें।",
    ),
    professionalNext: P(
      "Clinicians screen urine and blood, review medicines and hydration, and treat the found cause, often restoring clarity within days.",
      "डॉक्टर मूत्र और रक्त जाँचते हैं, दवाएँ और जलयोजन समीक्षा करते हैं, और मिला कारण इलाज करते हैं, अक्सर दिनों में स्पष्टता बहाल करते हैं।",
    ),
  },
  {
    id: "case-allergic-reaction",
    title: P("Hives, swelling, noisy breathing", "पित्ती, सूजन, शोरयुक्त साँस"),
    intro: P(
      "Minutes after a wedding snack, a guest develops widespread itchy hives, swollen lips and noisy breathing, then feels faint.",
      "शादी के नाश्ते के मिनटों बाद एक मेहमान को व्यापक खुजली पित्ती, सूजे होंठ और शोरयुक्त साँस होती है, फिर बेहोशी महसूस होती है।",
    ),
    lessonId: "shock-and-severe-allergy",
    emergency: true,
    decisions: [
      {
        id: "recognise",
        prompt: P("What pattern is developing?", "कौन सा पैटर्न विकसित हो रहा है?"),
        options: [
          opt(["Anaphylaxis pattern — skin plus airway plus faintness after a trigger", "एनाफिलैक्सिस पैटर्न — ट्रिगर बाद त्वचा, वायुमार्ग और बेहोशी"], true, ["Three systems announcing together after a trigger is the anaphylaxis signature.", "ट्रिगर बाद तीन तंत्रों की साथ घोषणा एनाफिलैक्सिस हस्ताक्षर है।"]),
          opt(["Simple rash, watch it spread", "साधारण दाना, फैलाव देखें"], false, ["Airway signs convert rash-watching into emergency action.", "वायुमार्ग संकेत दाना-देखने को आपातकालीन कार्रवाई में बदलते हैं।"]),
          opt(["Food poisoning only", "केवल खाद्य विषाक्तता"], false, ["Swelling airway plus faintness is allergy physiology, not gut infection.", "सूजता वायुमार्ग और बेहोशी एलर्जी शरीर-क्रिया है, आंत संक्रमण नहीं।"]),
        ],
      },
      {
        id: "position",
        prompt: P("How do you help positioning?", "आप स्थिति में कैसे मदद करते हैं?"),
        options: [
          opt(["Sit upright if breathing struggles; lie flat legs up if faintness dominates and breathing allows; keep warm", "साँस संघर्ष हो तो सीधा बिठाएँ; बेहोशी प्रधान और साँस अनुमति दे तो टाँगें उठाकर लिटाएँ; गर्म रखें"], true, ["Position follows the dominant threat — breathing or circulation.", "स्थिति प्रधान खतरे अनुसार होती है — साँस या संचार।"]),
          opt(["Make him walk around to shake it off", "झाड़ने के लिए चलवाएँ"], false, ["Exertion accelerates collapse in distributive shock.", "मेहनत वितरणात्मक शॉक में ध्वस्तता तेज़ करती है।"]),
          opt(["Give water and snacks", "पानी और नाश्ता दें"], false, ["Nothing by mouth with a swelling airway.", "सूजते वायुमार्ग के साथ मुँह से कुछ नहीं।"]),
        ],
      },
      {
        id: "call",
        prompt: P("Emergency services?", "आपातकालीन सेवाएँ?"),
        options: [
          opt(["Call now; report trigger, skin, airway and faintness in order", "अभी कॉल करें; क्रम में ट्रिगर, त्वचा, वायुमार्ग, बेहोशी बताएँ"], true, ["Ordered reporting mobilises the right response first time.", "क्रमबद्ध रिपोर्ट सही प्रतिक्रिया पहली बार जुटाती है।"]),
          opt(["Wait for antihistamine at home to work", "घर एंटीहिस्टामिन के काम का इंतज़ार करें"], false, ["Oral antihistamines cannot reverse airway swelling and collapse speed.", "मुँह एंटीहिस्टामिन वायुमार्ग सूजन और ध्वस्तता गति उलट नहीं सकते।"]),
          opt(["Drive to a distant famous hospital", "दूर प्रसिद्ध अस्पताल गाड़ी चलाएँ"], false, ["Nearest emergency capability wins minutes in anaphylaxis.", "एनाफिलैक्सिस में सबसे निकट आपातकालीन क्षमता मिनट जीतती है।"]),
        ],
      },
    ],
    debrief: P(
      "Trigger plus skin plus airway or faintness is anaphylaxis until proven otherwise — position, warmth, ordered call.",
      "ट्रिगर, त्वचा और वायुमार्ग या बेहोशी साबित होने तक एनाफिलैक्सिस है — स्थिति, गर्माहट, क्रमबद्ध कॉल।",
    ),
    professionalNext: P(
      "Responders give emergency adrenaline per protocol and hospital care monitors for delayed rebound reactions.",
      "राहतकर्मी प्रोटोकॉल अनुसार आपातकालीन एड्रेनलिन देते हैं और अस्पताल देखभाल विलंबित प्रतिक्षेप प्रतिक्रियाओं के लिए निगरानी करती है।",
    ),
  },
  {
    id: "case-head-injury",
    title: P("The player who wants back on", "खिलाड़ी जो लौटना चाहता है"),
    intro: P(
      "A teenage footballer collides head-to-head, seems foggy for a minute, then insists he is fine and wants to continue.",
      "एक किशोर फुटबॉलर सिर-से-सिर टकराता है, एक मिनट धुँधला लगता है, फिर कहता है ठीक है और जारी रखना चाहता है।",
    ),
    lessonId: "fractures-and-head-injury",
    emergency: true,
    decisions: [
      {
        id: "remove",
        prompt: P("What is the correct first decision?", "सही पहला निर्णय क्या है?"),
        options: [
          opt(["Remove from play immediately — fogginess benches, no same-day return", "तुरंत खेल से हटाएँ — धुँधलापन बेंच करता है, उसी दिन वापसी नहीं"], true, ["Concussion symptoms mandate removal; same-day return risks second-impact and bleeding.", "आघात लक्षण हटाना अनिवार्य करते हैं; उसी दिन वापसी दूसरे-आघात और रक्तस्राव जोखिम करती है।"]),
          opt(["Let him decide — he knows his body", "उसे निर्णय करने दें — वह अपना शरीर जानता है"], false, ["Injured brains are poor judges of injured brains.", "घायल मस्तिष्क घायल मस्तिष्क के ख़राब न्यायाधीश हैं।"]),
          opt(["Water and two minutes on the bench", "पानी और बेंच पर दो मिनट"], false, ["Brief rest does not clear concussion.", "संक्षिप्त आराम आघात क्लीन नहीं करता।"]),
        ],
      },
      {
        id: "watch",
        prompt: P("What do you watch for afterwards?", "बाद में आप क्या देखते हैं?"),
        options: [
          opt(["Repeated vomiting, worsening headache, drowsiness, weakness, seizure, unequal pupils", "बार-बार उल्टी, बिगड़ता सिरदर्द, उनींदापन, कमज़ोरी, दौरा, असमान पुतलियाँ"], true, ["Those are the head-injury red flags demanding emergency assessment.", "वे सिर चोट लाल झंडे हैं जो आपातकालीन जाँच माँगते हैं।"]),
          opt(["Appetite returning normally", "सामान्य लौटती भूख"], false, ["Appetite is not a neurological monitoring sign.", "भूख तंत्रिका निगरानी संकेत नहीं है।"]),
          opt(["Whether he sleeps through the night unwatched", "वह रात अनदेखे सोता है या नहीं"], false, ["Unwatched sleep after head injury hides deterioration.", "सिर चोट बाद अनदेखी नींद बिगाड़ छिपाती है।"]),
        ],
      },
      {
        id: "clearance",
        prompt: P("Who clears return to play?", "खेल में वापसी की अनुमति कौन देता है?"),
        options: [
          opt(["A clinician after symptom review", "लक्षण समीक्षा बाद डॉक्टर"], true, ["Return-to-play clearance is clinical, symptom-guided and graduated.", "वापसी अनुमति नैदानिक, लक्षण-मार्गदर्शित और क्रमिक होती है।"]),
          opt(["The player when painkiller works", "खिलाड़ी जब दर्दनिवारक काम करे"], false, ["Masking pain returns risk, not clearance.", "दर्द छिपाना जोखिम लौटाता है, अनुमति नहीं।"]),
          opt(["Coach if the match is important", "मैच महत्वपूर्ण हो तो कोच"], false, ["Match importance never overrides brain injury rules.", "मैच महत्व मस्तिष्क चोट नियमों को कभी नहीं उलटता।"]),
        ],
      },
    ],
    debrief: P(
      "Fogginess after a head clash ends the day's play. Watch red flags, and let clinicians — not courage — clear return.",
      "सिर टक्कर बाद धुँधलापन दिन का खेल समाप्त करता है। लाल झंडे देखें, और वापसी की अनुमति डॉक्टरों को — हिम्मत को नहीं — दें।",
    ),
    professionalNext: P(
      "Clinicians grade concussion, image when red flags demand, and set a graduated return plan.",
      "डॉक्टर आघात श्रेणीबद्ध करते हैं, लाल झंडे माँगने पर इमेजिंग करते हैं, और क्रमिक वापसी योजना तय करते हैं।",
    ),
  },
  {
    id: "case-lab-report",
    title: P("An unfamiliar blood report at midnight", "आधी रात अपरिचित रक्त रिपोर्ट"),
    intro: P(
      "A healthy man receives his report at midnight: one value flagged high, borderline. He feels well and cannot sleep.",
      "एक स्वस्थ व्यक्ति को आधी रात रिपोर्ट मिलती है: एक मान ऊँचा चिह्नित, सीमा पर। उसे अच्छा महसूस होता है और नींद नहीं आती।",
    ),
    lessonId: "understanding-lab-reports",
    decisions: [
      {
        id: "read",
        prompt: P("How do you read this single arrow?", "आप इस एक तीर को कैसे पढ़ते हैं?"),
        options: [
          opt(["Likely variation until patterned — review with symptoms, priors and repeat", "पैटर्न तक संभावित भिन्नता — लक्षणों, पिछली रिपोर्टों और दोहराव के साथ समीक्षा"], true, ["Reference ranges flag about one in twenty healthy results by definition.", "संदर्भ सीमाएँ परिभाषा से लगभग बीस में एक स्वस्थ परिणाम चिह्नित करती हैं।"]),
          opt(["Disease proven — start self-treatment", "बीमारी सिद्ध — स्वयं इलाज शुरू करें"], false, ["Single borderline values are the weakest evidence in medicine.", "एकल सीमा मान चिकित्सा में सबसे कमज़ोर साक्ष्य हैं।"]),
          opt(["Lab is always wrong, ignore forever", "प्रयोगशाला हमेशा ग़लत, हमेशा अनदेखा करें"], false, ["Trends need reports; dismissal loses real signals.", "रुझानों को रिपोर्ट चाहिए; अनदेखी असली संकेत खोती है।"]),
        ],
      },
      {
        id: "context",
        prompt: P("What context comes before panic?", "घबराहट से पहले कौन सा संदर्भ आता है?"),
        options: [
          opt(["Symptoms, prior reports, fasting/exercise/medicines before sampling", "नमूनाकरण से पहले लक्षण, पिछली रिपोर्टें, उपवास/व्यायाम/दवाएँ"], true, ["Pattern, trend and sampling conditions sort noise from signal.", "पैटर्न, रुझान और नमूनाकरण स्थितियाँ शोर से संकेत अलग करती हैं।"]),
          opt(["Only the arrow colour", "केवल तीर रंग"], false, ["Colour flags ranges, not meaning.", "रंग सीमाएँ चिह्नित करता है, अर्थ नहीं।"]),
          opt(["A neighbour's similar report", "पड़ोसी की समान रिपोर्ट"], false, ["Ranges are personal-pattern problems, not neighbour comparisons.", "सीमाएँ व्यक्तिगत-पैटर्न समस्याएँ हैं, पड़ोसी तुलना नहीं।"]),
        ],
      },
      {
        id: "act",
        prompt: P("What is the sane next step?", "समझदार अगला कदम क्या है?"),
        options: [
          opt(["Clinician review in context; repeat testing if advised", "संदर्भ में डॉक्टर समीक्षा; सलाह हो तो दोहरा परीक्षण"], true, ["Review converts an arrow into a plan proportionate to evidence.", "समीक्षा तीर को साक्ष्य के समानुपातिक योजना में बदलती है।"]),
          opt(["Midnight emergency for a well person with one borderline value", "एक सीमा मान वाले स्वस्थ व्यक्ति के लिए आधी रात आपातकाल"], false, ["Well-person borderline single values are morning-review problems, not midnight emergencies.", "स्वस्थ-व्यक्ति सीमा एकल मान सुबह-समीक्षा समस्याएँ हैं, आधी रात आपातकाल नहीं।"]),
          opt(["Buy the supplement the internet suggests", "इंटरनेट सुझाया पूरक ख़रीदें"], false, ["Unverified products treat anxiety, not findings.", "अप्रमाणित उत्पाद चिंता का इलाज करते हैं, निष्कर्षों का नहीं।"]),
        ],
      },
    ],
    debrief: P(
      "Healthy plus one arrow equals repeat-in-context. Pattern plus symptoms plus trend is when arrows earn urgency.",
      "स्वस्थ और एक तीर संदर्भ-दोहराव के बराबर है। पैटर्न, लक्षण और रुझान तब तीर तत्कालिकता कमाते हैं।",
    ),
    professionalNext: P(
      "The ordering clinician patterns linked results, repeats borderline values, and images or treats only coherent findings.",
      "आदेश देने वाले डॉक्टर जुड़े परिणाम पैटर्न करते हैं, सीमा मान दोहराते हैं, और केवल सुसंगत निष्कर्षों की इमेजिंग या इलाज करते हैं।",
    ),
  },
  {
    id: "case-sports-knee",
    title: P("The knee that popped and swelled", "घुटना जो फटा/पॉप हुआ और सूजा"),
    intro: P(
      "A young footballer twists, feels a pop, and within the hour the knee is swollen. She cannot bear weight and it buckles.",
      "एक युवा फुटबॉलर मुड़ती है, पॉप महसूस करती है, और घंटे भर में घुटना सूज जाता है। वह वज़न नहीं सह पाती और धँसता है।",
    ),
    lessonId: "bones-joints-and-muscles",
    decisions: [
      {
        id: "protect",
        prompt: P("What do you do first on the pitch?", "मैदान पर आप सबसे पहले क्या करते हैं?"),
        options: [
          opt(["Stop play, protect the knee, do not test by walking", "खेल रोकें, घुटने की रक्षा करें, चलकर न परखें"], true, ["Pop plus rapid swelling plus instability suggests internal injury; testing worsens it.", "पॉप, तेज़ सूजन और अस्थिरता आंतरिक चोट संकेत देते हैं; परखना बिगाड़ता है।"]),
          opt(["Walk it off to test it", "परखने के लिए चलकर ठीक करें"], false, ["Weight-testing a possibly internal injury damages further.", "संभावित आंतरिक चोट पर वज़न-परख आगे क्षति करती है।"]),
          opt(["Massage and heat immediately", "तुरंत मसाज और गर्मी दें"], false, ["Fresh injury needs protection and cold, not massage or heat.", "ताज़ा चोट को सुरक्षा और ठंड चाहिए, मसाज या गर्मी नहीं।"]),
        ],
      },
      {
        id: "early",
        prompt: P("Early lay care in the first hours?", "पहले घंटों में साधारण देखभाल?"),
        options: [
          opt(["Rest, elevation, cold over cloth, support as found", "आराम, ऊँचाई, कपड़े पर ठंड, जैसी मिली सहायता"], true, ["Protection, elevation and cold limit swelling while assessment is arranged.", "सुरक्षा, ऊँचाई और ठंड जाँच व्यवस्थित होते समय सूजन सीमित करते हैं।"]),
          opt(["Continue the match if pain settles", "दर्द घटे तो मैच जारी रखें"], false, ["A buckling knee ends play until assessed.", "धँसता घुटना जाँच तक खेल समाप्त करता है।"]),
          opt(["Strong painkillers to mask and return", "छिपाने और लौटने के लिए तेज़ दर्दनिवारक"], false, ["Masking returns risk, not stability.", "छिपाना जोखिम लौटाता है, स्थिरता नहीं।"]),
        ],
      },
      {
        id: "assess",
        prompt: P("What assessment follows?", "कौन सी जाँच होती है?"),
        options: [
          opt(["Prompt clinical examination; imaging if internal injury suspected", "तुरंत नैदानिक परीक्षा; आंतरिक चोट संदेह हो तो इमेजिंग"], true, ["Mechanism plus rapid swelling plus instability is an assessment pattern, not a wait pattern.", "तंत्र, तेज़ सूजन और अस्थिरता मिलकर जाँच पैटर्न बनाते हैं, इंतज़ार पैटर्न नहीं।"]),
          opt(["Wait weeks regardless of swelling", "सूजन के बावजूद हफ़्ते रुकें"], false, ["Rapid swelling after twist is the timeline that matters.", "मुड़ने बाद तेज़ सूजन वह समयरेखा है जो मायने रखती है।"]),
          opt(["Herbal paste and tightening bandage", "जड़ी पेस्ट और कसी पट्टी"], false, ["Pastes do not stabilise cruciate injury; tight bands impair circulation.", "पेस्ट क्रूसिएट चोट स्थिर नहीं करते; कसी पट्टी संचार बिगाड़ती है।"]),
        ],
      },
    ],
    debrief: P(
      "Pop, rapid swelling and buckling is an internal-knee-injury pattern: protect, cold, elevate, assess — never test by walking.",
      "पॉप, तेज़ सूजन और धँसना आंतरिक-घुटना-चोट पैटर्न है: सुरक्षा करें, ठंड दें, ऊँचा करें, जाँचें — चलकर कभी न परखें।",
    ),
    professionalNext: P(
      "Examination and often MRI grade ligament and meniscus injury; rehabilitation rebuilds strength after the plan is set.",
      "परीक्षा और अक्सर एमआरआई स्नायु और मेनिस्कस चोट श्रेणीबद्ध करते हैं; योजना तय होने बाद पुनर्वास शक्ति बनाता है।",
    ),
  },
];

const caseIndex = new Map(ACADEMY_CASES.map((c) => [c.id, c]));

export function caseById(id: string | undefined): AcademyCase | undefined {
  return id ? caseIndex.get(id) : undefined;
}

/** Integrity check for the case engine. Empty means sound. */
export function academyCaseIssues(): string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const c of ACADEMY_CASES) {
    if (seen.has(c.id)) issues.push(`duplicate case id ${c.id}`);
    seen.add(c.id);
    if (c.decisions.length < 3) issues.push(`case ${c.id} has fewer than three decisions`);
    for (const decision of c.decisions) {
      const safeCount = decision.options.filter((option) => option.safe).length;
      if (safeCount !== 1) issues.push(`case ${c.id} decision ${decision.id} has ${safeCount} safe options`);
      if (decision.options.length < 3) issues.push(`case ${c.id} decision ${decision.id} has too few options`);
      for (const option of decision.options) {
        if (!option.text.en.trim() || !option.text.hi.trim()) issues.push(`case ${c.id} decision ${decision.id} has an untranslated option`);
        if (!option.feedback.en.trim() || !option.feedback.hi.trim()) issues.push(`case ${c.id} decision ${decision.id} has untranslated feedback`);
      }
    }
    if (!c.debrief.en.trim() || !c.debrief.hi.trim()) issues.push(`case ${c.id} has an untranslated debrief`);
  }
  return issues;
}
