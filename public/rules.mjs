// Time in UTC milliseconds. All players share the same Beijing midnight.
export const ZERO = Date.parse("2027-01-01T00:00:00+08:00");
export const names = [
  "亚洲",
  "欧洲",
  "非洲",
  "北美洲",
  "南美洲",
  "大洋洲",
  "南极洲",
];
export const categories = ["生产", "建造", "进攻", "效果"];
export const cards = [
  ["奶蛙", 0, 28, "进店打工，每班产 4 份奶屎。"],
  ["奶粉", 0, 25, "进店打工，每班产 3 份奶屎。"],
  ["奶鸡", 0, 35, "每班下蛋，折合 5 份奶屎。"],
  ["奶蛋", 0, 15, "直接为本洲补充 30 份储备粮。"],
  ["小奶蛙", 1, 30, "扩建 67 餐厅，新开 3 个工位。"],
  ["奶鼠", 1, 22, "建造粮仓，容量增加 100 份。"],
  ["奶豆", 1, 38, "改造厨房，基础产量永久增加 10%。"],
  ["奶狗", 2, 30, "攻击 12，每班吃 3 份奶屎。"],
  ["奶猫", 2, 22, "攻击 7，每班吃 1 份奶屎。"],
  ["奶兔", 2, 38, "攻击 20，每班吃 5 份奶屎。"],
  ["奶鱼", 2, 32, "攻击 14，每班吃 3 份奶屎。"],
  ["奶屎", 3, 30, "出售一份精装奶屎，获得 16 金币。"],
  ["豆奶", 3, 60, "开张大吉，获得 36 金币。"],
  ["67", 3, 67, "获得 6 金币，当前洲 Six Seven +1。"],
];
export const LIMIT = 670,
  SIX = 67,
  TICK = 10000;
export const newPlayer = (z) => ({
  z,
  gold: 0,
  bag: cards.map(() => 0),
  normal: 0,
  rare: 0,
  spent: 0,
  given: 0,
});
export const newZone = (t) => ({
  t,
  u: cards.map(() => 0),
  food: 10,
  damage: 0,
  gold: 0,
  shots: 0,
  six: 0,
  show: 0,
  blast: 0,
  plays: 0,
  last: [],
});
export function supply(a) {
  const [frog, pink, chick, , build, bin, chef, dog, cat, bunny, fish] = a.u;
  const xp = frog + pink + chick + build * 3 + bin + chef * 2;
  const level = 1 + Math.floor(Math.log2(1 + xp / 5));
  const seats = 3 + build * 3 + level - 1,
    workers = frog + pink + chick;
  const working = Math.min(seats, workers),
    cap = 60 + bin * 100 + (level - 1) * 30;
  const output = Math.floor(
    (((frog * 4 + pink * 3 + chick * 5) * working) / Math.max(1, workers)) *
      (1 + 0.1 * chef + 0.08 * (level - 1)) +
      1e-7,
  );
  const need = dog * 3 + cat + bunny * 5 + fish * 3;
  const power = dog * 12 + cat * 7 + bunny * 20 + fish * 14;
  const full = need ? Math.min(1, (a.food + output) / need) : 1;
  return {
    level,
    seats,
    workers,
    working,
    cap,
    output,
    need,
    power,
    attack: Math.round(power * (0.25 + 0.75 * full)),
    units: dog + cat + bunny + fish,
    xp,
    next: 5 * (2 ** level - 1),
  };
}
// Integrate skipped ticks exactly. No timers or server processes run between requests.
export function advance(a, t) {
  const n = Math.floor((t - a.t) / TICK);
  if (n < 1) return a;
  const { cap, output, need, power } = supply(a);
  const diff = need - output;
  let damage = power * n;
  if (diff > 0) {
    const fed = Math.min(n, Math.floor(a.food / diff)),
      rest = n - fed;
    if (rest)
      damage =
        power * fed +
        Math.round(
          power * (0.25 + (0.75 * (output + a.food - fed * diff)) / need),
        ) +
        (rest - 1) * Math.round(power * (0.25 + (0.75 * output) / need));
  }
  a.damage += damage;
  a.t += n * TICK;
  a.food = Math.max(0, Math.min(cap, a.food - diff * n));
  return a;
}
const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export function readZone(a, i, t) {
  const d = supply(a),
    left = ZERO - t;
  const actual = a.damage + d.attack * 9;
  const time = clamp(1 - left / 600000, 0, 1);
  const defence =
    left <= 0
      ? 100
      : Math.min(
          99.9,
          Math.round(
            ((94 * actual) / (actual + 2300) +
              time ** 2 * 100 * (1 - (0.94 * actual) / (actual + 2300))) *
              10,
          ) / 10,
        );
  const wave =
    Math.sin(t / 51000 + 2.35 * i) + Math.cos(t / 19000 + i * 0.85) * 0.5;
  const phase = clamp(1 - left / 21600000, 0, 1);
  const impact = a.shots ? Math.max(0, 1 - (t - a.blast) / 90000) * 20 : 0;
  const invasion =
    left <= 0
      ? 0
      : Math.round(
          10 *
            clamp(
              (0.77 * defence +
                11 +
                phase * 13 +
                wave * 7 +
                (d.attack < d.power ? 4 : 0) -
                impact) *
                (1 - 0.46 * time ** 5),
              1,
              99.8,
            ),
        ) / 10;
  return { ...a, ...d, defence, invasion };
}
function random(n) {
  return crypto.getRandomValues(new Uint32Array(1))[0] % n;
}
const pot = [
  0, 0, 0, 1, 1, 1, 2, 3, 3, 4, 4, 5, 6, 7, 7, 7, 8, 8, 9, 10, 11, 11, 12, 13,
  13,
];
export class GameError extends Error {}
function requireThat(check, msg) {
  if (!check) throw new GameError(msg);
}
export function move(p, a, input, t) {
  let { op, id, n = 1 } = input;
  let reward = [],
    note = "",
    log = "",
    air = 0;
  const valid = Number.isInteger(id) && id >= 0 && id < cards.length;
  const integer = Number.isSafeInteger(n) && n > 0 && n <= 100000;
  const buy = (cost) => {
    requireThat(p.gold >= cost, "金币不够");
    p.gold -= cost;
  };
  const add = (i) => {
    p.bag[i]++;
    reward.push(i);
  };
  if (op === "join") {
    requireThat(Number.isInteger(id) && names[id], "先选一个洲");
    p.z = id;
  } else if (op === "pack") {
    requireThat(t >= p.normal, "普通卡包冷却中");
    p.normal = t + 180000;
    p.gold += 12;
    add([0, 1, 2][random(3)]);
    add(4 + random(3));
    add(7 + random(4));
    for (let j = 0; j < 7; j++) add(pot[random(pot.length)]);
    note = "普通包 · 金币 +12";
  } else if (op === "rare") {
    requireThat(valid && t >= p.rare, "自选卡包还没准备好");
    p.rare = t + 600000;
    add(id);
    note = "高级自选";
  } else if (op === "buy") {
    requireThat(valid, "请选择卡牌");
    buy(cards[id][2]);
    add(id);
    note = "兑换成功";
  } else if (op === "spin") {
    buy(12);
    const v = random(100);
    if (v < 6) {
      p.gold += 67;
      note = "大奖 · 金币 +67";
    } else if (v < 26) {
      p.gold += 18;
      note = "好运 · 金币 +18";
    } else {
      add(pot[random(pot.length)]);
      if (v < 40) add(pot[random(pot.length)]);
      note = reward.length === 2 ? "双卡暴击" : "抽中卡牌";
    }
  } else if (op === "give") {
    requireThat(integer, "请输入正整数");
    buy(n);
    p.given += n;
    a.gold += n;
    air = Math.floor(a.gold / LIMIT);
    if (air) {
      a.gold %= LIMIT;
      a.shots += air;
      a.blast = t;
      a.damage += air * 1800;
    }
    log = air ? "奶屎空袭 ×" + air : "充公 " + n + " 金币";
  } else if (op === "play") {
    requireThat(valid && integer && p.bag[id] >= n, "卡牌不足");
    if (id === 3) requireThat(supply(a).cap > a.food, "粮仓已满");
    p.bag[id] -= n;
    p.spent += n;
    a.u[id] += n;
    a.plays += n;
    if (id === 3) a.food = Math.min(supply(a).cap, a.food + 30 * n);
    if (id >= 11) p.gold += [16, 36, 6][id - 11] * n;
    if (id === 13) {
      a.six += n;
      if (a.six >= SIX) {
        a.show = Math.max(t, a.show) + 180000 * Math.floor(a.six / SIX);
        a.six %= SIX;
      }
    }
    log =
      cards[id][0] +
      " ×" +
      n +
      (id >= 11 ? " · 金币 +" + [16, 36, 6][id - 11] * n : " 已部署");
  } else throw new GameError("未知指令");
  if (log) {
    a.last = [{ at: t, text: log }, ...a.last].slice(0, 5);
    note = log;
  }
  return { reward, note, air };
}
