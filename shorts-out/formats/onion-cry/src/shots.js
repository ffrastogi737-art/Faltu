// WHY DO ONIONS MAKE YOU CRY: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const ONION = '#C9822F', ONION_D = '#A5651E', ONION_L = '#E8A95A', ONION_P = '#F1D3A3';
function onion(x, y, s, rot = 0, face = null, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-8, -190); ctx.quadraticCurveTo(0, -250, 14, -200); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = ONION_D; ctx.stroke();
  ell(0, 0, 150, 170, ONION);
  ctx.beginPath(); ctx.ellipse(0, 6, 150, 170, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = ONION_D; ctx.stroke();
  for (const k of [-90, -35, 25, 85]) { ctx.beginPath(); ctx.ellipse(k * 0.55, 6, Math.abs(k) * 0.55 + 18, 150, 0, 0.35, Math.PI - 0.35); ctx.lineWidth = 6; ctx.strokeStyle = ONION_D; ctx.stroke(); }
  ell(-55, -60, 26, 48, ONION_L, -0.3);
  if (face) {
    ell(-52, -18, 30, 26, C.white); ell(52, -18, 30, 26, C.white); circle(-46, -14, 12, C.ink); circle(58, -14, 12, C.ink);
    ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = C.red;
    ctx.beginPath(); ctx.moveTo(-90, -72); ctx.lineTo(-24, -44); ctx.stroke(); ctx.beginPath(); ctx.moveTo(90, -72); ctx.lineTo(24, -44); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-40, 50); ctx.quadraticCurveTo(0, 20, 40, 50); ctx.stroke();
  }
  ctx.restore();
}
function eyeBig(x, y, s, lid = 0, red = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 240, 165 * (1 - lid) + 4, red ? '#F6D6D6' : C.white); ctx.beginPath(); ctx.ellipse(0, 0, 240, 165 * (1 - lid) + 4, 0, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  if (lid < 0.8) { circle(0, 0, 90, '#4A90C2'); circle(0, 0, 45, C.ink); circle(-24, -26, 15, C.white); }
  ctx.restore();
}
function gasPuff(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a * 0.85; circle(x, y, r, '#BFE86A'); circle(x + r * 0.7, y + r * 0.2, r * 0.7, '#A5D84A'); circle(x - r * 0.7, y + r * 0.25, r * 0.65, '#A5D84A'); ctx.restore(); }
function tear(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(34, 8, 0, 34); ctx.quadraticCurveTo(-34, 8, 0, -40); ctx.fillStyle = C.cyan; ctx.fill(); ell(-8, 6, 6, 10, C.white); ctx.restore(); }
function cell(x, y, w, h, wallBroken, t) {
  rr(x - w / 2, y - h / 2, w, h, 70); ctx.fillStyle = '#F3E6C8'; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = ONION_D; ctx.stroke();
  if (!wallBroken) { ctx.fillStyle = ONION_D; ctx.fillRect(x - 6, y - h / 2 + 8, 12, h - 16); }
}
function knife(x, y, ang, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(300, -20); ctx.lineTo(300, 40); ctx.lineTo(-40, 90); ctx.closePath(); ctx.fillStyle = '#D5DCE4'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.shirt; ctx.fillRect(300, -26, 220, 66); ctx.strokeRect(300, -26, 220, 66);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 hook: hero cries next to an onion
  { const st = cut(0), wd = Wd('cry', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], note: 'hero sobbing, onion beside him, tears fly',
      draw(lt, d, t) { K.room();
        K.man({ x: 470, y: 1180, s: 1.55, arm: K.ARM.down, mouth: 'o', eyes: 'closed', brow: 0.8 });
        onion(850, 1380, 0.8, Math.sin(lt * 3) * 0.05);
        for (let k = 0; k < 6; k++) { const ph = (lt * 1.4 + k * 0.33) % 1; const side = k % 2 ? 1 : -1; tear(470 + side * (60 + ph * 120), 760 + ph * 260, 0.9, 1 - ph); } } });
    cue(st + wd, 'boing', { gain: 0.5 }); }

  // 2 the onion defends itself
  { const st = cut(1), df = Wd('defending', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.1, note: 'angry onion face, DEFENDING pill',
      draw(lt, d, t) { fillAll(C.bg);
        const s = lerp(0.6, 1.9, eob(seg(lt, 0, 0.5))); onion(540, 700, s, Math.sin(lt * 9) * 0.03, true);
        K.pill('NOT SAD', 300, 330, 70, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('DEFENDING', 540, 1090, 84, C.red, C.white, lt > df ? eob(seg(lt, df, df + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + 0.2, 'thud', { gain: 0.5 }); cue(st + df, 'slam', { gain: 0.5 }); }

  // 3 two things kept apart inside a cell
  { const st = cut(2), en = Wd('enzyme', 2) - st, su = Wd('sulfur', 2) - st, ap = Wd('apart', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.1, note: 'cell with a wall: yellow enzyme left, sulfur right',
      draw(lt, d, t) { K.xray(t); cell(540, 780, 800, 560, false, t);
        const a = lt > en ? eob(seg(lt, en, en + 0.3)) : 0, b = lt > su ? eob(seg(lt, su, su + 0.3)) : 0;
        for (let k = 0; k < 6; k++) { circle(300 + (k % 3) * 60 + Math.sin(lt * 3 + k) * 8, 690 + Math.floor(k / 3) * 120, 24 * a, C.yellow); circle(690 + (k % 3) * 60 + Math.cos(lt * 3 + k) * 8, 690 + Math.floor(k / 3) * 120, 24 * b, '#7AD4B0'); }
        K.pill('ENZYME', 330, 1130, 60, C.yellow, C.ink, a); K.pill('SULFUR', 760, 1130, 60, '#7AD4B0', C.ink, b);
 } });
    cue(st, 'whoosh'); cue(st + en, 'pop', { gain: 0.5 }); cue(st + su, 'pop', { gain: 0.5 }); }

  // 4 knife slices, wall breaks, mix
  { const st = cut(3), kn = Wd('knife', 3) - st, mx = Wd('mix', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 780], zoom: 0.12, note: 'knife chops through, wall gone, dots mix',
      draw(lt, d, t) { K.xray(t); const cut1 = lt > kn + 0.3; cell(540, 780, 800, 560, cut1, t);
        const m = eo(seg(lt, kn + 0.3, mx + 0.6));
        for (let k = 0; k < 6; k++) { const ex = lerp(300 + (k % 3) * 60, 520 + (k % 3) * 70, m), sx = lerp(690 + (k % 3) * 60, 560 + (k % 3) * 70, m);
          circle(ex + Math.sin(lt * 4 + k) * 8, 690 + Math.floor(k / 3) * 120, 24, C.yellow); circle(sx + Math.cos(lt * 4 + k) * 8, 740 + Math.floor(k / 3) * 110, 24, '#7AD4B0'); }
        const kp = eio(seg(lt, kn - 0.2, kn + 0.3)); if (lt < kn + 0.8) knife(540 - 280, lerp(220, 600, kp), 1.1, 0.7);
        if (lt > mx) K.pill('MIXED!', 540, 1060, 84, C.red, C.white, eob(seg(lt, mx, mx + 0.25))); } });
    cue(st, 'whoosh'); cue(st + kn + 0.3, 'slam', { gain: 0.6 }); cue(st + mx, 'pop'); }

  // 5 second enzyme turns it into gas
  { const st = cut(4), en = Wd('enzyme', 4) - st, gs = Wd('gas', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'second enzyme zaps the mix, green gas puffs rise',
      draw(lt, d, t) { K.xray(t); cell(540, 900, 800, 480, true, t);
        for (let k = 0; k < 5; k++) circle(360 + k * 90, 900 + Math.sin(lt * 4 + k) * 20, 24, k % 2 ? C.yellow : '#7AD4B0');
        K.pill('ENZYME #2', 540, 380, 74, C.yellow, C.ink, eob(seg(lt, en, en + 0.3)));
        if (lt > en + 0.3) { ctx.save(); ctx.globalAlpha = 0.9; ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.moveTo(500, 460); ctx.lineTo(560, 560); ctx.lineTo(500, 600); ctx.lineTo(580, 720); ctx.stroke(); ctx.restore(); }
        if (lt > gs) for (let k = 0; k < 5; k++) { const ph = clamp((lt - gs - k * 0.15) / 1.2); gasPuff(360 + k * 90 + Math.sin(lt * 3 + k) * 20, 900 - ph * 500, 34 + k * 3, ph > 0 ? 1 - ph * 0.4 : 0); } } });
    cue(st, 'whoosh'); cue(st + en + 0.3, 'sizzle', { dur: 0.8, gain: 0.5 }); cue(st + gs, 'bubbles', { dur: 1.2, gain: 0.4 }); }

  // 6 gas drifts to the wet eye
  { const st = cut(5), ey = Wd('eye', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 780], note: 'big eye, gas drifts down onto the wet surface',
      draw(lt, d, t) { fillAll(C.bg); eyeBig(540, 800, 1.6, 0, lt > ey ? 1 : 0);
        for (let k = 0; k < 5; k++) { const ph = clamp((lt - k * 0.12) / 1.6); gasPuff(300 + k * 120 + Math.sin(lt * 3 + k) * 25, lerp(250, 700, eo(ph)), 40, 1); }
        K.pill('WET SURFACE', 540, 1120, 62, C.cyan, C.ink, eob(seg(lt, 0.6, 0.9))); } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.4, gain: 0.4 }); cue(st + ey, 'plop'); }

  // 7 nerves shout this stings
  { const st = cut(6), sh = Wd('shout', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.14, note: 'eye with jagged nerve lines, STINGS burst',
      draw(lt, d, t) { fillAll(C.bg); eyeBig(540, 780, 1.4, 0, 1);
        ctx.save(); ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.red;
        for (let k = 0; k < 6; k++) { const a = -Math.PI + (k / 5) * Math.PI, r0 = 330, r1 = 430 + (lt * 90 % 40); ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r0, 780 + Math.sin(a) * r0 * 0.7); ctx.lineTo(540 + Math.cos(a + 0.08) * (r0 + r1) / 2, 900 + Math.sin(a + 0.08) * (r0 + r1) / 2 * 0.7); ctx.lineTo(540 + Math.cos(a) * r1, 900 + Math.sin(a) * r1 * 0.7); ctx.stroke(); }
        ctx.restore();
        if (lt > sh) { K.burst(540, 360, 1, eob(seg(lt, sh, sh + 0.25))); bigText('STINGS!', 540, 360, 118, C.red, -0.05, eob(seg(lt, sh, sh + 0.25))); } } });
    cue(st, 'whoosh'); cue(st + sh, 'slam', { gain: 0.6 }); cue(st + sh, 'alarm', { dur: 0.8, gain: 0.4 }); }

  // 8 brain sends tears
  { const st = cut(7), tr = Wd('tears', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'eye floods with tears, tears fall',
      draw(lt, d, t) { fillAll(C.bg); eyeBig(540, 800, 1.5, lt > tr ? 0.3 : 0, 0);
        K.pill('BRAIN: SEND TEARS!', 540, 330, 62, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        if (lt > tr - 0.2) for (let k = 0; k < 7; k++) { const ph = ((lt - tr + 0.2) * 1.1 + k * 0.17) % 1; tear(240 + k * 100, 1000 + ph * 420, 1.1, 1 - ph * 0.8); } } });
    cue(st, 'whoosh'); cue(st + tr, 'plop'); cue(st + tr + 0.3, 'bubbles', { dur: 1.0, gain: 0.4 }); }

  // 9 not feelings, chemical alarm
  { const st = cut(8), fe = Wd('feelings', 8) - st, ch = Wd('chemical', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], note: 'red X over a heart, then flashing alarm card',
      draw(lt, d, t) { fillAll(C.bg);
        if (lt < ch - 0.1) { K.heart(540, 820, 2.0, 0.5 + 0.5 * Math.sin(lt * 8)); if (lt > fe) K.redX(540, 820, lerp(2.2, 1.4, eo(seg(lt, fe, fe + 0.2))), 1); }
        else { const f = Math.sin((lt - ch) * 14) > 0; ctx.save(); ctx.translate(540, 820); ctx.rotate(-0.04); ctx.fillStyle = f ? C.red : '#9B1B2A'; ctx.fillRect(-440, -200, 880, 400); ctx.restore();
          bigText('CHEMICAL', 540, 740, 130, C.white, -0.04, 1); bigText('ALARM', 540, 900, 150, C.yellow, -0.04, 1); K.warning(540, 400, 1.0); } } });
    cue(st, 'whoosh'); cue(st + fe, 'slam', { gain: 0.6 }); cue(st + ch, 'alarm', { dur: 1.2, gain: 0.5 }); }

  // 10 cook it, heat kills enzymes
  { const st = cut(9), ht = Wd('heat', 9) - st, en = Wd('enzymes', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 800], note: 'onion in a hot pan, flames, enzyme dots crossed out',
      draw(lt, d, t) { fillAll(C.bg);
        for (let k = 0; k < 5; k++) { const fl = 40 + Math.abs(Math.sin(lt * 9 + k * 1.7)) * 70; ctx.beginPath(); ctx.moveTo(250 + k * 145, 1000); ctx.quadraticCurveTo(250 + k * 145 - 40, 1000 - fl, 250 + k * 145, 1000 - fl * 1.6); ctx.quadraticCurveTo(250 + k * 145 + 40, 1000 - fl, 250 + k * 145 + 10, 1000); ctx.fillStyle = k % 2 ? C.red : '#FF8A2B'; ctx.fill(); }
        rr(180, 900, 720, 110, 40); ctx.fillStyle = '#3D4252'; ctx.fill(); onion(540, 700, 0.95, Math.sin(lt * 8) * 0.02);
        K.pill('HEAT', 300, 420, 90, C.red, C.white, lt > ht ? eob(seg(lt, ht, ht + 0.25)) : 0);
        const e = lt > en ? eob(seg(lt, en, en + 0.3)) : 0; K.pill('ENZYMES', 700, 520, 80, C.yellow, C.ink, e); if (e > 0.5) K.redX(700, 520, 0.8, 1); } });
    cue(st, 'whoosh'); cue(st + ht, 'sizzle', { dur: 1.6, gain: 0.5 }); cue(st + en, 'slam', { gain: 0.5 }); }

  // 11 last line: hero smirks with the onion
  { const st = cut(10), fn = Wd('fine', 10) - st, fb = Wd('fought', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'hero smirks, onion with angry face beside him',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        if (lt > fb - 0.2) onion(870, 1480, 0.75, Math.sin(lt * 10) * 0.05, true); } });
    cue(st, 'whoosh'); cue(st + fn, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
