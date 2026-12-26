// WHY DO YOUR EARS POP: swiss-grid shot list (off-white, black rules, one red, flat geometry, big type, no outlines on fills).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU, circle, line, fillAll } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const BK = '#111', PAP = '#F2F0EB', RED = '#E4002B', GR = '#BDBAB2', BL = '#1F4FA8';

function grid(t) { fillAll(PAP); ctx.strokeStyle = 'rgba(17,17,17,0.12)'; ctx.lineWidth = 2; for (let x = 90; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1300); ctx.stroke(); } for (let y = 90; y < 1300; y += 180) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.fillStyle = RED; ctx.fillRect(0, 0, 56, 1300); }
function txt(s, x, y, size, col = BK, al = 'left', sc = 1) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, 0, 0); ctx.restore(); }
function rule(x1, y1, x2, y2, w = 6, col = BK) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'butt'; ctx.stroke(); }
function bar(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
const pop = (lt, a, d = 0.22) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
const wd = (w, i, f = 0.5) => { try { const v = Wd(w, i); if (Number.isFinite(v)) return v; } catch (e) {} return L(i) + f * (Le(i) - L(i)); };

/** flat side-on ear: canal (left) -> eardrum (vertical) -> middle ear (circle) -> tube (down-right) -> throat (block).
 *  bend: eardrum bulge px (+ = pushed into the middle ear), open 0..1: red door angle, air 0..1: dots flowing, hl: highlight tube */
function ear(cx, cy, s, o = {}) {
  const { bend = 0, open = 0, air = 0, hl = 0, t = 0 } = o;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  bar(-330, -50, 170, 100, GR);                                  // ear canal
  circle(-20, 0, 190, hl ? GR : '#D8D5CD');                       // middle ear chamber
  ctx.beginPath(); ctx.moveTo(-160, -150); ctx.quadraticCurveTo(-160 + bend * 2, 0, -160, 150); ctx.lineWidth = 16; ctx.strokeStyle = BK; ctx.stroke(); // eardrum
  ctx.save(); ctx.translate(90, 150); ctx.rotate(0.9);           // tube: from chamber toward throat
  bar(0, -18, 420, 36, hl ? RED : BK);
  ctx.save(); ctx.translate(300, 0); ctx.rotate(-open * 1.2); bar(-10, -120, 24, 120, RED); ctx.restore();   // door hinged on the tube
  if (air > 0) for (let k = 0; k < 6; k++) { const p = (t * 1.3 + k / 6) % 1; circle(lerp(420, 0, p), 0, 10, BL); }
  ctx.restore();
  bar(330, 420, 220, 150, '#D8D5CD'); txt('', 0, 0, 1);          // throat block
  ctx.restore();
}
function gauge(x, y, label, val, col, sc = 1) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); bar(-60, 0, 120, -420, '#D8D5CD'); bar(-60, 0, 120, -420 * val, col); ctx.lineWidth = 8; ctx.strokeStyle = BK; ctx.strokeRect(-60, -420, 120, 420); txt(label, 0, 90, 44, BK, 'center'); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 HOOK: ear diagram, red door swings open
  { const st = 0, dr = wd('door', 0, 0.8) - st, op = wd('opens', 0, 0.9) - st;
    add({ id: 'S01', at: st, cam: [540, 650], zoom: 0.05, note: 'flat ear diagram, red door opens',
      draw(lt, d, t) { grid(t); txt('EARS', 130, 170, 120); txt('POP', 130, 280, 120, RED); ear(419, 560, 1.1, { open: lt > op ? eo(seg(lt, op, op + 0.3)) : 0, t }); txt('THE DOOR', 960, 1215, 64, RED, 'right', pop(lt, dr)); } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + op, 'pop', { gain: 0.5 }); }

  // 2 TUBE SIZE
  { const st = cut(1), le = wd('35', 1, 0.5) - st, wi = wd('3', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 650], zoom: 0.05, note: 'tube as a rod with dimension lines 35 and 3',
      draw(lt, d, t) { grid(t); txt('EUSTACHIAN TUBE', 130, 190, 78); const k = eo(seg(lt, 0.1, 0.5)); bar(140, 640, 800 * k, 40, RED);
        const a = eo(seg(lt, le, le + 0.4)); rule(140, 770, 140 + 800 * a, 770, 6); rule(140, 740, 140, 800, 6); if (a > 0.9) rule(940, 740, 940, 800, 6); txt('35 MM', 540, 880, 150, BK, 'center', pop(lt, le));
        const b = pop(lt, wi); if (b > 0) { rule(1000, 640, 1000, 680, 6); txt('3 MM', 1000, 600, 80, RED, 'right', b); } } });
    cue(st + le, 'pop', { gain: 0.5 }); cue(st + wi, 'ding', { gain: 0.4 }); }

  // 3 LINKS MIDDLE EAR TO THROAT, SHUT
  { const st = cut(2), me = wd('middle', 2, 0.3) - st, th = wd('throat', 2, 0.6) - st, sh = wd('shut', 2, 0.9) - st;
    add({ id: 'S03', at: st, cam: [540, 650], zoom: 0.05, note: 'ear diagram, tube highlighted, labels, SHUT',
      draw(lt, d, t) { grid(t); ear(419, 540, 1.1, { hl: 1, t }); txt('MIDDLE EAR', 130, 250, 66, BK, 'left', pop(lt, me)); txt('THROAT', 960, 1215, 58, BK, 'right', pop(lt, th)); txt('SHUT', 130, 1000, 140, RED, 'left', pop(lt, sh)); } });
    cue(st + me, 'pop', { gain: 0.4 }); cue(st + sh, 'slam', { gain: 0.5 }); }

  // 4 PLANE: OUTSIDE CHANGES, BEHIND DRUM STAYS
  { const st = cut(3), ou = wd('outside', 3, 0.4) - st, be = wd('behind', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.05, note: 'two gauges: outside air falls, behind-the-eardrum air stays',
      draw(lt, d, t) { grid(t); txt('ON A PLANE', 130, 190, 100); const o = lerp(0.8, 0.45, eo(seg(lt, ou, ou + 1.4))); gauge(330, 1040, 'OUTSIDE', o, RED, pop(lt, 0.2)); gauge(750, 1040, 'BEHIND DRUM', 0.8, BK, pop(lt, be));
        if (lt > ou + 1.0) { rule(520, 1040 - 420 * 0.45, 600, 1040 - 420 * 0.45, 6, RED); } } });
    cue(st + ou, 'whoosh', { gain: 0.35 }); cue(st + be, 'pop', { gain: 0.4 }); }

  // 5 EARDRUM BENDS, PRESSURE GAP
  { const st = cut(4), bn = wd('bends', 4, 0.2) - st, ga = wd('gap', 4, 0.5) - st;
    add({ id: 'S05', at: st, cam: [540, 650], zoom: 0.05, note: 'eardrum bends inward, PRESSURE GAP bracket',
      draw(lt, d, t) { grid(t); ear(419, 540, 1.1, { bend: lerp(0, 70, eo(seg(lt, bn, bn + 0.5))), t }); txt('EARDRUM BENDS', 130, 230, 76, BK, 'left', pop(lt, bn)); const g = pop(lt, ga); if (g > 0) { rule(170, 530, 170, 700, 8, RED); rule(140, 530, 200, 530, 8, RED); rule(140, 700, 200, 700, 8, RED); txt('PRESSURE GAP', 1010, 420, 64, RED, 'right', g); } } });
    cue(st + bn, 'pop', { gain: 0.4 }); cue(st + ga, 'ding', { gain: 0.4 }); }

  // 6 SWALLOW / YAWN, PALATE MUSCLES PULL THE DOOR OPEN
  { const st = cut(5), sw = wd('swallow', 5, 0.2) - st, so = wd('soft', 5, 0.5) - st, dr = wd('door', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 650], zoom: 0.05, note: 'SWALLOW OR YAWN, muscle arrows, door opens',
      draw(lt, d, t) { grid(t); ear(419, 540, 1.1, { hl: 1, open: lt > dr ? eo(seg(lt, dr, dr + 0.35)) : 0, t }); txt('SWALLOW', 130, 200, 100, BK, 'left', pop(lt, sw)); txt('OR YAWN', 130, 300, 100, RED, 'left', pop(lt, sw + 0.3));
        const m = pop(lt, so); if (m > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, m); rule(850, 1150, 790, 1080, 10, BK); rule(850, 1150, 930, 1090, 10, BK); txt('SOFT PALATE', 960, 1225, 50, BK, 'right', m); ctx.restore(); } } });
    cue(st + sw, 'pop', { gain: 0.4 }); cue(st + dr, 'slam', { gain: 0.5 }); }

  // 7 AIR RUSHES, POP
  { const st = cut(6), ai = wd('air', 6, 0.1) - st, po = wd('pop', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 650], zoom: 0.05, note: 'blue air dots through the open door, drum flattens, POP burst',
      draw(lt, d, t) { grid(t); ear(419, 540, 1.1, { hl: 1, open: 1, air: lt > ai ? 1 : 0, bend: lerp(70, 0, eo(seg(lt, po, po + 0.3))), t });
        const p = pop(lt, po); if (p > 0) { txt('POP', 1010, 480, 230 * p, RED, 'right'); } } });
    cue(st + ai, 'whoosh', { gain: 0.4 }); cue(st + po, 'boom', { gain: 0.5 }); }

  // 8 LOOP
  { const st = cut(7), fr = wd('air', 7, 0.3) - st, on = wd('one', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 650], zoom: 0.05, note: 'closing: ONE TINY DOOR, red door icon',
      draw(lt, d, t) { grid(t); txt('NOT THE AIR', 130, 300, 140, BK, 'left', pop(lt, fr)); bar(130, 360, 820, 12, BK); bar(340, 480, 400, 560, GR); ctx.save(); ctx.translate(740, 480); ctx.rotate(lt > on ? -eo(seg(lt, on, on + 0.4)) * 0.6 : 0); bar(-14, 0, 28, 560, RED); ctx.restore(); txt('ONE TINY DOOR', 540, 1200, 100, RED, 'center', pop(lt, on)); } });
    cue(st + fr, 'pop', { gain: 0.4 }); cue(st + on, 'ding', { gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
