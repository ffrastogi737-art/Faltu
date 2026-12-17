// WHY DO YOUR PALMS SWEAT WHEN YOU ARE NERVOUS: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', BLUE = '#6FA8DC', DROP = '#5BC0EB', GREEN = '#3E8E5A', ORG = '#F29B38', TISSUE = '#F2A6B8';
function drop(x, y, s, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(a, 1);
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(26, 0, 22, 14); ctx.arc(0, 14, 22, 0, Math.PI); ctx.quadraticCurveTo(-26, 0, 0, -34); ctx.closePath();
  ctx.fillStyle = DROP; ctx.fill(); ell(-8, 10, 5, 8, '#CFF1FF', 0.4); ctx.restore();
}
// open palm facing the viewer; origin = palm centre, s scale
function hand(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fing = [[-112, 210], [-38, 255], [38, 262], [112, 225]];
  for (const [fx, fh] of fing) rr(fx - 33, -150 - fh, 66, fh + 80, 33, C.skin);
  ctx.save(); ctx.translate(-150, 60); ctx.rotate(-0.9); rr(-34, -190, 68, 230, 34, C.skin); ctx.restore();
  rr(-165, -170, 330, 340, 100, C.skin);
  ctx.strokeStyle = C.skinShade; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-110, -20); ctx.quadraticCurveTo(0, 30, 110, -50); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-100, 50); ctx.quadraticCurveTo(0, 90, 90, 40); ctx.stroke();
  ctx.restore();
}
function palmDrops(x, y, s, t, n, a) {
  const pts = [[-90, -60], [10, -110], [90, -30], [-40, 20], [60, 70], [-110, 90], [20, 120], [110, -120]];
  for (let k = 0; k < Math.min(n, pts.length); k++) { const u = clamp(a * n - k, 0, 1); drop(x + pts[k][0] * s, y + (pts[k][1] + 18 * Math.sin(t * 3 + k)) * s, 0.9 * s * 1.2, u); }
}
// sweat gland cutaway: skin on top, coiled gland at the bottom, duct up to a pore; nerve zigzag from the top; act 0..1 drops rising
function gland(x, y, t, o) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.roundRect(-340, -330, 680, 700, 40); ctx.save(); ctx.clip();
  fillAll(TISSUE); ctx.fillStyle = C.skin; ctx.fillRect(-340, -330, 680, 120); ctx.fillStyle = C.skinShade; ctx.fillRect(-340, -222, 680, 12);
  ctx.strokeStyle = '#B5495F'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -330); ctx.lineTo(0, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 120); for (let k = 0; k < 6; k++) { ctx.quadraticCurveTo(70 * (k % 2 ? -1 : 1), 150 + k * 22, 0, 160 + k * 22); } ctx.stroke();
  ell(0, 220, 95, 85, '#E57A8A'); ctx.strokeStyle = '#B5495F'; ctx.lineWidth = 14; ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.moveTo(-60 + k * 5, 180 + k * 22); ctx.quadraticCurveTo(0, 150 + k * 22, 60 - k * 5, 190 + k * 22); } ctx.stroke();
  const nv = o.nerve ?? 0; if (nv > 0) { ctx.strokeStyle = C.yellow; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(220, -140); ctx.lineTo(210, -40); ctx.lineTo(260, 20); ctx.lineTo(180, 90); ctx.lineTo(150, 190); ctx.stroke(); ctx.globalAlpha = nv; circle(150 + 8 * Math.sin(t * 20), 190, 18, C.white); ctx.globalAlpha = 1; }
  const act = o.act ?? 0; for (let k = 0; k < 4; k++) { const u = ((t * 0.9 + k / 4) % 1); if (act > 0) drop(0, lerp(200, -300, u), 0.8, act * Math.sin(u * Math.PI) * 2); }
  ctx.restore(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-340, -330, 680, 700, 40); ctx.stroke(); ctx.restore();
}
function thermo(x, y, s, lvl, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-34, -260, 68, 440, 34, C.white); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-34, -260, 68, 440, 34); ctx.stroke();
  circle(0, 190, 60, C.white); ctx.beginPath(); ctx.arc(0, 190, 60, 0, TAU); ctx.stroke(); circle(0, 190, 44, col); rr(-14, lerp(150, -230, lvl), 28, lerp(40, 380, lvl), 14, col); ctx.restore();
}
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), pa = Wd('palms', 0) - st, nv = Wd('nervous', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'open palm, drops appear',
      draw(lt, d, t) { fillAll(C.bg); hand(540, 960, 1.15); palmDrops(540, 960, 1.15, t, 8, eo(seg(lt, nv - 0.2, nv + 1.2)));
        P('PALMS', 540, 300, 84, BLUE, C.white, on(lt, pa - 0.3)); if (lt > nv - 0.1) P('NERVOUS', 540, 430, 70, RED, C.white, on(lt, nv - 0.1)); } });
    cue(st, 'whoosh'); cue(st + pa, 'pop', { gain: 0.5 }); cue(st + nv, 'pop', { gain: 0.5 }); }

  { const st = cut(1), td = Wd('told', 1) - st, ns = Wd('nervous', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.07, note: 'hand, red X on told, nerve bolt',
      draw(lt, d, t) { fillAll(C.bg); hand(540, 960, 1.15); palmDrops(540, 960, 1.15, t, 8, 1);
        if (lt > td) K.redX(540, 900, lerp(2.4, 1.4, eo(seg(lt, td, td + 0.25))), 1);
        P('NOBODY TOLD THEM', 540, 300, 66, ORG, C.ink, on(lt, td - 0.2)); if (lt > ns - 0.1) P('YOUR NERVES DID', 540, 430, 64, C.yellow, C.ink, on(lt, ns - 0.1)); } });
    cue(st, 'whoosh'); cue(st + td, 'slam', { gain: 0.4 }); cue(st + ns, 'pop', { gain: 0.5 }); }

  { const st = cut(2), sr = Wd('stressed', 2) - st, fi = Wd('fight', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 860], zoom: 0.08, note: 'alarm sign shakes',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, sr - 0.2); const sh = lt > sr ? Math.sin(t * 28) * 8 : 0; ctx.save(); ctx.translate(540 + sh, 880); ctx.scale(Math.min(a, 1.1) * 2.6, Math.min(a, 1.1) * 2.6); K.warning(0, 0, 1); ctx.restore();
        P('STRESS ALARM', 540, 300, 72, RED, C.white, on(lt, sr - 0.1)); if (lt > fi - 0.2) P('FIGHT OR FLIGHT', 540, 430, 62, C.yellow, C.ink, on(lt, fi - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sr, 'alarm', { dur: 0.6, gain: 0.5 }); cue(st + fi, 'pop', { gain: 0.5 }); }

  { const st = cut(3), sg = Wd('signal', 3) - st, co = Wd('cool', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.07, note: 'nerve signals gland, cool thermometer',
      draw(lt, d, t) { fillAll(C.bg); gland(480, 930, t, { nerve: eo(seg(lt, sg - 0.1, sg + 0.4)), act: eo(seg(lt, sg + 0.3, sg + 1.0)) });
        if (lt > co - 0.2) { ctx.save(); ctx.globalAlpha = Math.min(on(lt, co - 0.2), 1); thermo(930, 1000, 0.7, 0.15, BLUE); ctx.restore(); }
        P('NERVES SIGNAL', 540, 300, 70, C.yellow, C.ink, on(lt, sg - 0.2)); if (lt > co - 0.2) P('COOL ROOM', 540, 430, 66, BLUE, C.white, on(lt, co - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sg, 'zip', { gain: 0.4 }); cue(st + co, 'pop', { gain: 0.5 }); }

  { const st = cut(4), pa = Wd('palms', 4) - st, so = Wd('soles', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.07, note: 'palm and sole covered in glands',
      draw(lt, d, t) { fillAll(C.bg); hand(300, 940, 0.8); ctx.save(); ctx.translate(790, 1000); ctx.rotate(0.15); rr(-120, -250, 240, 430, 110, C.skin); rr(-110, 120, 220, 130, 60, C.skin); for (let k = 0; k < 5; k++) circle(-100 + k * 50, -285 + Math.abs(k - 2) * 14, 28 - Math.abs(k - 2) * 3, C.skin); ctx.restore();
        const a = on(lt, pa); for (let k = 0; k < 40; k++) { const gx = 300 + (((k * 73) % 230) - 115) * 0.9, gy = 940 + (((k * 131) % 300) - 150) * 1.0; if (lt > pa + k * 0.03) circle(gx, gy, 8, DROP); }
        for (let k = 0; k < 30; k++) { const gx = 790 + (((k * 59) % 200) - 100), gy = 1000 + (((k * 97) % 360) - 200); if (lt > so + k * 0.03) circle(gx, gy, 8, DROP); }
        P('PALMS AND SOLES', 540, 300, 62, BLUE, C.white, on(lt, pa - 0.2)); if (lt > Wd('glands', 4) - st - 0.2) P('MOST GLANDS', 540, 430, 66, C.yellow, C.ink, on(lt, Wd('glands', 4) - st - 0.2)); } });
    cue(st, 'whoosh'); cue(st + pa, 'pop', { gain: 0.5 }); cue(st + so, 'pop', { gain: 0.5 }); }

  { const st = cut(5), sw = Wd('sweat', 5) - st, fs = Wd('first', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.07, note: 'palm drops first',
      draw(lt, d, t) { fillAll(C.bg); hand(540, 960, 1.15); palmDrops(540, 960, 1.15, t, 8, eo(seg(lt, sw - 0.2, sw + 0.8)));
        P('STRESS SWEAT', 540, 300, 74, DROP, C.ink, on(lt, sw - 0.2)); if (lt > fs - 0.2) P('SHOWS UP FIRST', 540, 430, 64, C.yellow, C.ink, on(lt, fs - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sw, 'plop', { gain: 0.5 }); cue(st + fs, 'pop', { gain: 0.5 }); }

  { const st = cut(6), df = Wd('different', 6) - st, cd = Wd('cooling', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.07, note: 'heat sweat vs stress sweat',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, df); ctx.save(); ctx.globalAlpha = Math.min(a, 1); thermo(260, 940, 0.95, 0.9, RED); ctx.translate(780, 900); ctx.scale(1.9, 1.9); K.warning(0, 0, 0.7); ctx.restore();
        ctx.save(); ctx.globalAlpha = Math.min(on(lt, cd - 0.1), 1); bigText('HEAT', 260, 1140, 90, RED, 0, 1); bigText('STRESS', 780, 1140, 90, ORG, 0, 1); ctx.restore();
        P('A DIFFERENT SWEAT', 540, 330, 66, C.yellow, C.ink, on(lt, df - 0.1)); if (lt > cd - 0.2) P('NOT FOR COOLING', 540, 460, 60, BLUE, C.white, on(lt, cd - 0.2)); } });
    cue(st, 'whoosh'); cue(st + df, 'pop', { gain: 0.5 }); cue(st + cd, 'pop', { gain: 0.5 }); }

  { const st = cut(7), gr = Wd('grip', 7) - st, on2 = Wd('only', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 880], zoom: 0.07, note: 'grip theory card',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, gr - 0.4); ctx.save(); ctx.translate(540, 880); ctx.scale(Math.min(a, 1.15), Math.min(a, 1.15)); rr(-420, -150, 840, 300, 40, C.yellow); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-420, -150, 840, 300, 40); ctx.stroke(); ctx.restore();
        bigText('GRIP', 540, 810, 100, C.white, 0, on(lt, gr - 0.3)); bigText('THEORY', 540, 950, 140, C.white, 0, on(lt, Wd('theory', 7) - st - 0.1));
        bigText('?', 150, 560 + Math.sin(t * 3) * 14, 200, C.yellow, -0.2, on(lt, on2)); bigText('?', 940, 1240 + Math.sin(t * 3 + 1) * 14, 200, C.yellow, 0.2, on(lt, on2));
        if (lt > on2 - 0.1) P('ONLY A THEORY', 540, 330, 66, ORG, C.ink, on(lt, on2 - 0.1)); } });
    cue(st, 'whoosh'); cue(st + gr, 'pop', { gain: 0.5 }); cue(st + on2, 'pop', { gain: 0.5 }); }

  { const st = cut(8), hn = Wd('hands', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('WHEN DO YOUR', 540, 300, 70, C.yellow, C.ink, on(lt, 0.1)); P('HANDS SWEAT?', 540, 430, 80, DROP, C.ink, on(lt, hn)); } });
    cue(st, 'whoosh'); cue(st + hn, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
