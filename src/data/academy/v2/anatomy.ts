import { b, type Bi } from "../types";

/**
 * Interactive anatomy explorer data.
 *
 * Every entry is a plain-language description of a body system or organ and a
 * warning sign a civilian should recognise. There are no procedures, no doses
 * and no graphic images: each organ is a labelled shape on a simple silhouette.
 * All of it is educational and awaiting clinical review.
 */

export type AnatomySystemId =
  | "cardiovascular"
  | "respiratory"
  | "nervous"
  | "digestive"
  | "urinary"
  | "musculoskeletal"
  | "endocrine"
  | "immune";

export type AnatomyView = "front" | "back";

export interface AnatomySystem {
  id: AnatomySystemId;
  title: Bi;
  description: Bi;
}

export interface AnatomyOrgan {
  id: string;
  name: Bi;
  system: AnatomySystemId;
  /** Which silhouette view the marker sits on. */
  view: AnatomyView;
  /** Marker position as a percentage of the figure box. */
  x: number;
  y: number;
  /** Visual weight of the marker. */
  size: "sm" | "md" | "lg";
  structure: Bi;
  functions: Bi[];
  diseases: Bi[];
  warnings: Bi[];
  /** A published academy lesson that covers this organ, when one exists. */
  lessonId?: string;
}

export const ANATOMY_SYSTEMS: AnatomySystem[] = [
  {
    id: "cardiovascular",
    title: b("Heart and circulation", "हृदय और संचार"),
    description: b(
      "The heart pumps blood through arteries, veins and tiny capillaries so every cell receives oxygen and fuel.",
      "हृदय खून को धमनियों, शिराओं और सूक्ष्म केशिकाओं से पंप करता है ताकि हर कोशिका को ऑक्सीजन और ऊर्जा मिले।",
    ),
  },
  {
    id: "respiratory",
    title: b("Breathing", "श्वसन"),
    description: b(
      "The airway, lungs and diaphragm move oxygen in and carbon dioxide out.",
      "वायुमार्ग, फेफड़े और डायाफ्राम ऑक्सीजन अंदर और कार्बन डाइऑक्साइड बाहर ले जाते हैं।",
    ),
  },
  {
    id: "nervous",
    title: b("Brain and nerves", "मस्तिष्क और तंत्रिकाएँ"),
    description: b(
      "The brain and spinal cord control movement, senses, speech, memory and the body's automatic functions.",
      "मस्तिष्क और मेरुदंड गति, इंद्रियाँ, बोली, स्मृति और शरीर के स्वचालित काम नियंत्रित करते हैं।",
    ),
  },
  {
    id: "digestive",
    title: b("Digestion", "पाचन"),
    description: b(
      "Food is broken down, nutrients are absorbed and waste is prepared for removal.",
      "भोजन टूटता है, पोषक तत्व अवशोषित होते हैं और अपशिष्ट निकालने के लिए तैयार होता है।",
    ),
  },
  {
    id: "urinary",
    title: b("Kidneys and water balance", "गुर्दे और जल संतुलन"),
    description: b(
      "The kidneys filter blood, balance water and salts, and make urine.",
      "गुर्दे खून छानते, पानी और लवण संतुलित करते और पेशाब बनाते हैं।",
    ),
  },
  {
    id: "musculoskeletal",
    title: b("Bones and muscles", "हड्डियाँ और मांसपेशियाँ"),
    description: b(
      "Bones give shape and protect organs; muscles pull on them to move the body.",
      "हड्डियाँ आकार देती और अंगों की रक्षा करती हैं; मांसपेशियाँ खींचकर शरीर चलाती हैं।",
    ),
  },
  {
    id: "endocrine",
    title: b("Hormones", "हार्मोन"),
    description: b(
      "Glands release hormones that control growth, sugar, stress, sleep and reproduction.",
      "ग्रंथियाँ हार्मोन छोड़ती हैं जो वृद्धि, शर्करा, तनाव, नींद और प्रजनन नियंत्रित करते हैं।",
    ),
  },
  {
    id: "immune",
    title: b("Defence and lymph", "रक्षा और लसीका"),
    description: b(
      "White cells, lymph nodes, the spleen and the skin work together against infection.",
      "श्वेत कोशिकाएँ, लसीका ग्रंथियाँ, प्लीहा और त्वचा संक्रमण के खिलाफ मिलकर काम करते हैं।",
    ),
  },
];

export const ANATOMY_ORGANS: AnatomyOrgan[] = [
  {
    id: "heart",
    name: b("Heart", "हृदय"),
    system: "cardiovascular",
    view: "front",
    x: 47,
    y: 33,
    size: "lg",
    structure: b(
      "A muscular pump with four chambers. The right side sends blood to the lungs; the left side sends it to the body.",
      "चार कक्षों वाला मांसपेशीय पंप। दायाँ भाग खून फेफड़ों को, बायाँ भाग शरीर को भेजता है।",
    ),
    functions: [
      b("Pumps oxygen-rich blood to every organ.", "ऑक्सीजन युक्त खून हर अंग तक पंप करता है।"),
      b("Keeps blood pressure steady with valves and a regular rhythm.", "वाल्व और नियमित लय से रक्तचाप स्थिर रखता है।"),
    ],
    diseases: [
      b("Heart attack when a coronary artery is blocked.", "कोरोनरी धमनी बंद होने पर दिल का दौरा।"),
      b("Heart failure when the pump becomes weak.", "पंप कमज़ोर होने पर हृदय विफलता।"),
      b("Arrhythmia when the rhythm becomes irregular.", "लय बिगड़ने पर अनियमित धड़कन।"),
    ],
    warnings: [
      b("Chest pressure with sweating, nausea or pain spreading to the arm or jaw — call 112.", "सीने में दबाव के साथ पसीना, उल्टी या बाँह-जबड़े तक फैलता दर्द — 112 पर कॉल करें।"),
      b("Sudden collapse with no normal breathing is cardiac arrest — call and start the chain.", "अचानक गिरना और सामान्य साँस न होना हृदय रुकना है — कॉल करें और श्रृंखला शुरू करें।"),
    ],
    lessonId: "heart-circulation",
  },
  {
    id: "aorta",
    name: b("Aorta", "महाधमनी"),
    system: "cardiovascular",
    view: "front",
    x: 52,
    y: 40,
    size: "sm",
    structure: b(
      "The largest artery, curving out of the heart and branching to the whole body.",
      "सबसे बड़ी धमनी, हृदय से निकलकर पूरे शरीर में शाखाएँ बनाती है।",
    ),
    functions: [b("Carries oxygen-rich blood away from the heart.", "ऑक्सीजन युक्त खून हृदय से दूर ले जाती है।")],
    diseases: [b("Aneurysm, a weakened and widened wall.", "एन्यूरिज़्म, कमज़ोर और फैली दीवार।")],
    warnings: [b("Sudden tearing chest or back pain is an emergency.", "अचानक फटता सीने या पीठ का दर्द आपातकाल है।")],
  },
  {
    id: "lungs",
    name: b("Lungs", "फेफड़े"),
    system: "respiratory",
    view: "front",
    x: 40,
    y: 32,
    size: "lg",
    structure: b(
      "Two spongy organs with millions of tiny air sacs where oxygen enters the blood.",
      "दो स्पंजी अंग जिनमें लाखों सूक्ष्म वायु थैली होती हैं जहाँ ऑक्सीजन खून में जाती है।",
    ),
    functions: [
      b("Exchanges oxygen for carbon dioxide.", "ऑक्सीजन के बदले कार्बन डाइऑक्साइड निकालते हैं।"),
      b("Helps control the acid balance of the body.", "शरीर का अम्ल संतुलन नियंत्रित करने में मदद करते हैं।"),
    ],
    diseases: [
      b("Pneumonia, an infection of the air sacs.", "निमोनिया, वायु थैली का संक्रमण।"),
      b("Asthma, narrowed and inflamed airways.", "दमा, सिकुड़े और सूजे वायुमार्ग।"),
      b("Tuberculosis, a bacterial lung infection.", "तपेदिक, फेफड़े का जीवाणु संक्रमण।"),
    ],
    warnings: [
      b("Breathing that is fast, laboured or cannot complete a sentence — call 112.", "तेज़, कठिन साँस या वाक्य पूरा न कर पाना — 112 पर कॉल करें।"),
      b("Coughing blood needs urgent medical assessment.", "खून वाली खाँसी की तुरंत जाँच ज़रूरी है।"),
    ],
    lessonId: "asthma",
  },
  {
    id: "airway",
    name: b("Airway and voice box", "वायुमार्ग और स्वरयंत्र"),
    system: "respiratory",
    view: "front",
    x: 50,
    y: 18,
    size: "sm",
    structure: b(
      "The nose, throat and voice box form the passage to the lungs. The epiglottis closes it during swallowing.",
      "नाक, गला और स्वरयंत्र फेफड़ों तक का रास्ता बनाते हैं। निगलते समय एपिग्लॉटिस इसे बंद करता है।",
    ),
    functions: [b("Warms, filters and carries air to the lungs.", "हवा को गर्म, साफ़ करके फेफड़ों तक पहुँचाता है।")],
    diseases: [b("Blockage by food, swelling or a foreign object.", "भोजन, सूजन या बाहरी वस्तु से रुकावट।")],
    warnings: [
      b("Cannot speak or cough, or noisy gasping — treat as choking now.", "बोल या खाँस न पाना, या सुनाई देने वाली हाँफ — अभी दम घुटना मानें।"),
      b("Lip or tongue swelling with a hoarse voice is an emergency.", "होंठ-जीभ की सूजन और भारी आवाज़ आपातकाल है।"),
    ],
  },
  {
    id: "brain",
    name: b("Brain", "मस्तिष्क"),
    system: "nervous",
    view: "front",
    x: 50,
    y: 9,
    size: "lg",
    structure: b(
      "About 86 billion nerve cells organised into regions for movement, senses, speech, memory and emotion.",
      "लगभग 86 अरब तंत्रिका कोशिकाएँ गति, इंद्रिय, बोली, स्मृति और भावना के क्षेत्रों में व्यवस्थित।",
    ),
    functions: [
      b("Controls movement, speech, thought and memory.", "गति, बोली, विचार और स्मृति नियंत्रित करता है।"),
      b("Regulates breathing, temperature and sleep through the brainstem.", "मस्तिष्क तना से साँस, तापमान और नींद नियंत्रित करता है।"),
    ],
    diseases: [
      b("Stroke when blood supply is interrupted.", "खून की पहुँच रुकने पर स्ट्रोक।"),
      b("Epilepsy with recurrent seizures.", "बार-बार दौरे वाली मिर्गी।"),
      b("Meningitis, an infection of the coverings.", "मस्तिष्क ज्वर, आवरण का संक्रमण।"),
    ],
    warnings: [
      b("Sudden face droop, arm weakness or slurred speech — call 112 now.", "अचानक चेहरा लटकना, बाँह की कमज़ोरी या लड़खड़ाती बोली — अभी 112 पर कॉल करें।"),
      b("A first seizure, or one lasting over five minutes, needs emergency help.", "पहला दौरा या पाँच मिनट से ज़्यादा चलने वाला दौरा आपातकालीन मदद चाहता है।"),
    ],
    lessonId: "stroke",
  },
  {
    id: "spinal-cord",
    name: b("Spinal cord", "मेरुदंड"),
    system: "nervous",
    view: "back",
    x: 50,
    y: 36,
    size: "md",
    structure: b(
      "A bundle of nerves inside the spine linking the brain to the body.",
      "रीढ़ के अंदर तंत्रिकाओं का गुच्छा जो मस्तिष्क को शरीर से जोड़ता है।",
    ),
    functions: [b("Carries signals for movement and sensation.", "गति और संवेदना के संकेत ले जाता है।")],
    diseases: [b("Injury from a fall or collision.", "गिरने या टक्कर से चोट।")],
    warnings: [
      b("Numbness, weakness or loss of bladder control after an injury needs urgent care.", "चोट के बाद सुन्नपन, कमज़ोरी या पेशाब पर नियंत्रण खोना तुरंत इलाज चाहता है।"),
      b("Do not move a person with a suspected spine injury unless there is immediate danger.", "तत्काल खतरा न हो तो रीढ़ की संभावित चोट वाले को न हिलाएँ।"),
    ],
  },
  {
    id: "stomach",
    name: b("Stomach", "पेट"),
    system: "digestive",
    view: "front",
    x: 43,
    y: 44,
    size: "md",
    structure: b(
      "A muscular bag that mixes food with acid and enzymes.",
      "मांसपेशीय थैली जो भोजन को अम्ल और एंजाइम से मिलाती है।",
    ),
    functions: [b("Breaks food into a paste and starts protein digestion.", "भोजन को पेस्ट में तोड़ता और प्रोटीन पाचन शुरू करता है।")],
    diseases: [b("Gastritis, ulcer and reflux.", "गैस्ट्राइटिस, अल्सर और रिफ्लक्स।")],
    warnings: [b("Vomiting blood or black stools is an emergency.", "खून की उल्टी या काला मल आपातकाल है।")],
    lessonId: "body-organisation",
  },
  {
    id: "liver",
    name: b("Liver", "यकृत"),
    system: "digestive",
    view: "front",
    x: 57,
    y: 41,
    size: "lg",
    structure: b(
      "The largest internal organ, on the right side under the ribs.",
      "सबसे बड़ा आंतरिक अंग, पसलियों के नीचे दाईं ओर।",
    ),
    functions: [
      b("Processes nutrients and removes toxins.", "पोषक तत्व संसाधित करता और विषैले पदार्थ निकालता है।"),
      b("Makes bile, clotting proteins and stores energy.", "पित्त, थक्का प्रोटीन बनाता और ऊर्जा संचित करता है।"),
    ],
    diseases: [b("Hepatitis, fatty liver and cirrhosis.", "हेपेटाइटिस, फैटी लिवर और सिरोसिस।")],
    warnings: [b("Yellow eyes with confusion or bleeding needs urgent care.", "पीली आँखें के साथ भ्रम या रक्तस्राव में तुरंत इलाज लें।")],
  },
  {
    id: "intestines",
    name: b("Intestines", "आंतें"),
    system: "digestive",
    view: "front",
    x: 50,
    y: 52,
    size: "lg",
    structure: b(
      "A long coiled tube: the small intestine absorbs nutrients, the large intestine absorbs water.",
      "लंबी कुंडलित नली: छोटी आंत पोषक तत्व, बड़ी आंत पानी अवशोषित करती है।",
    ),
    functions: [b("Absorbs nutrients and forms stool.", "पोषक तत्व अवशोषित करती और मल बनाती है।")],
    diseases: [b("Gastroenteritis, appendicitis and obstruction.", "गैस्ट्रोएंटेराइटिस, अपेंडिसाइटिस और रुकावट।")],
    warnings: [
      b("Severe pain that settles in the lower right abdomen with fever may be appendicitis.", "बुखार के साथ निचले दाएँ पेट में बैठता तेज़ दर्द अपेंडिसाइटिस हो सकता है।"),
      b("A rigid, silent abdomen needs emergency assessment.", "सख़्त, शांत पेट की आपातकालीन जाँच ज़रूरी है।"),
    ],
    lessonId: "body-organisation",
  },
  {
    id: "kidneys",
    name: b("Kidneys", "गुर्दे"),
    system: "urinary",
    view: "back",
    x: 58,
    y: 44,
    size: "md",
    structure: b(
      "Two bean-shaped filters behind the abdomen, each with about a million filtering units.",
      "पेट के पीछे दो सेम के आकार के फ़िल्टर, हर एक में लगभग दस लाख छानने वाली इकाइयाँ।",
    ),
    functions: [
      b("Filters waste and extra water into urine.", "अपशिष्ट और अतिरिक्त पानी पेशाब में छानते हैं।"),
      b("Controls blood pressure and salt balance.", "रक्तचाप और लवण संतुलन नियंत्रित करते हैं।"),
    ],
    diseases: [b("Kidney stones, infection and chronic kidney disease.", "पथरी, संक्रमण और दीर्घकालिक गुर्दा रोग।")],
    warnings: [
      b("Passing very little urine with swelling and breathlessness needs urgent care.", "सूजन और साँस फूलने के साथ बहुत कम पेशाब जाना तुरंत इलाज चाहता है।"),
      b("Fever with pain in the back and burning urine suggests kidney infection.", "पीठ दर्द और जलन वाले पेशाब के साथ बुखार गुर्दे के संक्रमण का संकेत है।"),
    ],
  },
  {
    id: "spine",
    name: b("Spine", "रीढ़"),
    system: "musculoskeletal",
    view: "back",
    x: 50,
    y: 24,
    size: "md",
    structure: b(
      "Thirty-three bones stacked with discs that support the body and protect the cord.",
      "तैंतीस हड्डियाँ डिस्क के साथ जुड़ी जो शरीर सहारती और मेरुदंड बचाती हैं।",
    ),
    functions: [b("Supports the trunk and allows bending and twisting.", "धड़ सहारता और झुकने-मुड़ने देता है।")],
    diseases: [b("Disc prolapse, fracture and osteoporosis.", "डिस्क खिसकना, फ्रैक्चर और ऑस्टियोपोरोसिस।")],
    warnings: [b("Back pain with leg weakness or lost bladder control needs urgent assessment.", "पैर की कमज़ोरी या पेशाब पर नियंत्रण खोने के साथ पीठ दर्द की तुरंत जाँच चाहिए।")],
  },
  {
    id: "shoulder",
    name: b("Shoulder and arm", "कंधा और बाँह"),
    system: "musculoskeletal",
    view: "back",
    x: 32,
    y: 26,
    size: "sm",
    structure: b(
      "A ball-and-socket joint with muscles, tendons and the collarbone.",
      "गेंद-और-खाँचा जोड़, मांसपेशियों, टेंडन और कॉलरबोन के साथ।",
    ),
    functions: [b("Allows lifting, reaching and fine hand movement.", "उठाना, पहुँचना और हाथ की बारीक गति देता है।")],
    diseases: [b("Dislocation, fracture and frozen shoulder.", "जोड़ हटना, फ्रैक्चर और अकड़ा कंधा।")],
    warnings: [
      b("A deformed joint, or one that cannot be used, should be assessed before it is moved.", "विकृत जोड़, या जो इस्तेमाल न हो सके, हिलाने से पहले जाँचें।"),
      b("Weakness and drooping on one side with slurred speech is a stroke sign, not an arm injury.", "एक तरफ़ कमज़ोरी-लटकन और लड़खड़ाती बोली स्ट्रोक का संकेत है, बाँह की चोट नहीं।"),
    ],
  },
  {
    id: "hip-knee",
    name: b("Hip and knee", "कूल्हा और घुटना"),
    system: "musculoskeletal",
    view: "back",
    x: 43,
    y: 66,
    size: "md",
    structure: b(
      "Large weight-bearing joints with cartilage, ligaments and strong muscles.",
      "वज़न उठाने वाले बड़े जोड़, कार्टिलेज, लिगामेंट और मज़बूत मांसपेशियों के साथ।",
    ),
    functions: [b("Carry body weight and allow walking.", "शरीर का वज़न उठाते और चलने देते हैं।")],
    diseases: [b("Osteoarthritis, fracture and ligament tear.", "गठिया, फ्रैक्चर और लिगामेंट टूटना।")],
    warnings: [
      b("After a fall, a shortened or rotated leg suggests a hip fracture — do not walk on it.", "गिरने के बाद छोटा या मुड़ा पैर कूल्हे के फ्रैक्चर का संकेत है — उस पर न चलें।"),
      b("A hot, swollen joint with fever needs same-day assessment.", "बुखार के साथ गर्म, सूजा जोड़ उसी दिन जाँचा जाना चाहिए।"),
    ],
  },
  {
    id: "thyroid",
    name: b("Thyroid", "थाइरॉइड"),
    system: "endocrine",
    view: "front",
    x: 50,
    y: 23,
    size: "sm",
    structure: b(
      "A butterfly-shaped gland in the front of the neck.",
      "गर्दन के सामने तितली के आकार की ग्रंथि।",
    ),
    functions: [b("Controls how fast the body uses energy.", "शरीर ऊर्जा कितनी तेज़ी से उपयोग करे, नियंत्रित करती है।")],
    diseases: [b("Underactive or overactive thyroid, and goitre.", "कम या ज़्यादा सक्रिय थाइरॉइड, और घेंघा।")],
    warnings: [b("A rapidly growing neck swelling with trouble breathing or swallowing needs urgent care.", "साँस या निगल में तकलीफ़ के साथ तेज़ी से बढ़ती गर्दन की सूजन को तुरंत इलाज चाहिए।")],
  },
  {
    id: "pancreas",
    name: b("Pancreas", "अग्न्याशय"),
    system: "endocrine",
    view: "front",
    x: 48,
    y: 47,
    size: "sm",
    structure: b(
      "A long gland behind the stomach that makes insulin and digestive enzymes.",
      "पेट के पीछे लंबी ग्रंथि जो इंसुलिन और पाचक एंजाइम बनाती है।",
    ),
    functions: [
      b("Releases insulin to control blood sugar.", "रक्त शर्करा नियंत्रित करने के लिए इंसुलिन छोड़ता है।"),
      b("Produces enzymes that digest fat and protein.", "वसा और प्रोटीन पचाने वाले एंजाइम बनाता है।"),
    ],
    diseases: [b("Diabetes, pancreatitis and pancreatic cancer.", "मधुमेह, अग्न्याशय शोथ और अग्न्याशय कैंसर।")],
    warnings: [b("Severe upper abdominal pain radiating to the back with vomiting needs urgent care.", "उल्टी के साथ पीठ तक जाता तेज़ ऊपरी पेट दर्द तुरंत इलाज चाहता है।")],
  },
  {
    id: "spleen",
    name: b("Spleen", "प्लीहा"),
    system: "immune",
    view: "back",
    x: 42,
    y: 40,
    size: "sm",
    structure: b(
      "A small organ on the left side that filters blood and helps fight infection.",
      "बाईं ओर छोटा अंग जो खून छानता और संक्रमण से लड़ने में मदद करता है।",
    ),
    functions: [b("Removes old blood cells and supports white cells.", "पुरानी रक्त कोशिकाएँ हटाता और श्वेत कोशिकाओं की मदद करता है।")],
    diseases: [b("Enlargement, rupture after injury, and low platelets.", "बढ़ना, चोट से फटना और कम प्लेटलेट।")],
    warnings: [b("Left upper abdominal pain and dizziness after a blow can mean internal bleeding.", "चोट के बाद बाएँ ऊपरी पेट में दर्द और चक्कर अंदरूनी रक्तस्राव हो सकता है।")],
  },
  {
    id: "lymph-nodes",
    name: b("Lymph nodes", "लसीका ग्रंथियाँ"),
    system: "immune",
    view: "front",
    x: 61,
    y: 24,
    size: "sm",
    structure: b(
      "Small bean-shaped filters in the neck, armpit and groin.",
      "गर्दन, बगल और कमर के जोड़ में छोटे सेम के आकार के फ़िल्टर।",
    ),
    functions: [b("Trap germs and activate white cells.", "कीटाणु फँसाती और श्वेत कोशिकाएँ सक्रिय करती हैं।")],
    diseases: [b("Reactive swelling during infection, and lymphoma.", "संक्रमण में प्रतिक्रियात्मक सूजन, और लिम्फोमा।")],
    warnings: [b("A hard, painless node that keeps growing past a few weeks needs assessment.", "कुछ हफ़्तों से बढ़ता सख़्त, दर्दरहित गांठ जाँचा जाना चाहिए।")],
  },
  {
    id: "skin",
    name: b("Skin", "त्वचा"),
    system: "immune",
    view: "front",
    x: 64,
    y: 30,
    size: "md",
    structure: b(
      "The body's largest organ: a waterproof outer layer over a working layer with glands, nerves and hair roots.",
      "शरीर का सबसे बड़ा अंग: कार्य परत — ग्रंथियों, तंत्रिकाओं और बाल जड़ों सहित — पर जलरोधी बाहरी परत।",
    ),
    functions: [
      b("Keeps germs out and water in.", "कीटाणुओं को बाहर और पानी अंदर रखती है।"),
      b("Senses touch, pain and temperature; cools by sweating.", "स्पर्श, दर्द और तापमान भाँपती है; पसीने से ठंडक करती है।"),
    ],
    diseases: [b("Eczema, psoriasis, infections, burns and skin cancers.", "एक्ज़िमा, सोरायसिस, संक्रमण, जलन और त्वचा कैंसर।")],
    warnings: [b("Spreading redness with fever, a sore unhealed after weeks, or a changing mole needs prompt assessment.", "बुखार के साथ फैलती लालिमा, हफ़्तों न भरा घाव, या बदलता तिल तुरंत जाँच चाहता है।")],
    lessonId: "skin-barrier-and-wounds",
  },
  {
    id: "eyes",
    name: b("Eyes", "आँखें"),
    system: "nervous",
    view: "front",
    x: 44,
    y: 11,
    size: "sm",
    structure: b(
      "Lens and cornea focus light onto the retina, whose cells convert it to nerve signals for the brain.",
      "लेंस और कॉर्निया प्रकाश रेटिना पर केंद्रित करते हैं, जिसकी कोशिकाएँ इसे मस्तिष्क के लिए तंत्रिका संकेतों में बदलती हैं।",
    ),
    functions: [
      b("Provide sharp central and wide peripheral vision.", "तीखी केंद्रीय और चौड़ी परिधीय दृष्टि देती हैं।"),
      b("Adjust pupil size for light and distance.", "रोशनी और दूरी के लिए पुतली आकार समायोजित करती हैं।")],
    diseases: [b("Refractive errors, cataract, glaucoma and retinal detachment.", "वर्तन दोष, मोतियाबिंद, ग्लूकोमा और रेटिना अलगाव।")],
    warnings: [b("Sudden vision loss, a curtain-like shadow, flashes or a shower of new floaters needs same-day emergency eye care.", "अचानक दृष्टि हानि, पर्दा-जैसी छाया, चमक या नए तैरते धब्बों की बौछार उसी दिन आपातकालीन आँख देखभाल चाहती है।")],
    lessonId: "sensory-organs",
  },
  {
    id: "ears",
    name: b("Ears", "कान"),
    system: "nervous",
    view: "front",
    x: 58,
    y: 12,
    size: "sm",
    structure: b(
      "Outer ear funnels sound to the eardrum; tiny bones pass vibration to the cochlea spiral; the same inner ear senses balance.",
      "बाहरी कान ध्वनि कान के पर्दे तक भेजता है; छोटी हड्डियाँ कंपन कॉक्लिया सर्पिल तक पहुँचाती हैं; वही आंतरिक कान संतुलन भाँपता है।",
    ),
    functions: [
      b("Convert sound movement into hearing signals.", "ध्वनि गति को श्रवण संकेतों में बदलते हैं।"),
      b("Sense head turns for balance.", "संतुलन के लिए सिर घुमाव भाँपते हैं।")],
    diseases: [b("Wax blockage, middle-ear infection, hearing loss and tinnitus.", "मैल रुकावट, मध्य-कान संक्रमण, श्रवण हानि और टिनिटस।")],
    warnings: [b("Sudden one-sided hearing loss, vertigo with weakness, or discharge with fever needs urgent assessment.", "अचानक एकतरफ़ा श्रवण हानि, कमज़ोरी के साथ चक्कर, या बुखार के साथ स्राव तत्काल जाँच चाहता है।")],
    lessonId: "sensory-organs",
  },
  {
    id: "bladder",
    name: b("Urinary bladder", "मूत्राशय"),
    system: "urinary",
    view: "front",
    x: 50,
    y: 52,
    size: "md",
    structure: b(
      "A muscular storage pouch below the kidneys that stretches as it fills and empties through a controlled outlet.",
      "गुर्दों के नीचे मांसपेशीय भंडारण थैला जो भरते ही फैलता है और नियंत्रित निकास से खाली होता है।",
    ),
    functions: [
      b("Stores urine made by the kidneys until a convenient time.", "सुविधाजनक समय तक गुर्दों द्वारा बनाए मूत्र का भंडारण करता है।"),
      b("Reports fullness through nerve sensors.", "तंत्रिका सेंसरों से भरेपन की सूचना देता है।")],
    diseases: [b("Urinary infection, overactivity, retention and stones passing through.", "मूत्र संक्रमण, अतिसक्रियता, मूत्र रुकना और गुज़रती पथरी।")],
    warnings: [b("Burning with frequency and fever, blood in urine, or inability to pass urine needs prompt care.", "बुखार के साथ बार-बार जलन, मूत्र में खून, या मूत्र न कर पाना तुरंत देखभाल चाहता है।")],
    lessonId: "kidney-filtration",
  },
  {
    id: "gallbladder",
    name: b("Gallbladder", "पित्ताशय"),
    system: "digestive",
    view: "front",
    x: 58,
    y: 38,
    size: "sm",
    structure: b(
      "A small pouch tucked under the liver that stores and concentrates bile made by the liver.",
      "लिवर के नीचे दबा छोटा थैला जो लिवर द्वारा बनाए पित्त का भंडारण और सांद्रण करता है।",
    ),
    functions: [
      b("Releases bile into the small intestine after fatty meals.", "वसायुक्त भोजन बाद छोटी आंत में पित्त छोड़ता है।"),
      b("Helps emulsify fat for absorption.", "अवशोषण के लिए वसा घोलने में मदद करता है।")],
    diseases: [b("Gallstones, gallbladder inflammation and biliary colic.", "पित्त पथरी, पित्ताशय शोथ और पित्तीय शूल।")],
    warnings: [b("Right-upper abdominal pain after fatty food with fever or vomiting needs urgent assessment.", "बुखार या उल्टी के साथ वसायुक्त भोजन बाद दाएँ-ऊपरी पेट दर्द तत्काल जाँच चाहता है।")],
    lessonId: "digestive-journey",
  },
];

export const ANATOMY_SYSTEM_INDEX = new Map(ANATOMY_SYSTEMS.map((system) => [system.id, system]));
export const ANATOMY_ORGAN_INDEX = new Map(ANATOMY_ORGANS.map((organ) => [organ.id, organ]));

export function organsForSystem(system: AnatomySystemId | "all"): AnatomyOrgan[] {
  return system === "all" ? ANATOMY_ORGANS : ANATOMY_ORGANS.filter((organ) => organ.system === system);
}
