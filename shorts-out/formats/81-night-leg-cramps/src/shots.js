// WHY DO YOU GET LEG CRAMPS AT NIGHT: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', BLUE = '#6FA8DC', ORG = '#F29B38', DROP = '#5BC0EB', NIGHT = '#27305A';
function bed(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-330, 20, 660, 60, 14, '#8A5A3C'); rr(-330, 80, 30, 80, 6, '#8A5A3C'); rr(300, 80, 30, 80, 6, '#8A5A3C'); rr(-310, -40, 620, 80, 30, '#EDEDF2'); rr(-310, -10, 360, 70, 26, '#6FA8DC'); rr(-300, -70, 150, 60, 28, '#FFFFFF'); ctx.restore(); }
function sleeper(x, y, s, z, t) { bed(x, y, s); ctx.save(); ctx.translate(x - 210 * s, y - 100 * s); circle(0, 0, 62 * s, C.skin); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(-18 * s, -4, 12 * s, 0.2, Math.PI - 0.2); ctx.arc(22 * s, -4, 12 * s, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
  for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; ctx.globalAlpha = z * Math.sin(u * Math.PI); bigText('Z', x - 120 * s + k * 50 * s, y - 220 * s - u * 200, 70 + k * 18, C.ink, 0, 1); } ctx.globalAlpha = 1; }

function leg(x, y, s, cr, t, foot = 0) { // vertical leg, knee at top, foot at bottom; cr 0..1 cramp, foot = flex angle
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const col = cr > 0 ? '#E8806E' : C.skin;
  rr(-60, -330, 120, 330, 50, C.skin);
  ctx.save(); ctx.translate(Math.sin(t * 40) * 3 * cr, 0); ell(0, -40, 95 + 25 * cr, 130 + 20 * cr, col); ctx.restore();
  rr(-45, 40, 90, 260, 40, C.skin);
  ctx.save(); ctx.translate(0, 300); ctx.rotate(-foot * 0.7); ell(-35, 20, 90, 40, '#4A6FA5'); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
  ctx.restore();
  if (cr > 0.2) { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ctx.save(); ctx.globalAlpha = 0.9 * cr; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 170 * s, y - 40 * s + Math.sin(a) * 190 * s); ctx.lineTo(x + Math.cos(a) * 215 * s, y - 40 * s + Math.sin(a) * 240 * s); ctx.stroke(); ctx.restore(); } }
}
function nerve(x, y, s, t, act) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = ORG; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-250, -140); ctx.bezierCurveTo(-100, -240, 80, 60, 250, -60); ctx.stroke(); for (let k = 0; k < 3; k++) { const u = (t * 1.3 + k / 3) % 1; ctx.globalAlpha = act * Math.sin(u * Math.PI); circle(lerp(-250, 250, u), lerp(-140, -60, u) + Math.sin(u * 9) * 60, 22, C.yellow); } ctx.globalAlpha = 1; ctx.restore(); }
function drop(x, y, s, a) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -120); ctx.bezierCurveTo(90, -10, 80, 80, 0, 80); ctx.bezierCurveTo(-80, 80, -90, -10, 0, -120); ctx.fillStyle = DROP; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), lg = Wd('leg', 0) - st, ni = Wd('night', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'night room, cramped leg',
      draw(lt, d, t) { fillAll(NIGHT); circle(840, 480, 90, '#F5E9B8'); leg(540, 800, 1.35, eo(seg(lt, lg, lg + 0.4)), t);
        P('LEG CRAMPS', 540, 270, 76, RED, C.white, on(lt, lg - 0.2)); if (lt > ni - 0.2) P('AT NIGHT', 540, 400, 76, C.yellow, C.ink, on(lt, ni - 0.2)); } });
    cue(st, 'whoosh'); cue(st + lg, 'pop', { gain: 0.5 }); cue(st + ni, 'boing', { gain: 0.4 }); }

  { const st = cut(1), ca = Wd('calf', 1) - st, ti = Wd('tight', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 960], zoom: 0.1, note: 'calf swells red',
      draw(lt, d, t) { fillAll(C.bg); leg(540, 830, 1.4, eo(seg(lt, ti - 0.1, ti + 0.3)), t);
        if (lt > ca) { const a = Math.min(on(lt, ca), 1); ctx.save(); ctx.globalAlpha = a; K.arrow(860, 760, 150, 2.4, 1); ctx.restore(); }
        P('A CALF MUSCLE', 540, 270, 68, ORG, C.ink, on(lt, ca - 0.2)); if (lt > ti - 0.2) P('LOCKS TIGHT', 540, 400, 76, RED, C.white, on(lt, ti - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.5 }); cue(st + ti, 'thud', { gain: 0.6 }); }

  { const st = cut(2), ya = Wd('yank', 2) - st, sl = Wd('sleep', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 960], zoom: 0.08, note: 'sleeper jolts awake',
      draw(lt, d, t) { fillAll(NIGHT); const aw = lt > ya + 0.2; sleeper(540, 1000, 1.1, aw ? 0 : 1, t); if (lt > ya) K.shockLines(540, 900, 220 + 40 * Math.sin(t * 20), 1); bigText('!', 780, 760, 160, C.yellow, 0, aw ? 1 : 0);
        P('YANKS YOU OUT', 540, 270, 70, RED, C.white, on(lt, ya - 0.2)); if (lt > sl - 0.2) P('OF SLEEP', 540, 400, 76, C.yellow, C.ink, on(lt, sl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ya, 'slam', { gain: 0.4 }); cue(st + sl, 'pop', { gain: 0.5 }); }

  { const st = cut(3), sg = Wd('strange', 3) - st, ca = Wd('cause', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'big question mark',
      draw(lt, d, t) { fillAll(C.bg); const a = Math.min(on(lt, sg), 1.1); ctx.save(); ctx.translate(540, 920); ctx.scale(a * 1.6, a * 1.6); ctx.rotate(Math.sin(t * 3) * 0.06); bigText('?', 0, 0, 420, RED, 0, 1); ctx.restore();
        P('THE STRANGE PART', 540, 270, 66, ORG, C.ink, on(lt, sg - 0.2)); if (lt > ca - 0.2) P('NO KNOWN CAUSE', 540, 400, 68, C.yellow, C.ink, on(lt, ca - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sg, 'pop', { gain: 0.5 }); cue(st + ca, 'boing', { gain: 0.4 }); }

  { const st = cut(4), mu = Wd('muscles', 4) - st, si = Wd('signals', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.08, note: 'tired muscle + misfiring nerve',
      draw(lt, d, t) { fillAll(C.bg); ell(540, 1130, 200, 130, lerp('#E57A8A', '#B8606E', eo(seg(lt, mu, mu + 0.6)))); nerve(540, 760, 1.2, t, eo(seg(lt, si - 0.2, si + 0.4)));
        P('TIRED MUSCLES', 540, 270, 68, ORG, C.ink, on(lt, mu - 0.2)); if (lt > si - 0.2) P('MIXED SIGNALS', 540, 400, 70, RED, C.white, on(lt, si - 0.2)); } });
    cue(st, 'whoosh'); cue(st + mu, 'pop', { gain: 0.5 }); cue(st + si, 'zip', { gain: 0.4 }); }

  { const st = cut(5), de = Wd('dehydration', 5) - st, pr = Wd('pregnancy', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'risk icons',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, 0.1), b = on(lt, de - 0.1), c = on(lt, pr - 0.1);
        ctx.save(); ctx.translate(250, 940); ctx.scale(Math.min(a, 1.05), Math.min(a, 1.05)); bigText('AGE', 0, 0, 110, ORG, 0, 1); ctx.restore();
        drop(540, 940, 1.6 * Math.min(b, 1.05), Math.min(b, 1)); ctx.save(); ctx.translate(830, 940); ctx.scale(Math.min(c, 1.05), Math.min(c, 1.05)); circle(0, 0, 90, '#F5A8C8'); circle(0, 20, 55, '#F8C9DD'); ctx.restore();
        P('AGE, DEHYDRATION', 540, 270, 62, ORG, C.ink, on(lt, 0.1)); if (lt > pr - 0.2) P('PREGNANCY', 540, 400, 72, C.yellow, C.ink, on(lt, pr - 0.2)); } });
    cue(st, 'whoosh'); cue(st + de, 'plop', { gain: 0.5 }); cue(st + pr, 'pop', { gain: 0.5 }); }

  { const st = cut(6), ft = Wd('foot', 6) - st, fc = Wd('face', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 940], zoom: 0.08, note: 'foot flexes up, green check',
      draw(lt, d, t) { fillAll(C.bg); const f = eo(seg(lt, ft, ft + 0.7)); leg(480, 830, 1.4, 1 - f, t, f);
        if (lt > ft) { ctx.save(); ctx.globalAlpha = Math.min(on(lt, ft), 1); K.arrow(800, 1060, 170, -2.3, 1); ctx.restore(); }
        P('PULL YOUR FOOT', 540, 270, 68, '#3E8E5A', C.white, on(lt, ft - 0.2)); if (lt > fc - 0.2) P('TOWARD YOUR FACE', 540, 400, 64, C.yellow, C.ink, on(lt, fc - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ft, 'pop', { gain: 0.5 }); cue(st + fc, 'ding', { gain: 0.4 }); }

  { const st = cut(7), cr = Wd('cramps', 7) - st, bl = Wd('below', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('NIGHT CRAMPS?', 540, 270, 70, C.yellow, C.ink, on(lt, 0.1)); P('TELL US BELOW', 540, 400, 70, RED, C.white, on(lt, bl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
