// 125 · TONGUE MAP: taste-paper look (old cream textbook paper with ruled lines, a huge cartoon tongue with a colour-coded map that gets wiped, caption low-middle).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { paper: '#F3E6C4', rule: '#DCC99A', ink: '#2B1B14', tongue: '#F2788F', tongueD: '#D85673', sweet: '#FFD43B', salty: '#7EC8E3', sour: '#8FD14F', bitter: '#B07CC6', umami: '#FF8A3D', red: '#D9263B', white: '#FFFFFF', navy: '#1D2B4F' };
const COL = [P.sweet, P.salty, P.sour, P.bitter, P.umami];

function bg(t) {
  ctx.fillStyle = P.paper; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.strokeStyle = P.rule; ctx.lineWidth = 3; for (let y = 60; y < 0; y += 70) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y + Math.sin(t * 0.5) * 0); ctx.stroke(); }
  ctx.fillStyle = '#E9D6A6'; ctx.beginPath(); ctx.arc(540, 600, 700, 0, 7); ctx.fill();
}
function outline(w = 12) { ctx.lineWidth = w; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function tonguePath() { rr(-270, -430, 540, 880, 270); }
const ZONES = [{ x: 0, y: 330, rx: 170, ry: 110, c: P.sweet, n: 'SWEET' }, { x: -195, y: 200, rx: 75, ry: 130, c: P.salty, n: 'SALTY' }, { x: 195, y: 200, rx: 75, ry: 130, c: P.salty, n: '' }, { x: -205, y: -20, rx: 70, ry: 190, c: P.sour, n: 'SOUR' }, { x: 205, y: -20, rx: 70, ry: 190, c: P.sour, n: '' }, { x: 0, y: -290, rx: 250, ry: 120, c: P.bitter, n: 'BITTER' }];
/** tongue at (cx,cy) scale s. map 0..1 = zones opacity; wipe 0..1 = zones removed from the top down; dots 0..1 = taste dots everywhere; sharp = hard black borders on the zones */
function tongue(cx, cy, s, o = {}) {
  const map = o.map ?? 0, wipe = o.wipe ?? 0, dots = o.dots ?? 0, sharp = o.sharp ?? 0, labels = o.labels ?? 0, t = o.t ?? 0;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.35); ctx.scale(s, s);
  tonguePath(); ctx.fillStyle = P.tongue; ctx.fill(); outline(16);
  ctx.save(); tonguePath(); ctx.clip();
  ctx.strokeStyle = P.tongueD; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(0, 330); ctx.stroke();
  if (map > 0) for (const z of ZONES) { ctx.save(); ctx.beginPath(); ctx.rect(-400, lerp(-600, 600, wipe), 800, 1200); ctx.clip(); ctx.globalAlpha = 0.9 * map; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.rx, z.ry, 0, 0, 7); ctx.fillStyle = z.c; ctx.fill(); if (sharp > 0) { ctx.globalAlpha = sharp; ctx.strokeStyle = P.ink; ctx.lineWidth = 12; ctx.stroke(); } ctx.restore(); }
  if (dots > 0) for (let i = 0; i < 90; i++) { const a = rnd(i) * 7, r = Math.sqrt(rnd(i + 200)), x = Math.cos(a) * r * 235, y = -380 + rnd(i + 99) * 800; if (i / 90 > dots) continue; const k = eob(seg(dots * 90 - i, 0, 6)); ctx.beginPath(); ctx.arc(x, y, 17 * k, 0, 7); ctx.fillStyle = COL[i % 5]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = P.ink; ctx.stroke(); }
  ctx.restore(); tonguePath(); outline(16);
  if (labels > 0 && map > 0) for (const z of ZONES) if (z.n) { ctx.save(); ctx.globalAlpha = labels; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = P.ink; ctx.strokeText(z.n, z.x, z.y + (z.n === 'SALTY' || z.n === 'SOUR' ? 0 : 0)); ctx.fillStyle = '#fff'; ctx.fillText(z.n, z.x, z.y); ctx.restore(); }
  ctx.restore();
}
function tag(text, x, y, size, sc = 1, bgc = P.ink, fg = '#fff') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function stamp(text, x, y, size, k, rot = -0.2) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1 + (1 - k) * 1.5, 1 + (1 - k) * 1.5); ctx.globalAlpha = k; ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width + 60; ctx.lineWidth = 14; ctx.strokeStyle = P.red; ctx.strokeRect(-w / 2, -size * 0.75, w, size * 1.5); ctx.fillStyle = P.red; ctx.fillText(text, 0, 4); ctx.restore(); }
function sheet(x, y, w, h, rot, year) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#FFFBEF'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.lineWidth = 8; ctx.strokeStyle = P.ink; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = P.ink; for (let i = 0; i < 9; i++) ctx.fillRect(-w / 2 + 40, -h / 2 + 150 + i * 34, (w - 80) * (i % 3 === 2 ? 0.6 : 1), 12);
  ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = P.navy; ctx.fillText(year, 0, -h / 2 + 80); ctx.restore(); }
function bars(x, y, k, vals, cols) { ctx.save(); ctx.translate(x, y); for (let i = 0; i < vals.length; i++) { const hh = vals[i] * k; ctx.fillStyle = cols[i]; ctx.fillRect(-300 + i * 160, -hh, 120, hh); ctx.lineWidth = 6; ctx.strokeStyle = P.ink; ctx.strokeRect(-300 + i * 160, -hh, 120, hh); } ctx.beginPath(); ctx.moveTo(-340, 0); ctx.lineTo(340, 0); ctx.lineWidth = 8; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.restore(); }

export function buildShots() {
  CAP.y = 1600; CAP.size = 120;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const W1 = (w, i) => Wd(w, i) - cut(i);
  const cx = 560, cy = 640, s = 1.4;

  { const st = cut(0), m = W1('wrong', 0);
    add({ id: 'T01', at: st, cam: [540, 700], zoom: 0.05, note: 'huge tongue with the map, WRONG stamp', draw(lt, d, t) { bg(t); tongue(cx, cy, s, { map: 1, labels: 0.0, t }); stamp('WRONG', 540, 760, 200, eob(seg(lt, m - 0.1, m + 0.25))); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  { const st = cut(1), b = W1('bitter', 1);
    add({ id: 'T02', at: st, cam: [540, 700], zoom: 0.05, note: 'zone labels appear: sweet tip, bitter back',
      draw(lt, d, t) { bg(t); tongue(cx, cy, s, { map: eo(seg(lt, 0, 0.3)), labels: eo(seg(lt, 0.3, b + 0.3)), t }); } });
    cue(st, 'whoosh'); cue(st + b, 'pop'); }

  { const st = cut(2), y = W1('german', 2);
    add({ id: 'T03', at: st, cam: [540, 700], zoom: 0.05, note: 'old paper marked 1901, GERMANY tag',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0.05, 0.5)); sheet(540, 720 + (1 - k) * 400, 640, 900, -0.05, '1901'); tag('GERMANY', 540, 130, 70, eob(seg(lt, y, y + 0.3)), P.navy); } });
    cue(st, 'whoosh'); cue(st + y, 'pop'); }

  { const st = cut(3), m = W1('tiny', 3);
    add({ id: 'T04', at: st, cam: [540, 700], zoom: 0.05, note: 'four nearly equal bars: tiny differences',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0.1, 0.8)); bars(540, 950, k, [420, 460, 440, 480], [P.sweet, P.salty, P.sour, P.bitter]); tag('BARELY DIFFERENT', 540, 330, 70, eob(seg(lt, m, m + 0.3)), P.navy); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  { const st = cut(4), r = W1('redrew', 4);
    add({ id: 'T05', at: st, cam: [540, 700], zoom: 0.05, note: '1942 book; tongue zones appear',
      draw(lt, d, t) { bg(t); ctx.save(); ctx.translate(540, 430); ctx.rotate(-0.04); rr(-330, -230, 660, 460, 30); ctx.fillStyle = P.navy; ctx.fill(); outline(10); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('1942', 0, -20); ctx.font = '900 54px Inter'; ctx.fillStyle = P.sweet; ctx.fillText('TEXTBOOK', 0, 100); ctx.restore();
        ctx.save(); ctx.globalAlpha = eo(seg(lt, r - 0.1, r + 0.4)); tongue(540, 1000, 0.42, { map: 1, sharp: 0, t }); ctx.restore(); } });
    cue(st, 'whoosh'); cue(st + r, 'slide', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(5), sh = W1('sharp', 5);
    add({ id: 'T06', at: st, cam: [540, 700], zoom: 0.05, note: 'zone borders get thick black lines',
      draw(lt, d, t) { bg(t); tongue(cx, cy, s, { map: 1, sharp: eo(seg(lt, sh - 0.2, sh + 0.5)), labels: 0.0, t }); tag('HARD BORDERS', 540, 230, 80, eob(seg(lt, sh, sh + 0.3)), P.red); } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); }

  { const st = cut(6), ev = W1('every', 6);
    add({ id: 'T07', at: st, cam: [540, 700], zoom: 0.05, note: 'map wiped off top to bottom, taste dots everywhere',
      draw(lt, d, t) { bg(t); const w = eio(seg(lt, 0.1, ev + 0.5)); tongue(cx, cy, s, { map: 1, wipe: w, dots: eo(seg(lt, ev, ev + 1.4)), sharp: 1 - w, t }); } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.4 }); cue(st + ev, 'pop'); }

  { const st = cut(7), a = W1('sweet', 7);
    add({ id: 'T08', at: st, cam: [540, 700], zoom: 0.05, note: 'five taste badges over a dotted tongue',
      draw(lt, d, t) { bg(t); tongue(cx, cy + 40, 0.66, { dots: 1, t }); const names = ['SWEET', 'SALTY', 'SOUR', 'BITTER', 'UMAMI']; for (let i = 0; i < 5; i++) tag(names[i], 540 + (i % 2 ? 1 : -1) * 330 * (i ? 1 : 0), 230 + i * 120, 56, eob(seg(lt, 0.1 + i * 0.3, 0.4 + i * 0.3)), COL[i], P.ink); } });
    cue(st, 'whoosh'); cue(st + a, 'pop'); }

  { const st = cut(8), su = W1('sugar', 8);
    add({ id: 'T09', at: st, cam: [540, 700], zoom: 0.05, note: 'spoon of sugar drops on the back of the tongue, SWEET tag',
      draw(lt, d, t) { bg(t); tongue(cx, cy, s, { dots: 0.6, t }); const k = eo(seg(lt, 0.1, su + 0.3)); const sy = lerp(150, 430, k); ctx.save(); ctx.translate(540, sy); ctx.rotate(-0.3); rr(-18, -10, 36, 220, 18); ctx.fillStyle = '#C9CED6'; ctx.fill(); outline(8); ctx.beginPath(); ctx.ellipse(0, -30, 70, 50, 0, 0, 7); ctx.fillStyle = '#C9CED6'; ctx.fill(); outline(8); ctx.beginPath(); ctx.ellipse(0, -38, 50, 28, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
        tag('SWEET!', 820, 430, 80, eob(seg(lt, su, su + 0.3)), P.sweet, P.ink); } });
    cue(st, 'whoosh'); cue(st + su, 'ding', { gain: 0.5 }); }

  { const st = cut(9), m = W1('myth', 9);
    add({ id: 'T10', at: st, cam: [540, 700], zoom: 0.05, note: 'map crossed out',
      draw(lt, d, t) { bg(t); tongue(cx, cy, s, { map: 1, sharp: 1, t }); const k = eo(seg(lt, m - 0.3, m + 0.3)); ctx.save(); ctx.strokeStyle = P.red; ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(300, 250); ctx.lineTo(lerp(300, 780, k), lerp(250, 1150, k)); ctx.moveTo(780, 250); ctx.lineTo(lerp(780, 300, k), lerp(250, 1150, k)); ctx.stroke(); ctx.restore(); stamp('MYTH', 540, 720, 200, eob(seg(lt, m, m + 0.3))); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  return { shots: S, cues: CUES };
}
