// WHY DO YOUR EARS RING: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const PINK = '#F2A6B8', PUR = '#8A5AC8', RED = '#D62839', WAX = '#E0A63A', SK = '#E8B89A';
function brain(x, y, s, col = PINK) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(-40, 0, 90, col); circle(40, -10, 90, col); circle(0, 40, 80, col); ctx.lineWidth = 7; ctx.strokeStyle = '#C8718A'; ctx.beginPath(); ctx.arc(-40, 0, 60, 3.5, 5.3); ctx.stroke(); ctx.beginPath(); ctx.arc(45, -10, 60, 4.2, 6); ctx.stroke(); ctx.restore(); }
function ear(x, y, s, wax = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 150, 210, SK); ctx.beginPath(); ctx.ellipse(0, 0, 150, 210, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.ellipse(10, 10, 80, 130, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = '#C48E70'; ctx.stroke(); circle(10, 40, 34, '#7A4A36'); if (wax) circle(10, 40, 34 * wax, WAX); ctx.restore(); }
function waves(x, y, t, a = 1, dir = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.cyan; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { const u = (t * 0.9 + k / 3) % 1; ctx.globalAlpha = a * (1 - u); ctx.beginPath(); ctx.arc(x, y, 60 + u * 170, dir > 0 ? -0.8 : Math.PI - 0.8 + 0.0, dir > 0 ? 0.8 : Math.PI + 0.8); ctx.stroke(); } ctx.restore(); }
function person(x, y, s, col) { circle(x, y - 40 * s, 26 * s, col); ctx.beginPath(); ctx.roundRect(x - 30 * s, y - 8 * s, 60 * s, 80 * s, 22 * s); ctx.fillStyle = col; ctx.fill(); }
function speaker(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-110, -150, 220, 300, 26, C.ink); circle(0, -60, 50, '#555'); circle(0, 70, 70, '#555'); circle(0, 70, 40 + Math.sin(t * 30) * 6, '#888'); ctx.restore(); }
function pill(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.5); ctx.scale(s, s); rr(-90, -40, 90, 80, 40, RED); rr(0, -40, 90, 80, 40, '#FFFFFF'); ctx.beginPath(); ctx.roundRect(-90, -40, 180, 80, 40); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), ri = Wd('ring', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'ear with ring waves',
      draw(lt, d, t) { fillAll(C.bg); ear(540, 780, 1.5); const a = on(lt, ri); waves(780, 700, t, a); waves(300, 700, t, a, -1); P('EARS RINGING?', 540, 330, 80, C.yellow, C.ink, on(lt, ri)); } });
    cue(st, 'whoosh'); cue(st + ri, 'ding', { gain: 0.5 }); }

  { const st = cut(1), ti = Wd('tinnitus', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.07, note: 'tinnitus label',
      draw(lt, d, t) { fillAll(C.bg); ear(540, 800, 1.4); waves(780, 720, t, 1); P('TINNITUS', 540, 330, 120, PUR, C.white, on(lt, ti)); } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.6 }); }

  { const st = cut(2), on1 = Wd('one', 2) - st, te = Wd('ten', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.07, note: '10 people, 1 highlighted',
      draw(lt, d, t) { fillAll(C.bg); for (let k = 0; k < 10; k++) { const x = 190 + (k % 5) * 175, y = 650 + Math.floor(k / 5) * 260; const hi = k === 0 && lt > on1; person(x, y, hi ? 2.0 + 0.2 * Math.sin(t * 8) : 1.8, hi ? RED : '#9DB0C8'); }
        P('1 IN 10 ADULTS', 540, 330, 80, C.yellow, C.ink, on(lt, te - 0.3)); P('UNITED STATES', 540, 1130, 56, C.ink, C.white, on(lt, te)); } });
    cue(st, 'whoosh'); cue(st + on1, 'pop', { gain: 0.6 }); }

  { const st = cut(3), ea = Wd('earwax', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.07, note: 'earwax plug grows in the ear canal',
      draw(lt, d, t) { fillAll(C.bg); ear(540, 800, 1.5, lerp(0.5, 1.5, eio(seg(lt, 0.2, ea + 0.4)))); P('JUST EARWAX?', 540, 330, 80, WAX, C.ink, on(lt, ea)); } });
    cue(st, 'whoosh'); cue(st + ea, 'pop', { gain: 0.5 }); }

  { const st = cut(4), lo = Wd('loud', 4) - st, co = Wd('concert', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.07, note: 'loud speaker, sound waves, ear',
      draw(lt, d, t) { fillAll(C.bg); speaker(280, 800, 1.5, t); waves(480, 770, t, 1); ear(840, 800, 1.0); K.shockLines(840, 800, 260, on(lt, co) > 0 ? 1 : 0);
        P('LOUD NOISE', 540, 330, 90, RED, C.white, on(lt, lo)); P('CONCERT?', 540, 1180, 64, C.ink, C.white, on(lt, co)); } });
    cue(st, 'whoosh'); cue(st + lo, 'slam', { gain: 0.6 }); }

  { const st = cut(5), ag = Wd('age', 5) - st, me = Wd('medicines', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.07, note: 'age and medicine',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, ag), b = on(lt, me);
        if (a) { ctx.save(); ctx.translate(300, 800); ctx.scale(a, a); circle(0, -20, 90, '#D9D2C5'); ctx.beginPath(); ctx.arc(0, 0, 60, 0.3, 2.84); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); circle(-28, -40, 8, C.ink); circle(28, -40, 8, C.ink); rr(-100, 80, 200, 200, 40, '#6F8FD0'); ctx.restore(); P('AGE', 300, 1130, 64, C.ink, C.white, a); }
        if (b) { pill(790, 780, 2.2 * b, b); P('MEDICINES', 790, 1130, 60, RED, C.white, b); } } });
    cue(st, 'whoosh'); cue(st + ag, 'pop', { gain: 0.5 }); cue(st + me, 'pop', { gain: 0.5 }); }

  { const st = cut(6), br = Wd('brain', 6) - st, ts = Wd('isn', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.07, note: 'brain, a sound note that is not there',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 760, 1.7); const q = on(lt, br + 0.3); if (q) { ctx.save(); ctx.translate(540, 760); ctx.scale(q, q); ctx.rotate(Math.sin(t * 3) * 0.08); bigText('?', 0, 0, 300, C.yellow, C.ink); ctx.restore(); } if (lt > ts) waves(800, 560, t, 0.8);
        P('BRAIN MAKES A SOUND?', 540, 330, 62, PUR, C.white, on(lt, br)); P('SCIENTISTS: NOT SURE', 540, 1130, 56, C.ink, C.white, on(lt, ts)); } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.5 }); cue(st + ts, 'scratch', { gain: 0.5 }); }

  { const st = cut(7), dc = Wd('doctor', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.07, note: 'medical cross, doctor check',
      draw(lt, d, t) { fillAll(C.bg); const q = on(lt, 0.15, 0.35); ctx.save(); ctx.translate(540, 780); ctx.scale(q || 0.01, q || 0.01); rr(-90, -250, 180, 500, 30, C.white); rr(-250, -90, 500, 180, 30, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-90, -250, 180, 500, 30); ctx.stroke(); ctx.restore(); ctx.save(); ctx.translate(540, 780); ctx.scale(q || 0.01, q || 0.01); rr(-70, -70, 140, 140, 10, RED); rr(-200, -45, 400, 90, 10, RED); rr(-45, -200, 90, 400, 10, RED); ctx.restore();
        P('SEE A DOCTOR', 540, 330, 80, C.yellow, C.ink, on(lt, dc)); } });
    cue(st, 'whoosh'); cue(st + dc, 'pop', { gain: 0.5 }); }

  { const st = cut(8), pr = Wd('protect', 8) - st, ev = Wd('ever', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero covers ear, points at viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, ev, ev + 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: p > 0.7 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('PROTECT YOUR EARS', 540, 330, 66, C.yellow, C.ink, on(lt, pr)); } });
    cue(st, 'whoosh'); cue(st + pr, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
