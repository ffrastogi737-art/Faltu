// One continuous machine, no cuts: kitchen on top, salt shaft, blood channel, brain room with three salt sensors, kidney room, water glass, back up to the kitchen.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob as over, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { cam, setCam, S, P, tone, mixc, poly, path, grad, prism, rect, round, box, cube, disc, cyl, ball, shadow, plane, paint, extrude, letters } from './iso.js';

const Z = -12, FL = Z + 1.55, HX = 1.5, HY = 1.5;                  // channel floor, blood surface, salt hole
let K = {}, CUES = [];
const eob = (k) => (k <= 0 ? 0 : over(k));
const bump = (t, a, d = 0.5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
const kick = (t, a, f = 9) => (t < a ? 0 : Math.exp(-(t - a) * f));

export function buildWorld() {
  K = { dry: Wd('dry', 0), wrong: Wd('wrong', 0), salt: Wd('salt', 1), blood: Wd('blood', 1), salty: Wd('saltier', 1), tiny: Wd('tiny', 2), watch: Wd('watch', 2), too: L(3) + 0.15, shrink: Wd('shrink', 3), fire: L(4) + 0.55, thirst: Wd('thirst', 4),
    brain: L(5), kid: Wd('kidneys', 5), hold: Wd('hold', 5), drink: L(6), thin: Wd('thins', 6), off: Wd('off', 6), so: L(7), never: Wd('never', 7), just: Wd('just', 7), end: Wd('salty', 7) };
  const c = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o }); CUES = [];
  c(0.12, 'hit', { gain: 0.7 }); [1, 2, 3, 4, 5, 6, 7].forEach((i) => c(L(i) - 0.08, 'swoosh')); c(K.wrong, 'hit'); c(K.too, 'hit'); c(L(4), 'riser', { dur: 0.5 }); c(K.fire, 'boom'); c(K.fire + 0.1, 'ding'); c(K.hold, 'pop'); c(K.off, 'pop'); c(K.end, 'hit', { gain: 0.7 });
  return { cues: CUES, rooms: [[0, 'kitchen'], [K.salt + 0.3, 'salt shaft + blood channel'], [L(2), 'brain room'], [L(5), 'kidney room'], [L(6), 'glass + whole machine'], [L(7), 'kitchen']].map(([at, note], i) => ({ id: 'R' + i, at, note })) };
}

// ───────── the story as numbers ─────────
const salt = (t) => (t < 10 ? 0.5 * seg(t, K.blood, K.salty + 0.4) + 0.5 * seg(t, K.tiny + 0.6, K.shrink - 0.2) : lerp(1, 0.08, eio(seg(t, K.thin - 0.25, K.thin + 1.1))));
const shrunk = (t) => eio(seg(t, K.shrink - 0.08, K.shrink + 0.35)) * (1 - eio(seg(t, K.thin + 0.2, K.thin + 1.1)));
const alarm = (t) => (t >= K.fire && t < K.off + 0.05 ? 1 : 0);
const water = (t) => seg(t, K.drink + 0.2, K.drink + 0.5) * (1 - seg(t, K.thin + 0.7, K.thin + 1.0));

// ───────── camera: one move after another, never a cut ─────────
function camera(t) {
  const M = [ // from, to, x, y, z, zoom, yaw
    [K.wrong - 0.25, K.wrong + 0.1, 1.0, 1.9, 1.5, 1.14, -0.05], [K.salt + 0.05, K.salt + 0.45, 1.5, 1.5, 0.2, 1.25, 0.05], [K.salt + 0.45, K.blood + 0.25, 2.6, 1.2, Z + 2.6, 1.05, 0.1], [K.blood + 0.35, L(2) - 0.35, 6.0, 0.2, Z + 3.5, 0.98, -0.05],
    [L(2) - 0.1, L(2) + 0.65, 18.2, -1.6, Z + 3.3, 0.98, -0.1], [L(2) + 0.7, L(3) + 0.1, 18.2, -1.4, Z + 3.0, 1.14, 0.02], [K.shrink - 0.5, K.shrink + 0.05, 18.0, -2.0, Z + 3.0, 1.42, 0.08], [K.fire - 0.3, K.fire + 0.12, 19.0, -3.4, Z + 5.1, 0.90, -0.04], [K.fire + 0.3, L(5) - 0.15, 18.9, -3.3, Z + 5.1, 0.98, 0.08],
    [L(5) - 0.1, K.kid + 0.05, 32.6, -2.6, Z + 4.1, 1.02, -0.08], [K.kid + 0.2, L(6) - 0.1, 32.9, -2.7, Z + 4.5, 1.12, 0.06],
    [L(6) - 0.12, L(6) + 0.7, 12.2, 0.0, Z + 5.2, 0.80, 0.04], [K.thin - 0.1, K.thin + 0.9, 15.0, -2.2, Z + 5.0, 0.70, -0.06], [K.off - 0.45, K.off + 0.1, 18.6, -3.0, Z + 4.9, 0.94, 0.02],
    [L(7) - 0.2, L(7) + 0.75, 0.3, 1.7, 1.3, 1.0, 0.08], [L(7) + 0.8, T.dur, 0.2, 1.75, 1.75, 1.12, -0.06]];
  let c = [0.2, 1.75, 1.75, 1.12, -0.06];
  for (const m of M) { const k = eio(seg(t, m[0], m[1])); if (k > 0) c = c.map((v, i) => lerp(v, m[i + 2], k)); }
  const sh = kick(t, K.wrong) * 1 + kick(t, K.too) * 0.7 + kick(t, K.fire, 6) * 1.2 + kick(t, K.end) * 0.6;
  setCam({ x: c[0], y: c[1], z: c[2], zoom: c[3] * (1 + 0.03 * sh), yaw: c[4] + 0.02 * Math.sin(t * 0.9), sx: Math.sin(t * 83) * 20 * sh, sy: Math.cos(t * 71) * 24 * sh });
}

// ───────── backdrop ─────────
const SKY = [[0, '#FFE9B8', '#FFB877'], [3.4, '#FFE9B8', '#FFB877'], [4.4, '#FFD9CF', '#F58F8A'], [5.9, '#FFD9CF', '#F58F8A'], [6.6, '#E9DDFF', '#A98BE8'], [10.3, '#E9DDFF', '#A98BE8'], [10.5, '#FFD0C4', '#E2505A'], [12.2, '#FFD0C4', '#E2505A'], [13.1, '#DDF3E4', '#6FC3A6'], [14.2, '#DDF3E4', '#6FC3A6'], [15.1, '#D6F0FF', '#5FB4EA'], [16.9, '#D6F0FF', '#5FB4EA'], [17.8, '#FFE9B8', '#FFB877'], [99, '#FFE9B8', '#FFB877']];
function sky(t) {
  let i = 0; while (SKY[i + 1][0] < t) i++; const a = SKY[i], b = SKY[i + 1], k = eio(seg(t, a[0], b[0])), hi = mixc(a[1], b[1], k), lo = mixc(a[2], b[2], k);
  ctx.fillStyle = grad([0, 0], [0, H], [[0, hi], [0.3, hi], [1, lo]]); ctx.fillRect(0, 0, W, H);
  for (let j = 0; j < 26; j++) { const d = 0.25 + rnd(j) * 0.6, [x, y] = P(cam.x, cam.y, cam.z), px = ((rnd(j + 40) * 1500 - cam.x * 60 * d + cam.y * 40 * d + t * 14) % 1500 + 1500) % 1500 - 200, py = ((rnd(j + 80) * 2300 + cam.z * 90 * d) % 2300 + 2300) % 2300 - 150, r = 26 + rnd(j + 9) * 70;
    ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.56); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.10 + 0.10 * rnd(j + 5); ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); }
  return hi;
}

// ───────── 1 kitchen ─────────
function chip(x, y, z, r, a, tilt, c = '#FFC83D') {
  const at = (k, dz) => { const g = k / 26 * TAU, u = Math.cos(g) * r, v = Math.sin(g) * r * 0.76, h = (u * u - v * v * 1.6) / r * 0.42 + u * tilt, ca = Math.cos(a), sa = Math.sin(a); return P(x + u * ca - v * sa, y + u * sa + v * ca, z + h + dz); };
  const o = [...Array(26).keys()], up = o.map((k) => at(k, 0.05)), lo = o.map((k) => at(k, -0.05)), m = P(x, y, z);
  poly(lo, '#C97A14'); poly(up, grad([m[0] - r * S(), m[1] - r * S()], [m[0] + r * S(), m[1] + r * S()], [[0, tone(c, 1.45)], [0.5, c], [1, '#EE9A1E']]));
  path(up); ctx.strokeStyle = '#E08A17'; ctx.lineWidth = 0.05 * S(); ctx.stroke();
  for (let k = 0; k < 6; k++) { const g = rnd(k + r * 9) * TAU, d = rnd(k + 20 + a) * 0.6, q = at(g / TAU * 26, 0.06), X = lerp(m[0], q[0], d), Y = lerp(m[1], q[1], d); ctx.beginPath(); ctx.ellipse(X, Y, 0.05 * S(), 0.03 * S(), 0, 0, TAU); ctx.fillStyle = k % 2 ? '#D97E12' : '#FFF6DC'; ctx.fill(); }
}
function bag(x, y, z, t) {
  const sway = 0.03 * Math.sin(t * 3) + 0.10 * kick(t, K.wrong, 5) * Math.sin(t * 40), outline = () => { ctx.transform(1, 0, sway, 1, 0, 0); ctx.beginPath(); ctx.moveTo(-1.45, 0); ctx.bezierCurveTo(-1.75, -1.2, -1.7, -2.6, -1.4, -3.7); for (let i = 0; i <= 10; i++) ctx.lineTo(-1.4 + 0.28 * i, -3.7 - (i % 2 ? 0.16 : 0)); ctx.bezierCurveTo(1.7, -2.6, 1.75, -1.2, 1.45, 0); ctx.closePath(); };
  shadow(x + 0.2, y + 0.1, z, 2.2, 0.35, 1.2);
  extrude(x, y, z, 0.95, '#B3122E', '#E8213F', (f, last) => { outline(); ctx.fillStyle = f; ctx.fill(); if (!last) return; ctx.save(); ctx.clip();
    const g = ctx.createLinearGradient(-1.6, 0, 1.6, 0); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(0.22, 'rgba(255,255,255,.42)'); g.addColorStop(0.34, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,0,20,.42)');
    ctx.fillStyle = '#FFD23C'; ctx.beginPath(); ctx.ellipse(0, -1.85, 1.28, 0.95, -0.08, 0, TAU); ctx.fill(); ctx.fillStyle = '#C4102F'; ctx.save(); ctx.translate(0, -1.62); ctx.scale(0.0075, 0.0075); ctx.font = '900 100px Inter'; ctx.textAlign = 'center'; ctx.fillText('CHIPS', 0, 0); ctx.restore();
    ctx.fillStyle = g; ctx.fillRect(-2, -4.2, 4, 4.4); ctx.fillStyle = 'rgba(120,0,25,.35)'; ctx.fillRect(-2, -3.42, 4, 0.07); ctx.restore(); });
}
const PILE = [...Array(30).keys()].map((i) => { const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 50)) * 2.5; return { x: -1.0 + Math.cos(a) * d, y: 1.1 + Math.sin(a) * d * 0.8 - 1.2, z: 0.25 + (1 - d / 2.6) * 0.95 * rnd(i + 90), r: 0.55 + rnd(i + 11) * 0.28, a: rnd(i + 7) * TAU, k: (rnd(i + 3) - 0.5) * 0.6 }; }).sort((p, q) => p.x + p.y - q.x - q.y);
function kitchen(t) {
  const back = t > 12, hole = back ? 0 : eob(seg(t, K.salt - 0.05, K.salt + 0.2));
  prism(round(-4.3, -4.3, 8.6, 8.6, 0.7), -2.0, -1.25, '#C77B4A'); prism(round(-4.3, -4.3, 8.6, 8.6, 0.7), -1.25, -0.35, '#F2B07A'); prism(round(-4.3, -4.3, 8.6, 8.6, 0.7), -0.35, 0, '#FFF3DF');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) poly(rect(-4 + i * 2, -4 + j * 2, 2, 2).map((p) => P(p[0], p[1], 0)), '#FBD9AE');
  bag(-1.9, -2.3, 0, t);
  shadow(-0.9, -0.1, 0, 3.0, 0.3);
  PILE.forEach((c, i) => { const j = Math.abs(Math.sin(t * 5 + i)) * 0.05, fly = 0.7 * bump(t, K.wrong + 0.02 * (i % 5), 0.42) * (0.5 + rnd(i)), hop = back ? 0.55 * bump(t, K.never - 0.05 + 0.015 * i, 0.4) : 0; chip(c.x, c.y, c.z + j + fly + hop, c.r, c.a + fly, c.k); });
  if (!back) for (let i = 0; i < 5; i++) { const s = 0.05 + i * 0.22, k = seg(t, s, s + 0.55); if (k > 0 && k < 1) chip(lerp(-1.9, 0.6 + i * 0.35 - 1, k), lerp(-2.4, 1.0 - i * 0.4, k), 3.6 + 3.2 * Math.sin(k * Math.PI) - 3.2 * k, 0.75, t * 7 + i, 0.4); }
  if (hole > 0) { disc(HX, HY, 0.01, 1.75 * hole, '#8E3B2B'); disc(HX, HY, 0.01, 1.6 * hole, '#3A0C1A'); }
  // the claim stands in 3D letters, then the salt lands on it
  if (!back) {
    const flip = seg(t, K.dry - 0.12, K.dry + 0.16), a = flip < 0.5, sq = Math.abs(Math.cos(flip * Math.PI)), crush = seg(t, K.wrong - 0.05, K.wrong + 0.06), gone = seg(t, K.salt - 0.1, K.salt + 0.15);
    if (gone < 1) letters(a ? 'THIRSTY?' : 'DRY?', 0.75, 3.5, 0.02, a ? 1.32 : 2.35, 0.5, a ? '#FFFFFF' : '#FFFFFF', a ? '#E8344A' : '#E8344A', { each: (i) => ({ sq: Math.max(0.02, sq) * (1 - 0.93 * crush), dz: a ? 0.12 * Math.abs(Math.sin(t * 6 + i * 0.7)) * (1 - seg(t, 1.7, 1.8)) : 0, dx: crush * (i - 1.5) * 0.35, rot: crush * (i % 2 ? 0.05 : -0.05), sc: 1 - gone }) });
    const f = seg(t, K.wrong - 0.32, K.wrong), z = lerp(11, 0, f * f), br = seg(t, K.salt - 0.02, K.salt + 0.05), s = 2.5;
    if (t > K.wrong - 0.32 && br < 1) { const q = 1 - 0.18 * kick(t, K.wrong, 12); shadow(HX, 2.4, 0.02, 2.4 * f, 0.4); const y = 2.4; box(HX - s / 2, y - s / 2, z, s, s, s * q, '#DCE9F7', '#FFFFFF');
      paint('front', 'SALT', HX, y + s / 2, z + 0.78 * s * q - 0.95, 0.72, '#6E8FB8', 'center'); paint('side', 'NaCl', HX + s / 2, y, z + 0.9, 0.6, '#5F7DA6', 'center'); }
    if (t > K.wrong) { const k = seg(t, K.wrong, K.wrong + 0.45); if (k < 1) for (let i = 0; i < 22; i++) { const g = i / 22 * TAU, d = 1.6 + 2.6 * eo(k); cube(HX + Math.cos(g) * d, 2.4 + Math.sin(g) * d, 0.3 + 1.3 * Math.sin(k * Math.PI) * rnd(i), 0.3 * (1 - k), g, '#E4EEF9'); } }
    if (br > 0) { for (let i = 0; i < 64; i++) { const gx = i % 4, gy = (i >> 2) % 4, gz = i >> 4, d = 0.05 + gz * 0.07 + rnd(i) * 0.12, k = Math.max(0, t - K.salt - d), x = HX + (gx - 1.5) * 0.62, y = 2.4 + (gy - 1.5) * 0.62, pull = eo(clamp(k / 0.35)), zz = 0.31 + gz * 0.62 - 9.5 * k * k + 0.9 * k; if (zz > -0.1) cube(lerp(x, HX + (x - HX) * 0.45, pull), lerp(y, HY + (y - 2.4) * 0.45, pull), zz, 0.58, k * 5 * (rnd(i) - 0.5), '#DCE9F7'); } }
  } else {
    const k = eob(seg(t, K.never - 0.05, K.never + 0.25)), k2 = eob(seg(t, K.end - 0.1, K.end + 0.18)), out = seg(t, K.just - 0.15, K.just + 0.05);
    if (out < 1 && k > 0) letters('NOT DRY', 0.75, 3.5, 0.02, 1.45, 0.5, '#FFFFFF', '#F08A24', { each: () => ({ sc: k * (1 - out) }) });
    if (k2 > 0) letters('SALTY', 0.75, 3.5, 0.02, 1.95, 0.55, '#FFFFFF', '#E8344A', { each: (i) => ({ sc: eob(seg(t, K.end - 0.12 + i * 0.03, K.end + 0.16 + i * 0.03)), dz: 0.22 * Math.max(0, Math.sin((t - K.end - 0.2) * 7 - i * 0.6)) * seg(t, K.end + 0.2, K.end + 0.3) }) });
    for (let i = 0; i < 26; i++) { const s = K.just - 0.1 + i * 0.035, q = seg(t, s, s + 0.4); if (q > 0) { const c = PILE[(i * 7) % 30]; cube(c.x + 0.2, c.y + 0.1, lerp(9, c.z + 0.3, q * q), 0.26, i + t * (1 - q) * 6, '#E4EEF9'); } }
  }
}

// ───────── 2 shaft + blood channel ─────────
function shaft(t, front) {
  const r = 1.7 * S(), a = P(HX, HY, -2.0), b = P(HX, HY, FL);
  if (!front) { ctx.fillStyle = grad([a[0] - r, 0], [a[0] + r, 0], [[0, 'rgba(255,255,255,.55)'], [0.5, 'rgba(255,255,255,.16)'], [1, 'rgba(170,60,80,.30)']]); ctx.fillRect(a[0] - r, a[1], 2 * r, b[1] - a[1]);
    for (let i = 0; i < 90; i++) { const s = K.salt + 0.25 + i * 0.017, k = t - s; if (k < 0) continue; const z = -2 - 3.4 * k - 7 * k * k; if (z > FL) cube(HX + (rnd(i) - 0.5) * 2.1, HY + (rnd(i + 30) - 0.5) * 2.1, z, 0.32 + 0.22 * rnd(i + 60), i + k * 6, '#DCE9F7'); }
  } else { ctx.fillStyle = grad([a[0] - r, 0], [a[0] + r, 0], [[0, 'rgba(255,255,255,.55)'], [0.1, 'rgba(255,255,255,0)'], [0.2, 'rgba(255,255,255,.45)'], [0.28, 'rgba(255,255,255,0)'], [0.94, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.5)']]); ctx.fillRect(a[0] - r, a[1], 2 * r, b[1] - a[1]); }
}
const surf = (x, t, amp) => FL + amp * Math.sin(x * 1.7 - t * 5) + amp * 0.6 * Math.sin(x * 3.1 - t * 7.3);
function channel(t) {
  const x0 = -5, x1 = 64, vis = [cam.x - 11 / cam.zoom, cam.x + 11 / cam.zoom], a = Math.max(x0, vis[0]), b = Math.min(x1, vis[1]); if (b <= a) return;
  const amp = 0.05 + 0.22 * kick(t, K.blood + 0.05, 2) + 0.12 * kick(t, K.too, 3) + 0.14 * water(t), thin = eio(seg(t, K.thin - 0.3, K.thin + 0.9)), red = mixc('#D81E3C', '#F0506A', thin), deep = mixc('#8E0E2A', '#C22C4C', thin);
  prism(rect(a, -0.25, b - a, 3.5), Z - 0.75, Z, '#F6C9BE'); poly([P(a, -0.25, Z + 1.95), P(b, -0.25, Z + 1.95), P(b, -0.25, Z), P(a, -0.25, Z)], '#E99A97'); poly([P(a, -0.25, Z + 1.95), P(b, -0.25, Z + 1.95), P(b, 0, Z + 1.95), P(a, 0, Z + 1.95)], '#FFE3DA');
  const n = 60, xs = [...Array(n + 1).keys()].map((i) => lerp(a, b, i / n)), back = xs.map((x) => P(x, 0, surf(x, t, amp))), fr = xs.map((x) => P(x, 3, surf(x + 1.2, t, amp))), m0 = P(cam.x, 0, FL), m1 = P(cam.x, 3, FL), m2 = P(cam.x, 3, Z);
  poly([...back, ...fr.slice().reverse()], grad(m0, m1, [[0, tone(red, 0.86)], [1, tone(red, 1.14)]]));
  poly([...fr, P(b, 3, Z), P(a, 3, Z)], grad(m1, m2, [[0, red], [1, deep]]));
  // things carried by the blood: seen on top and through the glass front
  const flow = (i, v, per) => { const w = b - a + 4, x = ((rnd(i) * 200 + t * v) % 72) - 7; return x; };
  for (let i = 0; i < 110; i++) { const x = flow(i, 2.6, 0); if (x < a || x > b) continue; const top = i % 3 === 0, y = top ? 0.4 + rnd(i + 5) * 2.2 : 3, z = top ? surf(x, t, amp) + 0.03 : Z + 0.3 + rnd(i + 8) * 1.05, p = P(x, y, z), r = 0.34 * S(), sq = top ? 0.56 : 0.72 + 0.2 * Math.sin(t * 2 + i);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(top ? 0 : 0.5 + Math.sin(t + i) * 0.5); ctx.scale(1, sq); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = grad([-r, -r], [r, r], [[0, '#FF8A8E'], [1, '#B5122F']]); ctx.fill(); ctx.beginPath(); ctx.arc(r * 0.06, r * 0.08, r * 0.52, 0, TAU); ctx.fillStyle = 'rgba(120,6,30,.55)'; ctx.fill(); ctx.restore(); }
  const s = salt(t); for (let i = 0; i < 310; i++) { const x = flow(i + 300, 2.6, 0); if (x < a || x > b || (t < L(2) && x > HX + (t - K.blood) * 9)) continue; const k = clamp((s - rnd(i + 700)) * 8); if (k <= 0) continue; const top = i % 2 === 0; cube(x, top ? 0.3 + rnd(i + 2) * 2.4 : 3, top ? surf(x, t, amp) + 0.1 : Z + 0.25 + rnd(i + 4) * 1.15, (0.26 + 0.14 * rnd(i + 6)) * k, i + t * 1.5, '#E4EEF9'); }
  if (thin > 0 || water(t) > 0) for (let i = 0; i < 26; i++) { const x = 9.2 + ((rnd(i) * 9 + t * 5) % 10), k = water(t); if (k > 0) disc(x, 0.5 + rnd(i + 3) * 2, surf(x, t, amp) + 0.04, 0.55 * k * (1 - (x - 9.2) / 10), 'rgba(170,228,255,.55)'); }
  paint('front', 'YOUR BLOOD', 3.6, 3.01, Z - 0.62, 0.5, '#B5122F'); paint('front', 'YOUR BLOOD', 15.0, 3.01, Z - 0.62, 0.5, '#B5122F');
  poly([P(a, 3, Z + 1.95), P(b, 3, Z + 1.95), P(b, 3, Z), P(a, 3, Z)], 'rgba(255,255,255,.13)', false); poly([P(a, 3, Z + 1.95), P(b, 3, Z + 1.95), P(b, 3.2, Z + 1.95), P(a, 3.2, Z + 1.95)], 'rgba(255,255,255,.85)', false);
  if (b >= x1) poly([P(x1, 0, Z + 1.9), P(x1, 3, Z + 1.9), P(x1, 3, Z), P(x1, 0, Z)], deep);
  if (t < L(2)) { const k = t - K.blood; for (let i = 0; i < 34; i++) { const s0 = i * 0.028, q = (k - s0) / 0.6; if (q < 0 || q > 1) continue; const g = rnd(i) * TAU, d = 0.5 + 2.0 * q; ball(HX + Math.cos(g) * d, HY + Math.sin(g) * d * 0.8, FL + 2.8 * Math.sin(q * Math.PI) * (0.5 + rnd(i + 9)), 0.17 * (1 - q * 0.6), '#E2264A'); } }
}
function gauge(t) {
  const x = 6.3, y = -1.7, z = Z, h = 6.0, s = salt(t), lv = 0.35 + s * 5.2; cyl(x, y, z - 0.7, 1.15, 0.7, '#F6C9BE'); cyl(x, y, z, 0.62, lv, s > 0.8 ? '#FF4B5C' : '#F2F6FC'); cyl(x, y, z, 0.7, h, '#FFFFFF', 0.28, 'rgba(255,255,255,.5)');
  for (let i = 1; i < 6; i++) { const p = P(x, y, z + i), r = 0.7 * S(); ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.56, 0, 0.6, 1.5); ctx.strokeStyle = 'rgba(60,20,40,.6)'; ctx.lineWidth = 0.06 * S(); ctx.stroke(); }
  letters('SALT', x, y + 0.1, z + h + 0.15, 0.95, 0.35, '#FFFFFF', '#E8344A');
}

// ───────── 3 brain room ─────────
const FOLDS = (() => { const o = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const n = r * 6 + c, x0 = c * 1.95 - 0.5 + (r % 2) * 0.95, y0 = -0.45 - r * 1.0, w = 1.5, p = []; for (let i = 0; i <= 14; i++) { const u = i / 14; p.push([x0 + u * w + 0.16 * Math.sin(u * 9 + n), y0 - 0.34 * Math.sin(u * TAU * (n % 3 ? 1 : 1.4) + n * 1.7)]); } o.push(p); } return o; })();
function folds(w, h, lit) { ctx.save(); ctx.beginPath(); ctx.rect(0, -h, w, h); ctx.clip(); ctx.fillStyle = lit ? '#A92F55' : '#B9588A'; ctx.fillRect(0, -h, w, h); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [dw, dy, c] of [[0.86, 0.05, lit ? '#D24F70' : '#DB7FAB'], [0.72, 0, lit ? '#F0728A' : '#F2A0C0'], [0.16, -0.17, lit ? '#FFB9BF' : '#FFD6E6']]) FOLDS.forEach((f) => { ctx.beginPath(); f.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy))); ctx.strokeStyle = c; ctx.lineWidth = dw; ctx.stroke(); }); ctx.restore(); }
const F3 = Z + 1.2, SENS = [15.0, 18.1, 21.2];
function sensor(x, y, t, i) {
  const sh = shrunk(t), z0 = F3 + 0.55, r = lerp(1.2, 0.66, sh) * (1 + 0.025 * Math.sin(t * 5 + i)) * (1 + 0.10 * alarm(t) * Math.sin(t * 26 + i)), z = z0 + r * 0.92, c = P(x, y, z), R = r * S(), pop = eob(seg(t, K.tiny - 0.25 + i * 0.1, K.tiny + 0.15 + i * 0.1)); if (pop <= 0) return;
  shadow(x, y + 0.2, F3 + 0.01, 1.7, 0.35); cyl(x, y, F3, 0.95, 0.55, '#7E5BD0');
  ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(pop, pop);
  const O = [...Array(64).keys()].map((k) => { const g = k / 64 * TAU, w = 1 - sh * (0.10 + 0.09 * Math.sin(g * 7 + i) + 0.05 * Math.sin(g * 13)); return [Math.cos(g) * R * w, Math.sin(g) * R * w * (1 - 0.06 * sh)]; });
  const g = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.02), base = mixc('#27C3C9', '#7C8AA0', sh * 0.75), hot = mixc(base, '#FF8A3C', alarm(t) * 0.55); g.addColorStop(0, tone(hot, 1.75)); g.addColorStop(0.5, tone(hot, 1.12)); g.addColorStop(1, tone(hot, 0.62)); poly(O, g);
  if (sh > 0.05) { ctx.globalAlpha = sh * 0.7; ctx.strokeStyle = tone(hot, 0.5); ctx.lineWidth = R * 0.05; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86); ctx.quadraticCurveTo(Math.cos(a + 0.25) * R * 0.7, Math.sin(a + 0.25) * R * 0.7, Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52); ctx.stroke(); } ctx.globalAlpha = 1; }
  // the eye: it looks down at the blood
  const bl = t > K.watch - 0.3 && t < K.watch - 0.12 ? 0.1 : 1, look = eo(seg(t, K.watch - 0.15, K.watch + 0.1)), ex = R * (0.02 - 0.14 * look + 0.12 * Math.sin(t * 2.1 + i) * look), ey = R * (0.02 + 0.2 * look), wide = 1 + 0.2 * kick(t, K.too, 3);
  ctx.scale(1, bl); ctx.beginPath(); ctx.arc(0, 0, R * 0.5 * wide, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.beginPath(); ctx.arc(ex, ey, R * 0.27, 0, TAU); ctx.fillStyle = '#2A1330'; ctx.fill(); ctx.beginPath(); ctx.arc(ex - R * 0.08, ey - R * 0.1, R * 0.08, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  if (t < 12) for (let k = 0; k < 16; k++) { const s0 = K.shrink - 0.04 + rnd(k + i * 20) * 0.2, q = seg(t, s0, s0 + 0.55); if (q <= 0 || q >= 1) continue; const a = k / 16 * TAU + i, d = 1.0 + q * (0.9 + rnd(k + 5)); ball(x + Math.cos(a) * d, y + 0.4 + Math.sin(a) * d * 0.7, z + 1.6 * Math.sin(q * Math.PI) * rnd(k + 8) - 1.2 * q, (0.12 + 0.12 * rnd(k)) * (1 - q * 0.6), '#58C8F5'); }
}
function straws(t) { SENS.forEach((x, i) => { const k = eo(seg(t, K.tiny - 0.1 + i * 0.1, K.tiny + 0.35 + i * 0.1)); if (k <= 0) return; const p0 = P(x + 0.7, -1.1, F3 + 0.75), p1 = P(x + 1.0, 0.6, FL + 1.9), p2 = P(x + 1.0, 1.1, lerp(FL + 1.6, FL - 0.1, k));
  ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...p0); ctx.quadraticCurveTo(...p1, ...p2); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.30 * S(); ctx.stroke(); ctx.strokeStyle = '#D81E3C'; ctx.lineWidth = 0.17 * S(); ctx.stroke(); ctx.setLineDash([0.10 * S(), 0.42 * S()]); ctx.lineDashOffset = t * 1.6 * S(); ctx.globalAlpha = 0.25 + 0.75 * salt(t); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.13 * S(); ctx.stroke(); ctx.restore(); }); }
function brain(t) {
  const on = alarm(t), x = 13.2, y = -7, w = 9.8, d = 6.6, h = 5.6; shadow(x + w / 2, y + d / 2, Z - 1.6, 8, 0.22);
  prism(round(x - 0.35, y - 0.35, w + 0.7, d + 0.5, 0.3), Z - 0.5, F3 - 0.35, '#C46A96'); prism(round(x - 0.35, y - 0.35, w + 0.7, d + 0.5, 0.3), F3 - 0.35, F3, on ? '#FF9AA0' : '#F9C6DA');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) poly(rect(x + 0.1 + i * 1.92, y + 0.1 + j * 2, 1.92, 2).map((p) => P(p[0], p[1], F3 + 0.005)), on ? '#FF8790' : '#F3B2CC');
  prism(rect(x - 0.35, y - 0.35, w + 0.7, 0.35), F3, F3 + h, '#D987AC'); prism(rect(x - 0.35, y, 0.35, d), F3, F3 + h, '#D987AC');
  plane('front', x, y + 0.01, F3, () => folds(w, h, on)); plane('side', x + 0.01, y + d, F3, () => folds(d, h, on));
  poly([P(x, y, F3 + h), P(x + 0.0, y + d, F3 + h), P(x, y + d, F3), P(x, y, F3)], 'rgba(80,10,60,.16)', false);
  // siren
  const up = eob(seg(t, K.fire - 0.12, K.fire + 0.18)), sx = 18.1, sy = -5.0;
  if (up > 0) { const z = F3 + 1.5 * up, a = t * 7; if (on) for (let k = 0; k < 2; k++) { const g = a + k * Math.PI; poly([P(sx, sy, z + 0.6), P(sx + Math.cos(g - 0.24) * 7, sy + Math.sin(g - 0.24) * 7, z - 0.4), P(sx + Math.cos(g + 0.24) * 7, sy + Math.sin(g + 0.24) * 7, z - 0.4)], 'rgba(255,236,150,.42)', false); }
    cyl(sx, sy, F3, 0.42, z - F3, '#5B4B8A'); cyl(sx, sy, z, 0.85, 0.28, '#3C2F66'); const p = P(sx, sy, z + 0.28), R = 0.72 * S(); ctx.beginPath(); ctx.moveTo(p[0] - R, p[1]); ctx.lineTo(p[0] - R, p[1] - R * 0.6); ctx.arc(p[0], p[1] - R * 0.6, R, Math.PI, 0); ctx.lineTo(p[0] + R, p[1]); ctx.ellipse(p[0], p[1], R, R * 0.56, 0, 0, Math.PI); ctx.closePath();
    const c = on ? '#FF2D45' : '#8FA3B8'; ctx.fillStyle = grad([p[0] - R, 0], [p[0] + R, 0], [[0, tone(c, 1.1)], [0.3, tone(c, 1.6)], [1, tone(c, 0.65)]]); ctx.fill(); if (on) { const g = ctx.createRadialGradient(p[0], p[1] - R * 0.5, 0, p[0], p[1] - R * 0.5, R * 4.2); g.addColorStop(0, `rgba(255,90,80,${0.5 + 0.2 * Math.sin(t * 22)})`); g.addColorStop(1, 'rgba(255,90,80,0)'); ctx.fillStyle = g; ctx.fillRect(p[0] - R * 5, p[1] - R * 5, R * 10, R * 10); } }
  SENS.forEach((q, i) => sensor(q, -1.75, t, i));
  // the word on the wall top
  const fall = eio(seg(t, K.off, K.off + 0.3)); if (t > K.fire - 0.1 && fall < 1) letters('THIRST!', 18.0, y, F3 + h, 1.55, 0.6, on ? '#FFFFFF' : '#C9D3DE', '#E8213F', { each: (i) => ({ sc: eob(seg(t, K.fire - 0.08 + i * 0.03, K.fire + 0.16 + i * 0.03)), sq: 1 - fall, dz: 0.45 * bump(t, K.thirst + i * 0.05, 0.35) + (on ? 0.06 * Math.sin(t * 24 + i) : 0) }) });
}

// ───────── 4 kidney room ─────────
function wire(t) { const pts = [...Array(31).keys()].map((i) => { const u = i / 30; return [lerp(23.2, 28.0, u), -4.2, F3 + 4.2 - 2.4 * Math.sin(u * Math.PI)]; }), q = pts.map((p) => P(...p)); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [w, c] of [[0.34, '#5B4B8A'], [0.16, '#9C86E0']]) { ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.strokeStyle = c; ctx.lineWidth = w * S(); ctx.stroke(); } ctx.restore();
  for (let k = 0; k < 5; k++) { const u = seg(t, K.brain - 0.1 + k * 0.1, K.kid - 0.1 + k * 0.1); if (u > 0 && u < 1) { const p = pts[Math.round(u * 30)]; ball(...p, 0.42, '#FFD23C'); } } }
function kidney(t) {
  const x = 28, y = -7, w = 9.4, d = 6.6, shut = eio(seg(t, K.hold - 0.12, K.hold + 0.35)), go = eob(seg(t, L(5) + 0.1, L(5) + 0.45)); shadow(x + w / 2, y + d / 2, Z - 1.6, 8, 0.22);
  prism(round(x - 0.35, y - 0.35, w + 0.7, d + 0.5, 0.3), Z - 0.5, F3 - 0.35, '#4E9A84'); prism(round(x - 0.35, y - 0.35, w + 0.7, d + 0.5, 0.3), F3 - 0.35, F3, '#E8F7EC'); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) poly(rect(x + 0.1 + i * 1.84, y + 0.1 + j * 2, 1.84, 2).map((p) => P(p[0], p[1], F3 + 0.005)), '#C9EBD6');
  prism(rect(x - 0.35, y - 0.35, w + 0.7, 0.35), F3, F3 + 5.4, '#8FD3B8'); prism(rect(x - 0.35, y, 0.35, d), F3, F3 + 5.4, '#8FD3B8'); paint('front', 'KIDNEY', x + 0.4, y + 0.02, F3 + 4.3, 0.75, '#FFFFFF');
  const kx = 31.6, ky = -3.4, kz = F3 + 0.4; shadow(kx, ky, F3 + 0.01, 2.6, 0.35, 1.4);
  const bean = () => { ctx.beginPath(); ctx.moveTo(0.95, -2.3); ctx.bezierCurveTo(0.35, -2.75, 0.45, -3.2, 1.15, -3.55); ctx.bezierCurveTo(0.9, -4.9, -2.0, -4.9, -2.1, -2.4); ctx.bezierCurveTo(-2.1, 0.35, 0.9, 0.5, 1.2, -1.0); ctx.bezierCurveTo(1.25, -1.55, 0.45, -1.8, 0.95, -2.3); ctx.closePath(); };
  // pipe out of the kidney, valve, tap
  const tube = (pts, r, c) => { const q = pts.map((p) => P(...p)); ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (const [k, cc, o] of [[1, tone(c, 0.6), 0], [0.72, c, -0.06], [0.22, tone(c, 1.6), -0.18]]) { ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0] + o * r * S(), p[1] + o * r * S()) : ctx.moveTo(p[0] + o * r * S(), p[1] + o * r * S()))); ctx.strokeStyle = cc; ctx.lineWidth = r * 2 * k * S(); ctx.stroke(); } ctx.restore(); };
  extrude(kx, ky + 0.7, kz, 1.4 * Math.max(0.05, go), '#8C1F3C', '#C43A56', (f, last) => { ctx.scale(go, go * (1 + 0.03 * Math.sin(t * 6))); bean(); ctx.fillStyle = f; ctx.fill(); if (!last) return; ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-1.2, -3.4, 0.35, 1.0, 0.35, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(-0.42, -2.25); ctx.scale(0.66, 0.70); ctx.translate(0.42, 2.25); bean(); ctx.fillStyle = '#7A1530'; ctx.fill(); ctx.clip(); const lv = lerp(-1.5, -3.5, seg(t, K.kid, K.hold + 0.8)); ctx.beginPath(); ctx.moveTo(-3, 1); for (let i = 0; i <= 20; i++) ctx.lineTo(-3 + i * 0.3, lv + 0.09 * Math.sin(i * 0.9 + t * 7)); ctx.lineTo(3, 1); ctx.closePath(); ctx.fillStyle = '#3FB4F2'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 7; i++) { const u = (rnd(i) + t * 0.5) % 1; ctx.beginPath(); ctx.arc(-1.6 + rnd(i + 3) * 2.2, -0.2 - u * 2.6, 0.09, 0, TAU); ctx.fill(); } ctx.restore(); });
  tube([[32.3, -2.7, kz + 2.3], [34.6, -2.7, kz + 2.3], [35.6, -2.7, kz + 2.3], [35.6, -2.7, kz + 1.5]], 0.36, '#F0B44A');
  { const p = P(34.3, -2.3, kz + 2.3), R = 0.98 * S(), a = shut * Math.PI * 2.5 + 0.05 * Math.sin(t * 9); ctx.save(); ctx.translate(...p); ctx.transform(0.82, 0.30, 0, 1, 0, 0); ctx.rotate(a); for (const [o, c] of [[0.09, '#A3122C'], [0, '#F03A52']]) { ctx.save(); ctx.translate(o * S(), o * S()); ctx.strokeStyle = c; ctx.lineWidth = 0.24 * S(); ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, TAU); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-Math.cos(i * 1.047) * R * 0.8, -Math.sin(i * 1.047) * R * 0.8); ctx.lineTo(Math.cos(i * 1.047) * R * 0.8, Math.sin(i * 1.047) * R * 0.8); ctx.stroke(); } ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, R * 0.2, 0, TAU); ctx.fillStyle = '#FFD23C'; ctx.fill(); ctx.restore(); }
  // the bucket: drops stop when the wheel is shut
  shadow(35.6, -2.7, F3 + 0.01, 1.3, 0.35); cyl(35.6, -2.7, F3, 0.95, 0.9, '#DCEBF7', 1, '#3FB4F2'); for (let i = 0; i < 16; i++) { const s = K.kid - 0.6 + i * 0.11, q = (t - s) / 0.28; if (s < K.hold + 0.1 && q > 0 && q < 1) ball(35.6, -2.7, lerp(kz + 1.3, F3 + 0.9, q * q), 0.17, '#3FB4F2'); }
}

// ───────── 5 the glass ─────────
function glass(t) {
  const inn = eob(seg(t, K.drink - 0.25, K.drink + 0.15)), out = eio(seg(t, K.thin + 0.8, K.thin + 1.2)); if (inn <= 0 || out >= 1) return; const x = 8.2, y = 1.5, z = Z + 6.6 + 5 * (1 - inn) + 6 * out, p = P(x, y, z), k = S() * 1.0, tilt = lerp(0.1, 1.72, eio(seg(t, K.drink + 0.05, K.drink + 0.4)));
  const w = water(t); if (w > 0) { const a = P(x + 1.6, y, z - 0.35), b = P(x + 2.0, y, FL), n = 14, lf = [], rt = [], ln = eo(seg(t, K.drink + 0.2, K.drink + 0.42)), th = 0.42 * S() * (1 - seg(t, K.thin + 0.7, K.thin + 1.0)); for (let i = 0; i <= n; i++) { const u = i / n * ln, yy = lerp(a[1], b[1], u * u * 0.6 + u * 0.4), xx = lerp(a[0], b[0], Math.sqrt(u)), wob = Math.sin(u * 9 - t * 18) * 5; lf.push([xx - th * (1 - 0.25 * u) + wob, yy]); rt.unshift([xx + th * (1 - 0.25 * u) + wob, yy]); }
    poly([...lf, ...rt], grad([a[0] - th, 0], [a[0] + th, 0], [[0, 'rgba(120,205,250,.95)'], [0.35, 'rgba(225,246,255,.95)'], [1, 'rgba(50,150,225,.95)']])); for (let i = 0; i < 20; i++) { const q = ((t * 2.4 + rnd(i)) % 1), g = rnd(i + 3) * TAU; if (ln >= 1) ball(x + 2.0 + Math.cos(g) * 1.8 * q, y + Math.sin(g) * 1.3 * q, FL + 1.5 * Math.sin(q * Math.PI), 0.15 * (1 - q * 0.5), '#8FD8FB'); } }
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(tilt); const H2 = 3.6 * k, R = 1.25 * k, r2 = 1.0 * k; const body = () => { ctx.beginPath(); ctx.moveTo(-R, -H2 / 2); ctx.lineTo(-r2, H2 / 2); ctx.ellipse(0, H2 / 2, r2, r2 * 0.4, 0, Math.PI, 0, true); ctx.lineTo(R, -H2 / 2); ctx.ellipse(0, -H2 / 2, R, R * 0.4, 0, 0, Math.PI, true); ctx.closePath(); };
  body(); ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.fill(); ctx.save(); ctx.clip(); ctx.rotate(-tilt); const lv = lerp(-0.2, 1.1, eio(seg(t, K.drink + 0.3, K.thin + 0.8))) * k; ctx.fillStyle = grad([-R, 0], [R, 0], [[0, '#8FDCFF'], [1, '#2F9BE6']]); ctx.beginPath(); ctx.moveTo(-3 * k, 3 * k); ctx.lineTo(-3 * k, lv); for (let i = 0; i <= 12; i++) ctx.lineTo((-3 + i * 0.5) * k, lv + 7 * Math.sin(i + t * 9)); ctx.lineTo(3 * k, 3 * k); ctx.closePath(); ctx.fill(); ctx.restore();
  body(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 0.09 * k; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -H2 / 2, R, R * 0.4, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.68, -H2 * 0.36); ctx.lineTo(-r2 * 0.68, H2 * 0.34); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.16 * k; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
}

export function drawWorld(t) {
  camera(t); const hi = sky(t), near = (x) => Math.abs(cam.x - x) < 17 / cam.zoom, low = cam.z < -1.2 || t > 17 && cam.z < 0.9;
  if (low) { if (near(6)) gauge(t); if (near(18)) brain(t); if (near(26)) wire(t); if (near(32)) kidney(t); if (near(HX)) shaft(t, false); channel(t); if (near(18)) straws(t); if (near(HX)) shaft(t, true); glass(t); }
  if (near(0) && cam.z > -9) kitchen(t);
  // haze behind the caption
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = grad([0, 0], [0, 640], [[0, hi], [0.66, hi], [0.9, hi + '00'], [1, hi + '00']]); ctx.fillRect(0, 0, W, 640);
  if (alarm(t)) { const k = clamp((26 - cam.x) / 5), r = `rgba(255,40,60,${(0.08 + 0.06 * Math.sin(t * 14)) * k})`; ctx.fillStyle = grad([0, 420], [0, 1000], [[0, 'rgba(255,40,60,0)'], [1, r]]); ctx.fillRect(0, 420, W, H); }
}
