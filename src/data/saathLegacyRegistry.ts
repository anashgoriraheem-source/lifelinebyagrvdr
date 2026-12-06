/**
 * The directory Lifeline shipped before the verified rebuild.
 *
 * These entries came from a user-supplied registry PDF. They were not checked
 * against an official page, some descriptions were wrong, and at least one
 * number (the poison entry) did not match AIIMS. They are kept only so the
 * earlier records are not destroyed, and the Saath page renders them in a
 * collapsed section labelled unverified. Do not use them for emergency calls.
 */

export type LegacyHelpline = {
  number: string;
  name: string;
  purpose: string;
  keywords: string;
  urgent?: boolean;
};
export const LEGACY_HELPLINES: LegacyHelpline[] = [
  {
    number: "0120-6619540",
    name: "National Scholarship Portal Helpdesk",
    purpose: "Technical support for scholarship applications and stipend tracking",
    keywords: "scholarship student education fellowship stipend application portal",
  },
  {
    number: "1060",
    name: "Organ Retrieval Banking Organisation (AIIMS)",
    purpose: "Information and coordination for organ donation processes",
    keywords: "organ donation donor transplant retrieval registry",
  },
  {
    number: "112",
    name: "Unified Emergency Response",
    purpose: "Immediate life-threatening emergency; police, fire or medical help",
    keywords:
      "urgent emergency danger injured medical ambulance police fire rescue help now accident",
    urgent: true,
  },
  {
    number: "101",
    name: "Fire and Rescue Services",
    purpose: "Building fires, rescue, structural collapse or hazardous accidents",
    keywords: "fire smoke burning trapped collapse rescue flames gas fire brigade",
  },
  {
    number: "103",
    name: "Traffic Police Help Desk",
    purpose: "Road blocks, malfunctioning traffic signals and congestion",
    keywords: "traffic jam blocked road signal parking congestion road block",
  },
  {
    number: "104",
    name: "State Health Information & Support",
    purpose: "Health information, symptom guidance and health service updates",
    keywords: "health medical advice symptoms doctor consultation hospital",
  },
  {
    number: "1064 / 1031",
    name: "Anti-Corruption & Vigilance",
    purpose: "Report bribery, extortion or corruption by public officials",
    keywords: "bribe corruption public official extortion vigilance",
  },
  {
    number: "1066 / 1800-11-6117",
    name: "National Poison Control Centre (AIIMS)",
    purpose: "Advice after accidental ingestion of chemicals, plants or toxic substances",
    keywords: "poison swallowed chemical toxic substance overdose poisoning ingestion",
  },
  {
    number: "1070",
    name: "Relief Commissioner — Natural Calamities",
    purpose: "Relief coordination and aid during large-scale natural disasters",
    keywords: "disaster relief calamity flood cyclone earthquake aid",
  },
  {
    number: "1071",
    name: "Air Accident Emergency Helpline",
    purpose: "Information and survivor coordination after an aviation crash",
    keywords: "plane aircraft aviation crash flight accident",
  },
  {
    number: "1072",
    name: "Train Accident Information",
    purpose: "Passenger casualty updates and family support after railway accidents",
    keywords: "train railway accident derailment passenger rail",
  },
  {
    number: "1073",
    name: "Road Accident Assistance",
    purpose: "Assistance for road and highway crashes",
    keywords: "road car bike truck crash collision highway accident",
  },
  {
    number: "1033",
    name: "National Highway Helpline",
    purpose:
      "Highway assistance and reporting problems on national highways. Fuel delivery is not guaranteed; ask the operator what help is available at your location.",
    keywords:
      "highway roadside breakdown vehicle stopped car bike truck fuel petrol diesel empty tank ran out of fuel no petrol no diesel need fuel stranded puncture towing road assistance highway help",
  },
  {
    number: "1075",
    name: "National Health / Disease Information",
    purpose: "Disease outbreak, vaccine information and public health cluster reports",
    keywords: "epidemic contagious disease outbreak vaccine infection pandemic",
  },
  {
    number: "1077",
    name: "District Disaster Control Room",
    purpose: "District-level disaster updates, evacuation and shelter coordination",
    keywords: "district flood evacuation shelter disaster local emergency",
  },
  {
    number: "1078",
    name: "National Disaster Management Authority",
    purpose: "National disaster alerts and mitigation information",
    keywords: "disaster national alert mitigation earthquake flood",
  },
  {
    number: "1090",
    name: "Anti-Terrorism / Anti-Sabotage Alert",
    purpose: "Report suspicious items or potential national security threats",
    keywords: "suspicious object bomb terror sabotage security threat",
  },
  {
    number: "1091",
    name: "Women’s Safety Helpline",
    purpose: "Support for women facing harassment or safety threats",
    keywords: "woman women harassment obscene calls safety stalking threat",
  },
  {
    number: "1092",
    name: "Disaster Mitigation / Earthquake Guidance",
    purpose: "Earthquake preparedness and structural safety guidance",
    keywords: "earthquake building cracks structural safety tremor",
  },
  {
    number: "1096",
    name: "Natural Disaster Emergency Control Room",
    purpose: "Disaster monitoring and search-and-rescue coordination",
    keywords: "natural disaster rescue cyclone flood landslide",
  },
  {
    number: "1097",
    name: "National AIDS Control Organisation",
    purpose: "Confidential HIV/AIDS information, testing and treatment support",
    keywords: "HIV AIDS testing sexual health antiretroviral",
  },
  {
    number: "1098",
    name: "Childline India",
    purpose: "Children in distress, abuse, exploitation, trafficking or unsafe situations",
    keywords: "child children minor abuse child labour trafficking runaway unsafe",
  },
  {
    number: "1363 / 1800-11-1363",
    name: "Tourist Helpline",
    purpose: "Travel information and safety assistance for tourists",
    keywords: "tourist visitor travel lost traveller tourism",
  },
  {
    number: "139",
    name: "Railway Helpline",
    purpose: "Railway travel issues, onboard security, theft or passenger assistance",
    keywords: "train railway theft ticket passenger security station",
  },
  {
    number: "14416",
    name: "Tele-MANAS Mental Health Support",
    purpose: "Confidential mental-health counselling and emotional support",
    keywords:
      "mental health anxiety panic stress depressed emotional distress counselling overwhelmed",
  },
  {
    number: "14427",
    name: "National Transgender Helpline",
    purpose: "Support and guidance for transgender citizens",
    keywords: "transgender identity card discrimination support",
  },
  {
    number: "14433",
    name: "National Human Rights Commission",
    purpose: "Complaints about serious human-rights violations",
    keywords: "human rights abuse custodial violence rights complaint",
  },
  {
    number: "14434",
    name: "Workers’ Help Desk",
    purpose: "Support for unorganised, migrant and construction workers",
    keywords: "worker migrant labour wage construction workplace safety",
  },
  {
    number: "14440",
    name: "RBI Missed Call Fraud Alert",
    purpose: "Guidance on securing banking channels after suspected digital fraud",
    keywords: "bank fraud UPI scam money stolen digital payment account hacked",
  },
  {
    number: "14448",
    name: "RBI Banking Grievance Helpline",
    purpose: "Unresolved banking disputes, hidden charges or faulty digital banking",
    keywords: "bank complaint transaction dispute charges loan banking",
  },
  {
    number: "14456",
    name: "National Anti-Drug Abuse Helpline",
    purpose: "Support, counselling access and information about de-addiction services",
    keywords: "drug abuse addiction substance deaddiction rehabilitation",
  },
  {
    number: "14456",
    name: "Disability Support Helpline",
    purpose: "Disability-related certificates, accessibility and benefit support",
    keywords: "disability disabled accessibility divyangjan certificate benefits",
  },
  {
    number: "14567",
    name: "Elderline — Senior Citizens",
    purpose: "Support for senior citizens, including neglect and legal assistance",
    keywords: "elderly old person senior citizen abandoned neglect",
  },
  {
    number: "15100",
    name: "National Legal Services Authority",
    purpose: "Free legal aid and legal consultation",
    keywords: "lawyer legal aid court legal advice rights",
  },
  {
    number: "1551 / 1800-180-1551",
    name: "Kisan Call Centre",
    purpose: "Farm advice, crop problems and agricultural information",
    keywords: "farmer crop disease agriculture farming fertilizer",
  },
  {
    number: "155255 / 1800-425-4732",
    name: "IRDAI Insurance Helpline",
    purpose: "Insurance claim and policy grievances",
    keywords: "insurance claim rejected policy motor health insurance",
  },
  {
    number: "155333",
    name: "Electricity Supply Complaints",
    purpose: "Power outages, damaged transformers or dangerous electrical wires",
    keywords: "electricity power cut blackout fallen wire transformer shock",
  },
  {
    number: "1800-102-7282",
    name: "Dhwani Crisis Support",
    purpose: "Crisis support and intervention for queer and transgender survivors of violence",
    keywords: "LGBTQ queer transgender violence survivor crisis support",
  },
  {
    number: "1800-11-0031",
    name: "Alcoholism & Drug De-addiction Support",
    purpose: "Confidential advice and rehabilitation service information",
    keywords: "addiction alcohol drugs substance rehab family support",
  },
  {
    number: "1800-11-2100",
    name: "FSSAI Food Safety Help Desk",
    purpose: "Complaints about contaminated food, unhygienic eateries or food fraud",
    keywords: "food poisoning contaminated food restaurant hygiene food safety",
  },
  {
    number: "1800-180-5522",
    name: "National Anti-Ragging Helpline",
    purpose: "Report ragging, bullying or hazing in educational institutions",
    keywords: "ragging bullying college school harassment senior students",
  },
  {
    number: "1800-22-7575 / 1800-266-7575",
    name: "SEBI Investor Helpline",
    purpose: "Capital-market scams, broker fraud or demat account issues",
    keywords: "stock market trading broker fraud investment demat scam",
  },
  {
    number: "1800-11-7800",
    name: "MyGov Mann Ki Baat Suggestion Line",
    purpose: "Submit policy feedback and suggestions",
    keywords: "government suggestion feedback civic idea",
  },
  {
    number: "1800-180-1111",
    name: "Pradhan Mantri Jan Dhan Yojana Help Line",
    purpose: "Financial inclusion and basic bank account scheme support",
    keywords: "bank account Jan Dhan financial inclusion insurance",
  },
  {
    number: "1800-258-1800",
    name: "Passport Seva Customer Service",
    purpose: "Passport applications, tracking and appointment queries",
    keywords: "passport application travel document appointment",
  },
  {
    number: "1800-425-1213",
    name: "Poison Information Centre (CMC Vellore)",
    purpose: "Toxicology advice for bites, medicine overdose or industrial poisoning",
    keywords: "poison overdose venomous bite snakebite toxic exposure",
  },
  {
    number: "1800-599-0019",
    name: "Kiran Mental Health Support",
    purpose: "Mental-health counselling and rehabilitation information",
    keywords: "mental health distress anxiety depression counselling",
  },
  {
    number: "181",
    name: "Women’s Domestic Violence Helpline",
    purpose: "Support for domestic abuse, protection and shelter information",
    keywords: "domestic violence abuse woman unsafe home protection shelter",
  },
  {
    number: "1906",
    name: "LPG Gas Leak Emergency",
    purpose: "Report a domestic LPG cylinder or gas leak",
    keywords: "gas leak LPG cylinder smell gas kitchen explosion",
  },
  {
    number: "1910",
    name: "Blood Bank Availability Information",
    purpose: "Information about blood-bank availability",
    keywords: "blood donor blood bank urgent blood type",
  },
  {
    number: "1911",
    name: "Dial-A-Doctor Consultation",
    purpose: "Basic medical consultation information",
    keywords: "doctor consultation medical advice sick symptoms",
  },
  {
    number: "1800-425-4732",
    name: "IRDAI Insurance Regulatory Helpline",
    purpose: "Insurance claim and policy grievance support",
    keywords: "insurance policy claim",
  },
  {
    number: "1912",
    name: "Electricity Grid Complaints",
    purpose: "Power supply faults, meter problems and circuit failures",
    keywords: "power supply meter electrical outage circuit",
  },
  {
    number: "1915",
    name: "National Consumer Helpline",
    purpose: "Consumer complaints, e-commerce refunds and misleading advertisements",
    keywords: "consumer complaint online shopping refund product fraud",
  },
  {
    number: "1916",
    name: "Municipal Water Supply Helpline",
    purpose: "Water disruption, contaminated drinking water and broken water mains",
    keywords: "water supply contamination dirty water sewer pipe",
  },
  {
    number: "1918",
    name: "Telecom Circuits Fault Booking",
    purpose: "Report leased telecom circuit and network hardware faults",
    keywords: "telecom network circuit outage infrastructure phone line",
  },
  {
    number: "1919",
    name: "Eye Bank and Organ Donation Registry",
    purpose: "Eye-bank coordination and organ donation registry information",
    keywords: "eye bank cornea donation organ donation registry",
  },
  {
    number: "1930",
    name: "National Cyber Crime / Financial Fraud",
    purpose: "Report online financial fraud and suspected UPI scams promptly",
    keywords: "cybercrime online scam UPI fraud bank transfer phishing hacked account",
  },
  {
    number: "1933",
    name: "MANAS Narcotics Helpline",
    purpose: "Report narcotics-related information",
    keywords: "narcotics drug trafficking illegal drugs",
  },
  {
    number: "198",
    name: "BSNL/MTNL Telecom Complaint",
    purpose: "Legacy public telecom line and broadband service complaints",
    keywords: "BSNL MTNL landline broadband internet telecom billing",
  },
  {
    number: "1947",
    name: "UIDAI Aadhaar Enquiries",
    purpose: "Aadhaar enrolment, correction and biometric-lock queries",
    keywords: "Aadhaar UIDAI biometric identity card update",
  },
  {
    number: "1950",
    name: "Voter Helpline",
    purpose: "Voter registration and voter-card enquiries",
    keywords: "voter election voter ID registration polling",
  },
  {
    number: "1962",
    name: "Animal Rescue & Veterinary Helpline",
    purpose: "Injured animals, veterinary support and livestock emergencies",
    keywords: "animal injured dog cow pet veterinary livestock rescue",
  },
  {
    number: "1964",
    name: "Central Vigilance Commission",
    purpose: "Report corruption concerning central government services",
    keywords: "corruption government vigilance complaint",
  },
  {
    number: "7827170170",
    name: "National Commission for Women Help Desk",
    purpose: "Complaints about gender discrimination and women’s safety concerns",
    keywords: "women discrimination dowry harassment workplace",
  },
  {
    number: "8882133897",
    name: "Psychosocial Support for Transgender Persons",
    purpose: "Psychosocial support and counselling information",
    keywords: "transgender counselling mental health psychosocial support",
  },
];
