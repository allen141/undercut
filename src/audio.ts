// All assets are original renders (sound/render.py). Effects share one
// decoded mono buffer. The two long tracks loop independently of game speed.
const files = {
  effects: "/audio/events.mp3",
  music: "/audio/key.mp3",
  harbour: "/audio/quay.mp3",
};
export type Mix = Record<keyof typeof files, number>;
export function restoreMix(raw?: Partial<Mix>): Mix {
  const level = (value: number | undefined, fallback: number) =>
    typeof value === "number" && value >= 0 && value <= 100 ? value : fallback;
  return {
    music: level(raw?.music, 52),
    harbour: level(raw?.harbour, 52),
    effects: level(raw?.effects, 80),
  };
}
const cues = {
  click: 0,
  sell: 1,
  buy: 2,
  open: 3,
  close: 4,
  pick: 5,
  splash: 6,
  industry: 7,
  paper: 12,
};
export type Cue = keyof typeof cues;
export function soundscape(
  mix: Mix,
  muted: () => boolean,
  prompt: (visible: boolean) => void,
) {
  const Audio =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  let ctx: AudioContext | undefined;
  let buses: Record<keyof Mix, GainNode>;
  const loading = new Set<keyof Mix>();
  let bank: AudioBuffer | undefined;
  let nextIndustry = 0,
    lastTown = -1;
  let retryAt = 0;
  const audible = () => !muted() && Object.values(mix).some((v) => v > 0);
  function notify() {
    prompt(Boolean(Audio && audible() && ctx?.state !== "running"));
  }
  async function load(c: AudioContext, key: keyof Mix) {
    if (loading.has(key) || Date.now() < retryAt) return;
    loading.add(key);
    try {
      const response = await fetch(files[key]);
      if (!response.ok) throw new Error("Missing audio");
      const buffer = await c.decodeAudioData(await response.arrayBuffer());
      if (c !== ctx) return;
      if (key === "effects") {
        bank = buffer;
        return;
      }
      const loop = c.createBufferSource();
      loop.buffer = buffer;
      loop.loop = true;
      loop.connect(buses[key]);
      loop.start();
    } catch {
      // Permit another attempt after a temporary connection failure.
      if (c === ctx) {
        loading.delete(key);
        retryAt = Date.now() + 3000;
      }
    }
  }
  function update() {
    if (!ctx) {
      notify();
      return;
    }
    for (const key of Object.keys(files) as (keyof Mix)[]) {
      const target = muted() ? 0 : mix[key] / 100;
      buses[key].gain.setTargetAtTime(target, ctx.currentTime, 0.018);
      if (target > 0) void load(ctx, key);
    }
    if (!muted() && mix.harbour > 0) void load(ctx, "effects");
    notify();
  }
  function gesture() {
    if (!Audio || document.hidden || !audible()) return;
    try {
      if (!ctx || ctx.state === "closed") {
        const c = (ctx = new Audio());
        loading.clear();
        bank = undefined;
        lastTown = -1;
        const bus = () => {
          const node = c.createGain();
          node.gain.value = 0;
          node.connect(c.destination);
          return node;
        };
        buses = { music: bus(), harbour: bus(), effects: bus() };
        c.onstatechange = notify;
        // Ring the shop bell immediately, even while the audio files load.
        if (mix.effects) {
          const g = c.createGain(),
            o = c.createOscillator(),
            t = c.currentTime;
          o.frequency.value = 880;
          g.gain.setValueAtTime(0.14, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
          o.connect(g).connect(buses.effects);
          o.start(t);
          o.stop(t + 0.6);
        }
      }
      if (ctx.state !== "running") void ctx.resume().catch(notify);
      if (loading.size < 3) update();
      else notify();
    } catch {
      notify();
    }
  }
  function play(cue: Cue = "click", town = 0) {
    if (!ctx || !bank || document.hidden || muted() || ctx.state !== "running")
      return;
    const local = cue === "industry";
    const key = local ? "harbour" : "effects";
    if (!mix[key]) return;
    const s = ctx.createBufferSource(),
      gain = ctx.createGain();
    s.buffer = bank;
    gain.gain.value = local
      ? 0.53
      : cue === "click"
        ? 0.54
        : cue === "pick"
          ? 0.65
          : 1;
    s.connect(gain).connect(buses[key]);
    s.start(0, 2 * (cues[cue] + (local ? town : 0)), 2);
  }
  function townSounds(town: number) {
    if (!ctx || !bank || ctx.state !== "running" || !mix.harbour || muted())
      return;
    if (lastTown !== town) {
      lastTown = town;
      nextIndustry = ctx.currentTime + 3;
    }
    if (ctx.currentTime >= nextIndustry) {
      play("industry", town);
      nextIndustry = ctx.currentTime + 16 + Math.random() * 13;
    }
  }
  function visibility(hidden: boolean) {
    if (!ctx || ctx.state === "closed") return;
    if (hidden) void ctx.suspend().catch(notify);
    else if (audible()) void ctx.resume().catch(notify);
  }
  notify();
  return { gesture, update, play, townSounds, visibility };
}
