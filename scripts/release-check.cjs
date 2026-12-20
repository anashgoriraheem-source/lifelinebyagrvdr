/* Run against a LOCAL server only: npm run dev -- --host 127.0.0.1
 * Synthetic motion traces, never real devices or emergency actions.
 * Output is evidence from this run, NOT WCAG or clinical certification. */
const { chromium } = require("@playwright/test");
const { default: AxeBuilder } = require("@axe-core/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const base = process.env.RELEASE_TEST_URL || "http://127.0.0.1:8080";
if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname))
  throw Error("Refusing non-local test target");
const out = path.join(process.cwd(), "release-evidence");
fs.mkdirSync(out, { recursive: true });
const evidence = {
  browser: null,
  platform: process.platform,
  hardware: "None; synthetic motion traces only",
  matrix: [],
  journeys: [],
  errors: [],
  externalRequests: [],
  limitations: [
    "No NVDA, JAWS, VoiceOver or TalkBack testing",
    "No physical motion-sensor hardware",
    "No live provider or backend testing",
  ],
};
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.RELEASE_CHROME_PATH ? { executablePath: process.env.RELEASE_CHROME_PATH } : {}),
  });
  evidence.browser = browser.version();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await context.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.protocol === "http:" && u.hostname === "127.0.0.1") return route.continue();
    if (u.protocol === "https:" || u.protocol === "http:") {
      evidence.externalRequests.push(u.origin);
      return route.abort();
    }
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => evidence.errors.push(e.message));
  const waitForHydration = async () => {
    // Server-rendered html starts as lang="en"; I18nProvider sets the locale
    // tag in its mount effect. Waiting for it avoids interacting before React
    // has attached event handlers on a cold dev server.
    await page.waitForFunction(() => document.documentElement.lang.endsWith("-IN"), undefined, {
      timeout: 30000,
    });
    await page.waitForTimeout(150);
  };
  const go = async (p) => {
    await page.goto(base + p, { waitUntil: "domcontentloaded" });
    await page.locator("main").waitFor({ timeout: 45000 });
    await waitForHydration();
  };
  const languageSelect = () =>
    // The full LanguagePicker (account card) is labelled via its status line,
    // so this selector still finds it when the interface is already in Hindi.
    page.locator('main select[aria-describedby$="-status"]').last();
  const setLocale = async (locale) => {
    const expected = locale === "hi" ? "hi-IN" : "en-IN";
    await go("/account");
    await languageSelect().selectOption(locale);
    await page.waitForFunction((lang) => document.documentElement.lang === lang, expected);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("main").waitFor({ timeout: 45000 });
    await waitForHydration();
    await page.waitForFunction((lang) => document.documentElement.lang === lang, expected);
  };
  const step = async (name, fn) => {
    try {
      await fn();
      evidence.journeys.push({ name, result: "passed" });
    } catch (e) {
      evidence.journeys.push({ name, result: "failed", error: e.message });
    }
  };
  await step("Emergency page keeps SOS available and states motion-monitor limits", async () => {
    await go("/monitor");
    assert(
      await page.getByRole("button", { name: "Open emergency options", exact: true }).isVisible(),
    );
    assert.match(await page.locator("main").innerText(), /phone motion sensor|motion sensor/i);
    assert.match(await page.locator("main").innerText(), /nothing runs in the background/i);
    assert.match(await page.locator("main").innerText(), /does not monitor heart rate/i);
  });
  await step("Synthetic motion tests never open an alarm or contact anyone", async () => {
    await go("/monitor");
    await page.getByRole("button", { name: "60 s lying still", exact: true }).click();
    await page.getByText("Test: 60 s lying still", { exact: true }).waitFor();
    assert.match(await page.locator("main").innerText(), /Test only — nothing was sent or called/);
    assert.equal(await page.getByRole("dialog").count(), 0);
  });
  await step(
    "Keyboard opens emergency dialog; focus is contained; drafts exclude private data by default",
    async () => {
      await go("/monitor");
      const button = page.getByRole("button", { name: "Open emergency options", exact: true });
      await button.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await dialog.waitFor();
      assert.equal(await dialog.locator("input[type=checkbox]:checked").count(), 0);
      assert.match(await dialog.innerText(), /No call or message has been sent/);
      for (let i = 0; i < 16; i++) {
        await page.keyboard.press("Tab");
        assert(await page.evaluate(() => !!document.activeElement.closest("[role=dialog]")));
      }
      const link = dialog.getByRole("link", { name: "Open phone to call 112" });
      assert.equal(await link.getAttribute("href"), "tel:112");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.waitForFunction(() =>
        document.activeElement?.textContent.includes("Open emergency options"),
      );
    },
  );
  await step(
    "Missing translation provider stays unavailable; public-phrase consent required",
    async () => {
      await go("/translate");
      await page.getByText("Online translation is unavailable.", { exact: false }).waitFor();
      assert(await page.getByRole("button", { name: "Translate", exact: true }).isDisabled());
      assert.equal(await page.locator("textarea").count(), 0);
    },
  );
  await step(
    "Local first aid works with provider requests blocked; urgent text does not wait for chat",
    async () => {
      await go("/assistant");
      await page.getByRole("button", { name: "Type instead", exact: true }).click();
      await page.getByLabel("Type what is happening", { exact: true }).fill("crushing chest pain");
      await page.getByRole("button", { name: "Send message", exact: true }).click();
      await page.locator(".av-last-text").waitFor({ timeout: 30000 });
      await page.waitForFunction(
        () => document.querySelector("main")?.dataset.state === "emergency",
        undefined,
        { timeout: 15000 },
      );
      assert.equal(
        await page.locator(".av-danger-link[data-primary='true']").getAttribute("href"),
        "tel:112",
      );
      assert.match(await page.locator(".av-last-text").innerText(), /emergency|112|call/i);
      assert.equal(await page.locator(".av-error").count(), 0);
    },
  );
  await step("Language selection persists and changes document language", async () => {
    await go("/account");
    await languageSelect().selectOption("hi");
    await page.waitForFunction(() => document.documentElement.lang === "hi-IN");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("main").waitFor({ timeout: 45000 });
    await page.waitForFunction(() => document.documentElement.lang === "hi-IN");
    await go("/monitor");
    assert.match(await page.locator("main").innerText(), /गति और गिरने के संकेत/);
    await setLocale("en");
  });
  await step("Skip link receives keyboard focus and reaches main", async () => {
    await go("/learn");
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.getAttribute("href")),
      "#main-content",
    );
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), "main-content");
  });
  await step("200% text resizing reflows monitor at 390px", async () => {
    await go("/monitor");
    await page.addStyleTag({ content: "html{font-size:200%!important}" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
  });
  for (const locale of ["en", "hi"]) {
    await setLocale(locale);
    for (const width of [320, 390, 768, 1280])
      for (const route of [
        "/",
        "/learn",
        "/emergency",
        "/monitor",
        "/contacts",
        "/account",
        "/assistant",
        "/saath",
      ]) {
        await page.setViewportSize({ width, height: 900 });
        await go(route);
        await page.waitForFunction(
          (l) => document.documentElement.lang === l,
          locale === "hi" ? "hi-IN" : "en-IN",
        );
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        const scan = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        evidence.matrix.push({
          route,
          width,
          locale,
          overflow,
          violations: scan.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
          })),
        });
      }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await go("/learn");
  await setLocale("hi");
  await go("/monitor");
  await page.screenshot({ path: path.join(out, "monitor-hi-390.png"), fullPage: true });
  await step(
    "Academy tutor answers from lessons, escalates emergency wording, stays out of XP and emergency assistant",
    async () => {
      await setLocale("en");
      await page.setViewportSize({ width: 390, height: 844 });
      await go("/academy?view=tutor");
      await page.locator(".ac2-tutor").waitFor();
      assert.equal(await page.locator('.ac2-tutor a[href^="/assistant"]').count(), 0);
      assert.equal(await page.locator(".la-nav-ai").evaluate((el) => el.tagName), "BUTTON");
      const xpBefore = await page.evaluate(
        () => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0,
      );
      await page.getByLabel("Your question for the Academy tutor", { exact: true }).fill("what is the heart");
      await page.getByRole("button", { name: "Ask tutor", exact: true }).click();
      await page.locator(".ac2-tutor-answer").waitFor();
      assert(await page.locator(".ac2-tutor-answer .ac2-tutor-lesson").count());
      const xpAfter = await page.evaluate(
        () => JSON.parse(localStorage.getItem("lifeline:academy2:v1") || "{}").xp ?? 0,
      );
      assert.equal(xpAfter, xpBefore);
      await page.getByLabel("Your question for the Academy tutor", { exact: true }).fill("I have chest pain right now");
      await page.getByRole("button", { name: "Ask tutor", exact: true }).click();
      await page.locator(".ac2-tutor-answer--emergency").waitFor();
      assert.equal(
        await page.locator(".ac2-tutor-answer--emergency a[href='/emergency']").getAttribute("href"),
        "/emergency",
      );
      assert.equal(
        await page.locator(".ac2-tutor-answer--emergency a[href^='tel:']").first().getAttribute("href"),
        "tel:112",
      );
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    },
  );
  await step("Offline page saves public content only and reopens without network", async () => {
    await go("/offline.html");
    await page.waitForFunction(
      () =>
        document.querySelector("#save-state")?.textContent.includes("saved on this device") ||
        document.querySelector("#save-state")?.textContent.includes("सहेजा गया"),
      { timeout: 15000 },
    );
    const keys = await page.evaluate(async () => {
      const c = await caches.open("lifeline-public-offline-v2026.12.20");
      return (await c.keys()).map((r) => new URL(r.url).pathname).sort();
    });
    assert.deepEqual(keys, ["/favicon.svg", "/manifest.webmanifest", "/offline.html"]);
    await context.setOffline(true);
    await page.reload();
    await page.locator("main details").first().waitFor();
    assert.equal(await page.locator("main details").count(), 28);
    await page.locator("#offline-search").fill("bleeding");
    const visibleAfterSearch = await page.locator("main details:visible").count();
    assert(visibleAfterSearch > 0 && visibleAfterSearch < 28);
    await page.locator("#offline-search").fill("");
    await page.locator("#language").selectOption("hi");
    assert.equal(await page.locator("html").getAttribute("lang"), "hi-IN");
    await context.setOffline(false);
  });
  fs.writeFileSync(path.join(out, "browser-checks.json"), JSON.stringify(evidence, null, 2));
  const summary = {
    browser: evidence.browser,
    matrix: evidence.matrix.length,
    overflow: evidence.matrix.filter((r) => r.overflow).length,
    axeViolationCases: evidence.matrix.filter((r) => r.violations.length).length,
    journeys: evidence.journeys,
    errors: evidence.errors,
    externalRequests: evidence.externalRequests,
  };
  console.log(JSON.stringify(summary, null, 2));
  await browser.close();
  if (
    summary.overflow ||
    summary.axeViolationCases ||
    evidence.journeys.some((r) => r.result === "failed") ||
    evidence.errors.length
  )
    process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(
    path.join(out, "browser-checks-partial.json"),
    JSON.stringify(evidence, null, 2),
  );
  // Exit explicitly: an unclosed browser otherwise keeps the process alive.
  process.exit(1);
});
