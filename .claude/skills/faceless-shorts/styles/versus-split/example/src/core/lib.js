// Canvas, math and small drawing helpers shared by the New Year reels (114, 115, 116).
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export let ctx = null; export function setCtx(c) { ctx = c; }
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - t, 3), eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), eob = (t) => { const c = 2.70158; return 1 + c * Math.pow(t - 1, 3) + (c - 1) * Math.pow(t - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const mix = (a, b, k) => { const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map((i) => Math.round(lerp(p(a, i), p(b, i), clamp(k))).toString(16).padStart(2, '0')).join(''); };
export const lin = (x0, y0, x1, y1, ...st) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
export const rad = (x, y, r, ...st) => { const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(0.1, r)); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
export const disc = (x, y, r, f) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fillStyle = f; ctx.fill(); };
export const oval = (x, y, a, b, f, r = 0) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, r, 0, TAU); ctx.fillStyle = f; ctx.fill(); };
export const box = (x, y, w, h, f, r = 0) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = f; ctx.fill(); };
export const poly = (p, f) => { ctx.beginPath(); p.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); };
export const stroke = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); };
export const path = (p, c, w) => { ctx.beginPath(); p.forEach(([x, y]) => ctx.lineTo(x, y)); stroke(c, w); };
export const curve = (p, c, w) => { ctx.beginPath(); ctx.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); ctx.lineTo(...p[p.length - 1]); stroke(c, w); };
export const glow = (x, y, r, rgb, a) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rad(x, y, r, [0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };
export const at = (x, y, s, r, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); f(); ctx.restore(); };
export const text = (s, x, y, font, fill, o = {}) => { ctx.save(); ctx.font = font; ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle'; ctx.lineJoin = 'round'; if (o.line) { ctx.lineWidth = o.line; ctx.strokeStyle = o.edge; ctx.strokeText(s, x, y); } ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.restore(); };
