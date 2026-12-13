// WHY DOES YOUR EYELID TWITCH: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const RED = '#D62839', SKIN = '#E8B89A', SKIND = '#D4977A', MUS = '#E57A8A';
function zig(x1, y1, x2, y2, amp, n, col, w, ph = 0) { ctx.beginPath(); ctx.moveTo(x1, y1); for (let k = 1; k <= n; k++) { const u = k / n; ctx.lineTo(lerp(x1, x2, u) + (k < n ? Math.sin(k * 2.1 + ph) * amp : 0), lerp(y1, y2, u) + (k % 2 ? -amp : amp) * (k < n ? 0.4 : 0)); } ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.stroke(); }
// big eye close-up. tw = lid jitter 0..1, open = 0..1
function eye(x, y, s, tw, t, open = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-420, -330, 840, 660, 300); ctx.fillStyle = SKIN; ctx.fill();
  ctx.fillStyle = SKIND; ctx.fillRect(-420, 180, 840, 0);
  ctx.beginPath(); ctx.ellipse(0, 20, 300, 170 * open + 6, 0, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 20, 300, 170 * open + 6, 0, 0, TAU); ctx.clip(); circle(0, 20, 110, '#4A7BA8'); circle(0, 20, 50, C.ink); circle(-30, -10, 20, '#FFFFFF');
  // upper lid
  const jit = tw * Math.sin(t * 38) * 22 + tw * Math.sin(t * 61) * 10;
  ctx.fillStyle = SKINLID; ctx.beginPath(); ctx.rect(-320, -240, 640, 240 + jit + (1 - open) * 170); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 20, 300, 170 * open + 6, 0, Math.PI, TAU); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineCap = 'round'; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 90, -150 + Math.abs(k) * 18 + jit * 0.5); ctx.lineTo(k * 100, -215 + Math.abs(k) * 22 + jit * 0.5); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore(); }
const SKINLID = '#DDA886';
function brain(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(-40, 0, 90, '#F2A6B8'); circle(40, -10, 90, '#F2A6B8'); circle(0, 40, 80, '#F2A6B8'); ctx.lineWidth = 7; ctx.strokeStyle = '#C8718A'; ctx.beginPath(); ctx.arc(-40, 0, 60, 3.5, 5.3); ctx.stroke(); ctx.beginPath(); ctx.arc(45, -10, 60, 4.2, 6); ctx.stroke(); ctx.restore(); }
function cup(x, y, s, steam = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(150, 0, 70, -1.5, 1.5); ctx.lineWidth = 36; ctx.strokeStyle = C.ink; ctx.stroke(); rr(-140, -130, 280, 250, [10, 10, 90, 90]); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); rr(-130, -120, 260, 60, 8); ctx.fillStyle = '#6B3F22'; ctx.fill();
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); for (let j = 0; j <= 10; j++) ctx.lineTo(k * 60 + Math.sin(j * 0.9 + steam * 4 + k) * 14, -160 - j * 14); ctx.lineWidth = 9; ctx.strokeStyle = '#C9CDD2'; ctx.stroke(); } ctx.restore(); }
function moon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 130, C.yellow); circle(60, -30, 115, C.bg); ctx.restore(); }
function bolt(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(30, -150); ctx.lineTo(-70, 20); ctx.lineTo(-5, 20); ctx.lineTo(-40, 150); ctx.lineTo(80, -40); ctx.lineTo(10, -40); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), tw = Wd('twitch', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], zoom: 0.06, note: 'eye close-up, lid twitches',
      draw(lt, d, t) { fillAll(C.bg); eye(540, 900, 1.15, lt > tw - 0.1 ? 1 : 0, t); P('TWITCH?!', 540, 330, 120, C.yellow, C.ink, on(lt, tw)); } });
    cue(st, 'whoosh'); cue(st + tw, 'pop', { gain: 0.6 }); }

  { const st = cut(1), my = Wd('myokymia', 1) - st, fi = Wd('fibers', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.07, note: 'xray muscle fibers firing',
      draw(lt, d, t) { fillAll(C.cyan); K.xray(t);
        for (let k = 0; k < 7; k++) { const y = 700 + k * 70; const f = lt > fi - 0.1 && (k + Math.floor(t * 12)) % 3 === 0; zig(150, y, 930, y + 10, f ? 14 : 3, 14, f ? C.yellow : MUS, f ? 26 : 30, k + t * 20); }
        P('MYOKYMIA', 540, 330, 100, C.ink, C.white, on(lt, my)); P('FIBERS FIRE ALONE', 540, 1260, 64, C.yellow, C.ink, on(lt, fi)); } });
    cue(st, 'whoosh'); cue(st + my, 'pop', { gain: 0.6 }); cue(st + fi, 'ding', { gain: 0.4 }); }

  { const st = cut(2), ne = Wd('nerve,', 2) - st, ex = Wd('extra', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.07, note: 'brain -> nerve -> eyelid, extra signals',
      draw(lt, d, t) { fillAll(C.bg); brain(240, 560, 1.5); const x1 = 330, y1 = 640, x2 = 760, y2 = 1020;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(620, 600, x2, y2); ctx.lineWidth = 22; ctx.strokeStyle = C.yellow; ctx.stroke();
        const n = lt > ex - 0.1 ? 6 : 2; for (let k = 0; k < n; k++) { const u = ((lt * (n > 2 ? 1.6 : 0.6) + k / n) % 1); const px = lerp(x1, x2, u), py = lerp(y1, y2, u) + Math.sin(u * 3.14) * -40; circle(px, py, 18, RED); }
        eye(760, 1150, 0.5, lt > ex ? 1 : 0, t);
        P('NERVE', 540, 330, 90, C.yellow, C.ink, on(lt, ne)); P('EXTRA SIGNALS', 540, 1480, 70, RED, C.white, on(lt, ex)); } });
    cue(st, 'whoosh'); cue(st + ne, 'pop', { gain: 0.5 }); cue(st + ex, 'ding', { gain: 0.5 }); }

  { const st = cut(3), s1 = Wd('stress,', 3) - st, s2 = Wd('tiredness,', 3) - st, s3 = Wd('caffeine.', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.06, note: 'three triggers: stress, tired, caffeine',
      draw(lt, d, t) { fillAll(C.bg); P('TRIGGERS', 540, 300, 90, C.ink, C.white, 1); if (lt < s1) { const q = on(lt, 0.2, 0.3); ctx.save(); ctx.translate(540, 760); ctx.scale(q || 0.01, q || 0.01); bigText('NOT SURE WHY?', 0, 0, 100, C.yellow, C.ink); ctx.restore(); }
        const a = on(lt, s1), b = on(lt, s2), c = on(lt, s3);
        if (a) { ctx.save(); ctx.translate(540, 560); ctx.scale(a, a); bolt(0, 0, 1.3, RED); ctx.restore(); P('STRESS', 540, 760, 70, RED, C.white, a); }
        if (b) { ctx.save(); ctx.translate(250, 1000); ctx.scale(b, b); moon(0, 0, 1.0); ctx.restore(); P('TIRED', 250, 1190, 66, C.ink, C.white, b); }
        if (c) { ctx.save(); ctx.translate(800, 1020); ctx.scale(c, c); cup(0, 0, 1.0, t); ctx.restore(); P('CAFFEINE', 800, 1190, 66, '#6B3F22', C.white, c); } } });
    cue(st, 'whoosh'); cue(st + s1, 'slam', { gain: 0.5 }); cue(st + s2, 'pop', { gain: 0.5 }); cue(st + s3, 'pop', { gain: 0.6 }); }

  { const st = cut(4), ca = Wd('caffeine', 4) - st, ex = Wd('extra', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 850], zoom: 0.07, note: 'coffee revs nerves, eyelid zaps',
      draw(lt, d, t) { fillAll(C.bg); cup(300, 700, 1.6, t); const z = lt > ex - 0.1;
        for (let k = 0; k < 3; k++) { const o = (lt * 2 + k / 3) % 1; if (lt > ca) zig(520, 700, 760, 900 + o * 40, 18, 8, C.yellow, 16, t * 20 + k); }
        eye(760, 1050, 0.5, z ? 1 : 0, t); P('REVS UP NERVES', 540, 330, 80, '#6B3F22', C.white, on(lt, ca)); } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.6 }); cue(st + ex, 'ding', { gain: 0.5 }); }

  { const st = cut(5), fa = Wd('fade', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 850], zoom: 0.07, note: 'calendar days, twitch fades',
      draw(lt, d, t) { fillAll(C.bg); K.calendar(540, 780, 0.85, '3-14', 'DAYS'); const ey = 1 - eio(seg(lt, fa, d - 0.2)); eye(560, 1190, 0.36, ey, t);
        P('FADES ON ITS OWN', 540, 330, 80, C.yellow, C.ink, on(lt, fa)); } });
    cue(st, 'whoosh'); cue(st + fa, 'ding', { gain: 0.5 }); }

  { const st = cut(6), sl = Wd('sleep', 6) - st, co = Wd('coffee,', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 850], zoom: 0.07, note: 'sleep more, less coffee',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, sl), b = on(lt, co);
        if (a) { ctx.save(); ctx.translate(300, 800); ctx.scale(a, a); moon(0, 0, 1.4); ctx.restore(); P('SLEEP MORE', 300, 1060, 64, C.ink, C.white, a); }
        if (b) { ctx.save(); ctx.translate(790, 820); ctx.scale(b, b); cup(0, 0, 1.2, t); ctx.restore(); K.redX(790, 830, 0.55, b); P('LESS COFFEE', 790, 1160, 56, '#6B3F22', C.white, b); } } });
    cue(st, 'whoosh'); cue(st + sl, 'pop', { gain: 0.5 }); cue(st + co, 'scratch', { gain: 0.5 }); }

  { const st = cut(7), we = Wd('weeks,', 7) - st, wh = Wd('whole', 7) - st, sp = Wd('spreads', 7) - st, dr = Wd('doctor.', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 850], zoom: 0.07, note: 'warning signs, see a doctor',
      draw(lt, d, t) { fillAll(C.bg); const w = on(lt, we - 0.1); K.warning(540, 500, 1.7 * w); P('LASTS WEEKS', 540, 820, 70, RED, C.white, on(lt, we)); P('EYELID FULLY CLOSES', 540, 980, 58, C.ink, C.white, on(lt, wh)); P('SPREADS TO FACE', 540, 1130, 58, C.ink, C.white, on(lt, sp)); P('SEE A DOCTOR', 540, 1380, 84, C.yellow, C.ink, on(lt, dr - 0.1)); } });
    cue(st, 'whoosh'); cue(st + we, 'slam', { gain: 0.5 }); cue(st + wh, 'pop', { gain: 0.4 }); cue(st + sp, 'pop', { gain: 0.4 }); cue(st + dr, 'ding', { gain: 0.6 }); }

  { const st = cut(8), re = Wd('rest.', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('REST', 790, 330, 90, C.yellow, C.ink, on(lt, re)); } });
    cue(st, 'whoosh'); cue(st + re, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
