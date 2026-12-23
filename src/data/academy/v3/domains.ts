import { b, type Bi } from "../types";
import { ACADEMY_LESSONS } from "../index";

/**
 * Academy 3.0 domain layer: the 34 knowledge domains of the master
 * curriculum, mapped onto the existing seven levels, twelve worlds and
 * published lessons. Domains organise discovery and mastery rollups; they do
 * not replace the level/module spine or the world path, and no lesson moves.
 *
 * A domain lists its *published* lesson ids. Subjects still to write are
 * `planned` and are shown as "in preparation" — never as empty lessons.
 */

export interface AcademyDomain {
  id: string;
  index: number;
  title: Bi;
  subtitle: Bi;
  description: Bi;
  /** Lucide icon name used by the library view. */
  icon: string;
  /** Published lesson ids in this domain. Each lesson sits in exactly one. */
  lessonIds: string[];
  /** Subjects planned but not yet written. */
  planned: Bi[];
  /** Existing v2 world ids this domain's lessons live in (display only). */
  worldIds: string[];
}

const domain = (
  id: string,
  index: number,
  title: Bi,
  subtitle: Bi,
  description: Bi,
  icon: string,
  lessonIds: string[],
  planned: Bi[],
  worldIds: string[],
): AcademyDomain => ({ id, index, title, subtitle, description, icon, lessonIds, planned, worldIds });

export const ACADEMY_DOMAINS: AcademyDomain[] = [
  domain("d01", 1, b("Introduction to medical science", "चिकित्सा विज्ञान का परिचय"), b("Evidence, branches and how knowledge is earned", "साक्ष्य, शाखाएँ और ज्ञान कैसे अर्जित होता है"), b("What medicine is, how evidence is built, and how a claim earns trust.", "चिकित्सा क्या है, साक्ष्य कैसे बनता है, और दावा भरोसा कैसे कमाता है।"), "Microscope", ["medicine-and-evidence", "evidence-literacy"], [b("The scientific method in healthcare", "स्वास्थ्य सेवा में वैज्ञानिक विधि"), b("Clinical reasoning at literacy level", "साक्षरता स्तर पर नैदानिक तर्क"), b("Clinical trials in depth", "गहराई में नैदानिक परीक्षण")], ["medical-science"]),
  domain("d02", 2, b("Human anatomy", "मानव शरीर-रचना"), b("Maps, regions and landmarks", "नक्शे, क्षेत्र और पहचान-चिह्न"), b("Directions, planes, cavities and surface anatomy for every organ.", "हर अंग के लिए दिशाएँ, तल, गुहाएँ और सतही शरीर-रचना।"), "PersonStanding", ["body-organisation", "anatomy-directions-planes"], [b("Skeletal regions in depth", "कंकाल क्षेत्र गहराई में"), b("Head, neck, chest, abdomen and pelvis maps", "सिर, गर्दन, छाती, पेट और श्रोणि नक्शे"), b("Major vessels and nerves tour", "प्रमुख वाहिकाएँ और तंत्रिकाएँ दौरा")], ["body"]),
  domain("d03", 3, b("Human physiology", "मानव शरीर-क्रिया"), b("How the body keeps itself steady", "शरीर खुद को स्थिर कैसे रखता है"), b("Feedback loops for temperature, sugar, water, pressure and acid-base.", "तापमान, शर्करा, पानी, दबाव और अम्ल-क्षार के फीडबैक लूप।"), "Activity", ["homeostasis-and-feedback", "vital-signs"], [b("Fluid and electrolyte balance in depth", "तरल और इलेक्ट्रोलाइट संतुलन गहराई में"), b("Acid-base balance simply", "अम्ल-क्षार संतुलन सरलता से"), b("Exercise adaptation and ageing physiology", "व्यायाम अनुकूलन और उम्र शरीर-क्रिया")], ["body"]),
  domain("d04", 4, b("Cells, biochemistry and genetics", "कोशिकाएँ, जैव-रसायन और आनुवंशिकी"), b("Instructions, energy and inheritance", "निर्देश, ऊर्जा और वंशानुक्रम"), b("Cell parts, DNA to protein, inheritance patterns and family risk.", "कोशिका हिस्से, डीएनए से प्रोटीन तक, वंशानुक्रम पैटर्न और पारिवारिक जोखिम।"), "Dna", ["cells-tissues", "inside-the-cell", "genes-inheritance-and-risk"], [b("Stem cells and tissue specialisation in depth", "स्टेम कोशिकाएँ और ऊतक विशिष्टीकरण गहराई में"), b("Genetic testing literacy in depth", "आनुवंशिक परीक्षण साक्षरता गहराई में"), b("Enzymes and metabolism simply", "एंज़ाइम और चयापचय सरलता से")], ["body", "medical-science"]),
  domain("d05", 5, b("Cardiovascular health", "हृदय-वाहिका स्वास्थ्य"), b("Pump, pipes, pressure and rhythm", "पंप, नलिकाएँ, दबाव और लय"), b("Heart structure, circulation, pressure, ECG literacy and prevention.", "हृदय संरचना, संचार, दबाव, ईसीजी साक्षरता और रोकथाम।"), "HeartPulse", ["heart-circulation", "blood-pressure", "heart-attack-angina", "heart-structure-and-ecg"], [b("Cholesterol and plaque in depth", "कोलेस्ट्रॉल और प्लाक गहराई में"), b("Heart failure in depth", "हृदय विफलता गहराई में"), b("Arrhythmias in depth", "धड़कन विकार गहराई में")], ["body", "emergency-recognition"]),
  domain("d06", 6, b("Respiratory health", "श्वसन स्वास्थ्य"), b("Pump, exchange surface and control", "पंप, विनिमय सतह और नियंत्रण"), b("Breathing mechanics, gas exchange, asthma and lung protection.", "श्वसन यांत्रिकी, गैस विनिमय, दमा और फेफड़े सुरक्षा।"), "Wind", ["how-breathing-works", "asthma"], [b("COPD and lung health in depth", "सीओपीडी और फेफड़े स्वास्थ्य गहराई में"), b("Pneumonia and bronchitis simply", "निमोनिया और ब्रोंकाइटिस सरलता से"), b("Sleep apnoea and lung function tests", "नींद में साँस रुकना और फेफड़े कार्य परीक्षण")], ["emergency-recognition"]),
  domain("d07", 7, b("Brain and nervous system", "मस्तिष्क और तंत्रिका तंत्र"), b("Control tower, cable and local lines", "नियंत्रण मीनार, केबल और स्थानीय लाइनें"), b("Brain, cord, nerves, memory, stroke and seizure literacy.", "मस्तिष्क, मेरुदंड, तंत्रिकाएँ, स्मृति, स्ट्रोक और दौरे की समझ।"), "Brain", ["nervous-system-map", "stroke", "seizures"], [b("Migraine and headache patterns in depth", "माइग्रेन और सिरदर्द पैटर्न गहराई में"), b("Dementia, Parkinson's and MS literacy", "डिमेंशिया, पार्किंसन और एमएस समझ")], ["body", "emergency-recognition"]),
  domain("d08", 8, b("Digestive system", "पाचन तंत्र"), b("Tube, helpers and absorption", "नली, सहायक और अवशोषण"), b("From bite to building blocks: gut, liver, gallbladder and pancreas.", "कौर से निर्माण खंडों तक: आंत, लिवर, पित्ताशय और अग्न्याशय।"), "Soup", ["digestive-journey"], [b("Liver, gallbladder and pancreas in depth", "लिवर, पित्ताशय और अग्न्याशय गहराई में"), b("Reflux, ulcers and IBS/IBD simply", "रिफ्लक्स, अल्सर और आईबीएस/आईबीडी सरलता से"), b("Gut microbiome in depth", "आंत माइक्रोबायोम गहराई में")], ["body"]),
  domain("d09", 9, b("Kidneys and urinary system", "गुर्दे और मूत्र तंत्र"), b("Filters that balance the blood", "खून संतुलित करने वाले छानन"), b("Filtration, water balance, stones, infection and protection.", "छनन, जल संतुलन, पथरी, संक्रमण और सुरक्षा।"), "Droplets", ["kidney-filtration"], [b("Kidney stones and urinary infection in depth", "गुर्दे पथरी और मूत्र संक्रमण गहराई में"), b("Acute and chronic kidney disease simply", "तीव्र और दीर्घकालिक गुर्दा रोग सरलता से"), b("Dialysis literacy in depth", "डायलिसिस समझ गहराई में")], ["body"]),
  domain("d10", 10, b("Endocrinology and hormones", "अंतःस्रावी विज्ञान और हार्मोन"), b("Messengers that set the pace", "गति तय करने वाले संदेशवाहक"), b("Thyroid, glucose control, diabetes emergencies and hormone loops.", "थायरॉइड, ग्लूकोज़ नियंत्रण, मधुमेह आपातकाल और हार्मोन लूप।"), "Gauge", ["thyroid-explained", "diabetes-hypoglycaemia"], [b("Glucose regulation and insulin in depth", "ग्लूकोज़ नियमन और इंसुलिन गहराई में"), b("Pituitary and adrenal basics simply", "पीयूष और अधिवृक्क बुनियाद सरलता से")], ["common-diseases"]),
  domain("d11", 11, b("Blood, immunity and lymph", "रक्त, प्रतिरक्षा और लसीका"), b("Carry, defend, seal, transport", "ले जाएँ, बचाएँ, सील करें, पहुँचाएँ"), b("Blood cells and groups, defence, vaccines and lymphatic flow.", "रक्त कोशिकाएँ और समूह, रक्षा, टीके और लसीका प्रवाह।"), "Shield", ["blood-cells-and-groups", "immune-response", "vaccines-how-they-protect"], [b("Anaemia patterns in depth", "खून कमी पैटर्न गहराई में"), b("Allergy and autoimmune conditions simply", "एलर्जी और ऑटोइम्यून स्थितियाँ सरलता से"), b("Lymphatic circulation in depth", "लसीका संचार गहराई में")], ["medical-science", "public-health"]),
  domain("d12", 12, b("Microbiology and infectious diseases", "सूक्ष्मजीव विज्ञान और संक्रामक रोग"), b("Four germ kinds, four logics", "चार जीवाणु प्रकार, चार तर्क"), b("Bacteria, viruses, fungi, parasites; spread, incubation and prevention.", "जीवाणु, विषाणु, कवक, परजीवी; फैलाव, ऊष्मायन और रोकथाम।"), "Bug", ["bacteria-viruses-fungi", "infection-basics", "dengue-malaria-fever"], [b("Tuberculosis in depth", "तपेदिक गहराई में"), b("Influenza and COVID literacy simply", "फ्लू और कोविड समझ सरलता से"), b("Rabies and tetanus in depth", "रेबीज़ और टिटनेस गहराई में")], ["medical-science", "common-diseases"]),
  domain("d13", 13, b("Musculoskeletal system", "मांसपेशी-कंकाल तंत्र"), b("Levers, hinges and ropes", "लीवर, हिंज और रस्सियाँ"), b("Bones, joints, muscles, injury patterns and lifelong bone health.", "हड्डियाँ, जोड़, मांसपेशियाँ, चोट पैटर्न और जीवनभर हड्डी स्वास्थ्य।"), "Bone", ["bones-joints-and-muscles"], [b("Back and neck pain simply", "पीठ और गर्दन दर्द सरलता से"), b("Arthritis patterns simply", "गठिया पैटर्न सरलता से"), b("Sports injury and rehabilitation literacy", "खेल चोट और पुनर्वास समझ")], ["body"]),
  domain("d14", 14, b("Skin, hair and nails", "त्वचा, बाल और नाखून"), b("Barrier, repair and alarm bell", "ढाल, मरम्मत और चेतावनी घंटी"), b("Skin barrier, wound healing stages and warning signs.", "त्वचा ढाल, घाव भरने के चरण और चेतावनी संकेत।"), "Layers", ["skin-barrier-and-wounds"], [b("Eczema, psoriasis and acne simply", "एक्ज़िमा, सोरायसिस और मुँहासे सरलता से"), b("Moles and skin cancers simply", "तिल और त्वचा कैंसर सरलता से"), b("Hair and nail changes in depth", "बाल और नाखून बदलाव गहराई में")], ["body"]),
  domain("d15", 15, b("Eye, ear, nose and throat", "आँख, कान, नाक और गला"), b("The world's gatekeepers", "दुनिया के द्वारपाल"), b("Vision, hearing, balance, smell and voice — conversion organs.", "दृष्टि, श्रवण, संतुलन, गंध और आवाज़ — रूपांतरण अंग।"), "Eye", ["sensory-organs"], [b("Refractive errors and glasses simply", "वर्तन दोष और चश्मा सरलता से"), b("Hearing loss and tinnitus simply", "श्रवण हानि और टिनिटस सरलता से"), b("Sinusitis, rhinitis and voice health simply", "साइनसाइटिस, राइनाइटिस और स्वर स्वास्थ्य सरलता से")], ["body"]),
  domain("d16", 16, b("Reproductive health literacy", "प्रजनन स्वास्थ्य साक्षरता"), b("Puberty, cycles and respectful basics", "यौवन, चक्र और सम्मानजनक बुनियाद"), b("Puberty hormones, menstrual health and cycle patterns, without shame.", "यौवन हार्मोन, मासिक स्वास्थ्य और चक्र पैटर्न, बिना शर्म के।"), "HeartHandshake", ["puberty-menstrual-health"], [b("PCOS and endometriosis simply", "पीसीओएस और एंडोमेट्रियोसिस सरलता से"), b("Fertility and prevention literacy simply", "प्रजनन क्षमता और रोकथाम समझ सरलता से"), b("Infection prevention and testing simply", "संक्रमण रोकथाम और परीक्षण सरलता से")], ["special-populations"]),
  domain("d17", 17, b("Pregnancy, birth and infant health", "गर्भावस्था, प्रसव और शिशु स्वास्थ्य"), b("Two lives, one list of warnings", "दो जीवन, चेतावनियों की एक सूची"), b("Pregnancy warning signs, prenatal checks and infant basics.", "गर्भावस्था चेतावनी संकेत, प्रसव-पूर्व जाँच और शिशु बुनियाद।"), "Baby", ["pregnancy-warning-signs"], [b("Prenatal investigations simply", "प्रसव-पूर्व जाँचें सरलता से"), b("Breastfeeding and infant growth simply", "स्तनपान और शिशु वृद्धि सरलता से"), b("Postpartum recovery and warning signs", "प्रसव बाद रिकवरी और चेतावनी संकेत")], ["special-populations"]),
  domain("d18", 18, b("Paediatrics and child development", "बाल चिकित्सा और बाल विकास"), b("Small bodies, fast changes", "छोटे शरीर, तेज़ बदलाव"), b("Childhood fever, danger signs and when children need urgent care.", "बचपन बुखार, खतरे के संकेत और बच्चों को तत्काल देखभाल कब चाहिए।"), "Blocks", ["child-fever"], [b("Growth and developmental milestones simply", "वृद्धि और विकास मील के पत्थर सरलता से"), b("Childhood infections simply", "बचपन संक्रमण सरलता से"), b("Adolescent health simply", "किशोर स्वास्थ्य सरलता से")], ["special-populations"]),
  domain("d19", 19, b("Geriatrics and ageing", "वृद्धावस्था चिकित्सा और उम्र बढ़ना"), b("Thinning reserves, removable risks", "पतले भंडार, हटाने योग्य जोखिम"), b("Falls, frailty, confusion patterns and medicine safety in older age.", "गिरना, कमज़ोरी, भ्रम पैटर्न और वरिष्ठ उम्र में दवा सुरक्षा।"), "Armchair", ["ageing-falls-and-frailty"], [b("Dementia care literacy simply", "डिमेंशिया देखभाल समझ सरलता से"), b("Older-adult nutrition simply", "वरिष्ठ पोषण सरलता से"), b("Caregiver support simply", "देखभालकर्ता सहायता सरलता से")], ["special-populations"]),
  domain("d20", 20, b("Common diseases library", "आम बीमारियों का पुस्तकालय"), b("Condition literacy, disease by disease", "स्थिति समझ, एक-एक बीमारी"), b("The searchable disease library grows condition by condition — sepsis first.", "खोज योग्य बीमारी पुस्तकालय एक-एक स्थिति से बढ़ता है — पहले सेप्सिस।"), "BookHeart", ["sepsis"], [b("Hypertension care in depth", "उच्च रक्तचाप देखभाल गहराई में"), b("Peptic ulcer and hepatitis simply", "पेप्टिक अल्सर और हेपेटाइटिस सरलता से"), b("COPD in depth (also respiratory)", "सीओपीडी गहराई में (श्वसन भी)")], ["common-diseases"]),
  domain("d21", 21, b("Medical emergencies and first aid", "चिकित्सकीय आपातकाल और प्राथमिक चिकित्सा"), b("Recognise, call, act safely", "पहचानें, कॉल करें, सुरक्षित कदम उठाएँ"), b("Warning signs, ABCDE awareness, CPR/choking awareness, bleeding, burns, shock, seizures and disasters.", "चेतावनी संकेत, एबीसीडीई जागरूकता, सीपीआर/दम-अवरोध जागरूकता, रक्तस्राव, जलन, शॉक, दौरे और आपदाएँ।"), "Siren", ["emergency-recognition", "emergency-abcde-awareness", "shock-and-severe-allergy", "fractures-and-head-injury", "first-aid-foundations", "cpr-choking", "severe-bleeding-burns", "scene-safety-calling", "scenario-collapse", "heat-illness", "poisoning", "flood-water-safety", "fire-smoke-safety"], [b("Drowning response simply", "डूबना प्रतिक्रिया सरलता से"), b("Spinal precautions awareness in depth", "रीढ़ सावधानियाँ जागरूकता गहराई में"), b("Disaster triage awareness simply", "आपदा वर्गीकरण जागरूकता सरलता से")], ["emergency-recognition", "first-aid", "environment-disaster", "special-populations"]),
  domain("d22", 22, b("Nutrition and preventive health", "पोषण और निवारक स्वास्थ्य"), b("Plates, labels and proportions", "थालियाँ, लेबल और अनुपात"), b("Nutrients, energy balance, label arithmetic and balanced diets.", "पोषक तत्व, ऊर्जा संतुलन, लेबल अंकगणित और संतुलित आहार।"), "Apple", ["food-nutrients-and-labels"], [b("Food safety and hygiene in depth", "खाद्य सुरक्षा और स्वच्छता गहराई में"), b("Nutrition across the lifespan simply", "जीवन भर पोषण सरलता से"), b("Sports nutrition literacy simply", "खेल पोषण समझ सरलता से")], ["public-health"]),
  domain("d23", 23, b("Fitness, sleep and lifestyle medicine", "तंदुरुस्ती, नींद और जीवनशैली चिकित्सा"), b("Movement, rest and recovery physiology", "गति, विश्राम और रिकवरी शरीर-क्रिया"), b("Exercise adaptation, sleep physiology and healthy routines — planned next.", "व्यायाम अनुकूलन, नींद शरीर-क्रिया और स्वस्थ दिनचर्या — अगले चरण में प्रस्तावित।"), "MoonStar", [], [b("Exercise physiology and recovery simply", "व्यायाम शरीर-क्रिया और रिकवरी सरलता से"), b("Sleep physiology and disorders simply", "नींद शरीर-क्रिया और विकार सरलता से"), b("Sedentary behaviour and activity simply", "बैठा व्यवहार और गतिविधि सरलता से")], ["body"]),
  domain("d24", 24, b("Mental health literacy", "मानसिक स्वास्थ्य साक्षरता"), b("Understanding distress without diagnosing", "बिना निदान किए मुश्किल को समझना"), b("Depression, anxiety, panic, stress support and psychological first aid.", "अवसाद, चिंता, पैनिक, तनाव सहायता और मनोवैज्ञानिक प्राथमिक सहायता।"), "BrainCircuit", ["depression-anxiety", "supporting-distress"], [b("Mental-health crises and urgent help simply", "मानसिक स्वास्थ्य संकट और तत्काल मदद सरलता से"), b("Addiction and substance use simply", "लत और नशा पदार्थ उपयोग सरलता से"), b("Therapy and medication literacy simply", "चिकित्सा और दवा समझ सरलता से")], ["mental-health"]),
  domain("d25", 25, b("Pharmacology and medication literacy", "औषधि-विज्ञान और दवा साक्षरता"), b("Four journeys, honest labels", "चार यात्राएँ, ईमानदार लेबल"), b("How drugs travel, side effects versus allergy, interactions and stewardship.", "दवाएँ कैसे यात्रा करती हैं, दुष्प्रभाव बनाम एलर्जी, अंतःक्रियाएँ और संयम।"), "Pill", ["medication-safety", "how-medicines-work", "antibiotics-and-resistance"], [b("Reading a prescription label in depth", "पर्ची लेबल गहराई में पढ़ना"), b("Inhalers and vaccine medicines simply", "इन्हेलर और टीका दवाएँ सरलता से"), b("Adherence systems simply", "पालन तंत्र सरलता से")], ["medicines"]),
  domain("d26", 26, b("Diagnostics and medical tests", "निदान और चिकित्सकीय परीक्षण"), b("What tests measure — and miss", "परीक्षण क्या मापते हैं — और क्या चूकते हैं"), b("Blood tests, reports, ranges, sensitivity and imaging literacy.", "रक्त परीक्षण, रिपोर्ट, सीमाएँ, संवेदनशीलता और इमेजिंग समझ।"), "TestTube", ["medical-tests", "understanding-lab-reports"], [b("Imaging: X-ray, CT, MRI, ultrasound simply", "इमेजिंग: एक्स-रे, सीटी, एमआरआई, अल्ट्रासाउंड सरलता से"), b("Urine and stool tests simply", "मूत्र और मल परीक्षण सरलता से"), b("Reading screening results in depth", "स्क्रीनिंग परिणाम गहराई में पढ़ना")], ["medical-science"]),
  domain("d27", 27, b("Hospitals, systems and professions", "अस्पताल, व्यवस्थाएँ और पेशे"), b("Primary to apex, team to team", "प्राथमिक से शीर्ष तक, टीम से टीम तक"), b("Care tiers in India, team roles, referral, records and navigation.", "भारत में देखभाल स्तर, टीम भूमिकाएँ, रेफ़रल, रिकॉर्ड और नेविगेशन।"), "Hospital", ["healthcare-system-and-teams"], [b("Insurance and hospital bills simply", "बीमा और अस्पताल बिल सरलता से"), b("Hospital departments tour in depth", "अस्पताल विभाग दौरा गहराई में"), b("Patient rights in depth", "मरीज़ अधिकार गहराई में")], ["medical-science"]),
  domain("d28", 28, b("Ethics, law and patient rights", "नैतिकता, क़ानून और मरीज़ अधिकार"), b("Consent, privacy, dignity", "सहमति, निजता, गरिमा"), b("Autonomy, beneficence, confidentiality and shared decisions.", "स्वायत्तता, उपकार, गोपनीयता और साझा निर्णय।"), "Scale", ["ethics-consent"], [b("Organ donation literacy simply", "अंगदान समझ सरलता से"), b("End-of-life care literacy simply", "जीवन-अंत देखभाल समझ सरलता से"), b("Research ethics in depth", "शोध नैतिकता गहराई में")], ["medical-science"]),
  domain("d29", 29, b("Public health and epidemiology", "जन स्वास्थ्य और महामारी-विज्ञान"), b("Populations, outbreaks and prevention", "आबादियाँ, प्रकोप और रोकथाम"), b("Community immunity, surveillance, preparedness and health systems.", "सामुदायिक प्रतिरक्षा, निगरानी, तैयारी और स्वास्थ्य व्यवस्थाएँ।"), "Users", ["public-health", "household-disaster-preparedness"], [b("Outbreaks and epidemiology simply", "प्रकोप और महामारी-विज्ञान सरलता से"), b("Water, sanitation and health in depth", "पानी, स्वच्छता और स्वास्थ्य गहराई में"), b("Air pollution and health simply", "वायु प्रदूषण और स्वास्थ्य सरलता से")], ["public-health", "environment-disaster"]),
  domain("d30", 30, b("Medical specialties", "चिकित्सा विशेषज्ञताएँ"), b("Who treats what, and how they team", "कौन क्या इलाज करता है, और टीमें कैसे बनती हैं"), b("Specialty map for navigation — planned as a guide lesson.", "नेविगेशन के लिए विशेषज्ञता नक्शा — मार्गदर्शक पाठ के रूप में प्रस्तावित।"), "Stethoscope", [], [b("Specialists guide: who does what simply", "विशेषज्ञ मार्गदर्शिका: कौन क्या करता है सरलता से"), b("Internal medicine specialties tour simply", "आंतरिक चिकित्सा विशेषज्ञता दौरा सरलता से"), b("Rehabilitation and palliative care simply", "पुनर्वास और उपशामक देखभाल सरलता से")], ["medical-science"]),
  domain("d31", 31, b("Cancer and oncology literacy", "कैंसर और कैंसर-विज्ञान समझ"), b("Growth, spread, screening, categories", "वृद्धि, फैलाव, स्क्रीनिंग, श्रेणियाँ"), b("Benign/malignant, staging, screening trade-offs and treatment categories.", "सौम्य/घातक, चरणन, स्क्रीनिंग सौदे और इलाज श्रेणियाँ।"), "Ribbon", ["cancer-basics-and-screening"], [b("Common cancers by site simply", "स्थल अनुसार आम कैंसर सरलता से"), b("Treatment side-effects literacy simply", "इलाज दुष्प्रभाव समझ सरलता से"), b("Survivorship and palliative care simply", "उत्तरजीविता और उपशामक देखभाल सरलता से")], ["common-diseases"]),
  domain("d32", 32, b("Medical technology and the future", "चिकित्सा प्रौद्योगिकी और भविष्य"), b("Devices, data and AI limits", "उपकरण, आँकड़े और एआई सीमाएँ"), b("Wearables, telemedicine, records and AI — capabilities with limits, planned next.", "पहनने योग्य उपकरण, टेलीमेडिसिन, रिकॉर्ड और एआई — सीमाओं सहित क्षमताएँ, अगले चरण में प्रस्तावित।"), "Cpu", [], [b("Wearables and device accuracy simply", "पहनने योग्य उपकरण और सटीकता सरलता से"), b("Telemedicine and records literacy simply", "टेलीमेडिसिन और रिकॉर्ड समझ सरलता से"), b("AI in medicine: honest limits simply", "चिकित्सा में एआई: ईमानदार सीमाएँ सरलता से")], ["medical-science"]),
  domain("d33", 33, b("Healthcare communication and terminology", "स्वास्थ्य संवाद और शब्दावली"), b("Prefixes, reports and better questions", "उपसर्ग, रिपोर्ट और बेहतर प्रश्न"), b("Medical words systematically — the glossary view already serves daily lookups; a lesson is planned.", "व्यवस्थित चिकित्सकीय शब्द — शब्दकोश दृश्य पहले से रोज़ खोज देता है; पाठ प्रस्तावित है।"), "Languages", [], [b("Prefixes and suffixes simply", "उपसर्ग और प्रत्यय सरलता से"), b("Report vocabulary in depth", "रिपोर्ट शब्दावली गहराई में"), b("Asking better questions workshop simply", "बेहतर प्रश्न कार्यशाला सरलता से")], ["medical-science"]),
  domain("d34", 34, b("Myths, misinformation and critical thinking", "भ्रांतियाँ, ग़लत जानकारी और आलोचनात्मक सोच"), b("Six questions for any claim", "किसी भी दावे के लिए छह प्रश्न"), b("Myth patterns, label traps and evaluating claims with denominators.", "भ्रांति पैटर्न, लेबल जाल और हर सहित दावे मूल्यांकन।"), "SearchCheck", ["health-myths", "evaluating-health-claims"], [b("Supplement and miracle-cure patterns simply", "पूरक और चमत्कार-इलाज पैटर्न सरलता से"), b("Social-media health literacy simply", "सोशल मीडिया स्वास्थ्य साक्षरता सरलता से")], ["medical-science", "public-health"]),
];

const lessonIds = new Set(ACADEMY_LESSONS.map((lesson) => lesson.id));
const domainIndex = new Map(ACADEMY_DOMAINS.map((domainRecord) => [domainRecord.id, domainRecord]));
const lessonDomain = new Map<string, string>();
for (const domainRecord of ACADEMY_DOMAINS) {
  for (const lessonId of domainRecord.lessonIds) lessonDomain.set(lessonId, domainRecord.id);
}

export function domainById(id: string | undefined): AcademyDomain | undefined {
  return id ? domainIndex.get(id) : undefined;
}

export function domainForLesson(lessonId: string | undefined): AcademyDomain | undefined {
  if (!lessonId) return undefined;
  const domainId = lessonDomain.get(lessonId);
  return domainId ? domainIndex.get(domainId) : undefined;
}

export function lessonsForDomain(domainId: string) {
  const record = domainIndex.get(domainId);
  if (!record) return [];
  return ACADEMY_LESSONS.filter((lesson) => record.lessonIds.includes(lesson.id));
}

export interface DomainCoverage {
  domain: AcademyDomain;
  lessons: ReturnType<typeof lessonsForDomain>;
  state: "published" | "in-preparation";
}

export const ACADEMY_DOMAIN_COVERAGE: DomainCoverage[] = ACADEMY_DOMAINS.map((domainRecord) => {
  const lessons = lessonsForDomain(domainRecord.id);
  return { domain: domainRecord, lessons, state: lessons.length > 0 ? "published" : "in-preparation" };
});

export const ACADEMY_DOMAIN_INVENTORY = {
  domains: ACADEMY_DOMAINS.length,
  domainsPublished: ACADEMY_DOMAIN_COVERAGE.filter((row) => row.state === "published").length,
  domainsInPreparation: ACADEMY_DOMAIN_COVERAGE.filter((row) => row.state === "in-preparation").length,
  mappedLessons: lessonDomain.size,
  plannedTopics: ACADEMY_DOMAINS.reduce((total, domainRecord) => total + domainRecord.planned.length, 0),
} as const;

/** Integrity check for the domain layer. Empty means sound. */
export function academy3DomainIssues(): string[] {
  const issues: string[] = [];
  if (ACADEMY_DOMAINS.length !== 34) issues.push(`expected 34 domains, found ${ACADEMY_DOMAINS.length}`);
  const seenDomains = new Set<string>();
  const seenLessons = new Map<string, string>();
  for (const domainRecord of ACADEMY_DOMAINS) {
    if (seenDomains.has(domainRecord.id)) issues.push(`duplicate domain id ${domainRecord.id}`);
    seenDomains.add(domainRecord.id);
    if (!domainRecord.title.en.trim() || !domainRecord.title.hi.trim()) issues.push(`domain ${domainRecord.id} has an empty title`);
    if (domainRecord.planned.length < 2) issues.push(`domain ${domainRecord.id} has too few planned topics`);
    for (const planned of domainRecord.planned) {
      if (!planned.en.trim() || !planned.hi.trim()) issues.push(`domain ${domainRecord.id} has an untranslated planned topic`);
    }
    for (const lessonId of domainRecord.lessonIds) {
      if (!lessonIds.has(lessonId)) issues.push(`domain ${domainRecord.id} lists missing lesson ${lessonId}`);
      const home = seenLessons.get(lessonId);
      if (home) issues.push(`lesson ${lessonId} appears in both ${home} and ${domainRecord.id}`);
      else seenLessons.set(lessonId, domainRecord.id);
    }
  }
  for (const lesson of ACADEMY_LESSONS) {
    if (!seenLessons.has(lesson.id)) issues.push(`lesson ${lesson.id} is not in any domain`);
  }
  return issues;
}
