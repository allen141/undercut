// The five painted horizons share a 1536-unit quay. Screen coordinates are
// mapped back into this space for both touch interactions and reflections.
export type PortFrame = {
  town: number;
  time: number;
  daylight: number;
  weather: string;
  portrait: boolean;
  tap?: { at: number; x: number; y: number };
  order?: { at: number; qty: number; icon?: CanvasImageSource };
  sale?: number;
};
type C = CanvasRenderingContext2D;
const { PI, sin, cos, abs, max, min, floor } = Math,
  tau = PI * 2;
const loop = (x: number, length: number) => ((x % length) + length) % length;
const fraction = (x: number) => x - floor(x);
const noise = (i: number) => fraction(sin(i * 179.113 + 9.2) * 21518.9);
const clamp = (v: number) => max(0, min(v, 1));
const ink = "#1d2830",
  gold = "#efb454",
  ivory = "#fff2ce";
const colors = ["#fe9f39", "#61ffe0", "#ffc7cd", "#c9a2ff", "#9bedff"];
const docks = [242, 240, 248, 310, 307];
const horizon = ["#5888b2", "#587a80", "#84b2cf", "#6d6489", "#568fd0"];
const water = ["#2b5668", "#2c5360", "#266879", "#34385e", "#284969"];
const landmark = [
  [966, 69],
  [835, 44],
  [850, 25],
  [953, 52],
  [953, 65],
];
function line(c: C, color: string, width: number, ...xy: number[]) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  c.stroke();
}
function poly(c: C, color: string | CanvasGradient, ...xy: number[]) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  c.closePath();
  c.fill();
}
function oval(c: C, color: string, x: number, y: number, w: number, h = w) {
  c.beginPath();
  c.fillStyle = color;
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fill();
}
function box(c: C, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function glow(
  c: C,
  x: number,
  y: number,
  size: number,
  color: string,
  strength: number,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, color);
  g.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha *= clamp(strength);
  c.globalCompositeOperation = "lighter";
  c.fillStyle = g;
  c.fillRect(x - size, y - size, size * 2, size * 2);
  c.restore();
}
export function view(
  width: number,
  height: number,
  portrait: boolean,
  town: number,
) {
  const full = portrait ? 530 : 412,
    pad = portrait ? 106 : 0;
  const span = portrait ? min(1500, max(758, (full * width) / height)) : 1536;
  const left = portrait ? (1536 - span) * (town === 0 ? 0.63 : 0.56) : 0;
  const xScale = width / span,
    yScale = height / full;
  return { left, span, pad, xScale, yScale, ratio: yScale / xScale };
}
function vapour(
  c: C,
  x: number,
  y: number,
  t: number,
  wind: number,
  big = false,
) {
  // Each parcel expands and slows as it rises. Only the newest parcels
  // follow the stack when a vessel changes speed.
  const count = big ? 13 : 9;
  for (let n = count - 1; n >= 0; n--) {
    const a = (n + fraction(t * 4)) / count;
    const drift = a * wind + sin(t * 2 - 5 * a) * a * 5;
    const radius = (big ? 5 : 3) + a * (big ? 16 : 10);
    const py = y - a * (big ? 92 : 54) - 4 * sin(a * PI);
    oval(
      c,
      "rgba(255,249,232," + (1 - a) * 0.62 + ")",
      x + drift,
      py,
      radius,
      radius * 0.95,
    );
    oval(
      c,
      "rgba(176,188,200," + (1 - a) * 0.36 + ")",
      x + drift - radius * 0.65,
      py + radius * 0.24,
      radius * 0.84,
    );
  }
}
function wheel(c: C, x: number, y: number, r: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  oval(c, ink, 0, 0, r);
  oval(c, "#b8793e", 0, 0, r * 0.78);
  oval(c, "#442b28", 0, 0, r * 0.66);
  for (let i = 0; i < 4; i++) {
    c.rotate(PI / 4);
    line(c, "#d99a53", 1.3, 0, -r * 0.72, 0, r * 0.72);
  }
  oval(c, gold, 0, 0, r * 0.23);
  c.restore();
}
function worker(
  c: C,
  x: number,
  y: number,
  stride: number,
  i: number,
  dir: number,
  ratio: number,
  wave = 0,
) {
  c.save();
  c.translate(x, y);
  c.scale(dir * ratio, 1);
  const coat = ["#843924", "#253d56", "#426450", "#8b533c", "#3f3452"][i % 5];
  oval(c, "#3a292650", 0, 0, 11, 1.6);
  c.translate(0, -abs(sin(stride)) * 1.1);
  for (const n of [-1, 1]) {
    const phase = stride + (n === 1 ? 0 : PI);
    const kx = 3 * sin(phase) + 1.8,
      fy = -max(0, cos(phase)) * 3;
    line(c, ink, 3, 0, -14, kx, -8, sin(phase) * 6, fy, sin(phase) * 6 + 2, fy);
  }
  poly(c, coat, -4, -26, 3, -26, 5, -12, -5, -12);
  if (i % 3 === 0) poly(c, coat, -3, -20, 3, -20, 7, -6, -7, -6);
  line(c, "#ebaf67", 1.8, 3, -26, 4, -17);
  oval(c, ink, 0, -30, 4.4, 5);
  oval(c, "#dba975", 1.9, -29.5, 3.1, 3.9);
  box(c, ink, -4, -35, 8, 3);
  line(c, ink, 1.8, -5, -32, 6, -32);
  const hand = -6 * sin(stride);
  line(
    c,
    "#262b34",
    3,
    -2,
    -24,
    hand / 2,
    -17 - wave * 10,
    hand + wave * 8,
    -13 - wave * 21,
  );
  oval(c, "#f2be8c", hand + wave * 8, -13 - wave * 21, 1.45);
  if (i % 4 === 1) {
    box(c, "#693b29", -7, -23, 8, 9);
    box(c, "#d39551", -7, -23, 8, 2);
  }
  c.restore();
}
function cart(
  c: C,
  x: number,
  y: number,
  t: number,
  ratio: number,
  order?: PortFrame["order"],
) {
  c.save();
  c.translate(x, y);
  c.scale(ratio, 1);
  oval(c, "#30222366", 0, 0, 48, 3);
  box(c, ink, -36, -16, 70, 9);
  box(c, "#9b522c", -34, -18, 56, 8);
  box(c, "#ffbc65", -34, -18, 56, 2);
  for (let i = 0; i < (order ? min(3, order.qty) : 3); i++) {
    const left = -32 + i * 17;
    box(c, "#492e28", left, -34, 17, 16);
    box(c, "#bb7438", left + 1, -33, 15, 14);
    line(c, "#f4c885", 2, left + 2, -32, left + 14, -20);
  }
  box(c, "#184349", 17, -27, 20, 15);
  box(c, "#ac662e", 19, -34, 6, 11);
  box(c, ink, 16, -36, 12, 4);
  oval(c, gold, 35, -22, 3);
  wheel(c, -21, -9, 9, x / (9 * ratio));
  wheel(c, 22, -9, 9, x / (9 * ratio));
  if (order?.icon) {
    oval(c, "#744220", -6, -50, 22);
    oval(c, "#f7dfaa", -6, -50, 20);
    c.drawImage(order.icon, -20, -64, 28, 28);
  }
  vapour(c, 22, -38, t, -45);
  c.restore();
}
function people(c: C, f: PortFrame, ratio: number) {
  const t = f.time,
    limit = [1240, 805, 1180, 1160, 1080][f.town];
  const elapsed = f.order ? t - f.order.at : 100;
  const delivery = elapsed >= 0 && elapsed < 11;
  const x = f.order
    ? loop(550 + elapsed * 74, limit + 185) - 80
    : loop(95 * t + 730, limit + 185) - 80;
  const dockAlpha = clamp((limit - x) / 54) * clamp((x - 10) / 50);
  for (let i = 0; i < 16; i++) {
    const dir = i % 2 ? 1 : -1;
    const phase = t * (19 + noise(i) * 16) * dir;
    const px = loop(noise(i + 36) * limit + phase, limit);
    if (px < 12 || px > limit - 12) continue;
    const y = 218 + noise(i + 8) * 5;
    const wave = dockAlpha * clamp(1 - abs(px - x) / 90);
    worker(
      c,
      px,
      y,
      (phase * dir) / (4.5 * ratio),
      i,
      dir,
      ratio * 0.93,
      wave * (0.86 + 0.14 * sin(t * 12)),
    );
  }
  if (dockAlpha) {
    c.save();
    c.globalAlpha = dockAlpha;
    cart(c, x, 225, t, ratio, delivery ? f.order : undefined);
    c.restore();
  }
  if (f.town !== 1) {
    // Match each bridge deck, easing pedestrians out behind the abutments.
    const [start, end, near, far, arch] = [
      [1248, 1560, 201, 170, 12],
      [],
      [1160, 1520, 179, 178, 14],
      [1152, 1484, 186, 186, 10],
      [1095, 1336, 188, 188, 7],
    ][f.town];
    for (let i = 0; i < 3; i++) {
      const a = fraction(i * 0.32 + t * 0.071);
      c.save();
      c.globalAlpha = clamp(min(a, 1 - a) * 16);
      c.translate(
        start + (end - start) * a,
        near + (far - near) * a - arch * sin(PI * a),
      );
      c.scale(0.55, 0.55);
      worker(c, 0, 0, a * 66, i + 3, 1, ratio);
      c.restore();
    }
  }
}
function industry(c: C, f: PortFrame) {
  const { time: t, town } = f;
  // Landmark coordinates are painted-plate pixels.
  const steam = [
    [
      [192, 14],
      [631, 96],
      [680, 117],
      [1088, 116],
    ],
    [
      [91, 111],
      [321, 32],
      [440, 170],
    ],
    [
      [150, 68],
      [256, 83],
      [344, 107],
    ],
    [
      [346, 88],
      [590, 92],
      [1167, 134],
    ],
    [
      [335, 169],
      [565, 95],
      [1020, 168],
    ],
  ][town];
  for (const [i, [x, y]] of steam.entries())
    vapour(c, x, y, t + i * 1.13, 46 + 16 * sin(t * 0.4 + i), true);
  const [x, y] = landmark[town],
    color = colors[town];
  const recent = f.sale === undefined ? 0 : clamp(1 - (t - f.sale) / 1.8);
  glow(
    c,
    x,
    y,
    64 + 10 * sin(t * 2.1) + 70 * recent,
    color,
    0.43 + 0.22 * sin(t * 2.1) + recent * 0.5,
  );
  for (let i = 0; i < 10; i++) {
    const u = i * 7.45 + t * (0.87 + 0.05 * i);
    const dx = x + cos(u) * (70 + 4 * i),
      dy = y + sin(u) * 22 - 12 * cos(u);
    oval(c, i % 2 ? ivory : color, dx, dy, ((i % 3) + 1) * 0.88);
  }
  if (town === 0) {
    // A pair of clock hands follows shop time.
    oval(c, "#e6ae50", 1001, 151, 14);
    const hour = ((8 + f.daylight * 12) * PI) / 6;
    for (const [angle, r] of [
      [hour, 8],
      [hour * 12, 12],
    ])
      line(
        c,
        "#45291d",
        2.6,
        1001,
        151,
        1001 + r * sin(angle),
        151 - r * cos(angle),
      );
    for (let i = 0; i < 12; i++)
      oval(
        c,
        "#703918",
        1001 + cos((i * PI) / 6) * 12,
        151 + sin((i * PI) / 6) * 12,
        1,
      );
    for (let i = 0; i < 28; i++) {
      const a = fraction(i * 0.573 + t * 0.56);
      oval(
        c,
        "rgba(255,181,67," + (1 - a) + ")",
        x + (noise(i) - 0.5) * 66 + a * 24,
        y + 28 - 92 * a,
        2,
      );
    }
  } else if (town === 1) {
    const dir = sin(t * 0.86);
    const beam = c.createLinearGradient(x, 0, x + dir * 600 + 1, 0);
    beam.addColorStop(0, "#fff9a977");
    beam.addColorStop(1, "#ffffd200");
    poly(
      c,
      beam,
      x,
      y - 7,
      x + dir * 600,
      y + 105,
      x + dir * 600,
      y - 12,
      x,
      y + 6,
    );
    glow(c, x, y, 100, ivory, 0.85 - abs(dir) * 0.65);
    for (let i = 0; i < 3; i++) {
      const u = t * 1.25 - i * 0.29;
      const dx = x + 175 * cos(u),
        dy = y + 58 + sin(u) * 54;
      oval(c, "#a9ffec", dx, dy, 6, 2.5);
      poly(
        c,
        "#80ebdb",
        dx + 5 * Math.sign(sin(u)),
        dy,
        dx + 10 * Math.sign(sin(u)),
        dy - 4,
        dx + 10 * Math.sign(sin(u)),
        dy + 4,
      );
    }
  } else if (town === 2) {
    for (let i = 0; i < 38; i++) {
      const a = fraction(t * 0.13 + i * 0.381);
      const px = loop(i * 137 + t * 34 + sin(a * 13) * 15, 1536);
      oval(
        c,
        i % 2 ? "#fff4da" : "#ffd0ce",
        px,
        a * 325,
        1 + abs(cos(i + t * 3)) * 3,
        1.8,
      );
    }
  } else if (town === 3) {
    for (let i = 0; i < 16; i++) {
      const u = t * 1.1 + i * 0.47,
        px = 560 + loop(t * 65 + i * 70, 630),
        py = 209 - 54 * sin(u) - 30 * cos(u * 2);
      line(c, "#ffcc8a77", 1, px - 25, py + 6, px, py);
      glow(c, px, py, 12, "#fccc77", 0.74);
      oval(c, ivory, px, py, 3, 4);
    }
  } else {
    // Ore skips hang from the same cable and sway as they round a pulley.
    const cable = (a: number) => 92 + 76 * a + 33 * sin(a * PI);
    for (let j = 0; j < 20; j++)
      line(
        c,
        "#253241",
        2,
        675 + (208 * j) / 20,
        cable(j / 20),
        675 + (208 * (j + 1)) / 20,
        cable((j + 1) / 20),
      );
    for (let j = 0; j < 3; j++) {
      const a = fraction(t * 0.105 + j / 3),
        sx = 675 + 208 * a,
        sy = cable(a);
      c.save();
      c.translate(sx, sy);
      c.rotate(0.065 * sin(t * 4 + j));
      line(c, ink, 2, -14, 21, 0, 0, 14, 21);
      box(c, ink, -16, 18, 32, 18);
      box(c, "#b87542", -14, 20, 28, 12);
      box(c, "#f6c073", -14, 20, 28, 3);
      c.restore();
    }
    wheel(c, 673, 93, 13, t * 1.75);
  }
}
function ripples(c: C, x: number, y: number, age: number, size = 1) {
  if (age < 0 || age > 2.8) return;
  for (let j = 0; j < 3; j++) {
    const v = age - j * 0.31;
    if (v <= 0) continue;
    const r = (5 + v * 58) * size;
    c.strokeStyle = "rgba(250,250,229," + clamp(0.94 - v * 0.4) + ")";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.2, 0, 0, tau);
    c.stroke();
  }
}
function waterSurface(c: C, t: number) {
  for (let i = 1; i <= 280; i++) {
    const w = noise(i) * tau;
    const x = fraction(i * 0.61803399) * 1536 + sin(t * 1.4 + w) * 9;
    const y = 240 + noise(i * 2) * 150 + sin(i + t * 1.9) * 1.3;
    const intensity = 0.5 + 0.5 * cos(t * 3 + w + y);
    if (intensity < 0.22) continue;
    const width = (6 + noise(i + 2) * 20) * intensity;
    box(
      c,
      i % 4 === 0 ? "#ffdc9588" : i % 2 ? "#cae6ec77" : "#15496677",
      x,
      y,
      width,
      1 + intensity * 1.2,
    );
  }
}
function launch(
  c: C,
  x: number,
  y: number,
  t: number,
  ratio: number,
  dir: number,
  small: boolean,
  flash: number,
) {
  const size = small ? 0.57 : 1;
  c.save();
  c.translate(x, y);
  c.scale(dir * ratio * size, size);
  // Horizontal, broken highlights and a dark hull reflection under the keel.
  for (let i = 0; i < 44; i++) {
    const u = noise(i + 5),
      v = noise(i + 13);
    const sx = (u - 0.5) * (160 - 90 * v) + sin(t * 2.8 + i) * 5;
    box(
      c,
      i % 4 ? "#142a36a1" : "#f6ae5b82",
      sx - 12,
      3 + v * 35,
      9 + u * 25,
      2.6,
    );
    const trail = fraction(t * 1.15 + i * 0.381);
    box(
      c,
      "rgba(243,248,228," + (0.9 - trail * 0.85) + ")",
      -63 - trail * 168,
      -2 + sin(32 * trail + i) * trail * 11 + trail * 9,
      10 + v * 22,
      1.2 + v * 2,
    );
  }
  c.save();
  c.translate(0, -1 + sin(t * 2.7) * 1.8);
  c.rotate(0.023 * sin(t * 1.94 + 0.3));
  // Shadowed timber hull, brass gunwale, rivets and bumpers.
  poly(c, "#20212a", -84, -29, 83, -34, 76, -10, 59, 0, -57, 0, -75, -7);
  poly(
    c,
    small ? "#74492d" : "#164052",
    -81,
    -24,
    80,
    -29,
    69,
    -8,
    57,
    -3,
    -59,
    -3,
    -76,
    -11,
  );
  line(c, "#e3a751", 3, -83, -28, 15, -29, 82, -34);
  line(c, "#ae5535", 4, -69, -6, 65, -6);
  for (let j = -5; j < 6; j++) oval(c, "#d09855", j * 13, -20 - j * 0.36, 1.3);
  if (small) {
    line(c, "#4b3428", 5, 3, -28, 3, -133);
    poly(c, "#b67041", 7, -127, 66, -44, 7, -40);
    poly(c, "#e5c68e", -2, -114, -72, -44, -4, -41);
    poly(c, "#ffebbd", -6, -108, -36, -45, -6, -43);
    line(c, "#6f4437", 2, -3, -128, -77, -31);
  } else {
    box(c, ink, -35, -69, 83, 40);
    box(c, "#b2703b", -31, -66, 77, 34);
    box(c, "#e5b366", 30, -66, 15, 34);
    box(c, ink, -39, -70, 92, 5);
    box(c, ivory, -39, -71, 92, 2);
    for (let j = -26; j <= 34; j += 15) {
      box(c, "#202c36", j, -61, 10, 18);
      box(c, "#55747c", j + 2, -59, 6, 13);
      line(c, "#9fb6b8", 1.4, j + 3, -52, j + 7, -58);
    }
    box(c, ink, -50, -91, 16, 64);
    box(c, "#575150", -48, -88, 5, 51);
    box(c, "#c2603d", -50, -80, 16, 10);
    box(c, "#eabd74", -51, -82, 18, 3);
    box(c, ink, -53, -94, 22, 6);
    vapour(c, -42, -96, t, -121, true);
    line(c, ink, 3, 66, -32, 66, -56);
    oval(c, ivory, 66, -54, 3);
    glow(c, 66, -54, 21 + flash * 26, "#ffd484", 0.7 + flash * 0.25);
    for (let j = -60; j < 54; j += 36) {
      oval(c, "#16212a", j, -19, 8.5);
      oval(c, "#a48962", j, -19, 5.9);
      oval(c, "#172833", j, -19, 4.6);
    }
    oval(c, "#fff5d6", 35, -20, 6.7);
    oval(c, "#ad3826", 35, -20, 4.8);
    oval(c, ink, 35, -20, 2.7);
  }
  const pole = small ? 3 : 10,
    top = small ? -133 : -96;
  line(c, ink, 2, pole, top, pole, top + 26);
  poly(
    c,
    "#bb492e",
    pole,
    top,
    pole - 13,
    top + 2 * sin(t * 7),
    pole - 32,
    top + 5 + sin(t * 7 - 1) * 3,
    pole - 14,
    top + 9,
    pole,
    top + 11,
  );
  c.restore();
  for (let j = 0; j < 18; j++) {
    const u = fraction(t * 1.8 + j * 0.3819);
    const px = 76 - u * 116;
    oval(
      c,
      "#fffbe2bb",
      px,
      3 - 10 * sin(u * PI) * noise(j + 3),
      4 + noise(j) * 6,
      1 + noise(j) * 1.4,
    );
  }
  c.restore();
}
function gull(
  c: C,
  x: number,
  y: number,
  span: number,
  t: number,
  dir: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(span * dir, span);
  const beat = sin(t * 8.2) * 0.83;
  const wrist = -3 - Math.max(0, beat) * 5;
  for (let j = -1; j <= 1; j += 2) {
    const tip = -11 * beat - 1;
    line(c, "#3040579c", 3.2, 0, 1, j * 9, wrist + 1, j * 21, tip + 1);
    poly(
      c,
      "#e4ded0",
      0,
      0,
      j * 9,
      wrist,
      j * 21,
      tip,
      j * 10,
      wrist + 3,
      0,
      3,
    );
    line(c, "#fffbea", 1.3, 0, 0, j * 9, wrist, j * 18, tip);
    line(c, "#4c5e6e", 1.2, j * 17, tip + (wrist - tip) * 0.25, j * 21, tip);
  }
  oval(c, "#fff7ea", 0, 1, 5, 2.1);
  poly(c, "#ce8945", 4, 0, 8, 1, 4, 2);
  c.restore();
}
function weatherLayer(c: C, f: PortFrame, pad: number) {
  const t = f.time;
  const frost = /Snow|frost/.test(f.weather),
    wet = /rain|Showers|Drizzle/.test(f.weather);
  const fog = /mist|Fog|fog/.test(f.weather);
  if (wet || frost || fog)
    box(c, frost ? "#b0daf01c" : "#50627929", 0, -pad, 1536, 420 + pad);
  if (fog) {
    for (let j = 0; j < 6; j++) {
      const x = loop(t * (17 + j * 3) + j * 413, 2200) - 330;
      c.save();
      c.translate(x, 173 + j * 26);
      c.scale(1, 0.22);
      glow(c, 0, 0, 440, "#b6dadb", 0.24);
      c.restore();
    }
  }
  if (frost || wet || f.weather === "Ashfall") {
    const count = wet ? 230 : 155;
    for (let i = 0; i < count; i++) {
      const speed = wet ? 400 : 32 + noise(i) * 34;
      const x = loop(
        i * 237.23 + (wet ? -t * 105 : 28 * t + 12 * sin(i + t * 1.8)),
        1536,
      );
      const y = loop(noise(i * 3) * 600 + t * speed, 450 + pad) - pad - 13;
      if (wet) line(c, "#daebff6b", 1.3, x, y, x - 5, y + 19);
      else oval(c, frost ? "#f9fbffcb" : "#c483578c", x, y, 1 + noise(i) * 2.4);
    }
  }
}
function flocks(c: C, f: PortFrame, ratio: number) {
  const t = f.time;
  for (let i = 0; i < 8; i++) {
    const dir = i < 5 ? 1 : -1,
      u = loop((i < 5 ? 96 : 73) * t - i * 48 + 380, 1840);
    const x = dir > 0 ? u - 100 : 1630 - u;
    const y =
      65 +
      sin(i * 7.7) * 27 +
      sin(t * 1.7 + i) * 7 +
      24 * sin(t * 0.5 + i * 0.2) +
      (dir < 0 ? 41 : 0);
    gull(
      c,
      x,
      y,
      (0.69 + noise(i) * 0.53) * min(1, ratio + 0.28),
      t + i * 1.83,
      dir,
    );
  }
  if (!f.tap) return;
  const age = t - f.tap.at;
  if (age < 0 || age > 4) return;
  const { x, y } = f.tap;
  if (y > 235) ripples(c, x, y, age);
  else glow(c, x, y, 53 + age * 27, "#ffdfa7", 1 - age);
  c.save();
  c.globalAlpha = clamp((4 - age) * 1.2) * clamp(age * 5);
  for (let i = 0; i < 7; i++) {
    const dir = i % 2 ? 1 : -1;
    gull(
      c,
      x + dir * age * (65 + noise(i) * 115),
      y -
        15 -
        (1 - Math.exp(-age)) * (68 + noise(i + 2) * 134) -
        age * 19 +
        sin(i + age * 3) * 15,
      0.8 + noise(i) * 0.65,
      age * 1.45 + i * 4,
      dir,
    );
  }
  c.restore();
}
// Each painted plate ends in open water. The lower continuation is hidden
// behind the shop except at the right edge of the canal.
export function paintPort(
  c: C,
  art: HTMLImageElement,
  frame: PortFrame,
  w: number,
  h: number,
) {
  const v = view(w, h, frame.portrait, frame.town);
  const { time: t, town } = frame,
    aw = art.naturalWidth,
    ah = art.naturalHeight;
  const scaleY = 220 / docks[town],
    base = ah * scaleY;
  c.save();
  c.setTransform(
    v.xScale,
    0,
    0,
    v.yScale,
    -v.left * v.xScale,
    v.pad * v.yScale,
  );
  c.lineCap = "round";
  c.lineJoin = "round";
  box(c, horizon[town], 0, -v.pad, 1536, 440 + v.pad);
  c.drawImage(art, 0, 0, 1536, base);
  c.drawImage(art, 0, ah - 56, aw, 56, 0, base - 1, 1536, 442 - base);
  const depths = c.createLinearGradient(0, base - 1, 0, 427);
  depths.addColorStop(0, water[town] + "2f");
  depths.addColorStop(1, water[town] + "a8");
  c.fillStyle = depths;
  c.fillRect(0, base - 1, 1536, 442 - base);
  if (v.pad) {
    const sky = c.createLinearGradient(0, -v.pad, 0, 25);
    sky.addColorStop(0, "#294258");
    sky.addColorStop(0.81, horizon[town]);
    sky.addColorStop(1, horizon[town] + "00");
    c.fillStyle = sky;
    c.fillRect(0, -v.pad, 1536, v.pad + 25);
  }
  c.save();
  c.scale(1536 / aw, scaleY);
  industry(c, frame);
  c.restore();
  people(c, frame, v.ratio);
  waterSurface(c, t);
  const x = 1770 - loop(555 + 69 * t, 1980);
  const flash = frame.tap ? clamp(1 - (t - frame.tap.at)) : 0;
  launch(c, loop(t * 79 + 570, 1910) - 170, 260, t + 3, v.ratio, 1, true, 0);
  launch(c, x, 284, t, v.ratio, -1, false, flash);
  flocks(c, frame, v.ratio);
  weatherLayer(c, frame, v.pad);
  const dusk = clamp((frame.daylight - 0.66) * 3);
  if (dusk) {
    const gradient = c.createLinearGradient(0, -v.pad, 0, 370);
    gradient.addColorStop(0, "#45326493");
    gradient.addColorStop(0.6, "#eb75452e");
    gradient.addColorStop(1, "#48285163");
    c.globalAlpha = dusk;
    c.fillStyle = gradient;
    c.fillRect(0, -v.pad, 1536, v.pad + 425);
  }
  c.restore();
}
