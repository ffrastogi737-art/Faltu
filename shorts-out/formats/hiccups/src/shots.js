// WHY DO YOU GET HICCUPS: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const RED = '#D62839';
function lungs(x, y, s, a = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-170, 170]) { ell(dx, 0, 150, 230, C.pink); ctx.beginPath(); ctx.ellipse(dx, 0, 150, 230, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke(); }
  ctx.restore(); }
function diaphragm(x, y, s, drop) { ctx.save(); ctx.translate(x, y + drop); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-420, 60); ctx.quadraticCurveTo(0, -220, 420, 60); ctx.lineTo(420, 130); ctx.quadraticCurveTo(0, -130, -420, 130); ctx.closePath();
  ctx.fillStyle = '#E8A04A'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
function cords(x, y, s, open) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 330, '#7A2E3A'); ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const sg of [-1, 1]) { const g = 20 + 150 * open; ctx.beginPath(); ctx.moveTo(-250, sg * 230); ctx.quadraticCurveTo(0, sg * (g + 30), 250, sg * 230); ctx.lineTo(250, sg * 330); ctx.lineTo(-250, sg * 330); ctx.closePath(); ctx.fillStyle = '#F2B3B8'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore(); }
function nerve(x1, y1, x2, y2, t, col) { ctx.lineCap = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1);
  const n = 8; for (let k = 1; k <= n; k++) { const u = k / n; ctx.lineTo(lerp(x1, x2, u) + (k % 2 ? 36 : -36), lerp(y1, y2, u)); } ctx.stroke();
  const u = (t * 0.9) % 1; circle(lerp(x1, x2, u), lerp(y1, y2, u), 20, C.yellow); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), hu = Wd('hiccups', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'hero hiccups',
      draw(lt) { K.room(); const j = lt > hu ? Math.max(0, Math.sin((lt - hu) * 30)) * 26 * Math.exp(-(lt - hu) * 1.5) : 0;
        ctx.save(); ctx.translate(0, -j); K.man({ x: 540, y: 1250, s: 1.7, arm: K.ARM.hip, mouth: lt > hu ? 'o' : 'smile', eyes: 'wide', brow: 0.7 }); ctx.restore();
        P('HIC!', 790, 420, 110, C.yellow, C.ink, on(lt, hu)); } });
    cue(st, 'whoosh'); cue(st + hu, 'pop', { gain: 0.6 }); }

  { const st = cut(1), di = Wd('diaphragm', 1) - st, sp = Wd('spasms', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.06, note: 'x-ray lungs, diaphragm spasms',
      draw(lt, d, t) { K.xray(t); lungs(540, 640, 1.0); const q = lt > sp ? Math.max(0, Math.sin((lt - sp) * 18)) * 90 : 0; diaphragm(540, 980, 1.0, q);
        P('DIAPHRAGM', 540, 330, 84, C.yellow, C.ink, on(lt, di)); if (lt > sp) P('SPASM!', 540, 1420, 80, RED, C.white, on(lt, sp)); } });
    cue(st, 'whoosh'); cue(st + di, 'pop', { gain: 0.5 }); cue(st + sp, 'slam', { gain: 0.5 }); }

  { const st = cut(2), ai = Wd('air', 2) - st, sn = Wd('snap', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.06, note: 'vocal cords snap shut',
      draw(lt) { fillAll(C.bg); cords(540, 800, 1.5, 1 - eio(seg(lt, sn - 0.1, sn + 0.15))); P('AIR IN', 540, 280, 80, C.cyan, C.ink, on(lt, ai)); if (lt > sn) P('SNAP!', 540, 1380, 90, RED, C.white, on(lt, sn)); } });
    cue(st, 'whoosh'); cue(st + ai, 'pop', { gain: 0.5 }); cue(st + sn, 'slam', { gain: 0.6 }); }

  { const st = cut(3), hi = Wd('hic', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.1, note: 'big HIC',
      draw(lt) { fillAll(C.yellow); const p = on(lt, hi - 0.1, 0.3); ctx.save(); ctx.translate(540, 800); ctx.scale(p || 0.01, p || 0.01); ctx.rotate(-0.06); bigText('HIC!', 0, 0, 340, C.white); ctx.restore(); } });
    cue(st, 'whoosh'); cue(st + hi, 'boom', { gain: 0.6 }); }

  { const st = cut(4), ph = Wd('phrenic', 4) - st, va = Wd('vagus', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'two nerves to diaphragm',
      draw(lt, d, t) { K.xray(t); lungs(540, 520, 0.8); diaphragm(540, 800, 0.9, 0);
        nerve(300, 250, 380, 800, lt, C.yellow); if (lt > va - 0.2) nerve(780, 250, 700, 800, lt + 0.4, '#FF8A00');
        P('PHRENIC', 300, 200, 60, C.yellow, C.ink, on(lt, ph)); P('VAGUS', 790, 200, 60, '#FF8A00', C.ink, on(lt, va)); } });
    cue(st, 'whoosh'); cue(st + ph, 'pop', { gain: 0.5 }); cue(st + va, 'pop', { gain: 0.5 }); }

  { const st = cut(5), me = Wd('meal', 5) - st, dr = Wd('drink', 5) - st, ex = Wd('excitement', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], note: 'three trigger pills',
      draw(lt) { fillAll(C.bg); P('TRIGGERS', 540, 300, 90, C.ink, C.white, 1);
        P('BIG MEAL', 540, 640, 90, C.yellow, C.ink, on(lt, me)); P('FIZZY DRINK', 540, 900, 90, C.cyan, C.ink, on(lt, dr)); P('EXCITEMENT', 540, 1160, 90, '#FF8A00', C.ink, on(lt, ex)); } });
    cue(st, 'whoosh'); cue(st + me, 'pop', { gain: 0.5 }); cue(st + dr, 'pop', { gain: 0.5 }); cue(st + ex, 'ding', { gain: 0.5 }); }

  { const st = cut(6), no = Wd('nobody', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.08, note: 'big question mark',
      draw(lt) { fillAll(C.bg); const p = on(lt, 0.1, 0.35); ctx.save(); ctx.translate(540, 760); ctx.scale(p || 0.01, p || 0.01); bigText('?', 0, 0, 700, RED, C.white); ctx.restore();
        P('NOBODY KNOWS', 540, 1250, 84, C.yellow, C.ink, on(lt, no)); } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + no, 'scratch', { gain: 0.5 }); }

  { const st = cut(7), mi = Wd('minutes', 7) - st, mo = Wd('months', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'stopwatch then months',
      draw(lt) { fillAll(C.bg); if (lt < mo - 0.2) { K.stopwatch(540, 760, 1.4, lerp(0, 3.0, eo(seg(lt, 0, mo - 0.3)))); P('MINUTES', 540, 330, 84, C.yellow, C.ink, on(lt, mi)); }
        else { K.calendar(540, 760, 1.5, '1+', 'MONTH'); P('RARELY: MONTHS', 540, 330, 70, RED, C.white, on(lt, mo)); } } });
    cue(st, 'whoosh'); cue(st + mi, 'pop', { gain: 0.5 }); cue(st + mo, 'slam', { gain: 0.5 }); }

  { const st = cut(8), hu = Wd('hiccup', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at viewer, hic',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5)), j = lt > hu ? Math.max(0, Math.sin((lt - hu) * 30)) * 22 * Math.exp(-(lt - hu) * 1.5) : 0;
        ctx.save(); ctx.translate(0, -j); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true }); ctx.restore();
        P('HIC!', 800, 360, 90, C.yellow, C.ink, on(lt, hu)); } });
    cue(st, 'whoosh'); cue(st + hu, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
