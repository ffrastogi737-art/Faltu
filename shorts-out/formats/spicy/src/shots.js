// WHY DOES SPICY FOOD BURN: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const PEP = '#D62839', PEP_D = '#A81C2B', STEM = '#3F9B4B';
function pepper(x, y, s, rot = 0, face = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, -120); ctx.quadraticCurveTo(-120, 120, 80, 260); ctx.quadraticCurveTo(40, 80, 90, -120); ctx.quadraticCurveTo(0, -160, -90, -120); ctx.closePath();
  ctx.fillStyle = PEP; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = PEP_D; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(10, -230, 70, -250); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.strokeStyle = STEM; ctx.stroke();
  ell(0, -140, 110, 34, STEM);
  ell(-45, -40, 14, 70, '#E8606C', 0.1);
  if (face) { ell(-20, 20, 18, 22, C.white); ell(36, 20, 18, 22, C.white); circle(-16, 24, 8, C.ink); circle(40, 24, 8, C.ink); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-50, -10); ctx.lineTo(-4, 6); ctx.moveTo(60, -10); ctx.lineTo(14, 6); ctx.stroke(); }
  ctx.restore();
}
function flame(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 + 0.06 * Math.sin(t * 12)));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-90, -40, -40, -160); ctx.quadraticCurveTo(-30, -110, 0, -100); ctx.quadraticCurveTo(10, -200, 60, -240); ctx.quadraticCurveTo(110, -120, 80, -50); ctx.quadraticCurveTo(70, 0, 0, 0); ctx.fillStyle = '#FF7A1F'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-40, -30, -10, -90); ctx.quadraticCurveTo(30, -60, 40, -20); ctx.quadraticCurveTo(30, 0, 0, 0); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.restore();
}
function thermo(x, y, s, lvl, col = PEP) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-34, -300, 68, 520, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 240, 66, col); ctx.fillStyle = col; ctx.fillRect(-16, 240 - lvl * 500, 32, lvl * 500 + 10);
  ctx.restore();
}
function sensor(x, y, s, open = 0, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0) { ctx.globalAlpha = 0.5 * glow; circle(0, 0, 230, C.yellow); ctx.globalAlpha = 1; }
  rr(-170, -60, 120, 220, 40); ctx.fillStyle = '#4FB0C6'; ctx.fill(); rr(50, -60, 120, 220, 40); ctx.fill();
  ctx.fillStyle = C.navy; const gap = 30 + open * 60; ctx.fillRect(-gap, -60, gap * 2, 220);
  rr(-170, -60, 120, 220, 40); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); rr(50, -60, 120, 220, 40); ctx.stroke();
  ctx.restore();
}
function drop(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(34, 8, 0, 34); ctx.quadraticCurveTo(-34, 8, 0, -40); ctx.fillStyle = '#5FB8E8'; ctx.fill(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 hook: hero with open mouth, flames, pepper
  { const st = cut(0), sp = Wd('spicy', 0) - st, bu = Wd('burning', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.08, note: 'hero gasping, pepper beside, flames',
      draw(lt) { K.room();
        K.man({ x: 450, y: 1200, s: 1.55, arm: K.ARM.down, mouth: 'o', eyes: 'closed', brow: 0.8 });
        pepper(860, 1320, 0.8, 0.5 + Math.sin(lt * 4) * 0.03);
        if (lt > bu - 0.2) for (let k = 0; k < 3; k++) flame(320 + k * 130, 830 - Math.sin(lt * 6 + k) * 10, 0.7 * eob(seg(lt, bu - 0.2, bu + 0.2)), lt + k); } });
    cue(st, 'whoosh'); cue(st + sp, 'pop', { gain: 0.5 }); cue(st + bu, 'sizzle', { dur: 0.8, gain: 0.4 }); }

  // 2 no heat at all
  { const st = cut(1), no = Wd('no', 1) - st, ht = Wd('heat', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'cool thermometer, flame crossed out',
      draw(lt) { fillAll(C.bg); thermo(330, 800, 1.1, 0.25, C.cyan); flame(750, 1040, 1.3, lt); if (lt > no) K.redX(750, 900, 0.9, eob(seg(lt, no, no + 0.2)));
        K.pill('ROOM TEMPERATURE', 330, 280, 56, C.cyan, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('NO HEAT', 750, 400, 80, C.red, C.white, lt > ht ? eob(seg(lt, ht, ht + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + no, 'slam', { gain: 0.5 }); }

  // 3 capsaicin inside pepper
  { const st = cut(2), cp = Wd('capsaicin', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.1, note: 'big pepper with yellow chemical dots',
      draw(lt) { fillAll(C.bg); pepper(540, 820, 2.0, Math.sin(lt * 2) * 0.03);
        const a = lt > cp - 0.2 ? eob(seg(lt, cp - 0.2, cp + 0.3)) : 0;
        for (let k = 0; k < 9; k++) circle(480 + (k % 3) * 50 + Math.sin(lt * 3 + k) * 8, 760 + Math.floor(k / 3) * 70, 20 * a, C.yellow);
        K.pill('CAPSAICIN', 540, 1130, 84, C.yellow, C.ink, a); } });
    cue(st, 'whoosh'); cue(st + cp, 'pop', { gain: 0.6 }); }

  // 4 tongue heat sensors above 43
  { const st = cut(3), sn = Wd('sensors', 3) - st, fo = Wd('forty', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'x-ray: sensor gate and thermometer to 43',
      draw(lt, d, t) { K.xray(t); sensor(380, 800, 1.2, 0, 0); const a = lt > sn ? eob(seg(lt, sn, sn + 0.3)) : 0;
        K.pill('HEAT SENSOR', 380, 1100, 62, C.cyan, C.ink, a);
        thermo(820, 800, 1.0, lerp(0.2, 0.75, eo(seg(lt, fo - 0.4, fo + 0.4))), PEP);
        K.pill('43 °C', 820, 330, 84, C.red, C.white, lt > fo ? eob(seg(lt, fo, fo + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + sn, 'pop', { gain: 0.5 }); cue(st + fo, 'ding', { gain: 0.5 }); }

  // 5 key in a lock
  { const st = cut(4), ky = Wd('key', 4) - st, lk = Wd('lock', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.1, note: 'yellow capsaicin key slides into the sensor',
      draw(lt, d, t) { K.xray(t); const p = eio(seg(lt, ky - 0.2, lk + 0.2)); sensor(700, 800, 1.3, p, 0);
        const kx = lerp(160, 640, p); ctx.save(); ctx.translate(kx, 800); circle(0, 0, 50, C.yellow); ctx.fillStyle = C.yellow; ctx.fillRect(30, -12, 170, 24); ctx.fillRect(150, 0, 22, 44); ctx.fillRect(110, 0, 22, 34); ctx.restore();
        K.pill('CAPSAICIN', 250, 560, 60, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4))); } });
    cue(st, 'whoosh'); cue(st + lk, 'slam', { gain: 0.5 }); }

  // 6 sensor fires, brain says burning
  { const st = cut(5), fi = Wd('fires', 5) - st, bu = Wd('burning', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], note: 'glowing sensor, zig-zag signal to brain, BURNING',
      draw(lt, d, t) { K.xray(t); sensor(540, 1050, 0.9, 1, lt > fi ? 1 : 0);
        if (lt > fi) { ctx.save(); ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.moveTo(540, 940); for (let k = 1; k <= 6; k++) ctx.lineTo(540 + (k % 2 ? 40 : -40), 940 - k * 70 * eo(seg(lt, fi, fi + 0.6))); ctx.stroke(); ctx.restore(); }
        ell(540, 400, 190, 140, C.pink); ctx.beginPath(); ctx.ellipse(540, 400, 190, 140, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.pinkDark; ctx.stroke();
        if (lt > bu) { K.burst(540, 400, 0.9, eob(seg(lt, bu, bu + 0.25))); bigText('BURNING!', 540, 420, 80, C.red, -0.04, eob(seg(lt, bu, bu + 0.25))); } } });
    cue(st, 'whoosh'); cue(st + fi, 'pop', { gain: 0.5 }); cue(st + bu, 'alarm', { dur: 0.8, gain: 0.4 }); }

  // 7 not damaged, brain tricked
  { const st = cut(6), nd = Wd('damaged', 6) - st, tk = Wd('tricked', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'tongue with red X over damage, brain with spiral eyes',
      draw(lt) { fillAll(C.bg); ell(540, 1000, 300, 130, C.pink); ctx.beginPath(); ctx.ellipse(540, 1000, 300, 130, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.pinkDark; ctx.stroke();
        K.pill('DAMAGED', 540, 820, 80, C.ink, C.white, eob(seg(lt, 0.1, 0.4))); if (lt > nd) K.redX(540, 820, 0.7, eob(seg(lt, nd, nd + 0.2)));
        if (lt > tk - 0.2) { const a = eob(seg(lt, tk - 0.2, tk + 0.3)); ell(540, 380, 170 * a, 125 * a, C.pink); ctx.save(); ctx.translate(540, 380); ctx.rotate(lt * 6); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); for (let k = 0; k < 40; k++) { const r = k * 1.4 * a; ctx.lineTo(Math.cos(k * 0.5) * r, Math.sin(k * 0.5) * r); } ctx.stroke(); ctx.restore(); K.pill('TRICKED', 540, 560, 76, C.red, C.white, a); } } });
    cue(st, 'whoosh'); cue(st + nd, 'slam', { gain: 0.5 }); cue(st + tk, 'boing', { gain: 0.5 }); }

  // 8 sweats and runny nose
  { const st = cut(7), sw = Wd('sweats', 7) - st, ru = Wd('runs', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'hero sweating, nose drips',
      draw(lt) { K.room(); K.man({ x: 540, y: 1250, s: 1.7, arm: K.ARM.down, mouth: 'o', eyes: 'open', brow: 0.6 });
        if (lt > sw - 0.1) for (let k = 0; k < 6; k++) { const ph = ((lt - sw + 0.1) * 1.2 + k * 0.17) % 1; drop(380 + (k % 3) * 160 + (k > 2 ? 40 : 0), 620 + ph * 260, 0.9, 1 - ph); }
        K.pill('SWEAT', 250, 470, 64, '#5FB8E8', C.ink, lt > sw ? eob(seg(lt, sw, sw + 0.25)) : 0); K.pill('RUNNY NOSE', 800, 470, 64, '#5FB8E8', C.ink, lt > ru ? eob(seg(lt, ru, ru + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + sw, 'plop'); cue(st + ru, 'plop'); }

  // 9 water does not mix
  { const st = cut(8), wa = Wd('water', 8) - st, hp = Wd('helps', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], note: 'glass of water, red oil beads float on top, never mix',
      draw(lt) { fillAll(C.bg); rr(300, 560, 480, 640, 50); ctx.fillStyle = '#BFE3F2'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
        for (let k = 0; k < 7; k++) { const ph = clamp((lt - 0.4 - k * 0.1) / 0.8); circle(380 + k * 55, lerp(300, 610, eo(ph)) + Math.sin(lt * 3 + k) * 4, 22, PEP); }
        K.pill('WATER', 540, 420, 78, '#5FB8E8', C.ink, lt > wa ? eob(seg(lt, wa, wa + 0.25)) : 0);
        K.pill('DOES NOT MIX', 540, 1280, 64, C.red, C.white, lt > hp ? eob(seg(lt, hp, hp + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + wa, 'plop'); cue(st + hp, 'slam', { gain: 0.4 }); }

  // 10 sensors calm down
  { const st = cut(9), of = Wd('often', 9) - st, mi = Wd('milder', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 800], note: 'row of sensor bars fade, small pepper',
      draw(lt) { fillAll(C.bg); const f = eo(seg(lt, of, mi + 0.3));
        for (let k = 0; k < 5; k++) { rr(130 + k * 160, 1000 - lerp(300, 90, f) - k * 6, 110, lerp(300, 90, f) + k * 6, 30); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); }
        pepper(540, 500, lerp(1.0, 0.7, f), 0.3);
        K.pill('SENSORS CALM DOWN', 540, 1130, 60, C.ink, C.white, eob(seg(lt, of, of + 0.3)));
        K.pill('MILDER', 540, 260, 84, C.cyan, C.ink, lt > mi ? eob(seg(lt, mi, mi + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + of, 'pop', { gain: 0.5 }); cue(st + mi, 'ding', { gain: 0.5 }); }

  // 11 last line
  { const st = cut(10), fa = Wd('false', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'hero smirks with a pepper',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        pepper(880, 1380, 0.7, 0.4 + Math.sin(lt * 5) * 0.05, true);
        if (lt > fa) K.pill('FALSE ALARM', 780, 760, 66, C.red, C.white, eob(seg(lt, fa, fa + 0.25))); } });
    cue(st, 'whoosh'); cue(st + fa, 'alarm', { dur: 0.6, gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
