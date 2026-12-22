import { mkdirSync } from "node:fs";
mkdirSync("checks", { recursive: true });
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    });
    p.setDefaultTimeout(4200);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err));
    const sel = (action, i = 0, where = "dialog") =>
      p
        .locator(where + ' [data-do="' + action + '"][data-i="' + i + '"]')
        .first();
    const tap = (...args) => sel(...args).tap();
    const shot = async (name) => {
      await p.waitForTimeout(230);
      await p.screenshot({ path: "checks/" + name + width + ".png" });
    };
    const saved = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("crooked-ledger-1")).s);
    await p.addInitScript(() => (Math.random = () => 0.3));
    await p.goto("http://localhost:3000");
    await p.waitForSelector("nav");
    await shot("home");
    await tap("speed", 0, "#hud");
    await tap("shelf", 0, "#tables");
    await tap("price", 1);
    await tap("units", -1);
    await tap("apply");
    assert.equal((await saved()).price[0], 8);
    assert.equal((await saved()).tables[0].n, 4);
    await tap("trade", 0, "nav");
    await tap("order", 4);
    await tap("qty", 1);
    await tap("buy");
    await tap("place", 2);
    await tap("apply");
    assert.equal((await saved()).tables[2].id, 4);
    assert.equal((await saved()).bag[2], 7);
    await tap("ledger", 0, "nav");
    await tap("tab", 1);
    await shot("ledger");
    await tap("close");
    await tap("speed", 4, "#hud");
    await p.waitForFunction(
      () => document.querySelector("#cash").textContent === "280",
    );
    await tap("closing", 0, ".controls");
    await tap("finish");
    await tap("map");
    await tap("route", 4);
    await tap("travel");
    assert.equal((await saved()).day, 2);
    assert.equal((await saved()).town, 4);
    assert.equal((await saved()).records[0].gross, 28);
    await p.waitForTimeout(2500);
    await shot("travel");
    await tap("closing", 0, ".controls");
    await p.reload();
    await p.waitForSelector("nav");
    assert.equal((await saved()).phase, "open");
    await tap("settings", 0, "header");
    await tap("sound");
    await tap("reset");
    await tap("confirm");
    assert.equal((await saved()).day, 1);
    assert.equal((await saved()).cash, 300);
    assert.deepEqual(errors, []);
    await p.close();
    console.log(width, "OK");
  }
} finally {
  await browser.close();
}
