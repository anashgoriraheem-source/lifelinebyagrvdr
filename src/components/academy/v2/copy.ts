import type { Bi } from "@/data/academy";

/**
 * Academy 2.0 interface copy.
 *
 * Kept beside the components rather than in the app-wide i18n catalogue so the
 * catalogue denominator is unchanged. Every string is a real bilingual pair.
 */

export type A2Key =
  | "academy"
  | "dashboard"
  | "learningPath"
  | "revision"
  | "glossary"
  | "anatomy"
  | "achievements"
  | "finalExam"
  | "certificate"
  | "reminders"
  | "home"
  | "welcome"
  | "welcomeBody"
  | "level"
  | "levels"
  | "xp"
  | "totalXp"
  | "toNextLevel"
  | "streak"
  | "dayStreak"
  | "longestStreak"
  | "dailyGoal"
  | "today"
  | "goalMet"
  | "goalLeft"
  | "changeGoal"
  | "chooseGoal"
  | "saveGoal"
  | "saveReminders"
  | "timezone"
  | "minutes"
  | "curriculumProgress"
  | "lessonsCompleted"
  | "unitsCompleted"
  | "worldsStarted"
  | "assessmentScore"
  | "masteryAverage"
  | "recommended"
  | "continueLearning"
  | "startFirstLesson"
  | "revisionDue"
  | "startRevision"
  | "nothingDue"
  | "weakAreas"
  | "noWeakAreas"
  | "weeklyActivity"
  | "missions"
  | "weeklyChallenge"
  | "claim"
  | "claimed"
  | "missionDone"
  | "progress"
  | "allBadges"
  | "locked"
  | "unlocked"
  | "worlds"
  | "units"
  | "unit"
  | "inPreparation"
  | "plannedTopics"
  | "lockedUnit"
  | "unlockHint"
  | "startLesson"
  | "reviewLesson"
  | "lessonComplete"
  | "mastered"
  | "learning"
  | "practised"
  | "notStarted"
  | "publication"
  | "partOf"
  | "objectives"
  | "whyItMatters"
  | "science"
  | "inTheBody"
  | "causes"
  | "signs"
  | "dangerSigns"
  | "whatToDo"
  | "neverDo"
  | "howProfessionals"
  | "prevention"
  | "knowledgeCheck"
  | "scenario"
  | "summary"
  | "terms"
  | "takeaways"
  | "sources"
  | "checkAnswer"
  | "correct"
  | "notQuite"
  | "nextQuestion"
  | "seeResults"
  | "yourResult"
  | "passed"
  | "notPassed"
  | "tryAgain"
  | "selfChecked"
  | "modelAnswer"
  | "showModelAnswer"
  | "typeAnswer"
  | "selectAll"
  | "matchPairs"
  | "putInOrder"
  | "moveUp"
  | "moveDown"
  | "xpEarned"
  | "newBadge"
  | "nextLesson"
  | "backToPath"
  | "backToDashboard"
  | "bookmark"
  | "bookmarked"
  | "tapTerm"
  | "close"
  | "searchGlossary"
  | "noGlossaryResults"
  | "allSystems"
  | "frontView"
  | "backView"
  | "structure"
  | "functions"
  | "conditions"
  | "warningSigns"
  | "openLesson"
  | "selectOrgan"
  | "selectOrganHint"
  | "organList"
  | "reviewNow"
  | "answerAll"
  | "reviewAgain"
  | "dueNow"
  | "noRevisionYet"
  | "revisionCount"
  | "enableReminders"
  | "reminderTime"
  | "reminderLanguage"
  | "reminderKinds"
  | "dailyReminder"
  | "streakReminder"
  | "weeklyReminder"
  | "milestoneReminder"
  | "newContentReminder"
  | "permission"
  | "permissionGranted"
  | "permissionDenied"
  | "permissionPrompt"
  | "permissionUnsupported"
  | "requestPermission"
  | "sendTestReminder"
  | "testSent"
  | "testFailed"
  | "reminderSaved"
  | "notificationsHonest"
  | "english"
  | "hindi"
  | "examIntro"
  | "examLocked"
  | "examRequirement"
  | "examStart"
  | "examPassMark"
  | "examPassed"
  | "examFailed"
  | "certificateTitle"
  | "certificateBody"
  | "certificateName"
  | "certificateDate"
  | "certificateOnly"
  | "printCertificate"
  | "downloadCertificate"
  | "notYet"
  | "educationalOnly"
  | "reviewStatus"
  | "reviewStatusBody"
  | "emergencyTitle"
  | "emergencyBody"
  | "call112"
  | "firstAid"
  | "emergencyNow"
  | "isThisHappening"
  | "isThisHappeningBody"
  | "openEmergency"
  | "openSaath"
  | "loading"
  | "loadFailed"
  | "saveFailed"
  | "resetProgress"
  | "resetConfirm"
  | "resetDone"
  | "signedOutNote"
  | "signedInNote"
  | "preparing"
  | "completedOn"
  | "mastery"
  | "accuracy"
  | "questions"
  | "lessons"
  | "days"
  | "streakMilestones"
  | "useFreeze"
  | "freezeUsed"
  | "freezeExplain"
  | "contentVersion"
  | "shuffleHint"
  | "examQuestions"
  | "examTime"
  | "examNoTimer"
  | "retake"
  | "backToExam"
  | "welcomeTitlePrefix"
  | "learnerFallback"
  | "welcomeTagline"
  | "journeyTitle"
  | "journeyHint"
  | "levelOverview"
  | "chapters"
  | "chapterQuizzes"
  | "questionFormats"
  | "nextReward"
  | "levelProgress"
  | "dailyQuests"
  | "questsReset"
  | "achievementShowcase"
  | "earnedBadge"
  | "lifeyName"
  | "lifeyIntro"
  | "lifeyLessonHint"
  | "lifeyCelebrate"
  | "lifeyEncourage"
  | "lifeyExamHint"
  | "lifeyStreakHint"
  | "exploreInBody"
  | "openFullPath"
  | "baseXpHint"
  | "xpLeft"
  | "guestLearner"
  | "menuLabel"
  | "closeMenu"
  | "moreLabel"
  | "world"
  | "chapterLabel"
  | "lockedWorldHint"
  | "notificationsLabel"
  | "profileLabel"
  | "streakHintShort"
  | "welcomeBackPrefix"
  | "welcomeReady"
  | "academyQuote"
  | "ribbonTagline"
  | "yourProgress"
  | "chaptersCompleted"
  | "quizzesPassed"
  | "currentStreak"
  | "startQuest"
  | "resetsIn"
  | "lifeyGotThis"
  | "gameZone"
  | "gameZoneSub"
  | "gameBlitz"
  | "gameBlitzDesc"
  | "gameOrgans"
  | "gameOrgansDesc"
  | "gameMystery"
  | "gameMysteryDesc"
  | "gameAnatomy"
  | "gameAnatomyDesc"
  | "gameEmergency"
  | "gameEmergencyDesc"
  | "playNow"
  | "practiceOnlyNote"
  | "blitzComplete"
  | "organRoundComplete"
  | "whichSystem"
  | "closeGame"
  | "playAgain"
  | "correctLabel"
  | "pathQuickHint"
  | "currentLabel"
  | "openAi"
  | "academyTutor"
  | "tutorTitle"
  | "tutorIntro"
  | "tutorSeparateNote"
  | "tutorPlaceholder"
  | "tutorAsk"
  | "tutorAskLabel"
  | "tutorClear"
  | "tutorSuggested"
  | "tutorOpenLesson"
  | "tutorBestMatch"
  | "tutorRelatedLesson"
  | "tutorNeedsRevision"
  | "tutorTerms"
  | "tutorNotSaved"
  | "tutorEmergencyOpen"
  | "tutorEmergencyNumbers"
  | "tutorEmergencyCall"
  | "tutorYou"
  | "library"
  | "medicalLab"
  | "caseLab"
  | "librarySearchLabel"
  | "libraryDomains"
  | "libraryNoResults"
  | "domainInPreparation"
  | "plannedNext"
  | "openDomainLesson"
  | "labIntro"
  | "labControlHint"
  | "caseIntro"
  | "caseSafeChoice"
  | "caseTryAgain"
  | "caseNextDecision"
  | "caseSeeDebrief"
  | "caseRestart"
  | "caseProfessionalNext"
  | "caseOpenLesson"
  | "weakDomainHint"
  | "learningModes"
  | "modeLessons"
  | "modeQuizzes"
  | "modeChallenges"
  | "modeDiagrams"
  | "gems"
  | "gemsExplain";

const COPY: Record<A2Key, Bi> = {
  academy: { en: "Lifeline Academy", hi: "लाइफलाइन अकादमी" },
  dashboard: { en: "Dashboard", hi: "डैशबोर्ड" },
  learningPath: { en: "Learning path", hi: "सीखने का पथ" },
  revision: { en: "Revision", hi: "दोहराव" },
  glossary: { en: "Dictionary", hi: "शब्दकोश" },
  anatomy: { en: "Anatomy", hi: "शरीर-रचना" },
  achievements: { en: "Achievements", hi: "उपलब्धियाँ" },
  finalExam: { en: "Final examination", hi: "अंतिम परीक्षा" },
  certificate: { en: "Certificate", hi: "प्रमाणपत्र" },
  reminders: { en: "Reminders", hi: "अनुस्मारक" },
  home: { en: "Home", hi: "मुख्य" },
  welcome: { en: "Learn the body. Recognise danger. Act early.", hi: "शरीर जानें। खतरा पहचानें। जल्दी कदम उठाएँ।" },
  welcomeBody: {
    en: "Twelve worlds of civilian medical literacy, from how a cell works to what to do when someone collapses. Education only — never a substitute for training or emergency care.",
    hi: "नागरिक चिकित्सा-साक्षरता की बारह दुनियाएँ, कोशिका के काम से लेकर किसी के गिरने पर क्या करें तक। केवल शिक्षा — प्रशिक्षण या आपातकालीन देखभाल का विकल्प कभी नहीं।",
  },
  level: { en: "Level", hi: "स्तर" },
  levels: { en: "levels", hi: "स्तर" },
  xp: { en: "XP", hi: "XP" },
  totalXp: { en: "Total XP", hi: "कुल XP" },
  toNextLevel: { en: "to the next level", hi: "अगले स्तर तक" },
  streak: { en: "Streak", hi: "लय" },
  dayStreak: { en: "day streak", hi: "दिन की लय" },
  longestStreak: { en: "Longest", hi: "सबसे लंबी" },
  dailyGoal: { en: "Daily goal", hi: "दैनिक लक्ष्य" },
  today: { en: "today", hi: "आज" },
  goalMet: { en: "Daily goal complete", hi: "दैनिक लक्ष्य पूरा" },
  goalLeft: { en: "XP left today", hi: "आज XP बाकी" },
  changeGoal: { en: "Change goal", hi: "लक्ष्य बदलें" },
  chooseGoal: { en: "Daily XP goal", hi: "दैनिक XP लक्ष्य" },
  saveGoal: { en: "Save goal", hi: "लक्ष्य सहेजें" },
  saveReminders: { en: "Save reminders", hi: "अनुस्मारक सहेजें" },
  timezone: { en: "Time zone", hi: "समय क्षेत्र" },
  minutes: { en: "min read", hi: "मिनट पढ़ें" },
  curriculumProgress: { en: "Curriculum progress", hi: "पाठ्यक्रम प्रगति" },
  lessonsCompleted: { en: "Lessons completed", hi: "पूरे किए पाठ" },
  unitsCompleted: { en: "Units completed", hi: "पूरी की इकाइयाँ" },
  worldsStarted: { en: "Worlds started", hi: "शुरू की दुनियाएँ" },
  assessmentScore: { en: "Assessment score", hi: "मूल्यांकन अंक" },
  masteryAverage: { en: "Average mastery", hi: "औसत समझ" },
  recommended: { en: "Recommended next", hi: "अगला सुझाव" },
  continueLearning: { en: "Continue learning", hi: "सीखना जारी रखें" },
  startFirstLesson: { en: "Start the first lesson", hi: "पहला पाठ शुरू करें" },
  revisionDue: { en: "Revision due", hi: "दोहराव बाकी" },
  startRevision: { en: "Start revision", hi: "दोहराव शुरू करें" },
  nothingDue: { en: "Nothing is due for revision right now.", hi: "अभी दोहराव के लिए कुछ बाकी नहीं है।" },
  weakAreas: { en: "Where to focus", hi: "कहाँ ध्यान दें" },
  noWeakAreas: { en: "No weak areas recorded yet.", hi: "अभी कोई कमज़ोर क्षेत्र दर्ज नहीं।" },
  weeklyActivity: { en: "This week", hi: "इस सप्ताह" },
  missions: { en: "Daily missions", hi: "दैनिक मिशन" },
  weeklyChallenge: { en: "Weekly challenge", hi: "साप्ताहिक चुनौती" },
  claim: { en: "Claim", hi: "प्राप्त करें" },
  claimed: { en: "Claimed", hi: "प्राप्त" },
  missionDone: { en: "Complete", hi: "पूरा" },
  progress: { en: "Progress", hi: "प्रगति" },
  allBadges: { en: "All badges", hi: "सभी बैज" },
  locked: { en: "Locked", hi: "बंद" },
  unlocked: { en: "Unlocked", hi: "खुला" },
  worlds: { en: "worlds", hi: "दुनियाएँ" },
  units: { en: "units", hi: "इकाइयाँ" },
  unit: { en: "Unit", hi: "इकाई" },
  inPreparation: { en: "In preparation", hi: "तैयारी में" },
  plannedTopics: { en: "Planned topics", hi: "प्रस्तावित विषय" },
  lockedUnit: { en: "This unit is locked", hi: "यह इकाई बंद है" },
  unlockHint: {
    en: "Complete at least 60% of the previous unit to open this one.",
    hi: "यह खोलने के लिए पिछली इकाई का कम से कम 60% पूरा करें।",
  },
  startLesson: { en: "Start", hi: "शुरू करें" },
  reviewLesson: { en: "Review", hi: "दोहराएँ" },
  lessonComplete: { en: "Completed", hi: "पूरा" },
  mastered: { en: "Strong grasp", hi: "अच्छी समझ" },
  learning: { en: "Learning", hi: "सीख रहे हैं" },
  practised: { en: "Practised", hi: "अभ्यास किया" },
  notStarted: { en: "Not started", hi: "शुरू नहीं" },
  publication: { en: "Review status", hi: "समीक्षा स्थिति" },
  partOf: { en: "Part of", hi: "हिस्सा" },
  objectives: { en: "What you will learn", hi: "आप क्या सीखेंगे" },
  whyItMatters: { en: "Why it matters", hi: "यह क्यों ज़रूरी है" },
  science: { en: "The science, simply", hi: "विज्ञान, सरल भाषा में" },
  inTheBody: { en: "Where it happens in the body", hi: "शरीर में कहाँ होता है" },
  causes: { en: "Causes and risk factors", hi: "कारण और जोखिम" },
  signs: { en: "Signs and symptoms", hi: "संकेत और लक्षण" },
  dangerSigns: { en: "Danger signs — act now", hi: "खतरे के संकेत — अभी कदम" },
  whatToDo: { en: "What to do", hi: "क्या करें" },
  neverDo: { en: "Never do this", hi: "यह कभी न करें" },
  howProfessionals: { en: "How professionals handle it", hi: "पेशेवर कैसे संभालते हैं" },
  prevention: { en: "Prevention", hi: "रोकथाम" },
  knowledgeCheck: { en: "Knowledge check", hi: "ज्ञान जाँच" },
  scenario: { en: "A real-life scenario", hi: "जीवन का एक परिदृश्य" },
  summary: { en: "Summary", hi: "सार" },
  terms: { en: "Terms in this lesson", hi: "इस पाठ के शब्द" },
  takeaways: { en: "Key takeaways", hi: "मुख्य बातें" },
  sources: { en: "Sources", hi: "स्रोत" },
  checkAnswer: { en: "Check answer", hi: "उत्तर जाँचें" },
  correct: { en: "Correct", hi: "सही" },
  notQuite: { en: "Not quite", hi: "पूरी तरह सही नहीं" },
  nextQuestion: { en: "Next question", hi: "अगला प्रश्न" },
  seeResults: { en: "See results", hi: "नतीजे देखें" },
  yourResult: { en: "Your result", hi: "आपका परिणाम" },
  passed: { en: "Passed", hi: "उत्तीर्ण" },
  notPassed: { en: "Not passed yet", hi: "अभी उत्तीर्ण नहीं" },
  tryAgain: { en: "Try again", hi: "फिर कोशिश करें" },
  selfChecked: { en: "Self-checked, not scored", hi: "स्वयं जाँचा, अंक में शामिल नहीं" },
  modelAnswer: { en: "A model answer", hi: "एक आदर्श उत्तर" },
  showModelAnswer: { en: "Show a model answer", hi: "आदर्श उत्तर दिखाएँ" },
  typeAnswer: { en: "Type your answer", hi: "अपना उत्तर लिखें" },
  selectAll: { en: "Select all that apply", hi: "सभी सही चुनें" },
  matchPairs: { en: "Match each item", hi: "हर वस्तु मिलाएँ" },
  putInOrder: { en: "Put in the right order", hi: "सही क्रम में रखें" },
  moveUp: { en: "Move up", hi: "ऊपर ले जाएँ" },
  moveDown: { en: "Move down", hi: "नीचे ले जाएँ" },
  xpEarned: { en: "XP earned", hi: "XP मिले" },
  newBadge: { en: "New badge", hi: "नया बैज" },
  nextLesson: { en: "Next lesson", hi: "अगला पाठ" },
  backToPath: { en: "Back to the path", hi: "पथ पर लौटें" },
  backToDashboard: { en: "Back to dashboard", hi: "डैशबोर्ड पर लौटें" },
  bookmark: { en: "Bookmark", hi: "सहेजें" },
  bookmarked: { en: "Bookmarked", hi: "सहेजा गया" },
  tapTerm: { en: "Tap an underlined term to see its meaning.", hi: "अर्थ देखने के लिए रेखांकित शब्द छुएँ।" },
  close: { en: "Close", hi: "बंद करें" },
  searchGlossary: { en: "Search a term in English or Hindi", hi: "शब्द अंग्रेज़ी या हिन्दी में खोजें" },
  noGlossaryResults: { en: "No term matched that search.", hi: "उस खोज से कोई शब्द नहीं मिला।" },
  allSystems: { en: "All systems", hi: "सभी तंत्र" },
  frontView: { en: "Front view", hi: "सामने का दृश्य" },
  backView: { en: "Back view", hi: "पीछे का दृश्य" },
  structure: { en: "Structure", hi: "संरचना" },
  functions: { en: "What it does", hi: "यह क्या करता है" },
  conditions: { en: "Conditions", hi: "स्थितियाँ" },
  warningSigns: { en: "Warning signs", hi: "चेतावनी संकेत" },
  openLesson: { en: "Open the related lesson", hi: "संबंधित पाठ खोलें" },
  selectOrgan: { en: "Select an organ", hi: "अंग चुनें" },
  selectOrganHint: {
    en: "Tap or focus a marker on the figure, or pick an organ by name below.",
    hi: "आकृति पर निशान छुएँ, या नीचे नाम से अंग चुनें।",
  },
  organList: { en: "Organs on this view", hi: "इस दृश्य के अंग" },
  reviewNow: { en: "Review now", hi: "अभी दोहराएँ" },
  answerAll: { en: "Answer the due questions", hi: "बाकी प्रश्नों के उत्तर दें" },
  reviewAgain: { en: "Review again", hi: "फिर दोहराएँ" },
  dueNow: { en: "Due now", hi: "अब बाकी" },
  noRevisionYet: {
    en: "Answer a lesson assessment and any mistakes you make will be scheduled here.",
    hi: "किसी पाठ का मूल्यांकन दें; आपकी गलतियाँ यहाँ दोहराव के लिए तय होंगी।",
  },
  revisionCount: { en: "questions due", hi: "प्रश्न बाकी" },
  enableReminders: { en: "Enable reminders", hi: "अनुस्मारक चालू करें" },
  reminderTime: { en: "Reminder time", hi: "अनुस्मारक समय" },
  reminderLanguage: { en: "Reminder language", hi: "अनुस्मारक भाषा" },
  reminderKinds: { en: "What to remind me about", hi: "किस बात का अनुस्मारक" },
  dailyReminder: { en: "Daily learning reminder", hi: "दैनिक सीख अनुस्मारक" },
  streakReminder: { en: "Streak reminder", hi: "लय अनुस्मारक" },
  weeklyReminder: { en: "Weekly summary", hi: "साप्ताहिक सार" },
  milestoneReminder: { en: "Milestones", hi: "पड़ाव" },
  newContentReminder: { en: "New content", hi: "नई सामग्री" },
  permission: { en: "Browser permission", hi: "ब्राउज़र अनुमति" },
  permissionGranted: { en: "Granted", hi: "मिली" },
  permissionDenied: { en: "Denied", hi: "नहीं मिली" },
  permissionPrompt: { en: "Not requested yet", hi: "अभी नहीं माँगी" },
  permissionUnsupported: { en: "Not supported here", hi: "यहाँ समर्थित नहीं" },
  requestPermission: { en: "Ask the browser", hi: "ब्राउज़र से माँगें" },
  sendTestReminder: { en: "Send one reminder now", hi: "अभी एक अनुस्मारक भेजें" },
  testSent: { en: "The browser accepted the reminder.", hi: "ब्राउज़र ने अनुस्मारक स्वीकार किया।" },
  testFailed: { en: "The reminder was not delivered.", hi: "अनुस्मारक नहीं पहुँचा।" },
  reminderSaved: { en: "Reminder settings saved.", hi: "अनुस्मारक सेटिंग सहेजी गई।" },
  notificationsHonest: {
    en: "Reminders come from this browser while Lifeline Academy is open. Closed-app delivery needs a push server and VAPID keys, which this build does not have. Nothing here claims more than that.",
    hi: "अनुस्मारक इस ब्राउज़र से तब आते हैं जब लाइफलाइन अकादमी खुली हो। ऐप बंद होने पर सूचना के लिए पुश सर्वर और VAPID कुंजियाँ चाहिए, जो इस बिल्ड में नहीं हैं। यहाँ इससे अधिक कोई दावा नहीं है।",
  },
  english: { en: "English", hi: "English" },
  hindi: { en: "हिन्दी", hi: "हिन्दी" },
  examIntro: {
    en: "A comprehensive examination across the published curriculum. You need 80% to pass. It is educational and carries no qualification.",
    hi: "प्रकाशित पाठ्यक्रम की व्यापक परीक्षा। उत्तीर्ण होने के लिए 80% चाहिए। यह शैक्षिक है और कोई योग्यता नहीं देती।",
  },
  examLocked: {
    en: "The final examination unlocks at 80% of published lessons completed.",
    hi: "अंतिम परीक्षा प्रकाशित पाठों के 80% पूरे होने पर खुलती है।",
  },
  examRequirement: { en: "Lessons completed for the exam", hi: "परीक्षा के लिए पूरे पाठ" },
  examStart: { en: "Start the examination", hi: "परीक्षा शुरू करें" },
  examPassMark: { en: "Pass mark", hi: "उत्तीर्ण अंक" },
  examPassed: { en: "Examination passed", hi: "परीक्षा उत्तीर्ण" },
  examFailed: { en: "Not passed this time", hi: "इस बार उत्तीर्ण नहीं" },
  certificateTitle: { en: "LIFELINE ACADEMY — CERTIFICATE OF CIVILIAN MEDICAL LITERACY", hi: "लाइफलाइन अकादमी — नागरिक चिकित्सा-साक्षरता प्रमाणपत्र" },
  certificateBody: {
    en: "This certifies that the learner completed the Lifeline Academy curriculum and passed the final examination. It is a record of educational effort, not a medical qualification, licence or first-aid certification.",
    hi: "यह प्रमाणित करता है कि शिक्षार्थी ने लाइफलाइन अकादमी का पाठ्यक्रम पूरा किया और अंतिम परीक्षा उत्तीर्ण की। यह शैक्षिक प्रयास का अभिलेख है, चिकित्सकीय योग्यता, लाइसेंस या प्राथमिक चिकित्सा प्रमाणन नहीं।",
  },
  certificateName: { en: "Learner", hi: "शिक्षार्थी" },
  certificateDate: { en: "Date", hi: "दिनांक" },
  certificateOnly: {
    en: "Educational record only. Lifeline Academy is not an accredited medical or first-aid training provider.",
    hi: "केवल शैक्षिक अभिलेख। लाइफलाइन अकादमी मान्यता प्राप्त चिकित्सकीय या प्राथमिक चिकित्सा प्रशिक्षण संस्था नहीं है।",
  },
  printCertificate: { en: "Print or save as PDF", hi: "प्रिंट करें या PDF सहेजें" },
  downloadCertificate: { en: "Download the text record", hi: "पाठ अभिलेख डाउनलोड करें" },
  notYet: { en: "Not yet", hi: "अभी नहीं" },
  educationalOnly: { en: "Education only — not a qualification.", hi: "केवल शिक्षा — कोई योग्यता नहीं।" },
  reviewStatus: { en: "Awaiting clinical review", hi: "चिकित्सकीय समीक्षा बाकी" },
  reviewStatusBody: {
    en: "Every lesson is written from the linked public sources and is awaiting review by a clinician or recognised first-aid educator. Read it as education, not as medical advice.",
    hi: "हर पाठ जुड़े सार्वजनिक स्रोतों से लिखा गया है और किसी चिकित्सक या मान्यता प्राप्त प्राथमिक चिकित्सा शिक्षक की समीक्षा बाकी है। इसे शिक्षा की तरह पढ़ें, चिकित्सकीय सलाह की तरह नहीं।",
  },
  emergencyTitle: { en: "This is an emergency", hi: "यह आपातकाल है" },
  emergencyBody: {
    en: "If this is happening now, stop reading and get help. India's all-emergency number is 112.",
    hi: "अगर यह अभी हो रहा है, पढ़ना रोकें और मदद लें। भारत का सर्व-आपातकालीन नंबर 112 है।",
  },
  call112: { en: "Call 112", hi: "112 पर कॉल करें" },
  firstAid: { en: "First-aid guides", hi: "प्राथमिक चिकित्सा मार्गदर्शिका" },
  emergencyNow: { en: "Emergency mode", hi: "आपातकाल मोड" },
  isThisHappening: { en: "Is this happening now?", hi: "क्या यह अभी हो रहा है?" },
  isThisHappeningBody: {
    en: "Your words match a time-critical emergency. Education can wait; help cannot.",
    hi: "आपके शब्द समय-संवेदनशील आपातकाल से मेल खाते हैं। सीख इंतज़ार कर सकती है, मदद नहीं।",
  },
  openEmergency: { en: "Open emergency mode", hi: "आपातकाल मोड खोलें" },
  openSaath: { en: "Open Saath help numbers", hi: "साथ मदद नंबर खोलें" },
  loading: { en: "Loading your academy…", hi: "आपकी अकादमी लोड हो रही है…" },
  loadFailed: { en: "Your saved progress could not be loaded. Device progress is shown.", hi: "आपकी सहेजी प्रगति लोड नहीं हो सकी। डिवाइस की प्रगति दिख रही है।" },
  saveFailed: { en: "Progress saved on this device but not to your account.", hi: "प्रगति इस डिवाइस पर सहेजी गई, खाते में नहीं।" },
  resetProgress: { en: "Reset academy progress", hi: "अकादमी प्रगति रीसेट करें" },
  resetConfirm: { en: "Reset every lesson, score, XP event and streak on this account?", hi: "इस खाते के हर पाठ, अंक, XP और लय को रीसेट करें?" },
  resetDone: { en: "Academy progress reset.", hi: "अकादमी प्रगति रीसेट हो गई।" },
  signedOutNote: { en: "Progress is saved in this browser. Sign in to keep it across devices.", hi: "प्रगति इस ब्राउज़र में सहेजी जाती है। सभी डिवाइस पर रखने के लिए साइन इन करें।" },
  signedInNote: { en: "Progress is saved to your account.", hi: "प्रगति आपके खाते में सहेजी जाती है।" },
  preparing: { en: "In preparation", hi: "तैयारी में" },
  completedOn: { en: "Completed", hi: "पूरा" },
  mastery: { en: "Mastery", hi: "समझ" },
  accuracy: { en: "accuracy", hi: "सटीकता" },
  questions: { en: "questions", hi: "प्रश्न" },
  lessons: { en: "lessons", hi: "पाठ" },
  days: { en: "days", hi: "दिन" },
  streakMilestones: { en: "Streak milestones", hi: "लय के पड़ाव" },
  useFreeze: { en: "Use a streak freeze", hi: "लय फ़्रीज़ लगाएँ" },
  freezeUsed: { en: "A freeze kept yesterday alive. Your XP was not changed.", hi: "फ़्रीज़ ने कल को बचाया। आपका XP नहीं बदला।" },
  freezeExplain: {
    en: "One missed day can be covered by a freeze, so an ordinary bad day does not erase your progress. There is no penalty for using one.",
    hi: "एक छूटा दिन फ़्रीज़ से ढका जा सकता है, ताकि साधारण खराब दिन आपकी प्रगति न मिटाए। इसका कोई दंड नहीं।",
  },
  contentVersion: { en: "Content version", hi: "सामग्री संस्करण" },
  shuffleHint: { en: "Questions follow the lesson order.", hi: "प्रश्न पाठ के क्रम में हैं।" },
  examQuestions: { en: "Questions", hi: "प्रश्न" },
  examTime: { en: "No timer", hi: "कोई समय सीमा नहीं" },
  examNoTimer: {
    en: "There is no timer and no speed score. Take the time you need.",
    hi: "कोई समय सीमा और गति अंक नहीं। जितना समय चाहिए लें।",
  },
  retake: { en: "Take it again", hi: "फिर दें" },
  backToExam: { en: "Back to the examination", hi: "परीक्षा पर लौटें" },
  welcomeTitlePrefix: { en: "Welcome to Lifeline Academy,", hi: "लाइफलाइन अकादमी में आपका स्वागत है," },
  learnerFallback: { en: "learner", hi: "शिक्षार्थी" },
  welcomeTagline: {
    en: "Learn life-saving skills, build confidence, and be prepared when it matters most.",
    hi: "जीवन बचाने वाले कौशल सीखें, आत्मविश्वास बनाएँ, और जब सबसे ज़्यादा ज़रूरत हो तब तैयार रहें।",
  },
  journeyTitle: { en: "Your learning journey", hi: "आपकी सीखने की यात्रा" },
  journeyHint: {
    en: "Follow the illuminated path. Each world opens as you complete the one before it.",
    hi: "रोशन पथ पर चलें। हर दुनिया पिछली दुनिया पूरी होने पर खुलती है।",
  },
  levelOverview: { en: "Level overview", hi: "स्तर का अवलोकन" },
  chapters: { en: "Chapters", hi: "अध्याय" },
  chapterQuizzes: { en: "Chapter quizzes", hi: "अध्याय प्रश्नोत्तरी" },
  questionFormats: { en: "Question formats", hi: "प्रश्न प्रकार" },
  nextReward: { en: "Next reward", hi: "अगला पुरस्कार" },
  levelProgress: { en: "Level progress", hi: "स्तर की प्रगति" },
  dailyQuests: { en: "Daily quests", hi: "दैनिक अभियान" },
  questsReset: {
    en: "Quests follow your local day and reset at midnight.",
    hi: "अभियान आपके स्थानीय दिन पर चलते हैं और आधी रात को फिर से शुरू होते हैं।",
  },
  achievementShowcase: { en: "Achievement showcase", hi: "उपलब्धि प्रदर्शनी" },
  earnedBadge: { en: "Earned", hi: "अर्जित" },
  lifeyName: { en: "Lifey", hi: "लाइफ़ी" },
  lifeyIntro: {
    en: "Hi, I'm Lifey, your academy guide. I'll point the way, explain what feels heavy, and celebrate the small wins with you.",
    hi: "नमस्ते, मैं लाइफ़ी हूँ, आपकी अकादमी मार्गदर्शक। रास्ता दिखाऊँगी, कठिन बात समझाऊँगी, और छोटी जीत पर साथ खुश होऊँगी।",
  },
  lifeyLessonHint: {
    en: "Take your time. Tap any highlighted word to see what it means, and read the danger signs twice.",
    hi: "आराम से पढ़ें। किसी भी रेखांकित शब्द पर टैप करें और खतरे के संकेत दो बार पढ़ें।",
  },
  lifeyCelebrate: {
    en: "You finished a chapter! That is real knowledge you can carry with you.",
    hi: "आपने एक अध्याय पूरा किया! यह असली ज्ञान है जो आपके साथ रहेगा।",
  },
  lifeyEncourage: {
    en: "A miss is a clue, not a failure. Read the explanation and try again — that is how understanding grows.",
    hi: "गलती एक सुराग है, असफलता नहीं। व्याख्या पढ़ें और फिर कोशिश करें — समझ ऐसे ही बढ़ती है।",
  },
  lifeyExamHint: {
    en: "You have built a real foundation. The final examination is education, not a licence — take all the time you need.",
    hi: "आपने असली नींव बनाई है। अंतिम परीक्षा शिक्षा है, लाइसेंस नहीं — जितना समय चाहिए लें।",
  },
  lifeyStreakHint: {
    en: "Your streak grows only when you meet your daily goal. A rest day is allowed, and a freeze can cover one.",
    hi: "लय तभी बढ़ती है जब दैनिक लक्ष्य पूरा हो। आराम के दिन की छूट है, और एक दिन फ़्रीज़ से ढका जा सकता है।",
  },
  exploreInBody: { en: "Explore this in the body", hi: "इसे शरीर में देखें" },
  openFullPath: { en: "Open the full path", hi: "पूरा पथ खोलें" },
  baseXpHint: {
    en: "Base XP per chapter: 25 for the lesson and 10 for a first quiz pass.",
    hi: "प्रति अध्याय आधार XP: पाठ के 25 और पहली बार प्रश्नोत्तरी पास करने के 10।",
  },
  xpLeft: { en: "XP left", hi: "XP बाकी" },
  guestLearner: { en: "Guest learner", hi: "अतिथि शिक्षार्थी" },
  menuLabel: { en: "Menu", hi: "मेन्यू" },
  closeMenu: { en: "Close menu", hi: "मेन्यू बंद करें" },
  moreLabel: { en: "More", hi: "और" },
  world: { en: "World", hi: "दुनिया" },
  chapterLabel: { en: "Chapter", hi: "अध्याय" },
  lockedWorldHint: {
    en: "Locked until more of the previous world is complete.",
    hi: "पिछली दुनिया अधिक पूरी होने तक बंद।",
  },
  notificationsLabel: { en: "Learning reminders", hi: "सीखने के अनुस्मारक" },
  profileLabel: { en: "Learner profile", hi: "शिक्षार्थी प्रोफ़ाइल" },
  streakHintShort: { en: "Streak", hi: "लय" },
  welcomeBackPrefix: { en: "Welcome back,", hi: "वापसी पर स्वागत है," },
  welcomeReady: { en: "Ready to learn something new today?", hi: "क्या आज कुछ नया सीखने के लिए तैयार हैं?" },
  academyQuote: {
    en: "A little knowledge can make a big difference.",
    hi: "थोड़ा सा ज्ञान बड़ा फ़र्क ला सकता है।",
  },
  ribbonTagline: {
    en: "Be Aware. Be Prepared. Be The Lifeline.",
    hi: "सजग रहें। तैयार रहें। लाइफलाइन बनें।",
  },
  yourProgress: { en: "Your Learning Progress", hi: "आपकी सीखने की प्रगति" },
  chaptersCompleted: { en: "Chapters Completed", hi: "पूरे अध्याय" },
  quizzesPassed: { en: "Quizzes Passed", hi: "उत्तीर्ण प्रश्नोत्तरी" },
  currentStreak: { en: "Current Streak", hi: "वर्तमान लय" },
  startQuest: { en: "Start Quest", hi: "अभियान शुरू करें" },
  resetsIn: { en: "Resets in", hi: "रीसेट में" },
  lifeyGotThis: { en: "You've got this!", hi: "आप कर सकते हैं!" },
  gameZone: { en: "Game Zone", hi: "खेल क्षेत्र" },
  gameZoneSub: {
    en: "Play with real academy knowledge. The practice games do not change XP.",
    hi: "असली अकादमी ज्ञान के साथ खेलें। अभ्यास खेल XP नहीं बदलते।",
  },
  gameBlitz: { en: "Health Quiz Blitz", hi: "स्वास्थ्य क्विज़ ब्लिट्ज़" },
  gameBlitzDesc: {
    en: "Five rapid questions drawn from real academy lessons.",
    hi: "असली अकादमी पाठों से पाँच तेज़ प्रश्न।",
  },
  gameOrgans: { en: "Organ Explorer", hi: "अंग अन्वेषक" },
  gameOrgansDesc: {
    en: "Match each organ to the body system it belongs to.",
    hi: "हर अंग को उसके शरीर तंत्र से मिलाएँ।",
  },
  gameMystery: { en: "Medical Mystery", hi: "चिकित्सा रहस्य" },
  gameMysteryDesc: {
    en: "Work through real first-aid scenarios and make the safe choice.",
    hi: "असली प्राथमिक चिकित्सा परिदृश्यों में सुरक्षित निर्णय लें।",
  },
  gameAnatomy: { en: "Anatomy Explorer", hi: "शरीर-रचना अन्वेषक" },
  gameAnatomyDesc: {
    en: "Explore organs on the interactive body map.",
    hi: "इंटरैक्टिव शरीर मानचित्र पर अंग देखें।",
  },
  gameEmergency: { en: "Emergency Knowledge Challenge", hi: "आपातकालीन ज्ञान चुनौती" },
  gameEmergencyDesc: {
    en: "Learn to recognise time-critical emergencies.",
    hi: "समय-संवेदनशील आपात स्थितियों को पहचानना सीखें।",
  },
  playNow: { en: "Play Now", hi: "अभी खेलें" },
  practiceOnlyNote: {
    en: "Practice only — this game does not change XP or your saved progress.",
    hi: "केवल अभ्यास — यह खेल XP या सहेजी गई प्रगति नहीं बदलता।",
  },
  blitzComplete: { en: "Blitz complete", hi: "ब्लिट्ज़ पूरा" },
  organRoundComplete: { en: "Organ round complete", hi: "अंग दौर पूरा" },
  whichSystem: { en: "Which body system does this organ belong to?", hi: "यह अंग किस शरीर तंत्र का है?" },
  closeGame: { en: "Close game", hi: "खेल बंद करें" },
  playAgain: { en: "Play again", hi: "फिर खेलें" },
  correctLabel: { en: "correct", hi: "सही" },
  pathQuickHint: {
    en: "Your current chapter and the stages that open next.",
    hi: "आपका वर्तमान अध्याय और आगे खुलने वाले चरण।",
  },
  currentLabel: { en: "Current", hi: "वर्तमान" },
  openAi: { en: "Lifeline AI (Saathi)", hi: "लाइफलाइन AI (साथी)" },
  academyTutor: { en: "Academy Tutor", hi: "अकादमी ट्यूटर" },
  tutorTitle: { en: "Academy learning tutor", hi: "अकादमी शिक्षण ट्यूटर" },
  tutorIntro: {
    en: "Ask about a lesson, a medical word, or what to revise. Answers come only from your written Academy lessons and dictionary on this device — no model, no diagnosis, no prescriptions.",
    hi: "किसी पाठ, चिकित्सा शब्द या दोहराने योग्य बात के बारे में पूछें। उत्तर केवल इसी डिवाइस पर लिखे अकादमी पाठों और शब्दकोश से आते हैं — कोई मॉडल नहीं, कोई निदान नहीं, कोई दवा नहीं।",
  },
  tutorSeparateNote: {
    en: "This tutor is for learning only. It is separate from the emergency assistant and cannot assess an emergency. If someone is in danger now, open Emergency Mode or call your local emergency number.",
    hi: "यह ट्यूटर केवल सीखने के लिए है। यह आपातकालीन सहायक से अलग है और आपातकालीन स्थिति का मूल्यांकन नहीं कर सकता। अगर किसी को अभी खतरा है, तो आपातकालीन मोड खोलें या अपने स्थानीय आपातकालीन नंबर पर कॉल करें।",
  },
  tutorPlaceholder: {
    en: "Ask about a topic, a word, or what to revise…",
    hi: "किसी विषय, शब्द या दोहराव के बारे में पूछें…",
  },
  tutorAsk: { en: "Ask tutor", hi: "ट्यूटर से पूछें" },
  tutorAskLabel: { en: "Your question for the Academy tutor", hi: "अकादमी ट्यूटर के लिए आपका प्रश्न" },
  tutorClear: { en: "Clear conversation", hi: "बातचीत साफ़ करें" },
  tutorSuggested: { en: "Try asking", hi: "यह पूछकर देखें" },
  tutorOpenLesson: { en: "Open lesson", hi: "पाठ खोलें" },
  tutorBestMatch: { en: "Best match", hi: "सबसे अच्छा मेल" },
  tutorRelatedLesson: { en: "Related lesson", hi: "संबंधित पाठ" },
  tutorNeedsRevision: { en: "Needs revision", hi: "दोहराव चाहिए" },
  tutorTerms: { en: "Terms in this answer", hi: "इस उत्तर के शब्द" },
  tutorNotSaved: {
    en: "The tutor does not change your XP, streak or saved progress.",
    hi: "ट्यूटर आपका XP, स्ट्रीक या सहेजी गई प्रगति नहीं बदलता।",
  },
  tutorEmergencyOpen: { en: "Open Emergency Mode", hi: "आपातकालीन मोड खोलें" },
  tutorEmergencyNumbers: { en: "Verified helplines", hi: "सत्यापित हेल्पलाइन" },
  tutorEmergencyCall: { en: "Call", hi: "कॉल करें" },
  tutorYou: { en: "You", hi: "आप" },
  library: { en: "Knowledge library", hi: "ज्ञान पुस्तकालय" },
  medicalLab: { en: "Body lab", hi: "शरीर प्रयोगशाला" },
  caseLab: { en: "Case studies", hi: "केस अध्ययन" },
  librarySearchLabel: { en: "Search domains, lessons and topics", hi: "क्षेत्र, पाठ और विषय खोजें" },
  libraryDomains: { en: "34 knowledge domains", hi: "34 ज्ञान क्षेत्र" },
  libraryNoResults: { en: "Nothing matches that search yet. Try a body part, symptom word or topic.", hi: "उस खोज से अभी कुछ मेल नहीं खाता। शरीर का हिस्सा, लक्षण शब्द या विषय आज़माएँ।" },
  domainInPreparation: { en: "In preparation", hi: "तैयारी में" },
  plannedNext: { en: "Planned next", hi: "आगे प्रस्तावित" },
  openDomainLesson: { en: "Open lesson", hi: "पाठ खोलें" },
  labIntro: {
    en: "Interactive physiology you can move yourself: pump, breathe, filter, regulate. Simplified educational models — not medical devices, not measurements of you.",
    hi: "इंटरैक्टिव शरीर-क्रिया जिसे आप स्वयं चला सकते हैं: पंप करें, साँस लें, छानें, नियंत्रित करें। सरलीकृत शैक्षिक मॉडल — चिकित्सा उपकरण नहीं, आपके माप नहीं।",
  },
  labControlHint: { en: "Use the slider or buttons, then read what changed and why.", hi: "स्लाइडर या बटन उपयोग करें, फिर पढ़ें क्या बदला और क्यों।" },
  caseIntro: {
    en: "Branching civilian scenarios. Choose the safe next step at each decision — practice only: no XP, no saved progress, no diagnosis of you.",
    hi: "शाखित नागरिक परिदृश्य। हर निर्णय पर सुरक्षित अगला कदम चुनें — केवल अभ्यास: कोई XP नहीं, कोई सहेजी प्रगति नहीं, आपका निदान नहीं।",
  },
  caseSafeChoice: { en: "Safe choice", hi: "सुरक्षित चुनाव" },
  caseTryAgain: { en: "Try another choice", hi: "दूसरा चुनाव आज़माएँ" },
  caseNextDecision: { en: "Next decision", hi: "अगला निर्णय" },
  caseSeeDebrief: { en: "See debrief", hi: "निष्कर्ष देखें" },
  caseRestart: { en: "Restart case", hi: "केस पुनः शुरू करें" },
  caseProfessionalNext: { en: "What professionals do next", hi: "पेशेवर आगे क्या करते हैं" },
  caseOpenLesson: { en: "Study the lesson", hi: "पाठ पढ़ें" },
  weakDomainHint: { en: "Weakest domain to revisit", hi: "दोहराने योग्य सबसे कमज़ोर क्षेत्र" },
  learningModes: { en: "Explore more learning modes", hi: "और सीखने के तरीके देखें" },
  modeLessons: { en: "Interactive Lessons", hi: "इंटरैक्टिव पाठ" },
  modeQuizzes: { en: "Quizzes", hi: "प्रश्नोत्तरी" },
  modeChallenges: { en: "Challenges", hi: "चुनौतियाँ" },
  modeDiagrams: { en: "Medical Diagrams", hi: "चिकित्सा आरेख" },
  gems: { en: "Gems", hi: "रत्न" },
  gemsExplain: {
    en: "Gems are a progress counter: you earn 1 gem for every 10 XP from lessons, quizzes, revision, missions and badges. Gems cannot be bought and do not affect unlocking — your XP and mastery do.",
    hi: "रत्न प्रगति काउंटर हैं: पाठों, प्रश्नोत्तरी, दोहराव, मिशनों और बैजों से हर 10 XP पर 1 रत्न मिलता है। रत्न ख़रीदे नहीं जा सकते और खोलने को प्रभावित नहीं करते — आपका XP और समझ करते हैं।",
  },
};

export function t2(lang: "en" | "hi", key: A2Key): string {
  return COPY[key][lang];
}

export const A2_COPY = COPY;
