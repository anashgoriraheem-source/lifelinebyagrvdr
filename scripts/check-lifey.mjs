/**
 * Lifey interaction check: tap reactions cycle moods with cooldown, speech
 * bubble lines cycle on tap, eye-tracking shifts gaze on hover, reduced
 * motion disables idle animation, and Emergency Mode contains no Lifey.
 * Run with the dev server on http://localhost:8080: node scripts/check-lifey.mjs
 */
import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

const context = await browser.newContext({ viewport: { width: 1265, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto(`${base}/academy`, { waitUntil: "domcontentloaded" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForSelector(".la-welcome-lifey.la-lifey", { timeout: 60_000 });
await page.waitForTimeout(600);

const welcome = page.locator(".la-welcome-lifey.la-lifey").first();
out.welcomeMood = await welcome.getAttribute("data-mood");
out.welcomeBox = await welcome.boundingBox();

// Hover via raw mouse (locator.hover waits for animation stability, which
// idle motion intentionally never satisfies).
const welcomeBox = await welcome.boundingBox();
await page.mouse.move(welcomeBox.x + welcomeBox.width * 0.85, welcomeBox.y + welcomeBox.height * 0.4);
await page.waitForTimeout(400);
out.hoverTransform = await welcome.evaluate((el) => el.style.transform || "none");
await page.screenshot({ path: "release-evidence/lifey-dashboard.png" });

// Tap triggers a reaction mood different from the base mood, cooldown blocks instant retrigger.
await welcome.evaluate((el) => el.dispatchEvent(new MouseEvent("click", { bubbles: true })));
await page.waitForTimeout(350);
const reactedMood = await welcome.getAttribute("data-mood");
await welcome.evaluate((el) => el.dispatchEvent(new MouseEvent("click", { bubbles: true })));
await page.waitForTimeout(350);
const secondMood = await welcome.getAttribute("data-mood");
out.reactedMood = reactedMood;
out.cooldownHolds = secondMood === reactedMood;
await page.screenshot({ path: "release-evidence/lifey-react.png" });

// Lesson guide bubble cycles text on tap.
await page.goto(`${base}/academy?lesson=cells-tissues`, { waitUntil: "domcontentloaded" });
await page.waitForSelector(".la-lesson-guide .la-lifey-say", { timeout: 60_000 });
const bubbleBefore = (await page.textContent(".la-lesson-guide .la-bubble p"))?.trim();
await page.locator(".la-lesson-guide .la-lifey").first().evaluate((el) => el.dispatchEvent(new MouseEvent("click", { bubbles: true })));
await page.waitForTimeout(500);
const bubbleAfter = (await page.textContent(".la-lesson-guide .la-bubble p"))?.trim();
const guideMood = await page.locator(".la-lesson-guide .la-lifey").first().getAttribute("data-mood");
out.bubbleChanged = bubbleBefore !== bubbleAfter;
out.guideMood = guideMood;
await page.screenshot({ path: "release-evidence/lifey-lesson.png" });

out.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
out.errors = errors;
await context.close();

// Reduced motion: idle animations computed as none.
const rmContext = await browser.newContext({ viewport: { width: 1265, height: 900 }, reducedMotion: "reduce" });
const rmPage = await rmContext.newPage();
await rmPage.goto(`${base}/academy`, { waitUntil: "domcontentloaded" });
await rmPage.waitForSelector(".la-lifey", { timeout: 60_000 });
out.reducedBreathing = await rmPage.evaluate(() => {
  const el = document.querySelector(".la-lifey-torso");
  return el ? getComputedStyle(el).animationName : "missing";
});
await rmContext.close();

// Emergency: no Lifey anywhere.
const emContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
const emPage = await emContext.newPage();
await emPage.goto(`${base}/emergency`, { waitUntil: "domcontentloaded" });
await emPage.waitForSelector('html[data-mode="emergency"]', { timeout: 60_000 });
out.emergencyLifeyCount = await emPage.locator(".la-lifey").count();
out.emergencyMode = await emPage.getAttribute("html", "data-mode");
await emContext.close();

await browser.close();
console.log(JSON.stringify(out, null, 2));
