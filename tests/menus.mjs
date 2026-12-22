import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { parseHTML } from "linkedom";
const page = fs.readFileSync("dist/index.html", "utf8");
const js = fs.readFileSync(
  "dist" + page.match(/src="(\/assets\/.*?js)"/)[1],
  "utf8",
);
const storage = new Map();
function start() {
  const { document, window } = parseHTML(page);
  const sheet = document.querySelector("dialog");
  const query = sheet.querySelector.bind(sheet);
  sheet.querySelector = (sel) => (sel === ":focus" ? null : query(sel));
  sheet.showModal = () => (sheet.open = true);
  sheet.close = () => (sheet.open = false);
  sheet.getBoundingClientRect = () => ({
    top: 0,
    left: 0,
    bottom: 900,
    right: 600,
  });
  const matchMedia = () => ({ matches: true, addEventListener() {} });
  const localStorage = {
    getItem: (key) => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
  };
  const performance = { now: () => 0 };
  window.setTimeout = () => 0;
  const clock = { step: null };
  const env = {
    document,
    window,
    matchMedia,
    localStorage,
    performance,
    MutationObserver: window.MutationObserver,
    requestAnimationFrame: (f) => (clock.step = f),
    clearTimeout,
    setTimeout: () => 0,
  };
  // DOM emulation does not supply a layout engine.
  Object.defineProperty(window.HTMLElement.prototype, "innerText", {
    set(v) {
      this.textContent = v;
    },
    get() {
      return this.textContent;
    },
    configurable: true,
  });
  vm.runInNewContext(js, env, { filename: "game.js" });
  const act = (action, i = 0, scope = sheet.open ? "dialog" : "main") => {
    const el = document.querySelector(
      scope + ' [data-do="' + action + '"][data-i="' + i + '"]',
    );
    assert.ok(
      el && !el.disabled,
      "Missing action " + action + " " + i + " in " + sheet.dataset.page,
    );
    el.click();
  };
  const read = () => JSON.parse(storage.get("crooked-ledger-1")).s;
  return { act, read, document, sheet, clock };
}
const { act, read, document, sheet, clock } = start();
act("settings");
assert.equal(sheet.querySelectorAll("input[data-mix]").length, 3);
const music = sheet.querySelector('[data-mix="music"]');
music.value = "23";
music.dispatchEvent(new document.defaultView.Event("input", { bubbles: true }));
assert.equal(music.nextElementSibling.textContent, "23%");
assert.equal(JSON.parse(storage.get("crooked-ledger-1")).mix.music, 23);
act("sound");
assert.equal(JSON.parse(storage.get("crooked-ledger-1")).muted, true);
act("sound");
assert.equal(JSON.parse(storage.get("crooked-ledger-1")).muted, false);
act("animate");
assert.equal(JSON.parse(storage.get("crooked-ledger-1")).animated, false);
assert.ok(document.getElementById("game").classList.contains("noMotion"));
act("animate");
assert.equal(JSON.parse(storage.get("crooked-ledger-1")).animated, true);
act("close");
act("gazette");
assert.match(sheet.textContent, /north pass/);
act("map");
assert.equal(sheet.querySelectorAll(".pin").length, 5);
act("route", 4);
act("inspect", 24);
assert.match(sheet.textContent, /Visit Highvault/);
act("close");
act("trade", 0, "nav");
assert.equal(sheet.querySelectorAll(".good").length, 25);
act("order", 6);
act("bulk", 5);
act("buy");
act("reserve", 6);
act("lock", 1);
act("saveLock");
assert.equal(read().reserve[6], 1);
act("shelf", 2);
act("choose", 6);
act("auto");
act("apply");
assert.equal(read().tables[2].n, 4);
assert.ok(read().auto[2]);
act("estate");
act("debt", 25);
assert.equal(read().debt, 575);
act("close");
act("stock");
act("expand");
act("upgrade");
assert.equal(read().tier, 1);
act("close");
act("closing", 0, ".controls");
act("finish");
act("map");
act("route", 4);
act("travel");
assert.equal(read().town, 4);
act("shelf", 0, "#tables");
act("match");
act("apply");
act("closing", 0, ".controls");
for (let i = 1; i <= 120; i++) clock.step(i * 150);
act("ledger");
act("tab", 1);
act("plot", 4);
assert.ok(sheet.querySelector(".graph svg"));
act("tab", 2);
assert.ok(sheet.querySelector("details"));
act("close");
const reload = start();
assert.match(reload.document.getElementById("hud").textContent, /Highvault/);
assert.ok(reload.read().history.length);
reload.act("settings");
assert.equal(reload.sheet.querySelector('[data-mix="music"]').value, "23");
reload.act("close");
console.log(
  "Built application passed new game, newspaper, routes, catalogue, bulk order, reserve, shelf changes, payments, expansion, travel, checkout, price graph, history and reload",
);
