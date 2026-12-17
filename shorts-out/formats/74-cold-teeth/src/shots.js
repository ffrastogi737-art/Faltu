// WHY TEETH HURT FROM COLD: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', PINK = '#F2A6B8', BLUE = '#6FA8DC', GREEN = '#3E8E5A', ORG = '#F29B38', ICE = '#BDEBFA', DENT = '#F2D79A';
const toothPath = (k = 1) => { ctx.beginPath(); ctx.moveTo(-170 * k, -60 * k); ctx.bezierCurveTo(-190 * k, -250 * k, -80 * k, -280 * k, 0, -240 * k); ctx.bezierCurveTo(80 * k, -280 * k, 190 * k, -250 * k, 170 * k, -60 * k); ctx.bezierCurveTo(160 * k, 40 * k, 120 * k, 120 * k, 100 * k, 250 * k); ctx.bezierCurveTo(80 * k, 250 * k, 50 * k, 150 * k, 0, 60 * k); ctx.bezierCurveTo(-50 * k, 150 * k, -80 * k, 250 * k, -100 * k, 250 * k); ctx.bezierCurveTo(-120 * k, 120 * k, -160 * k, 40 * k, -170 * k, -60 * k); ctx.closePath(); };
// tooth cross-section. o: worn (0..1 enamel notch on top), tubes (0..1 show), fluid (0..1 fluid level), t (time), plug (0..1), zap (0..1)
function tooth(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  toothPath(1); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); toothPath(0.84); ctx.fillStyle = DENT; ctx.fill(); ctx.clip();
  // pulp + nerve
  ell(0, -10, 55, 70, PINK); ctx.strokeStyle = '#D9798F'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 40); ctx.lineTo(-30, 230); ctx.moveTo(14, 40); ctx.lineTo(30, 230); ctx.stroke();
  if ((o.tubes ?? 0) > 0) {
    ctx.globalAlpha = o.tubes;
    for (let k = -6; k <= 6; k++) {
      const x0 = k * 8, y0 = -55, x1 = k * 24, y1 = -205 + Math.abs(k) * 4;
      ctx.strokeStyle = '#B9905A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      const lv = o.fluid ?? 0;
      if (lv > 0) { ctx.strokeStyle = '#4FD1E8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, lv), lerp(y0, y1, lv)); ctx.stroke();
        const u = ((o.t ?? 0) * 0.8 + k * 0.13) % 1; const uu = (u + 1) % 1 * lv; circle(lerp(x0, x1, uu), lerp(y0, y1, uu), 6, C.white); }
      if ((o.plug ?? 0) > 0) circle(x1 * 0.93, y1 * 0.93 + 4, 11 * o.plug, GREEN);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if ((o.worn ?? 0) > 0) { // enamel worn away on top: dentin shows
    ctx.save(); toothPath(1); ctx.clip(); ell(0, -250, 150 * o.worn, 70 * o.worn + 1, DENT); ctx.restore();
    if ((o.tubes ?? 0) > 0 && o.worn > 0.5) { ctx.save(); ctx.globalAlpha = Math.min(o.tubes, 1); ctx.strokeStyle = '#B9905A'; ctx.lineWidth = 6; for (let k = -5; k <= 5; k++) { ctx.beginPath(); ctx.moveTo(k * 24, -190); ctx.lineTo(k * 24, -240 + Math.abs(k) * 5); ctx.stroke(); } ctx.restore(); }
  }
  ctx.restore();
}
function cup(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, -150); ctx.lineTo(70, -300); ctx.lineTo(150, -300); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-110, -140); ctx.lineTo(110, -140); ctx.lineTo(80, 150); ctx.lineTo(-80, 150); ctx.closePath(); ctx.fillStyle = '#9FD8F0'; ctx.fill(); ctx.stroke();
  for (const [a, b, r] of [[-40, -90, 12], [30, -70, -8], [-10, -20, 6], [50, 20, -14], [-50, 40, 10]]) { ctx.save(); ctx.translate(a, b + Math.sin(t * 2 + a) * 4); ctx.rotate(r * 0.02 * 3); rr(-30, -30, 60, 60, 10, ICE); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.stroke(); ctx.restore(); }
  rr(-120, -158, 240, 24, 8, C.white); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-120, -158, 240, 24, 8); ctx.stroke();
  ctx.restore();
}
function snow(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#4FD1E8'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-40 * s, 0); ctx.lineTo(40 * s, 0); ctx.stroke(); } ctx.restore(); }
function bolt(x, y, s, col = C.yellow) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(30, -150); ctx.lineTo(-60, 10); ctx.lineTo(-5, 10); ctx.lineTo(-30, 150); ctx.lineTo(70, -30); ctx.lineTo(15, -30); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
function paste(x, y, s, sq = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.9); ctx.scale(s, s); rr(-60, -150, 120, 300, 18, GREEN); rr(-60, 130, 120, 30, 6, C.white); rr(-24, -190, 48, 46, 8, C.white); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-60, -150, 120, 300, 18); ctx.stroke(); if (sq > 0) ell(0, -215 - sq * 14, 30, 16 + sq * 26, C.white); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), te = Wd('teeth', 0) - st, ic = Wd('ice', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero with iced drink winces',
      draw(lt, d, t) { K.room(); const c = lt > ic + 0.5;
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: c ? 'wide' : 'n', mouth: c ? 'o' : 'smile', brow: c ? 0.6 : 0.1 });
        cup(870, 1040, 1.0, t); if (c) { snow(160, 560, 1.3); snow(900, 560, 1); }
        P('TEETH', 280, 330, 76, ORG, C.ink, on(lt, te)); if (lt > ic - 0.1) P('ICE COLD', 780, 330, 70, BLUE, C.white, on(lt, ic - 0.1)); } });
    cue(st, 'whoosh'); cue(st + te, 'pop', { gain: 0.5 }); cue(st + ic, 'pop', { gain: 0.5 }); }

  { const st = cut(1), en = Wd('enamel', 1) - st, dn = Wd('dentin', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.06, note: 'tooth cutaway: enamel, dentin',
      draw(lt, d, t) { fillAll(C.bg); tooth(540, 920, 1.8);
        P('HARD ENAMEL', 540, 300, 74, C.white, C.ink, on(lt, en)); if (lt > dn - 0.2) P('SOFT DENTIN', 540, 430, 66, DENT, C.ink, on(lt, dn - 0.2)); } });
    cue(st, 'whoosh'); cue(st + en, 'pop', { gain: 0.5 }); cue(st + dn, 'pop', { gain: 0.5 }); }

  { const st = cut(2), tn = Wd('tiny', 2) - st, nv = Wd('nerve', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.08, note: 'tubes to the nerve',
      draw(lt, d, t) { fillAll(C.bg); tooth(540, 920, 1.8, { tubes: clamp(lt / 0.5, 0, 1) });
        P('TINY TUBES', 540, 300, 78, C.yellow, C.ink, on(lt, tn)); if (lt > nv - 0.2) { P('TO THE NERVE', 540, 430, 62, PINK, C.ink, on(lt, nv - 0.2)); } } });
    cue(st, 'whoosh'); cue(st + tn, 'pop', { gain: 0.5 }); cue(st + nv, 'tock', { gain: 0.5 }); }

  { const st = cut(3), wr = Wd('wears', 3) - st, ex = Wd('exposed', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 880], zoom: 0.08, note: 'enamel wears, tubes exposed',
      draw(lt, d, t) { fillAll(C.bg); tooth(540, 920, 1.8, { tubes: 1, worn: eo(seg(lt, wr, wr + 0.8)) });
        P('ENAMEL WEARS', 540, 300, 70, ORG, C.ink, on(lt, wr)); if (lt > ex - 0.2) { P('TUBES EXPOSED', 540, 430, 62, RED, C.white, on(lt, ex - 0.2)); K.warning(850, 520, 1.0); } } });
    cue(st, 'whoosh'); cue(st + wr, 'pop', { gain: 0.5 }); cue(st + ex, 'slam', { gain: 0.4 }); }

  { const st = cut(4), cd = Wd('cold', 4) - st, fl = Wd('fluid', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.08, note: 'cold hits, fluid shrinks',
      draw(lt, d, t) { fillAll(C.bg); const cc = eo(seg(lt, cd, cd + 0.5)); tooth(540, 960, 1.8, { tubes: 1, worn: 1, fluid: lerp(0.95, 0.5, eio(seg(lt, fl, fl + 1.2))), t });
        if (lt > cd - 0.1) { cup(190, lerp(-200, 560, eob(seg(lt, cd - 0.1, cd + 0.45))), 0.8, t); snow(540, 560, 1.1 * cc); }
        P('COLD DRINK', 540, 300, 74, BLUE, C.white, on(lt, cd)); if (lt > fl - 0.2) P('FLUID MOVES', 540, 430, 62, '#4FD1E8', C.ink, on(lt, fl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + cd, 'pop', { gain: 0.5 }); cue(st + fl, 'tock', { gain: 0.5 }); }

  { const st = cut(5), nr = Wd('nerves', 5) - st, sh = Wd('sharp', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.1, note: 'nerve fires a zap',
      draw(lt, d, t) { fillAll(C.bg); tooth(540, 960, 1.8, { tubes: 1, worn: 1, fluid: 0.5, t });
        if (lt > sh - 0.1) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 30); K.burst(540, 940, 4, 1); ctx.restore(); bolt(540, 940, lerp(0.6, 1.4, eob(seg(lt, sh - 0.1, sh + 0.25)))); }
        P('NERVES FEEL IT', 540, 300, 66, PINK, C.ink, on(lt, nr)); if (lt > sh - 0.2) P('SHARP ZAP', 540, 430, 76, C.yellow, C.ink, on(lt, sh - 0.2)); } });
    cue(st, 'whoosh'); cue(st + nr, 'pop', { gain: 0.5 }); cue(st + sh, 'slam', { gain: 0.45 }); }

  { const st = cut(6), db = Wd('debate', 6) - st, ld = Wd('leading', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.07, note: 'still debated question mark',
      draw(lt, d, t) { fillAll(C.bg); tooth(540, 960, 1.5, { tubes: 1, worn: 1, fluid: 0.7, t }); const a = on(lt, db);
        bigText('?', 160, 760 + Math.sin(t * 3) * 14, 260, C.yellow, -0.2, a); bigText('?', 920, 1000 + Math.sin(t * 3 + 1) * 14, 220, C.yellow, 0.2, a);
        P('STILL DEBATED', 540, 300, 70, ORG, C.ink, on(lt, db)); if (lt > ld - 0.2) P('LEADING THEORY', 540, 430, 62, C.yellow, C.ink, on(lt, ld - 0.2)); } });
    cue(st, 'whoosh'); cue(st + db, 'boing', { gain: 0.4 }); cue(st + ld, 'pop', { gain: 0.5 }); }

  { const st = cut(7), tp = Wd('toothpaste', 7) - st, bl = Wd('blocking', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 880], zoom: 0.07, note: 'toothpaste plugs the tubes',
      draw(lt, d, t) { fillAll(C.bg); const pl = eo(seg(lt, bl, bl + 0.7)); tooth(540, 960, 1.8, { tubes: 1, worn: 1, plug: pl });
        paste(880, lerp(1500, 620, eob(seg(lt, tp, tp + 0.5))), 1.0, seg(lt, tp + 0.4, bl));
        P('SENSITIVE PASTE', 540, 300, 64, GREEN, C.white, on(lt, tp)); if (lt > bl - 0.2) P('BLOCKS THE TUBES', 540, 430, 62, C.yellow, C.ink, on(lt, bl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + tp, 'pop', { gain: 0.5 }); cue(st + bl, 'sparkle', { gain: 0.4 }); }

  { const st = cut(8), cd = Wd('cold', 8) - st, ht = Wd('hot', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero grins, cold or hot',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('COLD?', 270, 330, 84, BLUE, C.white, on(lt, cd)); P('HOT?', 810, 330, 84, RED, C.white, on(lt, ht)); } });
    cue(st, 'whoosh'); cue(st + cd, 'pop', { gain: 0.5 }); cue(st + ht, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
