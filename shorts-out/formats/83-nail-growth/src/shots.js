// WHY DO YOU FINGERNAILS FASTER THAN TOENAILS: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', BLUE = '#6FA8DC', ORG = '#F29B38', DROP = '#5BC0EB', NIGHT = '#27305A';

function finger(x, y, s, grow = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-60, 0, 120, 300, 60, C.skin); rr(-46, -34 - grow * 60, 92, 100 + grow * 60, 26, '#FBE3EA'); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-46, -34 - grow * 60, 92, 100 + grow * 60, 26); ctx.stroke(); ctx.restore(); }
function toe(x, y, s, grow = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 120, 120, 110, C.skin); rr(-50, -10 - grow * 30, 100, 80 + grow * 30, 30, '#FBE3EA'); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-50, -10 - grow * 30, 100, 80 + grow * 30, 30); ctx.stroke(); ctx.restore(); }
function bar(x, y, w, h, frac, col, lab) { rr(x, y, w, h, 24, '#D8D8E0'); rr(x, y, Math.max(h, w * frac), h, 24, col); bigText(lab, x + w / 2, y + h / 2, 56, C.white, 0, 1); }
function drop(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; circle(x, y, 28 * s, DROP); ctx.restore(); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), fa = Wd('faster', 0) - st, tn = Wd('toenails', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'finger vs toe',
      draw(lt, d, t) { fillAll(C.bg); finger(300, 800, 1.7, eo(seg(lt, fa, fa + 1.5))); toe(790, 900, 1.5, eo(seg(lt, fa, fa + 1.5)) * 0.4); P('VS', 545, 1000, 80, RED, C.white, 1);
        P('FINGERNAILS FASTER', 540, 270, 62, C.yellow, C.ink, on(lt, 0.1)); P('THAN TOENAILS?', 540, 400, 72, RED, C.white, on(lt, tn - 0.2)); } });
    cue(st, 'whoosh'); cue(st + fa, 'pop', { gain: 0.5 }); cue(st + tn, 'pop', { gain: 0.5 }); }

  { const st = cut(1), mm = Wd('millimeters', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'fingernail bar 3.5',
      draw(lt, d, t) { fillAll(C.bg); finger(540, 480, 1.4, eo(seg(lt, 0.3, 2.5))); bar(120, 1120, 840, 130, eo(seg(lt, 0.4, mm + 0.3)), ORG, '3.5 MM / MONTH');
        P('FINGERNAILS', 540, 270, 70, ORG, C.ink, on(lt, 0.1)); if (lt > mm - 0.4) P('ONE STUDY', 540, 400, 66, C.yellow, C.ink, on(lt, mm - 0.4)); } });
    cue(st, 'whoosh'); cue(st + mm, 'ding', { gain: 0.4 }); }

  { const st = cut(2), pt = Wd('point', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.08, note: 'toenail bar 1.6',
      draw(lt, d, t) { fillAll(C.bg); toe(540, 560, 1.5, eo(seg(lt, 0.3, 2.0)) * 0.4); bar(120, 1120, 840, 130, 0.46 * eo(seg(lt, 0.3, pt + 0.3)), BLUE, '1.6 MM / MONTH');
        P('TOENAILS', 540, 270, 72, BLUE, C.white, on(lt, 0.1)); if (lt > pt - 0.4) P('ONLY 1.6 MM', 540, 400, 70, RED, C.white, on(lt, pt - 0.4)); } });
    cue(st, 'whoosh'); cue(st + pt, 'plop', { gain: 0.5 }); }

  { const st = cut(3), tw = Wd('twice', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'two bars side by side 2x',
      draw(lt, d, t) { fillAll(C.bg); bar(120, 640, 840, 130, 1, ORG, 'FINGER 3.5'); bar(120, 820, 840, 130, 0.46 * eo(seg(lt, 0.2, 1.0)) + 0.0, BLUE, 'TOE 1.6');
        bigText('2x', 540, 1200, 220, RED, 0, on(lt, tw - 0.1));
        P('ROUGHLY TWICE', 540, 270, 70, C.yellow, C.ink, on(lt, tw - 0.2)); P('AS FAST', 540, 400, 76, RED, C.white, on(lt, tw + 0.2)); } });
    cue(st, 'whoosh'); cue(st + tw, 'slam', { gain: 0.35 }); }

  { const st = cut(4), ns = Wd('sure', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.08, note: 'big question mark',
      draw(lt, d, t) { fillAll(C.bg); bigText('?', 540, 900, 520, RED, 0, on(lt, 0.1)); finger(230, 1250, 0.7, 0); toe(850, 1300, 0.7, 0);
        P('SCIENTISTS', 540, 270, 70, ORG, C.ink, on(lt, 0.1)); P('NOT SURE WHY', 540, 400, 72, RED, C.white, on(lt, ns - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ns, 'pop', { gain: 0.5 }); }

  { const st = cut(5), id = Wd('idea', 5) - st, wk = Wd('work', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'hand works, nail grows',
      draw(lt, d, t) { fillAll(C.bg); finger(540 + Math.sin(t * 9) * 12 * (lt > wk ? 1 : 0), 800, 1.9, eo(seg(lt, wk, wk + 2)));
        P('ONE IDEA', 540, 270, 72, C.yellow, C.ink, on(lt, id - 0.2)); if (lt > wk - 0.3) P('HANDS WORK HARDER', 540, 400, 62, ORG, C.ink, on(lt, wk - 0.3)); } });
    cue(st, 'whoosh'); cue(st + id, 'pop', { gain: 0.5 }); cue(st + wk, 'ding', { gain: 0.4 }); }

  { const st = cut(6), bl = Wd('blood', 6) - st, cd = Wd('cold', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.08, note: 'blood drops flow up the finger, cold slows',
      draw(lt, d, t) { fillAll(C.bg); finger(540, 780, 1.9, 0.3); for (let k = 0; k < 5; k++) { const u = (t * 0.7 + k / 5) % 1; drop(540, lerp(1500, 840, u), 1.2, on(lt, bl - 0.2) * Math.sin(u * Math.PI)); }
        P('ANOTHER IDEA', 540, 270, 68, ORG, C.ink, on(lt, 0.1)); P('MORE BLOOD FLOW', 540, 400, 66, RED, C.white, on(lt, bl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + bl, 'plop', { gain: 0.5 }); cue(st + cd, 'pop', { gain: 0.4 }); }

  { const st = cut(7), ca = Wd('cut', 7) - st, bw = Wd('below', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('WHICH NAILS', 540, 270, 70, C.yellow, C.ink, on(lt, 0.1)); P('CUT MORE?', 540, 400, 76, RED, C.white, on(lt, ca - 0.2)); } });
    cue(st, 'whoosh'); cue(st + bw, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
