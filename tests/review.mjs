import { mkdirSync } from "node:fs";
mkdirSync("checks", { recursive: true });
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.goto("http://localhost:3000");
await page.waitForSelector("nav");
await page.evaluate(() => document.fonts.ready);
for (const [width, height] of [
  [1366, 768],
  [932, 430],
  [375, 667],
  [428, 926],
  [1280, 720],
]) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(200);
  await page.screenshot({ path: "checks/review" + width + ".png" });
}
await browser.close();
