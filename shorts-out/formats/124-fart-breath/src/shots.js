// 124 · HELD-IN FART: gut-cartoon look (butter-yellow bg with drifting bubbles, big cartoon body with coiled pink gut, lungs and a red blood line, caption at the TOP).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { bg: '#FFE9A6', bg2: '#FFDD7A', skin: '#F6B48B', skinD: '#E58E62', ink: '#3A2418', gut: '#F28CA3', gutD: '#D9607E', gas: '#A8E063', gasD: '#6FB92E', blood: '#E8354F', lung: '#8FD3F4', lungD: '#4FA9D6', white: '#FFFFFF', yellow: '#FFD43B', teal: '#1FB5A6', red: '#E8354F' };

function bg(t) {
  ctx.fillStyle = P.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 18; i++) { const x = rnd(i) * W, y = ((rnd(i + 40) * H * 1.3 - t * (30 + rnd(i + 9) * 40)) % (H + 200) + H + 200) % (H + 200) - 100, r = 24 + rnd(i + 3) * 60;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = P.bg2; ctx.fill(); }
}
function outline(w = 12) { ctx.lineWidth = w; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
const GUT = [[-210, 130], [210, 130], [210, 215], [-210, 215], [-210, 300], [210, 300], [210, 385], [-130, 385]];
function gutPath() { ctx.beginPath(); ctx.moveTo(GUT[0][0], GUT[0][1]); for (let i = 1; i < GUT.length; i++) ctx.lineTo(GUT[i][0], GUT[i][1]); }
function bubble(x, y, r, wob = 0, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(1 + wob * 0.08, 1 - wob * 0.08); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = P.gas; ctx.fill(); outline(Math.max(4, r * 0.18));
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.22, 0, 7); ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.8 * a; ctx.fill(); ctx.restore(); }
/** head + torso + lungs + coiled gut + blood line. o.lungGlow 0..1, o.blood 0..1 (blood line drawn), o.face */
function body(cx, cy, s, o = {}) {
  const lg = o.lungGlow ?? 0, bl = o.blood ?? 0, puff = o.puff ?? 0, t = o.t ?? 0;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rr(-330, -520, 660, 1020, 260); ctx.fillStyle = P.skin; ctx.fill(); outline(16);
  ctx.beginPath(); ctx.arc(0, -660, 140, 0, 7); ctx.fillStyle = P.skin; ctx.fill(); outline(16);
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(-50, -690, 14, 0, 7); ctx.arc(50, -690, 14, 0, 7); ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); if (o.smile ?? 1) { ctx.arc(0, -640, 38, 0.15 * Math.PI, 0.85 * Math.PI); } else { ctx.moveTo(-30, -620); ctx.lineTo(30, -620); } ctx.stroke();
  // lungs
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 125, -290); ctx.shadowColor = '#fff'; ctx.shadowBlur = 60 * lg; ctx.beginPath(); ctx.ellipse(0, 0, 95, 150, sx * 0.12, 0, 7); ctx.fillStyle = lg > 0.2 ? P.lung : '#B6C9D3'; ctx.fill(); ctx.shadowBlur = 0; outline(10); ctx.restore(); }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, -540); ctx.lineTo(0, -330); ctx.stroke();
  // belly pocket + gut
  ctx.beginPath(); ctx.ellipse(0, 260, 290, 250, 0, 0, 7); ctx.fillStyle = P.skinD; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  gutPath(); ctx.lineWidth = 78; ctx.strokeStyle = P.ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); gutPath(); ctx.lineWidth = 54; ctx.strokeStyle = P.gut; ctx.stroke();
  // blood line along the left, up to the lungs
  if (bl > 0) { ctx.strokeStyle = P.blood; ctx.lineWidth = 16; const y1 = lerp(130, -190, eo(bl)); ctx.beginPath(); ctx.moveTo(-285, 130); ctx.lineTo(-285, y1); if (bl > 0.99) ctx.lineTo(-180, -190); ctx.stroke(); }
  // breath puffs out of the mouth
  for (let i = 0; i < 3; i++) { const u = clamp(puff * 1.4 - i * 0.25); if (u <= 0) continue; bubble(120 + u * 330 + i * 40, -640 - u * 120 - i * 30, 34 - i * 6, 0, 1 - u * 0.5); }
  ctx.restore();
}
function tag(text, x, y, size, sc = 1, bgc = P.ink, fg = '#fff') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
// map body-local coordinates to screen for a given body(cx,cy,s)
const B = (cx, cy, s) => (x, y) => [cx + x * s, cy + y * s];
function onGut(u) { let tot = 0; const seglen = []; for (let i = 1; i < GUT.length; i++) { const l = Math.hypot(GUT[i][0] - GUT[i - 1][0], GUT[i][1] - GUT[i - 1][1]); seglen.push(l); tot += l; } let d = u * tot; for (let i = 0; i < seglen.length; i++) { if (d <= seglen[i] || i === seglen.length - 1) { const k = clamp(d / seglen[i]); return [lerp(GUT[i][0], GUT[i + 1][0], k), lerp(GUT[i][1], GUT[i + 1][1], k)]; } d -= seglen[i]; } return GUT[GUT.length - 1]; }
function clock(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); outline(10); ctx.strokeStyle = P.ink; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.7); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 3) * r * 0.5, Math.sin(t * 3) * r * 0.5); ctx.stroke(); ctx.restore(); }

export function buildShots() {
  CAP.y = 1700; CAP.size = 120;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const W1 = (w, i) => Wd(w, i) - cut(i);
  const cx = 540, cy = 930, s = 1.0, M = B(cx, cy, s);

  { const st = cut(0), m = W1('lungs', 0);
    add({ id: 'G01', at: st, cam: [540, 1100], zoom: 0.05, note: 'body, big bubble wobbling in the gut, lungs light up at LUNGS',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { lungGlow: eo(seg(lt, m - 0.3, m + 0.2)), smile: 0, t }); const [x, y] = M(0, 215); bubble(x, y, 75 * s, Math.sin(lt * 14) * 0.8); tag('HELD IN!', 840, 1330, 64, eob(seg(lt, 0.3, 0.6)), P.red); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  { const st = cut(1), g = W1('gas', 1);
    add({ id: 'G02', at: st, cam: [540, 1100], zoom: 0.05, note: 'bubbles form in the gut; BACTERIA tag',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t }); const n = Math.floor(eo(seg(lt, 0.2, g + 0.6)) * 6); for (let i = 0; i < n; i++) { const [x, y] = M(...onGut(0.1 + i * 0.14)); bubble(x, y, (22 + (i % 3) * 8) * s, Math.sin(lt * 8 + i)); }
        tag('BACTERIA', 850, 1290, 60, eob(seg(lt, 0.2, 0.5)), P.teal, P.ink); } });
    cue(st, 'whoosh'); cue(st + g, 'pop'); }

  { const st = cut(2), b = W1('back', 2);
    add({ id: 'G03', at: st, cam: [540, 1100], zoom: 0.05, note: 'a bubble rides the gut to the exit and puffs out',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t }); const u = eo(seg(lt, 0.1, b + 0.2)); const [x, y] = M(...onGut(u)); bubble(x, y, 40 * s, Math.sin(lt * 9));
        if (u > 0.95) { const k = seg(lt, b + 0.2, b + 0.7); bubble(M(-130, 385)[0] - 40 - k * 120, M(-130, 385)[1] + 40 + k * 40, 60 * k + 10, 0, 1 - k * 0.6); }  } });
    cue(st, 'whoosh'); cue(st + b + 0.2, 'slide', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(3), h = W1('hold', 3);
    add({ id: 'G04', at: st, cam: [540, 1100], zoom: 0.05, note: 'bubble stuck at the exit, HOLD sign, squeezed wobble',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t, smile: 0 }); const [x, y] = M(-150, 385); bubble(x, y, 55 * s, Math.sin(lt * 16) * 0.9); const [x2, y2] = M(-330, 385); ctx.save(); ctx.strokeStyle = P.red; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x2 - 60, y2 - 50); ctx.lineTo(x2 + 10, y2 + 50); ctx.moveTo(x2 + 10, y2 - 50); ctx.lineTo(x2 - 60, y2 + 50); ctx.stroke(); ctx.restore();
         } });
    cue(st, 'whoosh'); cue(st + h, 'pop'); }

  { const st = cut(4), bl = W1('blood', 4);
    add({ id: 'G05', at: st, cam: [540, 1100], zoom: 0.05, note: 'small bubbles seep through the gut wall into the red vessel',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t, blood: eo(seg(lt, bl - 0.3, bl + 0.6)) }); for (let i = 0; i < 4; i++) { const u = seg(lt, 0.2 + i * 0.2, 0.9 + i * 0.2); if (u <= 0 || u >= 1) continue; const [x, y] = M(lerp(-210, -285, eo(u)), 130 + i * 20); bubble(x, y, 20 * s, 0, 1 - u * 0.3); }
         } });
    cue(st, 'whoosh'); cue(st + bl, 'pop'); }

  { const st = cut(5), l = W1('lungs', 5);
    add({ id: 'G06', at: st, cam: [540, 1100], zoom: 0.05, note: 'bubbles travel up the blood line to the lungs',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t, blood: 1, lungGlow: eo(seg(lt, l - 0.2, l + 0.3)) }); for (let i = 0; i < 3; i++) { const u = ((lt * 0.8 + i / 3) % 1); const [x, y] = M(-285, lerp(130, -190, u)); bubble(x, y, 20 * s, 0); }
         } });
    cue(st, 'whoosh'); cue(st + l, 'pop'); }

  { const st = cut(6), br = W1('breathe', 6);
    add({ id: 'G07', at: st, cam: [540, 900], zoom: 0.05, note: 'breath puffs leave the mouth',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t, blood: 1, lungGlow: 0.8, puff: seg(lt, br - 0.1, br + 1.2) });  } });
    cue(st, 'whoosh'); cue(st + br, 'slide', { dur: 0.7, gain: 0.4 }); }

  { const st = cut(7), sm = W1('smell', 7);
    add({ id: 'G08', at: st, cam: [540, 1100], zoom: 0.05, note: 'stink squiggles crossed out',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t, blood: 1, lungGlow: 0.5, puff: (lt * 0.7) % 1 }); const x = 880, y = 1080; ctx.save(); ctx.strokeStyle = P.gasD; ctx.lineWidth = 16; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y - k * 24, xx = x + (i - 1) * 50 + Math.sin(k * 1.2 + lt * 5 + i) * 14; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
        const a = eo(seg(lt, sm, sm + 0.3)); ctx.strokeStyle = P.red; ctx.lineWidth = 24; ctx.beginPath(); ctx.arc(x, y - 120, 150 * a, 0, 7); ctx.moveTo(x - 106 * a, y - 226 * a); ctx.lineTo(x + 106 * a, y - 14 * a); ctx.stroke(); ctx.restore();
         } });
    cue(st, 'whoosh'); cue(st + sm, 'ding', { gain: 0.5 }); }

  { const st = cut(8), w = W1('waits', 8);
    add({ id: 'G09', at: st, cam: [540, 1100], zoom: 0.05, note: 'leftover bubble waits in the gut with a clock',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t, smile: 0 }); const [x, y] = M(-100, 385); bubble(x, y, 50 * s, Math.sin(lt * 5) * 0.4); clock(820, 1290, 90, lt);  } });
    cue(st, 'whoosh'); cue(st + w, 'pop'); }

  { const st = cut(9), y9 = W1('breath', 9);
    add({ id: 'G10', at: st, cam: [540, 900], zoom: 0.05, note: 'loop: body smiles, breath puffs, YOUR BREATH tag',
      draw(lt, d, t) { bg(t); body(cx, cy, s, { t, blood: 1, lungGlow: 0.9, puff: (lt * 0.8) % 1 });  } });
    cue(st, 'whoosh'); cue(st + y9, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
