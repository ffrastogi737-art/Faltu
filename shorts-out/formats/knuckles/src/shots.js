// WHY DO YOUR KNUCKLES POP: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const RED = '#D62839';
const BONE = '#F2EBD9';
function hand(x, y, s, bend = 0, xr = false) { // fist-ish hand seen from front; bend 0..1 curls fingers
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-190, -40, 380, 330, 90); ctx.fillStyle = xr ? '#2B7F94' : C.skin; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const fx = -150 + k * 100, h = 250 - bend * 120 - (k === 0 || k === 3 ? 30 : 0);
    rr(fx - 38, -40 - h, 76, h + 60, 38); ctx.fillStyle = xr ? '#2B7F94' : C.skin; ctx.fill(); ctx.stroke();
    if (xr) { rr(fx - 14, -40 - h + 24, 28, h - 20, 14); ctx.fillStyle = BONE; ctx.fill(); }
    else { circle(fx, -40 - h * 0.5, 10, C.skinDark || '#D49C7C'); }
  }
  rr(-290, 80, 120, 70, 35); ctx.fillStyle = xr ? '#2B7F94' : C.skin; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function joint(x, y, s, gap, bub = 0, fluid = 1) { // two bones in a fluid bag; gap px between bone ends
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 230, 190 + gap * 0.6, `rgba(127,211,240,${0.55 * fluid})`);
  ctx.beginPath(); ctx.ellipse(0, 0, 230, 190 + gap * 0.6, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-90, -520 - gap / 2, 180, 420, 70); ctx.fillStyle = BONE; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-90, 100 + gap / 2, 180, 420, 70); ctx.fillStyle = BONE; ctx.fill(); ctx.stroke();
  if (bub > 0) { const r = 90 * bub; circle(0, 0, r, '#FFFFFF'); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
}
function mri(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-260, -260, 520, 520, 40); ctx.fillStyle = '#22272E'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 0, 160, '#3A424C'); circle(0, 0, 100, '#15181D'); ctx.fillStyle = '#9AA5B1'; ctx.fillRect(-200, 190, 400, 24); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);

  { const st = cut(0), po = Wd('pop', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], zoom: 0.08, note: 'fist cracking with burst',
      draw(lt) { K.room(); const b = eio(seg(lt, 0.2, po)); hand(540, 800, 1.4, b);
        if (lt > po) { K.burst(540, 560, 0.9, eob(seg(lt, po, po + 0.2))); P('POP!', 540, 330, 110, C.yellow, C.ink, eob(seg(lt, po, po + 0.25))); } } });
    cue(st, 'whoosh'); cue(st + po, 'pop', { gain: 0.8 }); }

  { const st = cut(1), b = Wd('bones', 1) - st, br = Wd('breaking', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'bone with red X, then broken-bone X',
      draw(lt, d, t) { K.xray(t); joint(540, 800, 0.9, 0, 0, 0.0);
        K.redX(540, 800, 1.0, lt > b ? eob(seg(lt, b, b + 0.25)) : 0);
        P('GRINDING?', 540, 280, 76, C.ink, C.white, lt > b - 0.1 ? eob(seg(lt, b - 0.1, b + 0.2)) : 0);
        if (lt > br) P('BREAKING?', 540, 1050, 76, RED, C.white, eob(seg(lt, br, br + 0.25))); } });
    cue(st, 'whoosh'); cue(st + b, 'slam', { gain: 0.5 }); cue(st + br, 'pop', { gain: 0.5 }); }

  { const st = cut(2), jo = Wd('joint', 2) - st, fl = Wd('fluid', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.08, note: 'x-ray joint in fluid bag, labels',
      draw(lt, d, t) { K.xray(t); const f = eo(seg(lt, jo, jo + 0.5)); joint(540, 780, 0.95, 0, 0, f);
        P('JOINT', 220, 330, 66, C.yellow, C.ink, lt > jo - 0.1 ? eob(seg(lt, jo - 0.1, jo + 0.2)) : 0);
        P('FLUID', 850, 1060, 66, C.cyan, C.ink, lt > fl ? eob(seg(lt, fl, fl + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + jo, 'pop', { gain: 0.5 }); cue(st + fl, 'pop', { gain: 0.5 }); }

  { const st = cut(3), pu = Wd('pull', 3) - st, sp = Wd('bigger', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'bones pull apart, arrows',
      draw(lt, d, t) { K.xray(t); const g = 160 * eio(seg(lt, pu, sp + 0.4)); joint(540, 800, 0.9, g, 0, 1);
        if (lt > pu) { K.arrow(540, 270, 110, -Math.PI / 2, eob(seg(lt, pu, pu + 0.2))); K.arrow(540, 1330, 110, Math.PI / 2, eob(seg(lt, pu, pu + 0.2))); } } });
    cue(st, 'whoosh'); cue(st + pu, 'pop', { gain: 0.5 }); }

  { const st = cut(4), mr = Wd('MRI', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.08, note: 'MRI scanner and 2015 pill',
      draw(lt) { fillAll(C.bg); mri(540, 780, 1.5); P('MRI', 540, 330, 100, C.ink, C.white, eob(seg(lt, Math.max(mr - 0.2, 0.1), Math.max(mr, 0.1) + 0.2)));
        P('2015', 540, 1250, 96, C.yellow, C.ink, lt > mr + 0.8 ? eob(seg(lt, mr + 0.8, mr + 1.05)) : 0); } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.5 }); }

  { const st = cut(5), sl = Wd('fluid', 5) - st, ho = Wd('hole', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.1, note: 'gap widens, hole bubble appears',
      draw(lt, d, t) { K.xray(t); const g = 200; const bub = lt > ho ? eob(seg(lt, ho, ho + 0.3)) : 0; joint(540, 800, 0.9, g, bub, 1);
        P('TOO SLOW', 840, 360, 66, C.cyan, C.ink, lt > sl ? eob(seg(lt, sl, sl + 0.25)) : 0);
        if (lt > ho) { P('GAS HOLE', 540, 1260, 80, C.yellow, C.ink, eob(seg(lt, ho, ho + 0.25))); K.burst(540, 800, 0.8, eob(seg(lt, ho, ho + 0.2))); } } });
    cue(st, 'whoosh'); cue(st + ho, 'pop', { gain: 0.9 }); }

  { const st = cut(6), th = Wd('third', 6) - st, po = Wd('pop', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'stopwatch under a third of a second, POP',
      draw(lt) { fillAll(C.bg); K.stopwatch(540, 720, 1.5, lerp(0, 2.1, eo(seg(lt, 0, th + 0.3))));
        P('0.3 s', 260, 330, 110, C.ink, C.white, lt > th - 0.2 ? eob(seg(lt, th - 0.2, th + 0.1)) : 0);
        if (lt > po) P('POP!', 820, 330, 120, C.yellow, C.ink, eob(seg(lt, po, po + 0.25))); } });
    cue(st, 'whoosh'); cue(st + th, 'ding', { gain: 0.5 }); cue(st + po, 'pop', { gain: 0.8 }); }

  { const st = cut(7), ar = Wd('arthritis', 7) - st, no = Wd('no', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'hand with question, then green check',
      draw(lt) { K.room(); hand(540, 820, 1.3, 0.2); P('ARTHRITIS?', 540, 300, 90, RED, C.white, lt > ar - 0.1 ? eob(seg(lt, ar - 0.1, ar + 0.2)) : 0);
        if (lt > no) { const a = eob(seg(lt, no, no + 0.25)); ctx.save(); ctx.translate(540, 1030); ctx.scale(a, a); ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.leaf; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-20, 70); ctx.lineTo(100, -70); ctx.stroke(); ctx.restore(); } } });
    cue(st, 'whoosh'); cue(st + ar, 'pop', { gain: 0.5 }); cue(st + no, 'ding', { gain: 0.5 }); }

  { const st = cut(8), ti = Wd('tiny', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero smirks, tiny hole in joint inset',
      draw(lt, d, t) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        if (lt > ti) { const a = eob(seg(lt, ti, ti + 0.3)); ctx.save(); ctx.translate(800, 560); ctx.scale(a * 0.38, a * 0.38); joint(0, 0, 1, 120, 0.9, 1); ctx.restore(); } } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
