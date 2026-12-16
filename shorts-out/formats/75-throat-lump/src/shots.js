// WHY YOU GET A LUMP IN YOUR THROAT: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', PINK = '#F2A6B8', DPINK = '#D9798F', BLUE = '#6FA8DC', GREEN = '#3E8E5A', ORG = '#F29B38', CHAN = '#8E3B4E';
// throat cutaway: open 0..1 (vocal fold gap), lump 0..1 alpha, food 0..1 (swallow ball position)
function throat(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-190, -420, 380, 840, 150, PINK); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-190, -420, 380, 840, 150); ctx.stroke();
  rr(-120, -380, 240, 760, 110, CHAN);
  const g = lerp(14, 110, o.open ?? 0.5);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 120, -60); ctx.quadraticCurveTo(sd * (g + 20), -40, sd * g, 0); ctx.quadraticCurveTo(sd * (g + 20), 40, sd * 120, 60); ctx.closePath(); ctx.fillStyle = DPINK; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); }
  if ((o.food ?? -1) >= 0) { circle(0, lerp(-340, 340, o.food), 50, ORG); }
  if ((o.lump ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.lump; circle(0, -150 + Math.sin((o.t ?? 0) * 6) * 8, 62, RED); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, -150 + Math.sin((o.t ?? 0) * 6) * 8, 62, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), th = Wd('throat', 0) - st, sd = Wd('sad', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'sad hero, lump marker at throat',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'flat', brow: 0.7, frown: true });
        if (lt > th) { ctx.save(); ctx.globalAlpha = 0.9; circle(540, 905, 34 * on(lt, th), RED); ctx.restore(); }
        P('LUMP IN THROAT?', 540, 330, 66, ORG, C.ink, on(lt, th - 0.4)); if (lt > sd - 0.1) P('SAD', 540, 460, 80, BLUE, C.white, on(lt, sd - 0.1)); } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 }); cue(st + sd, 'pop', { gain: 0.5 }); }

  { const st = cut(1), rl = Wd('real', 1) - st, sk = Wd('stuck', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.07, note: 'throat cutaway, lump crossed out',
      draw(lt, d, t) { fillAll(C.bg); throat(540, 960, 1.15, { open: 0.5, lump: 1 - eo(seg(lt, rl + 0.3, rl + 0.6)), t });
        if (lt > rl + 0.25) K.redX(540, 810, lerp(2.2, 1.2, eo(seg(lt, rl + 0.25, rl + 0.5))), 1);
        P('NO REAL LUMP', 540, 300, 70, RED, C.white, on(lt, rl - 0.2)); if (lt > sk - 0.1) P('NOTHING STUCK', 540, 430, 62, C.yellow, C.ink, on(lt, sk - 0.1)); } });
    cue(st, 'whoosh'); cue(st + rl, 'pop', { gain: 0.5 }); cue(st + rl + 0.25, 'slam', { gain: 0.4 }); }

  { const st = cut(2), ss = Wd('stress', 2) - st, ai = Wd('air', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.07, note: 'heart races, wants air',
      draw(lt, d, t) { fillAll(C.bg); K.heart(540, 900, 2.0, Math.abs(Math.sin(t * 7)));
        if (lt > ai - 0.1) for (let k = 0; k < 3; k++) K.arrow(150 + k * 0, 1150 + k * 110 - 150, 220, 0, Math.min(1, on(lt, ai - 0.1 + k * 0.1)));
        P('STRESS MODE', 540, 300, 74, RED, C.white, on(lt, ss)); if (lt > ai - 0.2) P('WANTS MORE AIR', 540, 430, 62, BLUE, C.white, on(lt, ai - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ss, 'slam', { gain: 0.4 }); cue(st + ai, 'pop', { gain: 0.5 }); }

  { const st = cut(3), gl = Wd('glottis', 3) - st, wd = Wd('wide', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 880], zoom: 0.07, note: 'glottis opens wide',
      draw(lt, d, t) { fillAll(C.bg); throat(540, 960, 1.15, { open: lerp(0.3, 1, eio(seg(lt, wd - 0.3, wd + 0.6))) });
        K.arrow(150, 960, 140, Math.PI, on(lt, wd)); K.arrow(930, 960, 140, 0, on(lt, wd));
        P('THE GLOTTIS', 540, 300, 74, C.yellow, C.ink, on(lt, gl)); if (lt > wd - 0.2) P('OPENS WIDE', 540, 430, 66, GREEN, C.white, on(lt, wd - 0.2)); } });
    cue(st, 'whoosh'); cue(st + gl, 'pop', { gain: 0.5 }); cue(st + wd, 'boing', { gain: 0.4 }); }

  { const st = cut(4), sw = Wd('swallow', 4) - st, cl = Wd('close', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.07, note: 'swallow, muscles close the opening',
      draw(lt, d, t) { fillAll(C.bg); const f = clamp((lt - sw) / 0.9, 0, 1); throat(540, 960, 1.15, { open: lt > cl - 0.1 ? lerp(1, 0.1, eo(seg(lt, cl - 0.1, cl + 0.3))) : 1, food: lt > sw ? f : -1 });
        if (lt > cl) { K.arrow(150, 960, 140, 0, on(lt, cl)); K.arrow(930, 960, 140, Math.PI, on(lt, cl)); }
        P('YOU SWALLOW', 540, 300, 70, ORG, C.ink, on(lt, sw)); if (lt > cl - 0.2) P('MUSCLES CLOSE IT', 540, 430, 60, RED, C.white, on(lt, cl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sw, 'gulp', { gain: 0.5 }); cue(st + cl, 'pop', { gain: 0.5 }); }

  { const st = cut(5), fg = Wd('pulling', 5) - st, lm = Wd('lump', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.09, note: 'muscles tug of war, lump feeling',
      draw(lt, d, t) { fillAll(C.bg); const sh = Math.sin(t * 20) * 6; throat(540 + sh, 960, 1.15, { open: 0.5 + 0.2 * Math.sin(t * 10), lump: on(lt, lm) > 0 ? 1 : 0, t });
        K.arrow(130, 900, 160, 0, 1); K.arrow(950, 900, 160, Math.PI, 1); K.arrow(130, 1020, 160, Math.PI, 1); K.arrow(950, 1020, 160, 0, 1);
        P('MUSCLES FIGHT', 540, 300, 70, RED, C.white, on(lt, fg)); if (lt > lm - 0.3) P('FEELS LIKE A LUMP', 540, 430, 58, C.yellow, C.ink, on(lt, lm - 0.3)); } });
    cue(st, 'whoosh'); cue(st + fg, 'slam', { gain: 0.4 }); cue(st + lm, 'pop', { gain: 0.5 }); }

  { const st = cut(6), gb = Wd('globus', 6) - st, sn = Wd('sensation', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.07, note: 'globus sensation card',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, gb); ctx.save(); ctx.translate(540, 880); ctx.scale(Math.min(a, 1.15), Math.min(a, 1.15)); rr(-420, -150, 840, 300, 40, C.yellow); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-420, -150, 840, 300, 40); ctx.stroke(); ctx.restore();
        bigText('GLOBUS', 540, 840, 150, C.white, 0, a); bigText('SENSATION', 540, 970, 110, C.white, 0, on(lt, sn));
        bigText('?', 150, 560 + Math.sin(t * 3) * 14, 200, C.yellow, -0.2, on(lt, Wd('debated', 6) - st)); bigText('?', 940, 1240 + Math.sin(t * 3 + 1) * 14, 200, C.yellow, 0.2, on(lt, Wd('debated', 6) - st));
        P('STILL DEBATED', 540, 330, 66, ORG, C.ink, on(lt, Wd('exact', 6) - st)); } });
    cue(st, 'whoosh'); cue(st + gb, 'pop', { gain: 0.5 }); cue(st + sn, 'pop', { gain: 0.5 }); }

  { const st = cut(7), hm = Wd('harmless', 7) - st, fd = Wd('fades', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 880], zoom: 0.07, note: 'lump fades',
      draw(lt, d, t) { fillAll(C.bg); throat(540, 960, 1.15, { open: 0.5, lump: 1 - eo(seg(lt, fd - 0.2, fd + 0.8)), t });
        if (lt > hm) { ctx.save(); ctx.globalAlpha = on(lt, hm); K.heart(180, 1250, 0.8, 0.3); ctx.restore(); }
        P('HARMLESS', 540, 300, 76, GREEN, C.white, on(lt, hm)); if (lt > fd - 0.2) P('IT FADES', 540, 430, 66, C.yellow, C.ink, on(lt, fd - 0.2)); } });
    cue(st, 'whoosh'); cue(st + hm, 'pop', { gain: 0.5 }); cue(st + fd, 'sparkle', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(8), lt2 = Wd('last', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('LAST TIME?', 540, 330, 84, C.yellow, C.ink, on(lt, lt2)); } });
    cue(st, 'whoosh'); cue(st + lt2, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
