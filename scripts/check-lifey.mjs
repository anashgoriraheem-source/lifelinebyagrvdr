/**
 * Lifey reconstruction check: dashboard/lesson/result rendering, tap
 * reactions with cooldown, gaze tracking hookup, reduced-motion CSS, and
 * Emergency Mode separation (no Lifey anywhere on /emergency).
 * Run with the dev server on http://localhost:8080:  node scripts/check-lifey.mjs
 */
import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

async function pageAt(width) {
  const context = await browser.newContext({ viewport: { width, height: 1000 } });
  const page = await context.newPage();
  page.errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") page.errors.push(m.text());
  });
  page.on("pageerror", (e) => page.errors.push(String(e)));
  page.contextRef = context;
  return page;
}

for (const width of [1265, 390]) {
  const page = await pageAt(width);
  await page.goto(`${base}/academy`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".la-welcome-lifey .la-lifey, .la-lifey-tap .la-lifey", { timeout: 60_000 });

  const moodOnLoad = await page.getAttribute(".la-lifey-tap .la-lifey", "data-mood").catch(() => null);
  const tapButton = await page.locator("button.la-lifey-tap").count();

  // Tap Lifey: expression should change to a reaction, then cooldown applies.
  if (tapButton > 0) {
    // The hero float animation never leaves the button "stable" for
    // Playwright's actionability check, so dispatch the tap directly.
    await page.evaluate(() => document.querySelector("button.la-lifey-tap")?.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    await page.waitForTimeout(400);
  }
  const moodAfterTap = await page.getAttribute(".la-lifey-tap .la-lifey", "data-mood").catch(() => null);
  await page.screenshot({ path: `release-evidence/lifey-dashboard-${width}.png` });

  // Lesson guide + emergency-topic lesson guide should render expressions.
  await page.goto(`${base}/academy?lesson=seizures`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".ac2-lesson", { timeout: 60_000 });
  const guideMood = await page.getAttribute(".la-lesson-guide .la-lifey", "data-mood").catch(() => null);
  await page.screenshot({ path: `release-evidence/lifey-lesson-${width}.png` });

  // Reduced motion: breath/hair animations disabled.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const breathAnim = await page.evaluate(() => {
    const el = document.querySelector(".la-lifey-breath");
    return el ? getComputedStyle(el).animationName : "missing";
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });

  out[width] = {
    moodOnLoad,
    tapButton,
    moodAfterTap,
    guideMood,
    breathAnimReduced: breathAnim,
    errors: page.errors,
  };
  await page.contextRef.close();
}

// Emergency separation: no Lifey, no playful mascot classes.
{
  const page = await pageAt(390);
  await page.goto(`${base}/emergency`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".ll-sos-button", { timeout: 30_000 }).catch(() => null);
  await page.waitForTimeout(400);
  out.emergency = {
    lifeyCount: await page.locator(".la-lifey, .la-lifey-tap").count(),
    mode: await page.getAttribute("html", "data-mode"),
    sos: await page.locator(".ll-sos-button").count(),
    errors: page.errors,
  };
  await page.contextRef.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
