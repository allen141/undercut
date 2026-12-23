import test from "node:test";
import assert from "node:assert/strict";
import {
  create,
  restore,
  discount,
  dispatch,
  used,
  free,
  total,
  room,
  upgrade,
  finance,
  market,
  wholesale,
  travel,
  closeDay,
  arrange,
  checkout,
  pickUp,
  goods,
  towns,
  setReserve,
  buy,
  supply,
} from "../src/market.ts";
function next(s, t) {
  closeDay(s);
  assert.ok(travel(s, t));
  s.phase = "open";
}
test("five specialties per region and five price bands per good", () => {
  assert.equal(goods.length, 25);
  for (const [t] of towns.entries())
    assert.equal(goods.filter((g) => g.home === t).length, 5);
  for (const g of goods) {
    assert.equal(g.value.length, 5);
    assert.equal(g.value[g.home], Math.min(...g.value));
  }
});
test("demo save can be extended without moving or revaluing existing stock", () => {
  const s = create();
  s.bag[0] = 4;
  s.cash = 150;
  const old = Object.fromEntries(
    Object.entries(s).filter(
      ([k]) =>
        ![
          "version",
          "debt",
          "visits",
          "stamps",
          "loan",
          "reserve",
          "auto",
          "reputation",
        ].includes(k),
    ),
  );
  for (const k of ["price", "cost", "bag", "sold", "bought"])
    old[k] = old[k].slice(0, 6);
  old.pressure = old.pressure.map((a) => a.slice(0, 6));
  const u = restore(old);
  assert.equal(u.cash, 150);
  assert.equal(u.price.length, 25);
  assert.equal(used(u), 53);
  assert.equal(u.debt, 600);
  assert.deepEqual(u.tables, s.tables);
  assert.equal(u.bag[0], 4);
  assert.ok(market(u, 24) > 0);
});
test("reserved quantity stays locked through automatic restock, swaps, arrival and release", () => {
  const s = create();
  assert.ok(setReserve(s, 0, 3));
  assert.equal(s.tables[0].n, 3);
  assert.ok(!arrange(s, 0, 0, 6, 15));
  assert.ok(arrange(s, 0, 0, 2, 7));
  s.auto[0] = true;
  assert.equal(free(s, 0), 1);
  for (let i = 0; i < 3; i++) {
    const b = pickUp(s, 0, 0, 0);
    assert.ok(b);
    checkout(s, b);
    assert.equal(s.tables[0].n, Math.min(2, 2 - i));
  }
  assert.equal(total(s, 0), 3);
  next(s, 4);
  assert.equal(free(s, 0), 0);
  assert.ok(setReserve(s, 0, 0));
  assert.ok(arrange(s, 0, 0, 3, market(s, 0)));
  assert.ok(checkout(s, pickUp(s, 0, 0, 0)));
  assert.ok(s.stamps[0]);
  assert.equal(s.history[0].cost, 5);
});
test("newspaper events affect price and stock, and never refresh distant quotes", () => {
  const s = create();
  next(s, 4);
  const frost = market(s, 0);
  assert.ok(frost > 22);
  assert.equal(supply(s, 0), 3);
  next(s, 0);
  assert.equal(supply(s, 0), 7);
  assert.ok(dispatch(s.day, 0).headline);
  assert.ok(market(s, 0) > 7);
  next(s, 0);
  next(s, 0);
  assert.equal(market(s, 0, 4), frost);
  next(s, 4);
  assert.ok(market(s, 0) < frost);
  assert.equal(s.visits[4].length, 2);
});
test("discounts, repayments, storage upgrades and fallback credit conserve cash", () => {
  const s = create();
  const before = wholesale(s, 2);
  for (let i = 0; i < 5; i++) checkout(s, pickUp(s, 1, 1, 0));
  assert.equal(discount(s), 3);
  assert.ok(wholesale(s, 2) < before);
  assert.ok(upgrade(s));
  assert.equal(room(s), 80);
  assert.equal(s.cash, 240);
  assert.ok(finance(s, "pay", 200));
  assert.equal(s.debt, 400);
  assert.ok(finance(s, "borrow", 100));
  assert.ok(!finance(s, "borrow", 100));
  assert.equal(s.loan, 105);
  assert.ok(finance(s, "clear", 105));
  assert.equal(s.cash, 35);
  assert.ok(!finance(s, "pay", 36));
  assert.ok(buy(s, 0, 5));
  const paid = s.orders[0];
  next(s, 0);
  assert.deepEqual(s.records[0].orders, [paid]);
  assert.equal(s.cash, 7);
});
test("all 25 products survive a full regional circuit and sales continue after the story", () => {
  const s = create();
  s.cash = 2500;
  for (const t of [0, 1, 2, 3, 4]) {
    if (t !== 0) next(s, t);
    for (const [i, g] of goods.entries()) {
      if (g.home !== t) continue;
      assert.ok(buy(s, i, 1));
      assert.ok(arrange(s, 0, i, 1, market(s, i)));
      assert.ok(checkout(s, pickUp(s, 0, i, 0)));
    }
  }
  for (const [i, g] of goods.entries()) {
    if (i === 0 || g.home === s.town) next(s, (s.town + 1) % 5);
    assert.ok(buy(s, i, 1));
    assert.ok(arrange(s, 0, i, 1, market(s, i)));
    assert.ok(checkout(s, pickUp(s, 0, i, 0)));
  }
  assert.ok(s.stamps.every(Boolean));
  assert.ok(finance(s, "pay", 600));
  next(s, 3);
  assert.ok(buy(s, 1, 1));
});
test("an empty shop can borrow even if upkeep is outstanding", () => {
  const s = create();
  s.bag.fill(0);
  s.tables.forEach((t) => (t.n = 0));
  s.cash = 0;
  next(s, 0);
  assert.equal(s.loan, 8);
  assert.ok(finance(s, "borrow", 100));
  assert.equal(s.loan, 113);
  assert.ok(!finance(s, "borrow", 100));
  assert.ok(buy(s, 0, 1));
});

test("local scarcity survives reload, changes the next quote and fades away from town", () => {
  const s = create(),
    control = create();
  delete s.local;
  const old = restore(s);
  assert.equal(market(old, 0), 7);
  assert.ok(buy(old, 0, 5));
  closeDay(old);
  closeDay(old);
  const resumed = restore(JSON.parse(JSON.stringify(old)));
  assert.equal(resumed.records[0].shifts[0], 30);
  assert.ok(travel(resumed, 0));
  next(control, 0);
  assert.ok(market(resumed, 0) > market(control, 0));
  assert.ok(supply(resumed, 0) < supply(control, 0));
  resumed.phase = "open";
  next(resumed, 1);
  assert.equal(resumed.local.shifts[0][0], 18);
  assert.equal(resumed.local.shifts[1][0], 0);
  assert.equal(resumed.records[1].shifts[0], 30);
  for (let i = 0; i < 8; i++) next(resumed, 1);
  assert.equal(resumed.local.shifts[0][0], 0);
});

test("closing checks out the last delivery and ends only the current frost", () => {
  const s = create();
  next(s, 4);
  assert.ok(pickUp(s, 0, 0, 0));
  closeDay(s);
  assert.equal(s.records[0].shifts[0], -6);
  assert.match(s.records[0].resolvedEvent, /Frost/);
  assert.equal(dispatch(3, 4, s.local), undefined);
  assert.ok(dispatch(3, 0, s.local));
  assert.ok(dispatch(21, 4, s.local));
  assert.ok(travel(s, 4));
  assert.ok(supply(s, 0) >= 6);
});

test("two net purchases clear a harvest surplus but one keeps it active", () => {
  for (const units of [1, 2]) {
    const s = create();
    for (let day = 2; day <= 5; day++) next(s, 2);
    assert.ok(buy(s, 13, units));
    closeDay(s);
    assert.equal(Boolean(dispatch(6, 2, s.local)), units === 1);
  }
});
