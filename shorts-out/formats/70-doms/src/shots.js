// WHY DO MUSCLES HURT TWO DAYS AFTER A WORKOUT: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', MUS = '#C94B5E', MUSD = '#A33A4C', MUSL = '#E37A8A', BLUE = '#6FA8DC', ORG = '#F29B38';
// muscle fibre bundle: n horizontal fibres; dmg 0..1 shows tears, glow 0..1 inflammation
function fibres(x, y, w, h, n, dmg = 0, glow = 0, t = 0) {
  const fh = h / n;
  if (glow) { ctx.save(); ctx.globalAlpha = glow * (0.35 + 0.2 * Math.sin(t * 9)); rr(x - 24, y - 24, w + 48, h + 48, 40, ORG); ctx.restore(); }
  for (let k = 0; k < n; k++) {
    const yy = y + k * fh; rr(x, yy + 3, w, fh - 6, fh / 2, k % 2 ? MUS : MUSL); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(x, yy + 3, w, fh - 6, fh / 2); ctx.stroke();
    if (dmg > 0 && (k === 1 || k === 3 || k === 4)) { const tx = x + w * (0.25 + 0.17 * k) % w; const a = clamp(dmg * 1.4 - k * 0.1, 0, 1); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx - 22, yy + 4); ctx.lineTo(tx + 8, yy + fh * 0.35); ctx.lineTo(tx - 10, yy + fh * 0.65); ctx.lineTo(tx + 22, yy + fh - 4); ctx.stroke(); ctx.restore(); } }
  }
}
function dumbbell(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-90, -9, 180, 18, 8, '#6B6B76'); for (const sx of [-1, 1]) { rr(sx * 70 - 22, -48, 44, 96, 12, C.ink); rr(sx * 100 - 14, -34, 28, 68, 10, '#44444F'); } ctx.restore(); }
function flask(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-40, -120); ctx.lineTo(40, -120); ctx.lineTo(40, -60); ctx.lineTo(120, 90); ctx.quadraticCurveTo(130, 130, 90, 130); ctx.lineTo(-90, 130); ctx.quadraticCurveTo(-130, 130, -120, 90); ctx.lineTo(-40, -60); ctx.closePath(); ctx.fillStyle = '#D9F0F7'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-70, 40); ctx.lineTo(70, 40); ctx.lineTo(112, 100); ctx.lineTo(-112, 100); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), mu = Wd('muscles', 0) - st, tw = Wd('two', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero flexes, calendar 2 days drops in',
      draw(lt, d, t) { K.room(); const f = on(lt, mu);
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.hip, Math.min(f, 1)), eyes: 'wide', mouth: lt > tw ? 'o' : 'smile', brow: 0.6 });
        if (lt > tw) K.calendar(840, lerp(-200, 760, eob(seg(lt, tw, tw + 0.45))), 0.9, '2', 'DAYS', 0.08);
        P('MUSCLES HURT LATER?', 540, 330, 66, C.yellow, C.ink, on(lt, mu)); } });
    cue(st, 'whoosh'); cue(st + mu, 'pop', { gain: 0.5 }); cue(st + tw, 'thud', { gain: 0.5 }); }

  { const st = cut(1), la = Wd('lactic', 1) - st, dr = Wd('dropped', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.07, note: 'lactic acid flask, red X on dropped',
      draw(lt, d, t) { fillAll(C.bg); flask(540, 880, 2.2); const b = on(lt, la); for (let k = 0; k < 4; k++) { const u = (t * 0.6 + k / 4) % 1; ctx.save(); ctx.globalAlpha = Math.min(b, 1) * (1 - u); circle(430 + k * 70, 1000 - u * 380, 18 + k * 4, '#FFFFFF'); ctx.restore(); }
        if (lt > dr - 0.1) K.redX(540, 900, lerp(2.6, 1.8, eo(seg(lt, dr - 0.1, dr + 0.2))), 1);
        P('LACTIC ACID', 540, 330, 84, C.yellow, C.ink, on(lt, la)); if (lt > dr - 0.1) P('MOSTLY DROPPED', 540, 460, 56, RED, C.white, on(lt, dr - 0.1)); } });
    cue(st, 'whoosh'); cue(st + la, 'pop', { gain: 0.5 }); cue(st + dr - 0.1, 'slam', { gain: 0.6 }); }

  { const st = cut(2), ti = Wd('tiny', 2) - st, fb = Wd('fibers', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.1, note: 'zoom into fibres, tears appear',
      draw(lt, d, t) { fillAll(C.bg); fibres(120, 640, 840, 520, 5, clamp((lt - ti) / 0.9, 0, 1), 0, t);
        P('TINY DAMAGE', 540, 330, 88, C.yellow, C.ink, on(lt, ti)); if (lt > fb) P('INSIDE MUSCLE FIBERS', 540, 460, 54, C.ink, C.white, on(lt, fb)); } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.5 }); cue(st + ti + 0.6, 'tock', { gain: 0.4 }); cue(st + fb, 'pop', { gain: 0.4 }); }

  { const st = cut(3), lo = Wd('lowering', 3) - st, dh = Wd('downhill', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'hero lowers a dumbbell slowly, arrow down',
      draw(lt, d, t) { K.room(); const p = eio(seg(lt, lo - 0.2, lo + 1.6));
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.armPose(K.ARM.point, K.ARM.down, p), eyes: 'wide', mouth: 'flat', brow: 0.4, holding: (x, y) => dumbbell(x, y, 0.8) });
        K.arrow(860, 700, 260, Math.PI / 2, Math.min(on(lt, lo), 1));
        P('LOWERING = MOST SORE', 540, 330, 56, C.yellow, C.ink, on(lt, lo)); if (lt > dh) P('RUNNING DOWNHILL TOO', 540, 460, 50, C.ink, C.white, on(lt, dh)); } });
    cue(st, 'whoosh'); cue(st + lo, 'pop', { gain: 0.5 }); cue(st + dh, 'pop', { gain: 0.4 }); }

  { const st = cut(4), inf = Wd('inflammation', 4) - st, hu = Wd('hurt', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.08, note: 'fibres glow orange, pain spark',
      draw(lt, d, t) { fillAll(C.bg); fibres(120, 640, 840, 520, 5, 1, on(lt, inf), t); if (lt > hu - 0.2) { K.burst(820, 560, 1.2, Math.min(on(lt, hu - 0.2), 1)); bigText('OW!', 820, 560, 96, RED, -0.12); }
        P('THEN INFLAMMATION', 540, 330, 70, ORG, C.ink, on(lt, inf - 0.3)); } });
    cue(st, 'whoosh'); cue(st + inf, 'pop', { gain: 0.5 }); cue(st + hu - 0.2, 'boing', { gain: 0.5 }); }

  { const st = cut(5), pk = Wd('peaks', 5) - st, fa = Wd('fades', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.06, note: 'soreness curve peaks at 2-3 days',
      draw(lt, d, t) { fillAll(C.bg); const x0 = 140, x1 = 940, y0 = 1140, p = clamp((lt - 0.2) / 2.2, 0, 1);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, 640); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
        const f = (u) => y0 - 40 - 520 * Math.exp(-Math.pow((u - 0.45) / 0.2, 2)); ctx.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60 * p; const x = x0 + u * (x1 - x0), y = f(u); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.stroke();
        ['0', '1', '2', '3', '4'].forEach((s, k) => bigText(s, x0 + 40 + k * 190, y0 + 70, 56, C.ink, 0)); bigText('DAYS', 540, y0 + 150, 48, C.ink, 0);
        if (lt > pk) { const px = x0 + 0.45 * (x1 - x0); K.pill('PEAK', px, f(0.45) - 70, 58, RED, C.white, on(lt, pk)); }
        P('PEAKS 2-3 DAYS LATER', 540, 330, 60, C.yellow, C.ink, on(lt, pk - 0.3)); if (lt > fa) P('THEN FADES', 540, 460, 56, C.cyan, C.ink, on(lt, fa)); } });
    cue(st, 'whoosh'); cue(st + pk, 'pop', { gain: 0.5 }); cue(st + fa, 'tock', { gain: 0.4 }); }

  { const st = cut(6), de = Wd('debate', 6) - st, ne = Wd('nerve', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.07, note: 'question marks, nerve ending on fibre',
      draw(lt, d, t) { fillAll(C.bg); fibres(120, 760, 840, 360, 4, 0.3, 0, t);
        const q = on(lt, de); for (let k = 0; k < 3; k++) { const u = (t * 0.7 + k / 3) % 1; ctx.save(); ctx.globalAlpha = Math.min(q, 1) * (1 - u * 0.6); bigText('?', 250 + k * 290, 700 - u * 140, 150, C.yellow, 0); ctx.restore(); }
        const n = on(lt, ne); if (n) { ctx.save(); ctx.globalAlpha = Math.min(n, 1); ctx.strokeStyle = C.yellow; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(540, 1260); ctx.bezierCurveTo(540, 1180, 600, 1160, 600, 1100); ctx.stroke(); circle(600, 1100, 22 + 6 * Math.sin(t * 12), C.yellow); ctx.restore(); }
        P('STILL DEBATED', 540, 330, 84, C.ink, C.white, on(lt, de)); if (lt > ne) P('NERVE ENDINGS?', 540, 460, 62, C.yellow, C.ink, on(lt, ne)); } });
    cue(st, 'whoosh'); cue(st + de, 'pop', { gain: 0.5 }); cue(st + ne, 'pop', { gain: 0.5 }); }

  { const st = cut(7), sf = Wd('stiff', 7) - st, wh = Wd('Which', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'stiff hero, then which day question',
      draw(lt, d, t) { K.room(); const w = lt > wh; const sw = Math.sin(t * 5) * 0.04;
        K.man({ x: 540 + (w ? 0 : Math.sin(t * 5) * 14), y: 1290, s: 1.9, arm: w ? K.ARM.point : K.ARM.hip, finger: w ? Math.sin(lt * 11) * 0.35 : 0, eyes: 'n', mouth: w ? 'smirk' : 'flat', brow: w ? 0.3 : 0.8, frown: !w, smirk: w });
        if (!w) P('STIFF LEGS', 540, 330, 84, RED, C.white, on(lt, sf)); else P('WHICH DAY HURTS MOST?', 540, 330, 62, C.yellow, C.ink, on(lt, wh)); } });
    cue(st, 'whoosh'); cue(st + sf, 'boing', { gain: 0.4 }); cue(st + wh, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
