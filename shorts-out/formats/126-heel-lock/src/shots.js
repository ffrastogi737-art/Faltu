// 126 · HEEL LOCK: lace-poster look (flat coral poster, white sticker-outlined giant sneaker in side view, glowing top eyelet, lace paths drawn as it is explained, caption low).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { bg: '#FF6B5B', bg2: '#FF8272', ink: '#2A1A2E', shoe: '#FFFFFF', shoeD: '#E7E2EE', sole: '#2A1A2E', accent: '#3A5BFF', lace: '#FFD43B', skin: '#F6B48B', red: '#D9263B', green: '#1FB57A', yellow: '#FFD43B', white: '#FFFFFF' };

function bg(t) {
  ctx.fillStyle = P.bg; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = P.bg2;
  for (let i = -4; i < 14; i++) { ctx.save(); ctx.translate(i * 150 + (t * 20) % 150, 0); ctx.rotate(0.35); ctx.fillRect(0, -400, 60, H + 900); ctx.restore(); }
}
function outline(w = 14, col = P.ink) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
const E = []; for (let i = 0; i < 6; i++) E.push([lerp(-95, 215, i / 5), lerp(-248, -62, i / 5)]); // E[0] = top (extra) hole
const nrm = [Math.cos(0.54 + Math.PI / 2), Math.sin(0.54 + Math.PI / 2)];
/** sneaker side view, facing right, centred at local (0,0); wob moves the foot's heel */
function shoe(cx, cy, s, o = {}) {
  const heel = o.heel ?? 0, glow = o.glow ?? 0, used = o.used ?? 5, skipped = o.skipped ?? 0, t = o.t ?? 0;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  // foot peeking at the heel collar
  ctx.save(); ctx.translate(-heel * 0.6, -heel); ctx.beginPath(); ctx.ellipse(-330, -215, 70, 55, 0, 0, 7); ctx.fillStyle = P.skin; ctx.fill(); outline(12); ctx.restore();
  // upper
  ctx.beginPath(); ctx.moveTo(-430, 130); ctx.bezierCurveTo(-450, -60, -420, -170, -390, -230); ctx.bezierCurveTo(-330, -260, -250, -250, -170, -270); ctx.bezierCurveTo(-60, -290, 20, -220, 120, -120);
  ctx.bezierCurveTo(230, -40, 400, -30, 440, 40); ctx.lineTo(440, 130); ctx.closePath(); ctx.fillStyle = P.shoe; ctx.fill(); outline(16);
  // accent stripe
  ctx.beginPath(); ctx.moveTo(-300, 40); ctx.bezierCurveTo(-150, -10, 50, 30, 190, 60); ctx.lineWidth = 40; ctx.strokeStyle = P.accent; ctx.lineCap = 'round'; ctx.stroke();
  // toe cap
  ctx.beginPath(); ctx.moveTo(300, 5); ctx.bezierCurveTo(400, 0, 440, 30, 440, 130); ctx.lineTo(320, 130); ctx.closePath(); ctx.fillStyle = P.shoeD; ctx.fill(); outline(10);
  // sole
  rr(-450, 120, 910, 105, 50); ctx.fillStyle = P.sole; ctx.fill(); outline(10);
  // lace zigzag between the lower eyelets (E[1..used])
  ctx.strokeStyle = P.lace; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 1; i < 5; i++) { const a = E[i], b = E[i + 1], k = i % 2 ? 1 : -1; ctx.moveTo(a[0] + nrm[0] * 28 * k, a[1] + nrm[1] * 28 * k); ctx.lineTo(b[0] - nrm[0] * 28 * k, b[1] - nrm[1] * 28 * k); } ctx.stroke();
  for (let i = 0; i < 6; i++) { const [x, y] = E[i]; ctx.beginPath(); ctx.arc(x, y, i === 0 ? 24 : 18, 0, 7); ctx.fillStyle = i === 0 && glow > 0 ? P.yellow : P.ink; ctx.fill(); if (i === 0) { ctx.lineWidth = 8; ctx.strokeStyle = P.ink; ctx.stroke(); } }
  if (glow > 0) { const [x, y] = E[0]; ctx.save(); ctx.strokeStyle = P.red; ctx.lineWidth = 14; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.arc(x, y, 58 + 8 * Math.sin(t * 8), 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  if (skipped > 0) { const [x, y] = E[0]; ctx.save(); ctx.globalAlpha = skipped; ctx.strokeStyle = P.red; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(x - 50, y - 50); ctx.lineTo(x + 50, y + 50); ctx.moveTo(x + 50, y - 50); ctx.lineTo(x - 50, y + 50); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
const SP = (cx, cy, s) => (p) => [cx + p[0] * s, cy + p[1] * s];
function tag(text, x, y, size, sc = 1, bgc = P.ink, fg = '#fff') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function arrow(x0, y0, x1, y1, u, col = P.white) { if (u <= 0) return; const x = lerp(x0, x1, u), y = lerp(y0, y1, u); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-18, -34); ctx.lineTo(-18, 34); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
function lock(x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = r * 0.22; ctx.strokeStyle = P.ink; ctx.beginPath(); ctx.arc(0, -r * 0.35, r * 0.55, Math.PI, 0); ctx.stroke(); rr(-r * 0.8, -r * 0.3, r * 1.6, r * 1.2, r * 0.2); ctx.fillStyle = P.yellow; ctx.fill(); outline(r * 0.12); ctx.beginPath(); ctx.arc(0, r * 0.25, r * 0.14, 0, 7); ctx.fillStyle = P.ink; ctx.fill(); ctx.restore(); }
function loopAt(p, side, k, col = P.lace) { if (k <= 0) return; const [x, y] = p; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); const dx = side * 70, u = k; ctx.moveTo(x, y); ctx.bezierCurveTo(x + dx * 0.2, y - 160 * u, x + dx * 1.6, y - 170 * u, x + dx * 1.2, y - 40 * u); ctx.stroke(); ctx.restore(); }

export function buildShots() {
  CAP.y = 1600; CAP.size = 120;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const W1 = (w, i) => Wd(w, i) - cut(i);
  const cx = 545, cy = 930, s = 1.08, M = SP(cx, cy, s);

  { const st = cut(0), m = W1('hole', 0);
    add({ id: 'H01', at: st, cam: [460, 650], zoom: 0.05, note: 'giant sneaker, the top eyelet ringed', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: eo(seg(lt, 0.2, 0.6)), t: lt, heel: 0 }); tag('THIS HOLE', 300, 430, 70, eob(seg(lt, m - 0.3, m + 0.1)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  { const st = cut(1), k = W1('skip', 1);
    add({ id: 'H02', at: st, cam: [460, 650], zoom: 0.05, note: 'top hole crossed out: most people skip it', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: 1, skipped: eo(seg(lt, k - 0.1, k + 0.3)), t: lt }); tag('SKIPPED', 300, 430, 80, eob(seg(lt, k, k + 0.3)), P.red); } });
    cue(st, 'whoosh'); cue(st + k, 'pop'); }

  { const st = cut(2), h = W1('heel', 2);
    add({ id: 'H03', at: st, cam: [460, 650], zoom: 0.05, note: 'padlock by the heel, HEEL LOCK', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: 1, t: lt }); const [x, y] = M([-330, -215]); lock(x - 20, y - 230, 130, eob(seg(lt, h, h + 0.35)));
        loopAt(M(E[0]), -1, eo(seg(lt, h + 0.3, h + 0.9))); } });
    cue(st, 'whoosh'); cue(st + h, 'ding', { gain: 0.5 }); }

  { const st = cut(3), th = W1('thread', 3);
    add({ id: 'H04', at: st, cam: [460, 650], zoom: 0.05, note: 'a lace end travels up into the top hole', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: 1, t: lt }); const a = M(E[1]), b = M(E[0]), u = eo(seg(lt, th, th + 0.9));
        ctx.save(); ctx.strokeStyle = P.white; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0] + 40, a[1] + 90); ctx.lineTo(lerp(a[0] + 40, b[0], u), lerp(a[1] + 90, b[1], u)); ctx.stroke(); ctx.restore(); tag('SAME SIDE', 300, 430, 70, eob(seg(lt, th + 0.6, th + 0.9)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + th, 'slide', { dur: 0.8, gain: 0.4 }); }

  { const st = cut(4), lp = W1('loop', 4);
    add({ id: 'H05', at: st, cam: [460, 650], zoom: 0.05, note: 'a small loop forms at the top hole', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: 0.5, t: lt }); loopAt(M(E[0]), -1, 1); loopAt(M(E[0]), 1, eo(seg(lt, 0.1, lp + 0.5)), P.white); tag('A SMALL LOOP', 540, 330, 80, eob(seg(lt, lp, lp + 0.3)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + lp, 'pop'); }

  { const st = cut(5), c = W1('cross', 5);
    add({ id: 'H06', at: st, cam: [460, 650], zoom: 0.05, note: 'laces cross and go through the opposite loops', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: 0.3, t: lt }); const p = M(E[0]); loopAt(p, -1, 1); loopAt(p, 1, 1, P.white); const u = eo(seg(lt, 0.2, c + 0.8));
        ctx.save(); ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = P.lace; ctx.beginPath(); ctx.moveTo(p[0] - 70, p[1] + 60); ctx.lineTo(lerp(p[0] - 70, p[0] + 85, u), lerp(p[1] + 60, p[1] - 90, u)); ctx.stroke(); ctx.strokeStyle = P.white; ctx.beginPath(); ctx.moveTo(p[0] + 70, p[1] + 60); ctx.lineTo(lerp(p[0] + 70, p[0] - 85, u), lerp(p[1] + 60, p[1] - 90, u)); ctx.stroke(); ctx.restore(); tag('CROSS THROUGH', 540, 330, 80, eob(seg(lt, c, c + 0.3)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + c, 'slide', { dur: 0.7, gain: 0.4 }); }

  { const st = cut(6), p = W1('down', 6);
    add({ id: 'H07', at: st, cam: [460, 650], zoom: 0.05, note: 'pull down arrows', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: 0.3, t: lt }); const q = M(E[0]); arrow(q[0] - 60, q[1] - 200, q[0] - 60, q[1] - 20, eo(seg(lt, p - 0.1, p + 0.5))); arrow(q[0] + 60, q[1] - 200, q[0] + 60, q[1] - 20, eo(seg(lt, p - 0.1, p + 0.5))); tag('THEN TIE', 540, 330, 80, eob(seg(lt, p + 0.4, p + 0.7)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + p, 'slide', { dur: 0.6, gain: 0.4 }); }

  { const st = cut(7), b = W1('back', 7);
    add({ id: 'H08', at: st, cam: [460, 650], zoom: 0.05, note: 'heel is pulled back and down into the shoe', draw(lt, d, t) { bg(t); const k = eio(seg(lt, 0.2, b + 0.6)); shoe(cx, cy, s, { glow: 0.2, heel: 50 * (1 - k), t: lt }); const [x, y] = M([-330, -215]); arrow(M(E[0])[0], M(E[0])[1] - 60, x + 40, y - 120, eo(seg(lt, b - 0.2, b + 0.5)), P.white); tag('HEEL PULLED BACK', 540, 330, 75, eob(seg(lt, b, b + 0.3)), P.ink, P.yellow); } });
    cue(st, 'whoosh'); cue(st + b, 'pop'); }

  { const st = cut(8), sl = W1('sliding', 8);
    add({ id: 'H09', at: st, cam: [460, 650], zoom: 0.05, note: 'heel stops sliding, blister crossed out', draw(lt, d, t) { bg(t); const k = seg(lt, 0.2, sl + 0.4); shoe(cx, cy, s, { glow: 0, heel: k < 1 ? 45 * Math.abs(Math.sin(lt * 9)) * (1 - k) : 0, t: lt }); const [x, y] = M([-330, -140]); ctx.save(); ctx.beginPath(); ctx.arc(x - 20, y, 26, 0, 7); ctx.fillStyle = '#FF9EA8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = P.ink; ctx.stroke();
        const a = eo(seg(lt, sl + 0.3, sl + 0.7)); ctx.strokeStyle = P.red; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x - 60, y - 40 * a); ctx.lineTo(x + 20, y + 40 * a); ctx.moveTo(x + 20, y - 40 * a); ctx.lineTo(x - 60, y + 40 * a); ctx.stroke(); ctx.restore(); tag('BLISTERS', 300, 430, 70, eob(seg(lt, 0.3, 0.6)), P.red); } });
    cue(st, 'whoosh'); cue(st + sl, 'ding', { gain: 0.5 }); }

  { const st = cut(9), lk = W1('lock', 9);
    add({ id: 'H10', at: st, cam: [460, 650], zoom: 0.05, note: 'loop: sneaker with a padlock on the top hole', draw(lt, d, t) { bg(t); shoe(cx, cy, s, { glow: 1, t: lt }); const q = M(E[0]); lock(q[0], q[1] - 170, 150, eob(seg(lt, lk - 0.2, lk + 0.3))); } });
    cue(st, 'whoosh'); cue(st + lk, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
