// WHY DO SCABS ITCH: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const PINK = '#F2A6B8', PUR = '#8A5AC8', RED = '#D62839', SK = '#E8B89A', SK2 = '#D9977A', FAT = '#F2D28B', SCAB = '#8A4B2E', BLUE = '#6FA8DC';
function brain(x, y, s, col = PINK) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(-40, 0, 90, col); circle(40, -10, 90, col); circle(0, 40, 80, col); ctx.lineWidth = 7; ctx.strokeStyle = '#C8718A'; ctx.beginPath(); ctx.arc(-40, 0, 60, 3.5, 5.3); ctx.stroke(); ctx.beginPath(); ctx.arc(45, -10, 60, 4.2, 6); ctx.stroke(); ctx.restore(); }
// skin cross-section with a V-shaped cut in the middle (open: 0..1 hides the cut when 0)
function skin(cut = 1, y0 = 560) { const x0 = 40, w = 1000; rr(x0, y0, w, 90, 10, SK); rr(x0, y0 + 90, w, 230, 10, SK2); rr(x0, y0 + 320, w, 160, 10, FAT);
  if (cut > 0) { ctx.beginPath(); ctx.moveTo(540 - 90 * cut, y0 - 4); ctx.lineTo(540 + 90 * cut, y0 - 4); ctx.lineTo(540 + 30 * cut, y0 + 190 * cut); ctx.lineTo(540 - 30 * cut, y0 + 190 * cut); ctx.closePath(); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = RED; ctx.stroke(); } }
function scab(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 150, 90, 0.15, 0, TAU); ctx.fillStyle = SCAB; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); circle(-50, -15, 18, '#6B3822'); circle(40, 20, 24, '#6B3822'); circle(70, -25, 14, '#A3603F'); ctx.restore(); }
function itch(x, y, t, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { const ox = (k - 1) * 90, wob = Math.sin(t * 18 + k) * 8; ctx.beginPath(); ctx.moveTo(x + ox - 25 + wob, y); ctx.lineTo(x + ox - 8 - wob, y - 40); ctx.lineTo(x + ox + 8 + wob, y); ctx.lineTo(x + ox + 25 - wob, y - 40); ctx.stroke(); } ctx.restore(); }
function dots(x, y, t, n, col, r = 16, spread = 200, a = 1) { ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < n; k++) { const u = (t * 0.5 + k / n) % 1, an = k * 2.4; circle(x + Math.cos(an) * spread * (0.3 + u * 0.7), y - u * 260 + Math.sin(an) * 40, r, col); } ctx.restore(); }
function hexa(x, y, r, col) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
function nerve(x1, y1, x2, y2, t, p = 1, col = C.cyan) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 14; const e = lerp(0, 1, p); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, e), lerp(y1, y2, e)); ctx.stroke(); const u = (t * 0.8) % 1; if (p >= 1) circle(lerp(x1, x2, u), lerp(y1, y2, u), 22, C.yellow); ctx.restore(); }
function cloth(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(s, s); rr(-130, -90, 260, 180, 24, BLUE); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-130, -90, 260, 180, 24); ctx.stroke(); circle(-50, 150, 14, C.cyan); circle(30, 175, 12, C.cyan); circle(80, 140, 14, C.cyan); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), sc = Wd('scab', 0) - st, it = Wd('itch', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'scab with itch squiggles',
      draw(lt, d, t) { fillAll(C.bg); rr(90, 520, 900, 560, 60, SK); scab(540, 800, 1.5, on(lt, 0.1)); itch(540, 640, t, on(lt, it)); P('SCAB ITCHES?', 540, 330, 80, C.yellow, C.ink, on(lt, sc)); } });
    cue(st, 'whoosh'); cue(st + it, 'boing', { gain: 0.5 }); }

  { const st = cut(1), rp = Wd('repair', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.07, note: 'cut in skin cross-section, repair signals rise',
      draw(lt, d, t) { fillAll(C.bg); skin(1); dots(540, 900, t + lt, 9, C.cyan, 16, 260, on(lt, rp - 0.2, 0.2)); P('REPAIR SIGNALS', 540, 330, 80, C.cyan, C.ink, on(lt, rp)); } });
    cue(st, 'whoosh'); cue(st + rp, 'pop', { gain: 0.5 }); }

  { const st = cut(2), hi = Wd('histamine', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.07, note: 'histamine hexagons around the cut',
      draw(lt, d, t) { fillAll(C.bg); skin(1); const a = on(lt, hi - 0.1, 0.25); for (let k = 0; k < 6; k++) { const x = 300 + k * 90 + Math.sin(t * 3 + k) * 14, y = 520 - (k % 3) * 70 + Math.cos(t * 4 + k) * 14; ctx.save(); ctx.translate(x, y); ctx.scale(a || 0.01, a || 0.01); hexa(0, 0, 36, C.yellow); ctx.restore(); }
        P('HISTAMINE', 540, 330, 100, C.yellow, C.ink, on(lt, hi)); } });
    cue(st, 'whoosh'); cue(st + hi, 'pop', { gain: 0.6 }); }

  { const st = cut(3), ne = Wd('nerves', 3) - st, it = Wd('itch', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.07, note: 'nerve from the wound up to the brain, itch burst',
      draw(lt, d, t) { fillAll(C.bg); const p = eio(seg(lt, ne, it - 0.2)); nerve(540, 1150, 540, 700, t, clamp(p, 0, 1)); ell(540, 1190, 160, 50, SK2); circle(540, 1150, 30, C.cyan);
        brain(540, 560, 1.1); if (lt > it) { K.burst(540, 560, 1.4, on(lt, it)); bigText('ITCH!', 540, 330, 120, C.yellow, C.ink, 0, on(lt, it)); }
        P('NERVES SEND ITCH', 540, 1450, 60, C.ink, C.white, on(lt, ne)); } });
    cue(st, 'whoosh'); cue(st + ne, 'pop', { gain: 0.5 }); cue(st + it, 'slam', { gain: 0.5 }); }

  { const st = cut(4), nv = Wd('nerve', 4) - st, gr = Wd('growing', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.07, note: 'new nerve endings sprout in the skin',
      draw(lt, d, t) { fillAll(C.bg); skin(0.5); const g = eio(seg(lt, gr - 0.4, gr + 1.4)); ctx.save(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let k = 0; k < 5; k++) { const x = 220 + k * 150, h = 40 + g * (140 + (k % 2) * 50); ctx.beginPath(); ctx.moveTo(x, 1000); ctx.quadraticCurveTo(x + 30, 1000 - h * 0.5, x + (k % 2 ? 40 : -40), 1000 - h); ctx.stroke(); circle(x + (k % 2 ? 40 : -40), 1000 - h, 12, C.yellow); } ctx.restore();
        P('NERVES REGROW', 540, 330, 80, C.cyan, C.ink, on(lt, nv)); } });
    cue(st, 'whoosh'); cue(st + nv, 'pop', { gain: 0.5 }); cue(st + gr, 'sparkle', { dur: 0.8, gain: 0.4 }); }

  { const st = cut(5), dr = Wd('dry', 5) - st, wo = Wd('worse', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 850], zoom: 0.07, note: 'dry cracked skin patch, worse arrow',
      draw(lt, d, t) { fillAll(C.bg); rr(90, 520, 900, 620, 60, '#E3C2A8'); ctx.strokeStyle = '#B98966'; ctx.lineWidth = 7; ctx.lineCap = 'round'; const cr = clamp((lt - dr) / 0.6, 0, 1); [[200, 640, 360, 760, 330, 900], [540, 600, 600, 760, 520, 960], [860, 640, 760, 800, 840, 1000], [300, 1000, 460, 1060, 620, 1040], [700, 900, 800, 960, 900, 940]].forEach((p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(lerp(p[0], p[2], cr), lerp(p[1], p[3], cr)); ctx.lineTo(lerp(p[2], p[4], cr), lerp(p[3], p[5], cr)); ctx.stroke(); }); scab(540, 830, 1.1); itch(540, 700, t, on(lt, wo));
        P('DRY SKIN', 540, 330, 90, C.yellow, C.ink, on(lt, dr)); } });
    cue(st, 'whoosh'); cue(st + dr, 'pop', { gain: 0.5 }); cue(st + wo, 'boing', { gain: 0.4 }); }

  { const st = cut(6), sc = Wd('scientists', 6) - st, ag = Wd('agree', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.07, note: 'brain and a big question mark',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 760, 1.7); const q = on(lt, sc + 0.2); if (q) { ctx.save(); ctx.translate(540, 760); ctx.scale(q, q); ctx.rotate(Math.sin(t * 3) * 0.08); bigText('?', 0, 0, 300, C.yellow, C.ink); ctx.restore(); }
        P('SCIENTISTS: NOT SURE', 540, 330, 62, PUR, C.white, on(lt, sc)); P('NO FULL ANSWER YET', 540, 1130, 56, C.ink, C.white, on(lt, ag)); } });
    cue(st, 'whoosh'); cue(st + sc, 'pop', { gain: 0.5 }); cue(st + ag, 'scratch', { gain: 0.5 }); }

  { const st = cut(7), sr = Wd('scratching', 7) - st, co = Wd('cool', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 850], zoom: 0.07, note: 'red X on scratching, cool cloth',
      draw(lt, d, t) { fillAll(C.bg); rr(90, 520, 900, 560, 60, SK); scab(380, 800, 1.1); itch(380, 660, t, on(lt, 0.05)); if (lt > sr) K.redX(380, 800, lerp(1.9, 1, eo(seg(lt, sr, sr + 0.2))), 1);
        const c = on(lt, co); if (c) cloth(780, 820, 1.2 * c, c);
        P("DON'T SCRATCH", 540, 330, 80, RED, C.white, on(lt, sr)); P('COOL CLOTH', 540, 1180, 60, BLUE, C.white, on(lt, co)); } });
    cue(st, 'whoosh'); cue(st + sr + 0.1, 'slam', { gain: 0.6 }); cue(st + co, 'pop', { gain: 0.5 }); }

  { const st = cut(8), he = Wd('healing', 8) - st, ev = Wd('ever', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at the viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, ev, ev + 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: p > 0.7 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P("THAT'S HEALING", 540, 330, 70, C.yellow, C.ink, on(lt, he)); } });
    cue(st, 'whoosh'); cue(st + he, 'sparkle', { dur: 0.6, gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
