// WHY DO YOU CRY WHEN YOU'RE HAPPY: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const PINK = '#F2A6B8', PUR = '#8A5AC8', RED = '#D62839', SK = '#E8B89A', BLUE = '#6FA8DC', GREEN = '#3E8E5A';
function person(x, y, s, col) { circle(x, y - 40 * s, 26 * s, col); ctx.beginPath(); ctx.roundRect(x - 30 * s, y - 8 * s, 60 * s, 80 * s, 22 * s); ctx.fillStyle = col; ctx.fill(); }
function face(x, y, s, mood, tear = 0, col = '#FFD43B') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 100, col); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.stroke(); circle(-34, -20, 11, C.ink); circle(34, -20, 11, C.ink); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); if (mood > 0) ctx.arc(0, 20, 44, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(0, 78, 40, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
  if (tear) { ctx.fillStyle = C.cyan; for (const sx of [-34, 34]) { ctx.beginPath(); ctx.ellipse(sx, 8 + 40 * tear, 9, 16, 0, 0, TAU); ctx.fill(); } } ctx.restore(); }
function drop(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(50, 10, 40, 60, 0, 60); ctx.bezierCurveTo(-40, 60, -50, 10, 0, -60); ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
function card(x, y, w, h, col, label, a = 1, rot = 0, sz = 64) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); rr(-w / 2, -h / 2, w, h, 24, col); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.stroke(); bigText(label, 0, 0, sz, C.white, C.ink); ctx.restore(); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), hp = Wd('happy', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero smiling, tears streaming',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.down, eyes: 'n', mouth: 'grin', brow: 0.4 });
        for (const sx of [470, 612]) for (let k = 0; k < 3; k++) { const u = (t * 0.9 + k / 3) % 1; drop(sx + (sx < 540 ? -10 : 10) * u, 640 + u * 170, 0.28, 1 - u); }
        P('HAPPY TEARS?', 540, 330, 92, C.yellow, C.ink, on(lt, hp)); } });
    cue(st, 'whoosh'); cue(st + hp, 'boing', { gain: 0.5 }); }

  { const st = cut(1), wd = Wd('Weddings', 1) - st, ru = Wd('reunions', 1) - st, su = Wd('surprise', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 850], zoom: 0.06, note: 'rings, hug, gift',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, wd), b = on(lt, ru), c = on(lt, su);
        if (a) { ctx.save(); ctx.translate(270, 800); ctx.scale(a, a); ctx.lineWidth = 22; ctx.strokeStyle = '#D4AF37'; ctx.beginPath(); ctx.arc(-45, 0, 75, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(45, 0, 75, 0, TAU); ctx.stroke(); ctx.restore(); P('WEDDING', 270, 1000, 42, C.yellow, C.ink, a); }
        if (b) { const m = 1 - 0.2 * Math.sin(t * 5); person(450 + 20, 800, 2.4 * b, '#6FA8DC'); person(630 - 20, 800, 2.4 * b, '#E57A8A'); P('REUNION', 540, 1000, 42, C.cyan, C.ink, b); }
        if (c) { ctx.save(); ctx.translate(850, 800); ctx.scale(c, c); rr(-90, -40, 180, 150, 12, RED); rr(-100, -80, 200, 50, 10, '#B01E2D'); rr(-14, -80, 28, 190, 4, C.yellow); circle(-40, -110, 34, C.yellow); circle(40, -110, 34, C.yellow); ctx.restore(); P('SURPRISE', 850, 1000, 42, PINK, C.ink, c); }
        P('EYES LEAK ANYWAY', 540, 330, 64, C.ink, C.white, on(lt, 1.8)); } });
    cue(st, 'whoosh'); cue(st + wd, 'pop', { gain: 0.5 }); cue(st + ru, 'pop', { gain: 0.5 }); cue(st + su, 'pop', { gain: 0.5 }); }

  { const st = cut(2), ya = Wd('Yale', 2) - st, st2 = Wd('studied', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 820], zoom: 0.07, note: 'Yale shield + clipboard study',
      draw(lt, d, t) { fillAll(C.bg); const s = on(lt, ya); if (s) { ctx.save(); ctx.translate(540, 760); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-200, -220); ctx.lineTo(200, -220); ctx.lineTo(200, 40); ctx.quadraticCurveTo(200, 200, 0, 280); ctx.quadraticCurveTo(-200, 200, -200, 40); ctx.closePath(); ctx.fillStyle = '#1B3A6B'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); bigText('YALE', 0, -20, 120, C.white, C.ink); ctx.restore(); }
        const c = on(lt, st2); if (c) { ctx.save(); ctx.translate(780, 1000); ctx.rotate(0.15); ctx.scale(c, c); rr(-110, -150, 220, 300, 20, C.white); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-110, -150, 220, 300, 20); ctx.stroke(); for (let k = 0; k < 4; k++) rr(-80, -90 + k * 52, 160, 18, 6, '#9DB0C8'); ctx.restore(); }
        P('A YALE STUDY', 540, 330, 80, C.yellow, C.ink, on(lt, ya)); } });
    cue(st, 'whoosh'); cue(st + ya, 'pop', { gain: 0.5 }); cue(st + st2, 'tock', { gain: 0.5 }); }

  { const st = cut(3), re = Wd('reaction', 3) - st, op = Wd('opposite', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 840], zoom: 0.07, note: 'happy feeling -> crying face (opposite look)',
      draw(lt, d, t) { fillAll(C.bg); face(300, 800, 1.5, 1, 0); const a = on(lt, re); if (a) { P('FEELS: HAPPY', 300, 1000, 40, GREEN, C.white, a); } const b = on(lt, op); if (b) { face(780, 800, 1.5 * Math.min(b, 1), -1, (t * 1.2) % 1, '#9DC8F0'); P('LOOKS: SAD', 780, 1000, 40, BLUE, C.white, b); ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(430, 800); ctx.lineTo(630, 800); ctx.stroke(); ctx.restore(); }
        P('OPPOSITE REACTION', 540, 330, 66, C.yellow, C.ink, on(lt, 0.3)); } });
    cue(st, 'whoosh'); cue(st + re, 'pop', { gain: 0.5 }); cue(st + op, 'boing', { gain: 0.5 }); }

  { const st = cut(4), wv = Wd('wave', 4) - st, ca = Wd('calm', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 850], zoom: 0.06, note: 'wave of emotion big, then calms when tears drop',
      draw(lt, d, t) { fillAll(C.bg); const amp = lt < ca ? lerp(30, 230, eio(seg(lt, wv - 0.6, wv + 0.5))) : lerp(230, 25, eio(seg(lt, ca, ca + 1.2)));
        ctx.strokeStyle = C.cyan; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); for (let x = 60; x <= 1020; x += 12) { const y = 850 + Math.sin(x / 90 - t * 5) * amp; x === 60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
        if (lt > ca - 0.3) { const u = clamp((lt - ca + 0.3) / 1, 0, 1); drop(540, 420 + u * 260, 1.0, 1 - 0.3 * u); }
        P('TEARS HELP YOU CALM DOWN', 540, 330, 54, C.yellow, C.ink, on(lt, 0.1)); } });
    cue(st, 'whoosh'); cue(st + wv, 'slide', { dur: 0.6, gain: 0.4 }); cue(st + ca, 'pop', { gain: 0.5 }); }

  { const st = cut(5), sq = Wd('squeeze', 5) - st, ba = Wd('babies', 5) - st, cr = Wd('cry', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 850], zoom: 0.06, note: 'cute baby cheeks squeezed + crying face',
      draw(lt, d, t) { fillAll(C.bg); const k = on(lt, sq); const pinch = 0.5 + 0.5 * Math.sin(t * 9);
        ctx.save(); ctx.translate(310, 840); circle(0, 0, 150, '#F7D2B8'); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.stroke(); circle(-55, -10, 14, C.ink); circle(55, -10, 14, C.ink); circle(-95, 40, 30, '#F2A6B8'); circle(95, 40, 30, '#F2A6B8'); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 40, 30, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -150, 40, Math.PI, 1.6 * Math.PI); ctx.stroke();
        if (k) { ctx.strokeStyle = RED; ctx.lineWidth = 12; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * (200 - 20 * pinch), 40); ctx.lineTo(s * (140 - 20 * pinch), 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * (140 - 20 * pinch), 40); ctx.lineTo(s * (165 - 20 * pinch), 20); ctx.moveTo(s * (140 - 20 * pinch), 40); ctx.lineTo(s * (165 - 20 * pinch), 60); ctx.stroke(); } } ctx.restore();
        const c = on(lt, cr); if (c) { face(790, 840, 1.5 * Math.min(c, 1), 1, (t * 1.2) % 1); P('HAPPY CRY', 790, 1050, 44, C.cyan, C.ink, c); }
        const b = on(lt, ba); if (b) P('CUTE BABIES', 310, 1050, 44, PINK, C.ink, b); P('SAME PEOPLE...', 540, 330, 66, C.yellow, C.ink, on(lt, 0.1)); } });
    cue(st, 'whoosh'); cue(st + sq, 'pop', { gain: 0.5 }); cue(st + cr, 'boing', { gain: 0.5 }); }

  { const st = cut(6), su = Wd('surveys', 6) - st, se = Wd('settled', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 820], zoom: 0.06, note: 'surveys clipboard, NOT SETTLED stamp',
      draw(lt, d, t) { fillAll(C.bg); ctx.save(); ctx.translate(540, 800); rr(-230, -300, 460, 600, 30, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-230, -300, 460, 600, 30); ctx.stroke(); rr(-90, -340, 180, 70, 16, '#9DB0C8'); for (let k = 0; k < 5; k++) { rr(-170, -220 + k * 90, 40, 40, 8, '#9DB0C8'); rr(-100, -212 + k * 90, 270, 24, 8, '#C8D2E0'); } ctx.restore();
        const s = on(lt, se); if (s) { ctx.save(); ctx.translate(560, 860); ctx.rotate(-0.25); ctx.scale(Math.min(s, 1.1), Math.min(s, 1.1)); ctx.lineWidth = 12; ctx.strokeStyle = RED; ctx.beginPath(); ctx.roundRect(-250, -60, 500, 120, 16); ctx.stroke(); bigText('NOT SETTLED', 0, 0, 70, RED, C.white); ctx.restore(); }
        P('STILL A HYPOTHESIS', 540, 330, 66, C.yellow, C.ink, on(lt, 0.1)); if (lt > su) P('SURVEYS + SMALL TESTS', 540, 1190, 44, C.ink, C.white, on(lt, su)); } });
    cue(st, 'whoosh'); cue(st + su, 'pop', { gain: 0.5 }); cue(st + se, 'tock', { gain: 0.6 }); }

  { const st = cut(7), br = Wd('brain', 7) - st, th = Wd('things', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 840], zoom: 0.06, note: 'balance scale: smile vs tear levels out',
      draw(lt, d, t) { fillAll(C.bg); const tilt = lt < th ? lerp(0, 0.3, eio(seg(lt, 0.2, 0.9))) : lerp(0.3, 0, eio(seg(lt, th, th + 0.9)));
        rr(515, 700, 50, 620, 20, '#6F8FD0'); rr(380, 1300, 320, 50, 16, '#6F8FD0'); ctx.save(); ctx.translate(540, 720); ctx.rotate(tilt); rr(-300, -14, 600, 28, 14, C.ink); for (const [sx, f] of [[-300, 1], [300, 0]]) { ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx - 90, 260); ctx.moveTo(sx, 0); ctx.lineTo(sx + 90, 260); ctx.stroke(); rr(sx - 130, 250, 260, 30, 14, '#D4AF37'); ctx.save(); ctx.translate(sx, 180); ctx.rotate(-tilt); if (f) face(0, 0, 0.8, 1, 0); else drop(0, 0, 1.1); ctx.restore(); } ctx.restore();
        P('BRAIN BALANCING', 540, 330, 70, C.yellow, C.ink, on(lt, br)); } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.5 }); cue(st + th, 'tock', { gain: 0.5 }); }

  { const st = cut(8), wh = Wd('When', 8) - st, ev = Wd('tell', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at the viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, ev, ev + 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: p > 0.7 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('LAST TIME?', 540, 330, 84, C.yellow, C.ink, on(lt, wh)); } });
    cue(st, 'whoosh'); cue(st + wh, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
