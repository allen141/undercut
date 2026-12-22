import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 375, height: 667 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e));
  p.setDefaultTimeout(8000);
  await p.goto("http://localhost:3000");
  await p.waitForSelector("nav");
  const time = await p.locator("#time").textContent();
  await p.locator(".price").first().click();
  await p.locator('[data-do=price][data-i="1"]').click();
  await p.locator("[data-do=match]").click();
  await p.waitForTimeout(500);
  assert.equal(await p.locator("[data-do=match]").isDisabled(), true);
  await p.locator("[data-do=apply]").click();
  await p.locator('.speed [data-i="4"]').click();
  await p.waitForFunction(() => localStorage.getItem("crooked-ledger-1"));
  await p.evaluate(() => {
    let key = "crooked-ledger-1",
      data = JSON.parse(localStorage.getItem(key));
    data.s.elapsed = 237;
    localStorage.setItem(key, JSON.stringify(data));
  });
  // Set a fresh copy on the next load to check automatic closing.
  await p.addInitScript(() => {
    let key = "crooked-ledger-1",
      data = JSON.parse(localStorage.getItem(key));
    data.s.elapsed = 237;
    localStorage.setItem(key, JSON.stringify(data));
  });
  await p.reload();
  await p.getByText("Daily statement").waitFor();
  for (let i = 1; i <= 5; i++) {
    const hit = (name, j = 0) =>
      p.locator('dialog [data-do="' + name + '"][data-i="' + j + '"]').click();
    await hit("map");
    await hit("route", i % 5);
    await hit("travel");
    await p.locator("#sky").evaluate(async (el) => {
      let url = el.style.backgroundImage;
      if (url !== "none") {
        let img = new Image();
        img.src = url.slice(5, -2);
        await img.decode();
      }
    });
    await p.locator(".status").click();
    await p.locator(".status").click();
    await hit("finish");
    assert.equal(
      await p.evaluate(
        () => JSON.parse(localStorage.getItem("crooked-ledger-1")).s.day,
      ),
      i + 1,
    );
  }
  assert.deepEqual(errs, []);
  console.log("Automatic closing and all five routes passed");
} finally {
  await browser.close();
}
