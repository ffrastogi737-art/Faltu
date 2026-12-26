// WHAT HAPPENS INSIDE YOUR BODY WHEN YOU SNEEZE: rubber-hose-reel shot list (1930s ink cartoon, animation on twos).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU, rr, circle, ell, line, fillAll } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';
const INK = '#1A1A1E', PAPER = '#EFE2C2', NOSE = '#E9A08F', NOSE_DK = '#C77A6A', GLOVE = '#FFFFFF', BRAIN = '#F0A3B0', RED = '#D62839', YEL = '#FFD43B', CYAN = '#4FD1E8';

function bg(t, tint = PAPER) { fillAll(tint); ctx.save(); ctx.translate(540, 760); ctx.rotate(Math.floor(t * 4) * 0.02); ctx.fillStyle = 'rgba(120,80,30,0.07)';
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 1900, Math.sin(a) * 1900); ctx.lineTo(Math.cos(a + TAU / 36) * 1900, Math.sin(a + TAU / 36) * 1900); ctx.closePath(); ctx.fill(); } ctx.restore(); }
function ink(fill, w = 12) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
/** pie-eye: white ball with a pie-cut pupil; shut 0..1 squeezes it closed */
function eye(x, y, r, lx = 0, ly = 0, shut = 0) {
  ctx.save(); ctx.translate(x, y);
  if (shut > 0.85) { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, r * 0.5, r, 0); ink(null, 11); ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.1); ctx.lineTo(-r * 1.0, r * 0.45); ctx.moveTo(0, r * 0.3); ctx.lineTo(0, r * 0.75); ctx.moveTo(r * 0.7, r * 0.1); ctx.lineTo(r * 1.0, r * 0.45); ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); return; }
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.15 * (1 - shut * 0.8), 0, 0, TAU); ink('#FFFFFF', 9);
  ctx.beginPath(); ctx.moveTo(lx * r * 0.4, ly * r * 0.4); ctx.arc(lx * r * 0.4, ly * r * 0.4, r * 0.5, 0.5, TAU - 0.6); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
/** cartoon face: round head, nostrils nose, pie eyes. wig = nose wiggle (rad), shut = eyes 0..1, mouth 0..1 open */
function face(cx, cy, s, o = {}) {
  const { wig = 0, shut = 0, mouth = 0, lx = 0, ly = 0, puff = 1 } = o;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s * puff, s * puff);
  ctx.beginPath(); ctx.ellipse(0, 0, 260, 300, 0, 0, TAU); ink('#F2C6A8', 14);
  eye(-95, -70, 52, lx, ly, shut); eye(95, -70, 52, lx, ly, shut);
  ctx.beginPath(); ctx.moveTo(-150, -150); ctx.quadraticCurveTo(-95, -190, -45, -150); ink(null, 11); ctx.beginPath(); ctx.moveTo(45, -150); ctx.quadraticCurveTo(95, -190, 150, -150); ink(null, 11);
  ctx.save(); ctx.translate(0, 40); ctx.rotate(wig);
  ctx.beginPath(); ctx.moveTo(-26, -70); ctx.bezierCurveTo(-30, -10, -110, 20, -90, 70); ctx.bezierCurveTo(-70, 110, 70, 110, 90, 70); ctx.bezierCurveTo(110, 20, 30, -10, 26, -70); ctx.closePath(); ink(NOSE, 12);
  ell(-38, 72, 20, 13, INK); ell(38, 72, 20, 13, INK); ctx.restore();
  if (mouth > 0) { ctx.beginPath(); ctx.ellipse(0, 200, 70 * (0.5 + mouth * 0.5), 60 * mouth + 6, 0, 0, TAU); ink('#6B2A2A', 11); } else { ctx.beginPath(); ctx.moveTo(-60, 200); ctx.quadraticCurveTo(0, 225, 60, 200); ink(null, 11); }
  ctx.restore(); }
function glove(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ink(GLOVE, 9); for (const a of [-0.9, -0.3, 0.3]) { ctx.beginPath(); ctx.arc(Math.cos(a - 1.2) * 30, Math.sin(a - 1.2) * 30, 11, 0, TAU); ink(GLOVE, 7); } ctx.restore(); }
/** rubber-hose arm: curved tube from (x0,y0) to (x1,y1) ending in a glove */
function arm(x0, y0, x1, y1, bend = 60) { const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2 - bend * 0.4;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.lineWidth = 30; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); glove(x1, y1, 1); }
function brain(cx, cy, s, o = {}) { const { shut = 0, lx = 0, ly = 0, bounce = 0 } = o; ctx.save(); ctx.translate(cx, cy + bounce); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-190, 30); ctx.bezierCurveTo(-250, -90, -120, -190, -30, -140); ctx.bezierCurveTo(30, -210, 170, -170, 190, -50); ctx.bezierCurveTo(250, 20, 190, 130, 90, 120); ctx.bezierCurveTo(30, 170, -90, 160, -120, 110); ctx.bezierCurveTo(-190, 120, -230, 70, -190, 30); ctx.closePath(); ink(BRAIN, 13);
  ctx.beginPath(); ctx.moveTo(-110, -60); ctx.bezierCurveTo(-60, -20, -60, 30, -110, 60); ctx.moveTo(0, -120); ctx.bezierCurveTo(30, -60, -10, 0, 40, 40); ctx.moveTo(110, -80); ctx.bezierCurveTo(70, -30, 130, 20, 100, 70); ink(null, 7);
  eye(-55, 10, 34, lx, ly, shut); eye(55, 10, 34, lx, ly, shut); ctx.beginPath(); ctx.moveTo(-40, 85); ctx.quadraticCurveTo(0, 110, 40, 85); ink(null, 8); ctx.restore(); }
function dust(n, cx, cy, spread, t, pull = 0, tx = cx, ty = cy) { for (let i = 0; i < n; i++) { const a = rnd(i) * TAU, r = 60 + rnd(i + 9) * spread; let x = cx + Math.cos(a) * r + Math.sin(t * 3 + i) * 12, y = cy + Math.sin(a) * r + Math.cos(t * 3 + i) * 12; x = lerp(x, tx, pull); y = lerp(y, ty, pull); circle(x, y, 7 + rnd(i + 3) * 8, '#8A6A3A'); } }
const pop = (lt, a, d = 0.25) => (lt > a ? eob(seg(lt, a, a + d)) : 0);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const wd = (w, i, f = 0.5) => { try { const v = Wd(w, i); if (Number.isFinite(v)) return v; } catch (e) {} return L(i) + f * (Le(i) - L(i)); };

  // 1 HOOK: the nose is the suspect, crossed out on "doesn't"
  { const st = 0, no = wd('nose', 0, 0.8) - st, dn = wd("doesn't", 0, 0.5) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'big nose face, red X on the nose at "doesn\'t"',
      draw(lt, d, t) { bg(t); face(540, 700, 1.25, { wig: Math.sin(t * 14) * 0.05 * (lt > no ? 1 : 0.3), lx: 0.3 });
        K.pill('SNEEZE = NOSE?', 540, 270, 60, INK, '#fff', pop(lt, wd('sneeze', 0, 0.3) - st)); if (lt > dn) K.redX(540, 760, 1.25 * eob(seg(lt, dn, dn + 0.25)), 1); } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + dn, 'slam', { gain: 0.5 }); }

  // 2 DUST TICKLES THE LINING, trigeminal nerve wakes
  { const st = cut(1), du = wd('Dust', 1, 0.1) - st, tr = wd('trigeminal', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.05, note: 'nose cutaway: dust drifts in, lining wiggles, nerve line lights up',
      draw(lt, d, t) { bg(t); ctx.beginPath(); ctx.moveTo(300, 1000); ctx.bezierCurveTo(250, 500, 400, 350, 620, 380); ctx.bezierCurveTo(800, 400, 860, 600, 800, 900); ctx.lineTo(760, 1000); ctx.closePath(); ink(NOSE, 14);
        ctx.beginPath(); ctx.moveTo(380, 960); ctx.bezierCurveTo(360, 650, 470, 520, 620, 540); ctx.bezierCurveTo(740, 560, 740, 720, 700, 960); ctx.closePath(); ink('#F6D5CC', 10);
        for (let i = 0; i < 14; i++) { const x = 400 + i * 22, y = 600 + (i % 4) * 50 + Math.sin(t * 16 + i) * (lt > du ? 10 : 2); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y + 30); ink(null, 6); }
        if (lt > du) dust(10, 520, 1150, 90, t, eo(seg(lt, du, du + 1.2)), 540, 880);
        const nv = lt > tr ? eo(seg(lt, tr, tr + 0.6)) : 0; ctx.beginPath(); ctx.moveTo(740, 700); ctx.bezierCurveTo(900, 640, 900, 400, 980, 300); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 11; ctx.strokeStyle = nv > 0 ? YEL : '#fff'; ctx.stroke();
        if (nv > 0) { const a = nv; circle(740 + (980 - 740) * a * 0.9, 700 + (300 - 700) * a, 18, YEL); }
        K.tag('TRIGEMINAL NERVE', 640, 220, 900, 380, 46, pop(lt, tr)); K.pill('DUST', 330, 1180, 56, INK, '#fff', pop(lt, du)); } });
    cue(st + du, 'pop', { gain: 0.4 }); cue(st + tr, 'ding', { gain: 0.5 }); }

  // 3 ALARM TO THE BRAINSTEM
  { const st = cut(2), al = wd('alarm', 2, 0.3) - st, ce = wd('centre', 2, 0.5) - st, bs = wd('brainstem', 2, 0.4) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'head in profile, signal runs back to a ringing bell at the brainstem',
      draw(lt, d, t) { bg(t); ctx.save(); ctx.translate(480, 760); ctx.beginPath(); ctx.moveTo(-250, 260); ctx.bezierCurveTo(-330, -50, -250, -330, 40, -340); ctx.bezierCurveTo(300, -340, 360, -100, 320, 60); ctx.lineTo(430, 160); ctx.lineTo(330, 200); ctx.bezierCurveTo(340, 300, 260, 340, 120, 340); ctx.lineTo(-120, 340); ctx.closePath(); ink('#F2C6A8', 14);
        eye(220, -90, 36, 0.4, 0.1); ctx.restore(); circle(480 + 760 * 0.0, 760, 0.1, INK);
        const p = lt > al ? eo(seg(lt, al, al + 1.0)) : 0, bx = 330, by = 880; ctx.beginPath(); ctx.moveTo(850, 840); ctx.bezierCurveTo(700, 760, 520, 800, bx, by); ctx.lineWidth = 20; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; ctx.stroke();
        if (p > 0) { const q = p; circle(lerp(850, bx, q), lerp(840, by, q) - Math.sin(q * Math.PI) * 40, 17, YEL); }
        const ring = lt > ce ? Math.sin((lt - ce) * 40) * 0.25 : 0; ctx.save(); ctx.translate(bx, by - 20); ctx.rotate(ring); ctx.beginPath(); ctx.moveTo(-60, 40); ctx.quadraticCurveTo(-60, -70, 0, -70); ctx.quadraticCurveTo(60, -70, 60, 40); ctx.closePath(); ink(YEL, 11); circle(0, 54, 14, INK); ctx.restore();
        if (lt > ce) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(bx, by - 20, 90 + k * 36, -2.4, -0.7); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.globalAlpha = 0.8 - k * 0.2; ctx.stroke(); ctx.globalAlpha = 1; }
        K.tag('SNEEZE CENTRE', 360, 380, bx, by - 110, 52, pop(lt, ce)); K.pill('BRAINSTEM', 330, 1070, 46, INK, YEL, pop(lt, bs)); } });
    cue(st + al, 'whoosh', { gain: 0.4 }); cue(st + ce, 'ding', { gain: 0.6 }); }

  // 4 BRAIN RUNS THE SHOW
  { const st = cut(3), br = wd('brain', 3, 0.3) - st, sh = wd('show', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 740], zoom: 0.05, note: 'brain with white-glove arms pulling three levers',
      draw(lt, d, t) { bg(t); const bn = Math.sin(t * 9) * 8; brain(540, 640, 1.35, { bounce: bn, lx: 0.2 });
        ctx.beginPath(); ctx.rect(190, 1020, 700, 150); ink('#C9B48A', 12);
        for (let k = 0; k < 3; k++) { const x = 330 + k * 210, pulled = lt > br + 0.2 * k ? eio(seg(lt, br + 0.2 * k, br + 0.2 * k + 0.25)) : 0; ctx.beginPath(); ctx.moveTo(x, 1090); ctx.lineTo(x + 40 - pulled * 80, 940 + pulled * 70); ink(null, 16); circle(x + 40 - pulled * 80, 940 + pulled * 70, 26, [RED, YEL, CYAN][k]); ctx.beginPath(); ctx.arc(x + 40 - pulled * 80, 940 + pulled * 70, 26, 0, TAU); ink(null, 8); }
        arm(380, 740, 470 + 0, 960 + 60 * Math.sin(t * 8), -90); arm(700, 740, 640, 980, 90);
        K.pill('BRAIN IN CHARGE', 540, 250, 58, INK, '#fff', pop(lt, sh)); } });
    cue(st + br, 'pop', { gain: 0.5 }); cue(st + br + 0.2, 'pop', { gain: 0.4 }); cue(st + br + 0.4, 'pop', { gain: 0.4 }); }

  // 5 HUGE BREATH
  { const st = cut(4), di = wd('diaphragm', 4, 0.4) - st, hu = wd('huge', 4, 0.5) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.05, note: 'torso cutaway: diaphragm drops, lungs balloon, arrow down',
      draw(lt, d, t) { bg(t); ctx.beginPath(); ctx.moveTo(250, 1150); ctx.bezierCurveTo(200, 700, 260, 380, 540, 340); ctx.bezierCurveTo(820, 380, 880, 700, 830, 1150); ctx.closePath(); ink('#9FD8E8', 14);
        const inh = eo(seg(lt, di - 0.1, hu + 0.9)), s = 0.8 + inh * 0.4; for (const sx of [-1, 1]) { ctx.save(); ctx.translate(540 + sx * 135, 700); ctx.scale(s * sx, s); ctx.beginPath(); ctx.moveTo(20, -230); ctx.bezierCurveTo(200, -200, 240, 100, 180, 230); ctx.bezierCurveTo(80, 270, 30, 200, 20, 120); ctx.closePath(); ink(BRAIN, 12); ctx.restore(); }
        const dy = 1010 + inh * 70; ctx.beginPath(); ctx.moveTo(260, 1050); ctx.quadraticCurveTo(540, dy - 90, 820, 1050); ctx.lineTo(820, 1120); ctx.lineTo(260, 1120); ctx.closePath(); ink('#D98A7A', 12);
        K.arrow(540, 1190 + Math.sin(t * 8) * 8, 220, Math.PI / 2, lt > di ? 1 : 0); K.tag('DIAPHRAGM', 300, 1120, 400, 1075, 46, pop(lt, di)); K.pill('HUGE BREATH IN', 540, 260, 56, INK, '#fff', pop(lt, hu)); } });
    cue(st + di, 'whoosh', { gain: 0.5 }); cue(st + hu, 'pop', { gain: 0.4 }); }

  // 6 EYELIDS CLOSE
  { const st = cut(5), cl = wd('close', 5, 0.3) - st, sg = wd('signal', 5, 0.3) - st;
    add({ id: 'S06', at: st, cam: [540, 740], zoom: 0.05, note: 'face: same signal reaches the eyes, they squeeze shut',
      draw(lt, d, t) { bg(t); const sh = lt > cl ? 1 : 0; face(540, 720, 1.25, { shut: sh, lx: 0.2, puff: 1 + 0.02 * Math.sin(t * 8) });
        if (lt > sg - 0.4) for (const x of [440, 640]) { ctx.beginPath(); ctx.moveTo(540, 300); ctx.lineTo(x, 540); ctx.setLineDash([22, 18]); ctx.lineDashOffset = -t * 120; ctx.lineWidth = 12; ctx.strokeStyle = YEL; ctx.stroke(); ctx.setLineDash([]); }
        K.tag('SAME SIGNAL', 790, 230, 600, 330, 52, pop(lt, sg - 0.3)); K.pill('EYES SHUT TOO', 540, 1180, 54, INK, '#fff', pop(lt, cl)); if (lt > cl) K.burst(300, 560, 1.4, 1 - seg(lt, cl, cl + 0.5)); } });
    cue(st + cl, 'pop', { gain: 0.5 }); }

  // 7 THE BLAST
  { const st = cut(6), al = wd('all', 6, 0.3) - st, fe = wd('feet', 6, 0.4) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.04, note: 'face blasts a mist cone across a six-foot ruler',
      draw(lt, d, t) { bg(t); const bl = lt > al ? 1 : 0; face(300, 640, 0.9, { shut: 1, mouth: bl, wig: bl * -0.15, puff: bl ? 1.06 : 1 });
        if (bl) { const p = eo(seg(lt, al, fe + 0.6)); ctx.beginPath(); ctx.moveTo(420, 760); ctx.lineTo(420 + 600 * p, 760 - 280 * p); ctx.lineTo(420 + 600 * p, 760 + 360 * p); ctx.closePath(); ctx.fillStyle = 'rgba(200,230,240,0.55)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
          for (let i = 0; i < 34; i++) { const q = (rnd(i) * 0.4 + p * 0.9), x = 420 + 600 * clamp(q), y = 760 + (rnd(i + 7) - 0.45) * 520 * clamp(q); circle(x, y, 5 + rnd(i + 2) * 7, '#fff'); ctx.beginPath(); ctx.arc(x, y, 5 + rnd(i + 2) * 7, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } }
        ctx.beginPath(); ctx.moveTo(130, 1150); ctx.lineTo(950, 1150); ink(null, 12); for (let k = 0; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(130 + k * 136.7, 1150); ctx.lineTo(130 + k * 136.7, 1100 - (k % 6 === 0 ? 20 : 0)); ctx.lineWidth = 8; ctx.stroke(); }
        K.pill('6 FEET +', 760, 1050, 76, RED, '#fff', pop(lt, fe)); K.pill('ALL AT ONCE', 540, 250, 56, INK, '#fff', pop(lt, al)); } });
    cue(st + al, 'slam', { gain: 0.6 }); cue(st + al, 'whoosh', { gain: 0.5 }); cue(st + fe, 'ding', { gain: 0.4 }); }

  // 8 LOOP: not really the nose's job
  { const st = cut(7), no = wd('nose', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 740], zoom: 0.05, note: 'nose shrugs, little brain on top pulls its strings',
      draw(lt, d, t) { bg(t); face(540, 800, 1.1, { wig: Math.sin(t * 6) * 0.05, ly: -0.2 }); const dr = lt > no ? 1 : 0.6; brain(540, 270, 0.55, { bounce: Math.sin(t * 7) * 6 });
        ctx.beginPath(); ctx.moveTo(540, 370); ctx.lineTo(540, 780); ctx.setLineDash([14, 14]); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.globalAlpha = dr; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        K.pill('BRAINSTEM REFLEX', 540, 1210, 52, INK, YEL, pop(lt, no - 0.4)); } });
    cue(st + no, 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
