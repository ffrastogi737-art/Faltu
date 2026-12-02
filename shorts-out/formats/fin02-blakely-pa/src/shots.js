// HOW ONE BAKERY BURNED DOWN LONDON : the shot list (Paper Atlas example). Everything is cut paper.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

// ── set pieces for this story (cut paper) ──
const NIGHT = '#2F3550', NIGHT2 = '#262B42';
function nightPage(seed) { K.parchment(seed); ctx.save(); ctx.globalAlpha = 0.86; ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); for (let i = 0; i < 30; i++) circle(rnd(i + seed) * W, rnd(i + 40 + seed) * 900, 3 + rnd(i) * 3, '#E9DCBC'); }
/** a timber house: x = centre, y = ground, w, h; roof colour; burning 0..1 */
function house(x, y, w, h, wall = '#B68A5C', roof = '#7A4B33', win = 0) {
  cut(P_rr(x - w / 2, y - h, w, h, 4), wall, { shadow: 0.7, edge: 5 });
  cut(P_poly([[x - w / 2 - 18, y - h + 4], [x, y - h - w * 0.55], [x + w / 2 + 18, y - h + 4]]), roof, { shadow: 0.6, edge: 5 });
  ctx.strokeStyle = 'rgba(62,44,30,0.55)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h * 0.5); ctx.lineTo(x + w / 2, y - h * 0.5); ctx.moveTo(x, y - h); ctx.lineTo(x, y); ctx.stroke();
  for (const dx of [-0.25, 0.25]) { rr(x + dx * w - 22, y - h * 0.82, 44, 54, 4); ctx.fillStyle = win ? `rgba(242,190,90,${0.4 + 0.6 * win})` : '#3E2C1E'; ctx.fill(); }
}
/** paper flame: layered crimson / orange / gold, flickering */
function flame(x, y, s, t, seed = 0) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 + 0.08 * Math.sin(t * 9 + seed)));
  const f = (w, h, c) => cut(() => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 1.1, -h * 0.5, -w * 0.2 + Math.sin(t * 6 + seed) * 8, -h); ctx.quadraticCurveTo(w * 0.2, -h * 0.55, w * 0.5, -h * 0.75 + Math.sin(t * 7 + seed) * 6); ctx.quadraticCurveTo(w * 1.1, -h * 0.4, w, 0); ctx.closePath(); }, c, { shadow: 0.4, edge: 3 });
  f(70, 190, P.crimson); f(50, 140, '#E0782E'); f(28, 90, '#F2C14E'); ctx.restore();
}
function smoke(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); for (const [dx, dy, r] of [[-60, 0, 60], [0, -30, 75], [60, 0, 58], [0, 25, 60]]) { ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, TAU); } }, '#8F8578', { shadow: 0.4, edge: 4 }); ctx.restore(); }
function wind(t, y, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = P.edge; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = ((t * 420 + i * 300) % 1500) - 300, yy = y + i * 70; ctx.beginPath(); ctx.moveTo(x, yy); ctx.bezierCurveTo(x + 120, yy - 30, x + 200, yy + 30, x + 300, yy); ctx.arc(x + 300, yy - 26, 26, Math.PI / 2, -Math.PI * 0.9, true); ctx.stroke(); } ctx.restore(); }
function stPauls(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(P_rr(-200, -260, 400, 260, 4), P.stone); cut(P_rr(-90, -380, 180, 130, 4), P.stone); cut(() => { ctx.beginPath(); ctx.arc(0, -380, 110, Math.PI, TAU); ctx.closePath(); }, P.stoneDark); cut(P_rr(-12, -560, 24, 90, 4), P.stoneDark); for (let i = 0; i < 4; i++) { rr(-150 + i * 90, -200, 40, 120, 18); ctx.fillStyle = P.ink; ctx.fill(); } ctx.restore(); }
function oven(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); ctx.moveTo(-230, 0); ctx.lineTo(-230, -200); ctx.arc(0, -200, 230, Math.PI, TAU); ctx.lineTo(230, 0); ctx.closePath(); }, '#9C6B48'); cut(() => { ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-110, -120); ctx.arc(0, -120, 110, Math.PI, TAU); ctx.lineTo(110, 0); ctx.closePath(); }, '#1F140C', { shadow: 0, edge: 3 }); for (let i = 0; i < 7; i++) circle(-60 + i * 20, -18 - (i % 2) * 10, 12 + Math.sin(t * 5 + i) * 3, i % 2 ? '#E0782E' : '#F2C14E'); ctx.restore(); }
/** a simplified old London: the Thames, the city wall area, fire spreading with p 0..1 from Pudding Lane */
function londonMap(p, t) {
  K.parchment(4);
  cut(() => { ctx.beginPath(); ctx.moveTo(-300, 1180); ctx.bezierCurveTo(200, 1080, 500, 1240, 800, 1150); ctx.bezierCurveTo(950, 1110, 1100, 1160, 1400, 1120); ctx.lineTo(1400, 1340); ctx.bezierCurveTo(1000, 1360, 800, 1350, 500, 1420); ctx.bezierCurveTo(200, 1460, 0, 1380, -300, 1400); ctx.closePath(); }, P.sea, { shadow: 0.5, edge: 5 });
  K.label('RIVER THAMES', 540, 1310, 40);
  const city = [[140, 1130], [180, 720], [420, 560], [760, 600], [930, 820], [900, 1090], [600, 1170], [300, 1150]];
  P_poly(city)(); ctx.setLineDash([16, 12]); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]); K.label('THE CITY', 520, 640, 44);
  for (let i = 0; i < 120; i++) { const x = 190 + rnd(i) * 700, y = 640 + rnd(i + 50) * 480; const d = Math.hypot(x - 700, y - 1100) / 700; if (d > p * 1.15) continue; rr(x - 14, y - 14, 28, 28, 4); ctx.fillStyle = d > p * 0.8 ? '#E0782E' : P.crimson; ctx.fill(); }
  circle(700, 1100, 14, P.ink); K.slip('PUDDING LANE', 760, 1040, 1, 0.02, 30);
}


// ── Blakely story set pieces ──
function sack(x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); ctx.moveTo(-150, 0); ctx.bezierCurveTo(-260, -150, -120, -250, -60, -300); ctx.lineTo(60, -300); ctx.bezierCurveTo(120, -250, 260, -150, 150, 0); ctx.closePath(); }, '#B69864'); cut(P_rr(-70, -330, 140, 50, 12), '#8E7344'); K.label('$', 0, -130, 150, P.ink); ctx.restore(); }
function bills(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(0, -i * 46); ctx.rotate((i - 1.5) * 0.04); cut(P_rr(-210, -60, 420, 120, 10), i % 2 ? '#8FB58A' : '#A6C79F'); circle(0, 0, 34, '#E9DCBC'); ctx.restore(); } ctx.restore(); }
function fax(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(P_rr(-200, -140, 400, 160, 18), '#CFC6B2'); cut(P_rr(-150, -250, 300, 120, 8), '#F2EAD3'); cut(P_rr(-120, -70, 240, 50, 8), '#6F6A5E'); const p = (t * 0.6) % 1; cut(P_rr(-90, -20 - 130 * (1 - p), 180, 130 * p + 20, 4), '#FFFFFF', { shadow: 0.3, edge: 3 }); ctx.restore(); }
function leg(x, y, s, cutP) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); ctx.moveTo(-70, -420); ctx.lineTo(70, -420); ctx.lineTo(60, 0); ctx.lineTo(-60, 0); ctx.closePath(); }, '#C9A27A');
  const foot = () => { ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.lineTo(120, 40); ctx.quadraticCurveTo(110, 90, 40, 90); ctx.lineTo(-90, 90); ctx.closePath(); };
  ctx.save(); ctx.translate(0, cutP * 260); ctx.rotate(cutP * 0.5); ctx.globalAlpha = 1 - 0.5 * cutP; cut(foot, '#C9A27A'); ctx.restore();
  ctx.setLineDash([14, 10]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(110, 0); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
function scissors(x, y, s, open) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const k of [-1, 1]) { ctx.save(); ctx.rotate(k * (0.12 + 0.3 * open)); cut(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-24, -230); ctx.lineTo(24, -230); ctx.closePath(); }, '#B7B7B7', { shadow: 0.5, edge: 4 }); cut(P_circ(k * 34, 70, 36), '#C0392B'); ctx.restore(); } ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const day = (n) => { K.parchment(n); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 1100); };
  const ground = () => cut(P_rr(-300, 1450, W + 600, 800, 0), P.sepia, { shadow: 0, edge: 0 });
  // 1 fax machine + savings
  { const st = 0, fv = Wd('five', 0) - st;
    add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0.08, note: 'fax machine, then $5,000 sack', draw(lt, d, t) { day(1); ground(); fax(360, 1400, 1.2, t); K.ribbon('FAX SALES', 540, 340, eob(seg(lt, 0.1, 0.5)), 90);
      if (lt > fv - 0.3) { sack(780, 1440, 1.0 * eob(seg(lt, fv - 0.3, fv + 0.1))); K.slip('$5,000 SAVED', 540, 700, eob(seg(lt, fv, fv + 0.3)), 0.03, 70); } } });
    cue(0.1, 'whoosh'); cue(fv, 'pop'); }
  // 2 Sara
  { const st = cut_(1), nm = Wd('Sara', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.1, note: 'a figure, name slip', draw(lt, d, t) { day(2); ground(); K.figure({ x: 540, y: 1450, h: 700, role: 'worker', dir: 1 }); K.slip('SARA BLAKELY', 540, 360, lt > nm ? eob(seg(lt, nm, nm + 0.3)) : 0, -0.02, 76);
      const q = lt > d * 0.6 ? eob(seg(lt, d * 0.6, d * 0.6 + 0.3)) : 0; K.slip('ONE STRANGE IDEA', 540, 520, q, 0.02, 56); } });
    cue(st, 'whoosh'); cue(st + nm, 'pop'); cue(st + 1.8, 'sparkle', { dur: 0.6 }); }
  // 3 cut the feet
  { const st = cut_(2), cw = Wd('cut', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.1, note: 'pantyhose legs, scissors cut the feet', draw(lt, d, t) { day(3); ground(); const p = lt > cw ? eob(seg(lt, cw, cw + 0.6)) : 0;
      leg(400, 1280, 1.0, p); leg(680, 1280, 1.0, p); scissors(540, 880 - 30 * Math.sin(t * 6), 1, 0.5 + 0.5 * Math.sin(t * 8) * (lt > cw - 0.3 && p < 1 ? 1 : 0)); K.slip('PANTYHOSE', 540, 330, eob(seg(lt, 0.1, 0.4)), -0.03, 70); } });
    cue(st, 'whoosh'); cue(st + cw, 'slam', { gain: 0.5 }); }
  // 4 two years then launch
  { const st = cut_(3), lc = Wd('Spanx', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.08, note: 'timeline: 2 years building, 2000 launch', draw(lt, d, t) { day(4); ground(); K.timeline(['BUILD', '2000'], 540, 760, 760, eio(seg(lt, 0.2, lc)), lt > lc ? 1 : 0);
      K.ribbon('2000', 540, 340, lt > lc ? eob(seg(lt, lc, lc + 0.4)) : 0, 100); cut(P_rr(300, 1150, 480, 260, 14), P.crimson); K.label('SPANX', 540, 1280, 90, '#F5EBD0'); } });
    cue(st, 'whoosh'); cue(st + lc, 'pop'); }
  // 5 2012 Forbes
  { const st = cut_(4), fb = Wd('Forbes', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.1, note: '2012 ribbon, Forbes slip, seal', draw(lt, d, t) { day(5); ground(); K.ribbon('2012', 540, 330, eob(seg(lt, 0.1, 0.5)), 110);
      K.figure({ x: 540, y: 1450, h: 620, role: 'queen', dir: 1 }); K.slip('FORBES: YOUNGEST SELF-MADE', 540, 600, lt > fb ? eob(seg(lt, fb, fb + 0.3)) : 0, 0.02, 48); K.slip('FEMALE BILLIONAIRE', 540, 680, lt > fb ? eob(seg(lt, fb + 0.1, fb + 0.4)) : 0, -0.02, 54); } });
    cue(st, 'whoosh'); cue(st + fb, 'pop'); }
  // 6 2021 Blackstone
  { const st = cut_(5), bs = Wd('Blackstone', 5) - st, bn = Wd('dollar', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.1, note: '2021 ribbon, majority stake, $1.2 billion seal', draw(lt, d, t) { day(6); ground(); K.ribbon('2021', 540, 330, eob(seg(lt, 0.1, 0.5)), 110);
      K.slip('BLACKSTONE', 540, 620, lt > bs ? eob(seg(lt, bs, bs + 0.3)) : 0, -0.02, 66); K.slip('MAJORITY STAKE', 540, 740, lt > bs + 0.4 ? eob(seg(lt, bs + 0.4, bs + 0.7)) : 0, 0.02, 54);
      bills(540, 1330, 1.1); K.seal(540, 980, lt > bn - 0.7 ? eob(seg(lt, bn - 0.7, bn - 0.4)) * 1.3 : 0, '$'); K.slip('$1.2 BILLION VALUATION', 540, 1180, lt > bn - 0.7 ? eob(seg(lt, bn - 0.7, bn - 0.4)) : 0, 0.02, 52); } });
    cue(st, 'whoosh'); cue(st + bs, 'pop'); cue(st + bn - 0.7, 'slam', { gain: 0.6 }); cue(st + bn, 'sparkle', { dur: 1 }); }
  // 7 lesson
  { const st = cut_(6), yr = Wd('years', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.08, note: 'not get rich quick, years, one real problem', draw(lt, d, t) { day(7); ground();
      K.slip('NOT GET RICH QUICK', 540, 420, eob(seg(lt, 0.1, 0.4)), -0.03, 64); cut(P_rr(180, 380, 720, 18, 9), P.crimson, { shadow: 0, edge: 0 });
      K.timeline(['YEAR 1', 'YEAR 5', 'YEAR 12'], 540, 800, 780, eio(seg(lt, yr - 0.2, yr + 1.2)), -1); K.slip('ONE REAL PROBLEM', 540, 1180, lt > d * 0.7 ? eob(seg(lt, d * 0.7, d * 0.7 + 0.3)) : 0, 0.02, 64); } });
    cue(st, 'whoosh'); cue(st + yr, 'pop'); }
  // 8 outro question
  { const st = cut_(7);
    add({ id: 'S08', at: st, cam: [540, 1000], zoom: 0.08, note: 'which founder next', draw(lt, d, t) { day(8); ground(); K.seal(540, 760, eob(seg(lt, 0.1, 0.5)) * 1.5, '?'); K.slip('WHICH FOUNDER NEXT?', 540, 1180, eob(seg(lt, 0.4, 0.7)), -0.02, 62); K.slip('COMMENT BELOW', 540, 1300, eob(seg(lt, 0.8, 1.1)), 0.02, 56); } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop'); }
  return { shots: S, cues: CUES };
}
