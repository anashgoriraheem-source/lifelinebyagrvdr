/**
 * Responsive acceptance check for the Academy reference spec (section 11):
 * the reference panels at 1672x941, 1440x900, 768x1024, 390x844 and 360x640
 * for /academy, the lesson chrome, the Academy Emergency view (SOS first and
 * reachable without scrolling at 360x640) and the untouched /emergency hub.
 *
 * Run with the dev server on http://localhost:8080 (or set ACADEMY_BASE_URL):
 *   node scripts/check-academy-responsive.mjs
 */
import { chromium } from "playwright-core";

const chrome = process.env.CHROME_PATH;
const base = process.env.ACADEMY_BASE_URL || "http://localhost:8080";
const browser = await chromium.launch({
  ...(chrome ? { executablePath: chrome } : {}),
  headless: true,
  args: ["--no-sandbox"],
});
const out = {};

const VIEWPORTS = [
  [1672, 941],
  [1440, 900],
  [768, 1024],
  [390, 844],
  [360, 640],
];

const REFERENCE_PANELS = [
  ".lah-bubble",
  ".lah-progress-panel",
  ".lah-level-card",
  ".lah-journey",
  ".lah-quest",
  ".lah-badges",
  ".lah-modes",
  ".lah-rewards",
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
  await page.waitForSelector(".lah", { timeout: 60_000 });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  const panels = {};
  for (const selector of REFERENCE_PANELS) panels[selector] = await page.locator(selector).count();
  const ring = await page.getAttribute(".lah-progress-panel .la-ring", "aria-valuenow");
  const nodes = await page.locator(".lah-journey-track > li").count();
  const hexes = await page.locator(".lah-hexes li").count();
  const modes = await page.locator(".lah-mode-tile").count();
  const gems = await page.locator(".la-chip-gems").count();
  const sideLinks = await page.locator(".la-side-link").count();
  const sidebarVisible = await page.locator(".la-sidebar").isVisible();
  await page.screenshot({ path: `release-evidence/responsive-academy-${width}.png` });

  // Lesson view at this width.
  await page.goto(`${base}/academy?lesson=heart-circulation`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".ac2-lesson", { timeout: 60_000 });
  const lessonOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  const parts = await page.locator(".ac2-part h2").count();
  const tabs = await page.locator(".lal-tab").count();
  const stage = await page.locator(".lal-stage").count();
  await page.screenshot({ path: `release-evidence/responsive-lesson-${width}.png` });

  // Academy Emergency view at this width.
  await page.goto(`${base}/academy?view=emergency`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".lae", { timeout: 60_000 });
  const emergencyOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  const sos = await page.locator(".lae-sos").first();
  const sosBox = await sos.boundingBox();
  const emergency = {
    overflow: emergencyOverflow,
    sosHref: await sos.getAttribute("href"),
    sosTop: sosBox ? Math.round(sosBox.y) : null,
    rows: await page.locator(".lae-row").count(),
    strip: await page.locator(".lae-strip-item").count(),
    alertClaims: await page.locator("text=/help is on the way|has been alerted/i").count(),
  };
  await page.screenshot({ path: `release-evidence/responsive-emergency-${width}.png` });

  out[`${width}x${height}`] = {
    overflow,
    panels,
    ring,
    nodes,
    hexes,
    modes,
    gemsPill: gems,
    sideLinks,
    sidebarVisible,
    lessonOverflow,
    parts,
    tabs,
    stage,
    emergency,
    errors,
  };
  await context.close();
}

// The real /emergency hub is unchanged: plain emergency mode, SOS present.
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
  await context.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
