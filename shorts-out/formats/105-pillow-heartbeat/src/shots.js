// WHY YOU HEAR YOUR HEARTBEAT ON THE PILLOW (105): PAPER-CRAFT look, built 25 Dec 2026.
// Everything is cut paper: kraft-paper table, layers with soft drop shadows, stitched edges, stop-motion wobble (8 fps jitter).
// Own layout: a cross-section head on a paper pillow; no comic-pop kit, no x-ray.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

const KRAFT = '#E3CFA8', CREAM = '#FFF4DC', TERRA = '#D9663B', TEAL = '#2F8088', NAVY = '#26344E', MUSTARD = '#F2B440',
  BLUSH = '#F3B7A0', BLUSH2 = '#E49C84', RED = '#D8353F', RED2 = '#A9222E', HAIR = '#3A2A24', INK = 'rgba(38,24,10,0.9)';
const BPM_PERIOD = 0.86;

// ── paper primitives ────────────────────────────────────────────────────────
function jit(t, k = 1) { const f = Math.floor(t * 8); return [(rnd(f * 3 + k) - 0.5) * 3.2, (rnd(f * 5 + k + 7) - 0.5) * 3.2]; }
function paper(fill, path, lift = 8, edge = true) {
  ctx.save(); ctx.shadowColor = 'rgba(50,30,10,0.38)'; ctx.shadowBlur = lift * 1.8; ctx.shadowOffsetY = lift; ctx.shadowOffsetX = lift * 0.25;
  ctx.beginPath(); path(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  if (edge) { ctx.save(); ctx.beginPath(); path(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.stroke(); ctx.restore(); }
}
function stitches(path, col = 'rgba(120,90,50,0.55)') { ctx.save(); ctx.beginPath(); path(); ctx.setLineDash([16, 12]); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
function table(t, tint = 0) {
  ctx.fillStyle = tint ? NAVY : KRAFT; ctx.fillRect(-300, -300, W + 600, H + 600);
  const fib = tint ? 'rgba(255,255,255,0.07)' : 'rgba(120,85,40,0.10)';
  for (let i = 0; i < 260; i++) { const x = rnd(i + 1) * W, y = rnd(i + 400) * H, a = rnd(i + 9) * 6.28, l = 14 + rnd(i + 20) * 34; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.35); ctx.strokeStyle = fib; ctx.lineWidth = 2; ctx.stroke(); }
  const g = ctx.createRadialGradient(540, 800, 300, 540, 900, 1250); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(1, tint ? 'rgba(0,0,0,0.45)' : 'rgba(90,55,20,0.28)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
const beat = (t) => { const c = t % BPM_PERIOD; return Math.exp(-c * 9); };
function tag(text, x, y, p, col = CREAM, ink = NAVY, size = 52) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const s = 0.8 + 0.2 * eob(p); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 2); ctx.rotate(-0.025);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = size * 0.06 + 'px'; const w = ctx.measureText(text).width + 60, h = size + 36;
  paper(col, () => ctx.roundRect(-w / 2, -h / 2, w, h, 12), 7); ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.restore();
}
function pillow(cx, cy, w, h, rot = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  const p = () => { ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.42); };
  paper(CREAM, p, 12); ctx.save(); ctx.scale(0.93, 0.8); stitches(p); ctx.restore(); ctx.restore();
}
// head in profile facing right (skull circle + nose + hair layer + eye + ear)
function head(cx, cy, s, { eye = 'closed', rot = 0, ear = true, earGlow = 0 } = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  paper(BLUSH, () => { ctx.arc(0, 0, 230, 0, 6.2832); }, 12);
  paper(BLUSH, () => { ctx.moveTo(196, -30); ctx.quadraticCurveTo(300, 10, 214, 56); ctx.closePath(); }, 6, false);
  paper(BLUSH2, () => { ctx.moveTo(110, 118); ctx.quadraticCurveTo(190, 170, 250, 128); ctx.quadraticCurveTo(200, 210, 100, 190); ctx.closePath(); }, 5, false);
  paper(HAIR, () => { ctx.moveTo(-232, 10); ctx.quadraticCurveTo(-250, -230, 20, -246); ctx.quadraticCurveTo(210, -240, 224, -90); ctx.quadraticCurveTo(110, -150, -30, -122); ctx.quadraticCurveTo(-130, -70, -146, 46); ctx.closePath(); }, 9);
  if (eye === 'closed') { ctx.beginPath(); ctx.arc(120, -28, 30, 0.15, Math.PI - 0.15); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
  else { ctx.beginPath(); ctx.ellipse(120, -30, 24, 28, 0, 0, 6.28); ctx.fillStyle = CREAM; ctx.fill(); ctx.beginPath(); ctx.arc(128, -28, 11, 0, 6.28); ctx.fillStyle = NAVY; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(100, -70); ctx.quadraticCurveTo(130, -86, 160, -70); ctx.lineWidth = 8; ctx.strokeStyle = HAIR; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 118); ctx.quadraticCurveTo(190, 126, 222, 110); ctx.lineWidth = 7; ctx.strokeStyle = RED2; ctx.stroke();
  if (ear) {
    if (earGlow) { ctx.save(); ctx.globalAlpha = earGlow; ctx.beginPath(); ctx.arc(-6, 16, 118, 0, 6.28); ctx.fillStyle = MUSTARD; ctx.fill(); ctx.restore(); }
    paper(BLUSH2, () => { ctx.ellipse(-6, 16, 52, 78, 0.12, 0, 6.28); }, 8);
    ctx.beginPath(); ctx.ellipse(-4, 20, 28, 48, 0.12, 0, 6.28); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(150,70,50,0.75)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 22, 12, 0, 6.28); ctx.fillStyle = 'rgba(150,70,50,0.75)'; ctx.fill();
  }
  ctx.restore();
}
// artery: red paper tube along a path; swells on each beat, pale pulses travel along it
function artery(pts, t, w = 46, pulseK = 1) {
  const b = beat(t) * pulseK; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const trace = () => { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  ctx.shadowColor = 'rgba(50,30,10,0.4)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 9; ctx.beginPath(); trace(); ctx.lineWidth = w + 14 + 12 * b; ctx.strokeStyle = RED2; ctx.stroke(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); trace(); ctx.lineWidth = w + 12 * b; ctx.strokeStyle = RED; ctx.stroke();
  ctx.beginPath(); trace(); ctx.lineWidth = w * 0.3; ctx.strokeStyle = 'rgba(255,200,190,0.6)'; ctx.stroke();
  let tot = 0; const segs = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); tot += d; }
  for (let k = 0; k < 4; k++) { let u = ((t / BPM_PERIOD + k / 4) % 1) * tot, i = 0; while (i < segs.length - 1 && u > segs[i]) { u -= segs[i]; i++; } const f = u / segs[i], x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
    ctx.beginPath(); ctx.arc(x, y, w * 0.2, 0, 6.28); ctx.fillStyle = 'rgba(255,225,215,0.85)'; ctx.fill(); }
  ctx.restore();
}
function arcs(x, y, ang, t, n = 4, col = TEAL, gap = 70, reach = 1) {
  const f = (t * 1.1) % 1; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = (i + f) / n, r = 60 + u * gap * n * reach; ctx.globalAlpha = Math.min(1, (1 - u) * 2) * Math.min(1, u * 6); ctx.beginPath(); ctx.arc(0, 0, r, -0.6, 0.6); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke(); }
  ctx.restore();
}
function moon(x, y, r) { paper(CREAM, () => ctx.arc(x, y, r, 0, 6.28), 12); paper(NAVY, () => ctx.arc(x + r * 0.42, y - r * 0.1, r * 0.86, 0, 6.28), 4, false); }
function star(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(i * 0.628 - 1.57) * rr, Math.sin(i * 0.628 - 1.57) * rr); } ctx.closePath(); ctx.fillStyle = MUSTARD; ctx.fill(); ctx.restore(); }
function sun(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4); for (let i = 0; i < 12; i++) { ctx.rotate(0.5236); paper(MUSTARD, () => { ctx.moveTo(r * 1.1, -16); ctx.lineTo(r * 1.65, 0); ctx.lineTo(r * 1.1, 16); ctx.closePath(); }, 5, false); } ctx.restore(); paper(MUSTARD, () => ctx.arc(x, y, r, 0, 6.28), 10); }
function wave(x0, x1, y, amp, t, col, w = 14, kind = 'noise', clip = 1) {
  ctx.save(); ctx.beginPath(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const end = lerp(x0, x1, clip);
  for (let x = x0; x <= end; x += 10) {
    let v;
    if (kind === 'noise') v = (Math.sin(x * 0.11 + t * 9) * 0.6 + Math.sin(x * 0.31 - t * 13) * 0.45 + (rnd(Math.floor(x / 10) + Math.floor(t * 12)) - 0.5)) * amp;
    else { const ph = ((x - x0) / 260 - t / BPM_PERIOD) % 1, p = ((ph + 1) % 1); v = (p < 0.06 ? -1 : p < 0.12 ? 1.6 : p < 0.18 ? -0.5 : 0) * amp; }
    x === x0 ? ctx.moveTo(x, y + v) : ctx.lineTo(x, y + v);
  }
  ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
}
function car(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); paper(TERRA, () => { ctx.roundRect(-150, -55, 300, 80, 24); }, 8); paper(TERRA, () => { ctx.moveTo(-80, -55); ctx.lineTo(-45, -115); ctx.lineTo(60, -115); ctx.lineTo(105, -55); ctx.closePath(); }, 6, false);
  paper(CREAM, () => { ctx.moveTo(-62, -60); ctx.lineTo(-38, -102); ctx.lineTo(0, -102); ctx.lineTo(0, -60); ctx.closePath(); }, 2, false); paper(CREAM, () => { ctx.moveTo(14, -60); ctx.lineTo(14, -102); ctx.lineTo(54, -102); ctx.lineTo(88, -60); ctx.closePath(); }, 2, false);
  for (const wx of [-86, 86]) { paper(NAVY, () => ctx.arc(wx, 28, 34, 0, 6.28), 6); ctx.save(); ctx.translate(wx, 28); ctx.rotate(t * 8); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.lineWidth = 6; ctx.strokeStyle = CREAM; ctx.stroke(); ctx.restore(); } ctx.restore(); }
function dial(x, y, r, k) {
  paper(NAVY, () => ctx.arc(x, y, r, 0, 6.28), 12); paper(CREAM, () => ctx.arc(x, y, r * 0.78, 0, 6.28), 4, false);
  ctx.save(); ctx.translate(x, y); for (let i = 0; i <= 8; i++) { const a = -2.4 + i * 0.6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); ctx.lineTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); ctx.lineWidth = 7; ctx.strokeStyle = CREAM; ctx.stroke(); }
  ctx.rotate(-2.4 + k * 4.8 + Math.PI / 2); paper(TERRA, () => { ctx.moveTo(-14, 0); ctx.lineTo(0, -r * 0.7); ctx.lineTo(14, 0); ctx.closePath(); }, 4, false); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const beats = (st, en, g = 0.35) => { for (let t = st + 0.2; t < en - 0.1; t += BPM_PERIOD) cue(t, 'heartbeat', { gain: g }); };
  const slide = (lt, a = 0.0, b = 0.35, from = 90) => (1 - eo(seg(lt, a, b))) * from;
  const wt = (w, i, st, off = 0) => Wd(w, i) - st + off;

  // 0 · hook: head asleep on a paper pillow, pulse arcs coming out of the pillow as sound
  { const st = cut(0), en = cut(1);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'head on pillow, sound arcs, tag', draw(lt, d, t) {
      table(t); const [jx, jy] = jit(t); ctx.save(); ctx.translate(jx, jy);
      pillow(540, 1000, 780, 250, -0.03); head(520, 700 + slide(lt, 0, 0.45, 160), 1.0, { eye: 'closed' });
      artery([[430, 1040], [420, 930], [470, 850]], t, 34, 1);
      arcs(600, 930, 0.25, t, 4, TEAL, 62, 1); ctx.restore();
      tag('BLOOD → SOUND', 540, 150, eob(seg(lt, 0.7, 1.0)), CREAM, TERRA, 54);
    } }); cue(st, 'whoosh'); cue(st + 0.7, 'pop', { gain: 0.6 }); beats(st, en); }

  // 1 · big arteries beside the ear: ear close-up, artery pulsing, labels on the words
  { const st = cut(1), en = cut(2);
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.07, note: 'ear close-up, artery beside it pulsing', draw(lt, d, t) {
      table(t); const [jx, jy] = jit(t, 2); ctx.save(); ctx.translate(jx, jy);
      const k = lerp(1.35, 1.7, eio(lt / d)), hx = 780 - 240 * k; head(hx, 760, k, { eye: 'closed' });
      const ex = hx - 6 * k;
      artery([[ex - 40 * k, 1500], [ex - 150 * k, 1050], [ex - 110 * k, 820], [ex - 90 * k, 520]], t, 54, 1);
      ctx.restore();
      tag('ARTERY', 250, 1180, eob(seg(lt, wt('arteries', 1, st, -0.1), wt('arteries', 1, st, 0.2))), CREAM, RED2, 50);
      tag('EAR', 820, 520, eob(seg(lt, wt('ear', 1, st, -0.1), wt('ear', 1, st, 0.2))), CREAM, NAVY, 50);
      tag('PULSE', 270, 640, eob(seg(lt, wt('pulse', 1, st, -0.1), wt('pulse', 1, st, 0.2))), MUSTARD, NAVY, 50);
    } }); cue(st, 'whoosh'); beats(st, en, 0.45); cue(st + 1.8, 'pop', { gain: 0.5 }); }

  // 2 · ear presses into the pillow, the throb crosses the pillow into the ear
  { const st = cut(2), en = cut(3);
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.06, note: 'ear pressed on pillow, throb lines', draw(lt, d, t) {
      table(t); const [jx, jy] = jit(t, 3); ctx.save(); ctx.translate(jx, jy);
      const press = eio(seg(lt, 0.2, 1.0));
      pillow(430, 1060, 860, 340, 0);
      head(560, lerp(620, 810, press), 1.0, { eye: 'closed', rot: lerp(0.0, 1.15, press) });
      artery([[660, 1330], [610, 1210], [560, 1150]], t, 40, 1);
      ctx.save(); for (let i = 0; i < 3; i++) { const u = ((t * 1.3 + i / 3) % 1); ctx.beginPath(); ctx.arc(560, 1140, 40 + u * 150, -3.3, -0.1); ctx.lineWidth = 14; ctx.strokeStyle = TEAL; ctx.globalAlpha = press * (1 - u); ctx.stroke(); } ctx.restore();
      ctx.restore();
      tag('PILLOW CARRIES IT', 540, 150, eob(seg(lt, wt('carries', 2, st, -0.15), wt('carries', 2, st, 0.2))), CREAM, TEAL, 50);
    } }); cue(st, 'whoosh'); cue(st + 0.5, 'plop', { gain: 0.5 }); beats(st, en, 0.45); }

  // 3 · the pulse is there all day, noise drowns it
  { const st = cut(3), en = cut(4);
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.05, note: 'daytime: sun, car, noise wave swallows pulse', draw(lt, d, t) {
      table(t); const [jx, jy] = jit(t, 4); ctx.save(); ctx.translate(jx, jy);
      sun(860, 330 + slide(lt, 0, 0.4, 120), 90, t); car(lerp(-250, 1330, (lt * 0.33) % 1), 640, 1.2, t);
      paper(CREAM, () => ctx.roundRect(70, 700, 940, 440, 30), 14);
      wave(120, 960, 920, 80, t, TEAL, 14, 'pulse'); const n = eo(seg(lt, wt('drown', 3, st, -0.35), wt('drown', 3, st, 0.2))); ctx.save(); ctx.globalAlpha = n; wave(120, 960, 920, 130, t, TERRA, 16, 'noise'); ctx.restore();
      ctx.restore();
      tag('DAYTIME NOISE', 540, 150, eob(seg(lt, 0.8, 1.1)), CREAM, TERRA, 50);
    } }); cue(st, 'whoosh'); cue(st + 0.5, 'tock', { gain: 0.4 }); }

  // 4 · at night the room goes quiet, the pulse line becomes big and clear
  { const st = cut(4), en = cut(5);
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.05, note: 'night: moon, stars, quiet, clear pulse', draw(lt, d, t) {
      table(t, 1); const [jx, jy] = jit(t, 5); ctx.save(); ctx.translate(jx, jy);
      moon(300, 360 + slide(lt, 0, 0.5, 130), 130); for (let i = 0; i < 9; i++) star(rnd(i + 3) * 900 + 90, 160 + rnd(i + 30) * 430, 16 + rnd(i + 50) * 16, 0.5 + 0.5 * Math.sin(t * 3 + i));
      paper(CREAM, () => ctx.roundRect(70, 700, 940, 440, 30), 14);
      const q = eo(seg(lt, 0.3, 1.1)); wave(120, 960, 920, lerp(130, 12, q), t, TERRA, 12, 'noise'); wave(120, 960, 920, 90, t, TEAL, 18, 'pulse', clamp(q * 1.3));
      ctx.restore();
      tag('NIGHT: QUIET', 540, 150, eob(seg(lt, 0.5, 0.8)), MUSTARD, NAVY, 52);
    } }); cue(st, 'whoosh'); cue(st + 0.8, 'ding', { gain: 0.35 }); beats(st + 0.8, en, 0.4); }

  // 5 · earwax / a blocked ear turns it up: wax plug in the ear, dial to loud
  { const st = cut(5), en = cut(6);
    add({ id: 'S06', at: st, cam: [540, 820], zoom: 0.06, note: 'blocked ear, wax plug, dial up', draw(lt, d, t) {
      table(t); const [jx, jy] = jit(t, 6); ctx.save(); ctx.translate(jx, jy);
      head(300, 760 + slide(lt, 0, 0.4, 110), 1.1, { eye: 'closed' });
      const k = eo(seg(lt, 0.5, 1.5)); if (k > 0) paper(MUSTARD, () => { ctx.ellipse(300 + 8, 780, 46 * k, 62 * k, 0.1, 0, 6.28); }, 8);
      dial(800, 1000, 170, lerp(0.25, 0.95, eio(seg(lt, 0.9, d - 0.2)))); arcs(430, 790, 0.1, t, 3, TEAL, 52, lerp(0.7, 1.35, k));
      ctx.restore();
      tag('BLOCKED = LOUDER', 540, 150, eob(seg(lt, wt('turn', 5, st, -0.1), wt('turn', 5, st, 0.2))), CREAM, TERRA, 50);
    } }); cue(st, 'whoosh'); cue(st + 0.9, 'pop', { gain: 0.5 }); cue(st + 1.5, 'tock', { gain: 0.35 }); }

  // 6 · all day, even standing: standing paper figure, steady pulse line, red-cross card
  { const st = cut(6), en = cut(7);
    add({ id: 'S07', at: st, cam: [540, 820], zoom: 0.05, note: 'standing figure, constant pulse, doctor cross', draw(lt, d, t) {
      table(t); const [jx, jy] = jit(t, 7); ctx.save(); ctx.translate(jx, jy);
      const rise = eo(seg(lt, 0, 0.5));
      ctx.save(); ctx.translate(380, lerp(1500, 1090, rise));
      paper(TEAL, () => { ctx.roundRect(-120, -380, 240, 420, 70); }, 12);
      paper(NAVY, () => { ctx.rect(-84, 30, 74, 300); ctx.rect(8, 30, 74, 300); }, 8, false);
      ctx.restore(); head(380, lerp(1180, 600, rise), 0.55, { eye: 'open' });
      paper(CREAM, () => ctx.roundRect(640, 560, 330, 420, 30), 14); paper(RED, () => { ctx.rect(760, 620, 90, 300); ctx.rect(655, 725, 300, 90); }, 6, false);
      wave(80, 1000, 1250, 60, t, TEAL, 12, 'pulse', eo(seg(lt, 0.3, 1.0)));
      ctx.restore();
      tag('ALL DAY? ASK A DOCTOR', 540, 150, eob(seg(lt, wt('doctor', 6, st, -0.3), wt('doctor', 6, st, 0.0))), CREAM, RED2, 48);
    } }); cue(st, 'whoosh'); cue(st + 1.8, 'pop', { gain: 0.5 }); beats(st, en, 0.3); }

  // 7 · last line: the pillow just turns the volume up (loops to the hook)
  { const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.06, note: 'pillow + volume dial turning up, loop to hook', draw(lt, d, t) {
      table(t); const [jx, jy] = jit(t, 8); ctx.save(); ctx.translate(jx, jy);
      pillow(540, 1010, 780, 250, 0.03); head(520, 720 + slide(lt, 0, 0.4, 100), 1.0, { eye: 'closed' });
      dial(870, 360, 140, lerp(0.15, 0.95, eio(seg(lt, 0.7, d - 0.3)))); arcs(600, 940, 0.25, t, 4, TEAL, 62, 1);
      ctx.restore();
      tag('VOLUME: UP', 540, 150, eob(seg(lt, wt('volume', 7, st, -0.2), wt('volume', 7, st, 0.1))), MUSTARD, NAVY, 54);
    } }); cue(st, 'whoosh'); cue(st + 0.9, 'ding', { gain: 0.35 }); beats(st, T.dur, 0.35); }

  return { shots: S, cues: CUES };
}
