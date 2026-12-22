import {
  type State,
  goods,
  pickTable,
  pickUp,
  checkout,
  type Basket,
  duration,
} from "./market.ts";
export const get = (id: string) => document.getElementById(id)!;
export const coin =
  '<svg class="coin" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#cb8331" stroke="#754123" stroke-width="1.5"/><circle cx="15" cy="14" r="13" fill="#f6bd55" stroke="#ffdf8b" stroke-width="1.6"/><circle cx="15" cy="14" r="10" fill="#dc8f35" stroke="#995820"/><path d="M15 5L22 14 15 23 8 14Z" fill="#ffe190"/><path d="M15 10L18 14 15 18 12 14Z" fill="#b87125"/></svg>';
export const item = (i: number) =>
  '<img class="item" alt="" src="/art/ware' + i + '.webp">';
type XY = [number, number];
type Plan = {
  tables: number[][];
  door: XY;
  aisle: XY;
  till: XY;
  stops: XY[];
  height: number;
};
const wide: Plan = {
  tables: [
    [27, 54.8, 17, -2.4, 60],
    [68, 65.8, 16, 4.1, 70.6],
    [28, 73.5, 17.8, -4.4, 80.5],
  ],
  door: [55, 106],
  aisle: [50, 82],
  till: [52, 62],
  stops: [
    [41.5, 66],
    [52.8, 76],
    [44, 88],
  ],
  height: 29,
};
const tall: Plan = {
  tables: [
    [21, 49.7, 23, -4, 53.8],
    [67, 57.8, 23, 5.8, 62],
    [27, 66, 24, -4.4, 70],
  ],
  door: [54, 104],
  aisle: [54, 74],
  till: [45, 52],
  stops: [
    [39, 57.5],
    [49, 65.5],
    [54, 74],
  ],
  height: 21,
};
const phone = matchMedia("(max-aspect-ratio:1/1)");
const plan = () => (phone.matches ? tall : wide);
const pos = (x: number, y: number) => "left:" + x + "%;top:" + y + "%;";
type Walker = {
  el: HTMLDivElement;
  start: number;
  idx: number;
  id: number;
  kind: number;
  visited: boolean;
  paid: boolean;
  basket?: Basket | false;
};
export function scene(
  state: () => State,
  changed: (sound: "sell" | "pick" | "miss") => void,
  coinFly: (value: string) => void,
) {
  let walkers: Walker[] = [],
    next = 0,
    seq = 0;
  function tables() {
    const s = state(),
      p = plan();
    get("tables").innerHTML = s.tables
      .map(({ id, n }, i) => {
        const [x, y, w, dy] = p.tables[i];
        const count = Math.min(n, [3, 5, 2, 3, 3, 3][id] ?? 3);
        const mult =
          [0.28, 0.137, 0.48, 0.265, 0.285, 0.275][id] ??
          (id === 11 ? 0.21 : 0.29);
        return (
          '<button class="table" data-do="shelf" data-i="' +
          i +
          '" aria-label="' +
          goods[id].name +
          ", " +
          n +
          ' on display, edit shelf" style="' +
          pos(x, y) +
          "width:" +
          w * 1.24 +
          "%;height:" +
          (p === wide ? 15 : 12) +
          '%"></button>' +
          Array.from({ length: count }, (_, j) => {
            const k =
              (j - (count - 1) / 2) *
              ([0.33, 0.19, 0.49, 0.33, 0.33, 0.33][id] ?? 0.33);
            return (
              '<img class="product" alt="" src="/art/ware' +
              id +
              '.webp" style="' +
              pos(x + w * k, y + dy * k) +
              "width:" +
              w * mult +
              "%;z-index:" +
              Math.round(10 + k * dy) +
              '">'
            );
          }).join("")
        );
      })
      .join("");
    get("labels").innerHTML = s.tables
      .map(({ id, n }, i) => {
        const [x, , , , y] = p.tables[i];
        return (
          '<button class="price" style="' +
          pos(x, y) +
          '" data-do="shelf" data-i="' +
          i +
          '" aria-label="Price ' +
          goods[id].name +
          '">' +
          (n
            ? coin + s.price[id] + "<i></i><small>×" + n + "</small>"
            : "+ Restock") +
          "</button>"
        );
      })
      .join("");
  }
  function init(resume = false) {
    for (const w of walkers) w.el.remove();
    walkers = [];
    const s = state();
    seq = 0;
    next = s.elapsed + 7;
    get("sky").style.backgroundImage = s.town
      ? "url(/art/town" + s.town + ".webp)"
      : "none";
    tables();
    if (s.phase === "open" && s.elapsed < duration - 15) {
      if (resume && s.elapsed > 1) {
        next = s.elapsed + 1;
      } else {
        add(-6, 0, 0);
        add(-2, 1, 1);
      }
    }
  }
  function add(shift = 0, target?: number, person?: number) {
    const s = state();
    const idx =
      target !== undefined && s.tables[target].n ? target : pickTable(s);
    if (idx < 0) return;
    const id = s.tables[idx].id;
    const kind = person ?? [2, 3, 1, 0, 2, 1, 3, 0][seq++ % 8];
    const el = document.createElement("div");
    el.className = "walker";
    el.innerHTML =
      '<img alt="" src="/art/walker' +
      kind +
      '.webp"><div class="thought"></div>';
    get("crowd").append(el);
    walkers.push({
      el,
      idx,
      start: s.elapsed + shift,
      id,
      kind,
      visited: false,
      paid: false,
    });
  }
  function step() {
    const s = state(),
      p = plan();
    get("light").style.opacity = String(
      Math.max(0, (s.elapsed / duration - 0.62) * 0.94),
    );
    if (s.phase !== "open") return;
    if (s.elapsed >= next && s.elapsed < duration - 14) {
      add();
      next = s.elapsed + 9 + Math.random() * 3;
    }
    for (const w of walkers) {
      const age = s.elapsed - w.start,
        stop = p.stops[w.idx];
      if (age >= 18) {
        w.el.remove();
        continue;
      }
      if (!w.visited && age >= 8) {
        w.visited = true;
        const table = s.tables[w.idx];
        w.basket = pickUp(s, w.idx, w.id);
        const thought = w.el.lastElementChild!;
        thought.innerHTML = w.basket
          ? item(w.id)
          : !table.n || table.id !== w.id
            ? "Sold out"
            : "Too dear";
        if (!w.basket) changed("miss");
        else changed("pick");
      }
      if (!w.paid && w.basket && age >= 12.6) {
        w.paid = true;
        checkout(s, w.basket);
        coinFly("+" + w.basket.price);
        changed("sell");
      }
      const path: [number, XY][] = [
        [0, p.door],
        [2.7, p.aisle],
        [5, stop],
        [8.8, stop],
      ];
      if (w.basket) path.push([11.8, p.till], [13.7, p.till], [15.5, p.aisle]);
      else path.push([11.5, p.aisle]);
      path.push([18, p.door]);
      let n = 1;
      while (n < path.length - 1 && path[n][0] < age) n++;
      const [a, [u, v]] = path[n - 1],
        [b, [x, y]] = path[n];
      const t = (age - a) / (b - a);
      const moving = Math.hypot(u - x, v - y) > 0;
      const px = u + (x - u) * t,
        py = v + (y - v) * t;
      const facing = moving
        ? Math.abs(x - u) < 2
          ? 1
          : x < u
            ? -1
            : 1
        : age > 10 || w.idx === 1
          ? 1
          : -1;
      const gait = moving
        ? Math.abs(Math.sin(age * 6.2)) * 0.55
        : Math.sin(age * 2) * 0.08;
      const scale = 1 + (py - 70) / 280;
      const el = w.el;
      el.style.transform =
        "translate3d(" +
        (px - 50) * 5 +
        "%, " +
        ((py - 100 - gait) * 100) / p.height +
        "%,0)";
      el.style.height = p.height + "%";
      el.style.zIndex = String(Math.round(py * 10));
      el.style.opacity = String(Math.max(0, Math.min(1, (97 - py) / 12)));
      const pic = el.firstElementChild as HTMLElement;
      pic.style.transform = "scale(" + facing * scale + "," + scale + ")";
      el.classList.toggle(
        "thinking",
        age > 8 && age < (w.basket ? 12.6 : 10.7),
      );
    }
    walkers = walkers.filter((w) => w.el.isConnected);
  }
  phone.addEventListener("change", () => {
    tables();
    step();
  });
  get("air").innerHTML = Array.from(
    { length: 24 },
    (_, i) =>
      '<i class="' +
      (i < 7 ? "leaf" : "spark") +
      '" style="' +
      pos((i * 37) % 97, i < 7 ? 12 : 24 + i * 2) +
      "animation-duration:" +
      (8 + (i % 5) * 1.8) +
      "s;animation-delay:-" +
      i * 3.23 +
      's"></i>',
  ).join("");
  return {
    init,
    step,
    tables,
    refresh: () => {
      if (!walkers.length) next = state().elapsed + 1;
    },
  };
}
