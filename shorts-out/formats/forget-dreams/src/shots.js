// WHY DO YOU FORGET YOUR DREAMS: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const NAVY = '#243B6B', PINK = '#F2A6B8', PUR = '#8A5AC8', RED = '#D62839';
function brain(x, y, s, col = PINK) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(-40, 0, 90, col); circle(40, -10, 90, col); circle(0, 40, 80, col); ctx.lineWidth = 7; ctx.strokeStyle = '#C8718A'; ctx.beginPath(); ctx.arc(-40, 0, 60, 3.5, 5.3); ctx.stroke(); ctx.beginPath(); ctx.arc(45, -10, 60, 4.2, 6); ctx.stroke(); ctx.restore(); }
function moon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 100, C.yellow); circle(40, -20, 90, NAVY); ctx.restore(); }
function bubble(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); circle(-120, 220, 20, '#FFFFFF'); circle(-70, 160, 32, '#FFFFFF'); ell(0, 0, 230, 150, '#FFFFFF'); ctx.beginPath(); ctx.ellipse(0, 0, 230, 150, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
function star(x, y, r, col) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const rr_ = k % 2 ? r * 0.45 : r, a = k * TAU / 10 - 1.57; ctx.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function sleeper(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-300, 60, 600, 90, 24, '#B8C4E0'); circle(-210, 0, 80, '#E8B89A'); rr(-130, -10, 380, 100, 40, '#6F8FD0'); ctx.restore();
  for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - u; bigText('Z', x - 120 + u * 90 + k * 20, y - 120 - u * 220, 80 + k * 26, C.cyan, C.ink); ctx.restore(); } }
function clockFace(x, y, s, ang) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 220, '#FFFFFF'); ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang) * 150, -Math.cos(ang) * 150); ctx.lineWidth = 16; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -180); ctx.lineWidth = 10; ctx.stroke(); circle(0, 0, 16, C.ink); ctx.restore(); }
function phone(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); rr(-90, -170, 180, 340, 28, C.ink); rr(-74, -148, 148, 280, 14, C.cyan); circle(0, 150, 10, '#FFFFFF'); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);
  const night = () => { fillAll(NAVY); star(150, 500, 26, C.yellow); star(930, 640, 20, '#FFFFFF'); star(820, 420, 30, C.yellow); star(300, 700, 16, '#FFFFFF'); };

  { const st = cut(0), dr = Wd('dreams', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'sleeper, dream bubble pops with a wild picture',
      draw(lt, d, t) { night(); moon(220, 380, 1.1); sleeper(540, 1000, 1.2, t); const b = on(lt, dr); bubble(640, 520, b || 0.01, b);
        if (b) { ctx.save(); ctx.translate(640, 520); ctx.scale(b, b); star(-40, 0, 60, PUR); star(70, -20, 40, C.yellow); circle(10, 40, 30, C.cyan); ctx.restore(); }
        P('FORGOT YOUR DREAM?', 540, 330, 70, C.yellow, C.ink, on(lt, dr)); } });
    cue(st, 'whoosh'); cue(st + dr, 'pop', { gain: 0.6 }); }

  { const st = cut(1), un = Wd('unforgettable', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.07, note: 'hero wakes sure it was unforgettable',
      draw(lt, d, t) { K.room(); const p = eio(seg(lt, 0, 0.5)); K.man({ x: 540, y: 1250, s: 1.7, arm: K.armPose(K.ARM.down, K.ARM.hip, p), mouth: 'o', eyes: 'wide', brow: 0.8 }); K.burst(780, 520, 1.6, on(lt, un));
        P('SURE IT WAS WILD', 540, 330, 70, C.yellow, C.ink, on(lt, un)); } });
    cue(st, 'whoosh'); cue(st + un, 'pop', { gain: 0.5 }); }

  { const st = cut(2), go = Wd('gone', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.07, note: 'dream bubble fades away, clock ticks',
      draw(lt, d, t) { fillAll(C.bg); clockFace(540, 760, 1.3, lerp(0, 4.2, eio(seg(lt, 0, go)))); const f = 1 - clamp(seg(lt, go - 0.1, go + 0.5)); bubble(780, 380, 0.6, f);
        P('10 MINUTES LATER', 540, 330, 66, C.ink, C.white, on(lt, 0.1)); P('GONE', 540, 1020, 140, RED, C.white, on(lt, go)); } });
    cue(st, 'whoosh'); cue(st + go, 'slam', { gain: 0.6 }); }

  { const st = cut(3), no = Wd('norepinephrine', 3) - st, lo = Wd('low', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.07, note: 'brain with a chemical level bar dropping',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 640, 1.5); const lv = lerp(0.9, 0.12, eio(seg(lt, no, lo + 0.3))); rr(200, 1000, 680, 70, 35, '#E2D6CE'); rr(200, 1000, 680 * lv, 70, 35, lv < 0.3 ? RED : C.cyan);
        P('NOREPINEPHRINE', 540, 330, 66, PUR, C.white, on(lt, no)); P('LEVEL: LOW', 540, 1160, 62, RED, C.white, on(lt, lo)); } });
    cue(st, 'whoosh'); cue(st + no, 'pop', { gain: 0.5 }); cue(st + lo, 'scratch', { gain: 0.4 }); }

  { const st = cut(4), dm = Wd('dormant', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.07, note: 'memory builder gears go dark, sleeping',
      draw(lt, d, t) { fillAll(C.bg); const sl = eio(seg(lt, 0.3, dm)); brain(540, 700, 1.4, sl > 0.5 ? '#C9B7C0' : PINK); bigText('Z', 700, 560 - sl * 60, 100 * sl, C.cyan, C.ink); bigText('z', 800, 480 - sl * 60, 70 * sl, C.cyan, C.ink);
        P('MEMORY BUILDERS', 540, 330, 66, C.ink, C.white, on(lt, 0.1)); P('DORMANT', 540, 1160, 100, PUR, C.white, on(lt, dm)); } });
    cue(st, 'whoosh'); cue(st + dm, 'pop', { gain: 0.5 }); }

  { const st = cut(5), tw = Wd('two', 5) - st, mi = Wd('minutes', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.07, note: 'stopwatch two minutes, brain switching on',
      draw(lt, d, t) { fillAll(C.bg); const p = eio(seg(lt, tw, mi + 0.6)); K.stopwatch(540, 880, 1.2, lerp(0, 4.0, p)); brain(240, 1250, 0.7, p > 0.8 ? PINK : '#C9B7C0');
        P('ABOUT 2 MINUTES', 540, 330, 76, C.yellow, C.ink, on(lt, tw)); P('TO SWITCH ON', 540, 1120, 56, C.ink, C.white, on(lt, mi)); } });
    cue(st, 'whoosh'); cue(st + tw, 'tock', { gain: 0.6 }); cue(st + mi, 'ding', { gain: 0.4 }); }

  { const st = cut(6), ph = Wd('phone', 6) - st, va = Wd('vanish', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.07, note: 'phone grabbed, dream bubble vanishes',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, ph); phone(540, 900 - 40 * a, 1.5, a || 0.01); const f = lt > va ? 1 - clamp(seg(lt, va, va + 0.5)) : 1; bubble(540, 450, 0.55, on(lt, 0.1) * f);
        P('PHONE FIRST?', 540, 1300, 70, C.ink, C.white, on(lt, ph)); P('DREAM GONE', 540, 330, 80, RED, C.white, on(lt, va)); } });
    cue(st, 'whoosh'); cue(st + ph, 'pop', { gain: 0.6 }); cue(st + va, 'scratch', { gain: 0.5 }); }

  { const st = cut(7), fd = Wd('fade', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.07, note: 'not the whole story: ordinary thoughts fade too',
      draw(lt, d, t) { fillAll(C.bg); const q = on(lt, 0.15, 0.35); ctx.save(); ctx.translate(540, 780); ctx.scale(q || 0.01, q || 0.01); bigText('?', 0, 0, 640, C.yellow, C.ink); ctx.restore();
        P('NOT THE WHOLE STORY', 540, 330, 62, C.ink, C.white, on(lt, 0.2)); P('THOUGHTS FADE TOO', 540, 1300, 62, PUR, C.white, on(lt, fd)); } });
    cue(st, 'whoosh'); cue(st + 0.15, 'scratch', { gain: 0.5 }); }

  { const st = cut(8), li = Wd('still', 8) - st, rp = Wd('replay', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero lies still, replays dream, points at viewer',
      draw(lt, d, t) { K.room(); const p = eio(seg(lt, rp, rp + 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: p > 0.7 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('LIE STILL', 760, 330, 70, C.yellow, C.ink, on(lt, li)); P('REPLAY IT', 760, 450, 60, C.cyan, C.ink, on(lt, rp)); } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
