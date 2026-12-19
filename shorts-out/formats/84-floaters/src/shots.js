// WHY DO YOU SEE FLOATERS: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const RED = '#D62839', CYAN = '#4FD1E8', ORG = '#F29B38', SKY = '#CFEFFA';
function eye(x, y, s, look = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 330, 250, '#FFFFFF'); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 330, 250, 0, 0, TAU); ctx.stroke(); circle(look * 70, 0, 120, '#3E8EDE'); circle(look * 70, 0, 56, C.ink); circle(look * 70 - 24, -26, 18, '#FFFFFF'); ctx.restore(); }
function squig(x, y, s, ph = 0, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#5A5A66'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const u = k / 14, px = (u - 0.5) * 150, py = Math.sin(u * 9 + ph) * 18; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); }
function gel(x, y, w, h, t) { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 60); ctx.clip(); fillAll(SKY); ctx.fillStyle = CYAN; ctx.globalAlpha = 0.35; for (let k = 0; k < 14; k++) circle(x + ((k * 197 + t * 14) % w), y + ((k * 313) % h), 26 + (k % 3) * 12, CYAN); ctx.restore(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(x, y, w, h, 60); ctx.stroke(); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), sq = Wd('squiggles', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'eye with floaters',
      draw(lt, d, t) { fillAll(C.bg); eye(540, 900, 1.45, Math.sin(t * 1.5) * 0.4); for (let k = 0; k < 4; k++) squig(380 + k * 110 + Math.sin(t + k) * 30, 820 + k * 50 + Math.cos(t * 1.3 + k) * 25, 1.1, t * 2 + k, on(lt, sq - 0.1 + k * 0.1));
        P('TINY SQUIGGLES', 540, 270, 66, C.yellow, C.ink, on(lt, 0.1)); P('IN YOUR VISION?', 540, 400, 66, RED, C.white, on(lt, sq + 0.4)); } });
    cue(st, 'whoosh'); cue(st + sq, 'pop', { gain: 0.5 }); }

  { const st = cut(1), ins = Wd('inside', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'not in air, inside the eye',
      draw(lt, d, t) { fillAll(C.bg); eye(540, 980, 1.6, 0); squig(540 + Math.sin(t) * 60, 960, 1.3, t * 2);
        P('NOT IN THE AIR', 540, 270, 66, ORG, C.ink, on(lt, 0.1)); K.redX(820, 760, 1.0, on(lt, 0.4)); P('INSIDE YOUR EYE', 540, 400, 66, RED, C.white, on(lt, ins - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ins, 'pop', { gain: 0.5 }); }

  { const st = cut(2), vit = Wd('vitreous', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.08, note: 'cyan gel',
      draw(lt, d, t) { fillAll(C.bg); gel(150, 600, 780, 700, t); P('A CLEAR GEL', 540, 270, 68, CYAN, C.ink, on(lt, 0.1)); P('CALLED VITREOUS', 540, 400, 62, C.yellow, C.ink, on(lt, vit - 0.3)); } });
    cue(st, 'whoosh'); cue(st + vit, 'ding', { gain: 0.4 }); }

  { const st = cut(3), cl = Wd('clump', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'fibers clump',
      draw(lt, d, t) { fillAll(C.bg); gel(150, 600, 780, 700, t); const u = eo(seg(lt, 0.4, cl + 1)); for (let k = 0; k < 9; k++) { const gx = 250 + (k % 3) * 280, gy = 760 + Math.floor(k / 3) * 220; ctx.strokeStyle = '#5A5A66'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lerp(gx, 540, u * 0.8) - 40, lerp(gy, 1000, u * 0.8)); ctx.lineTo(lerp(gx, 540, u * 0.8) + 40, lerp(gy, 1000, u * 0.8) + 14 * Math.sin(k)); ctx.stroke(); }
        P('TINY FIBERS', 540, 270, 70, ORG, C.ink, on(lt, 0.1)); P('CLUMP TOGETHER', 540, 400, 62, RED, C.white, on(lt, cl - 0.3)); } });
    cue(st, 'whoosh'); cue(st + cl, 'pop', { gain: 0.5 }); }

  { const st = cut(4), sh = Wd('shadows', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.08, note: 'light rays, clump, shadow on retina',
      draw(lt, d, t) { fillAll(C.bg); ctx.fillStyle = '#FFE36E'; ctx.globalAlpha = 0.5; for (let k = 0; k < 5; k++) { ctx.fillRect(160 + k * 170, 520, 60, 600); } ctx.globalAlpha = 1;
        squig(540, 880, 1.8, 0, 1); rr0(120, 1180, 840, 70, '#E57A8A'); const a = on(lt, sh - 0.2); ctx.globalAlpha = a; ell(540, 1215, 130, 22, '#3A3A44'); ctx.globalAlpha = 1;
        P('CLUMPS CAST SHADOWS', 540, 270, 56, C.yellow, C.ink, on(lt, 0.1)); P('ON YOUR RETINA', 540, 400, 62, RED, C.white, on(lt, sh - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sh, 'plop', { gain: 0.5 }); }

  { const st = cut(5), fl = Wd('floaters', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'floaters you see',
      draw(lt, d, t) { fillAll(C.bg); eye(540, 980, 1.5, 0); for (let k = 0; k < 3; k++) squig(400 + k * 140 + Math.sin(t * 1.2 + k) * 40, 900 + k * 60 + Math.cos(t + k) * 30, 1.1, t * 2 + k);
        P('THOSE SHADOWS', 540, 270, 66, ORG, C.ink, on(lt, 0.1)); P('ARE FLOATERS', 540, 400, 70, C.yellow, C.ink, on(lt, fl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + fl, 'ding', { gain: 0.4 }); }

  { const st = cut(6), dr = Wd('drift', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.08, note: 'eye looks, floater drifts away',
      draw(lt, d, t) { fillAll(C.bg); const look = Math.sin(t * 2.2); eye(540, 980, 1.5, look); squig(540 + look * 150 + Math.sin(t * 3) * 25, 960 + Math.cos(t * 2) * 30, 1.3, t * 2); K.arrow(540, 640, 120, Math.PI / 2, on(lt, dr - 0.2));
        P('THEY DRIFT AWAY', 540, 270, 62, ORG, C.ink, on(lt, 0.1)); P('WHEN YOU LOOK', 540, 400, 66, RED, C.white, on(lt, dr + 0.3)); } });
    cue(st, 'whoosh'); cue(st + dr, 'pop', { gain: 0.5 }); }

  { const st = cut(7), sd = Wd('sudden', 7) - st, ey = Wd('eye', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.08, note: 'shower + warning',
      draw(lt, d, t) { fillAll(C.bg); eye(540, 1000, 1.5, 0); for (let k = 0; k < 10; k++) squig(250 + (k * 137) % 600 + Math.sin(t + k) * 30, 760 + (k * 71) % 480 + Math.cos(t * 1.3 + k) * 25, 0.8, t * 2 + k, on(lt, sd + k * 0.05)); K.warning(900, 520, 1.3);
        P('SUDDEN SHOWER?', 540, 270, 66, RED, C.white, on(lt, 0.1)); P('SEE AN EYE DOCTOR', 540, 400, 58, C.yellow, C.ink, on(lt, ey - 0.4)); } });
    cue(st, 'whoosh'); cue(st + sd, 'slam', { gain: 0.35 }); }

  return { shots: S, cues: CUES };
}
function rr0(x, y, w, h, f) { ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.fillStyle = f; ctx.fill(); }
