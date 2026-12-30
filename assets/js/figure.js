/* The homepage's stick figure and its drawings. Everything is drawn on one canvas laid over the page (#stage). */
'use strict';

/* ---------------- basics ---------------- */
const TEAL = '#4FB1BA', TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const frac = v => v - Math.floor(v);
const rnd = i => frac(Math.sin(i * 91.7 + 13.1) * 43758.5453);
const $ = sel => document.querySelector(sel);
const stillQuery = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => stillQuery.matches;

// the colours come from the stylesheet, so the drawings are light or dark with the page
let dark, INK, PAPER, ROCK, STEAM, WATER;
const STYLE = { shirt: TEAL, shirtFar: '#347f89' };
function recolour() {
  const root = document.documentElement, css = getComputedStyle(root), of = name => css.getPropertyValue(name).trim();
  dark = root.dataset.theme === 'dark';
  INK = of('--ink'); PAPER = of('--bg'); ROCK = of('--rock'); STEAM = of('--steam'); WATER = of('--water');
  Object.assign(STYLE, { ink: INK, far: of('--far'), skin: PAPER, pack: PAPER, mug: PAPER, plate: of('--plate'), bat: of('--bat'), ball: INK });
}
recolour();

let seed = 0; // changes about 7 times a second: the hand-drawn wobble
const noise = i => frac(Math.sin(i * 127.1 + seed * 311.7) * 43758.5453) * 2 - 1;

function fit(canvas, w, h) {
  const dpr = window.devicePixelRatio || 1;
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  return ctx;
}

/* ---------------- ink ---------------- */
function wseg(ctx, x1, y1, x2, y2, id, amp) {
  ctx.quadraticCurveTo((x1 + x2) / 2 + noise(id) * amp, (y1 + y2) / 2 + noise(id + 31.7) * amp, x2, y2);
}
function wpath(ctx, pts, id, amp, close, maxLen = 40) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  const n = close ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxLen));
    let px = a[0], py = a[1];
    for (let j = 1; j <= k; j++) {
      const x = lerp(a[0], b[0], j / k), y = lerp(a[1], b[1], j / k);
      wseg(ctx, px, py, x, y, id + i * 13.3 + j * 7.1, amp);
      px = x; py = y;
    }
  }
}
function stroke(ctx, pts, id, amp = 0.8, maxLen = 40) { ctx.beginPath(); wpath(ctx, pts, id, amp, false, maxLen); ctx.stroke(); }
function shape(ctx, pts, fill, line, id, amp = 0.8, maxLen = 40) {
  ctx.beginPath(); wpath(ctx, pts, id, amp, true, maxLen); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (line) { ctx.strokeStyle = line; ctx.stroke(); }
}
function circle(ctx, x, y, r, fill, line, id, amp = 0.5) {
  const pts = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU, rr = r + (id == null ? 0 : noise(id + i) * amp);
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < 9; i++) {
    const a = (i + 0.5) / 9 * TAU, p = pts[(i + 1) % 9], c = r / Math.cos(TAU / 18);
    ctx.quadraticCurveTo(x + Math.cos(a) * c, y + Math.sin(a) * c, p[0], p[1]);
  }
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (line) { ctx.strokeStyle = line; ctx.stroke(); }
}

/* ---------------- the figure ----------------
   About 100 units tall: head r 10, torso 32, arm 15 + 15, leg 22 + 22.
   Poses are in figure space: origin on the ground, y up is negative, facing +x. */
function ik(root, target, a, b, pole) {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  let d = Math.hypot(dx, dy) || 0.001;
  if (d > a + b) { const k = d / (a + b); a *= k; b *= k; } // stretch a hair rather than let a foot slide
  d = clamp(d, Math.abs(a - b) + 0.01, a + b);
  const base = Math.atan2(dy, dx);
  const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const j1 = [root[0] + a * Math.cos(base + al), root[1] + a * Math.sin(base + al)];
  const j2 = [root[0] + a * Math.cos(base - al), root[1] + a * Math.sin(base - al)];
  const dot = j => (j[0] - root[0]) * pole[0] + (j[1] - root[1]) * pole[1];
  return dot(j1) > dot(j2) ? j1 : j2;
}

function drawArm(ctx, root, hand, pole, color, st, w, id, sleeve = 0.45) {
  const el = ik(root, hand, 15, 15, pole);
  ctx.strokeStyle = color; ctx.lineWidth = w;
  stroke(ctx, [root, el, hand], id, 0.8);
  const cuff = [lerp(root[0], el[0], sleeve), lerp(root[1], el[1], sleeve)];
  ctx.strokeStyle = color; ctx.lineWidth = w + 4.4; stroke(ctx, [root, cuff], id + 3, 0.3);
  ctx.strokeStyle = color === st.far ? st.shirtFar : st.shirt; ctx.lineWidth = w + 0.6; stroke(ctx, [root, cuff], id + 3, 0.3);
}
function drawLeg(ctx, hip, foot, pole, color, w, id) {
  const knee = ik(hip, foot, 22, 22, pole), a = foot[2] || 0;
  ctx.strokeStyle = color; ctx.lineWidth = w;
  stroke(ctx, [hip, knee, [foot[0], foot[1]], [foot[0] + Math.cos(a) * 8, foot[1] + Math.sin(a) * 8]], id, 0.8);
}

function drawSide(ctx, p, st, w) {
  const hip = p.hip, ux = Math.sin(p.lean), uy = -Math.cos(p.lean), nx = -uy, ny = ux; // n points to the front
  const at = (up, fwd) => [hip[0] + ux * up + nx * fwd, hip[1] + uy * up + ny * fwd];
  const neck = at(31, 0), sh = at(27.5, 0), hl = p.lean * 0.55;
  const off = p.head || [0, 0];
  const head = [neck[0] + Math.sin(hl) * 11.5 + off[0], neck[1] - Math.cos(hl) * 11.5 + off[1]];

  drawArm(ctx, sh, p.hf, p.ef, st.far, st, w, 11);
  drawLeg(ctx, hip, p.ff, p.kf || [1, -0.25], st.far, w, 21);

  if (p.pack) {
    ctx.lineWidth = w * 0.7;
    shape(ctx, [at(8, -5), at(9, -14), at(14, -17), at(27, -15), at(29, -6)], st.pack, st.ink, 31, 0.6);
  }
  ctx.lineWidth = w * 0.75;
  shape(ctx, [at(-2, -5.5), at(14, -5), at(29, -6.5), at(33, 0), at(29, 6.5), at(14, 5), at(-2, 5.5)], st.shirt, st.ink, 41, 0.5);
  if (p.gear) { ctx.lineWidth = 1.6; shape(ctx, [at(6, -4), at(6, 5), at(17, 5.5), at(17, -4)], PAPER, st.ink, 45, 0.2); } // race bib

  ctx.lineWidth = w * 0.8;
  circle(ctx, head[0], head[1], 10, st.skin, st.ink, 51, 0.45);
  ctx.lineWidth = w * 0.7; ctx.strokeStyle = st.ink;
  ctx.beginPath(); ctx.moveTo(head[0] - 8, head[1] - 6);
  ctx.quadraticCurveTo(head[0] - 3 + noise(52), head[1] - 16 + noise(53), head[0] + 7, head[1] - 8); ctx.stroke();
  circle(ctx, head[0] + 4.6, head[1] - 1.5, 1.7, INK);
  if (p.gear || p.lamp) { ctx.strokeStyle = st.shirt; ctx.lineWidth = 3.6; stroke(ctx, [[head[0] - 9.5, head[1] - 3], [head[0] + 9, head[1] - 5.5]], 55, 0.2); } // headband
  if (p.gear) { // its ends flying behind
    ctx.lineWidth = 2.6;
    stroke(ctx, [[head[0] - 10, head[1] - 3], [head[0] - 17, head[1] - 5], [head[0] - 24, head[1] - 2]], 56, 2.4);
    stroke(ctx, [[head[0] - 10, head[1] - 3], [head[0] - 16, head[1]], [head[0] - 21, head[1] + 4]], 57, 2.4);
  }
  ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(head[0] + 3.5, head[1] + 4);
  ctx.quadraticCurveTo(head[0] + 6, head[1] + 5.5, head[0] + 8, head[1] + 3.5); ctx.stroke();

  drawLeg(ctx, hip, p.fn, p.kn || [1, -0.25], st.ink, w, 61);

  if (p.pole) {
    const gx = p.hn[0] - p.pole[0], gy = p.hn[1] - p.pole[1], g = Math.hypot(gx, gy) || 1;
    ctx.strokeStyle = st.ink; ctx.lineWidth = w * 0.55;
    stroke(ctx, [p.pole, [p.hn[0] + gx / g * 6, p.hn[1] + gy / g * 6]], 71, 0.4);
  }
  drawArm(ctx, sh, p.hn, p.en, st.ink, st, w, 81);
  if (p.lamp) headlamp(ctx, head, p.lamp);
  if (p.ball) circle(ctx, p.hn[0], p.hn[1], 4, st.ball);
  if (p.mug) {
    const [mx, my] = p.hn;
    ctx.lineWidth = w * 0.6;
    ctx.strokeStyle = st.ink; ctx.beginPath(); ctx.arc(mx + 10, my - 2, 3.4, -1.4, 1.4); ctx.stroke();
    shape(ctx, [[mx, my - 8], [mx + 10, my - 8], [mx + 9, my + 3], [mx + 1, my + 3]], st.mug, st.ink, 91, 0.3);
    if (p.steam > 0.05) {
      ctx.save(); ctx.globalAlpha *= p.steam * 0.75; ctx.strokeStyle = STEAM; ctx.lineWidth = 1.5;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        for (let k = 0; k <= 10; k++) {
          const x = mx + 3 + i * 5 + Math.sin(k * 0.9 + (p.clock || 0) * 3 + i * 2) * 2.2 * (k / 10 + 0.3), y = my - 11 - k * 2.2;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

function drawBar(ctx, y, st, w) {
  ctx.strokeStyle = st.ink; ctx.lineWidth = w * 0.85; stroke(ctx, [[-41, y], [41, y]], 101, 0.5);
  ctx.lineWidth = w * 0.6;
  for (const m of [-1, 1]) {
    shape(ctx, [[m * 27, y - 13], [m * 33, y - 13], [m * 33, y + 13], [m * 27, y + 13]], st.plate, st.ink, 103 + m, 0.35);
    shape(ctx, [[m * 34.5, y - 9], [m * 38.5, y - 9], [m * 38.5, y + 9], [m * 34.5, y + 9]], st.plate, st.ink, 107 + m, 0.35);
  }
}
// three stumps and two bails; once hit, the bails fly and a stump leans back
function drawStumps(ctx, st, since = -1) {
  const k = clamp(since / 0.25, 0, 1);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 6, tip = [x + (i === 1 ? 13 : 0) * k, -30 + (i === 1 ? 4 : 0) * k];
    ctx.strokeStyle = st.ink; ctx.lineWidth = 4.4; stroke(ctx, [[x, 0], tip], 132 + i, 0.4);
    ctx.strokeStyle = st.bat; ctx.lineWidth = 2; stroke(ctx, [[x, -1], [tip[0], tip[1] + 1]], 132 + i, 0.4);
  }
  ctx.strokeStyle = st.ink; ctx.lineWidth = 2.2;
  for (const m of [0, 1]) {
    const v = clamp(since, 0, 0.617), x = -3.5 + m * 7 + v * (6 + m * 10), // in the air for 0.617s
      y = Math.min(-1.5, -32.5 - 110 * v + 260 * v * v), a = y < -1.5 ? v * (11 + m * 5) : 0;
    stroke(ctx, [[x - Math.cos(a) * 3.2, y - Math.sin(a) * 3.2], [x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2]], 136 + m, 0.3);
  }
}
function drawBall(ctx, x, y, s, st) {
  ctx.lineWidth = 1.4;
  circle(ctx, x, y, Math.max(2.6, 4 * s), st.ball, INK, null);
}
function drawFront(ctx, p, st, w) {
  const hipY = p.hipY, shY = p.shY, headY = shY - 14.5;
  for (const m of [-1, 1]) {
    const root = [m * 4.5, hipY], foot = [m * 13, 0], k = ik(root, foot, 22, 22, [m, 0]);
    const dx = foot[0] - root[0], dy = foot[1] - root[1];
    const t = ((k[0] - root[0]) * dx + (k[1] - root[1]) * dy) / (dx * dx + dy * dy);
    const bx = root[0] + dx * t, by = root[1] + dy * t;
    const knee = [bx + (k[0] - bx) * 0.6, by + (k[1] - by) * 0.6]; // knees mostly come toward the viewer
    ctx.strokeStyle = st.ink; ctx.lineWidth = w;
    stroke(ctx, [root, knee, foot, [foot[0] + m * 6, foot[1]]], 111 + m, 0.8);
  }
  ctx.lineWidth = w * 0.75;
  shape(ctx, [[-6, hipY + 2], [6, hipY + 2], [9.5, shY], [4, shY - 4], [-4, shY - 4], [-9.5, shY]], st.shirt, st.ink, 121, 0.5);
  ctx.lineWidth = w * 0.8;
  circle(ctx, 0, headY, 10, st.skin, st.ink, 131, 0.45);
  ctx.lineWidth = w * 0.7; ctx.strokeStyle = st.ink;
  ctx.beginPath(); ctx.moveTo(-7, headY - 7); ctx.quadraticCurveTo(-1 + noise(132), headY - 17, 8, headY - 6); ctx.stroke();
  circle(ctx, -3.5, headY - 1, 1.6, INK); circle(ctx, 3.5, headY - 1, 1.6, INK);
  ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-3, headY + 4.5);
  ctx.quadraticCurveTo(0, headY + (p.strain > 0.5 ? 3.5 : 6.5), 3, headY + 4.5); ctx.stroke();
  if (p.barY != null) drawBar(ctx, p.barY, st, w);
  for (const m of [-1, 1]) {
    const hand = [m * p.handX, p.barY != null ? p.barY : p.handY];
    drawArm(ctx, [m * 8.5, shY + 1], hand, [m, 0.55], st.ink, st, w, 141 + m, 0.28);
    if (p.barY != null) circle(ctx, hand[0], hand[1], 2.7, st.ink);
  }
}

// o: x, y (ground point on canvas), s (px per unit), face
function drawFigure(ctx, pose, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.s * (pose.view === 'front' ? 1 : (o.face || 1)), o.s);
  (pose.view === 'front' ? drawFront : drawSide)(ctx, pose, STYLE, Math.max(4.1, 1.5 / o.s));
  ctx.restore();
}

/* ---------------- poses ---------------- */
function mix(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k];
    if (typeof x === 'number' && typeof y === 'number') out[k] = lerp(x, y, t);
    else if (Array.isArray(x) && Array.isArray(y)) out[k] = x.map((v, i) => lerp(v, y[i] === undefined ? v : y[i], t));
    else out[k] = t < 0.5 ? x : y;
  }
  return out;
}
const stand = () => ({ hip: [0, -43.3], lean: 0.02, hn: [9, -44], hf: [-9, -45], en: [-1, 0.2], ef: [-1, 0.2], fn: [4, 0, 0], ff: [-4, 0, 0] });
const trekStand = () => ({ ...stand(), pack: true, pole: [22, 0], hn: [17, -46], en: [-0.5, 1] });
const fallPose = () => ({ hip: [0, -42], lean: 0.1, hn: [15, -92], hf: [-15, -86], en: [1, 0.4], ef: [-1, 0.4], fn: [13, -9, 0.35], ff: [-11, -5, 0.7] });
const crouch = () => ({ hip: [-3, -28], lean: 0.45, hn: [23, -35], hf: [18, -33], en: [-1, 0.3], ef: [-1, 0.3], fn: [8, 0, 0], ff: [-8, 0, 0] });
const divePose = () => ({ hip: [0, -40], lean: 1.25, hn: [53, -37], hf: [50, -42], en: [0, -1], ef: [0, -1], fn: [-36, -40, 2.9], ff: [-34, -30, 2.9], kn: [0.3, 1], kf: [0.3, 1] });
const stretchPose = () => ({ hip: [0, -44], lean: -0.04, hn: [13, -97], hf: [-14, -97], en: [1, 0], ef: [-1, 0], fn: [5, 0, 0], ff: [-5, 0, 0] });

// Gaits. beta = share of the cycle a foot is planted; L = ground covered per cycle.
// While planted a foot moves back exactly as fast as the body moves forward, so it never slides.
const GAITS = {
  run:  { L: 96, beta: 0.34, h: 39.8, bob: -2.3, lean: 0.22, arm: [-1.25, 0.65, 1.35, 1.6], // upper arm back / front, elbow bend back / front
          swing: [[-25, 15, 1.25], [-9, 22, 0.95], [11, 16, 0.15], [21, 8, -0.15]] },
  trek: { L: 50, beta: 0.62, h: 40.8, bob: 1.1, lean: 0.25, arm: [-0.55, 0.65, 0.35, 0.5],
          swing: [[-9, 7, 0.55], [2, 10, 0.1], [11, 7, -0.1]] },
};
function catmull(pts, u) {
  const n = pts.length - 3, f = clamp(u, 0, 0.99999) * n, i = Math.floor(f), t = f - i;
  const [p0, p1, p2, p3] = [pts[i], pts[i + 1], pts[i + 2], pts[i + 3]];
  return p1.map((v, k) => 0.5 * (2 * v + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * v + 4 * p2[k] - p3[k]) * t * t + (3 * v - p0[k] - 3 * p2[k] + p3[k]) * t * t * t));
}
const flat = () => 0;
function legAt(g, phi, ground) {
  const half = g.beta * g.L / 2;
  const slope = x => Math.atan2(ground(x + 4) - ground(x - 4), 8);
  if (phi < g.beta) { const x = half - phi * g.L; return [x, ground(x), slope(x)]; }
  const pts = [[-half + 8, 0, 0], [-half, 0, 0.3], ...g.swing, [half, 0, 0], [half - 8, 0, 0]];
  const [x, lift, ang] = catmull(pts, (phi - g.beta) / (1 - g.beta));
  return [x, ground(x) - Math.max(0, lift), ang + slope(x)];
}
function gait(kind, phase, ground = flat) {
  const g = GAITS[kind], phi = frac(phase), half = g.beta * g.L / 2;
  const tilt = Math.abs(ground(half) - ground(-half)) / (2 * half);
  const h = g.h - tilt * half * 0.85 + g.bob * Math.cos(2 * TAU * (phi - g.beta / 2));
  const lean = g.lean + (ground(half) < ground(-half) ? tilt * 0.2 : -tilt * 0.35);
  const sh = [Math.sin(lean) * 27.5, -h - Math.cos(lean) * 27.5];
  const [backA, fwdA, backB, fwdB] = g.arm;
  const arm = f => { const k = (f + 1) / 2, a = lerp(backA, fwdA, k), b = a + lerp(backB, fwdB, k);
    return [sh[0] + (Math.sin(a) + Math.sin(b)) * 15, sh[1] + (Math.cos(a) + Math.cos(b)) * 15]; };
  const swing = -Math.cos(TAU * phi); // arms move against the legs
  const p = { hip: [0, -h], lean, fn: legAt(g, phi, ground), ff: legAt(g, frac(phi + 0.5), ground),
    hn: arm(swing), hf: arm(-swing), en: [-1, 0.35], ef: [-1, 0.35] };
  if (kind === 'trek') {
    const psi = frac(phi + 0.5), from = 31, plant = 0.62;
    let tx, lift = 0;
    if (psi < plant) tx = from - psi * g.L;
    else { const u = (psi - plant) / (1 - plant); tx = lerp(from - plant * g.L, from, ease(u)); lift = Math.sin(Math.PI * u) * 9; }
    p.pole = [tx, ground(tx) - lift];
    p.hn = [sh[0] + 13 + (tx - 18) * 0.2, sh[1] + 14];
    p.en = [-0.5, 1];
    p.pack = true;
  }
  return p;
}

function typing(t) {
  const c = ((t % 6) + 6) % 6, think = ease((c - 4.1) / 0.4) - ease((c - 5.5) / 0.4);
  const busy = think < 0.3 ? 1 : 0;
  const jn = busy * Math.max(0, Math.sin(t * 19)) * 2.6, jf = busy * Math.max(0, Math.sin(t * 19 + 2.4)) * 2.6;
  return { hip: [-3, -27], lean: lerp(0.14, -0.12, think),
    hn: [lerp(22 + busy * Math.sin(t * 7.3) * 1.6, 5, think), lerp(-43 - jn, -61, think)],
    hf: [27 - busy * Math.sin(t * 5.1) * 1.6, -43 - jf],
    en: [-0.4, 1], ef: [-0.4, 1], fn: [21, 0, 0], ff: [14, 0, 0], kn: [1, -1], kf: [1, -1] };
}
function sipping(t) {
  const c = ((t % 4.4) + 4.4) % 4.4, up = ease((c - 1.5) / 0.6) - ease((c - 3.3) / 0.6);
  const hip = [-4, -21], lean = lerp(0.08, -0.13, up);
  const head = [hip[0] + Math.sin(lean) * 31 + Math.sin(lean * 0.55) * 11.5, hip[1] - Math.cos(lean) * 31 - Math.cos(lean * 0.55) * 11.5];
  return { hip, lean, hn: [lerp(16, head[0] + 10, up), lerp(-35, head[1] + 7, up)], hf: [13, -28],
    en: [0.15, 1], ef: [-0.6, 1], fn: [20, 0, 0], ff: [13, 0, 0], kn: [1, -1], kf: [1, -1],
    mug: true, steam: 1 - up, clock: t };
}
const LIFT = [ // time, hip y, shoulder y, bar y
  [0.0, -22, -45, -13], [0.55, -22, -45, -13], [1.1, -32, -60, -31], [1.42, -44, -75, -51], [1.72, -34, -63, -66],
  [2.2, -43, -72, -71], [2.65, -43, -72, -71], [2.92, -37, -66, -65], [3.3, -44, -76, -109], [4.2, -43.5, -75, -108],
  [4.65, -42, -72, -71], [5.35, -22, -45, -13], [5.6, -22, -45, -13]];
function lifting(t) {
  t = ((t % 5.6) + 5.6) % 5.6;
  let i = 0;
  while (i < LIFT.length - 2 && t > LIFT[i + 1][0]) i++;
  const a = LIFT[i], b = LIFT[i + 1], u = ease((t - a[0]) / (b[0] - a[0]));
  const shake = t > 3.35 && t < 4.15 ? Math.sin(t * 38) * 0.7 : 0;
  return { view: 'front', hipY: lerp(a[1], b[1], u), shY: lerp(a[2], b[2], u), barY: lerp(a[3], b[3], u) + shake,
    handX: 17, handY: 0, strain: (t > 0.8 && t < 1.8) || (t > 2.9 && t < 4.4) ? 1 : 0 };
}
const frontStand = () => ({ view: 'front', hipY: -43.3, shY: -72, barY: null, handX: 14, handY: -44, strain: 0 });
const frontGrip = () => ({ view: 'front', hipY: -22, shY: -45, barY: null, handX: 17, handY: -13, strain: 0 });

// Bowling, right arm over, toward stumps on the right. x is measured along the ground from the end of the run-up.
const BOWL = [ // time, x, hip y, lean, bowling arm angle and reach, front arm angle and reach, near foot x, y, tilt, far foot x, y, tilt
  [0.00, 0, -42, 0.12, 0.3, 16, -0.6, 20, 8, -14, 0.2, -8, 0, 0.6],
  [0.22, 56, -52, -0.08, -0.2, 14, -0.95, 30, 62, -16, 0.1, 30, -18, 0.7],
  [0.40, 94, -39, -0.24, 1.4, 27, -0.85, 30, 90, 0, 0, 118, -18, -0.1],
  [0.54, 112, -37, -0.10, 3.3, 30, -0.5, 29, 90, 0, 0.5, 136, 0, 0],
  [0.64, 122, -41, 0.22, 4.95, 33, 1.2, 22, 96, -6, 1.0, 136, 0, 0],
  [0.80, 138, -40, 0.75, 7.4, 30, 2.6, 26, 130, -16, 0.5, 136, 0, 0.1],
  [1.00, 156, -40, 0.45, 7.9, 29, 2.2, 26, 170, 0, 0, 138, -2, 0.6],
  [1.15, 161, -42, 0.2, 7.9, 28, 1.9, 27, 170, 0, 0, 150, -6, 0.3],
  [1.30, 164, -43.3, 0.02, 7.8, 29, 1.8, 29, 170, 0, 0, 160, 0, 0]];
const RELEASE = 0.64, FOLLOW = 164;
function delivery(t) {
  let i = 0;
  while (i < BOWL.length - 2 && t > BOWL[i + 1][0]) i++;
  const a = BOWL[i], b = BOWL[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1);
  const slope = (j, k) => { // smooth through the keys, but a planted foot stays planted
    const p = BOWL[Math.max(0, j - 1)], c = BOWL[j], n = BOWL[Math.min(BOWL.length - 1, j + 1)];
    return p !== c && n !== c && (p[k] === c[k] || n[k] === c[k]) ? 0 : (n[k] - p[k]) / (n[0] - p[0]);
  };
  const [, x, hy, lean, ba, br, fa, fr, nx, ny, na, fx, fy, ft] = a.map((v, k) => (2 * u ** 3 - 3 * u * u + 1) * v + (u ** 3 - 2 * u * u + u) * h * slope(i, k)
    + (3 * u * u - 2 * u ** 3) * b[k] + (u ** 3 - u * u) * h * slope(i + 1, k));
  const sh = [Math.sin(lean) * 27.5, hy - Math.cos(lean) * 27.5];
  return { x, pose: { hip: [0, hy], lean, hn: [sh[0] + Math.cos(ba) * br, sh[1] + Math.sin(ba) * br], hf: [sh[0] + Math.cos(fa) * fr, sh[1] + Math.sin(fa) * fr],
    en: [-0.4, 1], ef: [-0.4, 1], fn: [nx - x, Math.min(0, ny), na], ff: [fx - x, Math.min(0, fy), ft], ball: t < RELEASE } };
}
const pickUp = () => ({ hip: [-3, -22], lean: 1.1, hn: [22, -5], hf: [12, -14], en: [-0.4, 1], ef: [-0.6, 1], fn: [8, 0, 0], ff: [-8, 0, 0], head: [2, 3] });
// One ball: run up, deliver, hit the stumps, celebrate, collect the ball as it rolls back, return to the mark.
// Everything is in figure units from the mark: R = length of the run-up, far = distance to the stumps.
function bowling(t, R, far) {
  const run = 1.5 * R / 250, t0 = 0.7 + run, let_go = t0 + RELEASE, d = delivery(RELEASE);
  const from = [R + d.x + d.pose.hn[0], d.pose.hn[1]], end = R + FOLLOW, hit = let_go + (far - 6 - from[0]) / 430;
  const cheer = Math.max(t0 + 1.3, hit + 0.15), roll = cheer + 1.15, pick = roll + 0.7, back = pick + 0.5, total = back + end / 165 + 0.3;
  t %= total;
  const o = { face: 1, ball: null, hit: t < pick ? t - hit : -1 };
  if (t < 0.7) return { ...o, key: 'bowl-mark', x: 0, pose: { ...stand(), hn: [14, -58], ball: true } };
  if (t < t0) { const x = R * ((t - 0.7) / run) ** 1.5; return { ...o, key: 'bowl-run', x, pose: { ...gait('run', x / GAITS.run.L), ball: true } }; }
  if (t > let_go && t < hit) { // full of a length: it pitches, then rises to the top of the stumps
    const u = (t - let_go) / (hit - let_go), y = u < 0.62 ? lerp(from[1], -4, (u / 0.62) ** 1.6) : lerp(-4, -21, Math.sin((u - 0.62) / 0.38 * Math.PI / 2));
    o.ball = [lerp(from[0], far - 6, u), y];
  } else if (t >= hit && t < roll) { const v = clamp((t - hit) / 0.4, 0, 1); o.ball = [far - 6 - 12 * v, lerp(-21, -4, v * v)]; }
  else if (t >= roll && t < pick + 0.25) o.ball = [lerp(far - 18, end + 22, ease((t - roll) / 0.7)), -4];
  if (t < cheer && t < t0 + 1.3) { const q = delivery(t - t0); return { ...o, key: 'bowl', x: R + q.x, pose: q.pose }; }
  if (t < cheer) return { ...o, key: 'bowl-wait', x: end, pose: stand() };
  if (t < roll) {
    const hop = Math.abs(Math.sin((t - cheer) / 0.5 * Math.PI)) * (t < cheer + 1 ? 12 : 0), p = stretchPose();
    return { ...o, key: 'bowl-cheer', x: end, pose: { ...p, hip: [0, -44 - hop], hn: [15, -97 - hop], hf: [-16, -96 - hop], fn: [6, -hop, 0.2], ff: [-6, -hop, 0.2] } };
  }
  if (t < pick) return { ...o, key: 'bowl-wait', x: end, pose: stand() };
  if (t < back) return { ...o, key: 'bowl-pick', x: end, pose: { ...mix(stand(), pickUp(), ease((t - pick) / 0.25) - ease((t - pick - 0.25) / 0.25)), ball: t > pick + 0.25 } };
  const x = Math.max(0, end - (t - back) * 165);
  return { ...o, key: x ? 'bowl-back' : 'bowl-mark', face: x ? -1 : 1, x, pose: x ? { ...gait('run', (end - x) / GAITS.run.L), ball: true } : { ...stand(), hn: [14, -58], ball: true } };
}

function swimming(phase) {
  const hip = [-18, 1], lean = 1.5, sh = [hip[0] + Math.sin(lean) * 27.5, hip[1] - Math.cos(lean) * 27.5];
  const q = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const hand = psi => {
    const p = psi < 0.5 ? q([28, 1], [8, 36], [-21, 6], psi * 2) : q([-21, 4], [-6, -68], [29, 0], (psi - 0.5) * 2);
    return [sh[0] + p[0], sh[1] + p[1]];
  };
  const kick = Math.sin(TAU * phase * 3);
  return { hip, lean, hn: hand(frac(phase)), hf: hand(frac(phase + 0.5)), en: [0, -1], ef: [0, -1],
    fn: [-59, 3 + kick * 8, Math.PI - kick * 0.35], ff: [-59, 3 - kick * 8, Math.PI + kick * 0.35], kn: [0, 1], kf: [0, 1] };
}

// droplets at the hand entry and the kicking feet, drawn after the water
function splashes(ctx, x, y, s, face, phase, color) {
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, 2 * s);
  const k = frac(phase * 2), f = frac(phase * 3);
  const drop = (px, up, lean, len, id) => stroke(ctx, [[x + face * px * s, y - up * s], [x + face * (px + lean) * s, y - (up + len) * s]], id, 0.4);
  if (k < 0.4) for (let i = 0; i < 4; i++) drop(34 + i * 5, 3 + k * 16, (i - 1) * 4, 5 + (i % 2) * 3, 950 + i);
  for (let i = 0; i < 3; i++) drop(-58 - i * 8, 4 + frac(f + i * 0.33) * 12, -3 - i, 4, 960 + i);
}

/* ---------------- props (figure space) ---------------- */
function inFigureSpace(ctx, x, y, s, face, fn) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s); fn(); ctx.restore();
}
// two posts and a chequered banner, 62 wide and just taller than the figure with its arms up
function finishLine(ctx, taped) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
  for (const x of [0, 62]) stroke(ctx, [[x, 0], [x, -120]], 240 + x, 0.7);
  ctx.lineWidth = 2; shape(ctx, [[-2, -121], [64, -121], [64, -104], [-2, -104]], PAPER, INK, 242, 0.3);
  ctx.fillStyle = INK;
  for (let i = 0; i < 16; i++) if ((i + (i >> 3)) % 2) ctx.fillRect(-1 + (i & 7) * 8, i < 8 ? -120.5 : -112.5, 8, 8);
  if (taped) { ctx.strokeStyle = TEAL; ctx.lineWidth = 3.4; stroke(ctx, [[1, -60], [61, -60]], 243, 1.4); }
}
// the broken tape, streaming from the runner's chest
function streamers(ctx, x, y, s, dx, dy) {
  ctx.strokeStyle = TEAL; ctx.lineWidth = 3.2 * s;
  for (const m of [-1, 1]) stroke(ctx, [0, 1, 2, 3].map(i => [x + (dx * i * 13 - dy * m * i * 4) * s, y + (dy * i * 13 + dx * m * i * 4) * s]), 990 + m * 3, 5 * s);
}
function deskProps(ctx) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
  stroke(ctx, [[-15, -23], [8, -23]], 201); stroke(ctx, [[-15, -23], [-19, -56]], 202);
  stroke(ctx, [[-4, -23], [-4, -4]], 203); stroke(ctx, [[-14, -1], [7, -1]], 204);
  stroke(ctx, [[11, -38], [59, -38]], 205); stroke(ctx, [[15, -38], [14, 0]], 206); stroke(ctx, [[55, -38], [56, 0]], 207);
  stroke(ctx, [[18, -41], [35, -41]], 208); ctx.lineWidth = 4; stroke(ctx, [[35, -41], [43, -62]], 209);
  ctx.lineWidth = 2.4;
  shape(ctx, [[47, -48], [54, -48], [53, -39], [48, -39]], STYLE.mug, INK, 210, 0.3);
}
function rockProp(ctx) {
  ctx.lineWidth = 3;
  shape(ctx, [[-23, 0], [-18, -14], [-6, -20], [7, -17], [12, -7], [14, 0]], ROCK, INK, 220, 0.8);
}
function restingPack(ctx) {
  const st = STYLE;
  ctx.strokeStyle = st.ink; ctx.lineWidth = 3;
  stroke(ctx, [[-51, 0], [-36, -33]], 230, 0.4);
  shape(ctx, [[-43, 0], [-44, -15], [-38, -21], [-31, -18], [-29, 0]], st.pack, st.ink, 231, 0.6);
  ctx.lineWidth = 2; stroke(ctx, [[-42, -9], [-31, -9]], 232, 0.4);
}
/* ---------------- the lights, for dark mode ---------------- */
const lamplight = a => `rgba(255,214,135,${a})`;
// a lamp on the headband and its soft beam, in figure space. on: 0 to 1; reach: how far ahead it falls; ground: its height ahead
function headlamp(ctx, head, { on, reach, ground = flat }) {
  const x = head[0] + 9, y = head[1] - 4.5;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x - 20, y - 120); ctx.lineTo(x - 20, ground(x - 20)); // the light stops at the ground
  for (let i = 0; i <= 20; i++) ctx.lineTo(x + i * 9, ground(x + i * 9));
  ctx.lineTo(x + 180, y - 120); ctx.closePath(); ctx.clip();
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(ground(70) - ground(0), 70)); ctx.translate(-x, -y); // and follows the slope
  for (let i = 0; reach && i < 4; i++) { // narrower and narrower cones on top of each other, so the edges stay soft
    const far = (128 - i * 10) * reach, near = (34 + i * 11) * reach;
    const beam = ctx.createLinearGradient(x, y, x + far, y + 55);
    beam.addColorStop(0, lamplight(0.15 * on)); beam.addColorStop(1, lamplight(0));
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(x, y - 1.5);
    ctx.lineTo(x + far, y + 30 + i * 4); ctx.lineTo(x + far * 0.92, 2); ctx.lineTo(x + near, 2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const halo = ctx.createRadialGradient(x, y, 0, x, y, 11);
  halo.addColorStop(0, lamplight(0.7 * on)); halo.addColorStop(1, lamplight(0));
  ctx.fillStyle = halo; ctx.fillRect(x - 11, y - 11, 22, 22);
  ctx.restore();
  ctx.lineWidth = 1.8;
  circle(ctx, x - 0.5, y, 3, '#ffe6ab', INK);
}
// an angled lamp at the far end of the desk, in the desk's figure space. on: how bright the shade is
function deskLamp(ctx, on) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3.2; stroke(ctx, [[53, -40], [62, -40]], 211, 0.3);
  ctx.lineWidth = 2.4; stroke(ctx, [[58, -40], [64, -60], [52, -76]], 212, 0.5);
  const shade = [[49, -81], [55, -73], [47, -65], [39, -76]];
  shape(ctx, shade, PAPER, null, 213, 0.3);
  ctx.save(); ctx.globalAlpha = on; shape(ctx, shade, '#ffd98a', null, 213, 0.3); ctx.restore();
  shape(ctx, shade, null, INK, 213, 0.3);
}
// its light over the desk and whoever sits at it, drawn after them; nothing falls below the line they stand on
function deskGlow(ctx, g, on) {
  inFigureSpace(ctx, g.xdesk, g.y2, g.s, -1, () => {
    ctx.beginPath(); ctx.rect(-60, -160, 200, 160); ctx.clip();
    const halo = ctx.createRadialGradient(38, -54, 0, 38, -54, 62);
    halo.addColorStop(0, lamplight(0.24 * on)); halo.addColorStop(1, lamplight(0));
    ctx.fillStyle = halo; ctx.fillRect(-24, -116, 124, 124);
    const cone = ctx.createLinearGradient(43, -72, 30, -38);
    cone.addColorStop(0, lamplight(0.42 * on)); cone.addColorStop(1, lamplight(0.1 * on));
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(39, -76); ctx.lineTo(47, -65); ctx.lineTo(60, -38); ctx.lineTo(10, -38); ctx.closePath(); ctx.fill();
  });
}

// a floodlight behind the middle of the pitch, in figure space. on: how bright its lamps are; high: how tall its pole is
function floodlight(ctx, on, high) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3; stroke(ctx, [[0, 0], [0, -high]], 250, 0.5);
  ctx.lineWidth = 2.2; shape(ctx, [[-19, -high - 19], [19, -high - 19], [19, -high], [-19, -high]], PAPER, INK, 251, 0.3);
  ctx.save(); ctx.globalAlpha = on; ctx.fillStyle = '#ffe6ab';
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(-13.5 + (i % 4) * 9, -high - (i < 4 ? 14 : 5), 2.8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// its light over the pitch and the bowler, drawn after them; half: half the length of the pitch
function floodGlow(ctx, g, on, high) {
  const half = (g.xstump - g.xbowl) / 2 / g.s;
  inFigureSpace(ctx, (g.xbowl + g.xstump) / 2, g.y3, g.s, 1, () => {
    for (let i = 0; i < 4; i++) { // narrower and narrower on top of each other, so the edges stay soft
      const cone = ctx.createLinearGradient(0, -high, 0, 0), w = half * (1.08 - i * 0.16);
      cone.addColorStop(0, lamplight(0.12 * on)); cone.addColorStop(1, lamplight(0.02 * on));
      ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(-17, -high); ctx.lineTo(17, -high); ctx.lineTo(w, 0); ctx.lineTo(-w, 0); ctx.closePath(); ctx.fill();
    }
    const halo = ctx.createRadialGradient(0, -high - 9, 0, 0, -high - 9, 36);
    halo.addColorStop(0, lamplight(0.3 * on)); halo.addColorStop(1, lamplight(0));
    ctx.fillStyle = halo; ctx.fillRect(-36, -high - 45, 72, 72);
  });
}

/* ---------------- the page's ledges, mountain and water ---------------- */
const stage = $('#stage');

function terrain(g, x) {
  const p = g.ridge;
  for (let i = 0; i < p.length - 1; i++) if (x >= p[i][0] && x <= p[i + 1][0]) return lerp(p[i][1], p[i + 1][1], (x - p[i][0]) / (p[i + 1][0] - p[i][0]));
  return g.yg;
}

// How far each drawing has come out of its line: 0 hidden, 1 out, a little over 1 as it springs.
const spring = t => t <= 0 ? 0 : t > 0.9 ? 1 : 1 - Math.exp(-6.5 * t) * Math.cos(11 * t);
let desklight = 0, pitchlight = 0; // how bright the desk lamp and the floodlight are
const ALL_IN = { finish: 0, desk: 0, bar: 0, cricket: 0, sea: 0, hill: 0 };
const popAt = t => ({ finish: spring(t - 0.35), desk: spring(t - 0.5), bar: spring(t - 0.65), cricket: spring(t - 0.8), sea: ease((t - 0.7) / 0.9), hill: spring(t - 1.2) });

function scene(ctx, g, pop, frame) {
  const { s } = g;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  stroke(ctx, [[g.a1, g.y1 + 2], [g.b1, g.y1 + 2]], 301, 1.3, 60);
  stroke(ctx, [[g.a1, g.y2 + 2], [g.b1, g.y2 + 2]], 302, 1.3, 60);
  if (g.y3 !== g.y2) stroke(ctx, [[g.a1, g.y3 + 2], [g.b1, g.y3 + 2]], 303, 1.3, 60);
  const grow = (x, y, k, face, fn) => { if (k > 0.02) { ctx.save(); ctx.translate(x, y); ctx.scale(s * k * face, s * k); fn(); ctx.restore(); } };

  if (pop.hill > 0.02) { // the mountain rises out of its ground line
    const mid = (g.xl + g.xb) / 2, out = ease(pop.hill);
    ctx.lineWidth = 2.4;
    stroke(ctx, [[lerp(mid, 0, out), g.yg + 2], [lerp(mid, g.sea1, out), g.yg + 2]], 311, 1.3, 60);
    ctx.save(); ctx.translate(0, g.yg); ctx.scale(1, pop.hill); ctx.translate(0, -g.yg);
    ctx.beginPath(); wpath(ctx, g.ridge, 310, 1.6, false, 26); ctx.fillStyle = PAPER; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.5;
    const snowY = g.ys + g.rise * 0.2;
    stroke(ctx, [[lerp(g.xl, g.xs1, 0.8), snowY - 2], [g.xs1 + 2, snowY + 8], [g.xs1 + 12, snowY - 3], [lerp(g.xs1, g.xs2, 0.6), snowY + 7], [g.xs2 - 4, snowY - 5], [g.xs2 + 12, snowY + 3]], 312, 1);
    for (let i = 0; i < 9; i++) {
      const x = lerp(g.xs1, g.xb - (g.xb - g.xl) * 0.2, rnd(i + 3)), top = terrain(g, x);
      const y = lerp(top + 16, g.yg - 6, rnd(i + 40));
      if (y > top + 12 && y < g.yg - 3) stroke(ctx, [[x, y], [x - 7 - rnd(i) * 8, y + 7 + rnd(i) * 5]], 320 + i, 0.8);
    }
    // flag on the summit
    ctx.lineWidth = 2.2; stroke(ctx, [[g.xs1 + 4, g.ys], [g.xs1 + 4, g.ys - 46 * s]], 330, 0.7);
    ctx.lineWidth = 1.8;
    shape(ctx, [[g.xs1 + 4, g.ys - 46 * s], [g.xs1 - 20 * s, g.ys - 40 * s + noise(331) * 2], [g.xs1 + 4, g.ys - 33 * s]], PAPER, INK, 332, 0.7);
    grow(g.xsit, g.ys + 1, 1, 1, () => { rockProp(ctx); if (frame && frame.seated) restingPack(ctx); });
    ctx.restore();
  }
  if (g.finish) grow(g.finish, g.y1, pop.finish, 1, () => finishLine(ctx, !frame || frame.taped));
  grow(g.xdesk, g.y2, pop.desk, -1, () => { deskProps(ctx); if (dark) deskLamp(ctx, frame ? desklight : 0); });
  if (!(frame && frame.usingBar)) grow(g.xbar, g.y3, pop.bar, 1, () => drawBar(ctx, -13, STYLE, 4.1));
  if (dark) grow((g.xbowl + g.xstump) / 2, g.y3, pop.cricket, 1, () => floodlight(ctx, frame ? pitchlight : 0, g.pole));
  const bowl = frame && frame.bowl; // stumps at the far end, the ball waiting at the bowler's mark
  grow(g.xstump, g.y3, pop.cricket, 1, () => drawStumps(ctx, STYLE, bowl ? bowl.hit : -1));
  if (bowl) { if (bowl.ball) drawBall(ctx, g.xbowl + bowl.ball[0] * s, g.y3 + bowl.ball[1] * s, s, STYLE); }
  else grow(g.xbowl + 10 * s, g.y3, pop.cricket, 1, () => drawBall(ctx, 0, -4, 1, STYLE));
}
// A flat line while the page is still; it loosens into waves. Drawn over the swimmer so the submerged half fades.
function water(ctx, g, t, k) {
  const { s, y4 } = g, x0 = lerp(g.a1, g.sea0, k), x1 = lerp(g.b1, g.sea1, k);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  if (!k) return stroke(ctx, [[x0, y4], [x1, y4]], 340, 1.3, 60);
  const wave = [];
  for (let x = x0; x <= x1; x += 9) wave.push([x, y4 + Math.sin(x * 0.17 - t * 2.2) * 2.6 * s * k]);
  ctx.beginPath(); wpath(ctx, wave, 340, 0.6, false, 20);
  ctx.lineTo(wave[wave.length - 1][0], y4 + 27 * s); ctx.lineTo(x0, y4 + 27 * s); ctx.closePath();
  ctx.fillStyle = WATER; ctx.fill();
  stroke(ctx, wave, 340, 0.6, 20);
  ctx.save(); ctx.globalAlpha = ease(k * 2 - 1); ctx.lineWidth = 1.5;
  for (let i = 0; g.sea0 + 30 + i * 74 < g.sea1 - 30; i++) {
    const x = g.sea0 + 30 + i * 74 + rnd(i) * 30, y = y4 + (10 + rnd(i + 4) * 13) * s;
    stroke(ctx, [[x, y], [x + 7, y - 3], [x + 14, y], [x + 21, y - 3]], 350 + i, 0.5);
  }
  ctx.restore();
}

/* ---------------- getting about ---------------- */
// An easy, long stride for the race and for getting about.
GAITS.race = { L: 150, beta: 0.24, h: 39.5, bob: -2.8, lean: 0.24, arm: [-1.25, 0.8, 1.4, 1.6], swing: [[-27, 17, 1.25], [-9, 24, 0.93], [15, 18, 0.12], [25, 9, -0.18]] };
// A bounding sprint: short contact, long flight. Feet are still planted exactly.
GAITS.sprint = { L: 200, beta: 0.18, h: 39, bob: -4, lean: 0.38, arm: [-1.4, 1.0, 1.5, 1.7], swing: [[-30, 20, 1.3], [-8, 28, 0.9], [18, 22, 0.1], [30, 10, -0.2]] };
const leapPose = () => ({ hip: [0, -44], lean: 0.05, hn: [7, -97], hf: [-10, -52], en: [1, 0], ef: [-1, 0], fn: [5, -2, 0.9], ff: [-7, -10, 1.0] });

// when the activity changes, ease from whatever was last drawn instead of snapping
function blendPose(o, key, target, dt) {
  if (key !== o.key) { o.prev = o.last; o.key = key; o.blend = 0; }
  o.blend = Math.min(1, o.blend + dt / 0.17);
  o.last = o.prev ? mix(o.prev, target, ease(o.blend)) : target;
  return o.last;
}
function poof(ctx, p) {
  const r = 8 + p.t * 70;
  ctx.save(); ctx.globalAlpha = clamp(1 - p.t / 0.32, 0, 1); ctx.strokeStyle = INK; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + 0.4;
    const at = q => [p.x + Math.cos(a) * q * 0.55, p.y - 30 + Math.sin(a) * q]; // narrow, to stay in the margin
    stroke(ctx, [at(r), at(r + 8)], 980 + i, 0.5);
  }
  ctx.restore();
}
// The opening: a short crouch where the figure stands, then a hop onto the nearest line.
// no room to run: high knees on the spot
function jogOnSpot(t) {
  const c = Math.sin(t * 11), a = Math.max(0, c), b = Math.max(0, -c);
  return { hip: [0, -42 - Math.abs(c) * 3], lean: 0.08, fn: [4 + a * 9, -a * 17, a * 0.4], ff: [-3 + b * 12, -b * 17, b * 0.4],
    hn: [10 - c * 9, -56 + c * 5], hf: [8 + c * 9, -56 - c * 5], en: [-1, 0.35], ef: [-1, 0.35] };
}
const hopPose = () => ({ hip: [0, -40], lean: 0.12, hn: [17, -55], hf: [-13, -52], en: [-1, 0.6], ef: [-1, 0.6], fn: [9, -9, 0.4], ff: [-9, -13, 0.8] });
function opening(t, from, to, s) {
  const wind = 0.3, leap = 0.6;
  if (t < wind) return { x: from.x, y: from.y, s: from.s, face: from.face, pose: mix(stand(), crouch(), Math.sin(Math.PI * t / wind) * 0.7) };
  if (t >= wind + leap) return null;
  const u = (t - wind) / leap, hop = 30 + Math.max(0, from.y - to.y) * 2.6;
  return { x: lerp(from.x, to.x, u), y: from.y - hop * u + (to.y - from.y + hop) * u * u, s: lerp(from.s, s, ease(u)), face: from.face,
    pose: mix(mix(stand(), hopPose(), ease(u * 3)), crouch(), ease((u - 0.8) * 5)) };
}

/* ---------------- the figure's day ----------------
   On a wide window the whole page is in view: the figure goes from stop to stop by itself, or to a drawing when it is clicked.
   On a narrow one the page scrolls: the scroll position picks the stop.
   It only moves sideways along a ledge (empty space) and only moves up or down in a side margin
   (no text there), where its height can also be held inside the window. */
const STOPS = ['run', 'desk', 'lift', 'bowl', 'swim', 'coffee'];
const LEDGE = [0, 1, 2, 2, 3, 4]; // which ledge each stop is on: name, Writing, Projects, water, mountain
const D = {};
function reset(from) {
  Object.assign(D, { mode: from ? 'intro' : 'ledge', from, it: 0, k: 0, x: null, y: 0, vy: 0, face: 1, dist: 0, lane: null,
    land: 0, act: 0, stop: 0, override: null, key: '', blend: 1, prev: null, last: null, lap: 1, puff: null, goal: '', gaitKind: 'run', tape: false, pace: 0, scrolled: scrollY });
}
const scale = () => D.free ? 0.7 * unit() : innerWidth >= 720 ? 0.95 * unit() : 0.78;
function sizeGaps() {
  const wide = innerWidth >= 720, s = scale();
  const textW = Math.min(innerWidth, 680) - (wide ? 40 : 96);
  const root = document.documentElement.style;
  root.setProperty('--gap', Math.round(141 * s) + 'px');
  root.setProperty('--sea', Math.round(134 * s) + 'px');
  root.setProperty('--mtn', Math.round(Math.min(150, textW * 0.27) + 112 * s + 14) + 'px');
}
// six stops need enough scrolling between them, even on a tall screen
function makeRoom() {
  if (D.free) return;
  const root = document.documentElement;
  const tail = parseFloat(root.style.getPropertyValue('--tail')) || 0;
  const want = Math.max(70, Math.round(700 - (root.scrollHeight - tail - innerHeight)));
  if (Math.abs(want - tail) > 1) root.style.setProperty('--tail', want + 'px');
}
function ledgeY(g, k, x) {
  return k === 4 ? terrain(g, x) : k === 3 ? g.y4 - 5 * g.s : [g.y1, g.y2, g.y3][k];
}
// the scroll position where each stop takes over, chosen so that its ledge is fully in view
function makePlan(g) {
  const V = innerHeight, max = Math.max(1, document.documentElement.scrollHeight - V), s = g.s;
  const box = [[g.y1 - 108 * s, g.y1], [g.y2 - 108 * s, g.y2], [g.y3 - 128 * s, g.y3], [g.y3 - 128 * s, g.y3],
    [g.y4 - 75 * s, g.y4 + 26 * s], [g.ys - 106 * s, g.yg]];
  const lo = box.map(b => clamp(b[1] + 48 - V, 0, max)), hi = box.map(b => clamp(b[0] - 6, 0, max));
  const from = [0];
  for (let i = 1; i < 6; i++) { // set off while the old ledge still has room to leave from, scrolling either way
    const moves = LEDGE[i] !== LEDGE[i - 1];
    const least = Math.max(from[i - 1] + 1, lo[i], moves ? box[i][1] - V + 130 : 0), most = moves ? hi[i - 1] - (i === 5 ? 55 : 110) : hi[i - 1]; // the swimmer is low and quick
    from[i] = least <= most ? clamp(i * max / 6, least, most) : Math.max(from[i - 1] + 1, lo[i], Math.min(least, most));
    if (i === 1) from[1] = Math.max(from[1], 24);
  }
  from[5] = Math.max(from[4] + 1, clamp(g.yg + 12 - V, 0, max)); // coffee as soon as the mountain is in view
  return { from, lo, hi, max };
}
function stopX(g, i) {
  return [g.home ?? g.tl + g.W * 0.5, g.xdesk, g.xbar, g.xbowl, g.tl + g.W * 0.5, g.xsit][i];
}
function pickStop(plan) {
  if (D.free) return D.want;
  if (D.override != null) { // the visitor clicked a prop: stay until they scroll away
    D.armT += 1;
    if (Math.abs(scrollY - D.overrideAt) < 3 || D.armT > 70) D.armed = true;
    if (D.armed && Math.abs(scrollY - D.overrideAt) > 60) D.override = null;
    else return D.override;
    D.stop = 0;
  }
  let c = D.stop;
  while (c < 5 && scrollY > plan.from[c + 1] + 3) c++;
  while (c > 0 && scrollY < plan.from[c] - 3) c--;
  return c;
}
// the figure's own round on a wide page, in the order it passes things: across the top, then down the right side
const ROUND = [0, 3, 2, 1, 4, 5];
function moveOn() { D.want = ROUND[(ROUND.indexOf(D.want) + 1) % 6]; D.idle = 0; D.gentle = true; }
function sendTo(i) {
  if (D.free) { D.want = i; D.idle = -8; D.gentle = false; return; }
  if (!D.plan) return;
  const at = clamp(scrollY, D.plan.lo[i], Math.max(D.plan.lo[i], D.plan.hi[i]));
  D.override = i; D.overrideAt = at; D.armed = Math.abs(at - scrollY) < 3; D.armT = 0;
  if (!D.armed) scrollTo({ top: at, behavior: still() ? 'auto' : 'smooth' });
}

function update(dt, g) {
  const s = g.s, plan = D.plan = makePlan(g);
  const laneL = g.tl - g.ext * (D.free ? 0.97 : 0.85), laneR = g.tr + g.ext * 0.85, middle = g.tl + g.W / 2;
  const top = D.free ? -1e9 : scrollY + 4, bottom = D.free ? 1e9 : scrollY + innerHeight - 44, H = 104 * s;
  const stop = D.stop = pickStop(plan), goalK = (D.free ? [0, 1, 1, 1, 3, 4] : LEDGE)[stop], id = STOPS[stop];
  if (D.x == null) { const intro = D.mode === 'intro'; D.k = intro ? 0 : goalK; D.x = intro ? g.tl : stopX(g, stop); D.y = ledgeY(g, D.k, D.x); D.lane = null; D.act = 0; }

  if (D.mode === 'intro') {
    D.it += dt;
    const from = D.from(), x = from.dx ? clamp(from.x + from.dx, g.tl + 30, g.tr - 30) : from.x;
    const to = { x, y: ledgeY(g, from.ledge, x) };
    if (Math.abs(scrollY - D.scrolled) < 40) {
      const f = opening(D.it, from, to, s);
      if (f) { D.last = f.pose; return { ...f, name: 'intro' }; }
      D.land = 0.2;
    }
    D.mode = 'ledge'; D.k = from.ledge; D.x = to.x; D.y = to.y; D.face = from.face;
  }
  if (still()) { // no travelling: appear at the stop, in a still pose
    const x = stopX(g, stop), y = ledgeY(g, goalK, x);
    const pose = [gait('run', 0.08), typing(1), lifting(3.6), delivery(RELEASE - 0.01).pose, swimming(0.72), sipping(0.4)][stop];
    return { x, y, s, face: id === 'desk' ? -1 : 1, pose, name: id, wet: id === 'swim', seated: id === 'coffee', bowl: id === 'bowl' ? { ball: null, hit: -1 } : null };
  }

  const relocate = () => { // the ledge has left the window: come back in through a margin
    D.lane = stop === 5 || (goalK === 0 && g.home != null) ? laneR : stopX(g, stop) < middle ? laneL : laneR;
    D.x = D.lane; D.y = clamp(D.y, top + H, bottom); D.mode = 'lane'; D.vy = 0; D.land = 0; D.act = 0;
    D.puff = { x: D.x, y: D.y, t: 0 };
    D.last = null; D.key = ''; // no easing across the jump: a swimming pose would not fit the margin
  };
  if (D.mode === 'ledge') {
    D.y = ledgeY(g, D.k, D.x);
    const tall = D.k === 3 ? 62 * s : D.k === 0 ? 70 * s : H; // a little of the head may slip away while it runs off
    if (!D.free && D.k !== goalK && (D.y - tall < top - 2 || D.y > scrollY + innerHeight - 34)) relocate();
  }

  let key, target, face = D.face;
  const extra = {};
  const step = (tx, speed) => { // move along the ledge; the stride is driven by distance covered
    const dx = tx - D.x, move = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    D.x += move; D.dist += Math.abs(move);
    if (move) D.face = Math.sign(move);
    return Math.abs(tx - D.x) < 0.5;
  };
  const travel = (tx, goal) => {
    if (D.goal !== goal) { D.goal = goal; D.gaitKind = !(D.free && D.gentle) && (Math.abs(tx - D.x) > 190 * s || D.k !== goalK) ? 'sprint' : Math.abs(tx - D.x) > 190 * s ? 'race' : 'run'; }
    let kind = D.gaitKind, speed = kind === 'sprint' ? 920 * s : kind === 'race' ? 290 * s : 200 * s;
    if (D.k === 4 && goalK !== 4) { kind = 'sprint'; speed = 620 * s; } // leaving in a hurry
    else if (D.k === 4) { // on the mountain: hike up, jog down
      const rise = terrain(g, D.x + Math.sign(tx - D.x) * 4) - terrain(g, D.x);
      if (rise < -0.3) { kind = 'trek'; speed = (D.free && !D.gentle ? 330 : 135) * s; } else if (rise > 0.3) { kind = 'run'; speed = 300 * s; }
    }
    const done = step(tx, speed);
    D.y = ledgeY(g, D.k, D.x); face = D.face;
    const ground = D.k === 4 ? lx => (terrain(g, D.x + face * lx * s) - D.y) / s : flat;
    key = kind; target = gait(kind, D.dist / (GAITS[kind].L * s), ground);
    return done;
  };
  const swimTo = (tx, speed) => { // upright by the margins, stretched out once clear of them
    const done = step(tx, speed), clear = Math.min(D.x - laneL, laneR - D.x);
    face = D.face; key = 'swim';
    target = mix(stand(), swimming(D.dist / (90 * s)), ease((clear - 6) / (46 * s)));
    extra.wet = true; extra.phase = D.dist / (90 * s); extra.swimming = clear > 40 * s;
    return done;
  };

  if (D.mode === 'ledge') {
    D.y = ledgeY(g, D.k, D.x);
    if (D.land > 0) { D.land -= dt; key = 'land'; target = crouch(); if (D.k === 3) extra.wet = true; }
    else if (D.k !== goalK) { // make for a margin
      D.act = 0;
      // beside the name there is only room to leave and arrive on the right
      const right = g.home != null && (goalK === 0 || D.k === 0);
      if (D.lane == null || right) D.lane = right || (D.free ? D.x + stopX(g, stop) >= 2 * middle : D.x >= middle) ? laneR : laneL;
      const there = D.k === 3 ? swimTo(D.lane, (D.free && !D.gentle ? 800 : 520) * s) : travel(D.lane, 'out' + D.lane);
      if (there) { D.mode = 'lane'; D.vy = ledgeY(g, goalK, D.lane) > D.y ? -300 : 0; D.goal = ''; }
    } else {
      D.lane = null;
      if (id === 'run' && g.home != null) { // the line beside the name
        const lo = g.home + 14, hi = g.tr + g.ext - 22 * s;
        if (hi - lo > 90) {
          if (D.lap > 0 && D.x >= hi - 0.5) { // finished: a cheer, then on a wide page off the end to the next thing, on others back to the start
            D.act += dt;
            if (D.act > (D.free ? 0.8 : 1.3)) { D.lap = -1; D.act = 0; D.pace = 0; D.tape = D.free; if (D.free) moveOn(); }
          }
          if (D.x <= lo + 0.5 && D.lap < 0) { D.lap = 1; D.pace = 0; }
          if (g.finish && D.lap > 0 && D.x > g.finish) D.tape = true;
          D.pace = Math.min(1, D.pace + dt / 0.9); // off the mark gently
          step(D.lap > 0 ? hi : lo, lerp(90, 300, ease(D.pace)) * s); face = D.face; key = 'race'; target = gait('race', D.dist / (GAITS.race.L * s));
          if (D.tape) { key = 'finish'; target = { ...target, lean: 0.12, hn: [15, -94], hf: [-11, -94], en: [1, 0], ef: [-1, 0] }; }
          if (D.act > 0) { const hop = Math.abs(Math.sin(D.act * 6)) * 10; key = 'cheer'; target = { ...stretchPose(), hip: [0, -44 - hop], hn: [15, -97 - hop], hf: [-16, -96 - hop], fn: [6, -hop, 0.2], ff: [-6, -hop, 0.2] }; }
        } else if (Math.abs(D.x - g.home) > 0.5) travel(g.home, 'home');
        else { // no room to run on a phone: jog on the spot there, with a stretch now and then
          D.act += dt; D.goal = ''; key = 'idle'; face = D.face = -1;
          const c = D.act % 6;
          target = mix(jogOnSpot(D.act), stretchPose(), ease((c - 4) / 0.3) - ease((c - 5.6) / 0.3));
        }
      } else if (id === 'run' || id === 'swim') { // laps for as long as the visitor stays
        const lo = g.tl + 62 * s, hi = g.tr - 44 * s;
        if (D.x >= hi - 0.5) D.lap = -1;
        if (D.x <= lo + 0.5) D.lap = 1;
        const tx = D.lap > 0 ? hi : lo;
        if (id === 'swim') swimTo(tx, 115 * s);
        else { const before = D.x; step(tx, (Math.abs(before - clamp(before, lo, hi)) > 2 ? 520 : 165) * s); face = D.face; key = 'run'; target = gait('run', D.dist / (GAITS.run.L * s)); }
      } else {
        const x = stopX(g, stop), mid = id === 'bowl' && D.key.startsWith('bowl'); // while bowling it moves about by itself
        if (!mid && Math.abs(D.x - x) > 0.5) { D.act = 0; travel(x, id); }
        else {
          D.act += dt; D.goal = ''; key = id;
          const t = D.act;
          if (id === 'desk') { face = -1; target = typing(t); }
          else if (id === 'lift') { face = 1; target = t < 0.4 ? mix(frontStand(), frontGrip(), ease(t / 0.4)) : lifting(t - 0.4); }
          else if (id === 'bowl') { const b = extra.bowl = bowling(t, g.runup, (g.xstump - g.xbowl) / s); D.x = g.xbowl + b.x * s; face = b.face; key = b.key; target = b.pose; }
          else { face = 1; target = sipping(t); extra.seated = true; }
          D.face = face;
        }
      }
    }
  }
  if (D.mode === 'lane') { // fall or leap in the margin, keeping inside the window
    if (goalK === 0 && g.home != null && D.lane !== laneR) { D.lane = laneR; D.puff = { x: laneR, y: D.y, t: 0 }; }
    D.x = D.lane;
    const ty = ledgeY(g, goalK, D.x), down = ty > D.y;
    D.vy = down ? Math.min(Math.max(D.vy, -300) + 3800 * dt, 1500) : -Math.max(460, (D.y - ty) * 6);
    let y = D.y + D.vy * dt;
    const arrived = down ? y >= ty : y <= ty;
    y = arrived ? ty : clamp(y, top + H, Math.max(bottom, Math.min(ty, scrollY + innerHeight - 8)));
    D.y = y;
    face = D.face = D.x < middle ? 1 : -1;
    key = down ? 'fall' : 'leap'; target = down ? fallPose() : leapPose();
    if (down && goalK === 3 && ty - y < 70 * s) extra.wet = true;
    if (arrived) { D.mode = 'ledge'; D.k = goalK; D.lane = null; D.tape = false; if (!goalK) { D.lap = -1; D.pace = 0; } D.land = goalK === 3 ? 0.05 : 0.15; D.goal = ''; }
  }
  if (D.puff) { D.puff.t += dt; if (D.puff.t > 0.32) D.puff = null; }
  return { x: D.x, y: D.y, s, face, pose: blendPose(D, key, target, dt), name: key, ...extra };
}

const hits = $('#hits');
function placeHits(g) {
  const s = g.s, mount = Math.max(g.xl, g.tl + g.W * 0.05);
  const boxes = [ // desk, barbell, cricket, water, mountain, finish line
    [g.xdesk - 62 * s, g.y2 - 66 * s, 82 * s, 66 * s], [g.xbar - 42 * s, g.y3 - 34 * s, 84 * s, 34 * s],
    [g.xbowl - 8 * s, g.y3 - 44 * s, g.xstump - g.xbowl + 20 * s, 44 * s], [g.tl, g.y4 - 14 * s, g.W, 38 * s], [mount, g.ys - 6, g.xb - mount, g.yg - g.ys + 6],
    [(g.finish || 0) - 4 * s, g.y1 - 121 * s, 70 * s, 121 * s]];
  hits.children[5].hidden = !g.finish;
  boxes.forEach(([x, y, w, h], i) => Object.assign(hits.children[i].style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }));
  hits.style.height = g.height + 'px';
  [...hits.children].forEach((b, i) => b.classList.toggle('here', D.stop === (i + 1) % 6));
}

function render(dt) {
  makeRoom();
  const g = geometry(), ctx = clearStage(g), f = update(dt, g), pop = popAt(still() ? 9 : age), t = still() ? 0 : clock;
  f.usingBar = f.pose.barY != null;
  // the lights come on as the figure wakes; the desk lamp and the floodlight brighten when they are needed
  const lit = still() ? 1 : ease((age - 0.3) / 0.6), towards = (now, on) => lerp(now, on ? 1 : 0.3, still() ? 1 : Math.min(1, dt * 5));
  desklight = towards(desklight, f.name === 'desk'); pitchlight = towards(pitchlight, !!f.bowl);
  f.taped = !D.tape && (D.k !== 0 || D.lap > 0); // no tape while the runner jogs back to the start
  scene(ctx, g, pop, f);
  if (!f.wet) water(ctx, g, t, pop.sea);
  const gear = still() ? D.stop === 0 : D.k === 0 && !(D.mode === 'ledge' && D.x == null); // dressed for it on the top line
  if (D.tape) streamers(ctx, f.x, f.y - 60 * f.s, f.s, D.mode === 'lane' ? 0 : -f.face, D.mode === 'lane' ? -1 : 0);
  // no beam in the side margins, where it would fall across the text; a short one beside the button, where it faces the name
  // on the mountain it lights the slope ahead, and dims to a glow for the coffee
  const trek = still() ? D.stop === 5 : D.k === 4;
  const lamp = dark && lit && (gear || trek) && { on: lit, reach: D.mode === 'lane' ? 0 : f.seated ? (still() ? 0 : 1 - ease(D.act / 0.6)) : f.name === 'idle' || f.name === 'intro' ? 0.45 : 1,
    ground: trek ? lx => (terrain(g, f.x + f.face * lx * f.s) - f.y) / f.s : flat };
  drawFigure(ctx, { ...f.pose, gear, lamp }, f);
  if (f.wet) water(ctx, g, t, pop.sea);
  if (f.swimming) splashes(ctx, f.x, g.y4, g.s, f.face, f.phase, INK);
  if (dark) { deskGlow(ctx, g, desklight * lit * clamp(pop.desk, 0, 1)); floodGlow(ctx, g, pitchlight * lit * clamp(pop.cricket, 0, 1), g.pole); }
  if (D.puff) poof(ctx, D.puff);
  placeHits(g);
}
function clearStage(g) {
  const ctx = fit(stage, g.width, g.height);
  stage.style.width = g.width + 'px'; stage.style.height = g.height + 'px';
  ctx.clearRect(0, 0, g.width, g.height);
  return ctx;
}

/* ---------------- the switch and the loop ---------------- */
const switchBtn = $('#switch'), switchCanvas = switchBtn.querySelector('canvas'), switchText = switchBtn.querySelector('span'), floatBtn = $('#float');
const wideQuery = matchMedia('(min-width: 1200px)');
const wide = () => wideQuery.matches; // two columns on one screen
let awake = false, age = 0, clock = 0, last = null, raf = 0, waving = 0, waveTimer = 0, folding = 0;
function unit() { return parseFloat(getComputedStyle(document.body).fontSize) / 16; }
const look = () => { const u = unit(); return { s: 0.65 * u, w: 40 * u, h: 68 * u }; };

function store(v) { try { localStorage.setItem('awake', v); } catch (e) { /* storage can be blocked */ } }
function recall() { try { return localStorage.getItem('awake') === '1'; } catch (e) { return false; } }

function drawSwitch(pose) {
  const { s, w, h } = look();
  switchCanvas.style.width = w + 'px'; switchCanvas.style.height = h + 'px';
  const ctx = fit(switchCanvas, w, h);
  ctx.clearRect(0, 0, w, h);
  drawFigure(ctx, pose, { x: w / 2, y: h - 2, s, face: -1 });
}
// one wave from the still figure
function wave() {
  if (awake || waving || still()) return;
  const t0 = performance.now();
  const step = now => {
    const t = (now - t0) / 1000, up = ease(t / 0.25) - ease((t - 1.15) / 0.25);
    seed = 0;
    drawSwitch(mix(stand(), { ...stand(), hn: [17 + Math.sin(t * 15) * 6, -86], en: [1, 0.5] }, up));
    waving = t < 1.4 ? requestAnimationFrame(step) : 0;
  };
  waving = requestAnimationFrame(step);
}
function standing() {
  const r = switchCanvas.getBoundingClientRect(), { s, h } = look();
  return { x: r.left + r.width / 2, y: r.top + scrollY + h - 2, s, face: -1, ledge: 0, dx: 0 };
}
function mountain(g, xl, xs1, xs2, xb, rise) {
  const ys = g.yg - rise, up = (x0, x1, k, h) => [lerp(x0, x1, k), g.yg - rise * h];
  Object.assign(g, { xl, xs1, xs2, xb, ys, rise, xsit: lerp(xs1, xs2, 0.55) });
  g.ridge = [[xl, g.yg], up(xl, xs1, 0.34, 0.45), up(xl, xs1, 0.55, 0.42), up(xl, xs1, 0.78, 0.8), [xs1, ys], [xs2, ys],
    up(xs2, xb, 0.22, 0.76), up(xs2, xb, 0.48, 0.55), up(xs2, xb, 0.76, 0.2), [xb, g.yg]];
}
// where everything stands, in page pixels
function geometry() {
  const box = id => $(id).getBoundingClientRect(), u = unit(), page = $('#page'), r = page.getBoundingClientRect(), cs = getComputedStyle(page);
  const tl = r.left + parseFloat(cs.paddingLeft), tr = r.right - parseFloat(cs.paddingRight), W = tr - tl;
  // in the compact page the figure is small, and grows with the gaps as it opens
  const s = wide() ? scale() : clamp(box('#l2').height / 140, 0.45, scale());
  const ext = wide() ? 46 * u : innerWidth >= 720 ? clamp(tl - 14, 22, 62) : 22;
  const g = { s, tl, tr, W, ext, width: document.documentElement.clientWidth, height: r.bottom + scrollY,
    y1: box('#namerow').bottom + scrollY - 2, y2: box('#l2').bottom + scrollY - 9, yg: box('#mountain-space').bottom + scrollY - 4,
    a1: tl - (wide() ? 8 : ext), b1: tr + ext, // the ends of the lines
    home: standing().x };
  if (wide()) {
    const w = box('#writing'), p = box('#projects'), x0 = tl + W * 0.55;
    g.y3 = g.y2; g.y4 = box('#l4').bottom + scrollY - 24 * u;
    g.xdesk = w.left + w.width * 0.62; g.xbar = p.left + p.width * 0.18;
    g.sea0 = 0; g.sea1 = g.width; // water and ground run the width of the screen
    mountain(g, x0, lerp(x0, tr, 0.4), lerp(x0, tr, 0.62), tr, clamp(box('#mountain-space').height * 0.5, 54 * u, 82 * u));
  } else {
    g.y3 = box('#l3').bottom + scrollY - 9; g.y4 = box('#l4').bottom + scrollY - 30 * s;
    g.xdesk = tl + W * 0.68; g.xbar = tl + W * 0.14;
    g.sea0 = tl - ext; g.sea1 = tr + ext;
    mountain(g, tl - ext * 0.85, tl + W * 0.2, tl + W * 0.4, tl + W * 0.9, clamp(box('#mountain-space').height - 14 - 112 * s, 24, Math.min(150, W * 0.27)));
  }
  // cricket: stumps at the end of the line, the bowler's mark as far back as there is room for, up to a full run-up
  g.finish = g.b1 - 72 * s > g.home + 100 ? g.b1 - 72 * s : null; // where the race on the top line ends, if there is room for one
  g.xstump = g.b1 - 14 * s;
  g.pole = wide() ? 108 : 86; // the floodlight stays clear of the text above it
  g.xbowl = Math.max(g.xbar + 60 * s, g.xstump - 510 * s);
  g.runup = clamp((g.xstump - g.xbowl) / s - 330, 24, 130);
  return g;
}
// the still page: only the lines. k > 0 while the drawings are sinking back into them
function paintStill(k = 0) {
  seed = 0;
  const g = geometry(), ctx = clearStage(g);
  scene(ctx, g, k ? { finish: k, desk: k, bar: k, cricket: k, sea: k, hill: k } : ALL_IN, null);
  water(ctx, g, 0, k);
}
// narrow windows: share any spare height between the gaps, so a tall screen is filled
let rest = null;
function measureRest() {
  const root = document.documentElement.style, u = unit();
  const gaps = { '--pad': [12, 0.2], '--g-desk': [46 * u, 0.2], '--g-bar': [46 * u, 0.2], '--g-sea': [44 * u, 0.1] };
  const body = document.body, was = body.className;
  body.classList.remove('awake'); body.classList.add('plain', 'measure');
  for (const k in gaps) root.setProperty(k, gaps[k][0] + 'px');
  const spare = Math.min(260, Math.max(0, document.documentElement.clientHeight - $('#page').getBoundingClientRect().height - 2));
  rest = {};
  for (const k in gaps) rest[k] = Math.floor(gaps[k][0] + spare * gaps[k][1]) + 'px';
  for (const k in rest) root.setProperty(k, rest[k]);
  body.className = was + ' measure';
  body.offsetHeight;
  body.className = was;
}
// back to still: the drawings sink into their lines while the page folds back up
function fold() {
  const t0 = performance.now(), shown = popAt(age).hill > 0.5;
  const step = now => {
    const t = (now - t0) / 1000;
    paintStill(shown ? 1 - ease(t / 0.35) : 0);
    folding = t < 1.1 ? requestAnimationFrame(step) : 0;
  };
  folding = requestAnimationFrame(step);
}

function show(changed) {
  for (const id of [raf, waving, folding]) cancelAnimationFrame(id);
  raf = waving = folding = 0; clearTimeout(waveTimer);
  const body = document.body.classList;
  body.toggle('wide', wide()); body.toggle('narrow', !wide());
  seed = 0;
  drawSwitch(stand()); // sizes its canvas, which the measuring below depends on
  if (!wide() && !rest) measureRest();
  if (!changed) body.add('measure'); // on load the page opens at once, so the browser can find its place again
  body.toggle('awake', awake); body.toggle('plain', !awake);
  switchText.textContent = awake ? 'back to basics' : 'make it move';
  document.documentElement.style.setProperty('--tail', '0px');
  D.free = wide();
  sizeGaps();
  if (awake) {
    reset(changed && !still() ? standing : null);
    Object.assign(D, { want: 0, idle: 0, gentle: true });
    age = changed ? 0 : 9; clock = 0; last = null;
    makeRoom();
    raf = requestAnimationFrame(tick);
  } else {
    if (changed && !still()) fold(); else paintStill();
    waveTimer = setTimeout(wave, 2000);
  }
  document.body.offsetHeight;
  body.remove('measure');
}
function frame(dt) {
  clock += dt; age += dt;
  seed = still() ? 1 : Math.floor(clock * 7);
  // the figure goes from one thing to the next by itself; a click holds it there a while longer
  if (D.free && !still()) { D.idle += dt; if (D.want && D.idle > 10) moveOn(); }
  render(dt);
}
function tick(ts) {
  const dt = last == null ? 0 : Math.min(0.05, (ts - last) / 1000);
  last = ts;
  frame(dt);
  raf = requestAnimationFrame(tick);
}
function flip() { awake = !awake; store(awake ? '1' : '0'); show(true); }

switchBtn.addEventListener('click', flip);
switchBtn.addEventListener('pointerenter', wave);
floatBtn.addEventListener('click', () => { flip(); switchBtn.focus({ preventScroll: true }); });
new IntersectionObserver(([e]) => floatBtn.classList.toggle('show', !e.isIntersecting)).observe(switchBtn);
[...hits.children].forEach((b, i) => b.addEventListener('click', () => sendTo((i + 1) % 6)));

wideQuery.addEventListener('change', () => { rest = null; show(); });
const pageWidth = () => document.documentElement.clientWidth;
let lastWidth = pageWidth();
addEventListener('resize', () => {
  sizeGaps();
  if (awake) {
    rest = null;
    if (pageWidth() !== lastWidth) { D.x = null; D.mode = 'ledge'; D.override = null; } // a phone's address bar changes only the height
  }
  else { if (!wide()) measureRest(); drawSwitch(stand()); paintStill(); }
  lastWidth = pageWidth();
});
new ResizeObserver(() => { if (!awake && !folding) paintStill(); }).observe($('#page'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
  else if (awake && !raf) { last = null; raf = requestAnimationFrame(tick); }
});
stillQuery.addEventListener('change', () => show());
// light to dark or back: the same drawings in the new colours, without starting anything again
document.addEventListener('themechange', () => {
  recolour();
  drawSwitch(stand());
  if (!awake && !folding) paintStill();
});

awake = recall();
show();
