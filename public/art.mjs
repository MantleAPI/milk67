import { names, TICK, ZERO } from "./rules.mjs";
export const colors = [
  "#ffdc50",
  "#c093ff",
  "#ffa35b",
  "#53dcca",
  "#ff8684",
  "#8cdd72",
  "#a9dffc",
];
const rects = [
  [8, 5, 95, 151],
  [6, 448, 111, 149],
  [222, 475, 136, 123],
  [9, 170, 105, 116],
  [259, 159, 103, 116],
  [10, 300, 103, 143],
  [243, 313, 120, 122],
  [506, 315, 121, 128],
  [471, 452, 129, 146],
  [434, 600, 89, 146],
  [645, 590, 125, 142],
  [6, 608, 119, 129],
  [269, 589, 68, 143],
  [0, 0, 1, 1],
];
export const art = [];
export const original = document.cookie.split("; ").includes("m67art=old");
export async function loadArt() {
  if (!original) {
    try {
      await Promise.all(
        ["staff", "build", "army", "soy", "titan"].map(async (n) => {
          const im = new Image();
          im.src = "/hd-" + n + ".webp";
          await im.decode();
          if (n === "titan") return;
          if (n === "soy") {
            art[12] = im;
            return;
          }
          const ids = {
            staff: [0, 1, 2, 3],
            build: [4, 5, 6, 11],
            army: [7, 8, 9, 10],
          }[n];
          const W = im.width / 2,
            H = im.height / 2;
          for (let j = 0; j < 4; j++) {
            let c = document.createElement("canvas");
            c.width = W;
            c.height = H;
            c.getContext("2d").drawImage(
              im,
              W * (j % 2),
              H * Math.floor(j / 2),
              W,
              H,
              0,
              0,
              W,
              H,
            );
            art[ids[j]] = c;
          }
        }),
      );
      return;
    } catch {
      art.length = 0;
    }
  }
  document.body.classList.add("old");

  const img = new Image();
  img.src = "/family.png";
  await img.decode();
  // Sample the uploaded sprite sheet only at render time. The original source file stays intact.
  for (const [index, [x, y, w, h]] of rects.entries()) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, x, y, w, h, 0, 0, w, h);
    if (x === 259) {
      g.clearRect(0, 0, 28, 36);
      g.clearRect(0, 66, 30, 50);
    }
    if (x === 269) g.clearRect(0, 121, 12, 22);
    if (x === 434) g.clearRect(0, 0, 10, 8);
    if (x === 9) g.clearRect(90, 88, 15, 30);
    const data = g.getImageData(0, 0, w, h),
      p = data.data;
    for (let j = 0; j < p.length; j += 4) {
      const k = Math.min(p[j], p[j + 1], p[j + 2]);
      p[j + 3] *= Math.min(1, Math.max(0, (246 - k) / 32));
    }
    g.putImageData(data, 0, 0);
    art[index] = c;
  }
  art[13] = null;
}
export function paint(root = document) {
  for (const c of root.querySelectorAll("canvas.actor:not([data-ready])")) {
    const a = art[+c.dataset.id];
    if (!a) continue;
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    const f = 300 / Math.max(a.width, a.height);
    g.drawImage(
      a,
      (320 - f * a.width) / 2,
      (320 - f * a.height) / 2,
      f * a.width,
      f * a.height,
    );
    c.dataset.ready = "1";
  }
}
export const actor = (i, cl = "") =>
  i === 13
    ? '<b class="big67 ' + cl + '">67</b>'
    : '<canvas class="actor ' +
      cl +
      '" data-id="' +
      i +
      '" width="320" height="320"></canvas>';
const anchors = [
  [275, 49],
  [202, 37],
  [197, 86],
  [78, 43],
  [121, 104],
  [315, 115],
  [190, 169],
];
const arena = [
  [205, 14, 348, 99],
  [167, 17, 247, 56],
  [158, 50, 238, 126],
  [14, 6, 160, 87],
  [94, 75, 153, 149],
  [286, 86, 359, 142],
  [0, 144, 360, 180],
];
const hub = [
  [255, 39],
  [202, 39],
  [183, 73],
  [69, 37],
  [114, 98],
  [305, 112],
  [132, 171],
];
const foe = [
  [297, 53],
  [226, 35],
  [206, 91],
  [96, 49],
  [132, 108],
  [322, 116],
  [252, 170],
];
const rnd = (n) => Math.abs(Math.sin(n * 342.49) * 8924.813) % 1;
function shape(c, x, y, w, h, col, stroke = "", r = 5) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = col;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 2;
    c.stroke();
  }
}
function text(
  c,
  s,
  x,
  y,
  size,
  fill = "#fff",
  face = "Arial,Microsoft YaHei,sans-serif",
) {
  c.font = "1000 " + size + "px " + face;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = fill;
  c.fillText(s, x, y);
}
function sprite(c, i, x, y, size, flip = false, rot = 0) {
  let a = art[i];
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (flip) c.scale(-1, 1);
  let m = size / Math.max(a.width, a.height);
  c.shadowColor = "#17212ae0";
  c.shadowBlur = 2;
  c.shadowOffsetY = 1.5;
  c.drawImage(
    a,
    (-a.width * m) / 2,
    (-a.height * m) / 2,
    a.width * m,
    a.height * m,
  );
  c.restore();
}
const diner = new Image();
diner.src = "/diner.webp";
function shop(c, x, y, a, t, unit) {
  const m =
    unit *
    (0.85 + Math.min(0.5, 0.06 * Math.log2(1 + a.xp) + 0.08 * (a.level - 1)));
  c.save();
  c.translate(x, y);
  c.scale(m, m);
  if (diner.naturalWidth) {
    c.save();
    c.shadowColor = "#16233281";
    c.shadowBlur = 5;
    c.shadowOffsetY = 5;
    c.drawImage(diner, -63, -77, 126, 126);
    c.restore();
  }
  if (a.working)
    sprite(
      c,
      a.u[0] ? 0 : a.u[1] ? 1 : 2,
      -18,
      28 + Math.sin(t * 0.004) * 3,
      28,
    );
  shape(c, -59, 41, 118, 24, "#132233", "#fff5cb", 6);
  text(c, "67 餐厅  Lv." + a.level, 0, 54, 15, "#fff5cb");
  c.restore();
}
const boss = new Image();
boss.src = original ? "/sigma.png" : "/hd-titan.webp";
function sigma(c, x, y, t, scale, shaken, won) {
  c.save();
  c.translate(
    x + (shaken ? Math.sin(t * 0.11) * 6 : 0),
    y + Math.sin(t * 0.003) * 3,
  );
  c.scale(scale, scale);
  c.save();
  c.rotate(won ? 0.18 : -0.085);
  shape(c, -50, -56, 100, 104, "#fff1bd", "#191c25");
  c.save();
  c.beginPath();
  c.rect(-46, -52, 92, 94);
  c.clip();
  if (boss.naturalWidth)
    c.drawImage(
      boss,
      boss.naturalWidth * 0.07,
      0,
      boss.naturalWidth * 0.85,
      boss.naturalHeight * 0.88,
      -46,
      -52,
      92,
      94,
    );
  if (shaken) {
    c.globalAlpha = 0.4;
    c.fillStyle = "#ff443c";
    c.fillRect(-46, -52, 92, 94);
  }
  c.restore();
  c.restore();
  shape(c, -49, 28, 98, 24, won ? "#31985e" : "#ef4654", "#1c2030");
  text(c, won ? "已击退" : "Σ BOSS", 0, 41, 16);
  c.restore();
}
export function atlas(canvas, tagLayer, polygons) {
  const ctx = canvas.getContext("2d"),
    flat = document.createElement("canvas"),
    g = flat.getContext("2d");
  let w = 0,
    h = 0,
    frame,
    scale,
    mapXY,
    paths = [],
    selection = -1,
    focus = -1,
    zones = [],
    unit = 1;
  let A,
    B,
    clock = 0,
    last = 0,
    rays = [],
    pop = [],
    prevShots = null,
    hitUntil = 0;
  function fit() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (w < 60 || h < 70) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = flat.width = Math.round(w * d);
    canvas.height = flat.height = Math.round(h * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    let global = selection < 0,
      side = selection;
    const [l, up, r, bottom] = global ? [0, -5, 360, 185] : arena[side];
    const width = global ? w * 0.95 : w * 0.87,
      height = global ? h * 0.9 : h * 0.83;
    let sx = width / (r - l),
      sy = height / (bottom - up);
    if (global) {
      sx = Math.min(sx, sy * 1.2);
      sy = Math.min(sy, sx * 1.28);
    } else if (side !== 6) {
      sx = Math.min(sx, sy * 1.43);
      sy = Math.min(sy, sx * 1.29);
    } else sy = Math.min(sy, sx * 3.6);
    mapXY = ([lon, lat]) => [
      w / 2 + (lon - (l + r) / 2) * sx,
      h / 2 + (lat - (up + bottom) / 2) * sy,
    ];
    scale = Math.min(w / 890, h / 510);
    unit = Math.max(0.55, Math.min(1.42, scale));
    g.clearRect(0, 0, w, h);
    paths = polygons.map((ps, i) => {
      const p = new Path2D();
      for (const poly of ps) {
        let first = true;
        for (const xy of poly) {
          let [x, y] = mapXY(xy);
          if (first) p.moveTo(x, y);
          else p.lineTo(x, y);
          first = false;
        }
        p.closePath();
      }
      return p;
    });
    if (global) {
      g.save();
      g.strokeStyle = "#97dfe490";
      g.lineWidth = 1.4;
      g.setLineDash([4, 7]);
      for (const [a, b] of [
        [3, 1],
        [3, 4],
        [4, 2],
        [1, 0],
        [2, 5],
        [0, 5],
        [4, 6],
        [5, 6],
      ]) {
        let [x, y] = mapXY(anchors[a]),
          [u, v] = mapXY(anchors[b]);
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo((x + u) / 2, (y + v) / 2 - h * 0.18, u, v);
        g.stroke();
      }
      g.restore();
    }
    for (let layer of [0, 1])
      paths.forEach((p, i) => {
        if (!global && side !== i) return;
        const base = colors[i],
          active = i === focus;
        let grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, base);
        grad.addColorStop(1, base);
        g.save();
        g.lineJoin = "round";
        g.lineCap = "round";
        if (!layer) {
          g.translate(0, 6);
          g.fillStyle = "#102533";
          g.strokeStyle = "#0e2637";
          g.lineWidth = 4;
          g.stroke(p);
          g.fill(p);
          g.restore();
          return;
        }
        g.fillStyle = grad;
        g.strokeStyle = "#112939";
        g.lineWidth = 2;
        g.stroke(p);
        g.fill(p);
        g.clip(p);
        g.strokeStyle = active ? "#ffffff" : "#fffcdfaa";
        g.lineWidth = active ? 7 : 3;
        g.stroke(p);
        g.fillStyle = "#13222c19";
        for (let j = 2; j < w; j += 7)
          for (let m = 3; m < h; m += 7)
            g.fillRect(j + (m % 2) * 3, m, 1.65, 1.65);
        if (active) {
          g.fillStyle = "#fff6c349";
          g.fillRect(0, 0, w, h);
        }
        g.restore();
      });
    if (!global) {
      A = mapXY(hub[side]);
      B = mapXY(foe[side]);
      const inside = (x, y) => g.isPointInPath(paths[side], x * d, y * d);
      const snap = ([x, y]) => {
        for (let r = 0; r < w; r += 4)
          for (let a = 0; a < 6.28; a += 0.35) {
            let X = x + r * Math.cos(a),
              Y = y + r * Math.sin(a);
            if (X > 20 && X < w - 20 && Y > 20 && Y < h - 20 && inside(X, Y))
              return [X, Y];
          }
        return [x, y];
      };
      A = snap(A);
      B = snap(B);
      rays = Array.from({ length: 50 }, (_, i) => {
        let theta = i * 2.4,
          dx = Math.cos(theta),
          dy = Math.sin(theta),
          dist = 0;
        for (let j = 2; j < w; j += 3) {
          let x = A[0] + j * dx,
            y = A[1] + j * dy;
          if (x < 10 || x > w - 10 || y < 10 || y > h - 10 || !inside(x, y))
            break;
          dist = j;
        }
        return [dx * dist * 0.9, dy * dist * 0.9];
      }).sort((a, b) => Math.hypot(...b) - Math.hypot(...a));
      tagLayer.innerHTML = "";
    } else {
      tagLayer.innerHTML = anchors
        .map((pt, i) => {
          const [x, y] = mapXY(pt);
          return (
            '<button data-act="join:' +
            i +
            '" class="pin" style="left:' +
            x +
            "px;top:" +
            y +
            "px;--zone:" +
            colors[i] +
            '">' +
            actor([0, 8, 4, 7, 2, 9, 10][i]) +
            "<strong>" +
            names[i] +
            "</strong><small>" +
            zones[i].defence.toFixed(1) +
            "%</small></button>"
          );
        })
        .join("");
      paint(tagLayer);
    }
  }
  function confetti(c, now, side) {
    c.save();
    for (let i = 0; i < 5; i++) {
      let k = now / 1940 + i * 0.63,
        f = k % 1,
        n = Math.floor(k) + i * 7;
      const x = w * (0.14 + 0.7 * rnd(n * 2 + 1)),
        y = h * (0.16 + 0.53 * rnd(n * 13)),
        r = Math.sqrt(f) * unit * 110;
      c.globalAlpha = 1 - f;
      for (let m = 0; m < 36; m++) {
        let a = (6.283 * m) / 36,
          b = r * (m % 2 ? 0.7 : 1);
        c.fillStyle = ["#ffea46", "#ff6490", "#a6ffff", "#fff"][m % 4];
        c.fillRect(x + Math.cos(a) * b, y + Math.sin(a) * b + 50 * f * f, 4, 5);
      }
      if (f < 0.83) {
        c.strokeStyle = "#1b2832";
        c.lineWidth = 4;
        c.font = "italic 1000 " + 46 * unit + "px Arial";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.strokeText("67", x, y);
        c.fillStyle = "#ffec51";
        c.fillText("67", x, y);
      }
    }
    c.restore();
  }
  function draw(ms) {
    frame = requestAnimationFrame(draw);
    if (document.hidden || ms - last < 32 || w < 40 || !zones.length) return;
    last = ms;
    const now = Date.now() + clock,
      c = ctx;
    c.clearRect(0, 0, w, h);
    c.drawImage(flat, 0, 0, w, h);
    if (selection >= 0 && A && rays.length) {
      const z = zones[selection],
        s = Math.min(unit, Math.hypot(A[0] - B[0], A[1] - B[1]) / 152);
      const [x, y] = A,
        [X, Y] = B;
      c.save();
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo((x + X) / 2, Math.min(y, Y) - 40 * s, X, Y);
      c.lineWidth = 4 * s;
      c.strokeStyle = "#5b423a8b";
      c.setLineDash([7, 8]);
      c.lineDashOffset = -ms * 0.013;
      c.stroke();
      c.restore();
      const phase = now / TICK;
      let food = Math.min(20, Math.ceil(Math.sqrt(z.food + z.output) * 1.4));
      for (let j = 0; j < food && (z.output || z.units || z.u[3]); j++) {
        let [dx, dy] = rays[(j * 7) % 23],
          q = (phase * 0.72 + rnd(j) * 3) % 1;
        const px = x + dx * q,
          py = y + dy * q;
        const eat = j < z.u[7] && q > 0.79;
        if (!eat)
          sprite(
            c,
            11,
            px,
            py + Math.sin(ms * 0.006 + j) * 2,
            (26 + 12 * q) * s,
          );
        if (j < z.u[7] && q > 0.15) {
          let ax = px - dx * Math.max(0.02, 0.32 - q * 0.36),
            ay = py - dy * Math.max(0.02, 0.32 - q * 0.36);
          sprite(c, 7, ax, ay, 45 * s, dx > 0, Math.sin(ms * 0.016) * 0.07);
          if (eat && q < 0.865) {
            shape(c, ax - 21 * s, ay - 39 * s, 42 * s, 19 * s, "#153029");
            text(c, "+1", ax, ay - 29 * s, 14 * s, "#bcff67");
          }
        }
      }
      const units = [7, 8, 9, 10].flatMap((i) =>
        Array(Math.min(z.u[i], 6)).fill(i),
      );
      units.forEach((i, k) => {
        let f = 0.28 + 0.52 * rnd(k + 1),
          ox = x + (X - x) * f,
          oy = y + (Y - y) * f + (rnd(k + 13) - 0.5) * Math.min(160, h * 0.34);
        const px = ox + 8 * Math.sin(ms * 0.002 + k),
          py = oy + Math.sin(ms * 0.01 + 2 * k) * 4;
        sprite(c, i, px, py, 49 * s, i === 7 && X > x);
        if (k < 9) {
          let p = (ms / 1360 + k * 0.27) % 1;
          c.beginPath();
          c.arc(
            px + (X - px) * p,
            py + (Y - py) * p - 85 * s * p * (1 - p),
            3.7 * s,
            0,
            Math.PI * 2,
          );
          c.fillStyle = "#fff";
          c.fill();
          c.lineWidth = 1.5;
          c.strokeStyle = "#522921";
          c.stroke();
        }
      });
      const staff = [0, 1, 2].flatMap((j) =>
        Array(Math.min(z.u[j], 3)).fill(j),
      );
      staff.forEach((id, k) => {
        let f = (ms * 0.00022 + k * 0.35) % 1;
        sprite(
          c,
          id,
          x - (1 - f) * 94 * s,
          y + Math.sin(ms * 0.009) * 3 + s * (17 + (k % 3) * 9),
          40 * s,
        );
      });
      shop(c, x, y, z, ms, s);
      sigma(c, X, Y, ms, s, ms < hitUntil, now >= ZERO);
      if (z.units && now < ZERO) {
        let v = (ms / 1500) % 1;
        c.save();
        c.globalAlpha = 1 - v;
        shape(c, X + 21 * s, Y - (53 + v * 55) * s, 65 * s, 26 * s, "#982817");
        text(
          c,
          "−" + z.attack,
          X + 53 * s,
          Y - (39 + v * 55) * s,
          19 * s,
          "#fff",
        );
        c.restore();
      }
      if (now - z.blast < 6300 && z.shots) {
        let f = (now - z.blast) / 6300;
        for (let j = 0; j < 9; j++) {
          let r = f * 1.7 - j * 0.083;
          if (r > 0 && r < 1)
            sprite(
              c,
              11,
              X + (rnd(j + 2) - 0.5) * 140 * s,
              Y * r - 40 * (1 - r),
              51 * s,
              false,
              r * 6,
            );
          if (r >= 1 && r < 1.28) {
            let v = (r - 1) / 0.28;
            c.save();
            c.globalAlpha = 1 - v;
            c.fillStyle = "#ff912e";
            c.beginPath();
            c.arc(X, Y, v * 120 * s, 0, Math.PI * 2);
            c.fill();
            text(c, "BOOM!", X, Y, 39 * s);
            c.restore();
            hitUntil = ms + 150;
          }
        }
      }
      if (now < z.show || (now >= ZERO && now < ZERO + 180000))
        confetti(c, now, selection);
    } else if (now >= ZERO && now - ZERO < 180000) confetti(c, now, -1);
  }
  function set(z, i, offset) {
    zones = z;
    clock = offset;
    if (!frame || selection !== i) {
      selection = i;
      fit();
    } else if (i < 0)
      tagLayer
        .querySelectorAll(".pin small")
        .forEach((s, n) => (s.textContent = z[n].defence.toFixed(1) + "%"));
    if (!frame) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(fit).observe(canvas);
  canvas.onclick = (e) => {
    if (selection >= 0) return;
    const r = canvas.getBoundingClientRect();
    const i = paths.findIndex((p) =>
      g.isPointInPath(
        p,
        ((e.clientX - r.left) * canvas.width) / w,
        ((e.clientY - r.top) * canvas.height) / h,
      ),
    );
    if (i >= 0) tagLayer.querySelectorAll("button")[i]?.click();
  };
  return {
    set,
    highlight(i) {
      if (selection < 0 && i !== focus) {
        focus = i;
        fit();
      }
    },
    hit() {
      hitUntil = performance.now() + 450;
    },
  };
}
