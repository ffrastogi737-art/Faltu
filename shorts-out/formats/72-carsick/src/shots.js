// WHY DO YOU GET CAR SICK: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', PINK = '#F2A6B8', BLUE = '#6FA8DC', GREEN = '#3E8E5A', ORG = '#F29B38', SKY = '#BFE3F5';
function eye(x, y, s, px = 0, py = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 150, 95, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 150, 95, 0, 0, TAU); ctx.stroke(); circle(px, py, 56, '#4A90B8'); circle(px, py, 26, C.ink); circle(px - 14, py - 16, 10, C.white); ctx.restore(); }
function ear(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 130, 190, '#E8B89A'); ctx.lineWidth = 12; ctx.strokeStyle = '#B9805F'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -10, 70, 0.4, TAU - 0.4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -10, 28, 0.4, TAU - 0.4); ctx.stroke(); ctx.restore(); }
function phone(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-110, -190, 220, 380, 30, C.ink); rr(-92, -166, 184, 330, 14, '#4FD1E8'); rr(-60, -120, 120, 22, 10, C.white); rr(-60, -70, 90, 22, 10, C.white); rr(-60, -20, 110, 22, 10, C.white); ctx.restore(); }
function brain(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 250, 170, PINK); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 250, 170, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#D9798F'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const p of [[-150, -40, -70, -90], [-40, -80, 50, -110], [60, -80, 150, -50], [-140, 40, -50, 10], [0, 20, 90, 50], [110, 0, 190, 30]]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + p[2]) / 2, p[1] - 40, p[2], p[3]); ctx.stroke(); } ctx.restore(); }
function road(t, hz = 760) { fillAll(SKY); rr(-300, hz, W + 600, 1400, 0, '#7BC47F'); ctx.fillStyle = '#4A4A55'; ctx.beginPath(); ctx.moveTo(500, hz); ctx.lineTo(580, hz); ctx.lineTo(1000, 1500); ctx.lineTo(80, 1500); ctx.fill();
  for (let k = 0; k < 6; k++) { const u = ((k / 6 + t * 0.5) % 1), y = lerp(hz + 10, 1500, u * u), w = lerp(4, 26, u * u); rr(540 - w / 2, y, w, lerp(10, 90, u * u), 4, C.white); } }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), ca = Wd('car', 0) - st, ph = Wd('phone', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero looks at phone, goes queasy',
      draw(lt, d, t) { K.room(); const q = lt > ph - 0.1;
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: q ? 'wide' : 'n', mouth: q ? 'o' : 'flat', brow: q ? 0.6 : 0 });
        phone(870, 1000 + Math.sin(t * 9) * 5, 0.8);
        if (q) circle(540, 820, 70 + 14 * Math.sin(t * 6), 'rgba(110,200,110,0.35)');
        P('CAR', 280, 330, 70, ORG, C.ink, on(lt, ca)); if (q) P('SICK', 800, 330, 70, GREEN, C.white, on(lt, ph)); } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.5 }); cue(st + ph, 'boing', { gain: 0.5 }); }

  { const st = cut(1), ea = Wd('ear', 1) - st, mo = Wd('bump', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.07, note: 'ear feels shaking waves',
      draw(lt, d, t) { fillAll(C.bg); const sh = lt > ea ? Math.sin(t * 22) * 14 : 0; ear(540 + sh, 880, 2.0);
        ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.lineCap = 'round'; if (lt > ea) for (let k = 0; k < 3; k++) { const u = (t * 1.3 + k / 3) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(540, 880, 280 + u * 220, -0.9, 0.9); ctx.stroke(); } ctx.restore();
        P('INNER EAR', 540, 330, 76, C.yellow, C.ink, on(lt, ea)); if (lt > mo - 0.3) P('FEELS EVERY BUMP', 540, 460, 56, ORG, C.ink, on(lt, mo - 0.3)); } });
    cue(st, 'whoosh'); cue(st + ea, 'pop', { gain: 0.5 }); cue(st + mo, 'thud', { gain: 0.5 }); }

  { const st = cut(2), ey = Wd('eyes', 2) - st, mv = Wd('moving', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.06, note: 'eyes locked on still phone',
      draw(lt, d, t) { fillAll(C.bg); eye(540, 780, 2.0, 0, 30); phone(540, 1020 + (lt > mv ? 0 : Math.sin(t * 5) * 2), 0.8);
        P('EYES', 540, 330, 80, C.yellow, C.ink, on(lt, ey)); if (lt > mv - 0.1) P('SCREEN: NOT MOVING', 540, 460, 56, BLUE, C.white, on(lt, mv - 0.1)); } });
    cue(st, 'whoosh'); cue(st + ey, 'pop', { gain: 0.5 }); cue(st + mv, 'tock', { gain: 0.4 }); }

  { const st = cut(3), st2 = Wd('still', 3) - st, mv = Wd('moving', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 880], zoom: 0.07, note: 'eye vs ear mismatch, red X',
      draw(lt, d, t) { fillAll(C.bg); eye(270, 760, 1.15, 0, 20); ear(810 + Math.sin(t * 20) * 8, 760, 1.15);
        P('"WE ARE STILL"', 270, 1050, 40, BLUE, C.white, on(lt, st2)); P('"WE ARE MOVING"', 790, 1050, 40, RED, C.white, on(lt, mv));
        if (lt > mv + 0.5) K.redX(540, 760, lerp(1.9, 1.1, eo(seg(lt, mv + 0.5, mv + 0.75))), 1);
        P('MISMATCH', 540, 330, 84, C.yellow, C.ink, on(lt, st2 - 0.1)); } });
    cue(st, 'whoosh'); cue(st + st2, 'pop', { gain: 0.5 }); cue(st + mv, 'pop', { gain: 0.5 }); cue(st + mv + 0.5, 'slam', { gain: 0.5 }); }

  { const st = cut(4), tw = Wd('two', 4) - st, po = Wd('poison', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.07, note: 'brain gets two clashing stories, poison alarm',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.6); const a = on(lt, tw);
        ctx.save(); ctx.globalAlpha = Math.min(a, 1); circle(240, 560, 70, BLUE); circle(840, 560, 70, RED); bigText('1', 240, 560, 80, C.white, 0); bigText('2', 840, 560, 80, C.white, 0); ctx.restore();
        if (lt > po) { K.warning(540, 1120 + Math.sin(t * 14) * 8, 1.1); }
        P('TWO STORIES', 540, 330, 80, C.yellow, C.ink, on(lt, tw)); if (lt > po - 0.1) P('LIKE POISON?', 540, 460, 62, RED, C.white, on(lt, po - 0.1)); } });
    cue(st, 'whoosh'); cue(st + tw, 'pop', { gain: 0.5 }); cue(st + po, 'alarm', { dur: 0.8, gain: 0.35 }); }

  { const st = cut(5), dr = Wd('driver', 5) - st, tu = Wd('turn', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.07, note: 'driver steers and sees the turn',
      draw(lt, d, t) { fillAll(C.bg); K.man({ x: 540, y: 1300, s: 1.5, arm: K.ARM.hip, eyes: 'n', mouth: 'smile' });
        ctx.save(); ctx.translate(540, 1050); ctx.rotate(Math.sin(t * 2.4) * 0.5); ctx.strokeStyle = C.ink; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(0, 0, 130, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(130, 0); ctx.moveTo(0, 0); ctx.lineTo(0, 130); ctx.stroke(); ctx.restore();
        if (lt > tu - 0.2) K.arrow(540, 640, 160, -Math.PI / 2 + Math.sin(t * 2.4) * 0.5, 1);
        P('DRIVER', 540, 330, 80, C.yellow, C.ink, on(lt, dr)); if (lt > tu - 0.3) P('SEES THE TURNS FIRST', 540, 460, 56, GREEN, C.white, on(lt, tu - 0.3)); } });
    cue(st, 'whoosh'); cue(st + dr, 'pop', { gain: 0.5 }); cue(st + tu, 'tock', { gain: 0.5 }); }

  { const st = cut(6), ho = Wd('horizon', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.1, note: 'road toward the horizon',
      draw(lt, d, t) { road(t); const p = on(lt, ho - 0.2); ctx.save(); ctx.globalAlpha = Math.min(p, 1); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.setLineDash([30, 20]); ctx.beginPath(); ctx.moveTo(-100, 760); ctx.lineTo(W + 100, 760); ctx.stroke(); ctx.restore();
        P('LOOK FAR AHEAD', 540, 330, 70, C.yellow, C.ink, on(lt, 0.1)); if (lt > ho - 0.1) P('HORIZON', 540, 690, 70, C.ink, C.white, on(lt, ho - 0.1)); } });
    cue(st, 'whoosh'); cue(st + ho, 'pop', { gain: 0.5 }); }

  { const st = cut(7), ag = Wd('agree', 7) - st, fa = Wd('fades', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'eyes and ears agree, hero feels better',
      draw(lt, d, t) { K.room(); const w = lt > fa - 0.1;
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: w ? 'grin' : 'flat', brow: 0.2 });
                P('EYES + EARS AGREE', 540, 330, 66, C.yellow, C.ink, on(lt, ag - 0.2)); if (w) P('FEELS BETTER', 540, 460, 62, GREEN, C.white, on(lt, fa - 0.1)); } });
    cue(st, 'whoosh'); cue(st + ag, 'pop', { gain: 0.5 }); cue(st + fa, 'sparkle', { dur: 0.6, gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
