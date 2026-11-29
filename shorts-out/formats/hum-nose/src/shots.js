// WHAT IF YOU SWALLOW GUM?: the shot list (the only file that changes per video, with script.json).
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// It runs until the next shot's `at`; the last one ends at T.dur. Cut = L(i) - 0.08 (picture changes just before the line).
// Sound: cue(t, type, { gain, dur }): types tools/mix.py knows are listed in STYLE.md.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, ell, circle, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';


// ── head cutaway: side profile facing right, origin = head centre ──
const PATH_NOSE = [[40, 560], [40, 330], [40, 120], [70, 70], [350, 40], [520, 30]];
const PATH_MOUTH = [[40, 560], [40, 330], [40, 140], [140, 165], [330, 185], [520, 190]];
function along(P, u) { const n = P.length - 1, f = Math.min(0.9999, Math.max(0, u)) * n, k = Math.floor(f), r = f - k; return [lerp(P[k][0], P[k + 1][0], r), lerp(P[k][1], P[k + 1][1], r)]; }
function headCut(x, y, s, t, o = {}) {
  const { buzz = 0, flow = 0, route = 'nose', block = false, mouthOpen = false } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 330, 390, C.skin); ell(335, 10, 70, 56, C.skin); ell(-90, -150, 250, 190, '#5B3A29');
  ctx.beginPath(); ctx.moveTo(-60, 420); ctx.lineTo(-60, 800); ctx.lineTo(160, 800); ctx.lineTo(160, 420); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  rr(-130, 560, 340, 260, 30); ctx.fillStyle = C.shirt; ctx.fill();
  // nasal passage + mouth cavity + throat, flat cutaway
  line([[70, 70], [350, 40]], C.pink, 56); line([[70, 70], [350, 40]], C.pinkLight, 26);
  ell(150, 170, 150, 52, '#B03A48'); if (mouthOpen) { ell(300, 185, 80, 36, C.ink); }
  line([[40, 120], [40, 560]], C.pink, 100); line([[40, 120], [40, 560]], C.pinkLight, 54);
  ell(42, 70, 62, 62, C.pink);
  // vocal folds
  const gap = 8 + Math.sin(t * 60) * 7 * buzz;
  ctx.beginPath(); ctx.moveTo(-10, 330); ctx.lineTo(40 - gap, 345); ctx.lineTo(-10, 372); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ctx.beginPath(); ctx.moveTo(90, 330); ctx.lineTo(40 + gap, 345); ctx.lineTo(90, 372); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  // eye
  circle(190, -80, 22, C.white); circle(198, -80, 11, C.ink);
  // air particles
  if (flow > 0) {
    const P = route === 'nose' ? PATH_NOSE : PATH_MOUTH;
    for (let i = 0; i < 10; i++) {
      let u = ((t * 0.5 + i / 10) % 1);
      if (block) u = Math.min(u, 0.62 + rnd(i) * 0.04);
      const [px, py] = along(P, u), jx = block && u >= 0.6 ? Math.sin(t * 40 + i) * 6 : 0;
      circle(px + jx, py, 11, C.white); ctx.globalAlpha = 0.5; circle(px + jx, py, 17, C.cyan); ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
function pinchHand(x, y, s, a) { // fingers pinching the nose tip (local to head centre)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ell(372, -12, 38, 62, C.skin, 0.2); ell(372, -12, 38, 62, 'rgba(0,0,0,0)'); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(372, -12, 38, 62, 0.2, 0, 7); ctx.stroke();
  line([[400, -40], [560, -220]], C.skin, 60); ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const PINCH = { e: [230, -90], h: [44, -322] };

  { // 1 hook
    const st = cut(0), cant = Wd("can't", 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], note: 'man pinches nose, tries to hum, red X on cant',
      draw(lt) {
        K.room();
        const arm = K.armPose(K.ARM.down, PINCH, eio(seg(lt, 0, 0.4)));
        K.man({ x: 540, y: 1180, s: 1.6, arm, mouth: lt > 1.0 ? 'o' : 'flat', eyes: lt > cant ? 'wide' : 'n', brow: lt > cant ? 1 : 0.2 });
        if (lt > 1.1) bigText('MMM?', 800, 520, 90, C.white, 0.15, eob(seg(lt, 1.1, 1.3)));
        if (lt > cant) K.redX(540, 700, lerp(1.9, 1, eo(seg(lt, cant, cant + 0.2))), 1);
      } });
    cue(st + 0.1, 'whoosh'); cue(st + 0.5, 'pop', { gain: 0.5 }); cue(st + cant, 'slam');
  }
  { // 2 throat
    const st = cut(1), thr = Wd('throat', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.12, note: 'head cutaway, tag on throat',
      draw(lt, d, t) {
        K.xray(t); headCut(430, 760, 1.0, t, {});
        K.tag('YOUR THROAT', 780, 1000, 480, 950, 62, lt > thr ? eob(seg(lt, thr, thr + 0.3)) : 0);
        K.pill('A HUM STARTS HERE', 540, 330, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + thr, 'pop');
  }
  { // 3 vocal folds buzz
    const st = cut(2), fl = Wd('flaps', 2) - st, bz = Wd('buzz', 2) - st;
    add({ id: 'S03', at: st, cam: [470, 1090], zoom: 0.25, note: 'zoom to folds, they buzz',
      draw(lt, d, t) {
        K.xray(t); const z = 1 + 0.9 * eio(seg(lt, 0, 0.8));
        headCut(540 - 40 * z, 760 - 560 * (z - 1), z, t, { buzz: lt > bz ? 1 : 0, flow: lt > fl ? 1 : 0.0 });
        K.pill('VOCAL FOLDS', 540, 380, 60, C.yellow, C.ink, lt > fl ? eob(seg(lt, fl, fl + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fl, 'slide', { dur: 1.0 }); cue(st + bz, 'alarm', { dur: 1.2, gain: 0.4 });
  }
  { // 4 air leaves via nose
    const st = cut(3), nose = Wd('nose', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'air flows out the nose',
      draw(lt, d, t) {
        K.xray(t); headCut(400, 740, 1.0, t, { buzz: 1, flow: 1, route: 'nose' });
        K.pill('AIR MUST KEEP MOVING', 540, 330, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        if (lt > nose) K.arrow(870, 790, 150, 0, eob(seg(lt, nose, nose + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.5, gain: 0.5 });
  }
  { // 5 blocked
    const st = cut(4), go = Wd('go', 4) - st, dies = Wd('dies', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.15, note: 'fingers pinch, air piles up, buzz stops',
      draw(lt, d, t) {
        K.xray(t); const pinch = eio(seg(lt, 0, 0.35));
        headCut(400, 740, 1.0, t, { buzz: lt > dies ? 0 : 1, flow: 1, block: true });
        pinchHand(400, 740, 1.0, pinch);
        if (lt > go) K.redX(870, 770, lerp(1.9, 1, eo(seg(lt, go, go + 0.2))) * 0.8, 1);
        if (lt > dies) bigText('SILENCE', 540, 330, 110, C.white, -0.05, eob(seg(lt, dies, dies + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + go, 'slam'); cue(st + dies, 'tock');
  }
  { // 6 mouth open works
    const st = cut(5), works = Wd('works', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], note: 'mouth open, air leaves via mouth, green check',
      draw(lt, d, t) {
        K.xray(t); headCut(400, 740, 1.0, t, { buzz: 1, flow: 1, route: 'mouth', mouthOpen: true });
        pinchHand(400, 740, 1.0, 1);
        K.pill('MOUTH OPEN = HUM', 540, 330, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        if (lt > works) { ctx.save(); ctx.translate(870, 770); ctx.scale(eob(seg(lt, works, works + 0.3)), eob(seg(lt, works, works + 0.3))); ell(0, 0, 70, 70, '#2EE86B'); line([[-30, 0], [-8, 24], [34, -26]], C.white, 16); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + works, 'sparkle', { dur: 0.8 });
  }
  { // 7 ending
    const st = cut(6), tryit = Wd('try', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'hero smirks, points at viewer',
      draw(lt) {
        K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 540, y: 1290, s: 2.0, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: lt > tryit ? 'grin' : 'smirk', brow: 0.3, smirk: true });
      } });
    cue(st, 'whoosh'); cue(st + tryit, 'pop', { gain: 0.6 });
  }
  return { shots: S, cues: CUES };
}
