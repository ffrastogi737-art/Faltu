// WHY DO YOU GET SLEEPY AFTER EATING: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const RED = '#D62839', PINK = '#F2A6B8', BRN = '#8A5A32';
function brain(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(-40, 0, 90, PINK); circle(40, -10, 90, PINK); circle(0, 40, 80, PINK); ctx.lineWidth = 7; ctx.strokeStyle = '#C8718A'; ctx.beginPath(); ctx.arc(-40, 0, 60, 3.5, 5.3); ctx.stroke(); ctx.beginPath(); ctx.arc(45, -10, 60, 4.2, 6); ctx.stroke(); ctx.restore(); }
function plate(x, y, s, food) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 200, 70, '#FFFFFF'); ctx.beginPath(); ctx.ellipse(0, 0, 200, 70, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ell(0, 0, 130, 42, '#E8E4DA');
  for (let k = 0; k < food; k++) { const a = k * 2.4, r = 20 + (k % 4) * 22; circle(Math.cos(a) * r, -10 - k * 6 + Math.sin(a) * 8, 34, ['#E8A33D', '#6FB35A', RED, BRN][k % 4]); } ctx.restore(); }
function turkey(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 220, 150, '#C98A4B'); ctx.beginPath(); ctx.ellipse(0, 0, 220, 150, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ell(-60, -40, 110, 70, '#DDA467');
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 200, 40); ctx.rotate(sx * 0.7); rr(-30, -20, 60, 140, 28); ctx.fillStyle = '#E3B27A'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); circle(0, 125, 34, '#F4EBD8'); ctx.restore(); } ctx.restore(); }
function clock(x, y, s, ang) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 220, '#FFFFFF'); ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); for (let k = 0; k < 12; k++) { const a = k * TAU / 12; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 180, -Math.cos(a) * 180); ctx.lineTo(Math.sin(a) * 205, -Math.cos(a) * 205); ctx.lineWidth = 10; ctx.stroke(); }
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang) * 140, -Math.cos(ang) * 140); ctx.lineWidth = 16; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -170); ctx.lineWidth = 10; ctx.stroke(); circle(0, 0, 16, C.ink); ctx.restore(); }
function zzz(x, y, t, a = 1) { ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 3; k++) { const u = (t * 0.7 + k / 3) % 1; ctx.save(); ctx.translate(x + u * 90 + k * 20, y - u * 200); ctx.globalAlpha = a * (1 - u); bigText('Z', 0, 0, 90 + k * 30, C.cyan, C.ink); ctx.restore(); } ctx.restore(); }
function cube(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-50, -50, 100, 100, 14); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);
  // blood dots flowing along a curve from brain (330,620) to stomach (760,1000)
  const flow = (lt, n, sp) => { for (let k = 0; k < n; k++) { const u = (lt * sp + k / n) % 1; circle(lerp(330, 760, u), lerp(640, 1000, u) + Math.sin(u * 3.14) * -60, 18, RED); } };

  { const st = cut(0), sl = Wd('sleepy', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'hero dozing',
      draw(lt, d, t) { K.room(); const dz = eio(seg(lt, sl - 0.1, sl + 0.5)); K.man({ x: 540, y: 1250, s: 1.7, arm: K.ARM.hip, mouth: dz > 0.5 ? 'o' : 'flat', eyes: dz > 0.5 ? 'closed' : 'wide', brow: 0.2 }); zzz(760, 560, t, dz);
        P('SLEEPY?!', 540, 330, 110, C.yellow, C.ink, on(lt, sl)); } });
    cue(st, 'whoosh'); cue(st + sl, 'pop', { gain: 0.6 }); }

  { const st = cut(1), bl = Wd('blood', 1) - st, st2 = Wd('stomach.', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.07, note: 'popular idea: blood leaves brain to stomach',
      draw(lt, d, t) { fillAll(C.bg); brain(260, 560, 1.5); K.stomach(790, 1000, 1.3, 0); if (lt > bl - 0.1) flow(lt - bl, 6, 0.9);
        P('BLOOD LEAVES BRAIN?', 540, 330, 66, RED, C.white, on(lt, bl)); } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.5 }); }

  { const st = cut(2), ina = Wd('inaccurate.', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.07, note: 'red X over the idea',
      draw(lt, d, t) { fillAll(C.bg); brain(260, 560, 1.5); K.stomach(790, 1000, 1.3, 0); flow(lt + 1, 6, 0.9); K.redX(540, 820, 1.1 * eob(seg(lt, ina - 0.2, ina + 0.2)), 1);
        P('NOT SO FAST', 540, 330, 90, C.yellow, C.ink, on(lt, 0.2)); } });
    cue(st, 'whoosh'); cue(st + ina, 'slam', { gain: 0.6 }); }

  { const st = cut(3), tr = Wd('tryptophan', 3) - st, on_ = Wd('only', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.07, note: 'turkey and tryptophan, not the only reason',
      draw(lt, d, t) { fillAll(C.bg); turkey(540, 760, 1.5); P('TRYPTOPHAN', 540, 330, 90, BRN, C.white, on(lt, tr)); P('NOT THE ONLY REASON', 540, 1160, 62, RED, C.white, on(lt, on_)); } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.5 }); cue(st + on_, 'scratch', { gain: 0.5 }); }

  { const st = cut(4), bi = Wd('bigger,', 4) - st, ef = Wd('stronger.', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.07, note: 'small plate vs big plate, sleepiness meter',
      draw(lt, d, t) { fillAll(C.bg); plate(300, 1000, 1.0, 3); const g = eio(seg(lt, bi - 0.1, bi + 0.5)); plate(770, 1000, 1.0 + 0.5 * g, 3 + Math.round(6 * g));
        const m = lerp(0.2, 1, eio(seg(lt, bi, ef))); rr(180, 560, 720, 70, 35, '#E2D6CE'); rr(180, 560, 720 * m, 70, 35, m > 0.7 ? RED : C.yellow); P('SLEEPY METER', 540, 500, 56, C.ink, C.white, 1);
        P('BIGGER MEAL = SLEEPIER', 540, 330, 64, C.yellow, C.ink, on(lt, bi)); } });
    cue(st, 'whoosh'); cue(st + bi, 'pop', { gain: 0.6 }); cue(st + ef, 'ding', { gain: 0.4 }); }

  { const st = cut(5), su = Wd('sugar,', 5) - st, in_ = Wd('insulin,', 5) - st, cy = Wd('cytokines', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.07, note: 'sugar, insulin, cytokines',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, su), b = on(lt, in_), c = on(lt, cy);
        if (a) { ctx.save(); ctx.translate(300, 640); ctx.scale(a, a); cube(-40, 0, 1.2); cube(60, -50, 1.0); cube(30, 70, 0.9); ctx.restore(); P('BLOOD SUGAR', 300, 860, 58, C.ink, C.white, a); }
        if (b) { ctx.save(); ctx.translate(790, 640); ctx.scale(b, b); circle(0, 0, 110, C.cyan); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.stroke(); bigText('IN', 0, 0, 120, C.ink, C.white); ctx.restore(); P('INSULIN', 790, 860, 58, C.cyan, C.ink, b); }
        if (c) { ctx.save(); ctx.translate(540, 1050); ctx.scale(c, c); for (let k = 0; k < 9; k++) { const a2 = k * 0.9 + t * 1.2; circle(Math.cos(a2) * 150, Math.sin(a2 * 1.3) * 70, 28, k % 2 ? '#8A5AC8' : C.yellow); } ctx.restore(); P('CYTOKINES', 540, 1230, 62, '#8A5AC8', C.white, c); } } });
    cue(st, 'whoosh'); cue(st + su, 'pop', { gain: 0.5 }); cue(st + in_, 'pop', { gain: 0.5 }); cue(st + cy, 'pop', { gain: 0.6 }); }

  { const st = cut(6), cl = Wd('clock', 6) - st, bm = Wd('blame.', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.07, note: 'body clock dips in afternoon',
      draw(lt, d, t) { fillAll(C.bg); clock(540, 650, 1.1, lerp(5.5, 6.9, eio(seg(lt, cl, bm)))); 
        ctx.beginPath(); for (let x = 140; x <= 940; x += 10) { const u = (x - 140) / 800; const y = 1080 - Math.sin(u * TAU * 0.5 + 0.3) * 0 - (Math.exp(-Math.pow((u - 0.55) / 0.14, 2)) * -120) - 40 * Math.sin(u * 6); ctx.lineTo(x, y); } ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = C.cyan; ctx.stroke();
        P('BODY CLOCK DIP', 540, 330, 80, C.yellow, C.ink, on(lt, cl)); } });
    cue(st, 'whoosh'); cue(st + cl, 'pop', { gain: 0.5 }); cue(st + bm, 'tock', { gain: 0.5 }); }

  { const st = cut(7), su = Wd('sure', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.07, note: 'big question mark, still not sure',
      draw(lt, d, t) { fillAll(C.bg); const q = on(lt, 0.15, 0.35); ctx.save(); ctx.translate(540, 760); ctx.scale(q || 0.01, q || 0.01); ctx.rotate(Math.sin(t * 3) * 0.05); bigText('?', 0, 0, 700, C.yellow, C.ink); ctx.restore(); P('SCIENTISTS: NOT SURE', 540, 330, 64, C.ink, C.white, on(lt, su)); } });
    cue(st, 'whoosh'); cue(st + 0.15, 'scratch', { gain: 0.5 }); }

  { const st = cut(8), sm = Wd('smaller', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('SMALLER MEAL', 760, 330, 66, C.yellow, C.ink, on(lt, sm)); } });
    cue(st, 'whoosh'); cue(st + sm, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
