import { chromium } from "playwright-core";

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = "http://localhost:8080";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const results = {};

for (const width of [390, 1265]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(`${base}/saath`, { waitUntil: "networkidle" });
  await page.waitForSelector("text=Verified directory");
  const saath = await page.evaluate(() => ({
    cards: document.querySelectorAll("article").length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    allChip: Array.from(document.querySelectorAll('[aria-label="Filters"] button'))[0]?.textContent,
  }));
  await page.screenshot({ path: `release-evidence/saath-${width}.png`, fullPage: false });

  await page.fill("#saath-search", "मेरी माँ को सांस नहीं आ रही है");
  await page.waitForTimeout(400);
  const search = await page.evaluate(() => ({
    cards: Array.from(document.querySelectorAll("article h3")).map((h) => h.textContent),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  await page.fill("#saath-search", "");
  await page.getByRole("button", { name: "Haryana", exact: true }).click();
  await page.waitForTimeout(400);
  const haryana = await page.evaluate(() => ({
    has1091: document.body.innerText.includes("1091"),
    has1073: document.body.innerText.includes("1073"),
    cards: document.querySelectorAll("article").length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  await page.screenshot({ path: `release-evidence/saath-haryana-${width}.png`, fullPage: false });
  await page.close();

  const chat = await browser.newPage({ viewport: { width, height: 900 } });
  chat.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  chat.on("pageerror", (e) => errors.push(String(e)));
  await chat.goto(`${base}/assistant`, { waitUntil: "networkidle" });
  const box = chat.getByLabel("Ask about first aid, emergency preparedness or what to do next");
  await box.fill("my father is not breathing");
  await chat
    .getByRole("region", { name: "Lifeline assistant" })
    .getByRole("button", { name: "Send message" })
    .click();
  await chat.waitForSelector("text=Possible life-threatening emergency", { timeout: 25000 });
  const assistant = await chat.evaluate(() => ({
    tel: Array.from(document.querySelectorAll('a[href^="tel:"]')).map((a) =>
      a.getAttribute("href"),
    ),
    saathBlock: document.body.innerText.toUpperCase().includes("VERIFIED EMERGENCY NUMBERS"),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  await chat.screenshot({ path: `release-evidence/assistant-saath-${width}.png`, fullPage: false });
  results[width] = { saath, search, haryana, assistant, errors };
  await chat.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
