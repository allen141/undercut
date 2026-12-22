import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { soundscape, restoreMix } from "../src/audio.ts";

const sources = [],
  gains = [],
  requests = [];
let context,
  muted = true,
  prompt;
class Output {
  connect(node) {
    return node;
  }
  start(...args) {
    this.args = args;
    sources.push(this);
  }
  stop() {}
}
class Context {
  constructor() {
    assert.equal(context, undefined);
    context = this;
    this.state = "suspended";
    this.currentTime = 0;
  }
  async resume() {
    this.state = "running";
    this.onstatechange();
  }
  async suspend() {
    this.state = "suspended";
    this.onstatechange();
  }
  createGain() {
    const node = new Output();
    node.gain = {
      setValueAtTime() {},
      exponentialRampToValueAtTime() {},
      setTargetAtTime(v) {
        this.value = v;
      },
    };
    gains.push(node.gain);
    return node;
  }
  createBufferSource() {
    return new Output();
  }
  createOscillator() {
    return Object.assign(new Output(), { frequency: {} });
  }
  async decodeAudioData(data) {
    assert.ok(data.length > 100000);
    return data;
  }
}
globalThis.document = { hidden: false };
globalThis.window = { webkitAudioContext: Context };
globalThis.fetch = async (url) => {
  const data = fs.readFile("public" + url);
  requests.push(data);
  return { ok: true, arrayBuffer: () => data };
};
const mix = restoreMix({ music: 45, harbour: 500, effects: -1 });
assert.deepEqual(mix, { music: 45, harbour: 52, effects: 80 });
const scene = soundscape(
  mix,
  () => muted,
  (v) => (prompt = v),
);
scene.gesture();
assert.equal(prompt, false);
assert.equal(requests.length, 0);
muted = false;
scene.gesture();
assert.equal(context.state, "running");
assert.equal(prompt, false);
assert.equal(sources[0].frequency.value, 880);
await Promise.all(requests);
await new Promise((resolve) => setImmediate(resolve));
scene.gesture();
assert.equal(requests.length, 3);
assert.equal(sources.filter((s) => s.loop).length, 2);
assert.deepEqual(
  gains.slice(0, 3).map((g) => g.value),
  [0.45, 0.52, 0.8],
);
for (const [cue, offset] of Object.entries({
  click: 0,
  sell: 2,
  buy: 4,
  open: 6,
  close: 8,
  pick: 10,
  splash: 12,
  paper: 24,
})) {
  scene.play(cue);
  assert.deepEqual(sources.at(-1).args, [0, offset, 2]);
}
for (let i = 0; i < 5; i++) {
  scene.townSounds(i);
  context.currentTime += 4;
  scene.townSounds(i);
  assert.equal(sources.at(-1).args[1], 14 + 2 * i);
}
const n = sources.length;
mix.effects = 0;
scene.update();
scene.play("sell");
assert.equal(gains[2].value, 0);
assert.equal(sources.length, n);
scene.visibility(true);
assert.equal(context.state, "suspended");
scene.visibility(false);
assert.equal(context.state, "running");
muted = true;
scene.update();
assert.ok(gains.slice(0, 3).every((g) => g.value === 0));
scene.play("industry");
assert.equal(sources.length, n);
console.log(
  "Audio control tests passed with simulated Web Audio, including saved mute, first gesture, loops, town cues, volumes and tab visibility",
);
