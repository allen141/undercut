// Each price vector is indexed by town. Values are in crowns.
export const towns = [
  {
    name: "Cinderwick",
    industry: "Elemental foundries",
    tip: "Foundry hands buy tonics and wardcloth.",
  },
  {
    name: "Mirehaven",
    industry: "Spirit fishing",
    tip: "Shipwrights pay well for iron tools.",
  },
  {
    name: "Thornmere",
    industry: "Botanical alchemy",
    tip: "Greenhouses need iron tools and crystals.",
  },
  {
    name: "Gloamford",
    industry: "Dream weaving",
    tip: "The looms run on ghost oil and crystals.",
  },
  {
    name: "Highvault",
    industry: "Gravity mining",
    tip: "Cold nights drive up the price of heatstones.",
  },
];
export const goods = [
  { name: "Heatstone", size: 3, home: 0, value: [7, 12, 10, 13, 22] },
  { name: "Healing Tonic", size: 1, home: 2, value: [20, 18, 8, 14, 17] },
  { name: "Wardcloth", size: 2, home: 3, value: [22, 16, 12, 9, 21] },
  { name: "Ghost Oil", size: 2, home: 1, value: [14, 7, 12, 21, 16] },
  { name: "Raw Crystal", size: 3, home: 4, value: [18, 15, 18, 22, 8] },
  { name: "Iron Tools", size: 2, home: 0, value: [9, 19, 17, 13, 14] },
  { name: "Brass Fittings", size: 2, home: 0, value: [6, 14, 12, 17, 16] },
  { name: "Ember Cores", size: 3, home: 0, value: [13, 21, 15, 26, 30] },
  { name: "Fireglass", size: 2, home: 0, value: [11, 15, 24, 21, 18] },
  { name: "Salt Fish", size: 2, home: 1, value: [15, 5, 9, 12, 18] },
  { name: "Sea Salt", size: 1, home: 1, value: [8, 4, 12, 7, 9] },
  { name: "Pearl Essence", size: 1, home: 1, value: [22, 14, 29, 24, 19] },
  { name: "Siren Ink", size: 1, home: 1, value: [13, 8, 16, 23, 17] },
  { name: "Rare Flowers", size: 1, home: 2, value: [13, 11, 4, 18, 12] },
  { name: "Dreamroot", size: 1, home: 2, value: [18, 15, 9, 23, 14] },
  { name: "Sunfruit", size: 1, home: 2, value: [11, 12, 5, 9, 15] },
  { name: "Living Timber", size: 4, home: 2, value: [22, 28, 12, 18, 24] },
  { name: "Spellrope", size: 2, home: 3, value: [12, 20, 10, 6, 14] },
  { name: "Dreamsilk", size: 2, home: 3, value: [25, 20, 23, 12, 22] },
  { name: "Memory Thread", size: 1, home: 3, value: [14, 22, 19, 9, 15] },
  { name: "Whisper Velvet", size: 3, home: 3, value: [28, 21, 23, 14, 32] },
  { name: "Gravity Shards", size: 2, home: 4, value: [24, 27, 18, 21, 12] },
  { name: "Enchanted Glass", size: 2, home: 4, value: [13, 10, 21, 12, 6] },
  { name: "Frost Quartz", size: 2, home: 4, value: [25, 12, 18, 20, 9] },
  { name: "Sky Iron", size: 4, home: 4, value: [36, 25, 17, 23, 14] },
];
export const capacity = 60,
  limit = 10,
  duration = 240;
const blank = () => goods.map(() => 0);

export const inheritance = 600,
  upkeep = 8,
  passage = 5;
export const improvements = [
  { name: "Oak trunks", price: 160, extra: 20 },
  { name: "Folding shelves", price: 340, extra: 30 },
  { name: "Pocket storeroom", price: 650, extra: 50 },
];
const events = [
  {
    town: 4,
    headline: "Frost closes the north pass",
    text: "The mines are buying heatstones and wardcloth to keep the night crews warm.",
    items: [0, 2],
    factor: 1.35,
    sky: "Hard frost",
  },
  {
    town: 0,
    headline: "A furnace falls silent",
    text: "A broken binding has cut the supply of heatstones and ember cores.",
    items: [0, 7],
    factor: 1.5,
    sky: "Ashfall",
  },
  {
    town: 2,
    headline: "The glasshouses overflow",
    text: "An extra harvest has flooded the stalls with flowers, dreamroot and sunfruit.",
    items: [13, 14, 15],
    factor: 0.68,
    sky: "Sunshine",
  },
  {
    town: 3,
    headline: "Masks for the mill festival",
    text: "Tailors compete for dreamsilk, velvet and siren ink before the masked ball.",
    items: [18, 20, 12],
    factor: 1.4,
    sky: "Twilight",
  },
  {
    town: 1,
    headline: "The fleet misses the tide",
    text: "The salt sheds are down to their last barrels of fish and sea salt.",
    items: [9, 10],
    factor: 1.45,
    sky: "Heavy fog",
  },
  {
    town: 4,
    headline: "A new lode in the east",
    text: "A seam of quartz and sky iron brings extra wagons to the market.",
    items: [23, 24, 4],
    factor: 0.73,
    sky: "Clear skies",
  },
  {
    town: 0,
    headline: "A rush of orders",
    text: "Foundry crews need sky iron and frost quartz for a new cooling chamber.",
    items: [24, 23],
    factor: 1.32,
    sky: "Haze",
  },
  {
    town: 2,
    headline: "The roots break through",
    text: "The apothecaries need enchanted glass and iron tools to rebuild the conservatory.",
    items: [22, 5],
    factor: 1.38,
    sky: "Warm rain",
  },
  {
    town: 1,
    headline: "New keels on the slips",
    text: "Shipwrights are looking for timber, spellrope and brass fittings.",
    items: [16, 17, 6],
    factor: 1.36,
    sky: "Sea wind",
  },
  {
    town: 3,
    headline: "The looms race ahead",
    text: "Extra shifts have doubled the supply of wardcloth and memory thread.",
    items: [2, 19],
    factor: 0.72,
    sky: "Drizzle",
  },
];
// A second dispatch starts as the previous one expires. The same forecast
// is used by the newspaper, destination map, market and supplier.
type LocalMarkets = { shifts: number[][]; resolved: number[] };
export function dispatch(day: number, town: number, local?: LocalMarkets) {
  const index = Math.floor((day - 1) / 2);
  return [index, index - 1]
    .filter((i) => i >= 0 && day <= 2 * i + 3)
    .map((i) => ({ ...events[i % events.length], ends: i * 2 + 3 }))
    .find((e) => e.town === town && e.ends !== local?.resolved[town]);
}
export function weather(day: number, town: number, local?: LocalMarkets) {
  return (
    dispatch(day, town, local)?.sky ??
    [
      ["Haze", "Breezy", "Sunshine"],
      ["Fog", "Showers", "Sea wind"],
      ["Sunshine", "Warm rain", "Light mist"],
      ["Drizzle", "Twilight", "Cloudy"],
      ["Snow", "Clear skies", "High wind"],
    ][town][(day + town) % 3]
  );
}
function impact(day: number, town: number, id: number, local?: LocalMarkets) {
  const news = dispatch(day, town, local);
  return news?.items.includes(id) ? news.factor : 1;
}
function quote(day: number, town: number, id: number, local?: LocalMarkets) {
  const base = goods[id].value[town];
  const seasonal =
    day <= 1 ? 1 : 1 + Math.sin(day * 1.6 + id * 2.2 + town) * 0.115;
  const scarcity = (local?.shifts[town][id] ?? 0) / 100;
  return Math.max(
    2,
    Math.round(base * seasonal * impact(day, town, id, local) * (1 + scarcity)),
  );
}
const series = (day: number, town: number, local?: LocalMarkets) => ({
  day,
  values: goods.map((_, i) => quote(day, town, i, local)),
});
export type Receipt = {
  id: number;
  price: number;
  time: number;
  cost?: number;
};
export type RecordDay = {
  day: number;
  town: number;
  gross: number;
  net: number;
  missed?: number[];
  sales?: Receipt[];
  orders?: Order[];
  fees?: number;
  shifts?: number[];
  resolvedEvent?: string;
};
type Order = { id: number; n: number; price: number };
function initial() {
  return {
    version: 2,
    day: 1,
    town: 0,
    cash: 300,
    elapsed: 0,
    phase: "open" as "open" | "closed" | "prep",
    bag: [1, 2, 1, 1, 0, 0, ...blank().slice(6)],
    cost: [5, 14, 15, 10, 0, 0, ...blank().slice(6)],
    price: series(1, 0).values,
    tables: [
      { id: 0, n: 5 },
      { id: 1, n: 8 },
      { id: 2, n: 6 },
    ],
    bought: blank(),
    sold: blank(),
    takings: 0,
    spent: 0,
    expenses: 0,
    misses: 0,
    seen: [1, 0, 0, 0, 0],
    baskets: [] as Basket[],
    history: [] as Receipt[],
    records: [] as RecordDay[],
    pressure: towns.map(blank),
    local: { shifts: towns.map(blank), resolved: towns.map(() => 0) },
    reserve: blank(),
    auto: [false, false, false],
    missed: blank(),
    orders: [] as Order[],
    reputation: towns.map(() => 0),
    visits: towns.map((_, i) =>
      i ? ([] as ReturnType<typeof series>[]) : [series(1, 0)],
    ),
    tier: 0,
    debt: inheritance,
    loan: 0,
    fees: 0,
    stamps: towns.map(() => false),
    read: 0,
  };
}
export function create() {
  return initial();
}
export function restore(old: State) {
  const state = { ...initial(), ...old };
  if (!old.version) {
    for (const record of old.records)
      state.reputation[record.town] += record.sales?.length ?? 0;
    state.reputation[old.town] += old.history.length;
    for (const k of ["bag", "cost", "price", "sold", "bought"] as const) {
      state[k] = goods.map(
        (_, i) =>
          old[k][i] ?? (k === "price" ? quote(old.day, old.town, i) : 0),
      );
    }
    state.pressure = towns.map((_, t) =>
      goods.map((_, i) => old.pressure[t]?.[i] ?? 0),
    );
    state.visits = old.seen.map((d, t) => (d ? [series(d, t)] : []));
  }
  return state;
}
export type State = ReturnType<typeof create>;
export const total = (s: State, id: number) =>
  s.bag[id] + s.tables.reduce((n, t) => n + (t.id === id ? t.n : 0), 0);
export const used = (s: State) =>
  goods.reduce((n, g, i) => n + g.size * total(s, i), 0);

export function market(s: State, id: number, town = s.town) {
  const last = s.visits[town].at(-1);
  return last?.values[id] ?? 0;
}
export const room = (s: State) =>
  capacity + improvements.slice(0, s.tier).reduce((n, g) => n + g.extra, 0);
export const discount = (s: State, t = s.town) =>
  Math.min(12, Math.floor(s.reputation[t] / 5) * 3);
export const wholesale = (s: State, i: number) =>
  Math.max(
    1,
    Math.floor(
      market(s, i) *
        (goods[i].home === s.town ? 0.67 : 0.79) *
        (1 - discount(s) / 100),
    ),
  );
export function supply(s: State, i: number) {
  const change = impact(s.day, s.town, i, s.local);
  const quantity = goods[i].home === s.town ? 15 : 6;
  return Math.max(
    0,
    Math.floor(
      quantity *
        (change < 1 ? 2 : change > 1 ? 0.5 : 1) *
        (1 - s.local.shifts[s.town][i] / 100),
    ) - s.bought[i],
  );
}
export function available(s: State, id: number) {
  return Math.max(
    0,
    Math.min(
      supply(s, id),
      Math.floor(s.cash / wholesale(s, id)),
      Math.floor((room(s) - used(s)) / goods[id].size),
    ),
  );
}
export function upgrade(s: State) {
  const offer = improvements[s.tier];
  if (!offer || s.cash < offer.price || s.phase === "closed") return false;
  s.cash -= offer.price;
  s.tier++;
  return true;
}
// An empty shop with no working capital can always restart, even if
// unattended closing fees have already been added to the credit balance.
export const rescue = (s: State) => !used(s) && !s.baskets.length && s.cash < 8;
export function finance(
  s: State,
  action: "borrow" | "pay" | "clear",
  n: number,
) {
  if (action === "borrow") {
    if (s.cash >= 75 || (s.loan > 0 && !rescue(s))) return false;
    s.cash += 100;
    s.loan += 105;
    return true;
  }
  const field = action === "pay" ? "debt" : "loan";
  if (!Number.isInteger(n) || n <= 0 || n > Math.min(s.cash, s[field]))
    return false;
  s.cash -= n;
  s[field] -= n;
  return true;
}
export function setReserve(s: State, id: number, amount: number) {
  if (
    !goods[id] ||
    s.phase === "closed" ||
    !Number.isInteger(amount) ||
    amount < 0 ||
    amount > total(s, id)
  )
    return false;
  for (const t of s.tables) {
    if (t.id !== id || s.bag[id] >= amount) continue;
    const moved = Math.min(t.n, amount - s.bag[id]);
    t.n -= moved;
    s.bag[id] += moved;
  }
  s.reserve[id] = amount;
  return true;
}
export const free = (s: State, i: number) => s.bag[i] - s.reserve[i];
function refill(s: State, index: number) {
  const t = s.tables[index];
  if (s.auto[index] && free(s, t.id) > 0 && t.n < limit) {
    t.n++;
    s.bag[t.id]--;
  }
}
export function buy(s: State, id: number, n: number) {
  if (
    s.phase === "closed" ||
    !Number.isInteger(n) ||
    n <= 0 ||
    n > available(s, id)
  )
    return false;
  const amount = n * wholesale(s, id),
    held = total(s, id);
  s.cost[id] = (held * s.cost[id] + amount) / (held + n);
  s.bag[id] += n;
  s.cash -= amount;
  s.spent += amount;
  s.bought[id] += n;
  s.orders.unshift({ id, n, price: amount / n });
  return true;
}
// Editing is atomic. Goods removed from the display go back into reserved stock.
export function arrange(
  s: State,
  index: number,
  id: number,
  n: number,
  p: number,
) {
  const old = s.tables[index];
  if (
    !old ||
    !goods[id] ||
    s.phase === "closed" ||
    ![n, p].every(Number.isInteger) ||
    n < 0 ||
    n > limit ||
    p < 1 ||
    p > 99 ||
    n > free(s, id) + (old.id === id ? old.n : 0)
  )
    return false;
  s.bag[old.id] += old.n;
  s.bag[id] -= n;
  s.tables[index] = { id, n };
  s.price[id] = p;
  return true;
}
export function chance(s: State, id: number, price = s.price[id]) {
  const ratio = price / market(s, id);
  return Math.min(
    1,
    Math.max(
      0,
      1.06 - Math.max(0, ratio - 0.9) * 0.92 - s.pressure[s.town][id] * 0.026,
    ),
  );
}
export function pickTable(s: State, random = Math.random()) {
  const weights = s.tables.map((t) => (t.n ? 0.4 + market(s, t.id) / 15 : 0));
  let r = random * weights.reduce((a, b) => a + b, 0);
  return weights.findIndex((w) => (r -= w) < 0);
}
export type Basket = { id: number; price: number; cost: number };
export function pickUp(
  s: State,
  index: number,
  id: number,
  roll = Math.random(),
) {
  if (s.phase !== "open") return false;
  const t = s.tables[index];
  if (!t || !t.n || t.id !== id || roll >= chance(s, id)) {
    s.misses++;
    s.missed[id]++;
    return false;
  }
  const basket = { id, price: s.price[id], cost: s.cost[id] };
  t.n--;
  refill(s, index);
  s.baskets.push(basket);
  return basket;
}
export function checkout(s: State, basket: Basket) {
  const index = s.baskets.indexOf(basket);
  if (index === -1) return false;
  s.baskets.splice(index, 1);
  const { id, price, cost } = basket;
  s.sold[id]++;
  s.takings += price;
  s.cash += price;
  s.expenses += cost;
  s.history.unshift({ id, price, time: s.elapsed, cost });
  s.reputation[s.town]++;
  if (goods[id].home !== s.town) s.stamps[goods[id].home] = true;
  s.pressure[s.town][id]++;
  return true;
}
export const net = (s: State) => Math.round(s.takings - s.expenses - s.fees);
// Keep local scarcity separate from the existing customer fatigue counter.
// Settle after the last basket so an item only counts once it has been paid for.
function settleMarkets(s: State) {
  const netBought = s.bought.map((n, i) => n - s.sold[i]);
  const event = dispatch(s.day, s.town, s.local);
  let resolvedEvent: string | undefined;
  if (event && event.ends > s.day) {
    const flow = event.items.reduce((sum, i) => sum + netBought[i], 0);
    if (event.factor > 1 ? flow <= -1 : flow >= 2) {
      s.local.resolved[s.town] = event.ends;
      resolvedEvent = event.headline;
    }
  }
  s.local.shifts = s.local.shifts.map((values, town) =>
    values.map((prior, i) => {
      const trade = town === s.town ? netBought[i] : 0;
      const shift = Math.trunc(prior * 0.6) + 6 * trade;
      return Math.max(-30, Math.min(30, shift));
    }),
  );
  return { shifts: [...s.local.shifts[s.town]], resolvedEvent };
}

export function closeDay(s: State) {
  if (s.phase !== "open") return;
  for (const b of [...s.baskets]) checkout(s, b);
  s.phase = "closed";
  const paid = Math.min(s.cash, upkeep);
  s.cash -= paid;
  s.loan += upkeep - paid;
  s.fees += upkeep;
  s.records.unshift({
    ...settleMarkets(s),
    day: s.day,
    town: s.town,
    gross: s.takings,
    net: net(s),
    sales: s.history,
    orders: s.orders,
    missed: s.missed,
    fees: s.fees,
  });
  s.records.length = Math.min(90, s.records.length);
}
export function travel(s: State, town: number) {
  if (s.phase !== "closed" || !towns[town]) return false;
  const fee = town === s.town ? 0 : passage;
  if (s.cash < fee) return false;
  s.cash -= fee;
  s.fees = fee;
  s.day++;
  s.visits[town].push(series(s.day, town, s.local));
  if (s.visits[town].length > 60) s.visits[town].shift();
  s.town = town;
  s.seen[town] = s.day;
  s.phase = "prep";
  s.pressure = s.pressure.map((p, j) =>
    p.map((n) => Math.max(0, n - (town === j ? 3 : 6))),
  );
  s.elapsed = s.takings = s.expenses = s.spent = s.misses = 0;
  s.sold = blank();
  s.bought = blank();
  s.history = [];
  s.orders = [];
  s.missed = blank();
  return true;
}
export const time = (e: number) => {
  const m = Math.floor((e * 720) / duration);
  return (
    (8 + Math.floor(m / 60)).toString().padStart(2, "0") +
    ":" +
    (m % 60).toString().padStart(2, "0")
  );
};
