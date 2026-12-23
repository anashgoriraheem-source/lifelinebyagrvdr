/**
 * Playwright check for Lifeline Academy 2.0 (/academy).
 *
 * Drives the real dev server with the real curriculum: no model, no stubbed
 * content. It verifies the dashboard, the twelve-world learning path, a
 * fourteen-part lesson, the assessment engine and its scoring, bookmark
 * persistence, the glossary, the anatomy explorer, achievements, the exam gate,
 * the certificate, the Hindi switch and the phone layout at 390 px. Emergency
 * mode is opened at the end to confirm it is untouched.
 *
 * Run with the dev server on http://localhost:8080:
 *   node scripts/check-academy.mjs
 */
import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

async function newPage(width, height = 900) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.errors = errors;
  page.contextRef = context;
  return page;
}

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Every published lesson id, used to seed a finished curriculum for the exam flow. */
const ALL_LESSON_IDS = [
  "heart-attack-angina",
  "stroke",
  "asthma",
  "diabetes-hypoglycaemia",
  "seizures",
  "sepsis",
  "dengue-malaria-fever",
  "cells-tissues",
  "heart-circulation",
  "infection-basics",
  "immune-response",
  "evidence-literacy",
  "emergency-recognition",
  "first-aid-foundations",
  "heat-illness",
  "scenario-collapse",
  "cpr-choking",
  "severe-bleeding-burns",
  "body-organisation",
  "vital-signs",
  "blood-pressure",
  "medication-safety",
  "health-myths",
  "depression-anxiety",
  "medical-tests",
  "poisoning",
  "child-fever",
  "public-health",
  "scene-safety-calling",
  "supporting-distress",
  "flood-water-safety",
  "fire-smoke-safety",
  "household-disaster-preparedness",
  "ethics-consent",
  "medicine-and-evidence",
  "anatomy-directions-planes",
  "homeostasis-and-feedback",
  "inside-the-cell",
  "genes-inheritance-and-risk",
  "heart-structure-and-ecg",
  "how-breathing-works",
  "nervous-system-map",
  "digestive-journey",
  "kidney-filtration",
  "thyroid-explained",
  "blood-cells-and-groups",
  "vaccines-how-they-protect",
  "bacteria-viruses-fungi",
  "bones-joints-and-muscles",
  "skin-barrier-and-wounds",
  "sensory-organs",
  "puberty-menstrual-health",
  "pregnancy-warning-signs",
  "ageing-falls-and-frailty",
  "emergency-abcde-awareness",
  "shock-and-severe-allergy",
  "fractures-and-head-injury",
  "food-nutrients-and-labels",
  "how-medicines-work",
  "antibiotics-and-resistance",
  "understanding-lab-reports",
  "healthcare-system-and-teams",
  "cancer-basics-and-screening",
  "evaluating-health-claims",
];

async function openAcademy(page, query = "") {
  await page.goto(`${base}/academy${query}`, { waitUntil: "networkidle" });
  await page.waitForSelector(".la-world");
}

/** Switch the shared locale from whichever control is visible at this width. */
async function setLanguage(page, width, target) {
  if (await page.locator(".la-lang").isVisible()) {
    await page.locator(".la-lang button", { hasText: target === "hi" ? "हि" : "EN" }).click();
  } else {
    await page.locator(".la-mobile-link[aria-expanded]").click();
    await page.waitForSelector(".la-sheet");
    await page.locator(".la-sheet-lang button", { hasText: target === "hi" ? "हिन्दी" : "English" }).click();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(400);
}

/** Answer every question in the cells-tissues check, then finish. */
async function runLessonCheck(page) {
  await page.locator("#ac2-check button").click();
  await page.waitForSelector(".ac2-question");
  for (let step = 0; step < 12; step += 1) {
    if (await page.locator(".ac2-result").count()) return;
    const question = page.locator(".ac2-question");
    const kind = await question.getAttribute("data-kind");
    if (await page.locator(".ac2-feedback").count()) {
      await page.locator(".ac2-feedback .ac2-btn").click();
      await page.waitForTimeout(120);
      continue;
    }
    if (kind === "match") {
      const selects = page.locator(".ac2-match select");
      const count = await selects.count();
      for (let i = 0; i < count; i += 1) await selects.nth(i).selectOption(String(i));
    } else if (kind === "sequence" || kind === "multiple-answer") {
      // The sequence starts in the correct order; the multi-answer question's
      // first three options are correct. Select them before checking.
      if (kind === "multiple-answer") {
        const options = page.locator(".ac2-option");
        for (let i = 0; i < Math.min(3, await options.count()); i += 1) await options.nth(i).click();
      }
    } else if (kind === "fill-in-term") {
      await page.locator(".ac2-fill input").fill("incubation");
    } else {
      await page.locator(".ac2-option").first().click();
    }
    if (kind !== "multiple-choice" && kind !== "true-false" && kind !== "scenario" && kind !== "image" && kind !== "rapid-check") {
      await page.locator(".ac2-question .ac2-btn-primary").first().click();
    }
    await page.waitForTimeout(160);
  }
}

for (const width of [1265, 390]) {
  const page = await newPage(width, width < 500 ? 844 : 900);
  await page.goto(`${base}/academy`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());

  // ---- Learning shell: six tabs must still fit the fixed bar ----
  await page.goto(`${base}/learn`, { waitUntil: "networkidle" });
  await page.waitForSelector(".ll-tabbar");
  out[`nav-${width}`] = {
    tabs: await page.$$eval(".ll-tab", (nodes) => nodes.map((n) => n.textContent?.trim())),
    tabHeights: await page.$$eval(".ll-tab", (nodes) => nodes.map((n) => Math.round(n.getBoundingClientRect().height))),
    barWidth: await page.$eval(".ll-tabbar", (n) => Math.round(n.getBoundingClientRect().width)),
    overflow: await overflow(page),
  };

  // ---- Dashboard: shell, welcome, mascot, journey map, overview, quests ----
  await openAcademy(page);
  const journeyStates = await page.$$eval(".la-map > li", (nodes) =>
    nodes.reduce((acc, node) => {
      const state = node.getAttribute("data-state") ?? "unknown";
      acc[state] = (acc[state] ?? 0) + 1;
      return acc;
    }, {}),
  );
  out[`dashboard-${width}`] = {
    mode: await page.getAttribute("html", "data-mode"),
    h1: (await page.textContent(".la-welcome h1"))?.trim(),
    welcome: (await page.textContent(".la-welcome-copy"))?.trim()?.slice(0, 160),
    level: (await page.textContent('.la-hud-pill[data-kind="level"] strong'))?.trim(),
    xp: (await page.textContent('.la-hud-pill[data-kind="xp"] strong'))?.trim(),
    streak: (await page.textContent('.la-hud-pill[data-kind="streak"] strong'))?.trim(),
    stats: await page.$$eval(".la-stat-grid .ac2-stat", (nodes) => nodes.map((n) => n.textContent?.trim())),
    missions: await page.locator(".la-quest-list li").count(),
    ready: (await page.textContent(".la-welcome-sub"))?.trim(),
    quote: (await page.textContent(".la-welcome-quote p"))?.trim(),
    progressRing: await page.getAttribute(".la-progress-panel .la-ring", "role"),
    progressRingValue: await page.getAttribute(".la-progress-panel .la-ring", "aria-valuenow"),
    progressItems: await page.locator(".la-progress-list li").count(),
    laurel: await page.locator(".la-laurel").count(),
    continueArt: await page.locator(".la-continue-art .la-art").count(),
    questChibi: await page.locator(".la-quest-chibi .la-lifey").count(),
    resetTimer: (await page.textContent(".la-reset-timer"))?.trim(),
    startQuest: (await page.textContent(".la-quest-foot .la-btn-primary"))?.trim(),
    gameCards: await page.locator(".la-game-card").count(),
    gameArt: await page.locator(".la-game-art .la-art").count(),
    sidebarQuote: (await page.textContent(".la-sidebar-quote p"))?.trim(),
    ribbon: (await page.textContent(".la-ribbon strong"))?.trim(),
    recommended: (await page.textContent(".la-welcome .la-btn-primary"))?.trim(),
    journeyNodes: await page.locator(".la-map > li").count(),
    journeyStates,
    journeyStages: await page.locator(".la-stages li").count(),
    journeyTitle: (await page.textContent(".la-journey h2"))?.trim(),
    mascot: await page.locator(".la-lifey").count(),
    mascotMood: await page.getAttribute(".la-welcome-lifey", "data-mood"),
    showcaseBadges: await page.locator(".la-badge-showcase li").count(),
    examCard: await page.locator(".la-exam").count(),
    oldHeaderGone: (await page.locator(".ll-header").count()) === 0,
    sidebarLinks: await page.locator(".la-sidebar .la-nav-link:visible").count(),
    mobileNavVisible: await page.locator(".la-mobile-nav").isVisible(),
    worlds: await page.locator(".la-size-line").textContent(),
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy2-dashboard.png", fullPage: false });
  if (width === 390) await page.screenshot({ path: "release-evidence/academy2-dashboard-mobile.png", fullPage: false });

  // ---- Game Zone: practice-only games open, answer, give feedback and close without touching XP ----
  {
    const xpBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0);
    const blitzCard = page.locator(".la-game-card", { hasText: "Health Quiz Blitz" });
    await blitzCard.locator(".la-game-foot button").click();
    await page.waitForSelector(".la-game-panel");
    const panelTitle = (await page.textContent(".la-game-panel-head .la-eyebrow"))?.trim();
    const optionsBefore = await page.locator(".la-game-panel .la-game-option").count();
    await page.locator(".la-game-panel .la-game-option").first().click();
    await page.waitForTimeout(200);
    const feedback = (await page.textContent(".la-game-feedback strong").catch(() => null))?.trim();
    const note = (await page.textContent(".la-gamezone .la-game-note").catch(() => null))?.trim();
    await page.locator(".la-game-panel .la-icon-btn").click();
    await page.waitForTimeout(150);
    const closed = (await page.locator(".la-game-panel").count()) === 0;
    const xpAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0);
    out[`gamezone-${width}`] = {
      panelTitle,
      optionsBefore,
      feedback,
      note: note?.slice(0, 80),
      closed,
      xpBefore,
      xpAfter,
      overflow: await overflow(page),
    };
  }

  // ---- Mobile "More" sheet: opens, lists destinations, closes with Escape ----
  if (width === 390) {
    const moreButton = page.locator(".la-mobile-link[aria-expanded]");
    await moreButton.click();
    await page.waitForSelector(".la-sheet");
    out[`sheet-${width}`] = {
      sheetLinks: await page.locator(".la-sheet-link").count(),
      langButtons: await page.locator(".la-sheet-lang button").count(),
      scrollLocked: await page.evaluate(() => document.body.classList.contains("la-sheet-open")),
      sheetOverflow: await overflow(page),
    };
    await page.screenshot({ path: "release-evidence/academy2-sheet-mobile.png", fullPage: false });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    out[`sheet-${width}`].closed = (await page.locator(".la-sheet").count()) === 0;
    out[`sheet-${width}`].scrollUnlocked = await page.evaluate(() => !document.body.classList.contains("la-sheet-open"));
  }

  // ---- Journey map nodes are real buttons: locked goes to path, open opens the lesson ----
  {
    const lockedNode = page.locator('.la-map > li[data-state="locked"] .la-node').first();
    const lockedLabel = (await lockedNode.getAttribute("aria-label"))?.slice(0, 90);
    await lockedNode.click();
    await page.waitForSelector(".ac2-world");
    const lockedOpenedPath = (await page.locator(".ac2-world").count()) > 0;
    await openAcademy(page);
    const openNode = page.locator('.la-map > li[data-state="open"] .la-node').first();
    const openLabel = (await openNode.getAttribute("aria-label"))?.slice(0, 90);
    await openNode.click();
    await page.waitForSelector(".ac2-lesson");
    out[`journey-click-${width}`] = {
      lockedLabel,
      lockedOpenedPath,
      openLabel,
      openLessonTitle: (await page.textContent(".ac2-lesson h1"))?.trim(),
    };
  }

  // ---- Learning path ----
  await openAcademy(page, "?view=path");
  await page.waitForSelector(".ac2-world");
  out[`path-${width}`] = {
    worlds: await page.locator(".ac2-world").count(),
    stages: await page.locator(".ac2-stage").count(),
    units: await page.locator(".ac2-unit").count(),
    inPreparation: await page.locator('.ac2-unit[data-state="in-preparation"]').count(),
    plannedTopics: await page.locator(".ac2-planned li").count(),
    lessons: await page.locator(".ac2-lessons li").count(),
    unlocked: await page.locator(".ac2-unit:not([data-state='in-preparation']):not([data-locked])").count(),
    lockedHint: (await page.textContent(".ac2-unlock-hint").catch(() => null))?.trim()?.slice(0, 80),
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy2-path.png", fullPage: false });

  // ---- Lesson: fourteen parts, terminology, sources ----
  await openAcademy(page, "?lesson=cells-tissues");
  await page.waitForSelector(".ac2-lesson");
  const partTitles = await page.$$eval(".ac2-part h2", (nodes) => nodes.map((n) => n.textContent?.trim()));
  const termButtons = await page.locator(".ac2-term").count();
  if (termButtons > 0) {
    await page.locator(".ac2-term").first().click();
    await page.waitForTimeout(150);
  }
  out[`lesson-${width}`] = {
    art: await page.locator(".la-lesson-art .la-art").count(),
    title: (await page.textContent(".ac2-lesson h1"))?.trim(),
    review: (await page.textContent(".ac2-lesson-head .ac2-chip"))?.trim(),
    reviewNote: (await page.textContent(".ac2-review-note"))?.trim()?.slice(0, 120),
    parts: partTitles.length,
    partTitles,
    toc: await page.locator(".ac2-toc a").count(),
    tabTerms: termButtons,
    termPanel: (await page.textContent(".ac2-term-panel").catch(() => null))?.trim()?.slice(0, 100),
    guide: (await page.textContent(".la-lesson-guide .la-bubble"))?.trim()?.slice(0, 100),
    guideMood: await page.getAttribute(".la-lesson-guide .la-lifey", "data-mood"),
    bodyLink: (await page.textContent(".la-body-link").catch(() => null))?.trim()?.slice(0, 80),
    prevNext: await page.$$eval(".la-lesson-foot .la-btn", (nodes) =>
      nodes.map((n) => ({ text: n.textContent?.trim(), disabled: n.disabled })),
    ),
    emergency: await page.locator('.ac2-emergency-inline a[href="tel:112"]').count(),
    sources: await page.locator(".ac2-sources a").count(),
    sourceHrefs: await page.$$eval(".ac2-sources a", (nodes) => nodes.map((n) => n.getAttribute("href"))),
    reviewBox: (await page.textContent(".ac2-review-box"))?.trim()?.slice(0, 160),
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy2-lesson.png", fullPage: false });

  // ---- Assessment, scoring, XP, streak, persistence ----
  await runLessonCheck(page);
  const scoreText = (await page.textContent(".ac2-big-number"))?.trim();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}"));
  out[`assessment-${width}`] = {
    score: scoreText,
    chips: await page.$$eval(".ac2-result-chips .ac2-chip", (nodes) => nodes.map((n) => n.textContent?.trim())),
    resultMascot: await page.getAttribute(".la-result-guide .la-lifey", "data-mood").catch(() => null),
    storedXp: stored.xp,
    storedStreak: stored.streak?.current,
    goalMet: stored.streak?.history?.[Object.keys(stored.streak.history ?? {})[0]]?.goalMet,
    completion: stored.completions?.["cells-tissues"] ?? null,
    xpEvents: Object.keys(stored.xpEvents ?? {}).length,
    attempts: stored.attempts?.length,
    revision: Object.keys(stored.revision ?? {}).length,
    achievements: Object.keys(stored.achievements ?? {}),
  };

  // ---- Bookmark + reload persistence ----
  await openAcademy(page, "?lesson=cells-tissues");
  await page.waitForSelector(".ac2-lesson-head");
  const bookmark = page.locator(".ac2-lesson-head .ac2-btn");
  await bookmark.click();
  const pressed = await bookmark.getAttribute("aria-pressed");
  await page.reload({ waitUntil: "networkidle" });
  out[`bookmark-${width}`] = {
    pressed,
    afterReload: await page.locator(".ac2-lesson-head .ac2-btn").getAttribute("aria-pressed"),
    persisted: await page.evaluate(() =>
      Boolean(JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").bookmarks?.["cells-tissues"]),
    ),
  };

  // ---- Hindi switch (desktop toggle or phone "More" sheet) ----
  await setLanguage(page, width, "hi");
  const hindiLesson = {
    lang: await page.getAttribute("html", "lang"),
    dir: await page.getAttribute("html", "dir"),
    stored: await page.evaluate(() => localStorage.getItem("lifeline:locale")),
    title: (await page.textContent(".ac2-lesson h1"))?.trim(),
    parts: await page.$$eval(".ac2-part h2", (nodes) => nodes.slice(0, 3).map((n) => n.textContent?.trim())),
    overflow: await overflow(page),
  };
  if (width === 390) await page.screenshot({ path: "release-evidence/academy2-lesson-hindi-mobile.png", fullPage: false });
  await openAcademy(page, "?view=path");
  await page.waitForSelector(".ac2-world");
  const hindiPath = {
    world: (await page.textContent(".ac2-world h3"))?.trim(),
    unit: (await page.textContent(".ac2-unit h4"))?.trim(),
    lesson: (await page.textContent(".ac2-lessons li"))?.trim()?.slice(0, 60),
  };
  await openAcademy(page, "?view=anatomy");
  const hindiAnatomy = {
    title: (await page.textContent(".ac2-anatomy-detail h2"))?.trim(),
    section: (await page.textContent(".ac2-anatomy-detail h3"))?.trim(),
    organs: (await page.textContent(".ac2-organ-list button"))?.trim(),
  };
  await openAcademy(page, "?view=glossary");
  const hindiGlossary = {
    term: (await page.textContent(".ac2-glossary-list h2"))?.trim(),
    meaning: (await page.textContent(".ac2-glossary-list p"))?.trim()?.slice(0, 60),
  };
  out[`hindi-${width}`] = { ...hindiLesson, path: hindiPath, anatomy: hindiAnatomy, glossary: hindiGlossary };
  await setLanguage(page, width, "en");

  // ---- Search: real results, emergency escalation first ----
  await openAcademy(page, "?view=search&q=asthma");
  const searchResults = await page.locator(".ac-result").count();
  const benignEmergency = await page.locator(".ac-emergency--search").count();
  await openAcademy(page, "?view=search&q=chest%20pain");
  out[`search-${width}`] = {
    results: searchResults,
    benignEmergency,
    emergency: await page.locator(".ac-emergency--search").count(),
    emergencyHref: await page.getAttribute(".ac-emergency-link", "href").catch(() => null),
    urgentResults: await page.locator(".ac-result").count(),
    overflow: await overflow(page),
    errors: page.errors,
  };

  // ---- Academy tutor: separate from emergency assistant, sourced from lessons, no XP change ----
  {
    await openAcademy(page, "?view=tutor");
    await page.waitForSelector(".ac2-tutor");
    const xpBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0);
    const navTag = await page.$eval(".la-nav-ai", (el) => el.tagName);
    const assistantLinks = await page.locator('.ac2-tutor a[href^="/assistant"]').count();
    await page.fill("#academy-tutor-question", "what is the heart");
    await page.click(".ac2-tutor-form button[type='submit']");
    await page.waitForSelector(".ac2-tutor-answer");
    const lessonTitle = (await page.textContent(".ac2-tutor-lesson strong").catch(() => null))?.trim();
    const answerText = (await page.textContent(".ac2-tutor-answer"))?.trim()?.slice(0, 120);
    const followUps = await page.locator(".ac2-tutor-followups .ac2-tutor-chip").count();
    await page.locator(".ac2-tutor-lesson").first().click();
    await page.waitForSelector(".ac2-lesson");
    const openedLesson = (await page.textContent(".ac2-lesson h1"))?.trim();

    await openAcademy(page, "?view=tutor");
    await page.fill("#academy-tutor-question", "I have chest pain right now");
    await page.click(".ac2-tutor-form button[type='submit']");
    await page.waitForSelector(".ac2-tutor-answer--emergency");
    const emergencyHref = await page.getAttribute(".ac2-tutor-answer--emergency a[href='/emergency']", "href");
    const emergencyTel = await page.getAttribute(".ac2-tutor-answer--emergency a[href^='tel:']", "href");
    const emergencyLessons = await page.locator(".ac2-tutor-answer--emergency .ac2-tutor-lesson").count();

    await openAcademy(page, "?view=tutor");
    await page.fill("#academy-tutor-question", "what is a heart attack");
    await page.click(".ac2-tutor-form button[type='submit']");
    await page.waitForSelector(".ac2-tutor-answer");
    const educationalNotice = await page.getAttribute(".ac2-tutor-answer .ac2-tutor-emergency", "role");
    const educationalLessons = await page.locator(".ac2-tutor-answer .ac2-tutor-lesson").count();
    const xpAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0);

    out[`tutor-${width}`] = {
      title: (await page.textContent(".ac2-tutor h1"))?.trim(),
      navTag,
      assistantLinks,
      lessonTitle,
      answerText,
      followUps,
      openedLesson,
      emergencyHref,
      emergencyTel,
      emergencyLessons,
      educationalNotice,
      educationalLessons,
      xpBefore,
      xpAfter,
      overflow: await overflow(page),
      errors: page.errors,
    };
    if (width === 390) await page.screenshot({ path: "release-evidence/academy2-tutor-mobile.png", fullPage: false });
  }

  // ---- Glossary ----
  await openAcademy(page, "?view=glossary");
  const glossaryCount = await page.locator(".ac2-glossary-list > li").count();
  await page.fill(".ac2-search input", "heart");
  await page.waitForTimeout(250);
  out[`glossary-${width}`] = {
    terms: glossaryCount,
    filtered: await page.locator(".ac2-glossary-list > li").count(),
    first: (await page.textContent(".ac2-glossary-list h2").catch(() => null))?.trim(),
    overflow: await overflow(page),
    errors: page.errors,
  };

  // ---- Anatomy explorer ----
  await openAcademy(page, "?view=anatomy");
  const markerCount = await page.locator(".ac2-marker").count();
  const organButtons = page.locator(".ac2-organ-list button");
  const organCount = await organButtons.count();
  const chosenName = (await organButtons.nth(1).textContent())?.trim();
  await organButtons.nth(1).click();
  await page.waitForTimeout(150);
  const detailAfterPick = (await page.textContent(".ac2-anatomy-detail h2"))?.trim();
  await page.locator(".ac2-view-toggle button").nth(1).click();
  await page.waitForTimeout(150);
  const backViewOrgans = await page.locator(".ac2-organ-list button").count();
  const backViewMarkers = await page.locator(".ac2-marker").count();
  out[`anatomy-${width}`] = {
    markers: markerCount,
    organButtons: organCount,
    chosenName,
    detailAfterPick,
    backViewOrgans,
    backViewMarkers,
    systems: await page.locator(".ac2-filters button").count(),
    detail: (await page.textContent(".ac2-anatomy-detail h2"))?.trim(),
    sections: await page.locator(".ac2-anatomy-detail h3").count(),
    overflow: await overflow(page),
    errors: page.errors,
  };

  // ---- Achievements and streak calendar ----
  await openAcademy(page, "?view=achievements");
  out[`achievements-${width}`] = {
    badges: await page.locator(".ac2-badge-grid > li").count(),
    unlocked: await page.locator('.ac2-badge-grid > li[data-unlocked="true"]').count(),
    milestones: await page.locator(".ac2-milestones li").count(),
    calendar: await page.locator(".ac2-calendar li").count(),
    streak: (await page.textContent(".ac2-streak-head .ac2-big-number"))?.trim(),
    overflow: await overflow(page),
    errors: page.errors,
  };

  // ---- Revision with a real due item, seeded for the UI only ----
  await page.evaluate(() => {
    const key = "lifeline:academy2:v1";
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    data.revision = data.revision || {};
    data.revision["cells-tissues:q1"] = {      questionId: "q1",
      lessonId: "cells-tissues",
      dueAt: new Date(Date.now() - 60_000).toISOString(),
      intervalDays: 0,
      ease: 2.3,
      lapses: 1,
      lastReviewedAt: null,
    };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await openAcademy(page, "?view=revision");
  out[`revision-${width}`] = {
    due: await page.locator(".ac2-question").count(),
    source: (await page.textContent(".ac2-revision-source").catch(() => null))?.trim()?.slice(0, 100),
    overflow: await overflow(page),
    errors: page.errors,
  };

  // ---- Reminders (permission granted for this context; delivery is real) ----
  await page.context().grantPermissions(["notifications"]);
  await openAcademy(page, "?view=reminders");
  const remindedPermission = (await page.textContent(".ac2-reminder-permission .ac2-chip"))?.trim();
  await page.locator("button:has-text('Send one reminder now')").click();
  await page.waitForTimeout(500);
  out[`reminders-${width}`] = {
    permission: remindedPermission,
    browserPermission: await page.evaluate(() => (typeof Notification === "undefined" ? "undefined" : Notification.permission)),
    testResult: (await page.textContent(".ac2-banner").catch(() => null))?.trim(),
    kinds: await page.locator(".ac2-checks input").count(),
    time: await page.inputValue(".ac2-field input[type='time']"),
    note: (await page.textContent(".ac2-reminders .ac2-hint:last-of-type"))?.trim()?.slice(0, 160),
    overflow: await overflow(page),
    errors: page.errors,
  };

  // ---- Exam gate ----
  await openAcademy(page, "?view=exam");
  out[`exam-${width}`] = {
    requirement: (await page.textContent(".ac2-exam .ac2-hint"))?.trim()?.slice(0, 80),
    startDisabled: await page.locator(".ac2-exam .ac2-btn:disabled").count(),
    passMark: (await page.textContent(".ac2-exam"))?.includes("80%"),
    overflow: await overflow(page),
    errors: page.errors,
  };

  // ---- Certificate from a passed exam record (exam grading is unit tested) ----
  await page.evaluate(() => {
    const key = "lifeline:academy2:v1";
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    data.finalExam = {
      passedAt: new Date().toISOString(),
      score: 18,
      total: 20,
      percent: 90,
    };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await openAcademy(page, "?view=certificate");
  out[`certificate-${width}`] = {
    mark: (await page.textContent(".ac2-cert-mark"))?.trim(),
    title: (await page.textContent(".ac2-certificate h2"))?.trim(),
    name: (await page.textContent(".ac2-cert-name"))?.trim(),
    onlyNote: (await page.textContent(".ac2-cert-foot"))?.trim()?.slice(0, 160),
    download: await page.locator(".ac2-certificate-page .ac2-btn").count(),
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy2-certificate.png", fullPage: false });

  // ---- Final examination end to end (gate unlocked by completing every lesson) ----
  await page.evaluate((ids) => {
    const key = "lifeline:academy2:v1";
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    data.finalExam = null;
    data.completions = data.completions || {};
    const at = new Date().toISOString();
    for (const id of ids) {
      data.completions[id] = data.completions[id] || {
        lessonId: id,
        completedAt: at,
        bestCorrect: 4,
        totalQuestions: 4,
        mastery: 100,
        attempts: 1,
        lastAttemptAt: at,
      };
    }
    localStorage.setItem(key, JSON.stringify(data));
  }, ALL_LESSON_IDS);
  await openAcademy(page, "?view=exam");
  const examUnlocked = (await page.locator(".ac2-exam .ac2-hint").first().textContent())?.trim()?.slice(0, 80);
  const startButton = page.locator(".ac2-exam .ac2-btn-primary");
  const startEnabled = (await startButton.count()) > 0 && !(await startButton.first().isDisabled());
  if (startEnabled) {
    await startButton.first().click();
    await page.waitForSelector(".ac2-question");
    let steps = 0;
    let seen = 0;
    while (steps < 60 && !(await page.locator(".ac2-exam .ac2-big-number").count())) {
      steps += 1;
      if (await page.locator(".ac2-feedback").count()) {
        await page.locator(".ac2-feedback .ac2-btn").click();
        await page.waitForTimeout(70);
        continue;
      }
      const question = page.locator(".ac2-question");
      if (!(await question.count())) break;
      seen += 1;
      const kind = await question.getAttribute("data-kind");
      if (kind === "match") {
        const selects = page.locator(".ac2-match select");
        const count = await selects.count();
        for (let i = 0; i < count; i += 1) await selects.nth(i).selectOption(String(i));
        await page.locator(".ac2-question .ac2-btn-primary").first().click();
      } else if (kind === "fill-in-term") {
        await page.locator(".ac2-fill input").fill("test");
        await page.locator(".ac2-question .ac2-btn-primary").first().click();
      } else if (kind === "sequence") {
        await page.locator(".ac2-question .ac2-btn-primary").first().click();
      } else if (kind === "multiple-answer") {
        await page.locator(".ac2-option").first().click();
        await page.locator(".ac2-question .ac2-btn-primary").first().click();
      } else {
        await page.locator(".ac2-option").first().click();
      }
      await page.waitForTimeout(70);
    }
    const examStored = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").finalExam ?? null);
    out[`exam-run-${width}`] = {
      unlocked: startEnabled,
      questionsSeen: seen,
      result: (await page.textContent(".ac2-exam .ac2-big-number").catch(() => null))?.trim(),
      chips: await page.$$eval(".ac2-exam .ac2-result-chips .ac2-chip", (nodes) => nodes.map((n) => n.textContent?.trim())),
      stored: examStored,
      certificateButton: await page.locator(".ac2-exam .ac2-btn-primary").count(),
      overflow: await overflow(page),
      errors: page.errors,
    };
  } else {
    out[`exam-run-${width}`] = { startEnabled, hint: examUnlocked };
  }

  await page.contextRef.close();
}

// ---- Emergency mode is unchanged and still reachable ----
{
  const page = await newPage(1265, 900);
  await page.goto(`${base}/emergency`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  out.emergency = {
    mode: await page.getAttribute("html", "data-mode"),
    title: (await page.textContent("h1").catch(() => null))?.trim(),
    sosControl: await page.locator(".ll-sos-button").count(),
    sosLabel: await page.getAttribute(".ll-sos-button", "aria-label"),
    academyLinks: await page.locator('a[href^="/academy"]').count(),
    academyShell: await page.locator(".la-world, .la-shell, .la-lifey").count(),
    emergencyChrome: await page.locator(".ll-em").count(),
    overflow: await overflow(page),
    errors: page.errors,
  };
  await page.contextRef.close();
}

// ---- Assistant offers an academy lesson, emergency still first ----
{
  const page = await newPage(1265, 900);
  await page.goto(`${base}/assistant`, { waitUntil: "networkidle" });
  await page.waitForSelector(".av-orb-wrap");
  await page.click('button[aria-label="Type instead"]');
  await page.fill("#av-draft", "what is asthma");
  await page.click(".av-send");
  await page.waitForSelector(".av-last-text", { timeout: 25000 });
  await page.waitForTimeout(600);
  out.assistantEducation = {
    answer: (await page.textContent(".av-last-text"))?.trim()?.slice(0, 120),
    academyLinks: await page.$$eval(".av-saath a[href^='/academy']", (nodes) =>
      nodes.map((n) => ({ text: n.textContent?.trim(), href: n.getAttribute("href") })),
    ),
    emergencyLink: await page.getAttribute('a.av-danger-link[data-primary="true"]', "href"),
    overflow: await overflow(page),
    errors: page.errors,
  };
  await page.contextRef.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
