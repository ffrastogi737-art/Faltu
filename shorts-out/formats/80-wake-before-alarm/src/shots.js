// WHY DO YOU WAKE UP RIGHT BEFORE YOUR ALARM: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', BLUE = '#6FA8DC', ORG = '#F29B38', DROP = '#5BC0EB', NIGHT = '#27305A';
function alarm(x, y, s, t, ring, hh = 0.2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const sh = ring ? Math.sin(t * 60) * 0.06 : 0; ctx.rotate(sh);
  circle(-110, -150, 55, RED); circle(110, -150, 55, RED); circle(0, 0, 170, '#C9CED6'); circle(0, 0, 145, C.white);
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.lineWidth = k % 3 ? 5 : 10; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 120, -Math.cos(a) * 120); ctx.lineTo(Math.sin(a) * 138, -Math.cos(a) * 138); ctx.stroke(); }
  ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); const ha = hh * TAU; ctx.lineTo(Math.sin(ha) * 70, -Math.cos(ha) * 70); ctx.stroke();
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -108); ctx.stroke(); circle(0, 0, 12, C.ink); ctx.restore();
}
function bed(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-330, 20, 660, 60, 14, '#8A5A3C'); rr(-330, 80, 30, 80, 6, '#8A5A3C'); rr(300, 80, 30, 80, 6, '#8A5A3C'); rr(-310, -40, 620, 80, 30, '#EDEDF2'); rr(-310, -10, 360, 70, 26, '#6FA8DC'); rr(-300, -70, 150, 60, 28, '#FFFFFF'); ctx.restore(); }
function sleeper(x, y, s, z, t) { bed(x, y, s); ctx.save(); ctx.translate(x - 210 * s, y - 100 * s); circle(0, 0, 62 * s, C.skin); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(-18 * s, -4, 12 * s, 0.2, Math.PI - 0.2); ctx.arc(22 * s, -4, 12 * s, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
  for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; ctx.globalAlpha = z * Math.sin(u * Math.PI); bigText('Z', x - 120 * s + k * 50 * s, y - 220 * s - u * 200, 70 + k * 18, C.ink, 0, 1); } ctx.globalAlpha = 1; }
function hormone(x, y, s, t, act) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 5; k++) { const u = (t * 0.9 + k / 5) % 1; ctx.globalAlpha = act * Math.sin(u * Math.PI); circle(-200 + k * 100, lerp(160, -200, u), 24, DROP); } ctx.globalAlpha = 1; ctx.restore(); }
function therm(x, y, s, lvl) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-34, -230, 68, 360, 34, C.white); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-34, -230, 68, 360, 34); ctx.stroke(); circle(0, 150, 62, RED); const h = lerp(40, 300, lvl); rr(-16, 130 - h, 32, h + 20, 16, RED); ctx.restore(); }
function sun(x, y, r, a) { ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 12; k++) { const g = k / 12 * TAU; ctx.lineWidth = 16; ctx.strokeStyle = C.yellow; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + Math.cos(g) * (r + 20), y + Math.sin(g) * (r + 20)); ctx.lineTo(x + Math.cos(g) * (r + 70), y + Math.sin(g) * (r + 70)); ctx.stroke(); } circle(x, y, r, C.yellow); ctx.restore(); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), wk = Wd('wake', 0) - st, al = Wd('alarm', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'alarm clock rings over sleeper',
      draw(lt, d, t) { fillAll(C.bg); alarm(540, 640, 1.3, t, lt > al - 0.1, 0.2); sleeper(540, 1120, 1.0, 1 - on(lt, wk), t);
        P('WAKE UP', 540, 270, 80, C.yellow, C.ink, on(lt, wk - 0.2)); if (lt > al - 0.2) P('BEFORE ALARM?', 540, 400, 74, RED, C.white, on(lt, al - 0.2)); } });
    cue(st, 'whoosh'); cue(st + wk, 'pop', { gain: 0.5 }); cue(st + al, 'alarm', { dur: 0.5, gain: 0.35 }); }

  { const st = cut(1), tm = Wd('time', 1) - st, pl = Wd('plan', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.08, note: 'clock with plan tag, brain thought',
      draw(lt, d, t) { fillAll(C.bg); alarm(540, 900, 1.9, t, false, lerp(0.2, 0.25, eo(seg(lt, 0, 2))));
        if (lt > pl - 0.2) { const a = Math.min(on(lt, pl - 0.2), 1.1); ctx.save(); ctx.translate(840, 560); ctx.scale(a, a); K.arrow(0, 0, 150, 2.3, 1); ctx.restore(); }
        P('YOUR BODY TRACKS', 540, 270, 62, ORG, C.ink, on(lt, 0.1)); if (lt > tm - 0.2) P('THE TIME YOU PLAN', 540, 400, 62, C.yellow, C.ink, on(lt, tm - 0.2)); } });
    cue(st, 'whoosh'); cue(st + tm, 'pop', { gain: 0.5 }); cue(st + pl, 'ding', { gain: 0.4 }); }

  { const st = cut(2), six = Wd('six', 2) - st, su = Wd('surge', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 920], zoom: 0.08, note: 'night sleeper, 6am sign, hormone surge',
      draw(lt, d, t) { fillAll(NIGHT); sleeper(540, 1040, 1.05, 1, t); hormone(540, 760, 1.2, t, eo(seg(lt, su - 0.1, su + 0.5)));
        ctx.save(); ctx.globalAlpha = Math.min(on(lt, six - 0.1), 1); P('6:00 AM', 540, 585, 90, C.white, C.ink, 1); ctx.restore();
        P('EXPECT 6 AM', 540, 270, 72, C.yellow, C.ink, on(lt, six - 0.2)); if (lt > su - 0.2) P('HORMONE SURGE', 540, 400, 70, RED, C.white, on(lt, su - 0.2)); } });
    cue(st, 'whoosh'); cue(st + six, 'pop', { gain: 0.5 }); cue(st + su, 'riser', { dur: 0.6, gain: 0.35 }); }

  { const st = cut(3), nn = Wd('nine', 3) - st, ns = Wd('surge', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 920], zoom: 0.08, note: 'expects nine, no surge, red X',
      draw(lt, d, t) { fillAll(NIGHT); sleeper(540, 1040, 1.05, 1, t);
        ctx.save(); ctx.globalAlpha = Math.min(on(lt, nn - 0.1), 1); P('9:00 AM', 540, 585, 90, C.white, C.ink, 1); ctx.restore();
        if (lt > ns - 0.1) K.redX(540, 880, 1.6, Math.min(on(lt, ns - 0.1), 1));
        P('EXPECT NINE?', 540, 270, 72, C.yellow, C.ink, on(lt, nn - 0.2)); if (lt > ns - 0.2) P('NO SURGE', 540, 400, 76, RED, C.white, on(lt, ns - 0.2)); } });
    cue(st, 'whoosh'); cue(st + nn, 'pop', { gain: 0.5 }); cue(st + ns, 'slam', { gain: 0.3 }); }

  { const st = cut(4), cl = Wd('clock', 4) - st, co = Wd('cortisol', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.08, note: 'thermometer rises, hormone drops',
      draw(lt, d, t) { fillAll(C.bg); therm(300, 950, 1.7, eo(seg(lt, 0.2, 2.8))); hormone(760, 1000, 1.2, t, eo(seg(lt, co - 0.2, co + 0.4)));
        P('BODY CLOCK', 540, 270, 76, ORG, C.ink, on(lt, cl - 0.2)); if (lt > co - 0.2) P('LIFTS CORTISOL', 540, 400, 70, RED, C.white, on(lt, co - 0.2)); } });
    cue(st, 'whoosh'); cue(st + cl, 'pop', { gain: 0.5 }); cue(st + co, 'plop', { gain: 0.5 }); }

  { const st = cut(5), pu = Wd('pulls', 5) - st, bp = Wd('beep', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.1, note: 'hero wakes, sun, clock not yet ringing',
      draw(lt, d, t) { K.room(); sun(860, 520, 90, eo(seg(lt, pu, pu + 0.5))); alarm(220, 640, 0.8, t, false, 0.24);
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.down, eyes: lt > pu ? 'wide' : 'closed', mouth: lt > pu ? 'o' : 'flat', brow: 0.5 });
        P('PULLS YOU OUT', 540, 270, 72, C.yellow, C.ink, on(lt, pu - 0.2)); if (lt > bp - 0.2) P('BEFORE THE BEEP', 540, 400, 68, RED, C.white, on(lt, bp - 0.2)); } });
    cue(st, 'whoosh'); cue(st + pu, 'pop', { gain: 0.5 }); cue(st + bp, 'ding', { gain: 0.5 }); }

  { const st = cut(6), db = Wd('debate', 6) - st, rh = Wd('rhythm', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.08, note: 'two options planning vs rhythm',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, db), b = on(lt, rh - 0.2);
        ctx.save(); ctx.translate(300, 900); ctx.scale(Math.min(a, 1.05), Math.min(a, 1.05)); alarm(0, 0, 1.0, t, false, 0.2); ctx.restore();
        ctx.save(); ctx.translate(790, 900); ctx.scale(Math.min(b, 1.05), Math.min(b, 1.05)); sun(0, 0, 100, 1); ctx.restore();
        P('OR', 545, 900, 70, RED, C.white, 1);
        P('SCIENTISTS DEBATE', 540, 270, 64, ORG, C.ink, on(lt, db - 0.2)); if (lt > rh - 0.2) P('PLAN OR RHYTHM?', 540, 400, 66, C.yellow, C.ink, on(lt, rh - 0.2)); } });
    cue(st, 'whoosh'); cue(st + db, 'pop', { gain: 0.5 }); cue(st + rh, 'pop', { gain: 0.5 }); }

  { const st = cut(7), er = Wd('below', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('DO YOU WAKE', 540, 270, 70, C.yellow, C.ink, on(lt, 0.1)); P('EARLY?', 540, 400, 80, RED, C.white, on(lt, er - 0.2)); } });
    cue(st, 'whoosh'); cue(st + er, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
