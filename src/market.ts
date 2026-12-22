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
];
export const capacity = 60,
  limit = 10,
  duration = 240;
const blank = () => goods.map(() => 0);
export function create() {
  return {
    day: 1,
    town: 0,
    cash: 300,
    elapsed: 0,
    phase: "open" as "open" | "closed" | "prep",
    bag: [1, 2, 1, 1, 0, 0],
    cost: [5, 14, 15, 10, 0, 0],
    price: [7, 20, 22, 14, 18, 9],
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
    history: [] as { id: number; price: number; time: number }[],
    records: [] as { day: number; town: number; gross: number; net: number }[],
    pressure: towns.map(blank),
  };
}
export type State = ReturnType<typeof create>;
export const total = (s: State, id: number) =>
  s.bag[id] + s.tables.reduce((n, t) => n + (t.id === id ? t.n : 0), 0);
export const used = (s: State) =>
  goods.reduce((n, g, i) => n + g.size * total(s, i), 0);
export function market(s: State, id: number, town = s.town) {
  const last = s.seen[town];
  const base = goods[id].value[town];
  const seasonal =
    last <= 1
      ? 0
      : Math.round(Math.sin(last * 1.6 + id * 2.2 + town) * base * 0.115);
  return Math.max(2, base + seasonal);
}
export const wholesale = (s: State, i: number) =>
  Math.max(
    1,
    Math.floor(market(s, i) * (goods[i].home === s.town ? 0.67 : 0.79)),
  );
export const supply = (s: State, i: number) =>
  (goods[i].home === s.town ? 15 : 6) - s.bought[i];
export function available(s: State, id: number) {
  return Math.min(
    supply(s, id),
    Math.floor(s.cash / wholesale(s, id)),
    Math.floor((capacity - used(s)) / goods[id].size),
  );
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
    n > s.bag[id] + (old.id === id ? old.n : 0)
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
    return false;
  }
  const basket = { id, price: s.price[id], cost: s.cost[id] };
  t.n--;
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
  s.history.unshift({ id, price, time: s.elapsed });
  s.pressure[s.town][id]++;
  return true;
}
export const net = (s: State) => Math.round(s.takings - s.expenses);
export function closeDay(s: State) {
  if (s.phase !== "open") return;
  for (const b of [...s.baskets]) checkout(s, b);
  s.phase = "closed";
  s.records.unshift({
    day: s.day,
    town: s.town,
    gross: s.takings,
    net: net(s),
  });
  s.records.length = Math.min(20, s.records.length);
}
export function travel(s: State, town: number) {
  if (s.phase !== "closed" || !towns[town]) return false;
  s.day++;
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
