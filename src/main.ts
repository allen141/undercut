import { soundscape, restoreMix, type Mix } from "./audio.ts";
import { harbour } from "./harbour.ts";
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
  restore,
  room,
  rescue,
  finance,
  free,
  setReserve,
  dispatch,
  discount,
  weather,
  upgrade,
  improvements,
  upkeep,
  passage,
  total,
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
  muted = false,
  mix = restoreMix(),
  animated = true;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const save = JSON.parse(raw);
    s = restore(save.s);
    speed = save.speed;
    muted = !!save.muted;
    mix = restoreMix(save.mix);
    animated = save.animated !== false;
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
    localStorage.setItem(
      key,
      JSON.stringify({ s, speed, muted, animated, mix }),
    );
  } catch {
    toast("Saving unavailable in this browser");
  }
}
const promptSound = get("startSound") as HTMLButtonElement;
const audio = soundscape(
  mix,
  () => muted,
  (visible) => {
    promptSound.hidden = !visible;
  },
);
const { play } = audio;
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
const portScene = harbour(() => s);
get("game").classList.toggle("noMotion", !animated);
const sceneGame = scene(
  () => s,
  (kind) => {
    if (kind !== "miss") play(kind);
    if (kind !== "sell") sceneGame.tables();
    if (kind === "sell") {
      portScene?.sold();
      const good = goods[s.history[0].id];
      if (
        good.home !== s.town &&
        s.stamps[good.home] &&
        !s.history.slice(1).some((v) => goods[v.id].home === good.home) &&
        !s.records.some(
          (r) =>
            r.town !== good.home &&
            r.sales?.some((v) => goods[v.id].home === good.home),
        )
      )
        toast(towns[good.home].name + " seal earned · See Estate");
      else if (s.history.length === 3 || s.history.length === 11) {
        const hint =
          towns[(s.day + s.town + (s.history.length === 3 ? 0 : 2)) % 5];
        toast("A customer from " + hint.name + " · “" + hint.tip + "”");
      }
    }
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
 ${btn("gazette", '<span class="paperIcon">✦</span> Gazette', 0, "press " + (s.read < s.day ? "unread" : ""), false, "Read the Gazette").replace("<button", '<button id="press"')}
 ${btn("estate", keyArt + "<span>Estate</span>", 0, "estateBtn", false, "Estate and debt")}
 <div class="controls">
 ${btn("closing", '<i class="dot"></i><span id="status"></span>' + chevron, 0, "status frame")}
 <nav class="frame">${["Stock", "Trade", "Ledger", "Map"].map((name, i) => btn(name.toLowerCase(), nav(i) + name)).join("")}</nav>
 <div class="speed frame">${[0, 1, 2, 4].map((n) => btn("speed", n ? n + "×" : pause, n, "", s.phase !== "open", n ? "Speed " + n + "×" : "Pause")).join("")}</div>
 </div>`;
  refresh();
}
function refresh() {
  get("cash").innerText = s.cash.toLocaleString("en-US");
  get("capacity").innerHTML = used(s) + "<small> / " + room(s) + "</small>";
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
  sheet.dataset.page = name;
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
const names = goods.map((g, i) => i);
let orderBy = 0,
  filter = 0,
  auto = false,
  locked = 0,
  product = 0,
  graphTown = 0;
const signed = (n: number) => (n > 0 ? "+" : "") + Number(n.toFixed(1));
const mini = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const keyArt = '<img src="/art/key.webp" alt="" class="keyArt">';
function goodsList(owned: boolean) {
  const cost = (i: number) => (owned ? s.cost[i] : wholesale(s, i));
  const margin = (i: number) => (market(s, i) - cost(i)) / goods[i].size;
  const ids = names.filter(
    (i) =>
      (!owned || total(s, i) > 0) &&
      (!filter ||
        filter === goods[i].home + 1 ||
        (filter === 6 && s.reserve[i])),
  );
  ids.sort(
    (a, b) =>
      [
        Number(goods[b].home === s.town) - Number(goods[a].home === s.town),
        margin(b) - margin(a),
        cost(a) - cost(b),
        goods[a].name.localeCompare(goods[b].name),
        total(s, b) - total(s, a),
      ][orderBy],
  );
  const select = (name: string, options: string[], v: number) =>
    '<select aria-label="' +
    name +
    '" data-filter="' +
    name +
    '">' +
    options
      .map(
        (x, i) =>
          '<option value="' +
          i +
          '" ' +
          (v === i ? "selected" : "") +
          ">" +
          x +
          "</option>",
      )
      .join("") +
    "</select>";
  return (
    '<div class="filter">' +
    select(
      "Origin",
      [
        "All origins",
        ...towns.map((t) => t.name),
        ...(owned ? ["Reserved"] : []),
      ],
      filter,
    ) +
    select(
      "Sort",
      ["Local first", "Profit / space", "Unit cost", "Name", "Most held"],
      orderBy,
    ) +
    "</div>" +
    (ids
      .map((i) => {
        const g = goods[i],
          n = total(s, i);
        return btn(
          owned ? "reserve" : "order",
          item(i) +
            "<span>" +
            g.name +
            (g.home === s.town ? tag("Local") : "") +
            "<small>" +
            (owned
              ? n + " owned · " + s.reserve[i] + " locked"
              : supply(s, i) +
                " left · " +
                g.size +
                " space · Retail " +
                market(s, i)) +
            "</small></span><aside>" +
            (owned ? n + " ×" : money(cost(i))) +
            "<small>" +
            signed(margin(i)) +
            " / space</small></aside>",
          i,
          "list good",
        );
      })
      .join("") || note("No matching goods."))
  );
}
function stock() {
  show(
    "stock",
    "Stockroom",
    stats([
      ["Space used", used(s) + " / " + room(s)],
      ["Locked", s.reserve.reduce((a, b) => a + b, 0)],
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
              " displayed · " +
              free(s, t.id) +
              " spare" +
              (s.auto[i] ? " · Auto" : "") +
              "</small></span>" +
              money(s.price[t.id]) +
              chevron,
            i,
            "list",
          ),
        )
        .join("") +
      '<div class="split">' +
      sub("All inventory") +
      btn("expand", "Upgrade storage", 0, "link") +
      "</div>" +
      note(
        "Tap a product to reserve it for another town. Margins use local retail prices.",
      ) +
      goodsList(true),
    primary("trade", "Buy from wholesalers"),
  );
}
function reserve(keep = false) {
  const g = goods[selection],
    n = total(s, selection),
    margin = market(s, selection) - s.cost[selection];
  show(
    "reserve",
    "Reserve stock",
    '<div class="illustrated">' +
      item(selection) +
      "<strong>" +
      g.name +
      "</strong></div>" +
      stats([
        ["Average cost", mini(s.cost[selection])],
        ["Profit / unit", signed(margin)],
        ["Profit / space", signed(margin / g.size)],
      ]) +
      row(
        "Locked for travel",
        counter("lock", locked, 0, n, "reserved amount"),
      ) +
      row(
        btn("unlock", "Release all", 0, "link"),
        btn("lockAll", "Lock all " + n, 0, "link"),
      ) +
      note(
        "Locked goods stay off display, even with automatic restocking. Locking more than your spare stock takes the difference from the tables.",
      ) +
      row(
        "On display after saving",
        String(Math.min(n - locked, n - s.bag[selection])),
      ) +
      btn("inspect", "Compare prices", selection, "secondary"),
    primary("saveLock", "Reserve " + locked + " of " + n),
    "stock",
    keep,
  );
}
function expand() {
  const next = improvements[s.tier];
  show(
    "expand",
    "Storage upgrades",
    stats([
      ["Purse", money(s.cash)],
      ["Capacity", room(s)],
    ]) +
      improvements
        .map((g, i) =>
          row(
            g.name + " · +" + g.extra + " space",
            i < s.tier ? "Installed" : money(g.price),
          ),
        )
        .join("") +
      note("Add storage in order. Your upgrades travel with the shop."),
    next
      ? primary(
          "upgrade",
          "Buy " + next.name.toLowerCase() + " · " + next.price + " cr",
          s.cash < next.price,
        )
      : primary("stock", "Fully expanded"),
    "stock",
  );
}
function draft(i: number) {
  id = i;
  price = s.price[id];
  auto = s.auto[idx];
  units = Math.min(
    limit,
    s.tables[idx].id === id ? s.tables[idx].n || free(s, id) : free(s, id),
  );
}
function shelf(keep = false) {
  const t = s.tables[idx],
    held = free(s, id) + (t.id === id ? t.n : 0),
    max = Math.min(limit, held);
  const delta = price - s.cost[id];
  const list = names
    .filter((i) => free(s, i) || t.id === i)
    .map((i) =>
      btn(
        "choose",
        item(i) + "<small>" + goods[i].name + "</small>",
        i,
        "choice " + (i === id ? "chosen" : ""),
      ),
    )
    .join("");
  show(
    "shelf",
    "Display " + (idx + 1),
    '<div class="options stockOptions">' +
      list +
      "</div>" +
      sub(goods[id].name) +
      stats([
        ["Unit cost", money(Number(s.cost[id].toFixed(1)))],
        ["Profit / space", signed(delta / goods[id].size)],
        ["Interest", Math.round(chance(s, id, price) * 100) + "%"],
      ]) +
      row("On display", counter("units", units, 0, max, "stock")) +
      row(
        held - units + " spare · " + s.reserve[id] + " locked",
        btn("fill", "Fill table", 0, "link", units === max),
      ) +
      row(
        "Auto restock",
        btn(
          "auto",
          auto ? "On" : "Off",
          0,
          "secondary " + (auto ? "chosen" : ""),
        ),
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
          signed(delta) +
          " cr</span>",
      ) +
      (auto
        ? note(
            "After a sale, one unlocked spare replaces the item. Fill the table first to start.",
          )
        : "") +
      (s.tables.some((a, i) => i !== idx && a.id === id)
        ? note("Price applies to all tables with this item.")
        : "") +
      (s.reserve[id]
        ? btn("reserve", "Manage reserved stock", id, "link")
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
      ["Free space", room(s) - used(s)],
      ["Discount", discount(s) + "%"],
    ]) +
      note(dispatch(s.day, s.town, s.local)?.text || towns[s.town].tip) +
      goodsList(false),
    primary("stock", "Manage displays"),
  );
}
function order(keep = false) {
  const i = selection,
    g = goods[i],
    max = available(s, i),
    cost = wholesale(s, i);
  qty = Math.min(qty, max);
  const local = market(s, i),
    d = local - cost;
  const news = dispatch(s.day, s.town, s.local);
  show(
    "order",
    g.name,
    '<div class="illustrated">' +
      item(i) +
      "<span>" +
      towns[g.home].name +
      "<small>" +
      g.size +
      " space per unit</small></span></div>" +
      stats([
        ["Wholesale", money(cost)],
        ["Local value", money(local)],
        ["Supply", supply(s, i)],
      ]) +
      (s.local.shifts[s.town][i]
        ? row("Local trade effect", signed(s.local.shifts[s.town][i]) + "%")
        : "") +
      (news?.items.includes(i)
        ? note(news.text)
        : note("From the supplier · “" + towns[s.town].tip + "”")) +
      row("Quantity", counter("qty", qty, 1, max, "quantity")) +
      '<div class="tabs">' +
      [1, 5, 10, max]
        .map((n, j) =>
          btn(
            "bulk",
            j === 3 ? "Max · " + max : String(n),
            n,
            qty === n ? "chosen" : "",
            n > max || !n,
          ),
        )
        .join("") +
      "</div>" +
      row(
        "Profit at local value",
        signed(d) + " / unit · " + signed(d / g.size) + " / space",
      ) +
      row("Space left", String(room(s) - used(s) - qty * g.size)) +
      row("Cash left", money(s.cash - qty * cost)) +
      (!max
        ? note(
            !supply(s, i)
              ? "Sold out today."
              : s.cash < cost
                ? "Not enough crowns."
                : "Not enough room in storage.",
          )
        : "") +
      btn("inspect", "Compare known prices", i, "link"),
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
      ["Net profit", money(net(s))],
    ]) +
    row("Cost of goods sold", money(Math.round(s.expenses))) +
    row("Operating fees", money(s.fees)) +
    row("Stock purchases", money(s.spent)) +
    row("Missed sales", String(s.misses))
  );
}
function priceStrip(i: number, t: number) {
  const snapshots = s.visits[t],
    points = snapshots.slice(-12),
    values = points.map((p) => p.values[i]);
  if (!points.length)
    return note("Visit " + towns[t].name + " to record its prices.");
  const lo = Math.min(...values),
    hi = Math.max(...values);
  const coords = values.map((v, j) => [
    points.length === 1 ? 154 : 16 + (276 * j) / (values.length - 1),
    hi === lo ? 51 : 74 - (46 * (v - lo)) / (hi - lo),
  ]);
  return (
    '<div class="graph"><div class="split"><strong>' +
    towns[t].name +
    "</strong><small>" +
    (points.length === 1
      ? "First observation"
      : "Last " + points.length + " visits") +
    "</small></div>" +
    '<svg viewBox="0 0 308 99" role="img" aria-label="Prices in crowns, ' +
    values.join(", ") +
    '"><path d="M12 28H296M12 51H296M12 74H296" stroke="#967a46" stroke-dasharray="2 5" opacity=".5"/><polyline points="' +
    coords.map((c) => c.join(",")).join(" ") +
    '" fill="none" stroke="#326452" stroke-width="2.5"/>' +
    coords
      .map(
        ([x, y], j) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="4" fill="#ab5a2a"/><text x="' +
          x +
          '" y="' +
          (y - 9) +
          '">' +
          values[j] +
          "</text>",
      )
      .join("") +
    '</svg><div class="split"><small>Day ' +
    points[0].day +
    "</small><small>" +
    (points.length === 1
      ? "Revisit to see a trend"
      : "Day " + points.at(-1)!.day) +
    "</small></div></div>"
  );
}
function lastQuote(i: number, t: number) {
  const age = s.day - s.seen[t];
  return !s.seen[t]
    ? "Unvisited"
    : age === 0
      ? "Today"
      : age + "d ago" + (age >= 3 ? " · stale" : "");
}
function prices() {
  const avg = s.cost[product];
  return (
    '<div class="productPicker">' +
    item(product) +
    '<select aria-label="Price history product" data-filter="Product">' +
    goods
      .map(
        (g, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === product ? "selected" : "") +
          ">" +
          g.name +
          "</option>",
      )
      .join("") +
    "</select></div>" +
    stats([
      ["Avg. cost", avg ? mini(avg) : "—"],
      ["Asking", s.price[product]],
      ["Held", total(s, product)],
    ]) +
    priceStrip(product, graphTown) +
    sub("Choose a market") +
    towns
      .map((t, i) =>
        btn(
          "plot",
          "<span>" +
            t.name +
            "<small>" +
            lastQuote(product, i) +
            "</small></span>" +
            (s.seen[i]
              ? "<aside>" +
                money(market(s, product, i)) +
                "<small>" +
                (avg
                  ? signed(
                      (market(s, product, i) - avg) / goods[product].size,
                    ) + " / space"
                  : "Retail") +
                "</small></aside>"
              : "—"),
          i,
          "list quote " + (i === graphTown ? "chosen" : ""),
        ),
      )
      .join("") +
    note(
      "Prices are recorded on arrival. After three days, old quotes are marked stale. Profit per space uses your average cost.",
    )
  );
}
function activity(
  sales: State["history"],
  missed: number[],
  orders: State["orders"],
) {
  const rows = names.filter(
    (i) =>
      missed[i] ||
      sales.some((v) => v.id === i) ||
      orders.some((o) => o.id === i),
  );
  if (!rows.length) return note("No orders or sales recorded yet.");
  return rows
    .map((i) => {
      const receipts = sales.filter((a) => a.id === i),
        purchases = orders.filter((a) => a.id === i);
      const units = purchases.reduce((a, v) => a + v.n, 0);
      const earned = receipts.reduce((a, v) => a + v.price, 0);
      const margin = receipts.every((x) => x.cost !== undefined)
        ? signed(earned - receipts.reduce((a, v) => a + v.cost!, 0)) + " profit"
        : "";
      return (
        '<div class="list good">' +
        item(i) +
        "<span>" +
        goods[i].name +
        "<small>" +
        units +
        " bought · " +
        receipts.length +
        " sold · " +
        missed[i] +
        " missed</small></span><aside>" +
        money(earned) +
        "<small>" +
        margin +
        "</small></aside></div>"
      );
    })
    .join("");
}
function ledger(keep = false) {
  const tabs =
    '<div class="tabs">' +
    ["Today", "Prices", "History", "Estate"]
      .map((a, i) => btn("tab", a, i, ledgerTab === i ? "chosen" : ""))
      .join("") +
    "</div>";
  let body = "";
  if (!ledgerTab)
    body =
      summary() +
      sub("By product") +
      activity(s.history, s.missed, s.orders) +
      (s.history.length
        ? sub("Receipts") +
          s.history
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
            .join("")
        : "");
  if (ledgerTab === 1) body = prices();
  if (ledgerTab === 2)
    body =
      s.records
        .map(
          (r) =>
            "<details><summary>Day " +
            r.day +
            " · " +
            towns[r.town].name +
            " · " +
            signed(r.net) +
            " cr</summary>" +
            row("Revenue", money(r.gross)) +
            recovery(r) +
            localReport(r.shifts, "Local trade · Day " + (r.day + 1)) +
            (r.sales
              ? row("Operating fees", money(r.fees!)) +
                activity(r.sales, r.missed!, r.orders!)
              : note("Product details unavailable for demo days.")) +
            "</details>",
        )
        .join("") || note("Review each day’s trades after closing.");
  if (ledgerTab === 3) body = estate();
  show(
    "ledger",
    "Merchant’s ledger",
    tabs + body,
    !ledgerTab && s.phase === "open"
      ? primary("closing", "Close up for the day")
      : "",
    "",
    keep,
  );
}
function estate() {
  const seals = s.stamps.filter(Boolean).length;
  const letters = [
    "The day you inherit the shop, you find a brass key sewn into the ledger. A note in your aunt’s hand reads, “Every town left a mark. Take its craft across the water.”",
    "Under the first seal is a sketch of a furnace. Your aunt signed the purchase of a new spirit binding with her own name.",
    "Three seals make a chart of the canals. The lines join at the shop door. Those payments kept the ferries running when the river froze.",
    "The five seals form a keyhole. Behind the final page lies the deed to a ferry, held by the guild until the account is clear.",
    "Your key turns. The ferry bell sounds on every quay at once. Your aunt steps ashore, smiling. “I was hoping you’d keep the route open.” The shop is yours. Trade as long as you like.",
  ];
  const stage = seals === 5 ? (s.debt ? 3 : 4) : seals >= 3 ? 2 : seals ? 1 : 0;
  const owing = Math.min(s.debt, s.cash);
  return (
    '<div class="letter">' +
    keyArt +
    "<h3>The ferryman’s key</h3>" +
    note(letters[stage]) +
    "</div>" +
    sub("Trade seals · " + seals + " / 5") +
    '<div class="seals">' +
    towns
      .map(
        (t, i) =>
          '<span class="' +
          (s.stamps[i] ? "won" : "") +
          '">' +
          (s.stamps[i] ? "✓ " : "") +
          t.name +
          "</span>",
      )
      .join("") +
    "</div>" +
    note(
      stage === 4
        ? "Story complete. The trading routes remain open."
        : "Sell a specialty from each town in another town. Collect all five seals and pay the inheritance debt to open the ledger.",
    ) +
    stats([
      ["Cash", money(s.cash)],
      ["Estate debt", money(s.debt)],
      ["Credit owed", money(s.loan)],
    ]) +
    (s.debt
      ? note(
          "The guild charges no interest on the inherited debt. Pay it down whenever you can.",
        ) +
        '<div class="tabs">' +
        [25, 100, owing]
          .map((n, i) =>
            btn(
              "debt",
              i === 2 ? "Pay max" : "Pay " + n,
              n,
              "",
              !n || n > owing,
            ),
          )
          .join("") +
        "</div>"
      : note("The estate is paid in full.")) +
    sub("Emergency credit") +
    note(
      "Below 75 crowns, borrow 100 for a single 5 crown fee. Unpaid upkeep also goes on this account.",
    ) +
    (s.loan && !rescue(s)
      ? btn(
          "repay",
          "Repay " + Math.min(s.cash, s.loan) + " cr",
          0,
          "secondary",
          !s.cash,
        )
      : btn("borrow", "Borrow 100 cr", 0, "secondary", s.cash >= 75))
  );
}
function localReport(shifts: number[] | undefined, heading: string) {
  if (!shifts?.some(Boolean)) return "";
  const lines = names
    .filter((i) => shifts[i])
    .sort((a, b) => Math.abs(shifts[b]) - Math.abs(shifts[a]))
    .map((i) =>
      row(
        goods[i].name,
        shifts[i] > 0
          ? "Scarce · +" + shifts[i] + "%"
          : "Surplus · " + shifts[i] + "%",
      ),
    );
  return (
    sub(heading) +
    lines.join("") +
    note(
      "Trade shifts local prices and demand. Scarce goods cost more and suppliers carry less. These effects fade over time.",
    )
  );
}
function recovery(r?: State["records"][number]) {
  return r?.resolvedEvent
    ? note(
        "Your trade in " +
          towns[r.town].name +
          " brought “" +
          r.resolvedEvent +
          "” to an early close.",
      )
    : "";
}
function gazette() {
  s.read = s.day;
  save();
  get("press").classList.remove("unread");
  const day = s.day + (s.phase === "closed" ? 1 : 0);
  const news = towns
    .map((t, i) => {
      const ev = dispatch(day, i, s.local);
      if (!ev) return "";
      return (
        '<article><img src="/art/town' +
        i +
        '.webp" alt=""><h3>' +
        t.name +
        " · Through day " +
        ev.ends +
        "</h3><h4>" +
        ev.headline +
        "</h4>" +
        note(ev.text) +
        (ev.ends === day
          ? note("Final day")
          : note(
              (ev.factor > 1
                ? "Sell at least one more unit than you buy"
                : "Buy at least two more units than you sell") +
                " in " +
                t.name +
                " to end this early. Count these goods together — " +
                ev.items.map((i) => goods[i].name).join(", ") +
                ".",
            )) +
        '<div class="byline">' +
        (ev.factor > 1 ? "Prices up " : "Prices down ") +
        Math.round(Math.abs(ev.factor - 1) * 100) +
        "% · " +
        (ev.factor > 1 ? "Half supply" : "Double supply") +
        "</div></article>"
      );
    })
    .join("");
  show(
    "gazette",
    "The Five Towns Gazette",
    '<div class="mast">Market dispatches &nbsp; ✦ &nbsp; Day ' +
      day +
      "</div>" +
      (s.records[0]?.day === day - 1 ? recovery(s.records[0]) : "") +
      (news || note("No active disruptions in the five towns.")) +
      sub("Heard on the quay") +
      note("“" + towns[(s.town + s.day) % 5].tip + "”") +
      btn(
        "estate",
        keyArt + "The inherited shop · " + s.debt + " cr owed",
        0,
        "list heir",
      ),
    primary("map", "See trade routes"),
  );
}
function map() {
  const next = s.phase === "closed",
    day = s.day + (next ? 1 : 0),
    t = towns[route];
  const targets = [
    [50, 55],
    [19, 83],
    [80, 83],
    [20, 28],
    [80, 28],
  ];
  const ev = dispatch(day, route, s.local),
    fare = s.town === route ? 0 : passage;
  const known = names
    .filter((i) => total(s, i) > 0)
    .sort(
      (a, b) =>
        (market(s, b, route) - s.cost[b]) / goods[b].size -
        (market(s, a, route) - s.cost[a]) / goods[a].size,
    );
  const margin =
    known.length && s.seen[route]
      ? known
          .slice(0, 3)
          .map((i) =>
            row(
              item(i) + goods[i].name,
              money(market(s, i, route)) +
                " · " +
                signed((market(s, i, route) - s.cost[i]) / goods[i].size) +
                " / space",
            ),
          )
          .join("")
      : "";
  show(
    "map",
    next ? "Choose a destination" : "Trade routes",
    '<div class="atlas"><img src="/art/region.webp" alt="Map of the Five Towns">' +
      towns
        .map(
          (a, i) =>
            '<button data-do="route" data-i="' +
            i +
            '" style="left:' +
            targets[i][0] +
            "%;top:" +
            targets[i][1] +
            '%" class="pin ' +
            (i === route ? "selected" : "") +
            '">' +
            (i === s.town ? "◆ " : "") +
            a.name +
            "</button>",
        )
        .join("") +
      "</div>" +
      '<div class="split townLabel"><strong>' +
      t.name +
      "</strong><small>" +
      weather(day, route, s.local) +
      " · Day " +
      day +
      "</small></div>" +
      "<small>" +
      t.industry +
      " · " +
      s.reputation[route] +
      " sales · " +
      discount(s, route) +
      "% discount</small>" +
      (ev
        ? '<div class="dispatch">' + ev.headline + " · " + ev.text + "</div>"
        : "") +
      localReport(s.local.shifts[route], "Local trade · Day " + day) +
      sub("Imports") +
      note(t.tip) +
      sub("Local products") +
      '<div class="exports">' +
      names
        .filter((i) => goods[i].home === route)
        .map((i) =>
          btn(
            "inspect",
            item(i) + "<small>" + goods[i].name + "</small>",
            i,
            "",
          ),
        )
        .join("") +
      "</div>" +
      sub("Your cargo · " + lastQuote(0, route)) +
      (margin ||
        note(
          !s.seen[route]
            ? "Visit to record prices in your ledger."
            : "No cargo aboard.",
        )) +
      (next && fare > s.cash
        ? note("Stay here for free or use emergency credit in Ledger · Estate.")
        : ""),
    next
      ? primary(
          "travel",
          (fare ? "Travel to " : "Stay in ") +
            t.name +
            " · " +
            (fare ? fare + " cr" : "Free"),
          s.cash < fare,
        )
      : primary(
          s.phase === "prep" ? "open" : "closing",
          s.phase === "prep"
            ? "Open shop in " + towns[s.town].name
            : "Review trading day",
        ),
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
      (end
        ? row("Estate debt", money(s.debt))
        : row("Upkeep at closing", money(upkeep))) +
      (s.loan ? row("Credit owed", money(s.loan)) : "") +
      (end
        ? recovery(s.records[0]) +
          localReport(s.records[0]?.shifts, towns[s.town].name + " · Tomorrow")
        : "") +
      btn("gazette", "Read the Gazette", 0, "link") +
      sub("Tomorrow’s trade") +
      note(
        "All unsold goods travel with you. Moving costs 5 crowns. Staying is free.",
      ),
    primary(
      end ? "map" : "finish",
      end ? "Choose next destination" : "End day " + s.day,
    ) + (end ? "" : btn("close", "Keep trading", 0, "secondary")),
  );
}
function volume(key: keyof Mix, label: string) {
  return `<label class="row volume"><span>${label}</span><input type="range" min="0" max="100" step="1" value="${mix[key]}" data-mix="${key}" aria-label="${label}"><output>${mix[key]}%</output></label>`;
}
sheet.addEventListener("input", (e) => {
  const input = e.target as HTMLInputElement;
  const key = input.dataset.mix as keyof Mix;
  if (!key || !Object.prototype.hasOwnProperty.call(mix, key)) return;
  mix[key] = Number(input.value);
  input.nextElementSibling!.textContent = input.value + "%";
  audio.gesture();
  audio.update();
  save();
});
function settings() {
  show(
    "settings",
    "The Crooked Ledger",
    row(
      "Game audio",
      btn(
        "sound",
        muted ? "Off" : "On",
        0,
        "secondary",
        false,
        muted ? "Unmute game audio" : "Mute game audio",
      ),
    ) +
      volume("music", "Music") +
      volume("harbour", "Harbour") +
      volume("effects", "Shop effects") +
      (muted
        ? note("Game audio is muted. Switch it on to hear your mix.")
        : "") +
      row(
        "Harbour motion",
        btn("animate", animated ? "On" : "Off", 0, "secondary"),
      ) +
      (matchMedia("(prefers-reduced-motion: reduce)").matches
        ? note(
            "Reduced motion is enabled on this device. The harbour stays still.",
          )
        : note(
            "Tap the waterfront to send gulls into the air. Watch the quay after a wholesale order.",
          )) +
      sub("The merchant’s guide") +
      note(
        "Tap a display to choose its goods and selling price. Lower prices attract more buyers. Repeated sales gradually satisfy local demand.",
      ) +
      note(
        "Read the Gazette before ordering. Use Stock to lock goods for later. Automatic restocking uses only unlocked spares. Every five local sales earn a 3% supplier discount up to 12%.",
      ) +
      note(
        "Trade from 08:00 to 20:00 or tap Shop open to close early. Pick one town each morning. Upkeep costs 8 crowns daily. Moving costs 5. Your goods and prices travel with you.",
      ) +
      note(
        "Pay down your inherited debt and collect five trade seals in Estate. Progress saves automatically in this browser. Menus pause the clock.",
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
// Touch browsers may omit a click on the non-interactive parts of the shop.
document.addEventListener("pointerup", (e) => {
  if (!(e.target as Element).closest("button,input,select")) audio.gesture();
});
document.addEventListener("click", (e) => {
  const target = e.target as Element;
  const el = target.closest<HTMLButtonElement>("[data-do]");
  if (el?.dataset.do !== "sound") audio.gesture();
  if (target.closest("#sky")) play("splash");
  if (!el) return;
  if (el.dataset.do !== "sound")
    play(
      ["gazette", "ledger", "map"].includes(el.dataset.do!) ? "paper" : "click",
    );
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
        free(s, id) + (s.tables[idx].id === id ? s.tables[idx].n : 0),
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
    case "auto":
      auto = !auto;
      shelf(true);
      break;
    case "apply":
      if (arrange(s, idx, id, units, price)) {
        s.auto[idx] = auto;
        sceneGame.tables();
        sceneGame.refresh();
        dismiss();
        toast(goods[id].name + " · " + units + " on display");
      }
      break;
    case "stock":
      filter = 0;
      stock();
      break;
    case "trade":
      filter = 0;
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
    case "bulk":
      qty = i;
      order(true);
      break;
    case "reserve":
      selection = i;
      locked = s.reserve[i];
      reserve();
      break;
    case "lock":
      locked += i;
      reserve(true);
      break;
    case "lockAll":
      locked = total(s, selection);
      reserve(true);
      break;
    case "unlock":
      locked = 0;
      reserve(true);
      break;
    case "saveLock":
      if (setReserve(s, selection, locked)) {
        save();
        sceneGame.tables();
        stock();
      }
      break;
    case "expand":
      expand();
      break;
    case "upgrade":
      if (upgrade(s)) {
        play("buy");
        save();
        refresh();
        expand();
      }
      break;
    case "inspect":
      product = i;
      graphTown = page === "map" ? route : s.town;
      ledgerTab = 1;
      ledger();
      break;
    case "plot":
      graphTown = i;
      ledger(true);
      break;
    case "estate":
      ledgerTab = 3;
      ledger();
      break;
    case "debt":
    case "repay":
    case "borrow":
      if (
        finance(
          s,
          el.dataset.do === "debt"
            ? "pay"
            : el.dataset.do === "repay"
              ? "clear"
              : "borrow",
          el.dataset.do === "repay" ? Math.min(s.loan, s.cash) : i,
        )
      ) {
        play("buy");
        refresh();
        save();
        ledger(true);
      }
      break;
    case "gazette":
      gazette();
      break;
    case "qty":
      qty += i;
      order(true);
      break;
    case "buy":
      if (buy(s, selection, qty)) {
        portScene?.delivery(selection, qty);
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
                " delivered. Choose a table or lock goods for travel.",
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
          primary("close", "Keep in storage") +
            btn("reserve", "Lock for travel", selection, "secondary"),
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
        free(s, id) + (s.tables[i].id === id ? s.tables[i].n : 0),
      );
      shelf();
      break;
    case "closing":
      closing();
      break;
    case "ledger":
      graphTown = s.town;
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
        const portal = document.createElement("div");
        portal.className = "portal";
        portal.innerHTML =
          "<div>" +
          keyArt +
          "<small>Day " +
          s.day +
          "</small><strong>" +
          towns[s.town].name +
          "</strong></div>";
        get("game").append(portal);
        setTimeout(() => portal.remove(), 1350);
        graphTown = s.town;

        speed = 1;
        dismiss();
        hud();
        sceneGame.init();
        play("open");
      }
      break;
    case "open":
      open();
      break;
    case "settings":
      settings();
      break;
    case "animate":
      animated = !animated;
      get("game").classList.toggle("noMotion", !animated);
      save();
      settings();
      break;
    case "sound":
      muted = !muted;
      if (!muted) audio.gesture();
      audio.update();
      if (!muted) play("sell");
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
sheet.addEventListener("change", (event) => {
  const select = event.target as HTMLSelectElement;
  if (select.dataset.filter === "Product") {
    product = Number(select.value);
    ledger(true);
    return;
  }
  if (select.dataset.filter === "Sort") orderBy = Number(select.value);
  else if (select.dataset.filter === "Origin") filter = Number(select.value);
  else return;
  if (page === "stock") stock();
  else trade();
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
    audio.gesture();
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
    audio.townSounds(s.town);
    sceneGame.step();
    if (s.elapsed >= duration) finish();
    if (get("time").textContent !== time(s.elapsed))
      get("time").textContent = time(s.elapsed);
    if (now - mark > 3000) {
      save();
      mark = now;
    }
  }
  if (!document.hidden) portScene?.frame(dt, speed, animated, sheet.open);
  requestAnimationFrame(tick);
}
window.addEventListener("pagehide", () => {
  save();
  audio.visibility(true);
});
window.addEventListener("pageshow", () => audio.visibility(document.hidden));
document.addEventListener("visibilitychange", () => {
  audio.visibility(document.hidden);
  if (document.hidden) save();
});
hud();
sceneGame.init(true);
sceneGame.step();
if (s.phase === "closed") closing();
requestAnimationFrame(tick);
