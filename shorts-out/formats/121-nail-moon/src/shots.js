// 121 · THE WHITE HALF MOON ON YOUR NAIL: nail-sticker look (cream dotted paper, thick brown outlines, caption band in the middle, thumbnail above, fingertip cutaway below).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { cream: '#FFF1C9', dot: '#F2DC9A', ink: '#4A2A1A', skin: '#F7B98F', skinD: '#E79C70', nail: '#FFB3BE', nailD: '#F58FA0', moon: '#FFFDF7', mat: '#FF8A3D', cell: '#FFE066', teal: '#1FB5A6', red: '#E8475F', white: '#FFFFFF' };

function bg(t) {
  ctx.fillStyle = P.cream; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = P.dot;
  for (let y = -20; y < H + 60; y += 64) for (let x = ((y / 64) % 2) * 32; x < W + 60; x += 64) { ctx.beginPath(); ctx.arc(x + (t * 10) % 64, y, 6, 0, 7); ctx.fill(); }
}
function outline(w = 12) { ctx.lineWidth = w; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
/** thumb from above. glow 0..1 pulses the moon; grow shifts the nail ridges upward */
function thumb(cx, cy, s, o = {}) {
  const glow = o.glow ?? 0, grow = o.grow ?? 0, moon = o.moon ?? 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rr(-190, -330, 380, 700, 190); ctx.fillStyle = P.skin; ctx.fill(); outline(14);
  // nail plate
  ctx.beginPath(); ctx.moveTo(-135, 230); ctx.lineTo(-135, -120); ctx.quadraticCurveTo(-135, -300, 0, -300); ctx.quadraticCurveTo(135, -300, 135, -120); ctx.lineTo(135, 230); ctx.closePath();
  ctx.fillStyle = P.nail; ctx.fill(); outline(12);
  ctx.save(); ctx.clip(); ctx.strokeStyle = P.nailD; ctx.lineWidth = 8; for (let i = 0; i < 9; i++) { const y = -260 + ((i * 70 + grow * 120) % 560); ctx.beginPath(); ctx.moveTo(-135, y); ctx.lineTo(135, y); ctx.stroke(); } ctx.restore();
  // lunula half moon at the base
  if (moon > 0) { ctx.save(); ctx.globalAlpha = moon; ctx.beginPath(); ctx.ellipse(0, 230, 105, 125, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = P.moon; ctx.shadowColor = '#FFF7B0'; ctx.shadowBlur = 50 * glow; ctx.fill(); ctx.shadowBlur = 0; outline(8); ctx.restore(); }
  // cuticle
  ctx.beginPath(); ctx.moveTo(-150, 250); ctx.quadraticCurveTo(0, 190, 150, 250); ctx.lineTo(150, 330); ctx.lineTo(-150, 330); ctx.closePath(); ctx.fillStyle = P.skinD; ctx.fill(); outline(10);
  ctx.restore();
}
/** side cutaway of a fingertip. cells = how many cells are out, push = forward motion */
function side(cx, cy, s, o = {}) {
  const t = o.t ?? 0, mat = o.mat ?? 0, cells = o.cells ?? 0, vis = o.vis ?? 0;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rr(-420, -150, 840, 320, 150); ctx.fillStyle = P.skin; ctx.fill(); outline(14);
  // nail plate lying on the skin, growing to the right
  rr(-230, -190, 640, 50, 22); ctx.fillStyle = P.nail; ctx.fill(); outline(10);
  // cuticle fold
  ctx.beginPath(); ctx.moveTo(-300, -150); ctx.quadraticCurveTo(-250, -215, -190, -150); ctx.fillStyle = P.skinD; ctx.fill(); outline(10);
  // matrix under the nail base (hidden part darker orange, visible lunula part light)
  ctx.beginPath(); ctx.ellipse(-190, -90, 120, 55, 0, 0, 7); ctx.fillStyle = mix(P.skinD, P.mat, mat); ctx.fill(); outline(8);
  ctx.beginPath(); ctx.ellipse(-110, -108, 46, 30, 0, 0, 7); ctx.fillStyle = mix(P.skinD, P.moon, vis); ctx.fill(); outline(6);
  for (let i = 0; i < 12; i++) { const u = ((t * 0.5 + i / 12) % 1); if (i / 12 >= cells) continue; const x = lerp(-240, 380, u), y = -160 + (u < 0.15 ? 60 * (1 - u / 0.15) : 0); ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fillStyle = P.cell; ctx.fill(); outline(5); }
  ctx.restore();
}
function mix(a, b, k) { const pa = hex(a), pb = hex(b); return `rgb(${Math.round(lerp(pa[0], pb[0], k))},${Math.round(lerp(pa[1], pb[1], k))},${Math.round(lerp(pa[2], pb[2], k))})`; }
function hex(c) { if (c.startsWith('rgb')) return c.match(/\d+/g).map(Number); return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); }
function tag(text, x, y, size, sc = 1, bgc = P.ink, fg = '#fff') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function crescent(cx, cy, r, ph = 0.5) { ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = P.moon; ctx.fill(); outline(10); ctx.beginPath(); ctx.arc(r * (0.25 + ph * 0.7), 0, r * 0.92, 0, 7); ctx.fillStyle = P.cream; ctx.fill(); ctx.restore(); }
function arrow(x0, y0, x1, y1, u, col = P.teal) { if (u <= 0) return; const x = lerp(x0, x1, u), y = lerp(y0, y1, u); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-18, -36); ctx.lineTo(-18, 36); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
/** row of five small nails (thumb first); size of the moon per finger */
function nails(cx, cy, s, sizes, t, shown = 1) {
  for (let i = 0; i < 5; i++) { const x = cx + (i - 2) * 172 * s, k = eo(seg(t, i * 0.08, 0.3 + i * 0.08)) * shown; if (k <= 0) continue;
    ctx.save(); ctx.translate(x, cy + (i === 0 ? 0 : -20 * (i === 2 ? 1 : 0.5))); ctx.scale(s * k, s * k); rr(-80, -150, 160, 300, 80); ctx.fillStyle = P.skin; ctx.fill(); outline(8);
    rr(-58, -110, 116, 170, 40); ctx.fillStyle = P.nail; ctx.fill(); outline(7); if (sizes[i] > 0) { ctx.beginPath(); ctx.ellipse(0, 60, 48 * sizes[i], 46 * sizes[i], 0, Math.PI, 0); ctx.fillStyle = P.moon; ctx.fill(); outline(5); } ctx.restore(); }
}

export function buildShots() {
  CAP.y = 1010; CAP.size = 120;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const W1 = (w, i) => Wd(w, i) - cut(i);

  { const st = cut(0), m = W1('moon', 0);
    add({ id: 'N01', at: st, cam: [540, 620], zoom: 0.08, note: 'big thumb, moon glows; crescent moon below',
      draw(lt, d, t) { bg(t); thumb(540, 500, 0.9, { glow: 0.5 + 0.5 * Math.sin(lt * 6) }); tag('LOOK HERE', 800, 800, 60, eob(seg(lt, 0.3, 0.6)), P.red);
        crescent(540, 1480, 190, 0.5 + 0.2 * Math.sin(lt * 2)); tag('A MOON?', 540, 1720, 70, eob(seg(lt, m, m + 0.3)), P.ink); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  { const st = cut(1), lu = W1('lunula', 1);
    add({ id: 'N02', at: st, cam: [540, 620], zoom: 0.07, note: 'moon phases, LUNULA and LITTLE MOON tags',
      draw(lt, d, t) { bg(t); thumb(540, 500, 0.85, { glow: 0.6, moon: 1 });
        for (let i = 0; i < 5; i++) crescent(190 + i * 175, 1400, 70, i * 0.22 - 0.05 + 0.1 * Math.sin(lt * 2 + i));
        tag('LUNULA', 540, 1560, 96, eob(seg(lt, lu, lu + 0.3)), P.red); tag('= LITTLE MOON', 540, 1730, 60, eob(seg(lt, lu + 0.7, lu + 1.0)), P.ink); } });
    cue(st, 'whoosh'); cue(st + lu, 'pop'); }

  { const st = cut(2), mx = W1('matrix', 2);
    add({ id: 'N03', at: st, cam: [540, 620], zoom: 0.07, note: 'cutaway: nail matrix under the nail base glows',
      draw(lt, d, t) { bg(t); thumb(540, 520, 0.8, { glow: 0.3 }); const k = eo(seg(lt, 0.2, mx)); side(540, 1480, 1.15, { t, mat: k, vis: 0 });
        tag('UNDER THE SKIN', 400, 1270, 70, eob(seg(lt, mx, mx + 0.3)), P.mat); } });
    cue(st, 'whoosh'); cue(st + mx, 'pop'); }

  { const st = cut(3), c = W1('cells', 3);
    add({ id: 'N04', at: st, cam: [540, 620], zoom: 0.07, note: 'cells pop out of the matrix',
      draw(lt, d, t) { bg(t); thumb(540, 520, 0.8, { glow: 0.3 }); side(540, 1480, 1.15, { t, mat: 1, cells: eo(seg(lt, 0.3, c + 0.5)) });
        tag('FRESH NAIL', 400, 1270, 70, eob(seg(lt, c, c + 0.3)), P.cell, P.ink); } });
    cue(st, 'whoosh'); cue(st + c, 'pop'); }

  { const st = cut(4), v = W1('see', 4);
    add({ id: 'N05', at: st, cam: [540, 620], zoom: 0.07, note: 'only the moon part of the matrix is visible',
      draw(lt, d, t) { bg(t); thumb(540, 520, 0.8, { glow: 0.5 + 0.5 * Math.sin(lt * 6) }); side(540, 1480, 1.15, { t, mat: 1, vis: eo(seg(lt, v - 0.2, v + 0.3)), cells: 0.5 });
        arrow(540, 900, 540, 1000, eo(seg(lt, 0.2, 0.6))); tag('YOU SEE THIS', 690, 1290, 60, eob(seg(lt, v, v + 0.3)), P.white, P.ink); } });
    cue(st, 'whoosh'); cue(st + v, 'ding', { gain: 0.5 }); }

  { const st = cut(5), p = W1('pushed', 5);
    add({ id: 'N06', at: st, cam: [540, 620], zoom: 0.07, note: 'cells move right along the nail, arrow forward',
      draw(lt, d, t) { bg(t); thumb(540, 520, 0.8, { glow: 0.3, grow: lt * 0.4 }); side(540, 1480, 1.15, { t: t * 1.6, mat: 1, vis: 1, cells: 1 });
        arrow(300, 1250, 820, 1250, eo(seg(lt, p, p + 0.7))); } });
    cue(st, 'whoosh'); cue(st + p, 'slide', { dur: 0.7, gain: 0.4 }); }

  { const st = cut(6), g = W1('grows', 6);
    add({ id: 'N07', at: st, cam: [540, 620], zoom: 0.07, note: 'nail ridges slide up away from the moon',
      draw(lt, d, t) { bg(t); thumb(540, 520, 0.95, { glow: 0.7, grow: lt * 0.8 }); arrow(860, 900, 860, 420, eo(seg(lt, g, g + 0.6)), P.teal);
        tag('GROWS OUT', 300, 330, 64, eob(seg(lt, g, g + 0.3)), P.teal); crescent(540, 1480, 170, 0.5); } });
    cue(st, 'whoosh'); cue(st + g, 'slide', { dur: 0.7, gain: 0.4 }); }

  { const st = cut(7), e = W1('every', 7);
    add({ id: 'N08', at: st, cam: [540, 620], zoom: 0.07, note: 'five nails each with a moon, some faint',
      draw(lt, d, t) { bg(t); nails(540, 560, 0.95, [1.0, 0.8, 0.7, 0.55, 0.3], lt); nails(540, 1420, 0.95, [0.4, 0.3, 0.3, 0.2, 0.1], lt - 0.3);
        tag('ALL TEN HAVE ONE', 540, 1760, 64, eob(seg(lt, e, e + 0.3)), P.ink); } });
    cue(st, 'whoosh'); cue(st + e, 'pop'); }

  { const st = cut(8), th = W1('thumbs', 8);
    add({ id: 'N09', at: st, cam: [540, 620], zoom: 0.07, note: 'hand nails, thumb moon biggest, pinky tiny',
      draw(lt, d, t) { bg(t); nails(540, 560, 0.95, [1.0, 0.75, 0.6, 0.4, 0.2], lt); const k = eo(seg(lt, th, th + 0.4)); tag('THUMB: BIGGEST', 340, 300, 56, eob(seg(lt, th, th + 0.3)), P.red);
        ctx.save(); ctx.globalAlpha = k; thumb(540, 1400, 0.55, { glow: 0.8 }); ctx.restore(); } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); }

  { const st = cut(9), f = W1('factory', 9);
    add({ id: 'N10', at: st, cam: [540, 620], zoom: 0.06, note: 'loop: thumb with glowing moon',
      draw(lt, d, t) { bg(t); thumb(540, 500, 0.95, { glow: 0.5 + 0.5 * Math.sin(lt * 6), grow: lt * 0.4 }); tag('LUNULA', 540, 1480, 100, eob(seg(lt, f, f + 0.3)), P.mat); } });
    cue(st, 'whoosh'); cue(st + f, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
