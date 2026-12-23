/**
 * Playwright check for Academy 3.0 views (/academy?view=library|lab|cases).
 *
 * Verifies the 34-domain library renders with published lessons and honest
 * in-preparation domains, emergency search escalates, the body lab demos
 * respond to sliders/buttons, a case study plays to its debrief with no XP
 * change, and Emergency Mode stays untouched. Run with the dev server on
 * http://localhost:8080:  node scripts/check-academy3.mjs
 */
import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

async function newPage(width) {
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
  const page = await context.newPage();
  page.errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") page.errors.push(m.text());
  });
  page.on("pageerror", (e) => page.errors.push(String(e)));
  page.contextRef = context;
  return page;
}

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const width of [1265, 390]) {
  const page = await newPage(width);

  // ---- Library: 34 domains, published + in-preparation, search + escalation ----
  await page.goto(`${base}/academy?view=library`, { waitUntil: "networkidle" });
  await page.waitForSelector(".la3-domain-card");
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(".la3-domain-card");
  const library = {
    domains: await page.locator(".la3-domain-card").count(),
    published: await page.locator('.la3-domain-card[data-state="published"]').count(),
    inPreparation: await page.locator('.la3-domain-card[data-state="in-preparation"]').count(),
    lessonLinks: await page.locator(".la3-lesson-link").count(),
    planned: await page.locator(".la3-domain-planned li").count(),
    sizeLine: (await page.textContent(".la-size-line"))?.trim(),
  };
  await page.fill("#la3-library-q", "kidney");
  await page.waitForTimeout(400);
  const kidneyHits = await page.locator(".la3-lesson-hit").count();
  await page.fill("#la3-library-q", "chest pain right now");
  await page.waitForTimeout(400);
  const emergencyNote = await page.locator(".la3-emergency-note").count();
  out[`library-${width}`] = {
    ...library,
    kidneyHits,
    emergencyNote,
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy3-library.png" });

  // ---- Body lab: tabs, slider response, nerve steps, no XP change ----
  const xpBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0);
  await page.goto(`${base}/academy?view=lab`, { waitUntil: "networkidle" });
  await page.waitForSelector(".la3-demo");
  const tabs = await page.locator(".la3-lab-tabs button").count();
  await page.locator("#la3-heart-rate").fill("120");
  await page.waitForTimeout(250);
  const heartResult = (await page.textContent(".la3-result"))?.trim();
  await page.locator(".la3-lab-tabs button", { hasText: "Nerve" }).first().click();
  await page.waitForTimeout(250);
  const beforeStep = (await page.textContent(".la3-result"))?.trim();
  await page.locator(".la3-demo .ac2-btn-primary").click();
  await page.waitForTimeout(250);
  const afterStep = (await page.textContent(".la3-result"))?.trim();
  const xpAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0);
  out[`lab-${width}`] = {
    tabs,
    heartResult,
    beforeStep,
    afterStep,
    xpBefore,
    xpAfter,
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 1265) await page.screenshot({ path: "release-evidence/academy3-lab.png" });

  // ---- Cases: play the breathlessness case to debrief, XP unchanged ----
  await page.goto(`${base}/academy?view=cases`, { waitUntil: "networkidle" });
  await page.waitForSelector(".la3-case-card");
  const caseCount = await page.locator(".la3-case-card").count();
  await page.locator(".la3-case-card").first().click();
  await page.waitForSelector(".la3-case-player");
  let steps = 0;
  while (steps < 12) {
    steps += 1;
    if (await page.locator(".la3-case-score").count()) break;
    const options = page.locator(".la3-case-option");
    const count = await options.count();
    let clickedSafe = false;
    for (let i = 0; i < count; i += 1) {
      await options.nth(i).click();
      await page.waitForTimeout(200);
      if (await page.locator(".la3-case-feedback.is-safe").count()) {
        clickedSafe = true;
        break;
      }
      if (await page.locator(".la3-case-score").count()) break;
    }
    if (await page.locator(".la3-case-score").count()) break;
    if (!clickedSafe) break;
    await page.locator(".la3-case-feedback .ac2-btn-primary").click();
    await page.waitForTimeout(250);
  }
  const score = (await page.textContent(".la3-case-score").catch(() => null))?.trim();
  const emergencyLinks = await page.locator('.la3-case-player a[href="tel:112"]').count();
  const xpEnd = await page.evaluate(() => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0);
  out[`cases-${width}`] = {
    caseCount,
    steps,
    score,
    emergencyLinks,
    xpBefore,
    xpEnd,
    overflow: await overflow(page),
    errors: page.errors,
  };
  if (width === 390) await page.screenshot({ path: "release-evidence/academy3-cases-mobile.png" });

  // ---- New lesson opens with domain chip ----
  await page.goto(`${base}/academy?lesson=homeostasis-and-feedback`, { waitUntil: "networkidle" });
  await page.waitForSelector(".ac2-lesson");
  out[`newlesson-${width}`] = {
    title: (await page.textContent(".ac2-lesson h1"))?.trim(),
    parts: await page.locator(".ac2-part h2").count(),
    domainChip: (await page.locator(".ac2-lesson-meta .ac2-chip").first().textContent().catch(() => null))?.trim(),
    overflow: await overflow(page),
    errors: page.errors,
  };

  await page.contextRef.close();
}

// ---- Emergency mode untouched ----
{
  const page = await newPage(1265);
  await page.goto(`${base}/emergency`, { waitUntil: "networkidle" });
  out.emergency = {
    mode: await page.getAttribute("html", "data-mode"),
    sosControl: await page.locator(".ll-sos-button").count(),
    academyShell: await page.locator(".la-world, .la-shell, .la-lifey, .la3-domain-card").count(),
    overflow: await overflow(page),
    errors: page.errors,
  };
  await page.contextRef.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
