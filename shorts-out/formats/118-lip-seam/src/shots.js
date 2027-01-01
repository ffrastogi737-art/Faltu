// 118 · THE DENT ABOVE YOUR LIP: plush toy look (physics-toybox). Mint world, soft stitched lumps, spring motion.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { mint: '#8EDDC9', mint2: '#A6E8D6', skin: '#F7BC9C', skinD: '#E79E80', coral: '#FF9A86', rose: '#FF8DB0', sun: '#FFCB7E', plum: '#7A2E52', ink: '#3A2340', white: '#FFFFFF', yel: '#FFE066' };

function bg(t) {
  ctx.fillStyle = P.mint; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(((i * 330 + t * 14) % 1500) - 200, 200 + (i * 290) % 1500, 120 + (i % 3) * 50, 0, 7); ctx.fillStyle = P.mint2; ctx.fill(); }
}
// soft plush lump: shadow, body, highlight, stitched dashes
function lump(x, y, rx, ry, rot, col, sq = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1 + sq, 1 - sq * 0.8);
  ctx.beginPath(); ctx.ellipse(0, 22, rx, ry, 0, 0, 7); ctx.fillStyle = 'rgba(60,30,60,0.22)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-rx * 0.3, -ry * 0.45, rx * 0.32, ry * 0.16, -0.5, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  ctx.setLineDash([16, 14]); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(0, 0, rx - 22, ry - 22, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
function finger(x, y, ang = -2.2, press = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rr(-40, -44, 330, 88, 44); ctx.fillStyle = P.skinD; ctx.fill();
  rr(-46, -48, 120, 92, 46); ctx.fillStyle = P.skin; ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, -4, 16, 24, 0, 0, 7); ctx.fillStyle = '#FFE3D3'; ctx.fill();
  ctx.restore();
}
function ring(x, y, r, a, col = P.yel) { ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function pill(text, x, y, size, sc = 1, bgc = P.ink, fg = P.white) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.75); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
// whole plush face. o: dent 0..1 highlight, blink, mood
function face(cx, cy, s, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  lump(0, 0, 390, 470, 0, P.skin);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 250, 150, 70, 0, 7); ctx.fillStyle = 'rgba(255,130,150,0.45)'; ctx.fill(); }
  const blink = o.blink ?? 0;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 150, -120, 34, 44 * (1 - blink * 0.9), 0, 0, 7); ctx.fillStyle = P.ink; ctx.fill(); ctx.beginPath(); ctx.arc(sd * 150 - 9, -134, 10, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, 70, 66, 50, 0, 0, 7); ctx.fillStyle = P.skinD; ctx.fill();            // nose
  const m = o.mouth ?? 0;                                                                                  // mouth (0 smile .. 1 open)
  ctx.beginPath(); ctx.ellipse(0, 250, 110, 26 + m * 50, 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 226, 120, 22, 0, Math.PI, 0); ctx.fillStyle = P.coral; ctx.fill();
  // the dent between nose and lip + its two ridges
  const d = o.dent ?? 0;
  ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = P.skinD;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 34, 125); ctx.lineTo(sd * 24, 200); ctx.stroke(); }
  rr(-14, 128, 28, 74, 14); ctx.fillStyle = P.skinD; ctx.fill();
  if (d > 0) { ring(0, 165, 60 + 22 * Math.sin(o.ph ?? 0), d); ctx.globalAlpha = d; for (const sd of [-1, 1]) { ctx.lineWidth = 12; ctx.strokeStyle = P.yel; ctx.beginPath(); ctx.moveTo(sd * 34, 125); ctx.lineTo(sd * 24, 200); ctx.stroke(); } ctx.globalAlpha = 1; }
  ctx.restore();
}

export function buildShots() {
  CAP.y = 1470; CAP.size = 135;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const mid = (st, en) => (st + en) / 2;

  // 1 · HOOK: a finger touches the dent
  { const st = cut(0), en = cut(1), touch = Wd('dent', 0) - st;
    add({ id: 'P01', at: st, cam: [540, 860], zoom: 0.1, note: 'plush face, finger touches the dent, ring',
      draw(lt, d, t) { bg(t); const hit = clamp((lt - touch) * 4);
        face(540, 820, 1.08, { dent: lt > touch ? 1 : 0, ph: lt * 9, mouth: 0.1 + 0.1 * Math.sin(lt * 3), blink: Math.max(0, Math.sin(lt * 5) - 0.85) * 6 });
        const k = eo(seg(lt, 0, touch + 0.05)); finger(lerp(1350, 552, k), lerp(1600, 1008, k), 0.95 + 0.08 * Math.sin(lt * 6) * hit);
        pill('THE DENT', 800, 1080, 60, eob(seg(lt, touch, touch + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + touch, 'pop'); }

  // 2 · face is NOT one piece: it breaks into three lumps
  { const st = cut(1), en = cut(2), brk = Wd('piece', 1) - st - 0.3;
    add({ id: 'P02', at: st, cam: [540, 860], zoom: 0.08, note: 'face pops apart into three lumps',
      draw(lt, d, t) { bg(t); const k = eob(seg(lt, brk, brk + 0.6));
        if (k < 0.05) face(540, 820, 1.08 - 0.05 * Math.sin(lt * 5), { mouth: 0.1 });
        else { const sh = Math.sin(lt * 9) * 6 * (1 - k);
          lump(540, 820 + 40 * k, 150, 230, 0, P.sun, 0.02 * Math.sin(lt * 7));
          lump(540 - 300 * k, 840, 160, 250, -0.3 * k, P.coral); lump(540 + 300 * k, 840, 160, 250, 0.3 * k, P.rose);
          ctx.beginPath(); ctx.ellipse(540, 1040, 150 * k, 50 * k, 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill(); }
      } });
    cue(st, 'whoosh'); cue(st + brk + 0.05, 'pop'); cue(st + brk + 0.2, 'boing', { gain: 0.5 }); }

  // 3 · lumps floating around a mouth
  { const st = cut(2), lump3 = Wd('lumps', 2) - st;
    add({ id: 'P03', at: st, cam: [540, 880], zoom: 0.08, note: 'three lumps bob around a mouth',
      draw(lt, d, t) { bg(t);
        ctx.beginPath(); ctx.ellipse(540, 1040, 210, 90 + 10 * Math.sin(lt * 4), 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill();
        lump(540, 790 + 14 * Math.sin(lt * 3), 150, 230, 0, P.sun); lump(200, 860 + 18 * Math.sin(lt * 3 + 1), 150, 240, -0.3, P.coral); lump(880, 860 + 18 * Math.sin(lt * 3 + 2), 150, 240, 0.3, P.rose);
        pill('LUMP', 200, 560, 54, eob(seg(lt, lump3, lump3 + 0.3)), P.coral); pill('LUMP', 880, 560, 54, eob(seg(lt, lump3 + 0.15, lump3 + 0.45)), P.rose); pill('LUMP', 540, 470, 54, eob(seg(lt, lump3 + 0.3, lump3 + 0.6)), P.sun, P.ink);
      } });
    cue(st, 'whoosh'); cue(st + lump3, 'pop'); cue(st + lump3 + 0.3, 'pop', { gain: 0.5 }); }

  // 3b · nose, cheeks, lip all began as lumps
  { const st = cut(3), nz = Wd('nose', 3) - st, ck = Wd('cheeks', 3) - st, lp = Wd('lip', 3) - st;
    add({ id: 'P03b', at: st, cam: [540, 880], zoom: 0.08, note: 'lumps get labels nose / cheek / lip',
      draw(lt, d, t) { bg(t);
        ctx.beginPath(); ctx.ellipse(540, 1040, 210, 90, 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill();
        lump(540, 790 + 10 * Math.sin(lt * 3), 150, 230, 0, P.sun, lt > nz ? 0.03 * Math.sin((lt - nz) * 20) * Math.exp(-(lt - nz) * 3) : 0);
        lump(200, 860, 150, 240, -0.3, P.coral, lt > ck ? 0.03 * Math.sin((lt - ck) * 20) * Math.exp(-(lt - ck) * 3) : 0); lump(880, 860, 150, 240, 0.3, P.rose, lt > ck ? 0.03 * Math.sin((lt - ck) * 20) * Math.exp(-(lt - ck) * 3) : 0);
        pill('NOSE', 540, 500, 60, eob(seg(lt, nz, nz + 0.3)), P.sun, P.ink); pill('CHEEK', 200, 560, 60, eob(seg(lt, ck, ck + 0.3)), P.coral); pill('CHEEK', 880, 560, 60, eob(seg(lt, ck + 0.1, ck + 0.4)), P.rose);
        pill('UPPER LIP', 540, 1220, 60, eob(seg(lt, lp, lp + 0.3)), P.plum);
      } });
    cue(st, 'whoosh'); cue(st + nz, 'pop', { gain: 0.5 }); cue(st + ck, 'pop', { gain: 0.5 }); cue(st + lp, 'pop', { gain: 0.5 }); }

  // 4 · side lumps slide toward the middle
  { const st = cut(4), go = Wd('grew', 4) - st - 0.2;
    add({ id: 'P04', at: st, cam: [540, 880], zoom: 0.06, note: 'side lumps slide in with spring',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, go, d - 0.05)), b = Math.sin(lt * 12) * 0.03 * (1 - k);
        ctx.beginPath(); ctx.ellipse(540, 1040, 210, 90, 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill();
        lump(540, 790, 150, 230, 0, P.sun);
        lump(lerp(200, 400, k), lerp(860, 840, k), 150, 240, lerp(-0.3, -0.12, k), P.coral, b); lump(lerp(880, 680, k), lerp(860, 840, k), 150, 240, lerp(0.3, 0.12, k), P.rose, b);
        for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = P.white; ctx.lineWidth = 12; ctx.lineCap = 'round'; const x0 = 540 + sd * lerp(430, 270, k), y0 = 1280;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - sd * 90, y0); ctx.moveTo(x0 - sd * 50, y0 - 36); ctx.lineTo(x0 - sd * 90, y0); ctx.lineTo(x0 - sd * 50, y0 + 36); ctx.stroke(); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + go, 'slide', { dur: 1.0, gain: 0.5 }); }

  // 5 · they fuse with the centre lump: colour melts to one skin tone
  { const st = cut(5), fuse = Wd('fused', 5) - st;
    add({ id: 'P05', at: st, cam: [540, 860], zoom: 0.1, note: 'lumps press into the centre lump and turn skin colour',
      draw(lt, d, t) { bg(t); const k = eio(seg(lt, fuse - 0.2, fuse + 0.8)), sq = Math.exp(-(lt - fuse) * 4) * Math.sin((lt - fuse) * 30) * 0.05 * (lt > fuse ? 1 : 0);
        const mix = (c, k2) => k2 < 0.5 ? c : P.skin;
        ctx.beginPath(); ctx.ellipse(540, 1040, 210, 90, 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill();
        lump(540, 790, 150, 230, 0, k > 0.55 ? P.skin : P.sun, sq);
        lump(lerp(400, 420, k), 840, 150, 240, -0.12, k > 0.55 ? P.skin : P.coral, sq); lump(lerp(680, 660, k), 840, 150, 240, 0.12, k > 0.55 ? P.skin : P.rose, sq);
        if (k > 0.55) { ctx.save(); ctx.setLineDash([14, 14]); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(200,120,100,0.8)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + sd * 120, 620); ctx.lineTo(540 + sd * 110, 930); ctx.stroke(); } ctx.restore(); }
        if (lt > fuse && lt < fuse + 0.7) ring(540, 840, 120 + 300 * (lt - fuse), 1 - (lt - fuse) / 0.7, P.white);
      } });
    cue(st, 'whoosh'); cue(st + fuse, 'thud', { gain: 0.6 }); cue(st + fuse + 0.1, 'boing', { gain: 0.5 }); }

  // 5b · pressed shut like dough: a finger runs along the seam
  { const st = cut(6), pr = Wd('pressed', 6) - st;
    add({ id: 'P05b', at: st, cam: [540, 860], zoom: 0.08, note: 'finger presses the seam shut, zip line runs down',
      draw(lt, d, t) { bg(t); const z = eo(seg(lt, pr - 0.2, pr + 0.8));
        ctx.beginPath(); ctx.ellipse(540, 1040, 210, 90, 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill();
        lump(540, 790, 150, 230, 0, P.skin); lump(420, 840, 150, 240, -0.12, P.skin); lump(660, 840, 150, 240, 0.12, P.skin);
        ctx.save(); ctx.setLineDash([14, 14]); ctx.lineWidth = 10; ctx.strokeStyle = P.coral; ctx.lineCap = 'round';
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + sd * 120, 620); ctx.lineTo(540 + sd * 120 + sd * -10 * z, lerp(620, 930, z)); ctx.stroke(); } ctx.restore();
        finger(lerp(300, 540 + 120, 1) , lerp(560, 620, 1) + 310 * z, -1.2 + 0.1 * Math.sin(lt * 8), 0);
      } });
    cue(st, 'whoosh'); cue(st + pr, 'slide', { dur: 0.8, gain: 0.5 }); cue(st + pr + 0.8, 'pop', { gain: 0.5 }); }

  // 6 · the dent + ridges mark the join
  { const st = cut(7), ridge = Wd('ridges', 7) - st, mark = Wd('mark', 7) - st;
    add({ id: 'P06', at: st, cam: [540, 880], zoom: 0.3, note: 'plush face zooms to the dent, ridges light up',
      draw(lt, d, t) { bg(t); face(540, 820, 1.08, { dent: clamp((lt - 0.15) * 4), ph: lt * 8 });
        pill('RIDGE', 250, 1010, 50, eob(seg(lt, ridge - 0.1, ridge + 0.2)), P.ink); pill('DENT', 830, 1010, 50, eob(seg(lt, 0.3, 0.6)), P.ink);
        pill('THE JOIN', 540, 1420, 64, eob(seg(lt, mark, mark + 0.3)), P.yel, P.ink);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'ding', { gain: 0.5 }); }

  // 7 · unfinished join = cleft (toy gap)
  { const st = cut(8), gap = Wd('cleft', 8) - st;
    add({ id: 'P07', at: st, cam: [540, 880], zoom: 0.06, note: 'toy lumps, one side stops short, gap shown, then closes',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0, 0.5)), open = lt > gap - 0.6 ? 1 : 0, g = 70 * open * eo(seg(lt, gap - 0.6, gap - 0.2));
        ctx.beginPath(); ctx.ellipse(540, 1040, 210, 90, 0, 0, 7); ctx.fillStyle = P.plum; ctx.fill();
        lump(540, 790, 150, 230, 0, P.skin); lump(420, 840, 150, 240, -0.12, P.skin); lump(660 + g, 840 + g * 0.2, 150, 240, 0.12 + g * 0.002, P.skin);
        if (g > 5) { ctx.save(); ctx.globalAlpha = eo(seg(lt, gap - 0.4, gap)); ctx.fillStyle = P.mint; ctx.beginPath(); ctx.moveTo(760, 650); ctx.lineTo(760 + g * 0.6, 930); ctx.lineTo(730, 930); ctx.closePath(); ctx.fill(); ctx.restore(); }
        pill('NOT FINISHED', 540, 400, 58, eob(seg(lt, gap - 0.3, gap)), P.coral);
      } });
    cue(st, 'whoosh'); cue(st + gap - 0.3, 'pop', { gain: 0.5 }); }

  // 8 · everyone: a row of faces, all with the dent
  { const st = cut(9), tot = T.dur - st;
    add({ id: 'P08', at: st, cam: [540, 860], zoom: 0.05, note: 'five plush faces bounce in, dent glows on each',
      draw(lt, d, t) { bg(t);
        const cols = [[P.skin, 270, 560], [P.skin, 810, 560], [P.skin, 540, 1020], [P.skin, 200, 1180], [P.skin, 880, 1180]];
        cols.forEach(([c, x, y], i) => { const k = eob(seg(lt, i * 0.18, i * 0.18 + 0.35)); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * (i === 2 ? 0.52 : 0.4), k * (i === 2 ? 0.52 : 0.4)); face(0, 0, 1, { dent: 1, ph: lt * 8 + i, mouth: 0.05 + 0.05 * Math.sin(lt * 4 + i), blink: Math.max(0, Math.sin(lt * 3 + i) - 0.9) * 8 }); ctx.restore(); cue; });
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 5; i++) cue(st + i * 0.18 + 0.15, 'pop', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
