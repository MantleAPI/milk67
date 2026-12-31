import { ZERO, names, cards, categories, LIMIT, SIX } from "./rules.mjs";
import { atlas, actor, paint, colors, loadArt, original } from "./art.mjs";
if (!document.querySelector('link[href="/style.css"]'))
  document.head.insertAdjacentHTML(
    "beforeend",
    '<link rel="stylesheet" href="/style.css">',
  );
const $ = (i) => document.getElementById(i);
const glyph = {
  sound: "M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6m3-9q6 6 0 12",
  quiet: "M3 9h4l5-5v16l-5-5H3z M16 10l5 5m-5 0 5-5",
  help: "M9 9a3 3 0 1 1 4 2.9Q12 12 12 15M12 18v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  world:
    "M2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  cross:
    "M12 1v5m0 12v5M1 12h5m12 0h5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v2",
  shield: "M3 4l9-2 9 2v7q-1 7-9 11-8-4-9-11z M8 11l3 3 5-6",
  bolt: "M14 2L4 14h6l-1 8 11-13h-7z",
  box: "M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C1 7 7-3 12 8c11-1 5-11 0 0",
  bag: "M5 7H3l1 14h16l1-14H5M8 10V7a4 4 0 1 1 8 0v3",
  close: "M5 5l14 14M5 19 19 5",
  time: "M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  deck: "M7 5l-5 2 4 15 7-2M9 4l10-2 3 15-10 2zM13 10l2-2 2 2-2 2z",
  coin: "M12 8v8m3-7h-4a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  skull: "M6 16Q-3 8 8 3q12-4 14 7 0 4-4 6v4H6zM8 11v1m8-1v1m-6 6v2m4-2v2",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
};
const icon = (i) =>
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  glyph[i] +
  '"/></svg>';
const coin = '<i class="gold">$</i>';
const btn = (key, t, c = "", attrs = "") =>
  '<button class="' +
  c +
  '" data-act="' +
  key +
  '" ' +
  attrs +
  ">" +
  t +
  "</button>";
const num = (n) => Math.round(n).toLocaleString("en-US");
const fmt = (t) =>
  [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
const now = () => Date.now() + delta;

let data = null,
  delta = 0,
  global = true,
  manual = false,
  busy = false,
  polling = false,
  first = true,
  actMap,
  category = -1,
  filterOwn = false;
let dialog = "",
  toastTimer,
  modalId = -1,
  muted = document.cookie.includes("m67silent=1"),
  pending = false,
  showWin = false;
const sound = new Audio("/67.mp3");
sound.volume = 0.6;
sound.preload = "auto";
const bands = ["#68e7b6", "#8ac5ff", "#ff9785", "#ffdd4d"];
function init() {
  $("app").innerHTML =
    '<div id="shell"><header><div class="brand"><strong>67</strong><b>跨年保卫战</b><i>MO</i></div><div id="timer"><span>距 2027 · 北京时间</span><b id="remain">--:--:--</b></div><nav><div id="cash"></div>' +
    btn(
      "audio",
      "",
      "ico",
      'id="sound" aria-label="开关音效" title="开关音效"',
    ) +
    btn("help", icon("help"), "ico", 'aria-label="玩法说明" title="玩法说明"') +
    (document.fullscreenEnabled
      ? btn("full", icon("full"), "ico full", 'aria-label="全屏" title="全屏"')
      : "") +
    '</nav></header><section class="field"><div id="board"><div id="boardHead"></div><div id="arena"><canvas id="geo"></canvas><div id="pins"></div></div><div id="bottom"></div></div><aside id="side"></aside></section><section id="hand"></section></div><div id="toast" role="status"></div><div id="overlay" hidden></div><div id="victory" hidden></div>';
  updateSound();
}
function updateSound() {
  $("sound").innerHTML = icon(muted ? "quiet" : "sound");
}
function tell(txt) {
  const box = $("toast");
  clearTimeout(toastTimer);
  box.textContent = txt;
  box.classList.add("on");
  toastTimer = setTimeout(() => box.classList.remove("on"), 2600);
}
function play67() {
  if (muted) return;
  sound.pause();
  sound.currentTime = 0;
  sound.play().catch(() => {});
}
function close() {
  dialog = "";
  $("overlay").hidden = true;
  $("overlay").innerHTML = "";
  $("shell").inert = false;
}
function modal(title, body, id = "", cl = "") {
  $("toast").classList.remove("on");
  dialog = id;
  $("overlay").hidden = false;
  $("shell").inert = true;
  $("overlay").innerHTML =
    '<section class="popup ' +
    cl +
    '" role="dialog" aria-modal="true" aria-label="' +
    title +
    '"><div class="phead"><h2>' +
    title +
    "</h2>" +
    btn("close", icon("close"), "ico", 'aria-label="关闭"') +
    '</div><div class="inside">' +
    body +
    "</div></section>";
  paint($("overlay"));
  $("overlay").querySelector("button")?.focus({ preventScroll: true });
}
function ticks() {
  if (!data) return;
  let t = now(),
    sec = Math.max(0, Math.ceil((ZERO - t) / 1000));
  $("remain").textContent = sec ? fmt(sec) : "新年快乐！";
  if (!sec && !showWin) {
    showWin = true;
    if (data.p && document.cookie.indexOf("m67won=1") < 0) {
      $("victory").hidden = false;
      $("victory").innerHTML =
        "<article>" +
        actor(5) +
        "<small>2027 · 全球联合行动</small><h2>七洲守住了！</h2><p>西格玛奶娃已被击退。新年快乐！</p>" +
        btn("win", "继续庆祝", "yellow") +
        "</article>";
      paint($("victory"));
    }
    if (data.now < ZERO) {
      data.zones.forEach((z) => {
        z.defence = 100;
        z.invasion = 0;
      });
      data.now = now();
      update(data, true);
      refresh();
    }
  }
  if (!data.p) return;
  for (let k of ["normal", "rare"]) {
    const node = $(k);
    if (!node) continue;
    const left = Math.max(0, Math.ceil((data.p[k] - t) / 1000));
    node.disabled = left > 0;
    node.querySelector("small").textContent = left
      ? fmt(left).slice(3)
      : k === "normal"
        ? "领取 10 张 +12 金"
        : "任选 1 张";
  }
  const clock = $("tick");
  if (clock)
    clock.textContent =
      Math.max(
        1,
        10 - (Math.floor(Math.max(0, t - data.zones[data.p.z].t) / 1000) % 10),
      ) + "s";
}
function bossHeader() {
  return (
    '<div class="sigma"><div><small>WARNING　/　PVE</small><h2>西格玛奶娃</h2><span>' +
    (now() >= ZERO ? "七大洲保卫成功" : "七大洲同步入侵") +
    "</span></div></div>"
  );
}
function meter(label, v, max, color, g, sub = "") {
  return (
    '<div class="meter" style="--accent:' +
    color +
    '"><div><strong>' +
    (g ? icon(g) : '<b class="micro">67</b>') +
    label +
    "</strong><span>" +
    sub +
    "</span><b>" +
    (max === 100 ? v.toFixed(1) + "%" : num(v) + " / " + max) +
    '</b></div><div class="track"><i style="width:' +
    Math.min(100, (100 * v) / max) +
    '%"></i></div></div>'
  );
}
function makeZone(z) {
  return (
    meter("保卫进度", z.defence, 100, "#25c49e", "shield") +
    meter("BOSS 入侵", z.invasion, 100, "#ff6556", "skull") +
    meter("充公资金池", z.gold, LIMIT, "#ffbc25", "coin") +
    meter("Six Seven", z.six, SIX, "#a179ff", "")
  );
}
function globalPanel() {
  const sum = data.zones.reduce((n, z) => n + z.defence, 0) / 7;
  const top =
    '<div class="boardtitle"><i class="led"></i> 全球战况 <span>/ LIVE</span></div><div class="mini">保卫地球 <b>' +
    sum.toFixed(1) +
    "%</b></div>";
  $("boardHead").innerHTML = top;
  $("bottom").innerHTML =
    '<div class="objective">' +
    icon("shield") +
    "<div><small>MAJOR ORDER　/　全服任务</small><b>" +
    (now() >= ZERO ? "保卫成功，跨年庆典进行中" : "联合七大洲，坚守到 00:00") +
    '</b></div></div><a class="credit" href="https://data.wenpai.net/api?ns=world-geojson" target="_blank" rel="noreferrer">地图数据 · 文派数聚</a>';
  $("side").innerHTML =
    bossHeader() +
    '<div class="sectors"><h2>' +
    icon("world") +
    (data.p ? "选择支援战区" : "选择你的大洲") +
    '</h2><div class="colnames"><span>战区</span><span>保卫</span><span>入侵</span></div><div id="regionList">' +
    names
      .map((n, i) =>
        btn(
          "join:" + i,
          '<em style="background:' +
            colors[i] +
            '"></em><b>' +
            n +
            (data.p?.z === i ? " · 当前" : "") +
            "</b><span>" +
            data.zones[i].defence.toFixed(1) +
            "%</span><span>" +
            data.zones[i].invasion.toFixed(1) +
            "%</span>",
          "region",
        ),
      )
      .join("") +
    "</div><p>" +
    (data.p ? "手牌、金币和冷却随你转移" : "点击战区加入　·　无需登录") +
    "</p></div>";
  $("side")
    .querySelectorAll(".region")
    .forEach((el, i) => {
      el.onpointerenter = () => actMap.highlight(i);
      el.onpointerleave = () => actMap.highlight(-1);
    });
  $("hand").hidden = true;
}
function localPanel(z, p) {
  const hint =
    now() >= ZERO
      ? "跨年保卫成功！"
      : z.working < z.workers
        ? "工位不足，用小奶蛙扩建"
        : !z.units
          ? "部署进攻卡，开始保卫"
          : !z.workers
            ? "派奶蛙或奶粉进餐厅"
            : z.attack < z.power
              ? "缺粮，部队正在挨饿"
              : z.food === z.cap
                ? "粮仓已满"
                : "餐厅营业中";
  $("boardHead").innerHTML =
    '<div class="boardtitle">' +
    btn("world", icon("world") + "七洲", "mapback") +
    '<i class="zoneDot" style="background:' +
    colors[p.z] +
    '"></i>' +
    names[p.z] +
    "战区</div>" +
    btn("log", icon("cross") + "战报", "mapback");
  $("bottom").innerHTML =
    '<div class="prod"><b>67 餐厅 <em>Lv.' +
    z.level +
    "</em></b><small>" +
    hint +
    '</small></div><div class="stats">' +
    [
      ["工位", z.working + "/" + z.seats],
      ["奶屎", z.food + "/" + z.cap],
      ["产 / 耗", "+" + z.output + " / −" + z.need],
      ["战力", z.attack + "/" + z.power],
    ]
      .map(([a, x]) => "<div><small>" + a + "</small><b>" + x + "</b></div>")
      .join("") +
    '<div><small>结算</small><b id="tick">10s</b></div></div>';
  $("side").innerHTML =
    '<div class="sidehead"><b>' +
    icon("shield") +
    '战区指挥部</b><span><i class="led"></i> 联机</span></div><div class="metrics">' +
    makeZone(z) +
    '</div><div class="donate">' +
    btn("donate", coin + "金币充公", "yellow") +
    btn("shop", icon("bag") + "金币商店", "outline") +
    '</div><div class="packs">' +
    btn(
      "pack",
      '<i class="booster">' +
        actor(0) +
        "</i><span>普通卡包<small>3 分钟</small></span>",
      "pack",
      'id="normal"',
    ) +
    btn(
      "rare",
      '<i class="booster">' +
        actor(5) +
        "</i><span>高级卡包<small>10 分钟</small></span>",
      "pack rare",
      'id="rare"',
    ) +
    "</div>";
  $("hand").hidden = false;
}
function card(i, action, n = 0, what = "") {
  const [title, group, price] = cards[i];
  return btn(
    action,
    '<span class="type">' +
      categories[group] +
      "</span>" +
      actor(i) +
      "<b>" +
      title +
      "</b>" +
      (n ? '<i class="qty">×' + n + "</i>" : "") +
      (what ? "<small>" + what + "</small>" : ""),
    "card g" + group,
    'style="--hue:' +
      bands[group] +
      '" title="' +
      title +
      " · " +
      cards[i][3] +
      '"',
  );
}
function hand() {
  let p = data.p,
    ids = cards
      .map((_, i) => i)
      .filter((i) => p.bag[i] && (category < 0 || cards[i][1] === category));
  let total = p.bag.reduce((a, b) => a + b, 0),
    before = $("deck")?.scrollLeft || 0;
  $("hand").innerHTML =
    '<div class="tabbar"><b>' +
    icon("deck") +
    "手牌 <i>" +
    total +
    "</i></b><div>" +
    ["全部", ...categories]
      .map((t, i) =>
        btn("filter:" + (i - 1), t, i - 1 === category ? "active" : ""),
      )
      .join("") +
    "</div>" +
    btn("catalog", "图鉴", "catalog") +
    '</div><div id="deck">' +
    (ids.length
      ? ids.map((i) => card(i, "inspect:" + i, p.bag[i])).join("")
      : '<div class="noCards">' +
        actor(5) +
        "<b>" +
        (total ? "这一类暂时没卡" : "手里空空，先领卡包吧") +
        "</b>" +
        (!total && p.normal <= now()
          ? btn("pack", "开普通包", "yellow")
          : btn("shop", "去商店", "outline")) +
        "</div>") +
    "</div>";
  $("deck").scrollLeft = before;
  $("deck").onwheel = (e) => {
    if (
      Math.abs(e.deltaY) > Math.abs(e.deltaX) &&
      $("deck").scrollWidth > $("deck").clientWidth
    ) {
      e.preventDefault();
      $("deck").scrollLeft += e.deltaY;
    }
  };
  paint($("hand"));
}
function update(newData, full = false) {
  const prev = data?.p,
    oldZone = prev?.z;
  data = newData;
  delta = data.now - Date.now();
  if (first || !data.p) global = !data.p;
  first = false;
  const z = data.p?.z,
    cur = data.zones[z];
  const rebuild = full || oldZone !== z || !$("side").children.length;
  $("shell").className = global ? "global" : "local";
  $("cash").innerHTML = data.p
    ? btn("shop", coin + num(data.p.gold), "purse")
    : "";
  actMap.set(data.zones, global ? -1 : z, delta);
  if (global) {
    if (rebuild) globalPanel();
    else {
      document.querySelector(".mini b").textContent =
        (data.zones.reduce((n, z) => n + z.defence, 0) / 7).toFixed(1) + "%";
      document.querySelectorAll(".region").forEach((r, i) => {
        const parts = r.querySelectorAll("span");
        parts[0].textContent = data.zones[i].defence.toFixed(1) + "%";
        parts[1].textContent = data.zones[i].invasion.toFixed(1) + "%";
      });
    }
  } else {
    localPanel(cur, data.p);
    if (rebuild || JSON.stringify(prev?.bag) !== JSON.stringify(data.p.bag))
      hand();
  }
  paint($("side"));
  ticks();
}
async function send(payload) {
  const options = payload
    ? {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-67": "play" },
        body: JSON.stringify({ ...payload, z: data?.p?.z, rev: data?.rev }),
      }
    : {};
  let r = await fetch("/api/game", {
    ...options,
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  let a = await r.json();
  if (!r.ok) throw Error(a.error || "网络繁忙");
  return a;
}
let generation = 0;
async function refresh() {
  if (busy || polling || !actMap) return;
  polling = true;
  const g = generation;
  try {
    const d = await send();
    if (!busy && g === generation) {
      if (!d.p && data?.p) {
        close();
        tell("Cookie 无效，请重新选择大洲");
      }
      update(d);
      $("shell").classList.remove("offline");
    }
  } catch (e) {
    $("shell").classList.add("offline");
  } finally {
    polling = false;
  }
}
async function run(op, id, n = 1) {
  if (busy || !data) return;
  busy = true;
  generation++;
  document.body.classList.add("wait");
  try {
    const d = await send({ op, id, n });
    close();
    if (op === "join") {
      global = false;
      category = -1;
    }
    if (d.reward.length) category = -1;
    update(d, true);
    if (op === "join") {
      window.scrollTo(0, 0);
    }
    if (op === "pack" || op === "rare" || op === "spin" || op === "buy")
      rewards(d);
    else if (op === "play" || op === "give") {
      if (op === "play" && id === 13) play67();
      if (d.air || cards[id]?.[1] === 2) actMap.hit();
      tell(d.note);
    }
  } catch (e) {
    tell(e.message === "Failed to fetch" ? "连接中断，请重试" : e.message);
    close();
    pending = true;
  } finally {
    document.body.classList.remove("wait");
    busy = false;
    if (pending) {
      pending = false;
      refresh();
    }
  }
}
function rewards(d) {
  const set = d.reward;
  modal(
    d.note,
    '<div class="reward-grid">' +
      set
        .map(
          (i, n) =>
            '<div style="animation-delay:' +
            n * 0.048 +
            's">' +
            card(i, "inspect:" + i) +
            "</div>",
        )
        .join("") +
      (set.length ? "" : '<div class="jackpot">' + coin + "</div>") +
      '</div><p class="caption">奖励已入账' +
      (set.length ? " · 点卡可直接使用" : "") +
      '</p><div class="actions">' +
      btn("close", "收下", "yellow") +
      (d.note.includes("抽中") || !set.length || d.note.includes("暴击")
        ? btn("shop", "继续逛", "outline")
        : "") +
      "</div>",
    "reward",
    set.length > 2 ? "wide" : "",
  );
}
function inspect(i) {
  const [t, k, c, desc] = cards[i],
    count = data.p.bag[i];
  modal(
    t,
    '<div class="inspect">' +
      card(i, "noop", count) +
      "<div><b>" +
      categories[k] +
      "卡　·　持有 " +
      count +
      "</b><p>" +
      desc +
      "</p><small>目标战区　" +
      names[data.p.z] +
      '</small></div></div><div class="actions">' +
      (count
        ? btn("use:" + i, "使用一张", "yellow") +
          (count > 1 ? btn("all:" + i, "全部使用 ×" + count, "outline") : "")
        : btn("buy:" + i, coin + c + " 兑换", "yellow")) +
      "</div>",
    "inspect",
  );
}
function selectCards(mode) {
  const shop = mode === "shop",
    rare = mode === "rare";
  const note = shop
    ? '<div class="lottery"><div><strong>' +
      coin +
      " " +
      num(data.p.gold) +
      "</strong><small>大奖 67 金 · 6%　18 金 · 20%　双卡 · 14%　单卡 · 60%</small></div>" +
      btn("spin", "抽一次　$12", "yellow") +
      "</div>"
    : "";
  modal(
    rare ? "高级卡包 · 自选一张" : shop ? "金币商店" : "卡牌图鉴",
    note +
      '<p class="caption">' +
      (rare
        ? "确认后开始 10 分钟冷却"
        : shop
          ? "兑换指定卡 · 点击查看效果与价格"
          : "点击卡片查看用途") +
      '</p><div class="gallery">' +
      cards
        .map((c, i) =>
          card(
            i,
            (rare ? "choice:" : shop ? "trade:" : "inspect:") + i,
            0,
            shop ? coin + c[2] : "",
          ),
        )
        .join("") +
      "</div>",
    mode,
    "wide",
  );
}
function confirmCard(i, rare) {
  let [t, k, price, desc] = cards[i];
  modal(
    rare ? "确认自选" : "确认兑换",
    '<div class="inspect">' +
      card(i, "noop") +
      "<div><b>" +
      t +
      " · " +
      categories[k] +
      "</b><p>" +
      desc +
      "</p><small>" +
      (rare ? "本次免费自选 1 张" : "当前余额 " + num(data.p.gold) + " 金") +
      '</small></div></div><div class="actions">' +
      btn(rare ? "rare" : "shop", "重新挑选", "outline") +
      btn(
        (rare ? "claim:" : "buy:") + i,
        rare ? "确认领取" : coin + price + " 兑换",
        "yellow",
      ) +
      "</div>",
    "confirm",
  );
}
function donate() {
  const a = data.zones[data.p.z],
    rem = LIMIT - a.gold;
  modal(
    "金币充公",
    "<p>给" +
      names[data.p.z] +
      "的资金池捐款。每满 " +
      LIMIT +
      " 金自动发动一次奶屎空袭，溢出计入下一轮。</p>" +
      meter("资金池", a.gold, LIMIT, "#ffbc25", "coin") +
      '<label class="amount">' +
      coin +
      '<input id="amount" inputmode="numeric" type="number" min="1" max="' +
      Math.min(1e5, data.p.gold) +
      '" step="1" value="' +
      Math.min(data.p.gold, rem) +
      '"></label><div class="quick">' +
      btn("amount:10", "10 金") +
      btn("amount:" + rem, "补齐本轮") +
      btn("amount:" + data.p.gold, "全部") +
      '</div><div class="actions">' +
      btn("give", "确认充公", "yellow") +
      "</div>",
    "donate",
  );
}
function log() {
  const z = data.zones[data.p.z];
  modal(
    names[data.p.z] + "战报",
    '<div class="report"><p>部队 ' +
      z.units +
      " 名 · 有效战力 " +
      z.attack +
      " / " +
      z.power +
      "</p><p>工人 " +
      z.workers +
      " · 上岗 " +
      z.working +
      " · 工位 " +
      z.seats +
      "</p><p>餐厅 Lv." +
      z.level +
      " · 经验 " +
      z.xp +
      " / " +
      z.next +
      "</p><p>每 10 秒生产 " +
      z.output +
      " 份，消耗 " +
      z.need +
      " 份</p><p>已打出 " +
      num(z.plays) +
      " 张卡 · 空袭 " +
      num(z.shots) +
      " 次</p><p>个人出牌 " +
      data.p.spent +
      " 张 · 充公 " +
      data.p.given +
      " 金</p></div><h3>最近行动</h3>" +
      (z.last
        .map(
          (v) =>
            '<p class="entry"><time>' +
            new Date(v.at).toLocaleTimeString("zh-CN", {
              hour12: false,
              timeZone: "Asia/Shanghai",
            }) +
            "</time>" +
            v.text +
            "</p>",
        )
        .join("") || "尚无行动"),
    "log",
  );
}
function help() {
  modal(
    "作战手册",
    '<div class="guide">' +
      btn("switch", original ? "切换高清版" : "切换原图版", "outline") +
      "<h3>共同任务</h3><p>选一个洲加入，联合所有玩家抵御西格玛奶娃，坚守至北京时间 2027 年 1 月 1 日零点。各洲共享餐厅、战力与进度。战区可切换，已部署的卡留在当地。</p><h3>先领包，再出牌</h3><p>每 3 分钟可领 10 张普通卡和 12 金币，每 10 分钟可自选 1 张高级包卡。冷却从领取起算，不叠加。点手牌使用。</p><h3>把奶狗喂饱</h3><p>每 10 秒结算。奶蛙、奶粉、奶鸡进店生产。人多时先用小奶蛙扩建，工位不足按比例折算产量。部署工人和建造卡会让餐厅长大升级。奶鼠建仓，奶蛋补库存。</p><p>攻击部队自动进攻，攻击越高，保卫进度提升越快。奶屎供不应求先扣库存，断粮后战力最低剩 25%。地图按规模抽样显示角色。</p><h3>全洲空袭</h3><p>效果卡换金币。金币可以抽奖、兑换、充公。每 670 金发动一次奶屎空袭，造成 1800 点伤害并暂时击退入侵。</p><h3>无需账号</h3><p>本浏览器的 Cookie 是找回手牌的唯一凭据。清掉 Cookie 会失去个人进度。跨年结束后可以继续玩庆典模式。</p></div>",
    "help",
  );
}
async function boot() {
  init();
  try {
    const [geo, d] = await Promise.all([
      fetch("/world.json").then((r) => r.json()),
      send(),
      loadArt(),
    ]);
    actMap = atlas($("geo"), $("pins"), geo);
    update(d, true);
    setInterval(ticks, 400);
    setInterval(() => {
      if (!document.hidden) refresh();
    }, 6000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh();
    });
  } catch (e) {
    $("app").innerHTML =
      '<div class="load">暂时连不上战区<br><button class="yellow" data-act="retry">重新连接</button></div>';
    console.error(e);
  }
}
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-act]");
  if (!el || busy) {
    if (ev.target === $("overlay")) close();
    return;
  }
  let [key, id] = el.dataset.act.split(":"),
    i = Number(id);
  if (!data && key === "retry") return location.reload();
  if (key === "audio") {
    muted = !muted;
    document.cookie =
      "m67silent=" +
      (muted ? 1 : 0) +
      "; Max-Age=31536000; Path=/; SameSite=Lax";
    updateSound();
    if (muted) sound.pause();
    return tell(muted ? "音效已关" : "音效已开");
  }
  if (key === "full")
    return document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  if (key === "help") return help();
  if (key === "switch") {
    document.cookie =
      "m67art=" +
      (original ? "hd" : "old") +
      "; Path=/; Max-Age=31536000; SameSite=Lax";
    location.reload();
    return;
  }
  if (!data) return;
  switch (key) {
    case "win":
      $("victory").hidden = true;
      document.cookie = "m67won=1; Max-Age=31536000; Path=/; SameSite=Lax";
      break;
    case "world":
      $("toast").classList.remove("on");
      global = true;
      globalPanel();
      $("shell").className = "global";
      actMap.set(data.zones, -1, delta);
      window.scrollTo(0, 0);
      break;
    case "join":
    case "pack":
    case "spin":
    case "buy":
      run(key, i);
      break;
    case "claim":
      run("rare", i);
      break;
    case "use":
      run("play", i);
      break;
    case "all":
      run("play", i, data.p.bag[i]);
      break;
    case "close":
      close();
      break;
    case "filter":
      category = i;
      hand();
      break;
    case "inspect":
      inspect(i);
      break;
    case "shop":
    case "rare":
    case "catalog":
      selectCards(key);
      break;
    case "choice":
    case "trade":
      confirmCard(i, key === "choice");
      break;
    case "log":
      log();
      break;
    case "donate":
      donate();
      break;
    case "amount":
      $("amount").value = Math.min(data.p.gold, 100000, i);
      break;
    case "give": {
      let n = Number($("amount").value);
      if (!Number.isSafeInteger(n) || n < 1 || n > 100000 || n > data.p.gold)
        return tell("请输入余额内的正整数，单次至多 10 万");
      run("give", null, n);
      break;
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && dialog) close();
});
boot();
