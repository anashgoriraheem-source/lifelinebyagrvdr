/**
 * Playwright check for the Emergency Mode hub, primary-contact controls and the
 * public offline reference page.
 *
 * Drives the real dev server (http://localhost:8080) with local Chrome. It does
 * not create any emergency call, alert or server incident. Output is evidence
 * from this run only, not clinical review or certification.
 *
 *   node scripts/check-emergency-offline.mjs
 */
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const CACHE = "lifeline-public-offline-v2026.12.18";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const out = {};

async function newPage(width, height = 844) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  return { context, page, pageErrors, consoleErrors };
}

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function go(page, path) {
  await page.goto(base + path, { waitUntil: "domcontentloaded" });
  await page.locator("main").waitFor({ timeout: 45000 });
}

// ---- Emergency hub: four groups, honest states, offline search ----
for (const width of [1265, 390]) {
  const { context, page, pageErrors } = await newPage(width);
  await go(page, "/emergency");
  await page.locator(".ll-em-hero").waitFor();
  const groups = await page.$$eval(".ll-em-section[id]", (nodes) =>
    nodes.map((node) => ({
      id: node.id,
      title: node.querySelector("h2")?.textContent?.replace(/\s+/g, " ").trim(),
    })),
  );
  const hubText = await page.locator("main").innerText();
  assert.equal(await page.getAttribute("html", "data-mode"), "emergency");
  assert.equal((await page.textContent("h1"))?.trim(), "Emergency help");
  assert.deepEqual(
    groups.map((group) => group.id),
    ["help", "first-aid", "contacts", "info"],
  );
  assert.equal(groups[0].title, "Get emergency help");
  assert.equal(groups[1].title, "First aid");
  assert.equal(groups[2].title, "Emergency contacts");
  assert.equal(groups[3].title, "Emergency information");
  assert.equal(await page.locator(".ll-sos-button").count(), 1);
  const callLink = page.locator("#help a.ll-em-link[href^='tel:']").first();
  assert.equal(await callLink.getAttribute("href"), "tel:112");
  assert.match(hubText, /cannot confirm/i);
  assert.match(hubText, /opens your dialler/i);

  await page.locator("#offline-search").fill("bleeding");
  await page.waitForSelector('#info a[href="/assistant?guide=bleeding"]');
  assert.match(await page.locator("#info").innerText(), /Severe bleeding/i);
  await page.locator("#offline-search").fill("flood");
  await page.waitForSelector('#info a[href="/preparedness"]');
  assert.match(await page.locator("#info").innerText(), /Flood preparedness/i);
  await page.locator("#offline-search").fill("zzzznotarealguide");
  await page.waitForFunction(() =>
    (document.querySelector("#info")?.textContent ?? "").includes("No guide matched"),
  );
  await page.locator("#offline-search").fill("");

  const result = {
    mode: await page.getAttribute("html", "data-mode"),
    groups,
    sosControl: await page.locator(".ll-sos-button").count(),
    emergencyCallHref: await callLink.getAttribute("href"),
    searchBleeding: true,
    searchFlood: true,
    searchUnknown: true,
    overflow: await overflow(page),
    pageErrors,
  };
  assert.equal(result.overflow, 0, `emergency overflow at ${width}px`);
  assert.deepEqual(result.pageErrors, []);
  out[`emergency-${width}`] = result;
  await context.close();
}

// ---- Contacts: primary badge, explicit Make primary, delete cleanup ----
{
  const { context, page, pageErrors } = await newPage(390);
  await page.evaluate(() => localStorage.clear()).catch(() => undefined);
  await go(page, "/contacts");
  await page.locator("h1").waitFor();
  const addContact = async (name, phone) => {
    await page.getByRole("button", { name: "Add", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    await dialog.getByLabel("Name", { exact: true }).fill(name);
    await dialog.getByLabel("Phone (with country code)", { exact: true }).fill(phone);
    await dialog.getByRole("button", { name: "Save contact", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
  };
  await addContact("Asha Rao", "+91 98765 43210");
  await addContact("Vikram Rao", "+91 91234 56780");
  const items = page.locator("ol > li");
  assert.equal(await items.count(), 2);
  const primaryText = async (index) =>
    (await items.nth(index).getByText("Primary", { exact: true }).count()) === 1;
  assert.equal(await primaryText(0), true, "first contact is the fallback primary");
  assert.equal(await primaryText(1), false);
  await items.nth(1).getByRole("button", { name: "Make primary", exact: true }).click();
  assert.equal(await primaryText(0), false, "old primary loses the badge");
  assert.equal(await primaryText(1), true, "selected contact becomes primary");
  const storedPrimary = await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("lifeline:settings:v1") || "{}");
    return {
      primaryContactId: raw.primaryContactId,
      secondId: raw.contacts?.[1]?.id,
    };
  });
  assert.equal(storedPrimary.primaryContactId, storedPrimary.secondId);

  await go(page, "/emergency");
  await page.locator(".ll-em-hero").waitFor();
  const contactsSummary = await page.locator("#contacts").innerText();
  assert.match(contactsSummary, /2 callable contacts saved on this device/);
  assert.match(contactsSummary, /Primary: Vikram Rao/);

  await go(page, "/contacts");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("ol > li").nth(1).getByRole("button", { name: "Delete", exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll("ol > li").length === 1);
  const afterDelete = await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("lifeline:settings:v1") || "{}");
    return { primaryContactId: raw.primaryContactId ?? null, count: raw.contacts?.length };
  });
  assert.equal(afterDelete.count, 1);
  assert.equal(afterDelete.primaryContactId, null, "deleting the primary clears it");
  const remainingPrimary = (await page.locator("ol > li").first().innerText()).includes("Primary");
  assert.equal(remainingPrimary, true, "visual primary falls back to the remaining contact");

  out.contacts = {
    badgeBefore: true,
    badgeAfter: true,
    storedPrimaryMatched: true,
    emergencySummary: contactsSummary.split("\n").slice(0, 3),
    deleteClearedPrimary: afterDelete.primaryContactId === null,
    remainingPrimary,
    overflow: await overflow(page),
    pageErrors,
  };
  assert.equal(await overflow(page), 0);
  assert.deepEqual(pageErrors, []);
  await context.close();
}

// ---- Offline public reference: cached allowlist, local contacts, search, reload ----
{
  const { context, page, pageErrors, consoleErrors } = await newPage(390);
  await go(page, "/offline.html");
  await page.waitForFunction(
    () =>
      document.querySelector("#save-state")?.textContent.includes("saved on this device") ||
      document.querySelector("#save-state")?.textContent.includes("सहेजा गया"),
    { timeout: 15000 },
  );
  const cached = await page.evaluate(async (cacheName) => {
    const cache = await caches.open(cacheName);
    const keys = (await cache.keys()).map((request) => new URL(request.url).pathname).sort();
    const body = await (await cache.match("/offline.html")).text();
    return { keys, body };
  }, CACHE);
  assert.deepEqual(cached.keys, ["/favicon.svg", "/manifest.webmanifest", "/offline.html"]);
  assert(!cached.body.includes("Asha Rao"), "saved contact name is not baked into the cached page");
  assert(!cached.body.includes("98765"), "saved contact number is not baked into the cached page");
  assert.match(cached.body, /112/);
  assert.match(cached.body, /ERSS/);

  await page.evaluate(() => {
    localStorage.setItem("lifeline:locale", "en");
    localStorage.setItem(
      "lifeline:settings:v1",
      JSON.stringify({
        contacts: [
          {
            id: "c1",
            name: "Asha Rao",
            relationship: "Sister",
            phone: "+91 98765 43210",
            call: true,
            sms: true,
            confirmedAt: Date.now(),
            testDestination: true,
          },
        ],
      }),
    );
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => document.querySelector("#save-state")?.textContent.includes("saved on this device"),
    { timeout: 15000 },
  );
  const contactText = await page.locator("#local-contacts-list").innerText();
  assert.match(contactText, /Asha Rao/);
  assert.equal(
    await page.locator("#local-contacts-list a").getAttribute("href"),
    "tel:+919876543210",
  );
  assert.equal(await page.locator("#local-contacts-empty").isHidden(), true);

  const options = await page.$$eval("#country option", (nodes) =>
    nodes.map((node) => node.value),
  );
  assert.deepEqual(options, ["", "IN", "US", "GB", "EU", "AU"]);
  assert.equal(await page.locator("#call").isHidden(), true);
  await page.locator("#country").selectOption("IN");
  assert.equal(await page.locator("#call").getAttribute("href"), "tel:112");
  await page.locator("#country").selectOption("US");
  assert.equal(await page.locator("#call").getAttribute("href"), "tel:911");
  await page.locator("#country").selectOption("AU");
  assert.equal(await page.locator("#call").getAttribute("href"), "tel:000");

  assert.equal(await page.locator("main details").count(), 28);
  await page.locator("#offline-search").fill("bleeding");
  const visibleBleeding = await page.locator("main details:visible").count();
  assert(visibleBleeding > 0 && visibleBleeding < 28);
  await page.locator("#offline-search").fill("choking back blows");
  const visibleMulti = await page.locator("main details:visible").count();
  assert(visibleMulti > 0 && visibleMulti < 28);
  await page.locator("#offline-search").fill("");

  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => document.querySelector("#save-state")?.textContent.includes("saved on this device"),
    { timeout: 15000 },
  );
  assert.equal(await page.locator("main details").count(), 28);
  assert.match(await page.locator("#local-contacts-list").innerText(), /Asha Rao/);
  await page.locator("#language").selectOption("hi");
  assert.equal(await page.getAttribute("html", "lang"), "hi-IN");
  const persisted = await page.evaluate(() => {
    const parsed = JSON.parse(localStorage.getItem("lifeline:settings:v1") || "{}");
    return {
      language: parsed.language,
      contactName: parsed.contacts?.[0]?.name,
      locale: localStorage.getItem("lifeline:locale"),
    };
  });
  assert.equal(persisted.language, "hi", "offline language choice reaches the app settings");
  assert.equal(persisted.locale, "hi");
  assert.equal(persisted.contactName, "Asha Rao", "language change preserves local contacts");
  const hindiTitle = await page.locator('[data-text="title"]').innerText();
  assert(/[\u0900-\u097F]/.test(hindiTitle), "Hindi title is real Devanagari text");
  assert(!hindiTitle.includes("?"), "Hindi title is not mojibake");

  await page.goto("http://localhost:8080/", { waitUntil: "domcontentloaded" });
  await page.locator("main").waitFor();
  const offlineFallbackTitle = await page.locator("h1").innerText();
  assert.match(offlineFallbackTitle, /Offline first-aid|ऑफलाइन/);
  await context.setOffline(false);

  const cspErrors = consoleErrors.filter((message) => /Content Security Policy|Refused to/i.test(message));
  assert.deepEqual(cspErrors, [], "offline page has no CSP errors");
  assert.deepEqual(pageErrors, []);
  out.offline = {
    cacheKeys: cached.keys,
    savedContactVisible: true,
    savedContactNotInCache: true,
    countryOptions: options,
    detailsCount: 28,
    visibleBleeding,
    visibleMulti,
    offlineReloadDetails: 28,
    hindiTitleDevanagari: true,
    languageChoicePersisted: true,
    navigationFallback: offlineFallbackTitle,
    cspErrors,
    pageErrors,
    overflow: await overflow(page),
  };
  await context.close();
}

// ---- Academy keeps Emergency Mode one tap away on both widths ----
for (const width of [1265, 390]) {
  const { context, page, pageErrors } = await newPage(width);
  await go(page, "/academy");
  await page.locator(".la-world").waitFor({ timeout: 45000 });
  const sos = page.locator(".la-top-emergency");
  assert.equal(await sos.count(), 1, `academy SOS link count at ${width}px`);
  assert.equal(await sos.isVisible(), true, `academy SOS link visible at ${width}px`);
  assert.equal(await sos.getAttribute("href"), "/emergency");
  const o = await overflow(page);
  assert.equal(o, 0, `academy overflow at ${width}px`);
  assert.deepEqual(pageErrors, []);
  out[`academy-sos-${width}`] = {
    href: await sos.getAttribute("href"),
    visible: true,
    overflow: o,
    pageErrors,
  };
  await context.close();
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
