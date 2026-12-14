// WHY DO YOU GET DEJA VU: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const PINK = '#F2A6B8', PUR = '#8A5AC8', RED = '#D62839', SK = '#E8B89A', BLUE = '#6FA8DC', GREEN = '#3E8E5A';
function person(x, y, s, col) { circle(x, y - 40 * s, 26 * s, col); ctx.beginPath(); ctx.roundRect(x - 30 * s, y - 8 * s, 60 * s, 80 * s, 22 * s); ctx.fillStyle = col; ctx.fill(); }
// side-view brain: blob with folds. hi = temporal lobe highlight 0..1
function brain(x, y, s, hi = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-250, 40); ctx.bezierCurveTo(-290, -140, -120, -220, 0, -190); ctx.bezierCurveTo(140, -230, 300, -130, 260, 30); ctx.bezierCurveTo(250, 120, 160, 150, 90, 130); ctx.bezierCurveTo(60, 190, -20, 190, -40, 130); ctx.bezierCurveTo(-130, 150, -240, 130, -250, 40); ctx.closePath();
  ctx.fillStyle = PINK; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.strokeStyle = '#D9798F'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const p of [[-170, -60, -90, -110], [-60, -90, 30, -140], [50, -100, 150, -90], [-150, 10, -60, -20], [0, -20, 90, 10], [120, -30, 200, 0]]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + p[2]) / 2, p[1] - 40, p[2], p[3]); ctx.stroke(); }
  if (hi) { ctx.save(); ctx.globalAlpha = hi * (0.75 + 0.25 * Math.sin(t * 10)); ctx.beginPath(); ctx.moveTo(-200, 90); ctx.bezierCurveTo(-150, 40, 20, 50, 130, 70); ctx.bezierCurveTo(150, 110, 90, 140, 60, 120); ctx.bezierCurveTo(30, 170, -30, 170, -45, 125); ctx.bezierCurveTo(-110, 140, -190, 130, -200, 90); ctx.closePath(); ctx.fillStyle = C.cyan; ctx.fill(); ctx.restore(); }
  ctx.restore(); }
function bolt(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(20, -90); ctx.lineTo(-40, 10); ctx.lineTo(-5, 10); ctx.lineTo(-25, 90); ctx.lineTo(45, -20); ctx.lineTo(8, -20); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
function card(x, y, w, h, col, label, a = 1, rot = 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); rr(-w / 2, -h / 2, w, h, 24, col); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.stroke(); bigText(label, 0, 0, 64, C.white, C.ink); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), dv = Wd('deja', 0) - st, lv = Wd('lived', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero in room, ghost copy appears (double exposure)',
      draw(lt, d, t) { K.room(); const g = on(lt, lv, 0.4); if (g) { ctx.save(); ctx.globalAlpha = 0.35 * Math.min(g, 1); K.man({ x: 540 + 60 * (1 - Math.min(g, 1)) + 30, y: 1290, s: 1.9, arm: K.ARM.down, eyes: 'wide', mouth: 'o', brow: 0.8 }); ctx.restore(); }
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.down, eyes: 'wide', mouth: lt > lv ? 'o' : 'smile', brow: lt > lv ? 0.9 : 0.3 });
        P('DEJA VU?', 540, 330, 96, C.yellow, C.ink, on(lt, dv)); if (g) P('SEEN THIS BEFORE?', 540, 470, 46, C.ink, C.white, g); } });
    cue(st, 'whoosh'); cue(st + dv, 'boing', { gain: 0.5 }); cue(st + lv, 'pop', { gain: 0.5 }); }

  { const st = cut(1), nb = Wd('Nobody', 1) - st, id = Wd('ideas', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 820], zoom: 0.07, note: 'brain with question marks, then idea bulb',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.7, 0, t); const q = on(lt, nb); for (let k = 0; k < 3; k++) { const u = (t * 0.7 + k / 3) % 1; ctx.save(); ctx.globalAlpha = Math.min(q, 1) * (lt > id ? 0.2 : 1) * (1 - u * 0.5); bigText('?', 380 + k * 160, 560 - u * 120, 140, C.yellow, C.ink); ctx.restore(); }
        const b = on(lt, id); if (b) { ctx.save(); ctx.translate(540, 560); ctx.scale(b, b); circle(0, 0, 80, C.yellow); circle(0, 0, 80, null); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.stroke(); rr(-34, 76, 68, 40, 10, C.ink); ctx.restore(); }
        P('NOBODY KNOWS FOR SURE', 540, 330, 56, C.ink, C.white, on(lt, nb));  } });
    cue(st, 'whoosh'); cue(st + nb, 'boing', { gain: 0.4 }); cue(st + id, 'pop', { gain: 0.5 }); }

  { const st = cut(2), gl = Wd('glitch', 2) - st, fi = Wd('files', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 820], zoom: 0.07, note: 'new moment card filed as OLD (glitch)',
      draw(lt, d, t) { fillAll(C.bg); const slide = eio(seg(lt, fi - 0.2, fi + 0.7)); const sh = lt > gl - 0.1 && lt < gl + 0.6 ? Math.sin(t * 60) * 12 : 0;
        card(540, 700 + slide * 380, 520, 200, C.cyan, 'NEW MOMENT', 1, sh * 0.004); rr(240, 1000, 600, 340, 30, '#C9A06A'); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(240, 1000, 600, 340, 30); ctx.stroke();
        const lab = on(lt, fi + 0.5); if (lab) card(540, 1170, 360, 110, C.white, 'OLD', lab); if (lt > gl) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 40); bigText('!', 840, 640, 160, RED, C.ink); ctx.restore(); }
        P('MEMORY GLITCH', 540, 330, 80, C.yellow, C.ink, on(lt, gl - 0.6)); } });
    cue(st, 'whoosh'); cue(st + gl, 'alarm', { dur: 0.6, gain: 0.3 }); cue(st + fi, 'slide', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(3), tl = Wd('temporal', 3) - st, mm = Wd('memory', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 830], zoom: 0.07, note: 'temporal lobe lights up cyan',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.8, clamp((lt - tl) / 0.4, 0, 1), t); P('TEMPORAL LOBE', 540, 330, 80, C.cyan, C.ink, on(lt, tl)); if (lt > mm) P('MEMORY ZONE', 540, 450, 56, C.ink, C.white, on(lt, mm)); } });
    cue(st, 'whoosh'); cue(st + tl, 'pop', { gain: 0.5 }); cue(st + mm, 'tock', { gain: 0.4 }); }

  { const st = cut(4), ep = Wd('epilepsy', 4) - st, sz = Wd('seizure', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 830], zoom: 0.07, note: 'temporal lobe + spark before a seizure',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.8, 1, t); const b = on(lt, sz - 0.5); if (b) bolt(450 + 40 * Math.sin(t * 30), 900, 1.4 * Math.min(b, 1), 0.9);
        P('A LINK TO EPILEPSY', 540, 330, 64, C.cyan, C.ink, on(lt, ep)); if (lt > sz - 0.3) P('OFTEN JUST BEFORE A SEIZURE', 540, 450, 44, RED, C.white, on(lt, sz - 0.3)); } });
    cue(st, 'whoosh'); cue(st + ep, 'pop', { gain: 0.5 }); cue(st + sz - 0.4, 'alarm', { dur: 0.5, gain: 0.3 }); }

  { const st = cut(5), mo = Wd('Most', 5) - st, sx = Wd('sixty', 5) - st, sv = Wd('seventy', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.07, note: '10 people, 6 to 7 highlighted',
      draw(lt, d, t) { fillAll(C.bg); const n = Math.floor(lerp(0, 6, seg(lt, sx - 0.2, sx + 0.5)) + (lt > sv ? 1 : 0) + 0.01); for (let k = 0; k < 10; k++) { const x = 190 + (k % 5) * 175, y = 650 + Math.floor(k / 5) * 260; const hi = k < n; person(x, y, hi ? 2.0 + 0.15 * Math.sin(t * 8 + k) : 1.8, hi ? RED : '#9DB0C8'); }
        P('MOST PEOPLE HAVE FELT IT', 540, 330, 54, C.yellow, C.ink, on(lt, mo)); const q = on(lt, sx); if (q) P('ABOUT 60-70%', 540, 1130, 64, C.ink, C.white, q); } });
    cue(st, 'whoosh'); cue(st + sx, 'pop', { gain: 0.5 }); cue(st + sv, 'tock', { gain: 0.5 }); }

  { const st = cut(6), yg = Wd('young', 6) - st, tw = Wd('twenty', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.06, note: 'curve peaks when young, falls after 25',
      draw(lt, d, t) { fillAll(C.bg); const x0 = 140, x1 = 940, y0 = 1300, p = clamp((lt - 0.2) / 2.6, 0, 1);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, 600); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
        const f = (u) => y0 - 80 - 520 * Math.exp(-Math.pow((u - 0.25) / 0.28, 2)) * (u < 0.25 ? 0.6 + 1.6 * u : 1) + 0; ctx.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60 * p; const x = x0 + u * (x1 - x0), y = f(u); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.stroke();
        bigText('AGE', 540, y0 + 90, 54, C.ink, null); const m = on(lt, tw); if (m) { ctx.save(); ctx.globalAlpha = Math.min(m, 1); ctx.setLineDash([16, 14]); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 0.25 * (x1 - x0) + 30, 650); ctx.lineTo(x0 + 0.25 * (x1 - x0) + 30, y0); ctx.stroke(); ctx.restore(); }
        P('MOST COMMON WHEN YOUNG', 540, 330, 54, C.yellow, C.ink, on(lt, yg - 0.5)); if (m) P('FADES AFTER ~25', 540, 520, 56, RED, C.white, m); } });
    cue(st, 'whoosh'); cue(st + yg, 'pop', { gain: 0.5 }); cue(st + tw, 'tock', { gain: 0.5 }); }

  { const st = cut(7), ti = Wd('tired', 7) - st, sr = Wd('stressed', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'tired, stressed hero',
      draw(lt, d, t) { K.room(); const s2 = lt > sr; K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.down, eyes: s2 ? 'wide' : 'closed', mouth: s2 ? 'flat' : 'o', brow: s2 ? 0.9 : 0.1, frown: s2 });
        if (lt > ti && !s2) for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - u; bigText('Z', 700 + k * 50 + u * 40, 560 - u * 200, 100 + k * 25, C.yellow, C.ink); ctx.restore(); }
        if (s2) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.32, sh = Math.sin(t * 30 + k) * 8; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 330 + sh, 640 + Math.sin(a) * 280); ctx.lineTo(540 + Math.cos(a) * 400 + sh, 640 + Math.sin(a) * 350); ctx.stroke(); } ctx.restore(); }
        P('TIRED', 270, 330, 70, BLUE, C.white, on(lt, ti)); P('STRESSED', 780, 330, 70, RED, C.white, on(lt, sr)); } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.5 }); cue(st + sr, 'pop', { gain: 0.5 }); }

  { const st = cut(8), wh = Wd('when', 8) - st, ev = Wd('tell', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at the viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, ev, ev + 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: p > 0.7 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('LAST TIME?', 540, 330, 84, C.yellow, C.ink, on(lt, wh)); } });
    cue(st, 'whoosh'); cue(st + wh, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
