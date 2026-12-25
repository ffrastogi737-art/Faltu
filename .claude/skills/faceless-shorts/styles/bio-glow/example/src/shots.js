// Sunburn, told on one person and inside their skin: night -> back to the sun -> skin cells -> DNA -> chemicals -> vessels -> burn.
// Everything is a pure function of film time t. Skin world: surface y = 0, cells to 540, below that the dermis with one vessel at y = 900.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { T } from './core/timing.js';

const mix = (a, b, k) => { const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map((i) => Math.round(lerp(p(a, i), p(b, i), clamp(k))).toString(16).padStart(2, '0')).join(''); };
const lin = (x0, y0, x1, y1, ...st) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rad = (x, y, r, ...st) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const disc = (x, y, r, f) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = f; ctx.fill(); };
const oval = (x, y, a, b, f, r = 0) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, r, 0, TAU); ctx.fillStyle = f; ctx.fill(); };
const glow = (x, y, r, rgb, a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rad(x, y, r, [0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };
const stroke = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); };

const moon = (x, y, r) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5); ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true); ctx.bezierCurveTo(-r * 0.62, r * 0.62, -r * 0.62, -r * 0.62, 0, -r); ctx.fillStyle = '#F4F0FF'; ctx.fill(); ctx.restore(); };

// ---------- sky and beach. d: 0 = night, 1 = noon ----------
function sky(d, t, horizon = 1010) {
  const dusk = Math.sin(clamp(d) * Math.PI);
  ctx.fillStyle = lin(0, 0, 0, horizon, [0, mix(mix('#0C0B33', '#2A7FD0', d), '#5A2A7A', dusk * 0.5)], [0.65, mix(mix('#2A1E63', '#8CCBEF', d), '#F0705A', dusk * 0.75)], [1, mix(mix('#4B2C78', '#FFE9B8', d), '#FFB04A', dusk * 0.8)]); ctx.fillRect(0, 0, W, H);
  if (d < 0.6) for (let i = 0; i < 70; i++) { ctx.globalAlpha = (1 - d / 0.6) * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.7 + i))); disc(rnd(i) * W, rnd(i + 90) * horizon * 0.8, 1.5 + rnd(i + 200) * 3, '#FFF6E0'); } ctx.globalAlpha = 1;
  const my = lerp(270, 1300, eio(clamp(d * 1.5))), sy = lerp(1250, 250, eio(clamp(d * 1.25 - 0.25)));
  glow(200, my, 330, '150,160,255', 0.35); moon(200, my, 84);
  glow(850, sy, 620, '255,190,80', 0.75 * clamp(d * 2)); disc(850, sy, 128, '#FFF3B0'); disc(850, sy, 112, '#FFD94A');
  ctx.save(); ctx.translate(850, sy); ctx.rotate(t * 0.25); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(-15, -152); ctx.lineTo(15, -152); ctx.lineTo(0, -205 - 12 * Math.sin(t * 5 + i)); ctx.fillStyle = '#FFD94A'; ctx.fill(); } ctx.restore();
  ctx.fillStyle = lin(0, horizon, 0, horizon + 260, [0, mix(mix('#1C1B5A', '#2F9FC6', d), '#C2566A', dusk * 0.5)], [1, mix('#10103C', '#6CCBD6', d)]); ctx.fillRect(0, horizon, W, H - horizon);
  for (let i = 0; i < 16; i++) { ctx.globalAlpha = 0.5; const y = horizon + 14 + i * 17, x = (d > 0.4 ? 850 : 200) + Math.sin(t * 1.5 + i * 2.1) * 26, w = 40 + 90 * rnd(i); ctx.fillStyle = d > 0.4 ? '#FFF0B0' : '#C9CCFF'; ctx.fillRect(x - w / 2, y, w, 6); } ctx.globalAlpha = 1;
  ctx.fillStyle = mix('#2C2050', '#F3D9A0', d); ctx.beginPath(); ctx.moveTo(0, horizon + 250); ctx.quadraticCurveTo(540, horizon + 190, W, horizon + 260); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
}
function rays(t, a, x1 = [250, 380, 560, 700, 860], y1 = [960, 900, 830, 900, 960]) {   // UV: short violet-white darts from the sun
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  x1.forEach((x, i) => { for (let j = 0; j < 3; j++) { const k = (t * 1.6 + i * 0.23 + j / 3) % 1, sx = 850, sy = 250, p = (q) => [lerp(sx, x, q), lerp(sy, y1[i], q)], [ax, ay] = p(lerp(0.2, 0.9, k)), [bx, by] = p(lerp(0.2, 0.9, k) + 0.1); ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); stroke('#B98BFF', 20); stroke('#FFFFFF', 7); } });
  ctx.restore();
}

// ---------- the person ----------
function torso(up) {
  ctx.beginPath(); ctx.moveTo(452, 640); ctx.bezierCurveTo(456, 780, 440, 830 - up, 330, 868 - up); ctx.bezierCurveTo(190, 905 - up, 100, 950 - up, 74, 1090); ctx.lineTo(20, 1500); ctx.lineTo(0, H); ctx.lineTo(W, H); ctx.lineTo(1060, 1500); ctx.lineTo(1006, 1090);
  ctx.bezierCurveTo(980, 950 - up, 890, 905 - up, 750, 868 - up); ctx.bezierCurveTo(640, 830 - up, 624, 780, 628, 640); ctx.closePath();
}
const strap = (x0, x1, w0, w1, up) => { ctx.beginPath(); ctx.moveTo(x0 - w0, 872 - up); ctx.quadraticCurveTo(x0, 846 - up, x0 + w0, 852 - up); ctx.lineTo(x1 + w1, 1200); ctx.lineTo(x1 - w1, 1200); ctx.closePath(); };
/** b = burn 0..1, d = daylight, up = shoulders pulled up, front = face side */
function person(t, { b = 0, d = 1, up = 0, front = false, glasses = 0, ouch = 0, wave = 1 }) {
  const lit = mix('#8E6A8C', '#F6BE96', d), base = mix(lit, d > 0.5 ? '#E8604C' : '#E04A48', b * 0.92), dark = mix(base, '#5A1F48', 0.35), beat = 0.5 + 0.5 * Math.sin(t * 7);
  // pale marks where cloth or glasses covered the skin
  const pale = mix(lit, '#FFD9BE', d > 0.5 ? 0 : 0.88);
  ctx.save(); torso(up); ctx.fillStyle = lin(0, 800, 0, 1500, [0, mix(base, '#FFE0B0', 0.25 * d)], [0.35, base], [1, dark]); ctx.fill(); ctx.clip();
  if (b > 0) { for (const s of [-1, 1]) glow(540 + s * 330, 1000 - up, 330, '255,70,40', b * (0.28 + 0.2 * beat) * wave); glow(540, 800, 200, '255,70,40', b * 0.25 * wave); }
  if (!front) { ctx.beginPath(); ctx.moveTo(540, 900); ctx.quadraticCurveTo(532, 1050, 540, 1200); stroke('rgba(90,20,50,0.25)', 9); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + s * 215, 1020); ctx.quadraticCurveTo(540 + s * 130, 1110, 540 + s * 190, 1230); stroke('rgba(90,20,50,0.22)', 10); } }
  else for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + s * 34, 935); ctx.quadraticCurveTo(540 + s * 170, 900, 540 + s * 300, 930); stroke('rgba(90,20,50,0.22)', 10); }
  if (b > 0) for (const s of [-1, 1]) { ctx.globalAlpha = b; strap(540 + s * 262, 540 + s * 300, 44, 46, up); ctx.fillStyle = pale; ctx.fill(); ctx.globalAlpha = 1; }   // tan line beside the strap
  const cloth = lin(0, 850, 0, 1600, [0, mix('#1E5E86', '#28B7B0', d)], [1, mix('#12305C', '#138A92', d)]);
  for (const s of [-1, 1]) { strap(540 + s * 196, 540 + s * 230, 42, 60, up); ctx.fillStyle = cloth; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(150, 1330); ctx.quadraticCurveTo(300, 1210, 262, 1130); ctx.quadraticCurveTo(540, front ? 1290 : 1230, 818, 1130); ctx.quadraticCurveTo(780, 1210, 930, 1330); ctx.lineTo(950, H); ctx.lineTo(130, H); ctx.closePath(); ctx.fillStyle = cloth; ctx.fill();
  ctx.restore();
  // head
  const hy = 500 - up * 0.2, hair = lin(0, 280, 0, 700, [0, mix('#2A1838', '#6B3A22', d)], [1, mix('#1A0F2C', '#44210F', d)]);
  for (const s of [-1, 1]) { oval(540 + s * 158, hy + 40, 30, 48, dark, s * 0.15); oval(540 + s * 156, hy + 40, 18, 32, base, s * 0.15); }
  if (!front) {
    oval(540, hy, 160, 196, hair); ctx.beginPath(); ctx.moveTo(420, hy + 110); ctx.quadraticCurveTo(540, hy + 250, 660, hy + 110); ctx.closePath(); ctx.fillStyle = hair; ctx.fill(); oval(540, hy - 200, 78, 66, hair);
    ctx.lineCap = 'round'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 14, hy - 160); ctx.quadraticCurveTo(540 + i * 52, hy, 540 + i * 34, hy + 150); stroke('rgba(255,190,130,0.13)', 7); }
  } else {
    oval(540, hy - 206, 78, 66, hair); oval(540, hy - 20, 172, 202, hair);
    const face = () => { ctx.beginPath(); ctx.moveTo(388, hy - 20); ctx.bezierCurveTo(388, hy + 130, 450, hy + 212, 540, hy + 212); ctx.bezierCurveTo(630, hy + 212, 692, hy + 130, 692, hy - 20); ctx.bezierCurveTo(690, hy - 110, 610, hy - 96, 540, hy - 128); ctx.bezierCurveTo(480, hy - 96, 392, hy - 110, 388, hy - 20); ctx.closePath(); };
    face(); ctx.fillStyle = lin(0, hy - 120, 0, hy + 212, [0, mix(base, '#FFE0B0', 0.2 * d)], [1, base]); ctx.fill();
    ctx.save(); face(); ctx.clip(); if (b > 0) { glow(450, hy + 80, 130, '255,60,40', b * (0.3 + 0.2 * beat)); glow(630, hy + 80, 130, '255,60,40', b * (0.3 + 0.2 * beat)); } ctx.restore();
    const lens = (x, g) => { ctx.beginPath(); ctx.roundRect(x - 68 - g, hy - 42 - g, 136 + 2 * g, 88 + 2 * g, 38); };
    if (b > 0) { ctx.globalAlpha = b; ctx.fillStyle = pale; for (const x of [466, 614]) { lens(x, 0); ctx.fill(); } ctx.fillRect(520, hy - 18, 40, 16); ctx.globalAlpha = 1; }
    if (glasses < 1) for (const s of [-1, 1]) { const x = 540 + s * 74, sq = ouch; ctx.beginPath(); if (sq > 0.5) { ctx.moveTo(x - s * 30, hy - 16); ctx.lineTo(x + s * -4 + s * 30, hy + 6); ctx.lineTo(x - s * 30, hy + 26); stroke('#3A1230', 13); } else { oval(x, hy + 4, 24, 30, '#FFF8F0'); disc(x, hy + 8, 15, '#3A1230'); }
      ctx.beginPath(); ctx.moveTo(x - 40, hy - 62 + s * 14 * sq); ctx.lineTo(x + 40, hy - 62 - s * 14 * sq); stroke('#3B1A24', 15); }
    if (glasses > 0) { ctx.save(); ctx.translate(0, -260 * (1 - glasses)); ctx.globalAlpha = glasses; for (const x of [466, 614]) { lens(x, 4); ctx.fillStyle = lin(0, hy - 46, 0, hy + 50, [0, '#2B1744'], [1, '#7A2F72']); ctx.fill(); ctx.save(); ctx.clip(); disc(x + 26, hy - 14, 17, '#FFE27A'); ctx.beginPath(); ctx.moveTo(x - 60, hy + 40); ctx.lineTo(x - 10, hy - 50); stroke('rgba(255,255,255,0.35)', 14); ctx.restore(); lens(x, 4); stroke('#FFC83D', 9); } ctx.beginPath(); ctx.moveTo(532, hy - 12); ctx.lineTo(548, hy - 12); stroke('#FFC83D', 12); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(540, hy + 50); ctx.quadraticCurveTo(556, hy + 86, 534, hy + 92); stroke('rgba(90,20,50,0.4)', 9);
    ctx.beginPath(); if (ouch > 0.5) { ctx.roundRect(486, hy + 126, 108, 46, 14); ctx.fillStyle = '#FFF8F0'; ctx.fill(); stroke('#5A1830', 10); ctx.beginPath(); for (const x of [513, 540, 567]) { ctx.moveTo(x, hy + 128); ctx.lineTo(x, hy + 170); } ctx.moveTo(490, hy + 149); ctx.lineTo(590, hy + 149); stroke('#5A1830', 5); } else { ctx.moveTo(470, hy + 122); ctx.quadraticCurveTo(540, hy + 190, 610, hy + 122); stroke('#7A1F38', 13); }
  }
}
function bolts(t, a, pts) { if (a <= 0) return; pts.forEach(([x, y, r], i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(a, a); const j = 6 * Math.sin(t * 40 + i); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26 + j, -46); ctx.lineTo(-4, -58); ctx.lineTo(30 + j, -122); ctx.lineTo(-30, -44); ctx.lineTo(0, -34); ctx.closePath(); stroke('#5A0F2A', 16); ctx.fillStyle = '#FFE24A'; ctx.fill(); ctx.restore(); }); }
function shimmer(t, a) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = 130 + i * 103 + (i === 4 ? 9999 : 0), k = (t * 0.55 + rnd(i) + 9) % 1, y = 900 - k * 330 + Math.abs(i - 4) * 14; ctx.globalAlpha = a * Math.sin(k * Math.PI) * 0.8; ctx.beginPath(); for (let j = 0; j <= 10; j++) ctx.lineTo(x + Math.sin(j * 0.9 + t * 6 + i) * 16, y - j * 13); stroke('#FF6A3C', 15); stroke('#FFC27A', 5); } ctx.restore(); }

// ---------- inside the skin ----------
const surf = (x) => 16 * Math.sin(x * 0.009) + 9 * Math.sin(x * 0.023 + 1);
const floor = (x) => 540 + 46 * Math.sin(x * 0.0115 + 0.6);
const CELLS = (() => {   // one Voronoi pass, corners rounded: packed cells instead of a grid
  const s = []; for (let r = -1; r < 5; r++) for (let c = -2; c < 10; c++) { const i = (r + 1) * 12 + c + 2; s.push([c * 158 + (r & 1 ? 79 : 0) - 60 + (rnd(i) - 0.5) * 62, 78 + r * 132 + (rnd(i + 99) - 0.5) * 48]); }
  return s.map(([x, y], i) => { let P = [[x - 200, y - 200], [x + 200, y - 200], [x + 200, y + 200], [x - 200, y + 200]];
    s.forEach(([u, v], j) => { if (i === j || Math.hypot(u - x, v - y) > 420) return; const mx = (x + u) / 2, my = (y + v) / 2, nx = u - x, ny = v - y, f = (p) => (p[0] - mx) * nx + (p[1] - my) * ny, Q = []; P.forEach((a, k) => { const b = P[(k + 1) % P.length], fa = f(a), fb = f(b); if (fa <= 0) Q.push(a); if (fa * fb < 0) { const q = fa / (fa - fb); Q.push([lerp(a[0], b[0], q), lerp(a[1], b[1], q)]); } }); P = Q; });
    return { x, y, i, P: P.map(([a, b]) => { const d = Math.hypot(a - x, b - y) || 1, k = 1 - 9 / d; return [x + (a - x) * k, y + (b - y) * k]; }) }; }).filter((c) => c.y > 40 && c.y < 520 && c.P.length > 2);
})();
const near = (x, y) => CELLS.reduce((a, c) => (Math.hypot(c.x - x, c.y - y) < Math.hypot(a.x - x, a.y - y) ? c : a));
const HIT = [near(540, 200), near(250, 210), near(800, 220), near(410, 90), near(690, 80), near(980, 130), near(90, 110)], KEY = HIT[0];
const VY = (x) => 900 + 34 * Math.sin(x * 0.006 + 0.4);

function cell(c, t, hurt) {
  const P = c.P.map(([a, b], k) => { const w = 3 * Math.sin(t * 2 + k + c.i); return [a + w, b + w * 0.6]; }), n = P.length, m = (k) => [(P[k][0] + P[(k + 1) % n][0]) / 2, (P[k][1] + P[(k + 1) % n][1]) / 2];
  ctx.beginPath(); ctx.moveTo(...m(n - 1)); for (let k = 0; k < n; k++) ctx.quadraticCurveTo(...P[k], ...m(k)); ctx.closePath();
  const p = hurt * (0.6 + 0.4 * Math.sin(t * 9 + c.i)); ctx.fillStyle = rad(c.x - 18, c.y - 22, 118, [0, mix('#FFD9BD', '#FFE08A', hurt)], [0.55, mix('#F7A58C', '#FF8A3A', hurt)], [1, mix('#D9657A', '#C93A3A', hurt)]); ctx.fill(); stroke(mix('#FFD6C6', '#FFE27A', p), 4);
  disc(c.x, c.y, 31, mix('#8C2F63', '#5A1430', hurt)); ctx.beginPath(); for (let k = 0; k <= 12; k++) ctx.lineTo(c.x - 19 + k * 3.2, c.y + Math.sin(k * 1.1) * 11); stroke(mix('#FF9AC8', '#FFD23A', hurt), 5);
  if (hurt > 0) { ctx.beginPath(); ctx.moveTo(c.x + 4, c.y - 34); ctx.lineTo(c.x - 7, c.y - 8); ctx.lineTo(c.x + 8, c.y + 6); ctx.lineTo(c.x - 4, c.y + 34); ctx.globalAlpha = hurt; stroke('#FFF3C0', 7); ctx.globalAlpha = 1; glow(c.x, c.y, 130, '255,150,40', 0.45 * p); }
}
/** cam = [x, y, zoom, screen y of the camera point]; day = light of the sky strip; hurt(c) 0..1; chem 0..1; wide 0..1; guard 0..1 */
function skin(t, cam, { day = 1, hurt = () => 0, chem = 0, chemT = 0, wide = 0, guard = 0, uv = 0, red = 0 }) {
  const [cx, cy, z, sy] = cam; ctx.save(); ctx.translate(540, sy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  const dusk = Math.sin(clamp(day) * Math.PI);
  ctx.fillStyle = lin(0, -900, 0, 40, [0, mix(mix('#0C0B33', '#2A7FD0', day), '#5A2A7A', dusk * 0.5)], [1, mix(mix('#4B2C78', '#FFE9B8', day), '#FF9A4A', dusk * 0.8)]); ctx.fillRect(-900, -1500, 2900, 1700);
  const sx = lerp(1000, 760, day), syy = lerp(120, -330, day); glow(sx, syy, 420, '255,180,70', 0.8 * clamp(day * 2)); disc(sx, syy, 96, '#FFD94A');
  if (day < 0.5) for (let i = 0; i < 40; i++) { ctx.globalAlpha = 1 - day * 2; disc(rnd(i) * W, -640 + rnd(i + 50) * 560, 2 + 2 * rnd(i + 7), '#FFF6E0'); } ctx.globalAlpha = 1;
  // skin block
  const top = () => { ctx.beginPath(); ctx.moveTo(-900, surf(-900)); for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, surf(x)); ctx.lineTo(2000, 1900); ctx.lineTo(-900, 1900); ctx.closePath(); };
  ctx.save(); top(); ctx.fillStyle = lin(0, 0, 0, 1500, [0, '#B5466A'], [0.36, '#8E2F5C'], [0.42, mix('#6A1E4E', '#A02040', red)], [1, '#2E0B30']); ctx.fill(); ctx.clip();
  // dermis: fibres, then the vessel
  for (let i = 0; i < 26; i++) { const y = 610 + i * 34, o = rnd(i) * 9; ctx.beginPath(); for (let x = -200; x <= 1300; x += 60) ctx.lineTo(x, y + 20 * Math.sin(x * 0.007 + o)); stroke('rgba(255,140,170,0.13)', 8); }
  const hw = lerp(62, 138, wide), tube = (g) => { ctx.beginPath(); for (let x = -300; x <= 1400; x += 40) ctx.lineTo(x, VY(x) - hw - g); for (let x = 1400; x >= -300; x -= 40) ctx.lineTo(x, VY(x) + hw + g); ctx.closePath(); };
  glow(540, 900, 640, '255,50,50', 0.35 * wide); tube(24); ctx.fillStyle = '#F0687A'; ctx.fill(); tube(8); ctx.fillStyle = '#C42A48'; ctx.fill(); tube(0); ctx.fillStyle = lin(0, 900 - hw, 0, 900 + hw, [0, '#7E0E2C'], [0.5, '#B51C3C'], [1, '#6A0A26']); ctx.fill();
  const N = Math.round(lerp(16, 46, wide)); for (let i = 0; i < N; i++) { const x = ((rnd(i) * 1500 + t * (190 + 60 * rnd(i + 5))) % 1500) - 200, y = VY(x) + (rnd(i + 31) * 2 - 1) * (hw - 30); ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + rnd(i)) + i); oval(0, 0, 33, 23, '#FF5A5A'); oval(0, 0, 16, 9, '#C22440'); ctx.restore(); }
  // cells
  CELLS.forEach((c) => cell(c, t, hurt(c)));
  // alarm chemicals: leave the hurt cells, fill the space down to the vessel
  if (chem > 0) { ctx.save(); const M = 150; for (let i = 0; i < M; i++) { const born = rnd(i + 400) * 0.85; if (chem < born) continue; const c = HIT[i % HIT.length], age = t - chemT - born * 2.5, k = eo(clamp(age / 2.4)), x = lerp(c.x, c.x + (rnd(i) - 0.5) * 420, k) + 8 * Math.sin(t * 3 + i), y = lerp(c.y, 330 + rnd(i + 70) * 440, k) + 8 * Math.cos(t * 2.6 + i), r = 9 + 6 * rnd(i + 3); disc(x, y, r + 5, 'rgba(255,214,60,0.35)'); disc(x, y, r, '#FFE24A'); disc(x - r * 0.3, y - r * 0.3, r * 0.35, '#FFFDE8'); } ctx.restore(); }
  // immune cells: roll in with the blood, stop at the wall, climb out to the hurt cells
  if (guard > 0) for (let i = 0; i < 6; i++) { const q = clamp(guard * 1.7 - i * 0.13), gx = 210 + i * 132, a = eio(clamp(q / 0.45)), b = eio(clamp((q - 0.45) / 0.55)), x = lerp(gx - 520, gx, a), y = lerp(VY(x) + 20, 560 + 60 * (i % 2), b); ctx.beginPath(); for (let k = 0; k <= 26; k++) { const an = (k / 26) * TAU, r = 62 + 9 * Math.sin(an * 5 + t * 7 + i); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r * (1 + 0.25 * Math.sin(b * Math.PI))); } ctx.closePath(); ctx.fillStyle = rad(x - 15, y - 18, 85, [0, '#FFFFFF'], [0.6, '#C6F0FF'], [1, '#5FB6E8']); ctx.fill(); stroke('#EAFBFF', 5); disc(x - 14, y - 6, 20, '#4A6FC8'); disc(x + 14, y + 8, 18, '#4A6FC8'); }
  ctx.restore();
  // surface: lit edge and hairs
  ctx.beginPath(); for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, surf(x)); stroke(mix('#FFE3C4', '#FF6A50', red), 24);
  for (const x of [-40, 180, 460, 700, 930, 1130]) { ctx.beginPath(); ctx.moveTo(x, surf(x)); ctx.quadraticCurveTo(x + 14, -80, x + 62 + 9 * Math.sin(t * 1.4 + x), -140); stroke('#6B2A3A', 10); }
  if (uv > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; HIT.forEach((c, i) => { const k = (t * 2.1 + i * 0.31) % 1, X = (q) => lerp(c.x + 190, c.x, q), Y = (q) => lerp(-560, c.y, q); ctx.globalAlpha = uv; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(1)); stroke('rgba(150,90,255,0.35)', 26); ctx.beginPath(); ctx.moveTo(X(k * 0.85), Y(k * 0.85)); ctx.lineTo(X(k * 0.85 + 0.15), Y(k * 0.85 + 0.15)); stroke('#C9A6FF', 26); stroke('#FFFFFF', 11); }); ctx.restore(); }
  ctx.restore();
}
function dna(t, lt, snap) {   // inside one nucleus
  ctx.fillStyle = rad(540, 760, 1250, [0, '#A83A7C'], [0.45, '#5E1B57'], [1, '#220728']); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.35; const r = 14 + 40 * rnd(i); disc(rnd(i + 9) * W, (rnd(i + 40) * H + t * 24) % H, r, 'rgba(255,130,190,0.35)'); } ctx.globalAlpha = 1;
  const br = eo(clamp((t - snap) / 0.45)), hot = t >= snap, N = 26, A = 185;
  if (hot) glow(540, 650, 620, '190,130,255', 0.9 * (1 - clamp((t - snap) / 0.7)));
  ctx.save(); ctx.translate(540, 650); ctx.rotate(0.22 + 0.05 * Math.sin(t)); const z = lerp(0.7, 0.92, eo(clamp(lt / 0.4))) + 0.02 * lt; ctx.scale(z, z);
  for (const half of [-1, 1]) { ctx.save(); if (br) { ctx.translate(half * 95 * br, half * 74 * br); ctx.rotate(half * 0.2 * br); }
    const pt = (k, s) => { const y = (k - N / 2 + 0.5) * 48, a = k * 0.52 + t * 1.1; return [s * A * Math.sin(a), y, s * Math.cos(a)]; }, ks = [...Array(N).keys()].filter((k) => (half < 0 ? k < N / 2 : k >= N / 2));
    const PAIR = [['#FFC83D', '#57E0C8'], ['#FF7A6B', '#7FB4FF']];
    ks.forEach((k) => { const a = pt(k, 1), b = pt(k, -1), c = PAIR[k % 2]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(0, a[1]); stroke(c[0], 19); ctx.beginPath(); ctx.moveTo(0, b[1]); ctx.lineTo(b[0], b[1]); stroke(c[1], 19); });
    for (const front of [0, 1]) for (const s of [1, -1]) for (let k = 0; k < ks.length - 1; k++) { const a = pt(ks[k], s), b = pt(ks[k + 1], s), f = (a[2] + b[2]) / 2 > 0 ? 1 : 0; if (f !== front) continue; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); stroke(front ? '#FFF0F6' : '#D77AAE', front ? 38 : 28); }
    if (br) { const e = pt(half < 0 ? N / 2 - 1 : N / 2, 1), g = pt(half < 0 ? N / 2 - 1 : N / 2, -1); for (const q of [e, g]) glow(q[0], q[1], 110, '255,190,60', 0.9); }
    ctx.restore(); }
  ctx.restore();
  if (t < snap + 0.22 && t > snap - 0.16) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const k = eo(clamp((t - snap + 0.16) / 0.16)); ctx.beginPath(); ctx.moveTo(1120, -40); ctx.lineTo(lerp(1120, 540, k), lerp(-40, 650, k)); stroke('rgba(150,90,255,0.6)', 70); stroke('#FFFFFF', 26); ctx.restore(); }
  if (hot) for (let i = 0; i < 26; i++) { const k = (t - snap) / 1.3, a = rnd(i) * TAU, r = 60 + 620 * eo(clamp(k)) * (0.4 + rnd(i + 8)); if (k < 1) { ctx.globalAlpha = 1 - k; disc(540 + Math.cos(a) * r, 650 + Math.sin(a) * r, 8 + 12 * rnd(i + 2), i % 2 ? '#FFE27A' : '#C9A6FF'); } } ctx.globalAlpha = 1;
}
function hill(t) {   // pain over 54 hours, from an afternoon in the sun; sky colours = the real time of day
  const X = (h) => 40 + (h / 54) * 1040, base = 1180, light = (h) => { const c = (14 + h) % 24; return clamp(Math.min((c - 5.2) / 1.8, (19.4 - c) / 1.8)); };
  const g = ctx.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 54; i++) { const h = i, d = light(h), du = Math.sin(d * Math.PI); g.addColorStop(clamp(X(h) / W), mix(mix('#17124A', '#6FBFEA', d), '#F0805A', du * 0.7)); } ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const x = rnd(i) * W, h = (x - 40) / 1040 * 54; if (light(h) < 0.1) disc(x, 80 + rnd(i + 60) * 700, 1.5 + 2.5 * rnd(i + 4), '#FFF6E0'); }
  for (const h of [0.6, 22.5, 46.5]) { glow(X(h) + 10, 330, 190, '255,190,80', 0.7); disc(X(h) + 10, 330, 52, '#FFD94A'); } for (const h of [10.2, 34.2]) moon(X(h) + 16, 330, 46);
  const P = (h) => (h < 3 ? 0 : h < 24 ? eo((h - 3) / 21) : 1 - 0.42 * Math.pow((h - 24) / 30, 1.5)), now = 54 * eio(seg(t, 15.0, 17.0)), Y = (h) => base - 640 * P(h);
  ctx.beginPath(); ctx.moveTo(0, base); for (let h = -4; h <= now; h += 0.5) ctx.lineTo(X(h), Y(Math.max(0, h))); ctx.lineTo(X(now), H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = lin(0, 540, 0, 1500, [0, '#FF4A3A'], [0.5, '#D42A44'], [1, '#5A1038']); ctx.fill();
  ctx.beginPath(); ctx.moveTo(X(now), base); ctx.lineTo(W, base); ctx.lineTo(W, H); ctx.lineTo(X(now) - 2, H); ctx.closePath(); ctx.fillStyle = '#F0A98A'; ctx.fill(); ctx.fillStyle = lin(0, base, 0, H, [0, 'rgba(90,16,56,0)'], [0.5, 'rgba(90,16,56,0.9)'], [1, 'rgba(60,10,46,1)']); ctx.fillRect(X(now), base, W, H);
  ctx.beginPath(); for (let h = -4; h <= now; h += 0.5) ctx.lineTo(X(h), Y(Math.max(0, h))); stroke('#FFB08A', 20); glow(X(now), Y(now), 170, '255,190,90', 0.9); disc(X(now), Y(now), 24, '#FFF3C0');
  const flag = (h, txt, at, dx) => { const k = eob(seg(t, at, at + 0.28)); if (t < at) return; const x = X(h), y = Y(h); ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, lerp(y, 560 - (h > 20 ? 60 : 0), k)); stroke('#FFF3E2', 9); ctx.save(); ctx.translate(x + dx, 510 - (h > 20 ? 60 : 0)); ctx.scale(k, k); ctx.font = '700 92px Bricolage'; ctx.textAlign = 'center'; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(48,10,30,0.85)'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#FFF3E2'; ctx.fillText(txt, 0, 0); ctx.restore(); };
  flag(6, '6 hours', 16.32, 70); flag(48, '2 days', 16.86, -105);
}

// ---------- the film ----------
const zoomTo = (k, x, y, f) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); f(); ctx.restore(); };
const day0 = (t) => eio(seg(t, 1.6, 2.35));
const back = (t) => { const d = day0(t); sky(d, t); zoomTo(1.02 + 0.02 * t, 540, 900, () => { person(t, { b: 1 - d, d, up: 5 * (1 - d) * Math.sin(t * 7) }); }); shimmer(t, 1 - d * 2); if (d < 0.3) bolts(t, eob(seg(t, 0.95, 1.2)) * (1 - d * 3), [[215, 890, -0.5], [865, 890, 0.5]]); rays(t, seg(t, 2.2, 2.5)); };
export const CUTS = [
  { id: 'back', at: 0, draw: back },
  { id: 'skin', at: 2.92, draw: (t) => { const k = eio(seg(t, 3.85, 4.4)); skin(t, [lerp(540, KEY.x, k), lerp(160, KEY.y, k), lerp(1, 7, Math.pow(k, 2)), lerp(800, 760, k)], { uv: seg(t, 3.15, 3.5), hurt: (c) => (HIT.includes(c) && c !== KEY ? 0.6 * seg(t, 3.5, 3.9) : 0) }); } },
  { id: 'dna', at: 4.34, draw: (t) => dna(t, t - 4.34, 4.8) },
  { id: 'sun', at: 6.14, draw: (t) => { sky(1, t); zoomTo(1.12 + 0.03 * (t - 6.14), 540, 620, () => { person(t, { front: true, glasses: 1, d: 1, up: 4 * Math.sin(t * 2) }); }); rays(t, 0.9, [700, 770, 840, 910, 980], [860, 880, 905, 935, 985]); } },
  { id: 'alarm', at: 7.5, draw: (t) => { const p = eio(seg(t, 10.6, 11.15)); skin(t, [540, lerp(250, 760, p), lerp(1.02, 1.08, p), lerp(740, 760, p)], { day: 1 - eio(seg(t, 9.3, 10.7)), hurt: (c) => (HIT.includes(c) ? 1 : 0), chem: seg(t, 8.14, 10.8), chemT: 8.14, wide: eob(seg(t, 10.98, 11.6)), guard: seg(t, 11.55, 13.0), red: seg(t, 11, 12.4) }); } },
  { id: 'burn', at: 12.8, draw: (t) => { const b = eio(seg(t, 13.1, 13.75)), hit = 14.44, s = t > hit ? 16 * Math.exp(-(t - hit) * 6) * Math.sin(t * 70) : 0; sky(0.0, t); ctx.save(); ctx.translate(s, 0); zoomTo(1.05 + 0.05 * eob(seg(t, hit, hit + 0.2)), 540, 900, () => person(t, { b, d: 0, up: 34 * eob(seg(t, hit, hit + 0.16)) })); shimmer(t, seg(t, 13.9, 14.1)); bolts(t, 1.25 * eob(seg(t, hit, hit + 0.2)), [[200, 870, -0.6], [330, 800, -0.2], [750, 800, 0.2], [880, 870, 0.6]]); ctx.restore(); if (t > hit) { ctx.globalAlpha = 0.6 * (1 - seg(t, hit, hit + 0.25)); ctx.fillStyle = '#FF5A3A'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } } },
  { id: 'hill', at: 14.95, draw: hill },
  { id: 'face', at: 17.6, draw: (t) => { const d = eio(seg(t, 18.9, 19.55)), o = t > 18.44 && d < 0.35 ? 1 : 0; sky(d, t); zoomTo(1.12 + 0.02 * (t - 17.6), 540, 620, () => { person(t, { front: true, b: 1 - d, d, glasses: seg(d, 0.6, 1), ouch: o, up: 26 * o }); }); if (o) bolts(t, eob(seg(t, 18.46, 18.66)) * (1 - d * 2.5), [[190, 850, -0.6], [890, 850, 0.6]]); rays(t, seg(t, 19.4, 19.7) * 0.9, [700, 770, 840, 910, 980], [860, 880, 905, 935, 985]); } },
  { id: 'loop', at: 20.35, draw: (t) => back(t - T.dur) },
];
export function drawFilm(t) {
  let i = CUTS.length - 1; while (t < CUTS[i].at) i--;
  const c = CUTS[i], k = i ? seg(t, c.at, c.at + 0.24) : 1;
  if (k < 1) { zoomTo(1 + 0.5 * eo(k), 540, 800, () => CUTS[i - 1].draw(t)); ctx.globalAlpha = 1; const off = eo(k); ctx.save(); ctx.beginPath(); ctx.arc(540, 800, 1500 * off, 0, TAU); ctx.clip(); c.draw(t); ctx.restore(); ctx.beginPath(); ctx.arc(540, 800, 1500 * off, 0, TAU); stroke('rgba(255,226,140,0.9)', 26 * (1 - k)); }
  else c.draw(t);
}
