// WHY FOOD TASTES BLAND WITH A COLD: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const RED = '#D62839', CYAN = '#4FD1E8', ORG = '#F29B38', PINK = '#E57A8A';
const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = f; ctx.fill(); };
// side-view head: x,y centre; nose points right
function head(x, y, s, blocked = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 300, 360, C.skin); ctx.beginPath(); ctx.moveTo(280, -20); ctx.lineTo(380, 60); ctx.lineTo(280, 100); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  circle(150, -90, 22, C.ink); ctx.lineWidth = 12; ctx.strokeStyle = '#B5473F'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(190, 180); ctx.lineTo(300, 180); ctx.stroke();
  if (blocked) { circle(330, 85, 26, '#9BC96B'); } ctx.restore(); }
function tongue(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 150, 70, PINK); for (let k = 0; k < 7; k++) circle(-90 + k * 30, -30, 8, '#C95F6F'); ctx.restore(); }
function aroma(t, u, a) { const pts = [[210, 180], [120, 60], [180, -60], [330, 80]]; const k = u * 3, i = Math.min(2, Math.floor(k)), f = k - i; const x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f); ctx.save(); ctx.globalAlpha = a; circle(x, y, 20, '#FFB84D'); ctx.restore(); return [x, y]; }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);
  const stream = (lt, t, s, ox, oy, a = 1) => { for (let k = 0; k < 6; k++) { const u = ((t * 0.5 + k / 6) % 1); ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); aroma(t, u, a * Math.sin(u * Math.PI)); ctx.restore(); } };

  { const st = cut(0), bl = Wd('bland', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'sick head, food',
      draw(lt, d, t) { fillAll(C.bg); head(480, 960, 1.35, 1); P('FOOD TASTES BLAND', 540, 270, 62, C.yellow, C.ink, on(lt, 0.1)); P('WITH A COLD?', 540, 400, 70, RED, C.white, on(lt, bl + 0.3)); } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.5 }); }

  { const st = cut(1), fi = Wd('fine', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'tongue fine',
      draw(lt, d, t) { fillAll(C.bg); tongue(540, 960, 3.0); P('YOUR TONGUE', 540, 270, 70, PINK, C.ink, on(lt, 0.1)); P('IS FINE', 540, 400, 76, C.yellow, C.ink, on(lt, fi - 0.2)); } });
    cue(st, 'whoosh'); cue(st + fi, 'ding', { gain: 0.4 }); }

  { const st = cut(2), so = Wd('sour', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.08, note: 'four basic tastes',
      draw(lt, d, t) { fillAll(C.bg); const T4 = [['SWEET', '#FF8FB1'], ['SALTY', '#8FB8FF'], ['SOUR', '#C8E04A'], ['BITTER', '#9A7B5B']]; T4.forEach((e, k) => { const a = on(lt, 0.2 + k * 0.45); ctx.save(); ctx.globalAlpha = Math.min(1, a); P(e[0], 540, 600 + k * 150, 80, e[1], C.ink, 1); ctx.restore(); });
        P('ONLY BASICS', 540, 270, 70, ORG, C.ink, on(lt, 0.1)); } });
    cue(st, 'whoosh'); cue(st + so, 'pop', { gain: 0.5 }); }

  { const st = cut(3), sm = Wd('smell', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'flavor = smell',
      draw(lt, d, t) { fillAll(C.bg); bigText('FLAVOR', 540, 800, 190, C.ink, 0, 1); bigText('= SMELL', 540, 1030, 190, RED, 0, on(lt, sm - 0.2)); 
        P('MOST FLAVOR', 540, 270, 70, C.yellow, C.ink, on(lt, 0.1)); P('IS SMELL', 540, 400, 76, RED, C.white, on(lt, sm - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sm, 'slam', { gain: 0.35 }); }

  { const st = cut(4), tr = Wd('travel', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.08, note: 'aroma path mouth to nose',
      draw(lt, d, t) { fillAll(C.bg); head(480, 960, 1.35, 0); stream(lt, t, 1.35, 480, 960, on(lt, 0.3)); P('AROMAS TRAVEL', 540, 270, 64, ORG, C.ink, on(lt, 0.1)); P('MOUTH TO NOSE', 540, 400, 66, C.yellow, C.ink, on(lt, tr + 0.3)); } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.5 }); }

  { const st = cut(5), bk = Wd('blocks', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'blocked path',
      draw(lt, d, t) { fillAll(C.bg); head(480, 960, 1.35, 1); const bl = on(lt, bk - 0.1); stream(lt, t, 1.35, 480, 960, 1 - bl); K.redX(830, 1080, 0.8, bl); P('A COLD BLOCKS', 540, 270, 64, RED, C.white, on(lt, 0.1)); P('THE PATH', 540, 400, 72, C.yellow, C.ink, on(lt, bk + 0.2)); } });
    cue(st, 'whoosh'); cue(st + bk, 'plop', { gain: 0.5 }); }

  { const st = cut(6), pn = Wd('pinch', 6) - st, jb = Wd('jellybean', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.08, note: 'jellybean',
      draw(lt, d, t) { fillAll(C.bg); head(480, 980, 1.3, 0); ctx.save(); ctx.translate(820, 1040); ctx.rotate(-0.4); ell(0, 0, 60, 36, '#FF5E7A'); ctx.restore(); circle(850, 1020, 14, '#FFD1DC');
        P('PINCH YOUR NOSE', 540, 270, 62, ORG, C.ink, on(lt, 0.1)); P('EAT A JELLYBEAN', 540, 400, 60, C.yellow, C.ink, on(lt, jb - 0.3)); } });
    cue(st, 'whoosh'); cue(st + pn, 'pop', { gain: 0.5 }); cue(st + jb, 'ding', { gain: 0.4 }); }

  { const st = cut(7), sw = Wd('sweet', 7) - st, lg = Wd('let', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.08, note: 'only sweet until let go',
      draw(lt, d, t) { fillAll(C.bg); head(480, 980, 1.3, 0); const open = lt > lg ? 1 : 0; stream(lt, t, 1.3, 480, 980, open * on(lt, lg)); if (!open) bigText('SWEET', 540, 640, 120, '#FF8FB1', 0, on(lt, sw - 0.2)); else bigText('FLAVOR!', 540, 640, 130, RED, 0, on(lt, lg));
        P('ONLY SWEET', 540, 270, 70, '#FF8FB1', C.ink, on(lt, 0.1)); P('UNTIL YOU LET GO', 540, 400, 58, RED, C.white, on(lt, lg - 0.5)); } });
    cue(st, 'whoosh'); cue(st + lg, 'ding', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
