// WHY DO YOU SHIVER WITH A FEVER: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const HOT = '#D62839', ICE = '#7FD3F0';
function thermo(x, y, s, lvl, col = HOT) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-34, -300, 68, 520, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 240, 66, col); ctx.fillStyle = col; ctx.fillRect(-16, 240 - lvl * 500, 32, lvl * 500 + 10);
  ctx.restore();
}
function snow(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = ICE; ctx.lineWidth = 16; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(100, 0); ctx.stroke(); } ctx.restore(); }
function dial(x, y, s, v, col = C.yellow) { // v 0..1 sweeps the needle
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 220, C.white); ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.8 + 1.4 * k / 10); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 170, Math.sin(a) * 170); ctx.lineTo(Math.cos(a) * 200, Math.sin(a) * 200); ctx.lineWidth = 8; ctx.stroke(); }
  const a = Math.PI * (0.8 + 1.4 * v); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 160, Math.sin(a) * 160); ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = col === C.yellow ? HOT : col; ctx.stroke(); circle(0, 0, 24, C.ink);
  ctx.restore();
}
function brainBox(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 300, 220, C.pink); ctx.beginPath(); ctx.ellipse(0, 0, 300, 220, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 8; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 90 - 30, -120); ctx.quadraticCurveTo(k * 90 + 30, -20, k * 90 - 20, 120); ctx.stroke(); } ctx.restore(); }
function germ(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = '#4C8A2E'; ctx.lineWidth = 10; for (let k = 0; k < 10; k++) { const a = k * TAU / 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 50, Math.sin(a) * 50); ctx.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); ctx.stroke(); circle(Math.cos(a) * 84, Math.sin(a) * 84, 9, '#4C8A2E'); } circle(0, 0, 54, '#7FBF4A'); circle(-16, -8, 8, C.ink); circle(16, -8, 8, C.ink); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 hook: shivering hero with thermometer
  { const st = cut(0), sh = Wd('shiver', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.08, note: 'shaking hero, hot thermometer, snowflakes',
      draw(lt) { K.room(); ctx.save(); ctx.translate(Math.sin(lt * 40) * 6, 0);
        K.man({ x: 430, y: 1200, s: 1.55, arm: K.ARM.down, mouth: 'o', eyes: 'closed', brow: 0.8 }); ctx.restore();
        thermo(860, 1050, 0.8, 0.8); for (let k = 0; k < 3; k++) snow(240 + k * 170, 400 + Math.sin(lt * 3 + k) * 20, 0.45, lt + k); } });
    cue(st, 'whoosh'); cue(st + sh, 'pop', { gain: 0.5 }); }

  // 2 hot but freezing
  { const st = cut(1), ho = Wd('hot', 1) - st, fr = Wd('freezing', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'red thermometer left, big snowflake right',
      draw(lt) { fillAll(C.bg); thermo(320, 800, 1.2, 0.85); snow(760, 800, 1.5, lt * 0.5);
        K.pill('HOT', 320, 330, 84, HOT, C.white, lt > ho ? eob(seg(lt, ho, ho + 0.25)) : 0); K.pill('FREEZING', 760, 330, 76, ICE, C.ink, lt > fr ? eob(seg(lt, fr, fr + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + ho, 'pop', { gain: 0.5 }); cue(st + fr, 'pop', { gain: 0.5 }); }

  // 3 brain thermostat
  { const st = cut(2), th = Wd('thermostat', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.08, note: 'x-ray brain with a tiny dial in the middle',
      draw(lt, d, t) { K.xray(t); brainBox(540, 760, 1.4); const a = eob(seg(lt, 0.4, 0.8)); dial(540, 760, 0.7 * a, 0.45);
        K.pill('THERMOSTAT', 540, 1190, 72, C.yellow, C.ink, lt > th - 0.1 ? eob(seg(lt, th - 0.1, th + 0.2)) : 0); } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 }); }

  // 4 set to 37
  { const st = cut(3), n37 = Wd('thirty', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.1, note: 'big dial pointing at 37',
      draw(lt) { fillAll(C.bg); dial(540, 640, 1.4, 0.45); const a = lt > n37 ? eob(seg(lt, n37, n37 + 0.25)) : 0; K.pill('37 °C', 540, 1060, 96, C.ink, C.white, a); } });
    cue(st, 'whoosh'); cue(st + n37, 'ding', { gain: 0.5 }); }

  // 5 germs turn it up
  { const st = cut(4), ge = Wd('germs', 4) - st, up = Wd('up', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'germs arrive, dial needle swings up to 39',
      draw(lt) { fillAll(C.bg); const v = lerp(0.45, 0.72, eo(seg(lt, up - 0.2, up + 0.5))); dial(540, 700, 1.2, v);
        for (let k = 0; k < 3; k++) germ(lerp(-100 + k * 80, 220 + k * 330, eo(seg(lt, ge - 0.3, ge + 0.4))), 260 + (k % 2) * 30, 0.8, lt * 0.5 + k);
        K.pill('TURN IT UP', 540, 1080, 76, HOT, C.white, lt > up ? eob(seg(lt, up, up + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + ge, 'pop', { gain: 0.5 }); cue(st + up, 'slam', { gain: 0.5 }); }

  // 6 normal is too low
  { const st = cut(5), lo = Wd('low', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], note: 'two bars: body 37 below new target line',
      draw(lt) { fillAll(C.bg); const g = eo(seg(lt, 0, 0.5)); rr(300, 1100 - 420 * g, 160, 420 * g, 30); ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = HOT; ctx.fillRect(200, 500, 680, 14); bigText('NEW TARGET', 640, 460, 56, HOT, 0, 1); K.pill('YOU: 37 °C', 380, 1180, 52, C.cyan, C.ink, 1);
        K.pill('TOO LOW', 700, 800, 84, C.ink, C.white, lt > lo ? eob(seg(lt, lo, lo + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + lo, 'slam', { gain: 0.5 }); }

  // 7 muscles shiver to make heat
  { const st = cut(6), mu = Wd('muscles', 6) - st, ht = Wd('heat', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'shaking hero with small flames',
      draw(lt) { K.room(); ctx.save(); ctx.translate(Math.sin(lt * 45) * 7, 0); K.man({ x: 540, y: 1250, s: 1.7, arm: K.ARM.down, mouth: 'o', eyes: 'closed', brow: 0.8 }); ctx.restore();
        K.pill('SHIVER', 300, 470, 72, ICE, C.ink, lt > mu ? eob(seg(lt, mu, mu + 0.25)) : 0);
        if (lt > ht) { K.pill('= HEAT', 790, 470, 72, HOT, C.white, eob(seg(lt, ht, ht + 0.25))); K.burst(790, 640, 0.5, eob(seg(lt, ht, ht + 0.25))); } } });
    cue(st, 'whoosh'); cue(st + mu, 'pop', { gain: 0.5 }); cue(st + ht, 'sizzle', { dur: 0.8, gain: 0.4 }); }

  // 8 skin vessels squeeze shut
  { const st = cut(7), sq = Wd('squeeze', 7) - st, ins = Wd('inside', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'vessel under skin narrows, arrows squeeze',
      draw(lt, d, t) { K.xray(t); ctx.fillStyle = C.skin; ctx.fillRect(-300, 380, W + 600, 170); const q = eo(seg(lt, sq - 0.2, sq + 0.5)); const wv = lerp(110, 28, q);
        ctx.lineCap = 'round'; ctx.strokeStyle = HOT; ctx.lineWidth = wv; ctx.beginPath(); ctx.moveTo(80, 760); ctx.lineTo(1000, 760); ctx.stroke();
        for (let k = 0; k < 6; k++) circle(100 + ((lt * 260 + k * 160) % 900), 760, 12, '#FF8A94');
        for (const dy of [-1, 1]) { K.arrow(540, 760 + dy * (130 - q * 50), 70, dy * Math.PI / 2 * -1, q > 0.05 ? 1 : 0); }
        K.pill('KEEPS HEAT IN', 540, 1080, 66, HOT, C.white, lt > ins ? eob(seg(lt, ins, ins + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + sq, 'slam', { gain: 0.5 }); }

  // 9 less warm blood, feel cold
  { const st = cut(8), le = Wd('less', 8) - st, co = Wd('cold', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], note: 'blue skin band with few drops; thermometer still high',
      draw(lt) { fillAll(C.bg); ctx.fillStyle = mixc(lt); ctx.fillRect(-300, 480, W + 600, 220); thermo(250, 880, 0.7, 0.85); 
        for (let k = 0; k < 3; k++) circle(560 + k * 140, 590 + Math.sin(lt * 3 + k) * 10, 22, HOT);
        K.pill('LESS WARM BLOOD', 640, 380, 60, HOT, C.white, lt > le ? eob(seg(lt, le, le + 0.25)) : 0);
        snow(760, 960, 0.9, lt * 0.4); K.pill('FEELS COLD', 760, 1180, 70, ICE, C.ink, lt > co ? eob(seg(lt, co, co + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + le, 'pop', { gain: 0.5 }); cue(st + co, 'pop', { gain: 0.5 }); }

  // 10 new target reached, chills stop
  { const st = cut(9), ta = Wd('target', 9) - st, ch = Wd('chills', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 800], note: 'needle reaches target, calm hero check',
      draw(lt) { fillAll(C.bg); dial(540, 800, 1.4, lerp(0.45, 0.72, eo(seg(lt, 0, ta + 0.3))));
        K.pill('NEW TARGET', 540, 340, 76, HOT, C.white, lt > ta ? eob(seg(lt, ta, ta + 0.25)) : 0);
        if (lt > ch) { const a = eob(seg(lt, ch, ch + 0.25)); ctx.save(); ctx.translate(540, 1190); ctx.scale(a, a); ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.leaf; ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-20, 60); ctx.lineTo(90, -60); ctx.stroke(); ctx.restore(); } } });
    cue(st, 'whoosh'); cue(st + ta, 'ding', { gain: 0.5 }); cue(st + ch, 'pop', { gain: 0.5 }); }

  // 11 last line
  { const st = cut(10), no = Wd('orders', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'hero smirks, finger point',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        thermo(880, 1330, 0.55, 0.8); if (lt > no) K.pill('NEW ORDERS', 780, 760, 66, HOT, C.white, eob(seg(lt, no, no + 0.25))); } });
    cue(st, 'whoosh'); cue(st + no, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
function mixc(lt) { return lt > 0.8 ? '#C8B9D8' : C.skin; }
