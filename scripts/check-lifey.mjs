/**
 * Lifey mascot check: canonical reference asset renders, tap reactions
 * cycle expressions, reduced motion disables animation, and Emergency
 * Mode contains zero Lifey instances. Dev server on 8080 (or ACADEMY_BASE_URL).
 *   node scripts/check-lifey.mjs
 */
import { chromium } from "playwright-core";

const chrome = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = process.env.ACADEMY_BASE_URL || "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

for (const width of [1265, 390]) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(`${base}/academy`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".lifey-img", { timeout: 60_000 });

  const natural = await page.evaluate(() => {
    const img = document.querySelector(".lifey-img");
    return img ? { w: img.naturalWidth, h: img.naturalHeight, complete: img.complete } : null;
  });
  const tapCount = await page.locator(".la-lifey-tap").count();
  let afterTapMood = null;
  if (tapCount > 0) {
    await page.locator(".la-lifey-tap").first().click({ force: true });
    await page.waitForTimeout(350);
    afterTapMood = await page.locator(".la-lifey-tap").first().getAttribute("data-mood");
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  out[`academy-${width}`] = { natural, tapCount, afterTapMood, overflow, errors };
  if (width === 1265) await page.screenshot({ path: "release-evidence/lifey-dashboard-1265.png" });
  await context.close();
}

// Reduced motion: breathe animation disabled.
{
  const context = await browser.newContext({ viewport: { width: 1265, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${base}/academy`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".lifey-img", { timeout: 60_000 });
  const anim = await page.evaluate(() => {
    const img = document.querySelector(".lifey-img");
    return img ? getComputedStyle(img).animationName : null;
  });
  out.reducedMotion = { imgAnimation: anim };
  await context.close();
}

// Emergency separation: zero Lifey instances.
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${base}/emergency`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  out.emergency = {
    lifeyImgs: await page.locator(".lifey-img").count(),
    lifeyRoots: await page.locator(".la-lifey, .la-lifey-tap").count(),
    mode: await page.getAttribute("html", "data-mode"),
  };
  await context.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
