// WHY DO YOUR EYES GLOW RED IN PHOTOS: zine-collage shot list (newsprint, cut-out paper pieces, tape, stop-motion jitter).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU, circle, line, fillAll } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';
const BK = '#111', NEWS = '#F1EBDD', RED = '#E63946', YEL = '#F4D35E', BLU = '#2A9D8F', PINK = '#F08CAE';

function news(t, tint = NEWS) { fillAll(tint); ctx.fillStyle = 'rgba(17,17,17,0.10)'; for (let y = 0; y < H; y += 26) for (let x = (y / 26) % 2 ? 13 : 0; x < W; x += 26) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill(); } }
const jit = (t, i) => ({ r: Math.sin(Math.floor(t * 8) * 12.9 + i * 7.1) * 0.018, x: Math.sin(Math.floor(t * 8) * 7.3 + i) * 5, y: Math.cos(Math.floor(t * 8) * 5.1 + i * 2) * 5 });
/** torn-paper piece: draws path fn at (x,y), rotation, with hard offset shadow */
function piece(x, y, rot, t, i, fn, fill = '#fff') { const j = jit(t, i); ctx.save(); ctx.translate(x + j.x, y + j.y); ctx.rotate(rot + j.r); ctx.save(); ctx.translate(12, 14); ctx.globalAlpha = 0.35; ctx.fillStyle = BK; fn(); ctx.fill(); ctx.restore(); fn(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = BK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
function torn(w, h, seed = 0) { return () => { ctx.beginPath(); const n = 14; for (let k = 0; k <= n; k++) ctx.lineTo(-w / 2 + w * k / n, -h / 2 + (rnd(seed + k) - 0.5) * 16); for (let k = 0; k <= 6; k++) ctx.lineTo(w / 2 + (rnd(seed + 30 + k) - 0.5) * 14, -h / 2 + h * k / 6); for (let k = n; k >= 0; k--) ctx.lineTo(-w / 2 + w * k / n, h / 2 + (rnd(seed + 60 + k) - 0.5) * 16); for (let k = 6; k >= 0; k--) ctx.lineTo(-w / 2 + (rnd(seed + 90 + k) - 0.5) * 14, -h / 2 + h * k / 6); ctx.closePath(); }; }
function tape(x, y, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(244,211,94,0.85)'; ctx.fillRect(-60, -22, 120, 44); ctx.strokeStyle = 'rgba(17,17,17,0.4)'; ctx.lineWidth = 3; ctx.strokeRect(-60, -22, 120, 44); ctx.restore(); }
function label(text, x, y, rot, size, fill, fg, sc = 1) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.5; ctx.fillStyle = BK; ctx.fillRect(-w / 2 + 8, -h / 2 + 8, w, h); ctx.fillStyle = fill; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 6; ctx.strokeStyle = BK; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.04); ctx.restore(); }
/** front-view eye: sclera, iris, pupil radius pr, red glow g 0..1 */
function eyeF(x, y, s, pr, g = 0, t = 0, i = 0) { const j = jit(t, i); ctx.save(); ctx.translate(x + j.x, y + j.y); ctx.rotate(j.r); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-330, 0); ctx.quadraticCurveTo(0, -260, 330, 0); ctx.quadraticCurveTo(0, 260, -330, 0); ctx.closePath(); ctx.save(); ctx.translate(12, 14); ctx.globalAlpha = 0.35; ctx.fillStyle = BK; ctx.fill(); ctx.restore(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = BK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.save(); ctx.clip(); circle(0, 0, 150, '#7A5230'); ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = BK; ctx.stroke(); circle(0, 0, pr, g > 0.5 ? RED : BK); if (g > 0.5) { ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = BK; ctx.stroke(); }
  circle(-50, -55, 22, '#fff'); ctx.restore(); if (g > 0) { ctx.globalAlpha = g * 0.5; for (let k = 0; k < 14; k++) { const a = k * TAU / 14; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (pr + 20), Math.sin(a) * (pr + 20)); ctx.lineTo(Math.cos(a) * (pr + 110), Math.sin(a) * (pr + 110)); ctx.lineWidth = 12; ctx.strokeStyle = RED; ctx.stroke(); } ctx.globalAlpha = 1; } ctx.restore(); }
function camera(x, y, s, flash = 0, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.roundRect(-190, -110, 380, 220, 24); ctx.fillStyle = '#2B2B2B'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = BK; ctx.stroke(); ctx.fillStyle = '#9A9A9A'; ctx.fillRect(-190, -110, 380, 50); ctx.beginPath(); ctx.roundRect(-190, -110, 380, 220, 24); ctx.stroke(); circle(0, 20, 78, '#fff'); circle(0, 20, 58, '#1B2A41'); circle(-18, 2, 14, '#fff'); ctx.beginPath(); ctx.arc(0, 20, 78, 0, TAU); ctx.lineWidth = 10; ctx.stroke(); ctx.fillStyle = flash > 0 ? '#fff' : YEL; ctx.fillRect(100, -96, 60, 36); ctx.strokeRect(100, -96, 60, 36);
  if (flash > 0) { ctx.globalAlpha = flash; for (let k = 0; k < 10; k++) { const a = -0.9 + k * 0.22 - 1.6; ctx.beginPath(); ctx.moveTo(130 + Math.cos(a) * 50, -78 + Math.sin(a) * 50); ctx.lineTo(130 + Math.cos(a) * 130, -78 + Math.sin(a) * 130); ctx.lineWidth = 12; ctx.strokeStyle = YEL; ctx.stroke(); } ctx.globalAlpha = 1; } ctx.restore(); }
function vessels(x, y, w, t) { ctx.strokeStyle = '#8B0F1C'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(x - w / 2, y - 25 + k * 8); for (let m = 1; m <= 8; m++) ctx.lineTo(x - w / 2 + m * w / 8, y - 25 + k * 8 + Math.sin(m * 1.7 + k) * 9); ctx.stroke(); } }
const pop = (lt, a, d = 0.22) => (lt > a ? eob(seg(lt, a, a + d)) : 0);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const wd = (w, i, f = 0.5) => { try { const v = Wd(w, i); if (Number.isFinite(v)) return v; } catch (e) {} return L(i) + f * (Le(i) - L(i)); };

  // 1 HOOK
  { const st = 0, gl = wd('glow', 0, 0.4) - st, bl = wd('blood', 0, 0.6) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.05, note: 'huge paper eye, pupil goes red on glow, OWN BLOOD label',
      draw(lt, d, t) { news(t); eyeF(540, 700, 1.4, 70, lt > gl ? 1 : 0, t, 1); tape(220, 380, -0.5); tape(870, 380, 0.5); label('IT IS NOT THE EYE', 540, 250, -0.04, 54, YEL, BK, pop(lt, 0.3)); label('YOUR OWN BLOOD', 560, 1060, 0.03, 64, RED, '#fff', pop(lt, bl)); } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + gl, 'pop', { gain: 0.5 }); cue(st + bl, 'slam', { gain: 0.5 }); }

  // 2 CHOROID
  { const st = cut(1), re = wd('retina', 1, 0.3) - st, ch = wd('choroid', 1, 0.4) - st, bv = wd('vessels', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 740], zoom: 0.05, note: 'eye cross-section: retina strip, choroid red layer with vessels',
      draw(lt, d, t) { news(t); piece(540, 720, -0.02, t, 2, () => { ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); }, '#fff'); ctx.save(); ctx.beginPath(); ctx.arc(540, 720, 330, 0, TAU); ctx.clip();
        ctx.fillStyle = RED; ctx.fillRect(540 - 330, 720 - 330, 660, 660); circle(540, 720, 270, '#fff'); circle(540, 720, 236, '#cfe9f2'); ctx.restore(); ctx.beginPath(); ctx.arc(540, 720, 330, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = BK; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(540, 720, 300, 0, TAU); ctx.arc(540, 720, 262, 0, TAU, true); ctx.clip('evenodd'); ctx.fillStyle = '#8B0F1C'; ctx.fillRect(100, 300, 900, 900); ctx.restore();
        ctx.beginPath(); ctx.arc(540, 720, 250, -0.5, 0.5); ctx.lineWidth = 26; ctx.strokeStyle = YEL; ctx.stroke(); ctx.beginPath(); ctx.arc(540, 720, 250, -0.5, 0.5); ctx.lineWidth = 8; ctx.strokeStyle = BK; ctx.stroke();
        label('RETINA', 880, 560, 0.05, 48, YEL, BK, pop(lt, re)); label('CHOROID', 230, 1000, -0.05, 52, RED, '#fff', pop(lt, ch)); label('BLOOD VESSELS', 540, 1090, 0.02, 48, BK, '#fff', pop(lt, bv)); } });
    cue(st + re, 'pop', { gain: 0.4 }); cue(st + ch, 'pop', { gain: 0.5 }); cue(st + bv, 'ding', { gain: 0.4 }); }

  // 3 DARK, PUPILS OPEN
  { const st = cut(2), dk = wd('dark', 2, 0.3) - st, wi = wd('wide', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.05, note: 'dark panel, pupil opens wide',
      draw(lt, d, t) { news(t, '#1D2433'); const pr = lerp(60, 135, eo(seg(lt, dk, wi + 0.6))); eyeF(540, 700, 1.4, pr, 0, t, 3); ctx.fillStyle = 'rgba(244,211,94,0.9)'; for (let k = 0; k < 12; k++) { const x = 90 + rnd(k) * 900, y = 130 + rnd(k + 5) * 500; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
        label('IN THE DARK', 540, 260, -0.03, 56, YEL, BK, pop(lt, dk)); label('PUPILS WIDE OPEN', 540, 1070, 0.03, 58, '#fff', BK, pop(lt, wi)); } });
    cue(st + dk, 'whoosh', { gain: 0.35, dur: 0.5 }); cue(st + wi, 'pop', { gain: 0.4 }); }

  // 4 FLASH FASTER THAN PUPIL
  { const st = cut(3), fl = wd('flash', 3, 0.4) - st, fa = wd('faster', 3, 0.3) - st;
    add({ id: 'S04', at: st, cam: [540, 720], zoom: 0.04, note: 'camera flashes, flash bar full at once, pupil bar creeps',
      draw(lt, d, t) { news(t); camera(300, 380, 1.0, lt > fl && lt < fl + 0.35 ? 1 - seg(lt, fl, fl + 0.35) : 0, -0.08);
        const a = lt > fl ? 1 : 0, b = lt > fl ? eo(seg(lt, fl, fl + 1.6)) * 0.35 : 0;
        ctx.fillStyle = BK; ctx.fillRect(160, 780, 760, 100); ctx.fillRect(160, 960, 760, 100); ctx.fillStyle = YEL; ctx.fillRect(166, 786, 748 * a, 88); ctx.fillStyle = RED; ctx.fillRect(166, 966, 748 * b, 88); ctx.lineWidth = 8; ctx.strokeStyle = BK; ctx.strokeRect(160, 780, 760, 100); ctx.strokeRect(160, 960, 760, 100);
        label('FLASH', 270, 730, -0.03, 44, YEL, BK, pop(lt, fl)); label('PUPIL CLOSING', 360, 910, 0.02, 44, RED, '#fff', pop(lt, fa)); } });
    cue(st + fl, 'slam', { gain: 0.5 }); cue(st + fl, 'whoosh', { gain: 0.35 }); }

  // 5 LIGHT BOUNCES BACK
  { const st = cut(4), bo = wd('bounces', 4, 0.3) - st, bl = wd('blood-rich', 4, 0.3) - st, le = wd('lens', 4, 0.4) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.04, note: 'light ray goes in through the pupil, hits the red layer, bounces back to the camera',
      draw(lt, d, t) { news(t); const ex = 700, ey = 760; ctx.beginPath(); ctx.arc(ex, ey, 230, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = BK; ctx.stroke(); ctx.beginPath(); ctx.arc(ex, ey, 230, 2.2, 4.08); ctx.lineWidth = 32; ctx.strokeStyle = RED; ctx.stroke(); ctx.beginPath(); ctx.arc(ex, ey, 230, 2.2, 4.08); ctx.lineWidth = 8; ctx.strokeStyle = BK; ctx.stroke();
        camera(250, 760, 0.8, 0, 0); const p = eo(seg(lt, 0.1, bo + 0.2)), q = lt > bo ? eo(seg(lt, bo, le + 0.2)) : 0;
        ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = YEL; ctx.beginPath(); ctx.moveTo(360, 740); ctx.lineTo(lerp(360, 555, p), lerp(740, 700, p)); ctx.stroke(); if (q > 0) { ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(555, 700); ctx.lineTo(lerp(555, 360, q), lerp(700, 790, q)); ctx.stroke(); }
        label('LIGHT IN', 400, 560, -0.05, 44, YEL, BK, pop(lt, 0.2)); label('BOUNCES BACK', 700, 1070, 0.03, 50, RED, '#fff', pop(lt, bo)); label('BLOOD-RICH LAYER', 800, 420, 0.04, 40, BK, '#fff', pop(lt, bl)); } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 }); cue(st + bo, 'pop', { gain: 0.5 }); cue(st + le, 'ding', { gain: 0.4 }); }

  // 6 FLASH CLOSE TO LENS
  { const st = cut(5), cl = wd('close', 5, 0.3) - st, al = wd('all', 5, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 740], zoom: 0.05, note: 'camera very close up: flash and lens side by side, ruler arrow shows tiny gap',
      draw(lt, d, t) { news(t); camera(540, 680, 1.6, 0, 0); const g = pop(lt, cl); if (g > 0) { ctx.save(); ctx.translate(540, 1010); ctx.scale(g, g); ctx.strokeStyle = BK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(150, 0); ctx.moveTo(-150, -24); ctx.lineTo(-150, 24); ctx.moveTo(150, -24); ctx.lineTo(150, 24); ctx.stroke(); ctx.restore(); }
        label('FLASH', 760, 290, 0.06, 46, YEL, BK, pop(lt, 0.2)); label('SO CLOSE', 540, 1060, -0.03, 60, RED, '#fff', g); label('CAMERA SEES IT ALL', 540, 250, -0.03, 46, BK, '#fff', pop(lt, al)); } });
    cue(st + cl, 'pop', { gain: 0.5 }); cue(st + al, 'ding', { gain: 0.4 }); }

  // 7 PRE-FLASH
  { const st = cut(6), pr = wd('pre-flash', 6, 0.3) - st, sh = wd('shrink', 6, 0.3) - st;
    add({ id: 'S07', at: st, cam: [540, 720], zoom: 0.05, note: 'camera blinks a small pre-flash, pupil shrinks',
      draw(lt, d, t) { news(t); camera(300, 330, 0.8, lt > pr && lt < pr + 0.3 ? 1 - seg(lt, pr, pr + 0.3) : 0, -0.06); const r = lerp(130, 48, eo(seg(lt, pr + 0.3, sh + 0.9))); eyeF(560, 860, 1.15, r, 0, t, 7);
        label('PRE-FLASH', 330, 570, -0.04, 48, YEL, BK, pop(lt, pr)); label('PUPILS SHRINK', 540, 1100, 0.03, 54, BK, '#fff', pop(lt, sh)); } });
    cue(st + pr, 'pop', { gain: 0.45 }); cue(st + sh, 'ding', { gain: 0.4 }); }

  // 8 LOOP
  { const st = cut(7), ph = wd('photo', 7, 0.4) - st, bd = wd('blood', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.05, note: 'photo frame with a red eye, blood drops',
      draw(lt, d, t) { news(t); piece(540, 700, -0.04, t, 8, () => { ctx.beginPath(); ctx.rect(-390, -420, 780, 840); }, '#fff'); ctx.fillStyle = '#C9B99A'; ctx.fillRect(160, 330, 760, 680); eyeF(540, 700, 1.0, 62, 1, t, 9); tape(190, 300, -0.6); tape(890, 300, 0.6);
        label('PHOTO', 540, 220, -0.03, 52, YEL, BK, pop(lt, ph)); for (let k = 0; k < 3 && lt > bd; k++) { const p = ((lt - bd) * 0.8 + k / 3) % 1; ctx.beginPath(); ctx.moveTo(540 + (k - 1) * 150, 1060 + p * 100 - 36); ctx.quadraticCurveTo(540 + (k - 1) * 150 + 26, 1060 + p * 100, 540 + (k - 1) * 150, 1060 + p * 100 + 22); ctx.quadraticCurveTo(540 + (k - 1) * 150 - 26, 1060 + p * 100, 540 + (k - 1) * 150, 1060 + p * 100 - 36); ctx.fillStyle = RED; ctx.globalAlpha = 1 - p * 0.7; ctx.fill(); ctx.globalAlpha = 1; }
        label('YOUR OWN BLOOD', 540, 1120, 0.03, 52, RED, '#fff', pop(lt, bd)); } });
    cue(st + ph, 'pop', { gain: 0.4 }); cue(st + bd, 'slam', { gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
