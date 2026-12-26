// WHY DOES YOUR VOICE CRACK: math-canvas shot list (blue graph paper, navy ink, orange accent, waves and curves drawn on axes).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU, circle, line, fillAll } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const INK = '#1B2B5B', OR = '#F26B1D', TEAL = '#0E9AA7', PAP = '#F3F8FD', GL = 'rgba(40,90,170,0.18)';
const wd = (w, i, f = 0.5) => { try { const v = Wd(w, i); if (Number.isFinite(v)) return v; } catch (e) {} return L(i) + f * (Le(i) - L(i)); };
const pop = (lt, a, d = 0.22) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
function paper() { fillAll(PAP); ctx.lineWidth = 2; ctx.strokeStyle = GL; for (let x = 0; x <= W; x += 45) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1300); ctx.stroke(); } for (let y = 0; y <= 1300; y += 45) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.strokeStyle = 'rgba(40,90,170,0.35)'; for (let x = 0; x <= W; x += 225) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1300); ctx.stroke(); } }
function txt(s, x, y, size, col = INK, al = 'left', sc = 1, rot = 0) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, 0, 0); ctx.restore(); }
function axes(x, y, w, h) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
/** sine wave from x0 to x1 up to progress p (0..1) */
function wave(x0, x1, yc, amp, cycles, phase, col, w = 9, p = 1) { ctx.beginPath(); const n = 160; for (let k = 0; k <= n * p; k++) { const u = k / n; const x = lerp(x0, x1, u), y = yc + Math.sin(u * cycles * TAU + phase) * amp; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
/** pair of vocal folds seen from above: two lips with a gap g (0..1 open) */
function folds(cx, cy, len, thick, gap, col = INK) { ctx.fillStyle = col; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sgn * (thick / 2 + gap * 40), cy, thick / 2, len / 2, 0, 0, TAU); ctx.fill(); } }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 HOOK: 11-14, pitch curve cracks
  { const st = 0, el = wd('eleven', 0, 0.2) - st, cr = wd('cracks', 0, 0.6) - st;
    add({ id: 'S01', at: st, cam: [540, 650], zoom: 0.05, note: 'big 11-14, pitch curve drawn then jumps at cracks',
      draw(lt, d, t) { paper(); txt('11 - 14', 540, 330, 220, INK, 'center', pop(lt, el)); axes(110, 1080, 860, 520); const p = eo(seg(lt, 0.2, cr)); ctx.beginPath(); ctx.lineWidth = 11; ctx.strokeStyle = OR; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let k = 0; k <= 100 * p; k++) { const u = k / 100; const x = lerp(130, 560, u), y = 800 + Math.sin(u * 9) * 14; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        if (lt > cr) { const j = eo(seg(lt, cr, cr + 0.12)); ctx.beginPath(); ctx.moveTo(560, 800); ctx.lineTo(560 + 30 * j, lerp(800, 580, j)); ctx.lineTo(640, lerp(580, 840, j)); ctx.stroke(); txt('CRACK', 760, 560, 90, OR, 'center', pop(lt, cr), -0.06); } } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 }); cue(st + cr, 'slam', { gain: 0.5 }); }

  // 2 LARYNX GROWS, FOLDS LONGER AND THICKER
  { const st = cut(1), la = wd('larynx', 1, 0.3) - st, lo = wd('longer', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 650], zoom: 0.05, note: 'vocal folds grow longer and thicker, size bars',
      draw(lt, d, t) { paper(); const g = eo(seg(lt, la, lo + 0.9)); folds(300, 700, lerp(220, 520, g), lerp(40, 90, g), 0.4); txt('BEFORE', 170, 260, 56, INK, 'left', 1); txt('PUBERTY', 170, 330, 56, OR, 'left', 1);
        txt('LENGTH', 640, 520, 48, INK, 'left', pop(lt, lo)); ctx.fillStyle = TEAL; ctx.fillRect(640, 560, lerp(120, 330, g), 50); ctx.fillStyle = OR; ctx.fillRect(640, 680, lerp(60, 160, g), 50); txt('THICKNESS', 640, 660, 48, INK, 'left', pop(lt, lo + 0.2)); } });
    cue(st + la, 'pop', { gain: 0.4 }); cue(st + lo, 'ding', { gain: 0.4 }); }

  // 3 SLOWER VIBRATION, LOWER VOICE
  { const st = cut(2), sl = wd('slower', 2, 0.3) - st, lw = wd('lowers', 2, 0.4) - st;
    add({ id: 'S03', at: st, cam: [540, 650], zoom: 0.05, note: 'fast short wave then slow long wave',
      draw(lt, d, t) { paper(); axes(110, 1100, 860, 760); wave(130, 960, 520, 90, 11, 0, TEAL, 8, eo(seg(lt, 0.1, 0.9))); txt('SHORT FOLDS', 130, 360, 50, TEAL, 'left', 1);
        const q = eo(seg(lt, sl, sl + 0.9)); if (q > 0) { wave(130, 960, 880, 140, 4, 0, OR, 11, q); txt('LONG FOLDS', 130, 700, 50, OR, 'left', pop(lt, sl)); }
        txt('LOWER', 960, 1180, 90, INK, 'right', pop(lt, lw)); } });
    cue(st + 0.1, 'swoosh', { gain: 0.3 }); cue(st + sl, 'pop', { gain: 0.4 }); cue(st + lw, 'ding', { gain: 0.4 }); }

  // 4 MUSCLES STILL LEARNING
  { const st = cut(3), mu = wd('muscles', 3, 0.2) - st, le = wd('learning', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 650], zoom: 0.05, note: 'two muscle dials filling slowly with a question mark',
      draw(lt, d, t) { paper(); txt('MUSCLE A', 290, 390, 58, TEAL, 'center', pop(lt, mu)); txt('MUSCLE B', 790, 390, 58, OR, 'center', pop(lt, mu + 0.2));
        for (const [cx, col, off] of [[290, TEAL, 0], [790, OR, 1.3]]) { circle(cx, 700, 190, '#fff'); ctx.beginPath(); ctx.arc(cx, 700, 190, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); const a = -Math.PI / 2 + Math.sin(lt * 2.2 + off) * 0.7 + 0.5; ctx.beginPath(); ctx.moveTo(cx, 700); ctx.lineTo(cx + Math.cos(a) * 150, 700 + Math.sin(a) * 150); ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); circle(cx, 700, 16, INK); }
        txt('NEW SIZE ?', 540, 1100, 100, INK, 'center', pop(lt, le)); } });
    cue(st + mu, 'pop', { gain: 0.4 }); cue(st + le, 'ding', { gain: 0.35 }); }

  // 5 OUT OF SYNC: ONE EARLY, ONE LATE
  { const st = cut(4), ea = wd('early', 4, 0.3) - st, la = wd('late', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 650], zoom: 0.05, note: 'two waves, one shifts ahead, other behind',
      draw(lt, d, t) { paper(); axes(110, 1120, 860, 820); const sh = eo(seg(lt, ea, la + 0.5)); wave(130, 960, 480, 100, 5, 0 - sh * 1.4, TEAL, 9, 1); wave(130, 960, 840, 100, 5, 0 + sh * 1.4, OR, 9, 1); txt('TOO EARLY', 130, 310, 70, TEAL, 'left', pop(lt, ea)); txt('TOO LATE', 130, 1010, 70, OR, 'left', pop(lt, la)); } });
    cue(st + ea, 'pop', { gain: 0.4 }); cue(st + la, 'pop', { gain: 0.4 }); }

  // 6 SPLIT SECOND, PITCH JUMPS, CRACK
  { const st = cut(5), sp = wd('split', 5, 0.2) - st, pi = wd('pitch', 5, 0.3) - st, cr = wd('crack', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 650], zoom: 0.05, note: 'pitch line holds, jumps for a split second, returns, CRACK',
      draw(lt, d, t) { paper(); axes(110, 1100, 860, 760); txt('PITCH', 150, 380, 56, INK, 'left', pop(lt, pi)); const p = eo(seg(lt, 0.1, cr + 0.4)); ctx.beginPath(); ctx.lineWidth = 11; ctx.strokeStyle = OR; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let k = 0; k <= 120 * p; k++) { const u = k / 120; const x = lerp(130, 960, u); let y = 820 + Math.sin(u * 14) * 10; if (u > 0.5 && u < 0.6) y = 820 - 320 * Math.sin((u - 0.5) / 0.1 * Math.PI); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        txt('SPLIT SECOND', 540, 1190, 80, INK, 'center', pop(lt, sp)); if (lt > cr) txt('CRACK', 700, 420, 110, OR, 'center', pop(lt, cr), 0.05); } });
    cue(st + sp, 'whoosh', { gain: 0.3 }); cue(st + cr, 'slam', { gain: 0.5 }); }

  // 7 STARTS 11-14, FADES, SETTLES LOWER
  { const st = cut(6), fa = wd('fades', 6, 0.3) - st, se = wd('settles', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 650], zoom: 0.05, note: 'crack size shrinks over months, voice line settles lower',
      draw(lt, d, t) { paper(); axes(110, 1100, 860, 760); txt('MONTHS', 960, 1190, 56, INK, 'right', pop(lt, fa)); ctx.beginPath(); ctx.lineWidth = 11; ctx.strokeStyle = OR; ctx.lineCap = 'round'; const p = eo(seg(lt, 0.1, se + 0.6));
        for (let k = 0; k <= 160 * p; k++) { const u = k / 160; const x = lerp(130, 960, u); const amp = 300 * Math.max(0, 1 - u * 1.4); const y = lerp(560, 860, eo(clamp(u * 1.3))) - Math.abs(Math.sin(u * 20)) * amp * (u < 0.75 ? 1 : 0); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        txt('FADES', 300, 430, 100, OR, 'left', pop(lt, fa)); txt('SETTLES LOWER', 960, 760, 54, INK, 'right', pop(lt, se)); } });
    cue(st + fa, 'pop', { gain: 0.4 }); cue(st + se, 'ding', { gain: 0.4 }); }

  // 8 LOOP: NEW INSTRUMENT, waves back in sync
  { const st = cut(7), br = wd('breaking', 7, 0.3) - st, ni = wd('new', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 650], zoom: 0.05, note: 'two waves lock in sync, NEW INSTRUMENT',
      draw(lt, d, t) { paper(); axes(110, 1100, 860, 760); const sh = 1.4 * (1 - eo(seg(lt, 0.2, ni))); wave(130, 960, 560, 110, 5, -sh, TEAL, 9, 1); wave(130, 960, 560, 110, 5, sh, OR, 9, 1); txt('NOT BROKEN', 540, 300, 110, INK, 'center', pop(lt, br)); txt('NEW INSTRUMENT', 540, 1180, 84, OR, 'center', pop(lt, ni)); } });
    cue(st + br, 'pop', { gain: 0.4 }); cue(st + ni, 'ding', { gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
