// WHY DOES HAIR TURN GRAY: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const BROWN = '#5A3A22', GRAYC = '#C9CDD2', RED = '#D62839', SKIN = '#E8B89A', SKIND = '#D4977A';
function skinBlock(x, y, w, h) { rr(x - w / 2, y, w, h, 30, SKIN); ctx.fillStyle = SKIND; ctx.fillRect(x - w / 2, y + h * 0.7, w, h * 0.3); }
// follicle: bulb under the skin, shaft rising. col = shaft colour, cells = 0..1 how many pigment cells are alive
function follicle(x, y, s, col, cells, t = 0, shaftTop = -520) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  skinBlock(0, 0, 900, 700);
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-60, shaftTop); ctx.lineTo(60, shaftTop); ctx.lineTo(60, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(0, 180, 170, 150, '#F2C6B0'); ctx.beginPath(); ctx.ellipse(0, 180, 170, 150, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, r = 95 + (i % 2) * 20; const alive = i / n < cells;
    const px = Math.cos(a) * r, py = 180 + Math.sin(a) * r * 0.8 + Math.sin(t * 3 + i) * (alive ? 5 : 0);
    circle(px, py, 28, alive ? '#8A5A32' : '#E2D6CE'); if (alive) circle(px - 8, py - 8, 8, '#B88457'); }
  ctx.restore(); }
function strand(x, y, h, w, col, wave = 0, o = 0) { if (col !== BROWN && !o) { strand(x, y, h, w + 8, '#9AA3AD', wave, 1); } ctx.beginPath(); ctx.moveTo(x, y); const n = 10; for (let k = 1; k <= n; k++) ctx.lineTo(x + Math.sin(k * 0.9 + wave) * 14, y - h * k / n); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.stroke(); }
function dna(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 14; k++) { const yy = -300 + k * 46, a = Math.sin(k * 0.7 + t * 3) * 120;
  ctx.beginPath(); ctx.moveTo(-a, yy); ctx.lineTo(a, yy); ctx.lineWidth = 8; ctx.strokeStyle = '#9AA3AD'; ctx.stroke(); circle(-a, yy, 20, C.cyan); circle(a, yy, 20, C.yellow); } ctx.restore(); }
function mouse(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 150, 100, '#BFC4CA'); circle(110, -60, 70, '#BFC4CA'); circle(120, -135, 36, '#BFC4CA'); circle(70, -140, 36, '#BFC4CA'); circle(135, -55, 10, C.ink); ctx.beginPath(); ctx.moveTo(-150, 20); ctx.quadraticCurveTo(-260, 100, -330, 30); ctx.lineWidth = 10; ctx.strokeStyle = '#BFC4CA'; ctx.stroke(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), gr = Wd('gray', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'hero, hair goes gray',
      draw(lt) { K.room(); K.man({ x: 540, y: 1250, s: 1.7, arm: K.ARM.hip, mouth: 'o', eyes: 'wide', brow: 0.8 });
        ctx.save(); ctx.globalAlpha = eio(seg(lt, gr - 0.1, gr + 0.5)) * 0.85; ell(540, 450, 175, 110, '#C9CDD2'); ctx.restore();
        P('GRAY?!', 800, 400, 110, C.yellow, C.ink, on(lt, gr)); } });
    cue(st, 'whoosh'); cue(st + gr, 'pop', { gain: 0.6 }); }

  { const st = cut(1), me = Wd('melanocytes', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.07, note: 'follicle x-ray, pigment cells',
      draw(lt, d, t) { fillAll(C.cyan); K.xray(t); follicle(540, 760, 1.0, BROWN, 1, lt); P('HAIR ROOT', 540, 330, 80, C.ink, C.white, on(lt, 0.1)); P('MELANOCYTES', 540, 480, 76, C.yellow, C.ink, on(lt, me)); } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + me, 'pop', { gain: 0.6 }); }

  { const st = cut(2), pi = Wd('pigment', 2) - st, mm = Wd('melanin', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.07, note: 'pigment flows into the shaft',
      draw(lt, d, t) { fillAll(C.bg); const top = lerp(-120, -420, eo(seg(lt, 0.2, d))); follicle(540, 760, 1.0, BROWN, 1, t, top);
        for (let k = 0; k < 6; k++) { const u = ((lt * 0.8 + k / 6) % 1); circle(540, 940 - u * 520, 12, '#8A5A32'); }
        P('MELANIN', 540, 330, 90, '#8A5A32', C.white, on(lt, mm)); } });
    cue(st, 'whoosh'); cue(st + mm, 'pop', { gain: 0.6 }); }

  { const st = cut(3), sp = Wd('stop', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'cells fade, calendar of years',
      draw(lt, d, t) { fillAll(C.bg); const cells = 1 - eio(seg(lt, sp - 0.3, d - 0.2)); const col = cells > 0.5 ? BROWN : GRAYC;
        follicle(540, 760, 1.0, col, cells, t); K.calendar(850, 520, 0.7, '40+', 'YEARS'); P('CELLS STOP', 540, 330, 80, RED, C.white, on(lt, sp)); } });
    cue(st, 'whoosh'); cue(st + sp, 'tock', { gain: 0.6 }); }

  { const st = cut(4), co = Wd('colorless', 4) - st, gr = Wd('gray', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.08, note: 'strands: colored mixed with colorless = gray',
      draw(lt, d, t) { fillAll(C.bg);
        for (let k = 0; k < 9; k++) { const x = 140 + k * 100, mixed = lt > gr - 0.2; const colorless = k % 3 === 1 || (k === 5);
          const col = !colorless ? BROWN : (lt > co - 0.1 ? '#F3F3F3' : BROWN); strand(x, 1150, 560 + (k % 3) * 40, 22, col, k + t); if (colorless && lt > co - 0.1) { ctx.beginPath(); ctx.arc(x, 1150 - 560 - (k % 3) * 40, 3, 0, 0); } }
        if (lt > co) P('COLORLESS', 330, 360, 76, '#FFFFFF', C.ink, on(lt, co));
        if (lt > gr) P('= LOOKS GRAY', 600, 520, 84, GRAYC, C.ink, on(lt, gr)); } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.5 }); cue(st + gr, 'ding', { gain: 0.5 }); }

  { const st = cut(5), ge = Wd('genes', 5) - st, pa = Wd('parents', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.08, note: 'DNA helix, parents',
      draw(lt, d, t) { fillAll(C.bg); dna(540, 760, 1.5, t); P('YOUR GENES', 540, 330, 90, C.yellow, C.ink, on(lt, ge)); P('ASK YOUR PARENTS', 540, 1260, 70, C.ink, C.white, on(lt, pa)); } });
    cue(st, 'whoosh'); cue(st + ge, 'pop', { gain: 0.6 }); cue(st + pa, 'ding', { gain: 0.5 }); }

  { const st = cut(6), sr = Wd('stress', 6) - st, mi = Wd('mice', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.08, note: 'stress word, mouse',
      draw(lt, d, t) { fillAll(C.bg); const p = on(lt, sr - 0.1, 0.3); ctx.save(); ctx.translate(540, 560); ctx.scale(p || 0.01, p || 0.01); ctx.rotate(-0.05); bigText('STRESS?', 0, 0, 200, RED, C.white); ctx.restore();
        if (lt > mi - 0.2) mouse(480, 1000, 1.6, eio(seg(lt, mi - 0.2, mi + 0.2))); P('HARVARD STUDY: MICE', 540, 1260, 64, C.ink, C.white, on(lt, mi)); } });
    cue(st, 'whoosh'); cue(st + sr, 'slam', { gain: 0.5 }); cue(st + mi, 'pop', { gain: 0.6 }); }

  { const st = cut(7), on_ = Wd('only', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.07, note: 'only in mice, not humans yet',
      draw(lt, d, t) { fillAll(C.bg); mouse(540, 800, 2.0, 1); P('ONLY IN MICE', 540, 330, 90, C.yellow, C.ink, on(lt, on_)); const q = on(lt, 0.9, 0.3); ctx.save(); ctx.translate(540, 1100); ctx.scale(q || 0.01, q || 0.01); bigText('HUMANS: ?', 0, 0, 120, RED, C.white); ctx.restore(); } });
    cue(st, 'whoosh'); cue(st + on_, 'pop', { gain: 0.5 }); cue(st + 0.9, 'scratch', { gain: 0.5 }); }

  { const st = cut(8), lo = Wd('losing', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('LOSING COLOR', 790, 330, 70, GRAYC, C.ink, on(lt, lo)); } });
    cue(st, 'whoosh'); cue(st + lo, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
