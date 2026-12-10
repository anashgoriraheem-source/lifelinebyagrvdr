/**
 * Playwright check for the Saath ↔ assistant contact integration.
 *
 * Drives the real dev server with the real directory: no model provider and no
 * fake numbers. It verifies the contact card fields, the tel: link built from
 * the published record, copy, the honest unverified label, the state-scoped
 * record, spoken digits, and phone layout at 390 px.
 *
 * Run with the dev server on http://localhost:8080:
 *   node scripts/check-saath-contacts.mjs
 */
import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

async function newPage(width, height = 900) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await context.addInitScript(() => {
    // A headless browser has no device voices. This stub is only so the screen
    // takes its real speak path; it records the exact utterance text.
    const voices = [
      { lang: "en-IN", name: "Test en-IN", default: true, localService: true, voiceURI: "t1" },
      { lang: "hi-IN", name: "Test hi-IN", default: false, localService: true, voiceURI: "t2" },
    ];
    class Utterance {
      constructor(text) {
        this.text = text;
        this.lang = "";
        this.rate = 1;
        this.pitch = 1;
        this.volume = 1;
        this.voice = null;
        this.onstart = null;
        this.onend = null;
        this.onerror = null;
        this.onboundary = null;
      }
    }
    window.__spoken = [];
    window.SpeechSynthesisUtterance = Utterance;
    const synth = {
      speaking: false,
      paused: false,
      pending: false,
      getVoices: () => voices,
      speak: (utterance) => {
        window.__spoken.push({ text: utterance.text, lang: utterance.lang });
        utterance.onstart?.();
        setTimeout(() => utterance.onend?.(), 5);
      },
      cancel: () => {},
      pause: () => {},
      resume: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  });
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

function overflow(page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

async function ask(page, question) {
  await page.goto(`${base}/assistant`, { waitUntil: "networkidle" });
  await page.waitForSelector(".av-orb-wrap");
  await page.click('button[aria-label="Type instead"]');
  await page.fill("#av-draft", question);
  await page.click(".av-send");
  await page.waitForFunction(
    () => document.querySelector(".av-last-text") || document.querySelector(".av-log"),
    { timeout: 25000 },
  );
  await page.waitForTimeout(500);
}

async function cards(page) {
  return page.$$eval(".av-contact", (nodes) =>
    nodes.map((node) => ({
      name: node.querySelector(".av-contact-name")?.textContent?.trim(),
      number: node.querySelector(".av-contact-number")?.textContent?.trim(),
      description: node.querySelector(".av-contact-desc")?.textContent?.trim()?.slice(0, 60),
      verified: node.dataset.verified,
      verifiedText: node.querySelector(".av-contact-verified")?.textContent?.trim(),
      scope: node.querySelector(".av-contact-scope")?.textContent?.trim(),
      callHref: node.querySelector(".av-contact-call")?.getAttribute("href"),
      callLabel: node.querySelector(".av-contact-call")?.textContent?.trim(),
      copyLabel: node.querySelector(".av-contact-copy")?.textContent?.trim(),
      saathHref: node.querySelector(".av-contact-saath")?.getAttribute("href"),
      sourceHref: node.querySelector(".av-contact-source")?.getAttribute("href"),
      sourceName: node.querySelector(".av-contact-source")?.textContent?.trim(),
      meta: [...node.querySelectorAll(".av-contact-meta dt")].map((dt) => dt.textContent?.trim()),
      note: node.querySelector(".av-contact-note")?.textContent?.trim(),
      callHeight: node.querySelector(".av-contact-call")?.getBoundingClientRect().height,
    })),
  );
}

const prompts = [
  { key: "ambulance", text: "I need an ambulance right now" },
  { key: "hindi-ambulance", text: "मुझे एम्बुलेंस चाहिए" },
  { key: "fire", text: "there is a fire in my building" },
  { key: "poison", text: "my friend swallowed poison" },
  { key: "women-haryana", text: "women helpline in Haryana" },
  { key: "railway", text: "theft on the train" },
  { key: "ambiguous", text: "give me a number" },
  { key: "hospital", text: "which hospital is near me" },
];

for (const width of [1265, 390]) {
  for (const prompt of prompts) {
    const page = await newPage(width, width < 500 ? 844 : 900);
    await ask(page, prompt.text);
    const found = await cards(page);
    out[`${prompt.key}-${width}`] = {
      question: prompt.text,
      count: found.length,
      numbers: found.map((c) => c.number),
      verified: found.map((c) => c.verified),
      scopes: found.map((c) => c.scope ?? null),
      first: found[0] ?? null,
      answer: (await page.textContent(".av-last-text"))?.slice(0, 180),
      spoken: await page.evaluate(() => (window.__spoken ?? []).slice(0, 2)),
      overflow: await overflow(page),
      errors: page.errors,
    };
    if (prompt.key === "ambulance") {
      await page.screenshot({ path: `release-evidence/saath-contacts-${width}.png` });
    }
    if (prompt.key === "railway") {
      // The railway record is owner-supplied, so this also checks the honest
      // unverified label and that Copy copies the published digits.
      await page.locator('.av-contact[data-verified="false"] .av-contact-copy').first().click();
      await page.waitForTimeout(200);
      out[`copy-${width}`] = {
        note: await page.textContent('.av-contact[data-verified="false"] .av-contact-note'),
        clipboard: await page.evaluate(() => navigator.clipboard.readText().catch(() => null)),
      };
      await page.screenshot({ path: `release-evidence/saath-contacts-unverified-${width}.png` });
    }
    await page.close();
    await page.contextRef.close();
  }
}

// The pinned emergency control must survive a directory-free answer.
const fallback = await newPage(390, 844);
await ask(fallback, "which hospital is near me");
out.hospitalFallback = {
  cards: await fallback.locator(".av-contact").count(),
  call112: await fallback.getAttribute('a.av-danger-link[data-primary="true"]', "href"),
  saathLink: await fallback.getAttribute('a.av-contact-saath, a.av-danger-link[href="/saath"]', "href"),
  overflow: await overflow(fallback),
  errors: fallback.errors,
};
await fallback.close();
await fallback.contextRef.close();

await browser.close();
console.log(JSON.stringify(out, null, 2));
