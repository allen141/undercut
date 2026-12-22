import assert from "node:assert/strict";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { paintPort } from "../src/waterfront.ts";
import { harbour } from "../src/harbour.ts";
import { towns, weather } from "../src/market.ts";

const plates = await Promise.all(
  towns.map((_, i) => loadImage("public/art/port" + i + ".webp")),
);
const icon = await loadImage("public/art/ware1.webp");
const snapshot = (c) => Buffer.from(c.data());
for (const portrait of [true, false]) {
  const w = portrait ? 430 : 1200,
    h = portrait ? 252 : 238;
  const c = createCanvas(w, h);
  for (const town of towns.keys()) {
    const render = (changes = {}) => {
      paintPort(
        c.getContext("2d"),
        plates[town],
        {
          portrait,
          town,
          weather: weather(1, town),
          daylight: 0.3,
          time: 3,
          ...changes,
        },
        w,
        h,
      );
      return snapshot(c);
    };
    const base = render();
    assert.ok(
      base.equals(render()),
      "unchanged time should render identically",
    );
    for (const effect of [
      { time: 4 },
      { sale: 2.8 },
      { order: { at: 1, qty: 3, icon } },
      { tap: { at: 2.6, x: 1070, y: 276 } },
      { daylight: 1 },
      { weather: "Drizzle and Snow" },
    ]) {
      const after = render(effect);
      let count = 0;
      for (let j = 0; j < base.length; j += 4)
        if (Math.abs(base[j] - after[j]) > 10) count++;
      assert.ok(
        count > 30,
        towns[town].name +
          " " +
          Object.keys(effect)[0] +
          " should change pixels",
      );
    }
  }
}
const screen = createCanvas(1, 1);
screen.setAttribute = () => {};
const reduce = { matches: false };
let onClick, resize;
const host = {
  clientWidth: 390,
  clientHeight: 240,
  append() {},
  disabled: false,
  addEventListener(event, handler) {
    if (event === "click") onClick = handler;
  },
  getBoundingClientRect() {
    return {
      left: 0,
      top: 0,
      width: this.clientWidth,
      height: this.clientHeight,
    };
  },
};
globalThis.document = {
  getElementById: (id) => (id === "sky" ? host : null),
  createElement: () => screen,
};
globalThis.matchMedia = (query) =>
  query.includes("prefers") ? reduce : { matches: true };
globalThis.window = {
  devicePixelRatio: 3,
  addEventListener: (evt, handler) => {
    resize = handler;
  },
};
const pending = [];
globalThis.Image = class {
  constructor() {
    const image = plates[pending.length] ?? icon;
    Object.defineProperty(image, "src", { set() {}, configurable: true });
    pending.push(image);
    return image;
  }
};
const state = { town: 0, day: 1, elapsed: 0, phase: "open" };
const scene = harbour(() => state);
const run = (speed = 1, enabled = true, menu = false) =>
  scene.frame(0.08, speed, enabled, menu);
run();
assert.equal(screen.width, 780);
state.town = 1;
run();
pending[0].onload();
assert.equal(screen.hidden, true, "stale image must stay hidden");
pending[1].onload();
run();
assert.equal(screen.hidden, false);
const initial = snapshot(screen);
for (const args of [[0], [1, false], [1, true, true]]) {
  run(...args);
  assert.equal(host.disabled, true);
  run(...args);
  assert.ok(initial.equals(snapshot(screen)));
}
reduce.matches = true;
run();
assert.ok(initial.equals(snapshot(screen)));
reduce.matches = false;
run();
assert.equal(host.disabled, false);
assert.ok(!initial.equals(snapshot(screen)));
onClick({ detail: 1, clientX: 270, clientY: 175 });
run();
host.clientWidth = 1500;
resize();
run();
assert.equal(screen.width, 1940);
console.log(
  "All five harbours passed portrait, wide, motion, weather, dusk, order, sale, tap, pause, reduced motion, travel and resize tests",
);
