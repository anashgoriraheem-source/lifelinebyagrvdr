/**
 * Responsive acceptance check for the Academy reference spec (section 11):
 * screenshots and overflow at 1672x941, 1440x900, 768x1024, 390x844 and
 * 360x640 for /academy, plus SOS-first visibility on /emergency at 360x640.
 * Run with the dev server on http://localhost:8080:
 *   node scripts/check-academy-responsive.mjs
 */
import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

const VIEWPORTS = [
  [1672, 941],
  [1440, 900],
  [768, 1024],
  [390, 844],
  [360, 640],
];

for (const [width, height] of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(`${base}/academy`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector(".la-world", { timeout: 60_000 });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  const gems = await page.locator('.la-hud-pill[data-kind="gems"]').count();
  const modes = await page.locator(".la-mode-tile").count();
  const sideLinks = await page.locator(".la-side-link").count();
  await page.screenshot({ path: `release-evidence/responsive-academy-${width}.png` });

  // Lesson view at this width.
  await page.goto(`${base}/academy?lesson=heart-circulation`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".ac2-lesson", { timeout: 60_000 });
  const lessonOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  const parts = await page.locator(".ac2-part h2").count();
  await page.screenshot({ path: `release-evidence/responsive-lesson-${width}.png` });

  out[`${width}x${height}`] = { overflow, gemsPill: gems, modes, sideLinks, lessonOverflow, parts, errors };
  await context.close();
}

// Academy Emergency view (spec section 5, section 9 overrides).
{
  const context = await browser.newContext({ viewport: { width: 1265, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${base}/academy?view=emergency`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".lae-sos", { timeout: 60_000 });
  const sosHref = await page.getAttribute(".lae-sos", "href");
  const rows = await page.locator(".lae-row").count();
  await page.locator(".lae-row").first().click();
  await page.waitForTimeout(300);
  const bodyText = (await page.textContent(".lae")) ?? "";
  out.academyEmergency = {
    sosHref,
    rows,
    call112FirstAfterOpen: await page.locator(".lae-call").count(),
    noHelpOnTheWay: !/help is on the way/i.test(bodyText),
    footerStayCalm: /Stay calm\. Call 112 now\./i.test(bodyText),
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    errors,
  };
  await page.screenshot({ path: "release-evidence/academy-emergency-view.png" });
  await context.close();
}

// Emergency: SOS reachable without scrolling at 360x640; no academy shell.
{
  const context = await browser.newContext({ viewport: { width: 360, height: 640 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${base}/emergency`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  const sos = page.locator(".ll-sos-button").first();
  const box = await sos.boundingBox();
  out.emergency360 = {
    mode: await page.getAttribute("html", "data-mode"),
    sosVisibleInViewport: box ? box.y < 640 && box.y + box.height > 0 : false,
    sosBox: box,
    academyShell: await page.locator(".la-world, .la-shell, .la-lifey").count(),
    tel112: await page.locator('a[href="tel:112"]').count(),
    errors,
  };
  await page.screenshot({ path: "release-evidence/responsive-emergency-360.png" });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
