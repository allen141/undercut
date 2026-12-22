import { mkdirSync } from "node:fs";
mkdirSync("checks", { recursive: true });
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e));
page.on("console", (m) => console.log(m.text().slice(0, 120)));
await page.goto("http://localhost:3000");
await page.waitForSelector("nav");
await page.evaluate(() => document.fonts.ready);
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [320, 640],
  [768, 1024],
  [1024, 768],
  [844, 390],
]) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(100);
  await page.screenshot({ path: "checks/" + width + ".png" });
}
await page.setViewportSize({ width: 390, height: 844 });
for (const [key, sel] of [
  ["display", ".price"],
  ["stock", 'nav [data-do="stock"]'],
  ["map", 'nav [data-do="map"]'],
]) {
  await page.locator(sel).first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "checks/" + key + ".png" });
  await page.keyboard.press("Escape");
}
await browser.close();
