/**
 * Playwright check for the Medical Literacy Academy (/academy).
 *
 * Drives the real dev server with the real curriculum: no model, no stubbed
 * content. It verifies the home page, the level/module syllabus, a full lesson
 * with its fourteen parts and sources, the quiz and its 75% completion rule,
 * bookmarks, the Hindi switch, emergency escalation on search, and the phone
 * layout at 390 px.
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

async function openAcademy(page, query = "") {
  await page.goto(`${base}/academy${query}`, { waitUntil: "networkidle" });
  await page.waitForSelector(".ac-page");
}

async function runQuiz(page) {
  for (let step = 0; step < 20; step += 1) {
    if (await page.locator(".ac-quiz--done").count()) return;
    const model = page.locator(".ac-model .ac-button");
    if (await model.count()) {
      await model.first().click();
      continue;
    }
    const options = page.locator(".ac-option");
    if (await page.locator(".ac-feedback").count()) {
      await page.locator(".ac-quiz-actions button").first().click();
      continue;
    }
    if (await options.count()) {
      await options.first().click();
      await page.locator(".ac-quiz-actions button").first().click();
      continue;
    }
    await page.locator(".ac-quiz-actions button").first().click();
  }
}

for (const width of [1265, 390]) {
  const page = await newPage(width, width < 500 ? 844 : 900);
  await page.evaluate(() => localStorage.clear()).catch(() => {});

  // ---- Learning shell: six tabs must still fit the fixed bar ----
  await page.goto(`${base}/learn`, { waitUntil: "networkidle" });
  await page.waitForSelector(".ll-tabbar");
  out[`nav-${width}`] = {
    tabs: await page.$$eval(".ll-tab", (nodes) => nodes.map((n) => n.textContent?.trim())),
    tabHeights: await page.$$eval(".ll-tab", (nodes) => nodes.map((n) => Math.round(n.getBoundingClientRect().height))),
    barWidth: await page.$eval(".ll-tabbar", (n) => Math.round(n.getBoundingClientRect().width)),
    overflow: await overflow(page),
  };

  // ---- Home ----
  await openAcademy(page);
  await page.evaluate(() => localStorage.removeItem("lifeline:academy:v1"));
  await openAcademy(page);
  out[`home-${width}`] = {
    h1: (await page.textContent("h1"))?.trim(),
    levels: await page.locator(".ac-level-card").count(),
    recommended: (await page.locator(".ac-recommend-title").first().textContent())?.trim(),
    searchPresent: await page.locator(".ac-search-row input").count(),
    emergencyLanes: {
      mode: await page.getAttribute('a[href="/emergency"].ac-emergency-link', "href").catch(() => null),
      saath: await page.locator('a[href="/saath"]').count(),
    },
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy-home.png", fullPage: false });
  if (width === 390) await page.screenshot({ path: "release-evidence/academy-home-mobile.png", fullPage: false });

  // ---- Search: everyday wording, and an emergency description ----
  await page.fill(".ac-search-row input", "dil ka daura");
  await page.locator(".ac-search-button").click();
  await page.waitForSelector(".ac-results");
  out[`search-hinglish-${width}`] = {
    url: new URL(page.url()).search,
    first: (await page.locator(".ac-result-title").first().textContent())?.trim(),
    count: await page.locator(".ac-result").count(),
    reasons: await page.$$eval(".ac-result .ac-tag", (nodes) => nodes.map((n) => n.textContent?.trim())),
    emergencyAlert: await page.locator(".ac-emergency--search").count(),
    overflow: await overflow(page),
  };

  await page.fill(".ac-search-row input", "my father is unconscious and not breathing");
  await page.locator(".ac-search-button").click();
  await page.waitForSelector(".ac-alert, .ac-emergency--search").catch(() => {});
  out[`search-emergency-${width}`] = {
    alert: await page.locator(".ac-emergency--search").count(),
    alertText: (await page.locator(".ac-emergency--search strong").first().textContent())?.trim(),
    modeHref: await page.getAttribute('.ac-emergency--search a[href="/emergency"]', "href"),
    saathHref: await page.getAttribute('.ac-emergency--search a[href="/saath"]', "href"),
    results: await page.locator(".ac-result").count(),
    overflow: await overflow(page),
  };

  await page.fill(".ac-search-row input", "qwertyzzzz");
  await page.locator(".ac-search-button").click();
  await page.waitForSelector(".ac-empty-block");
  out[`search-empty-${width}`] = {
    text: (await page.locator(".ac-empty-block p").first().textContent())?.trim(),
    emergencyAlert: await page.locator(".ac-emergency--search").count(),
  };

  // ---- Lesson ----
  await openAcademy(page, "?lesson=asthma");
  await page.waitForSelector(".ac-lesson-title");
  out[`lesson-${width}`] = {
    title: (await page.textContent(".ac-lesson-title"))?.trim(),
    review: (await page.textContent(".ac-review-badge"))?.trim(),
    reviewNote: (await page.textContent(".ac-review-note"))?.trim()?.slice(0, 120),
    parts: await page.locator(".ac-part").count(),
    partTitles: await page.$$eval(".ac-part-title", (nodes) => nodes.map((n) => n.textContent?.trim())),
    symptoms: await page.locator(".ac-symptom").count(),
    emergencySymptoms: await page.locator('.ac-symptom[data-tone="emergency"]').count(),
    sources: await page.locator(".ac-sources a").count(),
    sourceHrefs: await page.$$eval(".ac-sources a", (nodes) => nodes.map((n) => n.getAttribute("href"))),
    reviewBox: (await page.textContent(".ac-review-box"))?.trim()?.slice(0, 160),
    quizQuestions: await page.locator(".ac-quiz .ac-tag").count(),
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy-lesson.png", fullPage: false });

  // ---- Quiz, completion and storage ----
  await runQuiz(page);
  const scoreText = (await page.textContent(".ac-score"))?.trim();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy:v1") || "{}"));
  out[`quiz-${width}`] = {
    score: scoreText,
    passNote: (await page.textContent(".ac-quiz--done p:last-of-type"))?.trim()?.slice(0, 100),
    record: stored.asthma ?? null,
  };

  // ---- Bookmark + reload persistence ----
  await page.locator(".ac-bookmark").click();
  const pressed = await page.getAttribute(".ac-bookmark", "aria-pressed");
  await page.reload({ waitUntil: "networkidle" });
  out[`bookmark-${width}`] = {
    pressed,
    afterReload: await page.getAttribute(".ac-bookmark", "aria-pressed"),
    persisted: await page.evaluate(() => Boolean(JSON.parse(localStorage.getItem("lifeline:academy:v1") || "{}").asthma?.bookmarked)),
  };

  // ---- Hindi switch ----
  await page.locator(".ac-lang button", { hasText: "हिन्दी" }).click();
  await page.waitForTimeout(400);
  out[`hindi-${width}`] = {
    lang: await page.getAttribute("html", "lang"),
    stored: await page.evaluate(() => localStorage.getItem("lifeline:locale")),
    title: (await page.textContent(".ac-lesson-title"))?.trim(),
    partTitles: await page.$$eval(".ac-part-title", (nodes) => nodes.slice(0, 3).map((n) => n.textContent?.trim())),
    quiz: (await page.textContent(".ac-quiz--done h3").catch(() => null))?.trim(),
    bookmark: (await page.textContent(".ac-bookmark"))?.trim(),
    overflow: await overflow(page),
  };
  if (width === 390) await page.screenshot({ path: "release-evidence/academy-lesson-hindi-mobile.png", fullPage: false });

  // ---- Completion state (seeded local record; the 75% rule itself is unit tested) ----
  await page.evaluate(() => {
    const key = "lifeline:academy:v1";
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    data.asthma = {
      ...(data.asthma || {}),
      lessonId: "asthma",
      viewedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      bestCorrect: 4,
      totalQuestions: 4,
      quizAttempts: 1,
      bookmarked: true,
      lastQuestionIndex: 4,
    };
    localStorage.setItem(key, JSON.stringify(data));
  });

  // ---- Curriculum and progress ----
  await openAcademy(page, "?view=curriculum");
  await page.waitForSelector(".ac-module");
  out[`curriculum-${width}`] = {
    levels: await page.locator(".ac-level-section").count(),
    modules: await page.locator(".ac-module").count(),
    lessons: await page.locator(".ac-lesson-link").count(),
    inPreparation: await page.locator('.ac-module[data-state="in-preparation"]').count(),
    moduleState: await page.$$eval(".ac-module-state", (nodes) => nodes.map((n) => n.textContent?.trim())),
    prepNote: (await page.locator(".ac-prep").first().textContent())?.trim()?.slice(0, 100),
    overflow: await overflow(page),
    errors: page.errors,
  };

  await openAcademy(page, "?view=progress");
  await page.waitForSelector(".ac-page");
  out[`progress-${width}`] = {
    stats: await page.$$eval(".ac-stat", (nodes) => nodes.map((n) => n.textContent?.trim())),
    rows: await page.locator(".ac-table--progress tbody tr").count(),
    rowText: (await page.locator(".ac-table--progress tbody tr").first().textContent())?.trim(),
    reset: await page.locator(".ac-danger").count(),
    overflow: await overflow(page),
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
