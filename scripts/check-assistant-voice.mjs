import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

async function newPage(width, height = 900) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.errors = errors;
  return page;
}

function overflow(page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

for (const width of [1265, 390]) {
  const page = await newPage(width, width < 500 ? 844 : 900);
  await page.goto(`${base}/assistant`, { waitUntil: "networkidle" });
  await page.waitForSelector(".av-orb-wrap");
  out[`idle-${width}`] = {
    state: await page.getAttribute(".av-screen", "data-state"),
    orb: await page.getAttribute(".av-orb-wrap", "data-state"),
    title: await page.textContent(".av-title"),
    siteHeader: await page.locator(".ll-header").count(),
    call: await page.getAttribute('a.av-danger-link[data-primary="true"]', "href"),
    buttons: await page.$$eval(".av-danger button, .av-danger a", (els) =>
      els.map((e) => e.textContent.trim()),
    ),
    overflow: await overflow(page),
    errors: page.errors,
  };
  await page.screenshot({ path: `release-evidence/assistant-voice-${width}.png` });

  // Live recognition removed: the screen must take the recorded path and say
  // that server transcription is not configured instead of faking a transcript.
  const fallback = await newPage(width, width < 500 ? 844 : 900);
  await fallback.addInitScript(() => {
    delete window.SpeechRecognition;
    delete window.webkitSpeechRecognition;
  });
  await fallback.goto(`${base}/assistant`, { waitUntil: "networkidle" });
  await fallback.waitForSelector(".av-mic");
  await fallback.click(".av-mic");
  await fallback.waitForTimeout(900);
  out[`voice-fallback-${width}`] = {
    state: await fallback.getAttribute(".av-screen", "data-state"),
    phase: await fallback.textContent(".av-phase"),
    error: await fallback.textContent(".av-error").catch(() => null),
    body: (await fallback.textContent("body")).includes("server transcription is not configured"),
    overflow: await overflow(fallback),
    errors: fallback.errors,
  };
  await fallback.screenshot({
    path: `release-evidence/assistant-voice-fallback-${width}.png`,
  });
  await fallback.close();

  // A real typed emergency must move the orb and expose SOS + I'm safe.
  await page.click('button[aria-label="Type instead"]');
  await page.fill("#av-draft", "my father is not breathing and he is unconscious");
  await page.click(".av-send");
  await page.waitForSelector('.av-screen[data-state="emergency"]', { timeout: 25000 });
  await page.waitForTimeout(600);
  out[`emergency-${width}`] = {
    state: await page.getAttribute(".av-screen", "data-state"),
    orb: await page.getAttribute(".av-orb-wrap", "data-state"),
    safe: await page.locator(".av-danger-safe").count(),
    callVisible: await page.locator('a.av-danger-link[data-primary="true"]').isVisible(),
    sosVisible: await page.locator(".av-danger button", { hasText: "Start SOS" }).isVisible(),
    line: await page.textContent(".av-line"),
    overflow: await overflow(page),
  };
  await page.screenshot({ path: `release-evidence/assistant-voice-emergency-${width}.png` });

  await page.click("text=Open the conversation");
  await page.waitForSelector(".av-log");
  out[`transcript-${width}`] = {
    turns: await page.$$eval(".av-turn", (els) =>
      els.map((e) => ({
        role: e.dataset.role,
        meta: e.querySelector(".av-turn-meta")?.textContent,
        text: e.querySelector(".av-turn-text")?.textContent?.slice(0, 70),
      })),
    ),
    model: (await page.textContent(".av-sheet")).includes("No AI model is configured"),
    overflow: await overflow(page),
  };
  await page.screenshot({ path: `release-evidence/assistant-voice-transcript-${width}.png` });
  await page.click('button[aria-label="Close the conversation"]');

  // Reload keeps the emergency visible: only a person closes it.
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(".av-orb-wrap");
  out[`reload-${width}`] = {
    state: await page.getAttribute(".av-screen", "data-state"),
    safe: await page.locator(".av-danger-safe").count(),
  };

  // "I'm safe" is the explicit close.
  await page.locator(".av-danger-safe").click();
  await page.waitForTimeout(400);
  out[`safe-${width}`] = {
    state: await page.getAttribute(".av-screen", "data-state"),
    safe: await page.locator(".av-danger-safe").count(),
    overflow: await overflow(page),
    errors: page.errors,
  };

  await page.close();
}

// Emergency exits must actually leave the screen.
const nav = await newPage(390, 844);
await nav.goto(`${base}/assistant`, { waitUntil: "networkidle" });
await nav.waitForSelector(".av-screen");
await nav.click('button:has-text("Start SOS")');
await nav.waitForURL("**/emergency", { timeout: 10000 });
out.sos = { url: nav.url().replace(base, "") };
await nav.goto(`${base}/assistant`, { waitUntil: "networkidle" });
await nav.click('a[href="/saath"], button:has-text("Saath numbers")');
await nav.waitForURL("**/saath", { timeout: 10000 });
out.saath = { url: nav.url().replace(base, "") };
await nav.close();

// Hindi interface + the guide deep link + offline answer.
const hi = await newPage(390, 844);
await hi.goto(`${base}/assistant`, { waitUntil: "networkidle" });
await hi.selectOption(".av-lang-select", "hi");
await hi.waitForTimeout(400);
out.hindi = {
  title: await hi.textContent(".av-title"),
  call: await hi.textContent('a.av-danger-link[data-primary="true"]'),
  mic: await hi.getAttribute(".av-mic", "aria-label"),
  overflow: await overflow(hi),
};
await hi.screenshot({ path: "release-evidence/assistant-voice-hindi-390.png" });

await hi.goto(`${base}/assistant?guide=cpr`, { waitUntil: "networkidle" });
await hi.waitForSelector(".av-guide");
out.guide = {
  title: await hi.textContent("#av-guide-title"),
  steps: await hi.locator(".av-guide-steps li").count(),
  note: (await hi.textContent(".av-guide")).includes("Clinical review pending"),
  screenshot: true,
};
await hi.screenshot({ path: "release-evidence/assistant-guide-390.png" });
await hi.click(".av-sheet .av-close");
await hi.waitForTimeout(400);
out.guideClose = {
  guide: await hi.locator(".av-guide").count(),
  url: hi.url(),
};

await hi.goto(`${base}/assistant?guide=not-a-guide`, { waitUntil: "networkidle" });
await hi.waitForTimeout(300);
out.unknownGuide = { guide: await hi.locator(".av-guide").count() };

// Offline: stored guidance answers, and the notice names it.
await hi.goto(`${base}/assistant`, { waitUntil: "networkidle" });
await hi.selectOption(".av-lang-select", "en");
await hi.waitForTimeout(300);
await hi.context().setOffline(true);
await hi.click('button[aria-label="Type instead"]');
await hi.fill("#av-draft", "what is the first aid for severe bleeding");
await hi.click(".av-send");
await hi.waitForSelector('.av-screen[data-state="emergency"]', { timeout: 20000 });
out.offline = {
  state: await hi.getAttribute(".av-screen", "data-state"),
  notice: await hi.locator(".av-stage .av-hint").first().textContent(),
  line: (await hi.textContent(".av-line"))?.slice(0, 80),
  overflow: await overflow(hi),
};
await hi.context().setOffline(false);
await hi.screenshot({ path: "release-evidence/assistant-voice-offline-390.png" });
await hi.close();

// Reduced motion: every orb layer stops animating but stays drawn.
const calm = await browser.newPage({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
await calm.goto(`${base}/assistant`, { waitUntil: "networkidle" });
await calm.waitForSelector(".av-orb-wrap");
out.reducedMotion = await calm.evaluate(() => {
  const halo = document.querySelector(".av-orb-halo");
  const orb = document.querySelector(".av-orb");
  return {
    halo: getComputedStyle(halo).animationName,
    orb: getComputedStyle(orb).animationName,
    visible: orb.getBoundingClientRect().width > 100,
  };
});
await calm.close();

console.log(JSON.stringify(out, null, 2));
await browser.close();
