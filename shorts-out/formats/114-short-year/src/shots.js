// "Why this year felt so short" as one home-video tape: the year in fast forward, the clips the brain kept, the same days copied over, blank blue tape.
// Every scene is a pure function of film time t and fills 1080 x 1920; tiles are the same scenes seen through a small window.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, mix, lin, rad, disc, oval, box, poly, stroke, path, curve, glow, at, text } from './core/lib.js';
import { T, L, Le, Wd, lineWords } from './core/timing.js';

export const FONTS = ['Inter', 'FreeMonoBold'];
export const CAP = { font: '86px Inter', size: 86, max: 930, y: 1385, lead: 104,
  word(s, a, on, said, k) {
    ctx.globalAlpha = said ? 1 : 0.55; ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(8,10,24,0.88)'; ctx.strokeText(s, a.x, a.y - 7 * k);
    if (on) { ctx.fillStyle = '#FF3B6B'; ctx.fillText(s, a.x - 5, a.y - 7 * k); ctx.fillStyle = '#25E0FF'; ctx.fillText(s, a.x + 5, a.y - 7 * k); }
    ctx.fillStyle = on ? '#FFE44D' : '#FFFFFF'; ctx.fillText(s, a.x, a.y - 7 * k); ctx.globalAlpha = 1;
  } };
const mono = (n) => `${n}px FreeMonoBold`, MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const date = (y) => { let d = Math.floor(clamp(y) * 364.99), m = 0; while (d >= DAYS[m]) d -= DAYS[m++]; return `${MON[m]} ${String(d + 1).padStart(2, '0')} 2026`; };

// ---------- people: flat, thick limbs ----------
function kid(x, y, s, { shirt = '#FF5A5F', pants = '#2D4A8A', skin = '#C98A5E', hair = '#2A1A14', step = 0, armL = [-60, 60], armR = [60, 60], face = 1 }) {
  at(x, y, s, 0, () => {
    const k = Math.sin(step) * 34; path([[-16, 0], [-18 + k, 62], [-20 + k * 1.5, 122]], pants, 34); path([[16, 0], [18 - k, 62], [20 - k * 1.5, 122]], pants, 34);
    path([[-20 + k * 1.5, 128], [2 + k * 1.5, 128]], '#FFFFFF', 22); path([[20 - k * 1.5, 128], [42 - k * 1.5, 128]], '#FFFFFF', 22);
    path([[-34, -100], [armL[0], -100 + armL[1] * 0.4], [armL[0] * 1.35, -100 + armL[1]]], skin, 24); path([[34, -100], [armR[0], -100 + armR[1] * 0.4], [armR[0] * 1.35, -100 + armR[1]]], skin, 24);
    box(-46, -128, 92, 140, shirt, 34); path([[-34, -100], [armL[0] * 0.8, -100 + armL[1] * 0.3]], shirt, 34); path([[34, -100], [armR[0] * 0.8, -100 + armR[1] * 0.3]], shirt, 34);
    disc(0, -186, 56, skin); ctx.beginPath(); ctx.arc(0, -194, 60, Math.PI * 0.98, TAU * 1.01); ctx.closePath(); ctx.fillStyle = hair; ctx.fill(); disc(-44, -206, 24, hair); disc(40, -210, 26, hair);
    if (face) { disc(-18, -178, 7, '#1C1018'); disc(22, -178, 7, '#1C1018'); ctx.beginPath(); ctx.arc(2, -166, 20, 0.15 * Math.PI, 0.85 * Math.PI); stroke('#1C1018', 7); }
  });
}
// ---------- the clips ----------
const SEASON = [['#A9BCD8', '#E3EAF4', '#F4F8FF', '#D8E2F2'], ['#6FC3F2', '#D6F2FF', '#7CCB5C', '#FFB3D1'], ['#2F9BEF', '#BCE8FF', '#4DB04A', '#2F9E44'], ['#F0A35A', '#FFE0AE', '#C9A04A', '#F0682E'], ['#33406F', '#8390BE', '#F0F5FF', '#D8E2F2']];
function house(y, t) {   // y = 0..1 through the year
  const p = clamp(y) * 4, i = Math.min(3, Math.floor(p)), f = eio(p - i), c = SEASON[i].map((a, j) => mix(a, SEASON[i + 1][j], f)), winter = Math.max(clamp(1 - y * 5), clamp((y - 0.86) * 9));
  ctx.fillStyle = lin(0, 0, 0, 1150, [0, c[0]], [1, c[1]]); ctx.fillRect(0, 0, W, H);
  const day = (t * 2.2) % 1, sx = lerp(60, 1020, day), sy = 520 - 300 * Math.sin(day * Math.PI); disc(sx, sy, 74, '#FFF6D0'); disc(sx, sy, 60, y > 0.93 ? '#FFF6D0' : '#FFE06A');
  for (let k = 0; k < 4; k++) { const x = ((k * 330 + t * 520) % 1500) - 200, q = 170 + 95 * (k % 3); for (const [a, b, r] of [[0, 0, 52], [58, 14, 40], [-56, 16, 38], [10, 24, 46]]) disc(x + a, q + b, r, 'rgba(255,255,255,0.85)'); }
  oval(200, 1230, 700, 260, mix(c[2], '#2A4A60', 0.18)); oval(900, 1260, 720, 260, mix(c[2], '#2A4A60', 0.1)); ctx.fillStyle = c[2]; ctx.fillRect(0, 1180, W, H);
  // house
  box(520, 760, 430, 470, '#F6E7CF'); poly([[470, 780], [735, 540], [1000, 780]], '#C4423F'); poly([[470, 780], [735, 540], [1000, 780], [960, 780], [735, 578], [510, 780]], '#9E2F33'); box(850, 560, 56, 140, '#8D4A3C');
  if (winter) { ctx.globalAlpha = winter; poly([[470, 780], [735, 540], [1000, 780], [945, 770], [735, 600], [525, 770]], '#FFFFFF'); ctx.globalAlpha = 1; for (let k = 0; k < 5; k++) disc(880 + 26 * Math.sin(t * 6 + k), 540 - k * 52, 24 + k * 9, `rgba(245,248,255,${0.7 - k * 0.12})`); }
  box(675, 990, 120, 240, '#7A4630', 12); disc(772, 1115, 9, '#FFD75A'); for (const x of [560, 830]) { box(x, 850, 96, 110, '#7A4630', 8); box(x + 10, 860, 76, 90, mix('#9FD8F2', '#FFD45A', clamp(winter + Math.max(0, Math.cos(day * TAU)))), 4); box(x + 44, 860, 8, 90, '#7A4630'); box(x + 10, 900, 76, 8, '#7A4630'); }
  // tree: bare, blossom, green, orange, bare
  path([[250, 1230], [252, 1000], [240, 860]], '#6B4632', 52); path([[250, 1000], [150, 850]], '#6B4632', 26); path([[250, 960], [350, 820]], '#6B4632', 26); path([[245, 900], [230, 760]], '#6B4632', 24);
  const leaf = clamp((y - 0.13) * 7) * clamp((0.9 - y) * 7); if (leaf > 0) for (let k = 0; k < 22; k++) { const a = k * 2.4, r = 30 + 7 * k, x = 240 + Math.cos(a) * r, q = 770 + Math.sin(a) * r * 0.78; disc(x, q, (54 + 20 * rnd(k)) * leaf, mix(c[3], k % 2 ? '#FFFFFF' : '#1B3A20', 0.12)); }
  if (y > 0.6 && y < 0.95) for (let k = 0; k < 16; k++) { const q = (t * 1.4 + rnd(k)) % 1; oval(120 + rnd(k + 9) * 320 + 40 * Math.sin(t * 5 + k), 780 + q * 450, 17, 10, '#F0682E', t * 4 + k); }
  if (winter) for (let k = 0; k < 70; k++) { ctx.globalAlpha = winter; disc((rnd(k) * W + 40 * Math.sin(t * 3 + k)) % W, ((rnd(k + 60) + t * 0.35) % 1) * H, 5 + 7 * rnd(k + 5), '#FFFFFF'); } ctx.globalAlpha = 1;
}
function hills(t) {
  ctx.fillStyle = lin(0, 0, 0, 1000, [0, '#FF8A5C'], [0.5, '#FFC97A'], [1, '#FFF0C0']); ctx.fillRect(0, 0, W, H); glow(760, 470, 480, '255,240,170', 0.8); disc(760, 470, 104, '#FFFBE0');
  [['#B56A9A', 640, 200, 0.004, 14], ['#7A4C93', 790, 170, 0.0061, 34], ['#3E3577', 940, 120, 0.0083, 70]].forEach(([c, b, a, f, v]) => { ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) { const u = (x + t * v) * f; ctx.lineTo(x, b - a * Math.abs(Math.sin(u) * 0.7 + Math.sin(u * 2.3 + 1) * 0.3)); } ctx.lineTo(W, H); ctx.fillStyle = c; ctx.fill(); });
  ctx.fillStyle = '#23224F'; ctx.fillRect(0, 1150, W, H); for (let k = 0; k < 6; k++) { box(((k * 230 - t * 60) % 1380 + 1380) % 1380 - 200, 1080, 40, 700, '#23224F'); } box(-20, 1070, 1120, 40, '#23224F');
  const x = lerp(-900, 260, eo(seg(t % 9, 0, 9))) + ((t * 240) % 40) * 0; at(420 + 60 * Math.sin(t * 0.9), 0, 1, 0, () => { for (let k = 0; k < 4; k++) { const q = -520 + k * 262; box(q, 936, 250, 128, k === 3 ? '#E8413C' : '#F2F0E6', 26); box(q, 1012, 250, 20, '#E8413C'); for (let j = 0; j < 4; j++) box(q + 18 + j * 57, 958, 42, 42, '#FFDf7A', 8); disc(q + 55, 1070, 18, '#14143A'); disc(q + 195, 1070, 18, '#14143A'); } });
  for (let k = 0; k < 9; k++) poly([[k * 150 - 60, 1500], [k * 150 + 10, 1210 + 60 * rnd(k)], [k * 150 + 80, 1500]], '#16163E');
}
function friend(t) {
  ctx.fillStyle = lin(0, 0, 0, 1100, [0, '#7FD6FF'], [1, '#E9FBFF']); ctx.fillRect(0, 0, W, H); for (const [x, r] of [[120, 210], [420, 150], [960, 240], [720, 140]]) { box(x - 18, 900, 36, 260, '#7A5236'); disc(x, 860, r, '#57B95E'); disc(x - 50, 800, r * 0.6, '#79D26E'); }
  ctx.fillStyle = '#8FD96B'; ctx.fillRect(0, 1100, W, H); box(0, 1230, W, 130, '#F1D9A6');
  const w = Math.sin(t * 13) * 44; kid(560, 1070, 1.95, { shirt: '#FFC02E', pants: '#3A5BC0', skin: '#A9683F', armL: [-58, 96], armR: [66 + w * 0.5, -118], step: 0.2 });
}
function city(t) {
  ctx.fillStyle = lin(0, 0, 0, 1200, [0, '#1B1458'], [0.6, '#7A2C9A'], [1, '#FF5E9A']); ctx.fillRect(0, 0, W, H); disc(830, 300, 92, '#FFF2D0');
  for (let k = 0; k < 14; k++) { const x = k * 84 - 30, h = 380 + 460 * rnd(k + 3); box(x, 1240 - h, 104, h + 700, k % 2 ? '#2A1E6E' : '#1C1450'); for (let r = 0; r < 12; r++) for (let c = 0; c < 3; c++) if (rnd(k * 40 + r * 3 + c) > 0.42) box(x + 13 + c * 28, 1262 - h + r * 58, 17, 30, rnd(k + r + c) > 0.5 ? '#FFD75A' : '#5CE8FF'); }
  for (const [x, y, w, h, c] of [[70, 640, 90, 300, '#FF3B8D'], [900, 560, 100, 360, '#25E0FF'], [480, 780, 220, 90, '#FFE44D']]) { const f = 0.75 + 0.25 * Math.sin(t * 17 + x); ctx.globalAlpha = f; box(x, y, w, h, 'rgba(10,8,40,0.85)', 14); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); stroke(c, 12); for (let k = 0; k < (h > w ? 3 : 2); k++) h > w ? path([[x + 26, y + 60 + k * 95], [x + w - 26, y + 60 + k * 95], [x + w / 2, y + 96 + k * 95]], c, 10) : path([[x + 30 + k * 90, y + 26], [x + 90 + k * 90, y + 62]], c, 10); ctx.globalAlpha = 1; }
  ctx.fillStyle = '#120C38'; ctx.fillRect(0, 1240, W, H); const x = ((t * 620) % 1700) - 350; box(x, 1160, 330, 86, '#FFC02E', 26); box(x + 70, 1104, 180, 74, '#FFC02E', 30); box(x + 88, 1118, 66, 48, '#1B1458', 10); box(x + 166, 1118, 66, 48, '#1B1458', 10); disc(x + 76, 1248, 34, '#050318'); disc(x + 254, 1248, 34, '#050318'); glow(x + 350, 1200, 170, '255,240,170', 0.7);
}
function road(t, g = 1) {
  ctx.fillStyle = lin(0, 0, 0, 900, [0, '#9AA7B5'], [1, '#D3DAE0']); ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#8C988A'; ctx.fillRect(0, 800, W, H); poly([[500, 800], [580, 800], [1280, 1920], [-200, 1920]], '#5B626B');
  for (let k = 0; k < 7; k++) { const q = Math.pow(((k + t * 3 * g) % 7) / 7, 2.2), y = 800 + q * 1120, h = 14 + q * 190, w = 4 + 26 * q; poly([[540 - w, y], [540 + w, y], [540 + w * 1.25, y + h], [540 - w * 1.25, y + h]], '#F0EFE6'); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const q = Math.pow(((k + t * 1.4 * g) % 4) / 4, 2), x = 540 + s * (90 + 900 * q), y = 805 + 260 * q; box(x - 8 * (0.4 + 2 * q), y - 560 * (0.15 + q), 16 * (0.4 + 2 * q), 560 * (0.15 + q), '#6D757C'); }
}
function desk(t) {
  ctx.fillStyle = '#B9BEC4'; ctx.fillRect(0, 0, W, H); box(90, 260, 260, 340, '#A3AAB2', 10); for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) box(116 + c * 54, 330 + r * 48, 38, 32, '#8E969F', 4);
  box(230, 640, 620, 420, '#3A4048', 24); box(256, 664, 568, 350, '#DCE4EA', 8); for (let r = 0; r < 6; r++) box(290, 700 + r * 48, 300 + 170 * rnd(r), 20, r === Math.floor(t * 5) % 6 ? '#7D8A97' : '#B4C0CA', 8); box(490, 1050, 100, 90, '#3A4048'); box(400, 1130, 280, 24, '#3A4048', 12);
  box(0, 1150, W, 60, '#8F7F70'); ctx.fillStyle = '#77695C'; ctx.fillRect(0, 1210, W, H); box(330, 1186, 420, 44, '#5A6068', 14); box(866, 1040, 110, 118, '#E9E4DA', 14); ctx.beginPath(); ctx.arc(984, 1095, 34, -1.4, 1.4); stroke('#E9E4DA', 16); for (const s of [0, 1]) curve([[900 + s * 40, 1016], [884 + s * 40 + 12 * Math.sin(t * 4 + s), 970], [912 + s * 40, 930], [898 + s * 40, 890]], 'rgba(255,255,255,0.55)', 10);
}
function phone(t) {
  ctx.fillStyle = lin(0, 0, 0, H, [0, '#5E6570'], [1, '#3C424B']); ctx.fillRect(0, 0, W, H); path([[1040, 1700], [860, 1290], [800, 1120]], '#B79A86', 190); path([[860, 1050], [820, 900]], '#B79A86', 88);
  box(270, 270, 540, 1010, '#1E2228', 64); ctx.save(); ctx.beginPath(); ctx.roundRect(296, 298, 488, 954, 42); ctx.clip(); ctx.fillStyle = '#E3E7EB'; ctx.fillRect(296, 298, 488, 954); const o = (t * 760) % 400; for (let k = -1; k < 4; k++) { const y = 310 + k * 400 - o + 400; box(320, y, 440, 372, '#FFFFFF', 22); disc(362, y + 44, 24, '#B9C1C9'); box(400, y + 34, 190, 20, '#CDD4DA', 8); box(340, y + 88, 400, 250, '#AEB8C2', 12); poly([[500, y + 160], [500, y + 266], [596, y + 213]], '#FFFFFF'); } ctx.restore();
  path([[420, 1330], [330, 1150]], '#B79A86', 84);
}
const meadow = (t) => { ctx.fillStyle = lin(0, 0, 0, 1000, [0, '#1FA2FF'], [1, '#C9F2FF']); ctx.fillRect(0, 0, W, H); glow(170, 250, 420, '255,230,120', 0.9); disc(170, 250, 96, '#FFF3A0'); oval(240, 1330, 800, 380, '#6CCB4E'); oval(950, 1390, 800, 380, '#53B848'); ctx.fillStyle = '#53B848'; ctx.fillRect(0, 1390, W, H); for (let k = 0; k < 40; k++) disc(rnd(k) * W, 1130 + rnd(k + 50) * 260, 8, ['#FFFFFF', '#FFE44D', '#FF7BB0'][k % 3]); };
function kite(t) { meadow(t); const x = 720 + 70 * Math.sin(t * 2), y = 400 + 50 * Math.cos(t * 2.6); curve([[450, 930], [560, 800], [600, 560], [x, y + 130]], '#FFFFFF', 6); at(x, y, 1, 0.3 + 0.12 * Math.sin(t * 3), () => { poly([[0, -150], [104, 0], [0, 0]], '#FF3B6B'); poly([[0, -150], [-104, 0], [0, 0]], '#FFC02E'); poly([[0, 150], [104, 0], [0, 0]], '#7A4CFF'); poly([[0, 150], [-104, 0], [0, 0]], '#25C7E8'); for (let k = 0; k < 4; k++) at(18 * Math.sin(t * 6 + k), 190 + k * 52, 1, Math.sin(t * 6 + k), () => { poly([[-26, -13], [-26, 13], [0, 0]], '#FF3B6B'); poly([[26, -13], [26, 13], [0, 0]], '#FF3B6B'); }); }); kid(370, 1130, 1.35, { shirt: '#FF5A5F', armL: [-64, 40], armR: [62, -90], step: t * 12 }); }
function bike(t) { meadow(t); const x = 540, y = 1130, b = 8 * Math.abs(Math.sin(t * 9)); for (const s of [-1, 1]) { at(x + s * 170, y + 40 - b, 1, t * 7, () => { ctx.beginPath(); ctx.arc(0, 0, 112, 0, TAU); stroke('#23283A', 18); for (let k = 0; k < 6; k++) path([[0, 0], [Math.cos(k * TAU / 6) * 104, Math.sin(k * TAU / 6) * 104]], '#C8D0DA', 5); }); } path([[x - 170, y + 40 - b], [x - 60, y - 110 - b], [x + 110, y - 110 - b], [x - 20, y + 40 - b], [x - 170, y + 40 - b]], '#FF3B6B', 20); path([[x + 170, y + 40 - b], [x + 100, y - 190 - b], [x + 60, y - 196 - b]], '#FF3B6B', 20); kid(x - 50, y - 130 - b, 1.35, { shirt: '#25C7E8', armL: [66, 40], armR: [96, 34], step: t * 8 }); }
function sea(t) { ctx.fillStyle = lin(0, 0, 0, 800, [0, '#28B4FF'], [1, '#E2FAFF']); ctx.fillRect(0, 0, W, H); disc(850, 260, 90, '#FFE66A'); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 24) ctx.lineTo(x, 700 + k * 105 + 26 * Math.sin(x * 0.012 + t * (3 + k * 0.5) + k * 1.7)); ctx.lineTo(W, H); ctx.fillStyle = mix('#0F6FD0', '#6BE3EA', k / 4); ctx.fill(); } ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 24) ctx.lineTo(x, 1210 + 22 * Math.sin(x * 0.01 + t * 2)); ctx.lineTo(W, H); ctx.fillStyle = '#FFE3A8'; ctx.fill(); const j = Math.abs(Math.sin(t * 6)); kid(540, 1090 - 120 * j, 1.5, { shirt: '#FFC02E', armL: [-70, -100], armR: [70, -100], step: 1 + j }); for (let k = 0; k < 10; k++) disc(540 + (k - 4.5) * 46, 1230 - 90 * (1 - j) * rnd(k), 13, '#FFFFFF'); }
function blank(t, lab) { ctx.fillStyle = '#1B34D8'; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 26; k++) box(0, (rnd(k) * H + t * 900) % H, W, 4 + 10 * rnd(k + 3), `rgba(140,170,255,${0.06 + 0.12 * rnd(k + 8)})`); if (lab) text(lab, 540, 760, mono(150), '#FFFFFF'); }
function snow(t) { ctx.fillStyle = '#2C3040'; ctx.fillRect(0, 0, W, H); const f = Math.floor(t * 24); for (let k = 0; k < 420; k++) { const v = rnd(k + f * 7.3), g = Math.round(90 + 165 * v); box(rnd(k * 1.7 + f) * W, rnd(k * 2.3 + f * 3) * H, 30 + 90 * rnd(k), 16, `rgb(${g},${g},${g + 6})`); } }
const KEPT = [hills, friend, city, kite, bike, sea];
/** a clip seen through a window; the window shows 1080 x (1080 h / w) of the scene from y0 down */
function tile(x, y, w, h, f, t, y0 = 260, r = 14) { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip(); ctx.translate(x, y); ctx.scale(w / W, w / W); ctx.translate(0, -y0); f(t); ctx.restore(); }

// ---------- camcorder overlay ----------
function osd(t, mode, stamp, { tear = 0 } = {}) {
  const F = Math.floor(t * 30), cv = ctx.canvas;
  if (tear > 0) for (let k = 0; k < 7; k++) { const y = Math.floor(rnd(F + k * 9) * 1700), h = 30 + Math.floor(90 * rnd(F + k)), d = (rnd(F * 3 + k) - 0.5) * 340 * tear; ctx.drawImage(cv, 0, y, W, h, d, y, W, h); box(0, y + h - 5, W, 5, `rgba(255,255,255,${0.5 * tear})`); }
  const by = ((t * 260) % 2500) - 300; ctx.drawImage(cv, 0, Math.max(0, by), W, 46, 16, Math.max(0, by), W, 46); box(0, by, W, 46, 'rgba(255,255,255,0.10)');
  for (let k = 0; k < 14; k++) box(rnd(F + k * 3) * W, by + 46 * rnd(k + F), 20 + 90 * rnd(k), 4, 'rgba(255,255,255,0.75)');
  ctx.fillStyle = 'rgba(6,8,30,0.13)'; for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 3);
  ctx.fillStyle = rad(540, 900, 1250, [0, 'rgba(0,0,0,0)'], [0.62, 'rgba(0,0,0,0)'], [1, 'rgba(4,4,20,0.55)']); ctx.fillRect(0, 0, W, H);
  for (const [x, y, a, b] of [[60, 150, 1, 1], [1020, 150, -1, 1], [60, 1290, 1, -1], [1020, 1290, -1, -1]]) path([[x, y + 80 * b], [x, y], [x + 80 * a, y]], 'rgba(255,255,255,0.9)', 8);
  const o = { align: 'left', line: 14, edge: 'rgba(5,6,24,0.8)' }, bl = t % 1 < 0.62;
  if (mode === 'REC') { if (bl) disc(118, 226, 22, '#FF2B3E'); text('REC', 156, 228, mono(66), '#FFFFFF', o); }
  else if (mode === 'PLAY') { poly([[98, 200], [98, 254], [144, 227]], '#FFFFFF'); text('PLAY', 164, 228, mono(66), '#FFFFFF', o); }
  else { const s = mode === 'REW' ? -1 : 1, m = 122; for (const d of [0, 1]) poly([[m + s * (d * 40 - 22), 200], [m + s * (d * 40 - 22), 254], [m + s * (d * 40 + 18), 227]], '#FFFFFF'); text(mode, 204, 228, mono(66), '#FFFFFF', o); }
  text('SP', 962, 228, mono(60), '#FFFFFF', { ...o, align: 'right' }); text(stamp, 92, 1240, mono(72), '#FFB62E', o);
}
const stampIn = (t, a, s, x, y, c) => { if (t < a) return; const k = eob(seg(t, a, a + 0.2)); at(x, y, lerp(2.2, 1, k), -0.09, () => { ctx.globalAlpha = clamp(k); ctx.font = 'normal 92px Inter'; const w = ctx.measureText(s).width; box(-w / 2 - 40, -74, w + 80, 148, 'rgba(8,10,24,0.72)', 22); ctx.beginPath(); ctx.roundRect(-w / 2 - 40, -74, w + 80, 148, 22); stroke(c, 12); text(s, 0, 6, '92px Inter', c); ctx.globalAlpha = 1; }); };

function cassette(t, spin) {
  box(130, 330, 820, 520, '#20243A', 40); box(130, 330, 820, 520, lin(0, 330, 0, 850, [0, 'rgba(255,255,255,0.14)'], [0.5, 'rgba(255,255,255,0)']), 40); for (const [x, y] of [[166, 366], [914, 366], [166, 814], [914, 814]]) disc(x, y, 13, '#0C0E1C');
  box(190, 372, 700, 176, '#FFF6E0', 16); box(190, 372, 700, 34, '#FF3B6B', 12); box(190, 398, 700, 16, '#FFC02E'); text('THE YEAR 2026', 540, 482, '78px Inter', '#20243A');
  box(250, 584, 580, 210, '#0C0E1C', 26); for (const [x, r] of [[372, lerp(94, 60, spin)], [708, lerp(60, 94, spin)]]) { disc(x, 689, r, '#4A2E22'); disc(x, 689, 46, '#F2F0E6'); for (let k = 0; k < 6; k++) { const a = t * 5 + k * TAU / 6; path([[x + Math.cos(a) * 24, 689 + Math.sin(a) * 24], [x + Math.cos(a) * 38, 689 + Math.sin(a) * 38]], '#20243A', 11); } } box(470, 640, 140, 98, 'rgba(255,255,255,0.10)', 10);
}
/** the year as 52 weeks of tape: a filled week shows a clip, the rest is blank blue. n(i) = 0..1 how filled */
const SPARSE = { 7: 0, 18: 1, 30: 2, 41: 4, 49: 5 };
function weeks(t, n, cur = -1) {
  ctx.fillStyle = '#0B1030'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 52; i++) { const c = i % 6, r = Math.floor(i / 6), x = 84 + c * 154, y = 290 + r * 103, k = n(i); box(x, y, 142, 92, '#1B34D8', 10); box(x, y + 40 + 20 * Math.sin(i + t * 4), 142, 6, 'rgba(150,175,255,0.35)'); if (k > 0) { const s = eob(clamp(k)); at(x + 71, y + 46, s, 0, () => { tile(-71, -46, 142, 92, KEPT[(SPARSE[i] ?? i * 5 + (i >> 2)) % 6], t * 0.6 + i, 620, 10); ctx.beginPath(); ctx.roundRect(-71, -46, 142, 92, 10); stroke('#FFE44D', 6); }); } if (Math.floor(cur) === i) { ctx.beginPath(); ctx.roundRect(x - 5, y - 5, 152, 102, 14); stroke('#FFFFFF', 12); } }
}
function clock(t, a) {
  ctx.fillStyle = lin(0, 0, 0, H, [0, '#FF9F45'], [1, '#FF5E78']); ctx.fillRect(0, 0, W, H); disc(540, 740, 396, '#2B1748'); disc(540, 740, 356, '#FFF6E0'); for (let k = 0; k < 12; k++) at(540, 740, 1, k * TAU / 12, () => box(-10, -330, 20, k % 3 ? 40 : 74, '#2B1748', 8));
  const s = (t - a) * 7; at(540, 740, 1, s / 12, () => box(-17, -200, 34, 230, '#2B1748', 16)); at(540, 740, 1, s, () => box(-12, -290, 24, 330, '#FF3B6B', 12)); disc(540, 740, 32, '#2B1748');
  // one arm holds on to the minute hand and is dragged round with it
  const ang = s - Math.PI / 2, hx = 540 + Math.cos(ang) * 235, hy = 740 + Math.sin(ang) * 235; path([[1180, 1420], [930, 1130], [hx + 30, hy + 40]], '#25C7E8', 118); path([[lerp(930, hx, 0.62), lerp(1130, hy, 0.62)], [hx + 20, hy + 26]], '#C98A5E', 70); disc(hx, hy, 58, '#C98A5E'); for (let k = -1; k < 3; k++) path([[hx - 34 + k * 22, hy - 30], [hx - 30 + k * 22, hy + 14]], '#A9683F', 9);
}

// ---------- the film ----------
export function build() {
  const w = (l, i) => lineWords(l)[i].s, cues = [], c = (type, t, o) => cues.push([type, t, o]);
  const grid0 = Wd('your', 0) - 0.05, barely = Wd('barely', 0), a2 = [w(2, 0), w(2, 3), w(2, 6)].map((x) => x - 0.06), those = Wd('those', 2) - 0.06, a3 = [w(3, 0), w(3, 4), w(3, 7)].map((x) => x - 0.06), blur = Wd('blur', 3) - 0.06, rew = Wd('rewind', 4), emp = Wd('empty', 4), alm = Wd('almost', 5) - 0.06, first = Wd('first', 5), but = Wd('but', 6) - 0.06, fill = Wd('fills', 6), last = L(7) - 0.06, end = T.dur;
  const loss = [1, 4, 0, 9, 6, 11, 3, 8, 5];   // the months that turn to static, in this order
  const cuts = [
    { id: 'year', at: 0, draw: (t) => { const y = seg(t, 0.0, grid0) * 0.985; house(y, t); osd(t, 'FF', date(y), { tear: seg(t, grid0 - 0.15, grid0) }); } },
    { id: 'months', at: grid0, draw: (t) => { ctx.fillStyle = '#0B1030'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { const x = 80 + (i % 3) * 312, y = 290 + Math.floor(i / 3) * 236, n = loss.indexOf(i), gone = n >= 0 && t > barely + n * 0.085; tile(x, y, 296, 220, gone ? snow : i === 2 ? hills : i === 7 ? kite : i === 10 ? city : (q) => house((i + 0.5) / 12, q * 0.2), t, gone ? 0 : 480); if (gone && t < barely + n * 0.085 + 0.09) box(x, y, 296, 220, '#FFFFFF', 14); text(MON[i], x + 16, y + 190, mono(44), gone ? '#AAB2D0' : '#FFE44D', { align: 'left', line: 10, edge: '#0B1030' }); } osd(t, 'PLAY', 'DEC 31 2026'); } },
    { id: 'tape', at: L(1) - 0.06, draw: (t) => { const k = seg(t, L(1), Le(1)); ctx.fillStyle = lin(0, 0, 0, H, [0, '#25C7E8'], [1, '#2B5BD8']); ctx.fillRect(0, 0, W, H); cassette(t, k);
      const o = -k * 700, wd = 236; box(0, 900, W, 236, '#2A1A14'); for (let i = 0; i < 9; i++) { const x = 60 + i * (wd + 20) + o, m = { 1: 0, 3: 1, 6: 2 }[i]; tile(x, 922, wd, 192, m === undefined ? blank : KEPT[m], t, m === undefined ? 0 : 560, 8); if (m !== undefined) { const p = eob(seg(t, Wd('new', 1), Wd('new', 1) + 0.25)); ctx.beginPath(); ctx.roundRect(x, 922, wd, 192, 8); stroke('#FFE44D', 14 * p); } }
      for (let i = 0; i < 28; i++) box(20 + i * 60 + (o % 60), 1142, 7, i % 4 ? 24 : 48, '#FFFFFF'); osd(t, 'PLAY', date(k)); } },
    ...[[hills, 'APR 11 2026'], [friend, 'JUN 20 2026'], [city, 'OCT 03 2026']].map(([f, d], i) => ({ id: f.name, at: a2[i], draw: (t) => { at(540, 800, 1.04 + 0.05 * (t - a2[i]), 0, () => { ctx.translate(-540, -800); f(t); }); osd(t, 'REC', d, { tear: 1 - seg(t, a2[i], a2[i] + 0.13) }); } })),
    { id: 'saved', at: those, draw: (t) => { ctx.fillStyle = lin(0, 0, 0, H, [0, '#FF5E9A'], [1, '#7A2C9A']); ctx.fillRect(0, 0, W, H); [hills, friend, city].forEach((f, i) => { const k = eob(seg(t, those + i * 0.05, those + 0.25 + i * 0.05)); at(540 + (i - 1) * 90, 470 + i * 270, k, (i - 1) * 0.07, () => { box(-330, -160, 660, 320, '#FFFFFF', 14); tile(-308, -140, 616, 280, f, t, 560, 6); }); }); osd(t, 'PLAY', 'OCT 03 2026'); stampIn(t, Wd('saved', 2) - 0.02, 'SAVED', 760, 1070, '#7CFF6B'); } },
    ...[road, desk, phone].map((f, i) => ({ id: f.name, at: a3[i], draw: (t) => { f(t); osd(t, 'REC', ['MON', 'TUE', 'WED'][i] + ' 8:30 AM', { tear: 1 - seg(t, a3[i], a3[i] + 0.1) }); } })),
    { id: 'blur', at: blur, draw: (t) => { const k = eio(seg(t, blur + 0.12, Wd('one', 3) + 0.1)); ctx.fillStyle = '#4A505A'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 24; i++) { const c = i % 4, r = Math.floor(i / 4), x = lerp(70 + c * 240, 250, k), y = lerp(280 + r * 160, 440, k), s = lerp(220, 580, k); ctx.globalAlpha = k > 0.2 ? lerp(1, i < 3 ? 0.55 : 0.12, seg(k, 0.2, 1)) : 1; tile(x + (k > 0.6 ? 9 * Math.sin(i * 2 + t * 9) : 0), y, s, s * 0.72 + 190 * k, [road, desk, phone][i % 3], t * 0.5, 560); } ctx.globalAlpha = 1; osd(t, 'PLAY', 'SAME DAY', { tear: 0.5 * Math.sin(k * Math.PI) }); } },
    { id: 'rewind', at: L(4) - 0.06, draw: (t) => { const p = eio(seg(t, L(4) + 0.1, emp)); weeks(t, (i) => (SPARSE[i] !== undefined ? 1 : 0), lerp(51.9, 0, p)); osd(t, 'REW', date(1 - p), { tear: 0.5 * (1 - seg(t, rew + 0.3, emp)) }); stampIn(t, emp - 0.02, 'EMPTY', 540, 760, '#FFFFFF'); } },
    { id: 'summer', at: L(5) - 0.06, draw: (t) => { at(540, 900, 1.03 + 0.03 * (t - L(5)), 0, () => { ctx.translate(-540, -900); kite(t); }); osd(t, 'PLAY', 'JUL 14 2009', { tear: 1 - seg(t, L(5), L(5) + 0.15) }); } },
    { id: 'bike', at: alm, draw: (t) => { bike(t); osd(t, 'PLAY', 'JUL 21 2009', { tear: 1 - seg(t, alm, alm + 0.12) }); } },
    { id: 'sea', at: (alm + first) / 2, draw: (t) => { sea(t); osd(t, 'PLAY', 'AUG 02 2009', { tear: 1 - seg(t, (alm + first) / 2, (alm + first) / 2 + 0.1) }); stampIn(t, first - 0.02, 'FIRST TIME', 540, 560, '#FFE44D'); } },
    { id: 'clock', at: L(6) - 0.06, draw: (t) => { clock(t, L(6)); osd(t, 'REC', 'DEC 31 2026'); } },
    { id: 'fill', at: but, draw: (t) => { const p = seg(t, but + 0.1, Le(6) - 0.1) * 53; weeks(t, (i) => clamp((p - i) * 0.6), p < 52 ? p : -1); osd(t, 'REC', p < 52 ? `WEEK ${String(Math.max(1, Math.ceil(p))).padStart(2, '0')} 2027` : 'DEC 31 2027'); } },
    { id: 'yours', at: last, draw: (t) => { house(lerp(0.995, 1, seg(t, last, end)), t); const k = eob(seg(t, last + 0.05, last + 0.35)) * (1 - seg(t, end - 0.35, end - 0.1)); ctx.save(); ctx.translate(540, 720); ctx.scale(k, k); box(-330, -300, 660, 560, 'rgba(8,10,40,0.78)', 26); ctx.setLineDash([44, 26]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.roundRect(-330, -300, 660, 560, 26); stroke('#FFE44D', 12); ctx.setLineDash([]); text('?', 0, -10, `${380 + 20 * Math.sin(t * 7)}px Inter`, '#FFE44D'); ctx.restore(); osd(t, t > end - 0.35 ? 'FF' : 'REC', 'DEC 31 2026'); } },
  ];
  c('scratch', 0.02, { gain: 0.7 }); c('riser', Math.max(0.1, grid0 - 0.9), { dur: 0.9, gain: 0.8 }); c('hit', grid0); loss.forEach((_, i) => c('pop', barely + i * 0.085, { gain: 0.5 })); c('boom', barely, { gain: 0.6 });
  c('swoosh', L(1) - 0.06); c('ding', Wd('new', 1), { gain: 0.7 }); a2.forEach((x) => c('swoosh', x)); c('hit', Wd('saved', 2)); c('ding', Wd('saved', 2) + 0.05);
  a3.forEach((x) => c('hit', x, { gain: 0.45 })); c('whoosh', blur, { dur: 0.8 }); c('scratch', L(4) + 0.05); c('riser', rew, { dur: Math.max(0.5, emp - rew), gain: 0.7 }); c('boom', emp);
  c('swoosh', L(5) - 0.06); c('sparkle', L(5) + 0.1, { dur: 1.2 }); c('swoosh', alm); c('swoosh', (alm + first) / 2); c('ding', first); c('tickclock', L(6), { dur: Math.max(0.5, but - L(6)) });
  c('hit', but, { gain: 0.6 }); for (let i = 0; i < 10; i++) c('pop', lerp(but + 0.2, Le(6) - 0.15, i / 9), { gain: 0.45 }); c('sparkle', fill, { dur: 1 }); c('ding', Le(6) - 0.1); c('swoosh', last); c('pop', last + 0.1);
  film = { cuts, cues }; return film;
}
let film;
export function drawFilm(t) { const c = film.cuts; let i = c.length - 1; while (i && t < c[i].at) i--; c[i].draw(t); }
