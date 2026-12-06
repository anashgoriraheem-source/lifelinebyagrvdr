import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.addInitScript(() => {
  // Pretend this browser has no live speech recognition so the MediaRecorder
  // fallback is selected, as it would be in Safari/Firefox.
  delete window.SpeechRecognition;
  delete window.webkitSpeechRecognition;
});
await page.goto("http://localhost:8080/assistant", { waitUntil: "networkidle" });
const region = page.getByRole("region", { name: "Lifeline assistant" });
await region.getByRole("button", { name: "Speak your question" }).click();
await page.waitForTimeout(1500);
const hint = await page.evaluate(() => document.body.innerText);
const match = hint
  .split("\n")
  .filter((line) => /not configured|transcri|microphone|Recording/i.test(line));
await page.screenshot({ path: "release-evidence/assistant-voice-fallback-390.png" });
console.log(JSON.stringify({ match }, null, 2));
await browser.close();
