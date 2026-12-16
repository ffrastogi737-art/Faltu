// WHY DO YOU BLUSH: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', TISSUE = '#F2A6B8', BLUE = '#6FA8DC', GREEN = '#3E8E5A', ORG = '#F29B38', BLOOD = '#FF8A96';
// hero with a blush overlay on the cheeks (b 0..1); head centre = (x, y - 350 s), cheeks at (+-62 s, -304 s)
function hero(o, b) {
  K.man(o);
  if (b > 0) { ctx.save(); ctx.globalAlpha = 0.8 * b; for (const sd of [-1, 1]) ell(o.x + sd * 66 * o.s, o.y - 300 * o.s, 40 * o.s, 26 * o.s, '#F0505F'); ctx.restore(); }
}
function bolt(x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.beginPath();
  ctx.moveTo(10, -80); ctx.lineTo(-40, 8); ctx.lineTo(-4, 8); ctx.lineTo(-16, 80); ctx.lineTo(42, -20); ctx.lineTo(4, -20); ctx.closePath();
  ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
// cheek cross-section: skin layer on top, one blood vessel under it. w = vessel width, skin = skin thickness, glow 0..1 red showing through
function cheek(x, y, o, t) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.roundRect(-360, -300, 720, 600, 40); ctx.save(); ctx.clip();
  fillAll(TISSUE);
  const sk = o.skin ?? 150, vy = -300 + sk + 150;
  ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-380, vy); ctx.lineTo(380, vy); ctx.lineWidth = o.w + 14; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-380, vy); ctx.lineTo(380, vy); ctx.lineWidth = o.w; ctx.strokeStyle = RED; ctx.stroke();
  const sp = 120 + 260 * (o.flow ?? 0.3);
  for (let k = 0; k < 9; k++) { const cx = ((t * sp + k * 90) % 810) - 400; ell(cx, vy + Math.sin(k * 2.1) * o.w * 0.18, o.w * 0.24, o.w * 0.16, BLOOD); }
  ctx.fillStyle = C.skin; ctx.fillRect(-360, -300, 720, sk);
  ctx.globalAlpha = o.glow ?? 0; ctx.fillStyle = '#F0505F'; ctx.fillRect(-360, -300, 720, sk); ctx.globalAlpha = 1;
  ctx.fillStyle = C.skinShade; ctx.fillRect(-360, -300 + sk - 12, 720, 12);
  ctx.restore(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-360, -300, 720, 600, 40); ctx.stroke(); ctx.restore();
}
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), bl = Wd('blush', 0) - st, em = Wd('embarrassed', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero, cheeks start to redden',
      draw(lt, d, t) { K.room(); hero({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'flat', brow: 0.8, look: 0.6 }, eo(seg(lt, em, em + 1.0)));
        P('BLUSH?', 540, 330, 84, RED, C.white, on(lt, bl - 0.3)); if (lt > em - 0.1) P('EMBARRASSED', 540, 460, 66, C.yellow, C.ink, on(lt, em - 0.1)); } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.5 }); cue(st + em, 'pop', { gain: 0.5 }); }

  { const st = cut(1), ad = Wd('adrenaline', 1) - st, rd = Wd('red', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.07, note: 'adrenaline bolts, face turns red',
      draw(lt, d, t) { K.room(); hero({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'wide', mouth: 'o', brow: 1 }, eo(seg(lt, rd - 0.2, rd + 0.7)));
        const b = on(lt, ad); bolt(250, 560 + Math.sin(t * 9) * 10, 1.5, Math.min(b, 1)); bolt(830, 620 + Math.sin(t * 9 + 2) * 10, 1.3, Math.min(b, 1));
        P('ADRENALINE', 540, 300, 76, ORG, C.ink, on(lt, ad - 0.1)); if (lt > rd - 0.2) P('FACE TURNS RED', 540, 430, 62, RED, C.white, on(lt, rd - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ad, 'slam', { gain: 0.4 }); cue(st + rd, 'pop', { gain: 0.5 }); }

  { const st = cut(2), wd = Wd('widen', 2) - st, fl = Wd('flows', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.07, note: 'cheek cutaway, vessel widens, more blood',
      draw(lt, d, t) { fillAll(C.bg); const e = eio(seg(lt, wd - 0.2, wd + 0.8));
        cheek(540, 900, { w: lerp(24, 100, e), skin: 150, flow: lerp(0.1, 1, e), glow: 0 }, t);
        K.arrow(150, 900, 100, -Math.PI / 2, on(lt, wd)); K.arrow(930, 900, 100, Math.PI / 2, on(lt, wd));
        P('VESSELS WIDEN', 540, 300, 72, RED, C.white, on(lt, wd - 0.2)); if (lt > fl - 0.2) P('MORE BLOOD', 540, 430, 66, C.yellow, C.ink, on(lt, fl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + wd, 'boing', { gain: 0.4 }); cue(st + fl, 'pop', { gain: 0.5 }); }

  { const st = cut(3), cl = Wd('close', 3) - st, sh = Wd('shows', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.07, note: 'wide vessel close under thin skin, red shows through',
      draw(lt, d, t) { fillAll(C.bg); cheek(540, 900, { w: 100, skin: lerp(190, 90, eio(seg(lt, cl - 0.2, cl + 0.6))), flow: 1, glow: eo(seg(lt, sh - 0.1, sh + 0.8)) }, t);
        P('CLOSE TO THE SKIN', 540, 300, 64, BLUE, C.white, on(lt, cl - 0.2)); if (lt > sh - 0.2) P('THE RED SHOWS', 540, 430, 66, RED, C.white, on(lt, sh - 0.2)); } });
    cue(st, 'whoosh'); cue(st + cl, 'pop', { gain: 0.5 }); cue(st + sh, 'sparkle', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(4), pu = Wd('purpose', 4) - st, sw = Wd('switch', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.07, note: 'stuck-on switch with red X',
      draw(lt, d, t) { K.room(); hero({ x: 540, y: 1330, s: 1.6, arm: K.ARM.down, eyes: 'closed', mouth: 'flat', brow: 0.3 }, 1);
        const a = on(lt, pu - 0.1); ctx.save(); ctx.translate(540, 1070); ctx.scale(Math.min(a, 1.1), Math.min(a, 1.1));
        rr(-170, -80, 340, 160, 80, C.ink); rr(-150, -62, 300, 124, 62, GREEN); circle(88, 0, 50, C.white); ctx.restore();
        if (lt > sw) K.redX(540, 1070, lerp(2.2, 1.3, eo(seg(lt, sw, sw + 0.25))), 1);
        P('NOT ON PURPOSE', 540, 300, 68, ORG, C.ink, on(lt, pu - 0.2)); if (lt > sw - 0.2) P('NO OFF SWITCH', 540, 430, 64, RED, C.white, on(lt, sw - 0.2)); } });
    cue(st, 'whoosh'); cue(st + pu, 'pop', { gain: 0.5 }); cue(st + sw, 'slam', { gain: 0.4 }); }

  { const st = cut(5), dw = Wd('darwin', 5) - st, hu = Wd('human', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.07, note: 'Darwin card',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, dw); ctx.save(); ctx.translate(540, 880); ctx.scale(Math.min(a, 1.15), Math.min(a, 1.15)); rr(-430, -190, 860, 380, 40, C.yellow); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-430, -190, 860, 380, 40); ctx.stroke(); ctx.restore();
        bigText('DARWIN', 540, 800, 150, C.white, 0, a); bigText('MOST HUMAN', 540, 960, 100, C.white, 0, on(lt, hu));
        P('1872', 540, 330, 76, BLUE, C.white, on(lt, dw)); if (lt > hu - 0.2) P('PECULIAR + HUMAN', 540, 460, 58, ORG, C.ink, on(lt, hu - 0.2)); } });
    cue(st, 'whoosh'); cue(st + dw, 'pop', { gain: 0.5 }); cue(st + hu, 'pop', { gain: 0.5 }); }

  { const st = cut(6), sg = Wd('signal', 6) - st, ca = Wd('care', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.07, note: 'blushing face sends a signal to a watching eye',
      draw(lt, d, t) { K.room(); hero({ x: 230, y: 1250, s: 1.0, arm: K.ARM.down, eyes: 'n', mouth: 'smirk', brow: 0.6 }, 1);
        const a = on(lt, sg - 0.1); for (let k = 0; k < 3; k++) { const r = ((t * 150 + k * 80) % 240) + 30; ctx.save(); ctx.globalAlpha = Math.min(a, 1) * (1 - r / 290); ctx.beginPath(); ctx.arc(330, 900, r, -0.55, 0.55); ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
        ctx.save(); ctx.translate(800, 900); ctx.scale(Math.min(a, 1.1) * 1.3, Math.min(a, 1.1) * 1.3); ell(0, 0, 90, 58, C.white); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 90, 58, 0, 0, TAU); ctx.stroke(); circle(0, 0, 34, BLUE); circle(0, 0, 18, C.ink); circle(10, -10, 7, C.white); ctx.restore();
        if (lt > ca) { ctx.save(); ctx.globalAlpha = on(lt, ca); K.heart(800, 1130, 0.9, Math.abs(Math.sin(t * 6)) * 0.6); ctx.restore(); }
        P('A SIGNAL', 540, 300, 76, C.yellow, C.ink, on(lt, sg - 0.1)); if (lt > ca - 0.2) P('YOU CARE', 540, 430, 68, RED, C.white, on(lt, ca - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sg, 'pop', { gain: 0.5 }); cue(st + ca, 'pop', { gain: 0.5 }); }

  { const st = cut(7), th = Wd('theory', 7) - st, db = Wd('debated', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 880], zoom: 0.07, note: 'only a theory card',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, th); ctx.save(); ctx.translate(540, 880); ctx.scale(Math.min(a, 1.15), Math.min(a, 1.15)); rr(-420, -150, 840, 300, 40, C.yellow); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-420, -150, 840, 300, 40); ctx.stroke(); ctx.restore();
        bigText('ONLY A', 540, 810, 100, C.white, 0, on(lt, th - 0.3)); bigText('THEORY', 540, 950, 140, C.white, 0, a);
        bigText('?', 150, 560 + Math.sin(t * 3) * 14, 200, C.yellow, -0.2, on(lt, db)); bigText('?', 940, 1240 + Math.sin(t * 3 + 1) * 14, 200, C.yellow, 0.2, on(lt, db));
        P('STILL DEBATED', 540, 330, 66, ORG, C.ink, on(lt, db - 0.1)); } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 }); cue(st + db, 'pop', { gain: 0.5 }); }

  { const st = cut(8), bl = Wd('blush', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); hero({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 }, 1);
        P('WHAT MAKES YOU', 540, 300, 70, C.yellow, C.ink, on(lt, 0.1)); P('BLUSH?', 540, 430, 90, RED, C.white, on(lt, bl)); } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
