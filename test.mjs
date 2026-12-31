import { strict as assert } from "node:assert";
import {
  move,
  newPlayer,
  newZone,
  advance,
  readZone,
  supply,
  LIMIT,
  SIX,
  ZERO,
  TICK,
} from "./public/rules.mjs";
const t = ZERO - 1000 * 3600;
let p = newPlayer(1),
  a = newZone(t);
const act = (op, id, n, at = t) => move(p, a, { op, id, n }, at);
assert.equal(act("pack").reward.length, 10);
assert.equal(p.gold, 12);
assert.throws(() => act("pack", 0, 1, t + 179999));
act("pack", 0, 1, t + 180000);
assert.equal(p.gold, 24);
act("rare", 13);
assert.throws(() => act("rare", 13, 1, t + 599999));
act("rare", 1, 1, t + 600000);
p.gold = 2 * LIMIT + 10;
act("give", null, 2 * LIMIT + 5);
assert.equal(a.shots, 2);
assert.equal(a.gold, 5);
assert.equal(p.gold, 5);
assert.throws(() => act("give", null, -1));
assert.throws(() => act("buy", 1));
assert.throws(() => act("play", 10, 999));
p.bag[13] = SIX + 1;
act("play", 13, SIX + 1);
assert.equal(a.show, t + 180000);
assert.equal(a.six, 1);
p.bag[7] = 5;
act("play", 7, 5);
advance(a, t + TICK);
assert(supply(a).attack < supply(a).power);
p.bag[0] = 5;
p.bag[4] = 1;
act("play", 0, 5);
act("play", 4, 1);
assert.equal(supply(a).power, supply(a).attack);
for (let i = 0; i < 7; i++) {
  assert(readZone(a, i, ZERO - 1).defence < 100);
  assert.equal(readZone(a, i, ZERO).defence, 100);
  assert.equal(readZone(a, i, ZERO).invasion, 0);
}
for (let j = 0; j < 100; j++) {
  const raw = newZone(t);
  raw.u = raw.u.map(() => Math.floor(Math.random() * 11));
  raw.food = j % 60;
  const fast = advance(structuredClone(raw), t + 255 * TICK);
  for (let i = 1; i <= 255; i++) advance(raw, t + i * TICK);
  assert.deepEqual(raw, fast);
}
console.log(
  "PASS: rewards, timers, prices, spending, supply, offline simulation, midnight",
);
