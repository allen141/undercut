import test from "node:test";
import assert from "node:assert/strict";
import {
  create,
  closeDay,
  travel,
  buy,
  market,
  wholesale,
  arrange,
  available,
  used,
  total,
  net,
  checkout,
  pickUp,
  chance,
  pickTable,
  capacity,
  time,
} from "../src/market.ts";
test("reserve stays in the shop and table swaps conserve inventory", () => {
  const s = create(),
    count = used(s);
  assert.equal(arrange(s, 0, 0, 0, 10), true);
  assert.equal(s.bag[0], 6);
  assert.equal(pickTable(s, 0), 1);
  assert.equal(arrange(s, 0, 3, 2, 14), false);
  assert.equal(arrange(s, 0, 3, 1, 14), true);
  assert.equal(used(s), count);
  assert.equal(total(s, 0), 6);
});
test("orders enforce both carrying and budget limits", () => {
  const s = create();
  assert.equal(used(s), 44);
  assert.equal(available(s, 0), 5);
  assert.equal(buy(s, 0, 6), false);
  assert.equal(buy(s, 0, 5), true);
  assert.equal(used(s), 59);
  assert.equal(s.cash, 300 - 5 * wholesale(s, 0));
  assert.equal(buy(s, 1, 1), true);
  assert.equal(used(s), capacity);
  assert.equal(available(s, 1), 0);
  s.cash = 0;
  s.bag[0] = 0;
  assert.equal(buy(s, 0, 1), false);
});
test("pickup and payment are distinct, and price locks at pickup", () => {
  const s = create();
  const b = pickUp(s, 0, 0, 0);
  assert.equal(s.cash, 300);
  assert.equal(s.tables[0].n, 4);
  arrange(s, 0, 0, 4, 35);
  assert.equal(checkout(s, b), true);
  assert.equal(checkout(s, b), false);
  assert.equal(s.cash, 307);
  assert.equal(net(s), 2);
  assert.equal(pickUp(s, 0, 0, 0), false);
  assert.equal(s.misses, 1);
});
test("closing settles shoppers and permits one move with unsold stock", () => {
  const s = create();
  assert.equal(travel(s, 2), false);
  assert.equal(market(s, 0, 4), 0);
  const price = market(s, 0, 0);
  pickUp(s, 0, 0, 0);
  closeDay(s);
  closeDay(s);

  assert.equal(s.cash, 299);
  assert.equal(s.records.length, 1);
  assert.equal(s.records[0].net, -6);
  assert.equal(travel(s, 4), true);
  assert.equal(travel(s, 3), false);
  assert.equal(s.tables[0].n, 4);
  assert.equal(s.seen[4], 2);
  assert.ok(market(s, 0, 4) > price);
  assert.equal(s.cash, 294);
  assert.equal(s.day, 2);
  assert.equal(market(s, 0, 0), price);
  assert.equal(s.takings, 0);
  assert.equal(s.history.length, 0);
  assert.equal(pickUp(s, 0, 0, 0), false);
});
test("saturation and overpricing lower demand, downtime restores it", () => {
  const s = create(),
    before = chance(s, 1);
  assert.ok(before > chance(s, 1, 29));
  for (let n = 0; n < 5; n++) checkout(s, pickUp(s, 1, 1, 0));
  assert.ok(before > chance(s, 1));
  closeDay(s);
  travel(s, 2);
  assert.equal(s.pressure[0][1], 0);
  assert.equal(time(0), "08:00");
  assert.equal(time(240), "20:00");
});
