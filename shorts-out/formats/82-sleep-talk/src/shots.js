// WHY DO YOU TALK IN YOUR SLEEP: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', BLUE = '#6FA8DC', ORG = '#F29B38', DROP = '#5BC0EB', NIGHT = '#27305A';
function bed(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-330, 20, 660, 60, 14, '#8A5A3C'); rr(-330, 80, 30, 80, 6, '#8A5A3C'); rr(300, 80, 30, 80, 6, '#8A5A3C'); rr(-310, -40, 620, 80, 30, '#EDEDF2'); rr(-310, -10, 360, 70, 26, '#6FA8DC'); rr(-300, -70, 150, 60, 28, '#FFFFFF'); ctx.restore(); }
function sleeper(x, y, s, z, t) { bed(x, y, s); ctx.save(); ctx.translate(x - 210 * s, y - 100 * s); circle(0, 0, 62 * s, C.skin); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(-18 * s, -4, 12 * s, 0.2, Math.PI - 0.2); ctx.arc(22 * s, -4, 12 * s, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
  for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; ctx.globalAlpha = z * Math.sin(u * Math.PI); bigText('Z', x - 120 * s + k * 50 * s, y - 220 * s - u * 200, 70 + k * 18, C.ink, 0, 1); } ctx.globalAlpha = 1; }

function bubble(x, y, w, h, txt, sz, a = 1) { ctx.save(); ctx.globalAlpha = a; rr(x - w / 2, y - h / 2, w, h, 40, '#6FA8DC'); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 40); ctx.stroke(); circle(x - w / 2 + 70, y + h / 2 + 30, 18, C.white); circle(x - w / 2 + 40, y + h / 2 + 70, 10, C.white); bigText(txt, x, y, sz, C.white, 0, 1); ctx.restore(); }
function mouthy(x, y, s, open) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 40, 10 + 26 * open, '#7A1F2B'); ctx.restore(); }
function stage(n, x, y) { for (let k = 0; k < 4; k++) rr(x - 170 + k * 90, y, 70, 70, 14, k < n ? ORG : '#D8D8E0'); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), tk = Wd('talk', 0) - st, sl = Wd('sleep', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'sleeper with speech bubble blah',
      draw(lt, d, t) { fillAll(NIGHT); sleeper(540, 1150, 1.0, 1, t); bubble(640, 640, 620, 210, '...blah blah', 76, on(lt, tk)); mouthy(330, 1050, 0.9, 0.5 + 0.5 * Math.sin(t * 14));
        P('WHY DO YOU TALK', 540, 270, 70, C.yellow, C.ink, on(lt, 0.1)); P('IN YOUR SLEEP?', 540, 400, 76, RED, C.white, on(lt, sl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + tk, 'pop', { gain: 0.5 }); cue(st + sl, 'pop', { gain: 0.5 }); }

  { const st = cut(1), ns = Wd('sure', 1) - st, an = Wd('stage', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'question mark, four sleep stages',
      draw(lt, d, t) { fillAll(C.bg); stage(Math.min(4, 1 + Math.floor(Math.max(0, lt - an) * 3)), 540, 900);
        bigText('?', 540, 760, 360, RED, 0, on(lt, ns - 0.2));
        P('NOT FULLY SURE', 540, 270, 70, ORG, C.ink, on(lt, 0.1)); if (lt > an - 0.2) P('ANY STAGE OF SLEEP', 540, 400, 64, C.yellow, C.ink, on(lt, an - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ns, 'pop', { gain: 0.5 }); cue(st + an, 'ding', { gain: 0.4 }); }

  { const st = cut(2), li = Wd('light', 2) - st, se = Wd('sentences', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 920], zoom: 0.08, note: 'light sleep, clear sentence',
      draw(lt, d, t) { fillAll('#4A5A9A'); sleeper(540, 1150, 1.0, 1, t); bubble(560, 650, 780, 220, '"Pass the salt."', 76, on(lt, se - 0.1)); stage(2, 540, 500);
        P('LIGHT SLEEP', 540, 270, 72, C.yellow, C.ink, on(lt, li - 0.2)); if (lt > se - 0.2) P('REAL SENTENCES', 540, 400, 68, RED, C.white, on(lt, se - 0.2)); } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.5 }); cue(st + se, 'ding', { gain: 0.4 }); }

  { const st = cut(3), dp = Wd('deep', 3) - st, gb = Wd('gibberish', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 920], zoom: 0.08, note: 'deep sleep, gibberish bubble',
      draw(lt, d, t) { fillAll('#1B2145'); sleeper(540, 1150, 1.0, 1, t); bubble(560, 650, 780, 220, 'mmgh blrr...', 72, on(lt, gb - 0.2)); stage(4, 540, 500);
        P('DEEP SLEEP', 540, 270, 72, ORG, C.ink, on(lt, dp - 0.2)); if (lt > gb - 0.2) P('GIBBERISH', 540, 400, 80, RED, C.white, on(lt, gb - 0.2)); } });
    cue(st, 'whoosh'); cue(st + dp, 'pop', { gain: 0.5 }); cue(st + gb, 'plop', { gain: 0.5 }); }

  { const st = cut(4), tt = Wd('thirds', 4) - st, ce = Wd('once', 4) - st, N = 9;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.06, note: '9 people icons, 6 highlighted',
      draw(lt, d, t) { fillAll(C.bg); for (let k = 0; k < N; k++) { const x = 270 + (k % 3) * 270, y = 760 + Math.floor(k / 3) * 270; const hl = k < 6 && lt > tt - 0.2 + k * 0.1; circle(x, y - 40, 50, hl ? ORG : '#C9CED6'); ell(x, y + 60, 62, 70, hl ? ORG : '#C9CED6'); }
        P('UP TO TWO THIRDS', 540, 270, 64, C.yellow, C.ink, on(lt, 0.1)); if (lt > ce - 0.2) P('DO IT AT LEAST ONCE', 540, 400, 58, RED, C.white, on(lt, ce - 0.2)); } });
    cue(st, 'whoosh'); cue(st + tt, 'pop', { gain: 0.5 }); cue(st + ce, 'ding', { gain: 0.4 }); }

  { const st = cut(5), fa = Wd('families', 5) - st, ss = Wd('stress', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'family trio then stress cloud',
      draw(lt, d, t) { fillAll(C.bg); for (let k = 0; k < 3; k++) { const x = 270 + k * 270, s = k === 1 ? 0.7 : 1; circle(x, 820, 56 * s, C.skin); ell(x, 960, 70 * s, 90 * s, k === 1 ? DROP : BLUE); }
        if (lt > ss - 0.2) { const a = on(lt, ss - 0.2); ctx.save(); ctx.globalAlpha = Math.min(a, 1); circle(540, 1260, 110, '#8C93A8'); circle(430, 1290, 80, '#8C93A8'); circle(650, 1290, 80, '#8C93A8'); bigText('STRESS', 540, 1290, 70, C.white, 0, 1); ctx.restore(); }
        P('RUNS IN FAMILIES', 540, 270, 66, ORG, C.ink, on(lt, fa - 0.2)); if (lt > ss - 0.2) P('STRESS MAKES IT WORSE', 540, 400, 58, RED, C.white, on(lt, ss - 0.2)); } });
    cue(st, 'whoosh'); cue(st + fa, 'pop', { gain: 0.5 }); cue(st + ss, 'riser', { dur: 0.5, gain: 0.3 }); }

  { const st = cut(6), hm = Wd('harmless', 6) - st, dc = Wd('doctor', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.08, note: 'harmless tick then warning doctor',
      draw(lt, d, t) { fillAll(C.bg); if (lt < dc - 0.3) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 }); } else { K.warning(540, 900, 2.2); }
        P('MOSTLY HARMLESS', 540, 270, 66, C.yellow, C.ink, on(lt, hm - 0.2)); if (lt > dc - 0.3) P('SEE A DOCTOR IF SUDDEN', 540, 400, 56, RED, C.white, on(lt, dc - 0.3)); } });
    cue(st, 'whoosh'); cue(st + hm, 'pop', { gain: 0.5 }); cue(st + dc - 0.3, 'slam', { gain: 0.3 }); }

  { const st = cut(7), ca = Wd('caught', 7) - st, bl = Wd('below', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('CAUGHT TALKING?', 540, 270, 70, C.yellow, C.ink, on(lt, 0.1)); P('TELL US BELOW', 540, 400, 72, RED, C.white, on(lt, bl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
