// 120 · BLUE EYES HAVE NO BLUE IN THEM: iris-prism look (midnight navy, giant macro eye, glowing iris cutaway, light rays that scatter).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { navy: '#0B1530', navy2: '#13244A', iris: '#3FA2F0', irisD: '#1C5FB8', brown: '#8A4B1E', brownD: '#4A2410', mel: '#2A1208', white: '#FFFFFF', sclera: '#F3F1EE', cyan: '#7FE7FF', gold: '#FFD84A', red: '#FF5C6C', back: '#2B1A14', glass: 'rgba(150,215,255,0.22)' };

function bg(t) {
  const g = ctx.createRadialGradient(540, 900, 100, 540, 900, 1400); g.addColorStop(0, P.navy2); g.addColorStop(1, P.navy);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 40; i++) { const x = rnd(i) * W, y = rnd(i + 99) * H, r = 1.5 + 2 * rnd(i + 7), a = 0.3 + 0.3 * Math.sin(t * 1.5 + i); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
}
/** macro eye: almond sclera, iris with radial fibres; mel = 0..1 amount of brown pigment, blue = blueness of the iris */
function eye(cx, cy, s, o = {}) {
  const blue = o.blue ?? 1, mel = o.mel ?? 0, look = o.look ?? 0, pup = o.pupil ?? 0;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-480, 0); ctx.quadraticCurveTo(0, -420, 480, 0); ctx.quadraticCurveTo(0, 400, -480, 0); ctx.closePath();
  ctx.fillStyle = P.sclera; ctx.fill(); ctx.save(); ctx.clip();
  const ix = look * 50, r = 270;
  const g = ctx.createRadialGradient(ix, 0, 40, ix, 0, r); const c1 = mix(P.iris, P.brown, mel), c2 = mix(P.irisD, P.brownD, mel);
  g.addColorStop(0, mix(c1, '#ffffff', 0.15)); g.addColorStop(0.7, c1); g.addColorStop(1, c2);
  ctx.beginPath(); ctx.arc(ix, 0, r, 0, 7); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + rnd(i) * 0.05, r0 = 90 + 30 * rnd(i + 5), r1 = r - 10 - 20 * rnd(i + 9); ctx.strokeStyle = `rgba(255,255,255,${0.10 + 0.10 * rnd(i + 3)})`; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(ix + Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  if (mel > 0.05) { ctx.fillStyle = P.mel; for (let i = 0; i < 160 * mel; i++) { const a = rnd(i + 20) * 6.283, rr2 = 90 + rnd(i + 40) * 170; ctx.globalAlpha = 0.5 * mel; ctx.beginPath(); ctx.arc(ix + Math.cos(a) * rr2, Math.sin(a) * rr2, 4 + 5 * rnd(i + 60), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(10,20,50,0.85)'; ctx.beginPath(); ctx.arc(ix, 0, r, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(ix, 0, 85 + pup * 25, 0, 7); ctx.fillStyle = '#050810'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(ix - 70, -80, 40, 24, -0.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  ctx.restore();
  ctx.lineWidth = 16; ctx.strokeStyle = '#0A1226'; ctx.beginPath(); ctx.moveTo(-480, 0); ctx.quadraticCurveTo(0, -420, 480, 0); ctx.quadraticCurveTo(0, 400, -480, 0); ctx.stroke();
  ctx.restore();
}
function mix(a, b, k) { const pa = hex(a), pb = hex(b); return `rgb(${Math.round(lerp(pa[0], pb[0], k))},${Math.round(lerp(pa[1], pb[1], k))},${Math.round(lerp(pa[2], pb[2], k))})`; }
function hex(c) { if (c.startsWith('rgb')) return c.match(/\d+/g).map(Number); return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); }
function tag(text, x, y, size, sc = 1, bgc = '#FFFFFF', fg = '#0B1530') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
/** side cutaway of the iris: clear front layer over a dark back layer. x0..x1 wide, front layer top y0..ym, back ym..y1 */
const CUT = { x0: 110, x1: 970, y0: 700, ym: 1110, y1: 1340 };
function cutaway(glow = 0, backLit = 0) {
  const { x0, x1, y0, ym, y1 } = CUT;
  rr(x0, ym, x1 - x0, y1 - ym, 24); ctx.fillStyle = mix(P.back, '#7A4A2A', backLit); ctx.fill();
  ctx.save(); rr(x0, y0, x1 - x0, ym - y0 + 8, 24); ctx.fillStyle = P.glass; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(127,231,255,${0.55 + 0.4 * glow})`; ctx.stroke(); ctx.clip();
  ctx.strokeStyle = 'rgba(190,235,255,0.22)'; ctx.lineWidth = 4; for (let i = 0; i < 16; i++) { const x = x0 + 30 + i * 52; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + 30 * (rnd(i) - 0.5), (y0 + ym) / 2, x + 20, ym); ctx.stroke(); }
  ctx.restore();
}
function ray(x0, y0, x1, y1, u, col, w = 14) { if (u <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.shadowColor = col; ctx.shadowBlur = 24;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, clamp(u)), lerp(y0, y1, clamp(u))); ctx.stroke(); ctx.restore(); }
/** blue scatter dots drifting inside the clear layer and leaving upward */
function scatter(t, n, amt = 1, exit = 1) {
  for (let i = 0; i < n; i++) { const ph = (t * 0.7 + rnd(i) * 3) % 1, bx = 200 + rnd(i + 11) * 700, by = CUT.ym - 40 - rnd(i + 5) * 220;
    const x = bx + (rnd(i + 21) - 0.5) * 220 * ph, y = by - ph * (60 + 340 * exit * rnd(i + 2)); ctx.globalAlpha = (1 - ph) * amt; ctx.beginPath(); ctx.arc(x, y, 9 + 7 * rnd(i + 3), 0, 7); ctx.fillStyle = P.cyan; ctx.shadowColor = P.cyan; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0; }
  ctx.globalAlpha = 1;
}
function sun(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4); ctx.strokeStyle = P.gold; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(r + 20, 0); ctx.lineTo(r + 60, 0); ctx.stroke(); } ctx.restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = P.gold; ctx.fill(); }

export function buildShots() {
  CAP.y = 1500; CAP.size = 125;
  const S = [], CUES = [];
  const add = (o) => { const f = o.draw, big = /^B0[4-9]$/.test(o.id), dy = o.id === 'B07' ? -110 : (big ? -90 : 0); o.draw = (lt, d, t) => { ctx.save(); ctx.translate(0, dy); if (big && o.id !== 'B07') { ctx.translate(540, 900); ctx.scale(1.04, 1.04); ctx.translate(-540, -900); } f(lt, d, t); ctx.restore(); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  { const st = cut(0), w = Wd('blue', 0) - st;
    add({ id: 'B01', at: st, cam: [540, 900], zoom: 0.1, note: 'giant blue eye, tag NO BLUE pigment',
      draw(lt, d, t) { bg(t); eye(540, 760, 1.4, { look: Math.sin(lt * 1.6) * 0.5 }); tag('BLUE PIGMENT: 0', 540, 1180, 66, eob(seg(lt, Math.max(0.3, w + 0.3), w + 0.6)), P.red, '#fff'); } });
    cue(st, 'whoosh'); cue(st + w + 0.3, 'hit', { gain: 0.6 }); }

  { const st = cut(1), m = Wd('melanin', 1) - st;
    add({ id: 'B02', at: st, cam: [540, 900], zoom: 0.08, note: 'eye turns brown as melanin dots fill in, MELANIN tag',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0.2, m + 0.3)); eye(540, 760, 1.4, { mel: k, look: Math.sin(lt * 1.6) * 0.5 }); tag('MELANIN', 540, 1180, 80, eob(seg(lt, m, m + 0.3)), P.brown, '#fff'); } });
    cue(st, 'whoosh'); cue(st + m, 'pop'); }

  { const st = cut(2), n = Wd('all', 2) - st, at = Math.max(0.3, Wd('pigment', 2) - st);
    add({ id: 'B03', at: st, cam: [540, 900], zoom: 0.08, note: 'blue eye beside brown eye, pigment counters 0 vs many',
      draw(lt, d, t) { bg(t);
        eye(290, 620, 0.6, { mel: 1 }); eye(790, 620, 0.6, { mel: 0 });
        tag('MELANIN', 290, 900, 54, eob(seg(lt, 0.15, 0.45)), P.brown, '#fff'); tag('MELANIN', 790, 900, 54, eob(seg(lt, 0.3, 0.6)), P.irisD, '#fff');
        tag('LOTS', 290, 1080, 90, eob(seg(lt, at, at + 0.3)), '#fff'); tag('NONE', 790, 1080, 90, eob(seg(lt, n, n + 0.3)), P.red, '#fff'); } });
    cue(st, 'whoosh'); cue(st + n, 'thud', { gain: 0.5 }); }

  { const st = cut(3), c = Wd('clear', 3) - st;
    add({ id: 'B04', at: st, cam: [540, 950], zoom: 0.07, note: 'cutaway appears: clear front layer over dark back layer',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0, 0.5)); ctx.save(); ctx.globalAlpha = k; cutaway(eo(seg(lt, c, c + 0.4))); ctx.restore();
        tag('CLEAR FRONT LAYER', 540, 690, 56, eob(seg(lt, c, c + 0.3)), P.cyan, P.navy); tag('DARK BACK', 540, 1320, 50, eob(seg(lt, 0.6, 0.9)), P.back, '#fff'); } });
    cue(st, 'whoosh'); cue(st + c, 'pop', { gain: 0.5 }); }

  { const st = cut(4), sc = Wd('scatters', 4) - st;
    add({ id: 'B05', at: st, cam: [540, 950], zoom: 0.07, note: 'white ray enters the clear layer and scatters',
      draw(lt, d, t) { bg(t); cutaway(0.5); const u = eo(seg(lt, 0.1, sc)); ray(200, 330, 470, CUT.ym - 120, u, P.white, 18); sun(150, 290, 55, t);
        if (lt > sc) for (let i = 0; i < 8; i++) { const a = -0.3 - i * 0.55, u2 = eo(seg(lt, sc + i * 0.04, sc + 0.6 + i * 0.04)); ray(470, CUT.ym - 120, 470 + Math.cos(a) * 330, CUT.ym - 120 + Math.sin(a) * 200, u2, 'rgba(255,255,255,0.7)', 8); }
        tag('LIGHT IN', 320, 560, 54, eob(seg(lt, 0.3, 0.6)), '#fff'); } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.6, gain: 0.4 }); cue(st + sc, 'pop', { gain: 0.5 }); }

  { const st = cut(5), b = Wd('blue', 5) - st;
    add({ id: 'B06', at: st, cam: [540, 950], zoom: 0.07, note: 'blue dots bounce back out, other colours sink into the dark back',
      draw(lt, d, t) { bg(t); cutaway(0.5, 0.0);
        const u = eo(seg(lt, 0, 0.4)); ray(200, 330, 470, CUT.ym - 120, u, P.white, 18);
        for (const [i, col] of [[0, P.red], [1, P.gold], [2, '#7DFF9A']]) { const u2 = eo(seg(lt, 0.3 + i * 0.1, 0.9 + i * 0.1)); ray(470, CUT.ym - 120, 470 + 60 * i + 40, CUT.y1 - 30, u2, col, 12); }
        scatter(lt, 26, eo(seg(lt, b - 0.3, b + 0.3)), 1);
        tag('BLUE BOUNCES BACK', 540, 620, 62, eob(seg(lt, b, b + 0.3)), P.cyan, P.navy); } });
    cue(st, 'whoosh'); cue(st + b, 'ding', { gain: 0.5 }); }

  { const st = cut(6), sk = Wd('sky', 6) - st;
    add({ id: 'B07', at: st, cam: [540, 950], zoom: 0.07, note: 'sky with sun above, mini eye cutaway below, same trick tag',
      draw(lt, d, t) { bg(t); const g = ctx.createLinearGradient(0, 300, 0, 950); g.addColorStop(0, '#2C7BE0'); g.addColorStop(1, '#9AD3FF'); rr(120, 300, 840, 650, 40); ctx.fillStyle = g; ctx.fill();
        sun(800, 450, 60, t); ctx.fillStyle = '#fff'; for (const [x, y] of [[300, 700], [520, 780]]) { ctx.beginPath(); ctx.ellipse(x, y, 110, 40, 0, 0, 7); ctx.ellipse(x + 70, y - 25, 70, 40, 0, 0, 7); ctx.fill(); }
        tag('SKY', 270, 380, 70, eob(seg(lt, 0.2, 0.5)), P.navy, '#fff');
        ctx.save(); ctx.translate(0, 330); ctx.scale(1, 0.85); cutaway(0.3); scatter(lt, 16, 0.9, 0.5); ctx.restore();
        tag('SAME TRICK', 540, 1390, 86, eob(seg(lt, sk, sk + 0.3)), P.gold, P.navy); } });
    cue(st, 'whoosh'); cue(st + sk, 'pop'); }

  { const st = cut(7), dk = Wd('dark', 7) - st;
    add({ id: 'B08', at: st, cam: [540, 950], zoom: 0.07, note: 'dark back layer lights up and is labelled',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, dk - 0.1, dk + 0.4)); cutaway(0.4, 0.5 * k);
        scatter(lt, 12, 0.7, 0.6); tag('DARK BACK LAYER', 540, 1340, 66, eob(seg(lt, dk, dk + 0.3)), P.back, '#fff'); tag('EVEN IN BLUE EYES', 540, 1450, 48, eob(seg(lt, dk + 0.3, dk + 0.6)), '#fff'); } });
    cue(st, 'whoosh'); cue(st + dk, 'pop', { gain: 0.5 }); }

  { const st = cut(8), pn = Wd('painted', 8) - st, lg = Math.max(pn + 0.4, Wd('light', 8) - st);
    add({ id: 'B09', at: st, cam: [540, 950], zoom: 0.07, note: 'paintbrush crossed out, then light bounce',
      draw(lt, d, t) { bg(t);
        if (lt < lg) { ctx.save(); ctx.translate(540, 820); ctx.rotate(-0.6); rr(-40, -260, 80, 420, 30); ctx.fillStyle = P.gold; ctx.fill(); rr(-55, 140, 110, 140, 20); ctx.fillStyle = P.iris; ctx.fill(); ctx.restore();
          ctx.save(); ctx.globalAlpha = eo(seg(lt, pn, pn + 0.3)); ctx.strokeStyle = P.red; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(280, 520); ctx.lineTo(800, 1120); ctx.moveTo(800, 520); ctx.lineTo(280, 1120); ctx.stroke(); ctx.restore(); }
        else { cutaway(0.6); ray(200, 330, 470, CUT.ym - 120, 1, P.white, 18); scatter(lt, 24, 1, 1); tag('LIGHT BOUNCING', 540, 620, 70, eob(seg(lt, lg, lg + 0.3)), P.cyan, P.navy); } } });
    cue(st, 'whoosh'); cue(st + pn, 'thud', { gain: 0.5 }); cue(st + lg, 'ding', { gain: 0.5 }); }

  { const st = cut(9);
    add({ id: 'B10', at: st, cam: [540, 900], zoom: 0.05, note: 'loop: giant blue eye again',
      draw(lt, d, t) { bg(t); eye(540, 760, 1.4, { look: Math.sin(lt * 1.6) * 0.5 }); tag('STRUCTURAL COLOUR', 540, 1180, 66, eob(seg(lt, 0.3, 0.6)), P.red, '#fff'); } });
    cue(st, 'whoosh'); cue(st + 0.3, 'hit', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
