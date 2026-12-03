// lux-finance 2D layer: glass cards, count-up numbers, bar / line growth, kinetic captions, affirmation words, progress line, repeat counter.
// Everything is drawn on the shared 2D canvas (lib.js ctx) above the 3D frame. Fonts: Playfair Display (numbers, serif lines), Manrope (labels, captions).
import { ctx, clamp, lerp, seg, eo, eob, eio, rr, TAU } from './core/lib.js';
import { T, Wd, lineWords, L as Lstart, Le } from './core/timing.js';
import { PAL } from './lux.js';

const { gold: G, gold2: G2, gold3: G3, ivory: IV, emerald: EM, crimson: CR } = PAL;
const MUTE = 'rgba(246,240,223,0.64)';
export const SERIF = 'Playfair, "Playfair Display", serif', SANS = 'Manrope, Inter, sans-serif';

// ---------- helpers ----------
export function goldFill(x0, y0, x1, y1) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, G2); g.addColorStop(0.5, G); g.addColorStop(1, G3); return g; }
const tone = (c) => ({ gold: [G2, G, G3], green: ['#8FF0C6', EM, '#1C7F59'], red: ['#FF9A9D', CR, '#8F2327'], ivory: ['#FFFFFF', IV, '#CFC6AC'] }[c] || [G2, G, G3]);
function vfill(y0, y1, c) { const [a, b, d] = tone(c); const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, d); return g; }
export function text(s, x, y, { size = 48, weight = 700, family = SANS, fill = IV, align = 'center', ls = 0, italic = false, shadow = null, alpha = 1, base = 'middle', maxW = 0 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.letterSpacing = `${ls}px`;
  let sx = 1; if (maxW) { const w = ctx.measureText(s).width; if (w > maxW) sx = maxW / w; }
  if (shadow) { ctx.shadowColor = shadow.c; ctx.shadowBlur = shadow.b; ctx.shadowOffsetY = shadow.y || 0; }
  ctx.translate(x, y); ctx.scale(sx, 1); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
const SOFT = { c: 'rgba(0,0,0,0.65)', b: 24, y: 4 }, GLOW = { c: 'rgba(240,190,80,0.45)', b: 42, y: 0 };
export function card(x, y, w, h, r = 40, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; rr(x, y, w, h, r);
  const f = ctx.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, 'rgba(255,255,255,0.12)'); f.addColorStop(1, 'rgba(255,255,255,0.035)'); ctx.fillStyle = f; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; ctx.fill();
  ctx.shadowColor = 'transparent'; const s = ctx.createLinearGradient(x, y, x + w, y + h); s.addColorStop(0, 'rgba(243,217,139,0.7)'); s.addColorStop(0.5, 'rgba(212,175,55,0.14)'); s.addColorStop(1, 'rgba(243,217,139,0.4)');
  ctx.strokeStyle = s; ctx.lineWidth = 2.2; ctx.stroke(); rr(x + 3, y + 3, w - 6, h * 0.5, r - 3); const hl = ctx.createLinearGradient(0, y, 0, y + h * 0.5); hl.addColorStop(0, 'rgba(255,255,255,0.07)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hl; ctx.fill(); ctx.restore();
}
function rule(cx, y, w, a = 1) { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, 'rgba(212,175,55,0)'); g.addColorStop(0.5, G2); g.addColorStop(1, 'rgba(212,175,55,0)'); ctx.fillStyle = g; ctx.fillRect(cx - w / 2, y - 1, w, 2); ctx.restore(); }
export const fmt = (n, { prefix, suffix, pre, suf, dec = 0, group = true } = {}) => { prefix = prefix ?? pre ?? ''; suffix = suffix ?? suf ?? ''; const v = Math.abs(n).toFixed(dec), [i, f] = v.split('.'); return (n < 0 ? '-' : '') + prefix + (group ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : i) + (f ? '.' + f : '') + suffix; };
const eoq = (t) => 1 - Math.pow(1 - t, 4);

/** resolve a time spec: number = seconds into the scene, "word" = start of that word in the scene's line, "3:word" = in line 3 */
export function when(spec, sc, dflt = 0) {
  if (spec == null) return sc.t0 + dflt;
  if (typeof spec === 'number') return sc.t0 + spec;
  const m = String(spec).match(/^(\d+):(.+)$/); return m ? Wd(m[2], +m[1]) : Wd(spec, sc.line);
}

/** story layout: a clean dark glass panel above the 3D window (numbers and quotes live here, never over a person or a prop) */
export function drawPanel(t, sc) { const a = eo(seg(t, sc.t0, sc.t0 + 0.4)); ctx.save(); ctx.globalAlpha *= a; rr(70, 275, 940, 270, 44); ctx.fillStyle = 'rgba(6,8,16,0.94)'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0; const s = ctx.createLinearGradient(70, 275, 1010, 545); s.addColorStop(0, 'rgba(243,217,139,0.8)'); s.addColorStop(0.5, 'rgba(212,175,55,0.2)'); s.addColorStop(1, 'rgba(243,217,139,0.6)'); ctx.strokeStyle = s; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); }
/** soft dark scrim behind text so busy sets (skyline) never hurt legibility */
export function scrim(y, h = 560, a = 0.5) { const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, 'rgba(3,4,10,0)'); g.addColorStop(0.5, `rgba(3,4,10,${a})`); g.addColorStop(1, 'rgba(3,4,10,0)'); ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, y - h / 2, 1080, h); ctx.restore(); }
// ---------- scene UI kinds: fn(u, sc, t) with t = film time ----------
const KINDS = {
  /** big serif statement, lines appear one after another; u.lines [..], u.at, u.size, u.y, u.color */
  quote(u, sc, t) {
    const W_ = sc.window; if (!W_) scrim(u.y ?? 700, 520, 0.42); const lines = u.lines, size = W_ ? (u.size || 78) : (u.size || 112), y0 = (W_ ? 410 : (u.y ?? 700)) - (lines.length - 1) * size * 0.58, t0 = when(u.at, sc, 0.05);
    lines.forEach((ln, i) => {
      const a = seg(t, t0 + i * (u.stag ?? 0.32), t0 + i * (u.stag ?? 0.32) + 0.55), e = eo(a); if (a <= 0) return;
      const hot = (u.hot || []).includes(i), y = y0 + i * size * 1.16 + (1 - e) * 26;
      ctx.save(); ctx.globalAlpha *= e; text(ln, 540, y, { size, weight: 800, family: SERIF, fill: hot ? goldFill(0, y - size / 2, 0, y + size / 2) : IV, shadow: hot ? GLOW : SOFT, maxW: 940, italic: !!u.italic }); ctx.restore();
    });
    if (u.rule !== false && !W_) rule(540, y0 + lines.length * size * 1.16 - size * 0.25, 360 * eo(seg(t, t0 + 0.4, t0 + 1.1)), 1);
  },
  /** count-up number: u.label, u.from, u.to, u.prefix/suffix/dec, u.at, u.dur, u.note, u.color, u.y */
  count(u, sc, t) {
    const W2 = sc.window, y = W2 ? 440 : (u.y ?? 1010), t0 = when(u.at, sc, 0.2), dur = u.dur ?? 1.6, k = eoq(seg(t, t0, t0 + dur)), v = lerp(u.from ?? 0, u.to, k), a = eo(seg(t, sc.t0 + 0.05, sc.t0 + 0.55));
    if (!W2) scrim(y, 460, 0.55); ctx.save(); ctx.globalAlpha *= a;
    if (u.label) { text(u.label.toUpperCase(), 540, W2 ? y - 100 : y - 168, { size: W2 ? 30 : 34, weight: 800, ls: 7, fill: G2 }); if (!W2) rule(540, y - 126, 520); }
    const [c0, c1, c2] = tone(u.color), g = ctx.createLinearGradient(0, y - 110, 0, y + 110); g.addColorStop(0, c0); g.addColorStop(0.5, c1); g.addColorStop(1, c2);
    text(fmt(v, u), 540, y + (1 - a) * 20, { size: W2 ? (u.size && u.size < 150 ? u.size : 130) : (u.size || 214), weight: 800, family: SERIF, fill: g, shadow: GLOW, maxW: 860 });
    if (u.note) text(u.note, 540, y + (W2 ? 92 : 150), { size: 40, weight: 600, fill: MUTE, ls: 1, maxW: 900 });
    if (u.note2) text(u.note2, 540, y + 208, { size: 34, weight: 500, fill: 'rgba(246,240,223,0.45)', ls: 1, maxW: 900 });
    ctx.restore();
  },
  /** bar growth card: u.title, u.bars [{label, v, color}], u.pre/suf/dec, u.at, u.hi (index) */
  bars(u, sc, t) {
    const x = 80, w = 920, y = u.y ?? 560, h = u.h ?? 700, a = eo(seg(t, sc.t0, sc.t0 + 0.5)), n = u.bars.length, t0 = when(u.at, sc, 0.3);
    ctx.save(); ctx.globalAlpha *= a; card(x, y, w, h); if (u.title) text(u.title.toUpperCase(), x + 54, y + 62, { size: 30, weight: 800, ls: 6, fill: G2, align: 'left' });
    const max = u.max ?? Math.max(...u.bars.map((b) => b.v)) * 1.12, top = y + 150, base = y + h - 96, bw = Math.min(150, (w - 120) / n * 0.62), gap = (w - 120 - bw * n) / Math.max(1, n - 1), hi = u.hi ?? n - 1;
    for (let i = 0; i < 4; i++) { const gy = base - (base - top) * i / 3; ctx.fillStyle = 'rgba(246,240,223,0.07)'; ctx.fillRect(x + 50, gy, w - 100, 1.5); }
    u.bars.forEach((b, i) => {
      const bx = x + 60 + i * (bw + gap), k = eoq(seg(t, t0 + i * (u.stag ?? 0.35), t0 + i * (u.stag ?? 0.35) + 1.0)), bh = (base - top) * (b.v / max) * k;
      if (bh > 1) {
        ctx.save(); ctx.globalAlpha *= (i === hi || u.allHi ? 1 : 0.62); rr(bx, base - bh, bw, bh, 16); ctx.fillStyle = vfill(base - bh, base, b.color || 'gold'); ctx.shadowColor = i === hi ? 'rgba(240,190,80,0.5)' : 'transparent'; ctx.shadowBlur = 36; ctx.fill(); ctx.shadowBlur = 0;
        rr(bx + 8, base - bh + 8, bw * 0.18, Math.max(0, bh - 16), 8); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(); ctx.restore();
        text(fmt(b.v * k, { prefix: u.pre, suffix: u.suf, dec: u.dec }), bx + bw / 2, base - bh - 40, { size: 50, weight: 800, family: SERIF, fill: i === hi ? G2 : IV, maxW: bw + gap - 8 });
      }
      text(b.label, bx + bw / 2, base + 46, { size: 32, weight: 700, fill: MUTE, maxW: bw + gap });
    });
    ctx.restore();
  },
  /** line growth card: u.title, u.values [..], u.labels [first, last], u.pre/suf/dec, u.at, u.dur, u.color */
  line(u, sc, t) {
    const x = 80, w = 920, y = u.y ?? 560, h = u.h ?? 700, a = eo(seg(t, sc.t0, sc.t0 + 0.5)), t0 = when(u.at, sc, 0.3), p = eio(seg(t, t0, t0 + (u.dur ?? 3)));
    ctx.save(); ctx.globalAlpha *= a; card(x, y, w, h); if (u.title) text(u.title.toUpperCase(), x + 54, y + 62, { size: 30, weight: 800, ls: 6, fill: G2, align: 'left' });
    const V = u.values, max = (u.max ?? Math.max(...V)) * 1.08, min = u.min ?? 0, L0 = x + 70, R0 = x + w - 70, top = y + 250, base = y + h - 110;
    for (let i = 0; i < 4; i++) { const gy = base - (base - top) * i / 3; ctx.fillStyle = 'rgba(246,240,223,0.07)'; ctx.fillRect(L0, gy, R0 - L0, 1.5); }
    const pts = V.map((v, i) => [L0 + (R0 - L0) * i / (V.length - 1), base - (base - top) * (v - min) / (max - min)]);
    const fi = p * (pts.length - 1), seg_ = Math.floor(fi), fr = fi - seg_, shown = pts.slice(0, seg_ + 1); if (seg_ < pts.length - 1) shown.push([lerp(pts[seg_][0], pts[seg_ + 1][0], fr), lerp(pts[seg_][1], pts[seg_ + 1][1], fr)]);
    const cv = lerp(V[seg_], V[Math.min(V.length - 1, seg_ + 1)], fr), [c0, c1, c2] = tone(u.color);
    if (shown.length > 1) {
      ctx.beginPath(); ctx.moveTo(shown[0][0], base); shown.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.lineTo(shown[shown.length - 1][0], base); ctx.closePath();
      const af = ctx.createLinearGradient(0, top, 0, base); af.addColorStop(0, 'rgba(240,190,80,0.34)'); af.addColorStop(1, 'rgba(240,190,80,0)'); ctx.fillStyle = u.color === 'green' ? 'rgba(52,201,142,0.2)' : u.color === 'red' ? 'rgba(229,72,77,0.2)' : af; ctx.fill();
      ctx.beginPath(); shown.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = c1; ctx.shadowColor = 'rgba(240,190,80,0.7)'; ctx.shadowBlur = 28; ctx.stroke(); ctx.shadowBlur = 0;
      const e = shown[shown.length - 1]; ctx.beginPath(); ctx.arc(e[0], e[1], 15, 0, TAU); ctx.fillStyle = IV; ctx.shadowColor = c1; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(e[0], e[1], 26 + 6 * Math.sin(t * 5), 0, TAU); ctx.strokeStyle = 'rgba(243,217,139,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    }
    text(fmt(cv, u), x + 54, y + 150, { size: 100, weight: 800, family: SERIF, fill: goldFill(0, y + 100, 0, y + 200), align: 'left', shadow: GLOW, maxW: w - 120 });
    if (u.labels) { text(u.labels[0], L0, base + 50, { size: 32, weight: 700, fill: MUTE, align: 'left' }); text(u.labels[1], R0, base + 50, { size: 32, weight: 700, fill: MUTE, align: 'right' }); }
    ctx.restore();
  },
  /** two glass cards side by side: u.a / u.b = { head, to, pre, suf, dec, note, color } */
  compare(u, sc, t) {
    const y = u.y ?? 600, h = u.h ?? 640, cw = 440, t0 = when(u.at, sc, 0.2);
    [u.a, u.b].forEach((c, i) => {
      const x = i ? 560 : 80, a = eo(seg(t, t0 + i * 0.4, t0 + i * 0.4 + 0.6)), k = eoq(seg(t, t0 + 0.3 + i * 0.4, t0 + 2 + i * 0.4)); if (a <= 0) return;
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 40); card(x, y, cw, h);
      const [c0, c1, c2] = tone(c.color), g = ctx.createLinearGradient(0, y + 200, 0, y + 400); g.addColorStop(0, c0); g.addColorStop(0.5, c1); g.addColorStop(1, c2);
      text(c.head.toUpperCase(), x + cw / 2, y + 86, { size: 32, weight: 800, ls: 5, fill: c1, maxW: cw - 50 }); rule(x + cw / 2, y + 130, cw - 100);
      text(fmt((c.to || 0) * k, c), x + cw / 2, y + 290, { size: c.size || 118, weight: 800, family: SERIF, fill: g, shadow: GLOW, maxW: cw - 50 });
      (c.note || '').split('|').forEach((ln, j) => text(ln, x + cw / 2, y + 440 + j * 54, { size: 36, weight: 600, fill: MUTE, maxW: cw - 50 }));
      ctx.restore();
    });
    const va = eo(seg(t, t0 + 0.5, t0 + 1)); ctx.save(); ctx.globalAlpha *= va; ctx.beginPath(); ctx.arc(540, y + h / 2, 44, 0, TAU); ctx.fillStyle = '#0B1226'; ctx.fill(); ctx.strokeStyle = G; ctx.lineWidth = 2.5; ctx.stroke(); text('VS', 540, y + h / 2 + 2, { size: 30, weight: 800, ls: 2, fill: G2 }); ctx.restore();
  },
  /** numbered rows: u.items [{ t: text, at: word }] */
  steps(u, sc, t) {
    const y0 = u.y ?? 640, gap = u.gap ?? 150;
    u.items.forEach((it, i) => {
      const a = eo(seg(t, when(it.at, sc, 0.3 + i * 0.5), when(it.at, sc, 0.3 + i * 0.5) + 0.55)); if (a <= 0) return; const y = y0 + i * gap;
      ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - a) * 40, 0); card(90, y - 62, 900, 124, 62);
      ctx.beginPath(); ctx.arc(172, y, 40, 0, TAU); ctx.strokeStyle = G; ctx.lineWidth = 3; ctx.stroke(); text(String(i + 1), 172, y + 2, { size: 44, weight: 800, family: SERIF, fill: G2 });
      text(it.t, 240, y, { size: it.size || 46, weight: 700, align: 'left', maxW: 700 });
      if (it.v) text(it.v, 960, y, { size: 44, weight: 800, family: SERIF, fill: G2, align: 'right', maxW: 260 });
      ctx.restore();
    });
  },
  /** manifestation: the line's words appear one by one (u.lines = line indices to show; default the scene's line), calm serif italic with a golden glow */
  affirm(u, sc, t) {
    const li = sc.line, ws = lineWords(li); if (!ws.length) return; scrim(u.y ?? 800, 620, 0.5);
    const out = 1 - eo(seg(t, sc.t1 - 0.35, sc.t1 - 0.02)), words = ws.map((w) => w.w), n = words.join(' ').length;
    const size = u.size || (n > 34 ? 104 : n > 22 ? 118 : 132);
    ctx.save(); ctx.font = `italic 700 ${size}px ${SERIF}`; const sp = ctx.measureText(' ').width, wd = words.map((w) => ctx.measureText(w).width);
    const rows = [[]]; let cw = 0; wd.forEach((w, i) => { if (cw + w > 900 && rows[rows.length - 1].length) { rows.push([]); cw = 0; } rows[rows.length - 1].push(i); cw += w + sp; }); ctx.restore();
    const lh = size * 1.28, y0 = (u.y ?? 800) - (rows.length - 1) * lh / 2;
    ctx.save(); ctx.globalAlpha *= out;
    rows.forEach((r, ri) => {
      const rw = r.reduce((s, i) => s + wd[i], 0) + sp * (r.length - 1); let x = 540 - rw / 2;
      r.forEach((i) => {
        const w = ws[i], a = eo(seg(t, w.s - 0.06, w.s + 0.38)), flash = 1 - seg(t, w.s, w.s + 0.9), y = y0 + ri * lh + (1 - a) * 22;
        if (a > 0) {
          const f = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2); f.addColorStop(0, '#FFFFFF'); f.addColorStop(0.5, IV); f.addColorStop(1, flash > 0.01 ? G2 : IV);
          ctx.save(); ctx.globalAlpha *= a; ctx.font = `italic 700 ${size}px ${SERIF}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.shadowColor = `rgba(255,200,90,${0.25 + 0.5 * flash})`; ctx.shadowBlur = 30 + 40 * flash;
          ctx.translate(x, y); ctx.scale(1 + 0.05 * flash, 1 + 0.05 * flash); ctx.fillStyle = flash > 0.4 ? goldFill(0, -size / 2, 0, size / 2) : f; ctx.fillText(words[i], 0, 0); ctx.restore();
        }
        x += wd[i] + sp;
      });
    });
    ctx.restore();
  },
};

/** repeat counter: 7 dots + "REPEAT n / 7" ticking over [from, to] */
export function drawCounter(t, c, dur) {
  const n = c.n || 7, a = eo(seg(t, c.from, c.from + 0.6)); if (a <= 0) return; const k = clamp((t - c.from) / Math.max(0.1, dur - c.from - 0.05)), cur = Math.min(n, 1 + Math.floor(k * n)), y = c.y ?? 1625;
  ctx.save(); ctx.globalAlpha *= a;
  text(c.label || 'REPEAT 7 TIMES', 540, y - 70, { size: 28, weight: 800, ls: 7, fill: G2 });
  for (let i = 0; i < n; i++) {
    const x = 540 + (i - (n - 1) / 2) * 76, on = i < cur, cnow = i === cur - 1, pulse = cnow ? 1 + 0.18 * Math.sin((t * 4)) : 1;
    ctx.beginPath(); ctx.arc(x, y, (on ? 15 : 11) * pulse, 0, TAU);
    if (on) { ctx.fillStyle = goldFill(x - 15, y - 15, x + 15, y + 15); ctx.shadowColor = 'rgba(240,190,80,0.85)'; ctx.shadowBlur = cnow ? 30 : 12; ctx.fill(); ctx.shadowBlur = 0; } else { ctx.strokeStyle = 'rgba(246,240,223,0.35)'; ctx.lineWidth = 2.5; ctx.stroke(); }
  }
  text(`${cur} / ${n}`, 540, y + 62, { size: 40, weight: 700, family: SERIF, fill: IV, ls: 3 });
  ctx.restore();
}

/** comment-hook pill (shown near the end): { text, from } seconds before the end */
export function drawHook(t, h, dur) {
  const a = eo(seg(t, dur - h.from, dur - h.from + 0.7)) * (1 - eo(seg(t, dur - 0.1, dur))); if (a <= 0) return; const y = h.y ?? 1330;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 24); card(110, y - 62, 860, 124, 62); text(h.text, 540, y + 2, { size: h.size || 44, weight: 700, family: SERIF, italic: true, fill: IV, maxW: 780 }); ctx.restore();
}

/** brand + progress line (top): a hairline that fills with the film, a spark at the head */
export function drawChrome(t, dur, o = {}) {
  text('RICH  HABITS  DAILY', 540, 196, { size: 27, weight: 800, ls: 8, fill: G2, alpha: 0.95 });
  const w = 400, x0 = 540 - w / 2, y = 238, k = clamp(t / dur);
  ctx.save(); ctx.fillStyle = 'rgba(246,240,223,0.14)'; ctx.fillRect(x0, y - 1.5, w, 3);
  ctx.fillStyle = goldFill(x0, 0, x0 + w, 0); ctx.shadowColor = 'rgba(240,190,80,0.8)'; ctx.shadowBlur = 14; ctx.fillRect(x0, y - 1.5, w * k, 3);
  ctx.beginPath(); ctx.arc(x0 + w * k, y, 6, 0, TAU); ctx.fillStyle = '#FFF3C9'; ctx.fill(); ctx.restore();
}

// ---------- kinetic captions ----------
let caps = [];
const GROUP_MAX = 3;
export function buildCaptions(script, enable = true) {
  caps = []; if (!enable) return;
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return; const sp = ws.map((w) => w.w);
    const mk = (idx) => ({ line: i, s: ws[idx[0]].s - 0.04, words: idx.map((j) => ({ txt: sp[j], s: ws[j].s, e: ws[j].e })) });
    if (ln.caps) { let from = 0; ln.caps.split('|').map((c) => c.replace(/\*/g, '').trim()).filter(Boolean).forEach((c) => { const n = c.split(/\s+/).length, idx = []; for (let j = from; j < Math.min(ws.length, from + n); j++) idx.push(j); from += n; if (idx.length) caps.push(mk(idx)); }); }
    else { let cur = []; sp.forEach((w, j) => { cur.push(j); const len = cur.reduce((n, k) => n + sp[k].length, 0); if (/[,.!?;:]$/.test(w) || cur.length >= GROUP_MAX || len >= 17) { caps.push(mk(cur)); cur = []; } }); if (cur.length) caps.push(mk(cur)); }
  });
  caps.forEach((c, k) => { const nx = caps[k + 1], le = T.lines[c.line].end; c.e = nx ? (nx.s - le > 0.6 && nx.line !== c.line ? le + 0.25 : nx.s) : T.dur; });
}
export const captionList = () => caps.map((c) => ({ ...c, text: c.words.map((w) => w.txt).join(' ') }));
export function drawCaption(t, y = 1440) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  ctx.save(); const size = 78; ctx.font = `800 ${size}px ${SANS}`; ctx.letterSpacing = '3px'; ctx.textBaseline = 'middle';
  const words = c.words.map((w) => ({ ...w, txt: w.txt.toUpperCase() })), sp = ctx.measureText('  ').width, wd = words.map((w) => ctx.measureText(w.txt).width);
  const total = wd.reduce((a, b) => a + b, 0) + sp * (words.length - 1), fit = Math.min(1, 940 / total); let x = 540 - total * fit / 2;
  ctx.translate(0, y); ctx.scale(1, 1);
  words.forEach((w, i) => {
    const a = eo(seg(t, w.s - 0.05, w.s + 0.16)), act = t >= w.s - 0.02 && t < w.e + 0.05, k = a;
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(x + wd[i] * fit / 2, (1 - k) * 22); ctx.scale(fit * (act ? 1.07 : 1), fit * (act ? 1.07 : 1));
    ctx.font = `800 ${size}px ${SANS}`; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = act ? 'rgba(240,190,80,0.7)' : 'rgba(0,0,0,0.75)'; ctx.shadowBlur = act ? 34 : 22; ctx.shadowOffsetY = act ? 0 : 5; ctx.fillStyle = act ? G2 : IV; ctx.fillText(w.txt, 0, 0); ctx.restore();
    x += (wd[i] + sp) * fit;
  });
  ctx.restore();
}

export function drawScene(sc, t) { (sc.ui || []).forEach((u) => { const f = KINDS[u.kind]; if (!f) throw new Error(`unknown ui kind ${u.kind}`); ctx.save(); f(u, sc, t); ctx.restore(); }); }
export const UI_KINDS = Object.keys(KINDS);
