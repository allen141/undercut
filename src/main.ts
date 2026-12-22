import "@fontsource/alegreya/latin-500.css";
import "@fontsource/alegreya/latin-700.css";
import "@fontsource/alegreya-sc/latin-700.css";
import "@fontsource/source-sans-3/latin-500.css";
import "@fontsource/source-sans-3/latin-700.css";
import "./style.css";
import { get, scene, item, coin } from "./scene.ts";
import {
  goods,
  towns,
  State,
  create,
  used,
  limit,
  capacity,
  wholesale,
  supply,
  market,
  available,
  buy,
  arrange,
  chance,
  travel,
  net,
  time,
  duration,
  closeDay,
  checkout,
} from "./market.ts";

const key = "crooked-ledger-1";
let s: State = create(),
  speed = 1,
  muted = false;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const save = JSON.parse(raw);
    s = save.s;
    speed = save.speed;
    muted = save.muted;
  }
} catch {}
// Customers who were already carrying goods check out on reload.
for (const b of [...(s.baskets ??= [])]) checkout(s, b);
const sheet = get("sheet") as HTMLDialogElement;
let toastTimer = 0;
function toast(msg: string) {
  get("toast").innerText = msg;
  get("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(
    () => get("toast").classList.remove("show"),
    2400,
  );
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ s, speed, muted }));
  } catch {
    toast("Saving unavailable in this browser");
  }
}
let ctx: AudioContext | undefined;
function play(kind = "click") {
  if (muted || !ctx) return;
  const notes: Record<string, number[]> = {
    click: [470],
    sell: [880, 1320, 1760],
    buy: [540, 400],
    open: [440, 659, 880],
    close: [659, 523, 440],
  };
  notes[kind]?.forEach((freq, i) => {
    const c = ctx!,
      o = c.createOscillator(),
      g = c.createGain(),
      start = c.currentTime + 0.095 * i;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.048, start + 0.009);
    g.gain.exponentialRampToValueAtTime(
      0.0001,
      start + (kind === "click" ? 0.075 : 0.6),
    );
    o.connect(g).connect(c.destination);
    o.start(start);
    o.stop(start + 0.65);
  });
}
const svg = (d: string) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>';
const sun = svg(
  "M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 1V4 M12 20V23 M1 12H4 M20 12H23 M4 4L6 6 M18 18L20 20 M4 20L6 18 M18 6L20 4",
);
const gear = svg(
  "M10 2h4l.6 2.5 2 .9L19 4l2 3-1.2 2.2.8 1.7 2.1.4v3l-2.5.6-.8 1.6 1.2 2-2.8 2.3-2.2-1.4-1.7.7L13 22h-3l-.5-2.3-2-.9-2 .9-2.3-2.5 1-2.1-.7-1.8-2-.6V10l2.1-.6.7-1.8-1-1.8 2.6-2.3 1.9 1 1.7-.5ZM15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12",
);
const closeIcon = svg("M5 5L19 19 M19 5L5 19");
const chevron = svg("M9 5L16 12L9 19");
const pause =
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4H10V20H5ZM14 4H19V20H14Z"/></svg>';
const nav = (id: number) =>
  '<img class="navIcon" alt="" src="/art/nav' + id + '.webp">';
const btn = (
  a: string,
  inner: string,
  i = 0,
  cls = "",
  disabled = false,
  title = "",
) =>
  `<button data-do="${a}" data-i="${i}" class="${cls}" ${disabled ? "disabled" : ""} ${title ? 'aria-label="' + title + '"' : ""}>${inner}</button>`;
const money = (n: number) =>
  '<span class="money">' + coin + n.toLocaleString("en-US") + "</span>";
const sceneGame = scene(
  () => s,
  (kind) => {
    play(kind);
    if (kind !== "sell") sceneGame.tables();
    if (kind === "sell" && !s.tables.some((t) => t.n) && !s.baskets.length)
      toast("Displays empty · Tap Stock to refill");
    refresh();
    save();
  },
  (value) => {
    const el = document.createElement("strong");
    el.className = "gain";
    el.innerHTML = coin + value;
    get("stage").append(el);
    setTimeout(() => el.remove(), 1650);
  },
);

function hud() {
  get("hud").innerHTML = `
 <header>
 <div class="moneyBar frame">${btn("ledger", coin + '<span id="cash"></span>', 0, "", false, "Cash and earnings")}<b></b>${btn("stock", nav(0) + '<span id="capacity"></span>', 0, "", false, "Shop storage")}</div>
 <button class="place frame" data-do="map" aria-label="Visit the town map"><span>${towns[s.town].name}</span></button>
 <div class="timeBar frame">${btn("closing", "<span>Day " + s.day + "</span><b></b>" + sun + '<span id="time"></span>', 0, "", false, "Trading day")}<b></b>${btn("settings", gear, 0, "settings", false, "Settings")}</div>
 </header>
 <div class="controls">
 ${btn("closing", '<i class="dot"></i><span id="status"></span>' + chevron, 0, "status frame")}
 <nav class="frame">${["Stock", "Trade", "Ledger", "Map"].map((name, i) => btn(name.toLowerCase(), nav(i) + name)).join("")}</nav>
 <div class="speed frame">${[0, 1, 2, 4].map((n) => btn("speed", n ? n + "×" : pause, n, "", s.phase !== "open", n ? "Speed " + n + "×" : "Pause")).join("")}</div>
 </div>`;
  refresh();
}
function refresh() {
  get("cash").innerText = s.cash.toLocaleString("en-US");
  get("capacity").innerHTML = used(s) + "<small> / " + capacity + "</small>";
  get("time").innerText = time(s.elapsed);
  const status =
    s.phase === "prep"
      ? "Open shop"
      : s.phase === "closed"
        ? "Closed"
        : speed
          ? "Shop open"
          : "Paused";
  get("status").innerText = status;
  get("game").classList.toggle("stopped", status !== "Shop open");
  get("game").classList.toggle("ready", s.phase === "prep");
  document
    .querySelectorAll<HTMLElement>(".speed button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.i) === speed)),
    );
}
let page = "",
  ledgerTab = 0,
  route = 0,
  selection = 0,
  qty = 1,
  idx = 0,
  id = 0,
  price = 0,
  units = 0,
  parent = "";
function show(
  name: string,
  title: string,
  body: string,
  footer = "",
  back = "",
  keep = false,
) {
  const top = keep ? sheet.querySelector(".body")?.scrollTop : 0;
  const active = sheet.querySelector(":focus") as HTMLButtonElement | null;
  page = name;
  sheet.innerHTML = `<div class="sheetTop">${back ? btn(back, chevron, 0, "back", false, "Back") : "<span></span>"}<div><small>${towns[s.town].name} &nbsp; · &nbsp; Day ${s.day}</small><h2 id="heading">${title}</h2></div>${btn("close", closeIcon, 0, "exit", false, "Close")}</div><div class="body">${body}</div>${footer ? "<footer>" + footer + "</footer>" : ""}`;
  if (!sheet.open) sheet.showModal();
  const scroll = sheet.querySelector(".body")!;
  scroll.scrollTop = top || 0;
  if (keep && active)
    sheet
      .querySelector<HTMLButtonElement>(
        '[data-do="' +
          active.dataset.do +
          '"][data-i="' +
          active.dataset.i +
          '"]',
      )
      ?.focus({ preventScroll: true });
}
function dismiss() {
  sheet.close();
  page = "";
  refresh();
  save();
}
const row = (a: string, b: string) =>
  '<div class="row"><span>' + a + "</span><strong>" + b + "</strong></div>";
const note = (a: string) => "<p>" + a + "</p>";
const sub = (a: string) => "<h3>" + a + "</h3>";
const primary = (a: string, label: string, disabled = false) =>
  btn(a, label, 0, "primary", disabled);
const tag = (a: string) => '<span class="tag">' + a + "</span>";
const stats = (values: (string | number)[][]) =>
  '<div class="stats">' +
  values
    .map(
      ([text, val]) =>
        "<div><small>" + text + "</small><strong>" + val + "</strong></div>",
    )
    .join("") +
  "</div>";
function counter(
  action: string,
  n: number,
  min: number,
  max: number,
  label: string,
) {
  return (
    '<div class="stepper">' +
    btn(action, "−", -1, "", n <= min, "Decrease " + label) +
    "<strong>" +
    n +
    "</strong>" +
    btn(action, "+", 1, "", n >= max, "Increase " + label) +
    "</div>"
  );
}
function stock() {
  show(
    "stock",
    "Stockroom",
    stats([
      ["Space used", used(s) + " / " + capacity],
      ["In reserve", s.bag.reduce((a, b) => a + b, 0)],
      ["On display", s.tables.reduce((n, t) => n + t.n, 0)],
    ]) +
      sub("Display tables") +
      s.tables
        .map((t, i) =>
          btn(
            "shelf",
            item(t.id) +
              "<span>" +
              goods[t.id].name +
              "<small>" +
              t.n +
              " on display · " +
              s.bag[t.id] +
              " reserved</small></span>" +
              money(s.price[t.id]) +
              chevron,
            i,
            "list",
          ),
        )
        .join("") +
      sub("Reserved for later") +
      note(
        "Customers can only buy goods on display. Tap a table to change its stock.",
      ) +
      goods
        .map((g, i) =>
          s.bag[i] ? row(item(i) + g.name, s.bag[i] + " units") : "",
        )
        .join(""),
    primary("trade", "Buy from wholesalers"),
  );
}
function draft(i: number) {
  id = i;
  price = s.price[id];
  units = Math.min(
    limit,
    s.tables[idx].id === id ? s.tables[idx].n || s.bag[id] : s.bag[id],
  );
}
function shelf(keep = false) {
  const t = s.tables[idx],
    held = s.bag[id] + (t.id === id ? t.n : 0),
    max = Math.min(limit, held);
  const delta = price - s.cost[id];
  const list = goods
    .map((g, i) =>
      btn(
        "choose",
        item(i) + "<small>" + g.name + "</small>",
        i,
        "choice " + (i === id ? "chosen" : ""),
        !s.bag[i] && t.id !== i,
      ),
    )
    .join("");
  show(
    "shelf",
    "Display " + (idx + 1),
    '<div class="options">' +
      list +
      "</div>" +
      sub(goods[id].name) +
      stats([
        ["Unit cost", money(Math.round(s.cost[id] * 10) / 10)],
        ["Local value", money(market(s, id))],
        ["Interest", Math.round(chance(s, id, price) * 100) + "%"],
      ]) +
      row("On display", counter("units", units, 0, max, "stock")) +
      row(
        "Reserve · " + (held - units),
        btn("fill", "Fill table", 0, "link", units === max),
      ) +
      row("Price per unit", counter("price", price, 1, 99, "price")) +
      row(
        "Local value · " + market(s, id),
        btn("match", "Match price", 0, "link", price === market(s, id)),
      ) +
      row(
        "Margin per sale",
        '<span class="' +
          (delta < 0 ? "negative" : "") +
          '">' +
          (delta > 0 ? "+" : "") +
          Number(delta.toFixed(1)) +
          " cr</span>",
      ) +
      (s.tables.some((a, i) => i !== idx && a.id === id)
        ? note("Price applies to all tables with this item.")
        : "") +
      (!held ? btn("buyMore", "Buy " + goods[id].name, 0, "secondary") : ""),
    primary("apply", "Apply changes"),
    parent,
    keep,
  );
}
function trade() {
  show(
    "trade",
    "Wholesale market",
    stats([
      ["Purse", money(s.cash)],
      ["Free space", capacity - used(s)],
    ]) +
      note(
        "Goods arrive in your stockroom. Local specialties carry the largest discount.",
      ) +
      goods
        .map((g, i) =>
          btn(
            "order",
            item(i) +
              "<span>" +
              g.name +
              (g.home === s.town ? tag("Local") : "") +
              "<small>" +
              supply(s, i) +
              " left · " +
              g.size +
              " space · Retail " +
              market(s, i) +
              "</small></span>" +
              money(wholesale(s, i)) +
              chevron,
            i,
            "list",
          ),
        )
        .join(""),
    primary("stock", "Manage displays"),
  );
}
function order(keep = false) {
  const i = selection,
    g = goods[i],
    max = available(s, i),
    cost = wholesale(s, i);
  qty = Math.min(qty, max);
  show(
    "order",
    g.name,
    '<div class="feature">' +
      item(i) +
      "</div>" +
      stats([
        ["Wholesale", money(cost)],
        ["Local value", money(market(s, i))],
        ["Supply", supply(s, i)],
      ]) +
      row("Order quantity", counter("qty", qty, 1, max, "quantity")) +
      row("Free space after order", String(capacity - used(s) - qty * g.size)) +
      row("Cash remaining", money(s.cash - qty * cost)) +
      note(
        !max
          ? !supply(s, i)
            ? "The supplier has sold out today."
            : s.cash < cost
              ? "You need more crowns."
              : "There is no room for another unit."
          : "Made in " +
              towns[g.home].name +
              ". Purchases are reserved until displayed.",
      ),
    primary("buy", "Buy " + qty + " for " + money(qty * cost), !qty),
    "trade",
    keep,
  );
}
function summary() {
  return (
    stats([
      ["Units sold", s.history.length],
      ["Revenue", money(s.takings)],
      ["Profit", money(net(s))],
    ]) +
    row("Cost of goods sold", money(Math.round(s.expenses))) +
    row("Wholesale purchases", money(s.spent)) +
    row("Missed sales", String(s.misses))
  );
}
function ledger() {
  const tabs =
    '<div class="tabs">' +
    ["Today", "Prices", "History"]
      .map((a, i) => btn("tab", a, i, ledgerTab === i ? "chosen" : ""))
      .join("") +
    "</div>";
  let body =
    summary() +
    sub("Sales receipt") +
    (s.history
      .map((h) =>
        row(
          item(h.id) +
            goods[h.id].name +
            " <small>" +
            time(h.time) +
            "</small>",
          money(h.price),
        ),
      )
      .join("") || note("Sales will appear here when customers buy."));
  if (ledgerTab === 1)
    body =
      note(
        "Last observed retail prices in crowns. Visit a town to record its prices.",
      ) +
      '<div class="matrix"><span></span>' +
      goods
        .map((g, i) => '<span title="' + g.name + '">' + item(i) + "</span>")
        .join("") +
      towns
        .map(
          (t, i) =>
            "<div>" +
            t.name +
            "<small>" +
            (s.seen[i] ? "Day " + s.seen[i] : "Unknown") +
            "</small></div>" +
            goods
              .map(
                (_, j) =>
                  "<strong>" +
                  (s.seen[i] ? market(s, j, i) : "–") +
                  "</strong>",
              )
              .join(""),
        )
        .join("") +
      "</div>";
  if (ledgerTab === 2)
    body =
      s.records
        .map((r) =>
          row("Day " + r.day + " · " + towns[r.town].name, money(r.net)),
        )
        .join("") ||
      note("Daily profits will appear here after your first closing.");
  show(
    "ledger",
    "Merchant’s ledger",
    tabs + body,
    s.phase === "open" ? primary("closing", "Close up for the day") : "",
  );
}
function closing() {
  if (s.phase === "prep") {
    open();
    return;
  }
  const end = s.phase === "closed";
  show(
    "closing",
    end ? "Daily statement" : "Trading day",
    summary() +
      (s.baskets.length
        ? note(
            "Customers at the till will pay another " +
              s.baskets.reduce((sum, b) => sum + b.price, 0) +
              " crowns before closing.",
          )
        : "") +
      row("Cash in hand", money(s.cash)) +
      sub("Tomorrow’s trade") +
      note(
        "All stock travels with the shop. Choose one town for the next trading day.",
      ),
    primary(
      end ? "map" : "finish",
      end ? "Choose next destination" : "End day " + s.day,
    ) + (end ? "" : btn("close", "Keep trading", 0, "secondary")),
  );
}
function map() {
  const next = s.phase === "closed";
  show(
    "map",
    next ? "Choose a destination" : "Trade routes",
    (next
      ? ""
      : note("Scout the five towns. The shop moves once, after closing.")) +
      towns
        .map((t, i) =>
          btn(
            "route",
            '<img src="/art/town' +
              i +
              '.webp" alt=""><span>' +
              t.name +
              (s.town === i ? tag("Here") : "") +
              "<small>" +
              t.industry +
              "</small></span>",
            i,
            "list town " + (route === i ? "chosen" : ""),
          ),
        )
        .join("") +
      '<div class="tip">' +
      towns[route].tip +
      "</div>",
    next
      ? primary(
          "travel",
          (route === s.town ? "Stay in " : "Travel to ") + towns[route].name,
        )
      : primary(
          s.phase === "prep" ? "open" : "closing",
          s.phase === "prep"
            ? "Open shop in " + towns[s.town].name
            : "Review trading day",
        ),
  );
}
function settings() {
  show(
    "settings",
    "The Crooked Ledger",
    row("Sound effects", btn("sound", muted ? "Off" : "On", 0, "secondary")) +
      sub("The merchant’s guide") +
      note(
        "Tap a display to choose its goods and selling price. Lower prices attract more buyers. Repeated sales gradually satisfy local demand.",
      ) +
      note(
        "Trade buys wholesale goods. Stock lets you fill tables or hold back goods for a more profitable destination. The ledger records local prices.",
      ) +
      note(
        "Trade from 08:00 to 20:00 or tap Shop open to close early. Pick one town each morning. Your goods and prices travel with you.",
      ) +
      note(
        "Progress saves automatically in this browser. Menus pause the clock.",
      ) +
      btn("reset", "Start a new game", 0, "link negative"),
    primary("close", "Back to shop"),
  );
}
function open() {
  s.phase = "open";
  speed = 1;
  sceneGame.init();
  dismiss();
  hud();
  play("open");
}
function finish() {
  closeDay(s);
  sceneGame.init();
  refresh();
  save();
  play("close");
  closing();
}
document.addEventListener("click", (e) => {
  const el = (e.target as Element).closest<HTMLButtonElement>("[data-do]");
  if (!el) return;
  if (!ctx && window.AudioContext) ctx = new AudioContext();
  if (ctx?.state === "suspended") void ctx.resume();
  play();
  const i = Number(el.dataset.i);
  if (
    s.phase === "closed" &&
    ["shelf", "stock", "trade", "order", "apply", "buy"].includes(
      el.dataset.do!,
    )
  ) {
    route = s.town;
    map();
    return;
  }
  switch (el.dataset.do) {
    case "shelf":
      parent = page === "stock" ? "stock" : "";
      idx = i;
      draft(s.tables[idx].id);
      shelf();
      break;
    case "choose":
      draft(i);
      shelf(true);
      break;
    case "fill":
      units = Math.min(
        limit,
        s.bag[id] + (s.tables[idx].id === id ? s.tables[idx].n : 0),
      );
      shelf(true);
      break;
    case "match":
      price = market(s, id);
      shelf(true);
      break;
    case "price":
      price += i;
      shelf(true);
      break;
    case "units":
      units += i;
      shelf(true);
      break;
    case "apply":
      if (arrange(s, idx, id, units, price)) {
        sceneGame.tables();
        sceneGame.refresh();
        dismiss();
        toast(goods[id].name + " · " + units + " on display");
      }
      break;
    case "stock":
      stock();
      break;
    case "trade":
      trade();
      break;
    case "buyMore":
      selection = id;
      qty = 1;
      order();
      break;
    case "order":
      selection = i;
      qty = 1;
      order();
      break;
    case "qty":
      qty += i;
      order(true);
      break;
    case "buy":
      if (buy(s, selection, qty)) {
        play("buy");
        save();
        refresh();
        show(
          "receipt",
          "Delivery received",
          '<div class="feature">' +
            item(selection) +
            "</div>" +
            note(
              qty +
                " × " +
                goods[selection].name +
                " added to your reserve. Choose a table to display them.",
            ) +
            s.tables
              .map((t, k) =>
                btn(
                  "place",
                  item(t.id) +
                    "<span>Display " +
                    (k + 1) +
                    "<small>" +
                    goods[t.id].name +
                    " · " +
                    t.n +
                    " on display</small></span>" +
                    chevron,
                  k,
                  "list",
                ),
              )
              .join(""),
          primary("close", "Keep in reserve"),
          "trade",
        );
      }
      break;
    case "place":
      idx = i;
      parent = "stock";
      draft(selection);
      units = Math.min(
        limit,
        s.bag[id] + (s.tables[i].id === id ? s.tables[i].n : 0),
      );
      shelf();
      break;
    case "closing":
      closing();
      break;
    case "ledger":
      ledgerTab = 0;
      ledger();
      break;
    case "tab":
      ledgerTab = i;
      ledger();
      break;
    case "map":
      route = s.town;
      map();
      break;
    case "route":
      route = i;
      map();
      break;
    case "finish":
      finish();
      break;
    case "travel":
      if (travel(s, route)) {
        speed = 1;
        dismiss();
        hud();
        sceneGame.init();
        play("open");
        toast("Prepare your displays, then open the shop.");
      }
      break;
    case "open":
      open();
      break;
    case "settings":
      settings();
      break;
    case "sound":
      muted = !muted;
      save();
      settings();
      break;
    case "reset":
      show(
        "reset",
        "Start over?",
        note("This replaces your shop, inventory and saved history."),
        primary("confirm", "Start a new game"),
        "settings",
      );
      break;
    case "confirm":
      s = create();
      open();
      break;
    case "close":
      dismiss();
      break;
    case "speed":
      speed = speed === 0 && !i ? 1 : i;
      refresh();
      save();
      break;
  }
});
sheet.addEventListener("cancel", (e) => {
  e.preventDefault();
  dismiss();
});
sheet.addEventListener("click", (e) => {
  if (e.target === sheet) {
    const box = sheet.getBoundingClientRect();
    if (
      e.clientY < box.top ||
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY > box.bottom
    )
      dismiss();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    !sheet.open &&
    e.code === "Space" &&
    s.phase === "open" &&
    e.target === document.body
  ) {
    e.preventDefault();
    speed = speed ? 0 : 1;
    refresh();
  }
});
let last = performance.now(),
  mark = 0;
function tick(now: number) {
  const dt = Math.min(0.2, (now - last) / 1000);
  last = now;
  if (!document.hidden && !sheet.open && speed && s.phase === "open") {
    s.elapsed = Math.min(duration, s.elapsed + dt * speed);
    sceneGame.step();
    if (s.elapsed >= duration) finish();
    if (get("time").textContent !== time(s.elapsed))
      get("time").textContent = time(s.elapsed);
    if (now - mark > 3000) {
      save();
      mark = now;
    }
  }
  requestAnimationFrame(tick);
}
window.addEventListener("pagehide", save);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) save();
});
hud();
sceneGame.init(true);
sceneGame.step();
if (s.phase === "closed") closing();
requestAnimationFrame(tick);
