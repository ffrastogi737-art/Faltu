// WHY CAN'T YOU SMELL YOUR OWN HOUSE: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const FUME = '#9BD84A', FUME2 = '#7FBF35';
function fume(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a * 0.9; circle(x, y, r, FUME); circle(x + r * 0.75, y + r * 0.15, r * 0.7, FUME2); circle(x - r * 0.7, y + r * 0.2, r * 0.65, FUME2); ctx.restore(); }
function smoke(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a * 0.9; circle(x, y, r, '#6B7280'); circle(x + r * 0.7, y + r * 0.15, r * 0.7, '#4B5563'); circle(x - r * 0.7, y + r * 0.2, r * 0.65, '#4B5563'); ctx.restore(); }
function noseCut(cx, cy, s, lt, odor = true, adapt = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-170, 160); ctx.quadraticCurveTo(-210, -40, -80, -190); ctx.quadraticCurveTo(60, -300, 170, -120); ctx.quadraticCurveTo(250, 40, 150, 190); ctx.quadraticCurveTo(0, 250, -170, 160); ctx.closePath();
  ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke();
  ell(0, 20, 120, 110, C.pinkDark);
  for (let k = 0; k < 7; k++) { const x = -90 + k * 30, h = 34 + (k % 2) * 12; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x, -60 - h); ctx.stroke(); circle(x, -60 - h, 9, adapt > 0.5 ? '#CBB86A' : C.yellow); }
  if (odor) for (let k = 0; k < 5; k++) { const ph = ((lt * 0.7 + k * 0.2) % 1) * (1 - adapt * 0.8); fume(-100 + k * 50 + Math.sin(lt * 3 + k) * 12, 200 - ph * 260, 26, 1 - adapt * 0.7); }
  ctx.restore();
}
function brain(cx, cy, s, mood = 'on', lt = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ell(-60, 0, 130, 110, C.pinkLight); ell(60, 0, 130, 110, C.pinkLight); ell(0, 40, 150, 80, C.pinkLight);
  ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = C.pinkDark;
  for (const [x, y] of [[-90, -30], [-30, -50], [40, -40], [100, -20], [-60, 30], [50, 30]]) { ctx.beginPath(); ctx.arc(x, y, 28, 0.3, 3.4); ctx.stroke(); }
  if (mood === 'bored') { ctx.strokeStyle = C.ink; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-70, 40); ctx.lineTo(-30, 40); ctx.moveTo(30, 40); ctx.lineTo(70, 40); ctx.moveTo(-25, 85); ctx.lineTo(25, 85); ctx.stroke(); }
  else { circle(-40, 40, 14, C.ink); circle(40, 40, 14, C.ink); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 70, 26, 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.restore();
}
function door(x, y, s, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-130, -300, 260, 600, 12); ctx.fillStyle = '#2A1F18'; ctx.fill();
  ctx.save(); ctx.transform(1 - open * 0.75, 0, 0, 1, -130 * (1 - open * 0.75) - (-130), 0); rr(-130, -300, 260, 600, 12); ctx.fillStyle = '#B5733C'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); circle(90, 20, 16, C.yellow); ctx.restore();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  { const st = cut(0), wd = Wd('smell', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], note: 'hero sniffs, shrugs, fume everywhere around him',
      draw(lt, d, t) { K.room();
        K.man({ x: 540, y: 1180, s: 1.55, arm: K.ARM.down, mouth: 'flat', eyes: 'n', brow: 0.5 });
        for (let k = 0; k < 7; k++) { const ph = (lt * 0.5 + k * 0.14) % 1; fume(140 + (k % 4) * 270 + Math.sin(lt * 2 + k) * 20, 1500 - ph * 900 - (k % 3) * 60, 40, 0.8); }
        K.pill('MY HOUSE SMELLS: ???', 540, 330, 58, C.ink, C.white, eob(seg(lt, 0.5, 0.9))); } });
    cue(st + wd, 'pop', { gain: 0.5 }); }

  { const st = cut(1), no = Wd('nothing', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'guest PHEW vs you NOTHING',
      draw(lt, d, t) { fillAll(C.bg);
        const a = eob(seg(lt, 0.1, 0.45)), b = lt > no - 0.3 ? eob(seg(lt, no - 0.3, no + 0.1)) : 0;
        ctx.save(); ctx.translate(540, 480); ctx.scale(a, a); ctx.rotate(-0.04); ctx.fillStyle = C.cyan; ctx.fillRect(-420, -150, 840, 300); ctx.restore();
        bigText('GUEST: PHEW!', 540, 480, 96, C.white, -0.04, a);
        for (let k = 0; k < 4; k++) fume(240 + k * 200, 700 + Math.sin(lt * 4 + k) * 14, 34, a);
        ctx.save(); ctx.translate(540, 1010); ctx.scale(b, b); ctx.rotate(0.04); ctx.fillStyle = C.red; ctx.fillRect(-420, -150, 840, 300); ctx.restore();
        bigText('YOU: NOTHING', 540, 1010, 96, C.white, 0.04, b); } });
    cue(st, 'whoosh'); cue(st + 0.2, 'thud', { gain: 0.5 }); cue(st + no, 'slam', { gain: 0.5 }); }

  { const st = cut(2), rc = Wd('receptors', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.1, note: 'x-ray nose, yellow receptors, smell drifts in',
      draw(lt, d, t) { K.xray(t); noseCut(540, 720, 1.6, lt);
        K.pill('INSIDE YOUR NOSE', 540, 330, 62, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('RECEPTORS', 540, 1090, 74, C.yellow, C.ink, lt > rc ? eob(seg(lt, rc, rc + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + rc, 'pop'); cue(st + 0.5, 'bubbles', { dur: 1.5, gain: 0.3 }); }

  { const st = cut(3), dt = Wd('detected', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'signal dots travel nose to brain, SMELL! pill',
      draw(lt, d, t) { K.xray(t); noseCut(540, 1050, 1.0, lt); brain(540, 500, 1.1, 'on', lt);
        for (let k = 0; k < 5; k++) { const p = ((lt * 1.2 + k * 0.2) % 1); circle(540, lerp(880, 620, p), 16, C.yellow); }
        K.pill('SMELL DETECTED!', 540, 220, 70, C.yellow, C.ink, lt > dt ? eob(seg(lt, dt, dt + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.6, gain: 0.4 }); cue(st + dt, 'pop'); }

  { const st = cut(4), bo = Wd('bored', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'same fume repeats, brain gets bored, zzz',
      draw(lt, d, t) { K.xray(t); const bd = lt > bo; brain(540, 640, 1.6, bd ? 'bored' : 'on', lt);
        for (let k = 0; k < 6; k++) { const ph = (lt * 0.8 + k * 0.17) % 1; fume(180 + k * 140, 1150 - ph * 300, 24, 0.9); }
        if (bd) { for (let k = 0; k < 3; k++) bigText('Z', 780 + k * 70, 330 - k * 80 - ((lt * 40) % 20), 70 + k * 24, C.cyan, 0.1, eob(seg(lt, bo + k * 0.15, bo + 0.4 + k * 0.15))); } } });
    cue(st, 'whoosh'); cue(st + bo, 'boing', { gain: 0.5 }); }

  { const st = cut(5), mn = Wd('minute', 5) - st, hf = Wd('half', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 780], zoom: 0.1, note: 'stopwatch + smell meter drops to half',
      draw(lt, d, t) { fillAll(C.bg); K.stopwatch(540, 520, 1.4, lt * 1.3);
        const lvl = lerp(1, 0.5, eio(seg(lt, mn, hf + 0.6)));
        rr(240, 960, 600, 90, 45); ctx.fillStyle = '#D9D4C7'; ctx.fill(); rr(240, 960, 600 * lvl, 90, 45); ctx.fillStyle = FUME2; ctx.fill();
        K.pill('SMELL STRENGTH', 540, 900, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        if (lt > hf) bigText('50%', 540, 1130, 120, C.red, -0.03, eob(seg(lt, hf, hf + 0.25))); } });
    cue(st, 'whoosh'); cue(st + mn, 'tock'); cue(st + hf, 'slam', { gain: 0.5 }); }

  { const st = cut(6), bl = Wd('blindness', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'two name cards',
      draw(lt, d, t) { fillAll(C.bg);
        const a = eob(seg(lt, 0.1, 0.45)), b = lt > bl - 0.5 ? eob(seg(lt, bl - 0.5, bl - 0.15)) : 0;
        K.pill('OLFACTORY ADAPTATION', 540, 560, 52, C.ink, C.yellow, a); K.pill('NOSE BLINDNESS', 540, 900, 96, C.red, C.white, b);
        ctx.save(); ctx.globalAlpha = b; K.man({ x: 540, y: 1480, s: 0.7, arm: K.ARM.down, mouth: 'o', eyes: 'closed' }); ctx.restore(); } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop'); cue(st + bl - 0.4, 'slam', { gain: 0.5 }); }

  { const st = cut(7), br = Wd('broken', 7) - st, fl = Wd('filtering', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'nose with green tick, brain filter funnel',
      draw(lt, d, t) { K.xray(t); noseCut(540, 1000, 0.95, lt, false); brain(540, 480, 1.0, 'on', lt);
        K.pill('NOT BROKEN', 540, 180, 66, C.cyan, C.ink, eob(seg(lt, br - 0.2, br + 0.1)));
        if (lt > br) { ctx.save(); ctx.globalAlpha = eo(seg(lt, br, br + 0.3)); ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.strokeStyle = C.leaf; ctx.beginPath(); ctx.moveTo(780, 960); ctx.lineTo(840, 1020); ctx.lineTo(950, 890); ctx.stroke(); ctx.restore(); }
        if (lt > fl - 0.3) { K.pill('BRAIN FILTERS IT', 540, 740, 62, C.yellow, C.ink, eob(seg(lt, fl - 0.3, fl))); } } });
    cue(st, 'whoosh'); cue(st + br, 'pop'); cue(st + fl, 'pop', { gain: 0.5 }); }

  { const st = cut(8), sm = Wd('smoke', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], note: 'new smoke smell, warning',
      draw(lt, d, t) { K.xray(t); brain(540, 500, 1.1, 'on', lt);
        K.pill('SOMETHING NEW', 540, 200, 66, C.cyan, C.ink, eob(seg(lt, 0.1, 0.4)));
        if (lt > sm - 0.3) { for (let k = 0; k < 5; k++) { const ph = ((lt - sm + 0.3) * 0.7 + k * 0.2) % 1; smoke(300 + k * 120, 1250 - ph * 500, 40, 1); } K.warning(540, 1000, 1.1); } } });
    cue(st, 'whoosh'); cue(st + sm, 'alarm', { dur: 1.0, gain: 0.5 }); }

  { const st = cut(9), ou = Wd('outside', 9) - st, bk = Wd('back', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 800], note: 'door opens, hero steps out then back in',
      draw(lt, d, t) { K.room(); const open = eio(seg(lt, ou - 0.4, ou)) * (1 - eio(seg(lt, bk + 0.5, bk + 0.9)));
        door(540, 900, 1.2, open);
        const walk = lt < bk ? eio(seg(lt, ou - 0.3, ou + 0.6)) : 1 - eio(seg(lt, bk, bk + 0.8));
        K.man({ x: lerp(540, 540, walk), y: 1250, s: lerp(1.0, 0.62, 1 - 0), arm: K.ARM.down, mouth: lt > bk + 0.6 ? 'o' : 'smile', eyes: 'n' });
        K.pill('STEP OUT, COME BACK', 540, 260, 58, C.ink, C.white, eob(seg(lt, 0.1, 0.4))); } });
    cue(st, 'whoosh'); cue(st + ou - 0.3, 'slide', { dur: 0.6, gain: 0.4 }); cue(st + bk, 'slide', { dur: 0.6, gain: 0.4 }); }

  { const st = cut(10), fn = Wd('fine', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'hero smirks, points at nose',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true }); } });
    cue(st, 'whoosh'); cue(st + fn, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
