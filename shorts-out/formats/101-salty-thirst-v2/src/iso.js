// Isometric 2D-canvas world: orthographic camera with a small yaw, so boxes, prisms and standing letters keep real depth.
// World units: x runs down-right, y runs down-left, z up. Draw order is back to front, by hand (small x, small y, small z first).
import { ctx, W, TAU, clamp } from './core/lib.js';
export const cam = { x: 0, y: 0, z: 0, zoom: 1, yaw: 0, sx: 0, sy: 0 };
const PITCH = Math.asin(0.56), SP = Math.sin(PITCH), CP = Math.cos(PITCH), U = 100;
let ca = 0, sa = 0, K = 100;
export function setCam(o) { Object.assign(cam, o); const a = Math.PI / 4 + cam.yaw; ca = Math.cos(a); sa = Math.sin(a); K = U * cam.zoom; }
export const S = () => K;
/** world point to screen pixels; the camera target sits at (540, 1040), under the caption */
export function P(x, y, z = 0) { const X = x - cam.x, Y = y - cam.y, Z = z - cam.z; return [540 + (X * ca - Y * sa) * K + cam.sx, 1040 + (X * sa + Y * ca) * SP * K - Z * CP * K + cam.sy]; }
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** colour k: 1 = as is, <1 darker, >1 toward white */
export function tone(c, k) { const v = hex(c); return `rgb(${v.map((n) => Math.round(k <= 1 ? n * k : n + (255 - n) * (k - 1))).join(',')})`; }
export function mixc(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((n, i) => Math.round(n + (B[i] - n) * clamp(t)).toString(16).padStart(2, '0')).join(''); }
export function path(pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }
export function poly(pts, fill, seam = true) { path(pts); ctx.fillStyle = fill; ctx.fill(); if (seam && typeof fill === 'string') { ctx.strokeStyle = fill; ctx.lineWidth = 1; ctx.stroke(); } }
export function grad(a, b, stops) { const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

/** vertical prism over a floor outline (counter-clockwise or clockwise, both work): soft side shading by the wall's direction */
export function prism(pts, z0, z1, c, top = null) {
  let A = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }); const sg = A > 0 ? 1 : -1;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], nx = (q[1] - p[1]) * sg, ny = -(q[0] - p[0]) * sg, l = Math.hypot(nx, ny) || 1; if ((nx * sa + ny * ca) / l <= 0) return;
    const side = (nx * ca - ny * sa) / l, k = 0.80 - 0.20 * side, a = P(p[0], p[1], z1), b = P(q[0], q[1], z1), d = P(q[0], q[1], z0), e = P(p[0], p[1], z0);
    poly([a, b, d, e], tone(c, k)); });
  poly(pts.map((p) => P(p[0], p[1], z1)), top || tone(c, 1));
}
export const rect = (x, y, w, d) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
export function round(x, y, w, d, r) { const o = []; [[x + w - r, y + d - r, 0], [x + r, y + d - r, 1], [x + r, y + r, 2], [x + w - r, y + r, 3]].forEach(([cx, cy, q]) => { for (let i = 0; i <= 8; i++) { const a = (q + i / 8) * Math.PI / 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return o; }
export const box = (x, y, z, w, d, h, c, top) => prism(rect(x, y, w, d), z, z + h, c, top);
/** small cube with its own spin around z, centred */
export function cube(x, y, z, s, spin, c, a = 1) { if (s <= 0) return; const o = []; for (let i = 0; i < 4; i++) { const g = spin + (i + 0.5) * Math.PI / 2; o.push([x + Math.cos(g) * s * 0.707, y + Math.sin(g) * s * 0.707]); } ctx.save(); ctx.globalAlpha *= a; prism(o, z - s / 2, z + s / 2, c, tone(c, 1.5)); ctx.restore(); }
export function disc(x, y, z, r, fill) { const p = P(x, y, z); ctx.beginPath(); ctx.ellipse(p[0], p[1], Math.max(0, r * K), Math.max(0, r * K * SP), 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
/** upright cylinder: smooth side shading, flat top */
export function cyl(x, y, z, r, h, c, a = 1, top = null) {
  const lo = P(x, y, z), hi = P(x, y, z + h), rx = r * K, ry = rx * SP; ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.ellipse(lo[0], lo[1], rx, ry, 0, 0, Math.PI); ctx.lineTo(hi[0] - rx, hi[1]); ctx.ellipse(hi[0], hi[1], rx, ry, 0, Math.PI, 0, true); ctx.closePath();
  ctx.fillStyle = grad([lo[0] - rx, 0], [lo[0] + rx, 0], [[0, tone(c, 0.8)], [0.28, tone(c, 1.12)], [1, tone(c, 0.55)]]); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hi[0], hi[1], rx, ry, 0, 0, TAU); ctx.fillStyle = top || tone(c, 1.18); ctx.fill(); ctx.restore();
}
export function ball(x, y, z, r, c, a = 1) { if (r <= 0) return; const p = P(x, y, z), R = r * K, g = ctx.createRadialGradient(p[0] - R * 0.35, p[1] - R * 0.4, R * 0.05, p[0], p[1], R);
  g.addColorStop(0, tone(c, 1.7)); g.addColorStop(0.4, tone(c, 1.05)); g.addColorStop(1, tone(c, 0.55)); ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
export function shadow(x, y, z, r, a = 0.28, ry = r) { const p = P(x, y, z); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, SP * ry / r); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, r * K)); g.addColorStop(0, `rgba(40,16,30,${a})`); g.addColorStop(0.55, `rgba(40,16,30,${a * 0.6})`); g.addColorStop(1, 'rgba(40,16,30,0)'); ctx.fillStyle = g; ctx.fillRect(-r * K, -r * K, 2 * r * K, 2 * r * K); ctx.restore(); }
/** run fn with the canvas mapped to a world plane, 1 canvas unit = 1 world unit.  'front' = standing wall that faces y, 'side' = wall that faces x, 'floor' */
export function plane(kind, x, y, z, fn) {
  const o = P(x, y, z), e = (dx, dy, dz) => { const q = P(x + dx, y + dy, z + dz); return [q[0] - o[0], q[1] - o[1]]; };
  const u = kind === 'side' ? e(0, -1, 0) : e(1, 0, 0), v = kind === 'floor' ? e(0, 1, 0) : e(0, 0, -1);
  ctx.save(); ctx.transform(u[0], u[1], v[0], v[1], o[0], o[1]); fn(); ctx.restore();
}
/** flat paint on a plane; h = letter height in world units */
export function paint(kind, str, x, y, z, h, fill, align = 'left') { plane(kind, x, y, z, () => { ctx.scale(h / 72.7, h / 72.7); ctx.font = '900 100px Inter'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = fill; ctx.fillText(str, 0, 0); }); }
/** solid thing cut from a front-facing outline, pushed back by `depth`; draw(fill) paints the outline on the plane */
export function extrude(x, y, z, depth, side, face, draw) {
  const n = Math.max(2, Math.ceil(depth * K / 2.2));
  for (let i = 0; i <= n; i++) { const last = i === n, yy = y - depth + depth * i / n; plane('front', x, yy, z, () => draw(last ? face : tone(side, 0.72 + 0.28 * i / n), last)); }
}
/** big standing letters */
export function letters(str, x, y, z, h, depth, face, side, o = {}) {
  let cx = 0; ctx.font = '900 100px Inter'; const k = h / 72.7, ws = [...str].map((ch) => ctx.measureText(ch).width * k), tw = ws.reduce((a, b) => a + b, 0);
  [...str].forEach((ch, i) => { const m = o.each ? o.each(i) : {}, px = x - tw / 2 + cx + ws[i] / 2 + (m.dx || 0); cx += ws[i];
    const sc = m.sc ?? 1; if (sc <= 0.01) return;
    extrude(px, y + (m.dy || 0), z + (m.dz || 0), depth, side, face, (f) => { ctx.rotate(m.rot || 0); ctx.scale(k * sc, k * sc * (m.sq ?? 1)); ctx.font = '900 100px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = f; ctx.fillText(ch, 0, 0); }); });
}
