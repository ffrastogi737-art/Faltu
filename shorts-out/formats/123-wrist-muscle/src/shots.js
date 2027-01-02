// 123 · WRIST MUSCLE: wrist-scan look (deep teal scan-grid, horizontal forearm + open palm seen from the palm side, glowing tendon cord, caption band in the middle).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { bg: '#0F2D3A', grid: '#1A4457', skin: '#F4B58C', skinD: '#DE8F66', ink: '#0B1C26', cord: '#FFF3B0', teal: '#3FD6C4', red: '#FF5A6E', yellow: '#FFD43B', white: '#FFFFFF', muscle: '#E8475F' };

function bg(t) {
  ctx.fillStyle = P.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.strokeStyle = P.grid; ctx.lineWidth = 3; const o = (t * 14) % 90;
  for (let x = -90 + o; x < W + 90; x += 90) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
  for (let y = -90 + o; y < H + 90; y += 90) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  const sy = ((t * 260) % 2200) - 150; ctx.fillStyle = 'rgba(63,214,196,0.10)'; ctx.fillRect(-300, sy, W + 600, 70);
  ctx.translate(540, 200); ctx.scale(0.8, 0.8); ctx.translate(-540, -20);
}
function outline(w = 10) { ctx.lineWidth = w; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function finger(x, y, len, wd, ang, fill = P.skin) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rr(0, -wd / 2, len, wd, wd / 2); ctx.fillStyle = fill; ctx.fill(); outline(9); ctx.restore(); }
/** Forearm (left) + palm (right), wrist at local x=0. cord 0..1 = how visible the tendon cord is, glow pulses it, bend rotates the hand about the wrist, touch pulls thumb and little finger together. */
function arm(cx, cy, s, o = {}) {
  const cord = o.cord ?? 1, glow = o.glow ?? 0, bend = o.bend ?? 0, touch = o.touch ?? 0, ring = o.ring ?? 0;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s * 0.78, s * 0.78); ctx.translate(-50, 0);
  // forearm
  rr(-640, -130, 660, 260, 60); ctx.fillStyle = P.skin; ctx.fill(); outline(12);
  // hand, rotated about the wrist (bend up toward the viewer = hand drops down on screen)
  ctx.save(); ctx.rotate(bend);
  rr(-20, -170, 360, 340, 70); ctx.fillStyle = P.skin; ctx.fill(); outline(12);
  const fy = [-110, -40, 30, 100]; // four fingers, thumb handled apart
  const tipY = lerp(-120, -20, touch);
  finger(320, 135, 300, 70, lerp(0.10, -0.35, touch)); // little finger (bottom side)
  finger(320, -105, 390, 72, 0.0); finger(320, -35, 420, 72, 0.0); finger(320, 35, 390, 72, 0.0);
  finger(120, -160, 300, 78, lerp(-0.85, -0.05, touch)); // thumb (top side)
  if (touch > 0.85) { ctx.fillStyle = P.yellow; ctx.beginPath(); ctx.arc(455, 120 - 0 * tipY, 26 + 6 * Math.sin(performance.now ? 0 : 0), 0, 7); ctx.globalAlpha = 0.0; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  // wrist creases
  ctx.strokeStyle = P.skinD; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const dy of [-70, 0, 70]) { ctx.beginPath(); ctx.moveTo(-8, dy - 18); ctx.quadraticCurveTo(10, dy, -8, dy + 18); ctx.stroke(); }
  // side tendons (always there) and the palmaris cord in the middle
  ctx.lineCap = 'round';
  for (const dy of [-46, 46]) { ctx.strokeStyle = P.skinD; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-560, dy); ctx.lineTo(-10, dy); ctx.stroke(); }
  if (cord > 0) {
    ctx.save(); ctx.globalAlpha = cord; ctx.shadowColor = P.cord; ctx.shadowBlur = 60 * glow;
    ctx.strokeStyle = P.cord; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-560 + (1 - cord) * 300, 0); ctx.lineTo(-6, 0); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-560 + (1 - cord) * 300, 12); ctx.lineTo(-6, 12); ctx.stroke(); ctx.restore();
  }
  if (ring > 0) { ctx.strokeStyle = P.red; ctx.lineWidth = 12; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -ring * 60; ctx.beginPath(); ctx.ellipse(-20, 0, 120 * Math.min(1, ring * 2), 200 * Math.min(1, ring * 2), 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
function tag(text, x, y, size, sc = 1, bgc = P.ink, fg = '#fff') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function arrow(x0, y0, x1, y1, u, col = P.teal) { if (u <= 0) return; const x = lerp(x0, x1, u), y = lerp(y0, y1, u); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-18, -34); ctx.lineTo(-18, 34); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
function person(x, y, r, fill, alpha = 1, dashed = false) { ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(x, y - r * 0.7, r * 0.45, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + r * 0.5, r * 0.8, r * 0.7, 0, Math.PI, 0); ctx.fill();
  if (dashed) { ctx.setLineDash([14, 12]); ctx.strokeStyle = P.white; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y - r * 0.7, r * 0.45, 0, 7); ctx.stroke(); ctx.setLineDash([]); } ctx.restore(); }
/** muscle belly + long thin tendon, forearm outline, side view */
function muscle(cx, cy, s, k = 1, pulse = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rr(-470, -110, 940, 220, 100); ctx.fillStyle = P.skin; ctx.fill(); outline(10);
  ctx.beginPath(); ctx.moveTo(-400, 0); ctx.quadraticCurveTo(-250, -90 - 15 * pulse, -60, -8); ctx.quadraticCurveTo(-250, 90 + 15 * pulse, -400, 0); ctx.fillStyle = P.muscle; ctx.fill(); outline(8);
  ctx.strokeStyle = P.cord; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-70 + 520 * k, 0); ctx.stroke();
  ctx.restore();
}

export function buildShots() {
  CAP.y = 1650; CAP.size = 120;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const W1 = (w, i) => Wd(w, i) - cut(i);

  { const st = cut(0), m = W1('muscle', 0);
    add({ id: 'W01', at: st, cam: [540, 520], zoom: 0.07, note: 'big forearm + hand, ring on the wrist; one-in-four people icons below',
      draw(lt, d, t) { bg(t); arm(560, 500, 0.95, { cord: 0.0, ring: eo(seg(lt, 0.1, 0.6)) }); tag('THIS MUSCLE', 330, 260, 64, eob(seg(lt, m - 0.2, m + 0.2)), P.red);
        for (let i = 0; i < 4; i++) person(210 + i * 220, 1500, 90, i === 3 ? P.red : P.teal, i === 3 ? 0.5 + 0.5 * Math.sin(lt * 6) : 1, i === 3);
        tag('1 IN 4', 540, 1730, 100, eob(seg(lt, 0.25, 0.6)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  { const st = cut(1), tf = W1('little', 1);
    add({ id: 'W02', at: st, cam: [540, 520], zoom: 0.06, note: 'thumb and little finger move together',
      draw(lt, d, t) { bg(t); arm(560, 500, 0.95, { cord: 0.0, touch: eio(seg(lt, 0.3, tf + 0.2)) }); tag('CHECK YOURS', 540, 230, 70, eob(seg(lt, 0.1, 0.4)), P.ink, P.yellow);
        tag('THUMB', 240, 1500, 80, eob(seg(lt, 0.4, 0.7)), P.teal, P.ink); tag('LITTLE FINGER', 700, 1700, 80, eob(seg(lt, tf - 0.1, tf + 0.2)), P.red, P.white);
        arrow(300, 1580, 600, 1640, eo(seg(lt, tf - 0.2, tf + 0.5))); } });
    cue(st, 'whoosh'); cue(st + tf, 'pop', { gain: 0.5 }); }

  { const st = cut(2), b = W1('bend', 2);
    add({ id: 'W03', at: st, cam: [540, 520], zoom: 0.06, note: 'wrist bends, hand rotates',
      draw(lt, d, t) { bg(t); arm(560, 460, 0.95, { cord: 0.0, touch: 1, bend: 0.5 * eio(seg(lt, 0.2, b + 0.5)) }); arrow(420, 1400, 860, 1500, eo(seg(lt, b, b + 0.6)), P.yellow); tag('BEND IT', 540, 1680, 100, eob(seg(lt, b - 0.1, b + 0.3)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + b, 'slide', { dur: 0.6, gain: 0.4 }); }

  { const st = cut(3), c = W1('cord', 3);
    add({ id: 'W04', at: st, cam: [420, 520], zoom: 0.05, note: 'the cord lights up in the wrist centre',
      draw(lt, d, t) { bg(t); arm(460, 500, 1.15, { cord: eo(seg(lt, 0.3, c + 0.4)), glow: 0.5 + 0.5 * Math.sin(lt * 7), touch: 1, bend: 0.12 }); arrow(860, 250, 620, 440, eo(seg(lt, c, c + 0.4)), P.yellow);
        tag('A THIN CORD', 540, 1500, 100, eob(seg(lt, c, c + 0.3)), P.ink, P.cord); } });
    cue(st, 'whoosh'); cue(st + c, 'ding', { gain: 0.5 }); }

  { const st = cut(4), p = W1('palmaris', 4);
    add({ id: 'W05', at: st, cam: [540, 520], zoom: 0.05, note: 'side cutaway: muscle belly with the long tendon to the wrist',
      draw(lt, d, t) { bg(t); arm(560, 460, 0.9, { cord: 1, glow: 0.7 }); muscle(540, 1480, 1.0, eo(seg(lt, 0.3, p + 0.6)), Math.sin(lt * 5));
        tag('MUSCLE', 290, 1320, 60, eob(seg(lt, 0.3, 0.6)), P.muscle, P.white); tag('TENDON', 800, 1320, 60, eob(seg(lt, p, p + 0.3)), P.ink, P.cord); tag('PALMARIS LONGUS', 540, 1730, 80, eob(seg(lt, p, p + 0.3)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + p, 'pop'); }

  { const st = cut(5), n = W1('normal', 5);
    add({ id: 'W06', at: st, cam: [540, 520], zoom: 0.05, note: 'wrist with cord above, empty wrist below, NORMAL tag',
      draw(lt, d, t) { bg(t); arm(560, 330, 0.62, { cord: 1, glow: 0.6 }); arm(560, 1500, 0.62, { cord: 0, touch: 1 }); tag('CORD', 200, 200, 60, eob(seg(lt, 0.2, 0.5)), P.ink, P.cord);
        tag('NO CORD', 200, 1330, 60, eob(seg(lt, 0.5, 0.8)), P.ink, P.red); tag('NORMAL', 540, 1770, 100, eob(seg(lt, n, n + 0.3)), P.teal, P.ink); } });
    cue(st, 'whoosh'); cue(st + n, 'ding', { gain: 0.5 }); }

  { const st = cut(6), q = W1('quarter', 6);
    add({ id: 'W07', at: st, cam: [540, 520], zoom: 0.05, note: '300 dots, 75 lit red',
      draw(lt, d, t) { bg(t); const n = 300, k = seg(lt, 0.2, q + 0.3);
        for (let i = 0; i < n; i++) { const c = i % 20, r = Math.floor(i / 20), x = 130 + c * 44, y = 180 + r * 44, lit = i < 75 && k * n > i * 0.0 + (i / 75) * 75 * 1; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fillStyle = i < 75 ? (eo(k) * 75 > i ? P.red : P.teal) : P.teal; ctx.globalAlpha = i < 75 ? 1 : 0.55; ctx.fill(); ctx.globalAlpha = 1; }
        tag('75 OF 300', 540, 1500, 120, eob(seg(lt, q - 0.1, q + 0.3)), P.ink, P.red); tag('= 25%', 540, 1700, 100, eob(seg(lt, q + 0.3, q + 0.6)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + q, 'pop'); }

  { const st = cut(7), g = W1('grip', 7);
    add({ id: 'W08', at: st, cam: [540, 520], zoom: 0.05, note: 'two equal grip bars, with and without cord',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0.2, 0.9));
        for (let j = 0; j < 2; j++) { const y = 330 + j * 240; ctx.fillStyle = P.ink; rr(140, y - 55, 800, 110, 55); ctx.fill(); ctx.fillStyle = j ? P.red : P.cord; rr(150, y - 45, 780 * k, 90, 45); ctx.fill(); ctx.fillStyle = j ? '#fff' : P.ink; ctx.font = '900 48px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(j ? 'NO CORD' : 'WITH CORD', 190, y + 4); }
        ctx.save(); ctx.translate(540, 1500); const sq = 1 - 0.08 * Math.sin(lt * 6); ctx.scale(sq, 1); rr(-170, -150, 340, 300, 110); ctx.fillStyle = P.skin; ctx.fill(); outline(12); for (let i = 0; i < 4; i++) { rr(-120 + i * 62, -90, 56, 120, 28); ctx.fillStyle = P.skinD; ctx.fill(); outline(6); } ctx.restore();
        tag('SAME GRIP', 540, 1730, 100, eob(seg(lt, g, g + 0.3)), P.teal, P.ink); } });
    cue(st, 'whoosh'); cue(st + g, 'pop'); }

  { const st = cut(8), sg = W1('surgeons', 8);
    add({ id: 'W09', at: st, cam: [540, 520], zoom: 0.05, note: 'cord lifts out of the forearm and travels to a finger',
      draw(lt, d, t) { bg(t); arm(560, 500, 0.95, { cord: 1 - eo(seg(lt, sg, sg + 0.8)), glow: 0.5 }); const u = eo(seg(lt, sg, sg + 1.2));
        ctx.save(); ctx.strokeStyle = P.cord; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.shadowColor = P.cord; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(300, 330); ctx.bezierCurveTo(300, 1100 * u + 330 * (1 - u), 780, 1300, 780, 1400 * u + 330 * (1 - u)); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(780, 1560); rr(-70, -170, 140, 340, 70); ctx.fillStyle = P.skin; ctx.fill(); outline(10); ctx.restore();
        tag('TENDON GRAFT', 540, 1740, 90, eob(seg(lt, sg, sg + 0.3)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + sg, 'slide', { dur: 0.8, gain: 0.4 }); }

  { const st = cut(9), h = W1('have', 9);
    add({ id: 'W10', at: st, cam: [540, 520], zoom: 0.06, note: 'loop: wrist with glowing cord and question mark',
      draw(lt, d, t) { bg(t); arm(560, 500, 0.95, { cord: 1, glow: 0.5 + 0.5 * Math.sin(lt * 6), touch: 1, bend: 0.1 }); tag('?', 330, 240, 110, eob(seg(lt, h - 0.1, h + 0.3)), P.ink, P.yellow);
        tag('YOUR WRIST', 540, 1560, 100, eob(seg(lt, 0.3, 0.6)), P.ink, P.cord); } });
    cue(st, 'whoosh'); cue(st + h, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
