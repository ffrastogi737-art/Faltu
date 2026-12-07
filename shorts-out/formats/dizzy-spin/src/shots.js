// WHY YOU GET DIZZY WHEN YOU SPIN: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, circle, ell, fillAll } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

// the inner-ear loop: ring + fluid dots. rot = ring rotation, ph = fluid phase (radians)
function ringLoop(cx, cy, R, rot, ph, tilt = 1, hue = C.cyan) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1, tilt);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.lineWidth = 64; ctx.strokeStyle = C.navy2 || '#16324A'; ctx.stroke();
  ctx.lineWidth = 46; ctx.strokeStyle = '#20587E'; ctx.stroke();
  ctx.rotate(rot);
  for (let i = 0; i < 9; i++) { const a = ph + i * 0.2; circle(Math.cos(a) * R, Math.sin(a) * R, 15, hue); }
  ctx.restore();
}
function swirl(x, y, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let i = 0; i < 40; i++) { const q = i / 40, an = q * 9 + t * 5 + k * 3.1, r = 12 + q * 70; const px = x + Math.cos(an) * r, py = y + Math.sin(an) * r * 0.45; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  ctx.restore();
}
function eye(x, y, s, look, lid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 220, 150 * (1 - lid), C.white); ctx.beginPath(); ctx.ellipse(0, 0, 220, 150 * (1 - lid), 0, 0, 7); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(look * 110, 0, 84, '#4A90C2'); circle(look * 110, 0, 42, C.ink); circle(look * 110 - 22, -22, 14, C.white);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 hook: hero wobbles, dizzy swirl
  { const st = cut(0), wd = Wd('dizzy', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], note: 'room, hero sways with swirl over head',
      draw(lt, d, t) { K.room(); ctx.save(); ctx.translate(540, 1500); ctx.rotate(Math.sin(lt * 5) * 0.07 * eo(seg(lt, 0, 0.6))); ctx.translate(-540, -1500);
        K.man({ x: 540, y: 1180, s: 1.6, arm: K.ARM.down, mouth: 'o', eyes: lt > wd ? 'closed' : 'wide', brow: 0.7 });
        ctx.restore(); swirl(540, 400, lt, clamp(lt * 3)); } });
    cue(st + wd, 'boing', { gain: 0.5 }); }

  // 2 three loops in the ear
  { const st = cut(1), fl = Wd('fluid', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.12, note: 'x-ray: three fluid loops',
      draw(lt, d, t) { K.xray(t);
        const a = eob(seg(lt, 0.1, 0.5)), b = eob(seg(lt, 0.4, 0.8)), c = eob(seg(lt, 0.7, 1.1));
        ctx.save(); ctx.translate(540, 760);
        ctx.save(); ctx.scale(a, a); ringLoop(0, 0, 230, 0, lt * 1.2, 1); ctx.restore();
        ctx.save(); ctx.scale(b, b); ringLoop(-120, -120, 170, 0.8, lt * 1.1, 0.55); ctx.restore();
        ctx.save(); ctx.scale(c, c); ringLoop(120, -90, 150, -0.6, lt * 1.3, 0.5); ctx.restore();
        ctx.restore();
        K.pill('INNER EAR', 540, 330, 64, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('FLUID', 540, 1120, 72, C.yellow, C.ink, lt > fl ? eob(seg(lt, fl, fl + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + 0.45, 'pop', { gain: 0.5 }); cue(st + 0.75, 'pop', { gain: 0.5 }); }

  // 3 spin: loop rotates, fluid slides, brain says turning
  { const st = cut(2), tn = Wd('turning', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], note: 'loop spins, fluid slides, TURNING tag',
      draw(lt, d, t) { K.xray(t);
        ringLoop(540, 780, 270, lt * 4, lt * 4 - 0.5 * Math.sin(lt * 3), 1);
        K.arrow(540, 520, 120, Math.PI / 2, 1);
        K.pill('YOU SPIN', 540, 360, 64, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('BRAIN: TURNING!', 540, 1130, 66, C.yellow, C.ink, lt > tn ? eob(seg(lt, tn, tn + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.8, gain: 0.5 }); cue(st + tn, 'pop'); }

  // 4 you stop, fluid does not
  { const st = cut(3), nt = Wd('not', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'ring freezes, fluid keeps moving',
      draw(lt, d, t) { K.xray(t);
        const stopT = 0.5, fr = lt < stopT ? lt * 4 : stopT * 4 + (lt - stopT) * 0; const ph = lt * 4 - 0.4 + (lt > stopT ? (lt - stopT) * 3.5 : 0);
        ringLoop(540, 780, 270, fr, ph, 1);
        if (lt > 0.35) K.pill('YOU STOP', 540, 360, 66, C.ink, C.white, eob(seg(lt, 0.35, 0.65)));
        if (lt > nt) { K.redX(540, 780, 1.1, 1); } } });
    cue(st, 'whoosh'); cue(st + nt, 'slam', { gain: 0.6 }); }

  // 5 sloshing, shouting turning turning
  { const st = cut(4), tn = Wd('turning', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 780], note: 'fluid sloshes, TURNING bubbles',
      draw(lt, d, t) { K.xray(t);
        ringLoop(540, 780, 270, 0, lt * 3 * Math.exp(-lt * 0.4) + 1, 1);
        const p = Math.abs(Math.sin(lt * 6));
        bigText('TURNING!', 540, 400 + (lt % 1.2 < 0.6 ? -14 : 8), 110, C.yellow, -0.05, 0.85 + 0.15 * p);
        bigText('TURNING!', 540, 1140, 92, C.red, 0.05, 0.85 + 0.15 * (1 - p)); } });
    cue(st, 'whoosh'); cue(st, 'bubbles', { dur: L(5) - st - 0.2, gain: 0.5 }); }

  // 6 eyes see a still room
  { const st = cut(5), sl = Wd('still', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 820], note: 'calm room, eyes wide, STILL tag',
      draw(lt) { K.room(); K.man({ x: 540, y: 1180, s: 1.6, arm: K.ARM.down, mouth: 'flat', eyes: 'wide', brow: 0.4 });
        K.pill('THE ROOM: STILL', 540, 300, 64, C.cyan, C.ink, lt > sl ? eob(seg(lt, sl, sl + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + sl, 'pop'); }

  // 7 two stories mismatch
  { const st = cut(6), ms = Wd('match', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'EAR vs EYES cards, red not-equal',
      draw(lt, d, t) { fillAll(C.bg);
        const a = eob(seg(lt, 0.1, 0.45)), b = eob(seg(lt, 0.5, 0.85));
        ctx.save(); ctx.translate(540, 620); ctx.scale(a, a); ctx.rotate(-0.04); ctx.fillStyle = C.red; ctx.fillRect(-400, -140, 800, 280); ctx.restore();
        bigText('EARS: SPINNING', 540, 620, 100, C.white, -0.04, a);
        ctx.save(); ctx.translate(540, 1000); ctx.scale(b, b); ctx.rotate(0.04); ctx.fillStyle = C.cyan; ctx.fillRect(-400, -140, 800, 280); ctx.restore();
        bigText('EYES: STILL', 540, 1000, 100, C.white, 0.04, b);
        if (lt > ms) K.redX(540, 810, lerp(0.8, 0.45, eo(seg(lt, ms, ms + 0.2))), 1); } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud', { gain: 0.6 }); cue(st + 0.7, 'thud', { gain: 0.6 }); cue(st + ms, 'slam', { gain: 0.6 }); }

  // 8 eyes flick, room swings
  { const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 780], note: 'big eye flicks side to side, background tilts',
      draw(lt) { fillAll(C.bg); ctx.save(); ctx.translate(540, 780); ctx.rotate(Math.sin(lt * 4) * 0.12); ctx.translate(-540, -780);
        ctx.fillStyle = C.sky; ctx.fillRect(-300, 300, W + 600, 220); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1100, W + 600, 700); ctx.restore();
        const ph = (lt * 2.6) % 1, look = ph < 0.8 ? -1 + 2 * eio(ph / 0.8) : 1 - 2 * eo((ph - 0.8) / 0.2);
        eye(540, 780, 1.55, look); K.arrow(250, 560, 90, Math.PI, 0.9); K.arrow(830, 560, 90, 0, 0.9); } });
    cue(st, 'whoosh'); for (let k = 0; k < 4; k++) cue(st + 0.4 + k * 0.7, 'tock', { gain: 0.5 }); }

  // 9 nystagmus
  { const st = cut(8), ny = Wd('nystagmus', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 820], note: 'NYSTAGMUS stamp over a flicking eye',
      draw(lt) { fillAll(C.bg);
        const ph = (lt * 3.2) % 1; eye(540, 560, 0.85, ph < 0.8 ? -1 + 2 * eio(ph / 0.8) : 1 - 2 * eo((ph - 0.8) / 0.2));
        const p = lt > ny ? eob(seg(lt, ny, ny + 0.3)) : 0;
        K.pill('NYSTAGMUS', 540, 1000, 92, C.ink, C.yellow, p); } });
    cue(st, 'whoosh'); cue(st + ny, 'pop'); }

  // 10 tilt your head: worse
  { const st = cut(9), wr = Wd('worse', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 800], note: 'hero tilts head, swirl, WORSE',
      draw(lt, d, t) { K.room(); const tilt = eio(seg(lt, 0.3, 0.9)) * 0.32;
        ctx.save(); ctx.translate(540, 1560); ctx.rotate(tilt + (lt > 1 ? Math.sin(lt * 9) * 0.03 : 0)); ctx.translate(-540, -1560);
        K.man({ x: 540, y: 1180, s: 1.6, arm: K.ARM.down, mouth: lt > 1 ? 'o' : 'flat', eyes: lt > 1 ? 'closed' : 'wide', brow: 0.6 }); ctx.restore();
        swirl(520 + tilt * 400, 400 + tilt * 120, lt * 1.5, clamp((lt - 0.8) * 3));
        if (lt > wr) bigText('WORSE!', 820, 620, 110, C.red, 0.15, eob(seg(lt, wr, wr + 0.2))); } });
    cue(st, 'whoosh'); cue(st + wr, 'slam', { gain: 0.6 }); }

  // 11 fluid settles, room stops
  { const st = cut(10), stl = Wd('settles', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 780], note: 'fluid slows, check mark',
      draw(lt, d, t) { K.xray(t);
        const slow = Math.exp(-lt * 1.2); ringLoop(540, 780, 270, 0, 2 + (1 - slow) * 3.2 + lt * 0.1, 1);
        K.pill('SETTLED', 540, 360, 78, C.cyan, C.ink, lt > stl ? eob(seg(lt, stl, stl + 0.25)) : 0);
        if (lt > stl + 0.4) { ctx.save(); ctx.globalAlpha = eo(seg(lt, stl + 0.4, stl + 0.7)); ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.moveTo(430, 1120); ctx.lineTo(510, 1200); ctx.lineTo(670, 1020); ctx.stroke(); ctx.restore(); } } });
    cue(st, 'whoosh'); cue(st + stl, 'sparkle', { dur: 1.0 }); }

  // 12 last line: hero smirks, swirl, loop to hook
  { const st = cut(11), fn = Wd('fine', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 760], note: 'hero points at head, swirl spins',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 540, y: 1290, s: 2.0, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        if (lt > Wd('spinning', 11) - st) swirl(540, 330, lt, 1); } });
    cue(st, 'whoosh'); cue(st + fn, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
