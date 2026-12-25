// Boot: font, script + timing, then draw(t) renders film time t (pure function of t). window.OP is the API tools/capture.mjs drives.
import { setCtx, ctx, clamp, seg, eo } from './core/lib.js';
import { T, loadTiming, lineWords } from './core/timing.js';
import { drawFilm, CUTS } from './shots.js';

const cv = document.getElementById('cv'); setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false }), SIZE = 92, LEAD = 104, MAXW = 900, Y = 1400;
let phrases = [];
/** caption = the spoken phrase in two centred lines low on the picture; said words are cream, the word being said glows like the sun */
function buildPhrases(script) {
  ctx.font = `700 ${SIZE}px Bricolage`; const sp = SIZE * 0.24; phrases = [];
  const rowsOf = (ws) => { const rows = [[]]; let x = 0; ws.forEach((w) => { const tw = ctx.measureText(w.w).width; if (x && x + tw > MAXW) { rows.push([]); x = 0; } rows[rows.length - 1].push({ w, tw }); x += tw + sp; }); return rows; };
  script.lines.forEach((_, i) => { let cur = []; const ws = lineWords(i);
    ws.forEach((w) => { if (rowsOf([...cur, w]).length > 2) { phrases.push({ words: cur }); cur = []; } cur.push(w); if (/[.,?!]$/.test(w.w)) { phrases.push({ words: cur }); cur = []; } }); if (cur.length) phrases.push({ words: cur }); });
  phrases.forEach((p, k) => { const n = phrases[k + 1]; p.s = k ? p.words[0].s - 0.06 : 0; p.e = n ? n.words[0].s - 0.06 : T.dur;
    const rows = rowsOf(p.words); p.at = []; rows.forEach((r, j) => { let q = 540 - (r.reduce((a, b) => a + b.tw, 0) + sp * (r.length - 1)) / 2; r.forEach((o) => { p.at.push({ x: q, y: Y + j * LEAD, w: o.tw }); q += o.tw + sp; }); }); });
}
function drawCaption(t) {
  const p = phrases.find((q) => t >= q.s && t < q.e); if (!p) return;
  ctx.save(); ctx.font = `700 ${SIZE}px Bricolage`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  p.words.forEach((w, i) => { const a = p.at[i], n = p.words[i + 1], on = t >= w.s - 0.03 && t < (n ? n.s - 0.03 : w.e + 0.15), said = t >= w.s - 0.03;
    ctx.globalAlpha = said || t < 1.5 ? 1 : 0.6; ctx.lineWidth = 20; ctx.strokeStyle = 'rgba(48,10,30,0.82)'; ctx.strokeText(w.w, a.x, a.y);
    if (on) { ctx.shadowColor = '#FF9A2E'; ctx.shadowBlur = 38; } ctx.fillStyle = on ? '#FFC83D' : '#FFF3E2'; ctx.fillText(w.w, a.x, a.y - (on ? 6 * eo(seg(t, w.s - 0.03, w.s + 0.1)) : 0)); ctx.shadowBlur = 0; });
  ctx.restore();
}
function draw(t) { t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; drawFilm(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; drawCaption(t); }

(async () => {
  try {
    await document.fonts.load('700 100px Bricolage'); await document.fonts.ready;
    const script = await (await fetch('script.json', { cache: 'no-store' })).json(); await loadTiming();
    buildPhrases(script); OP.script = script; OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => CUTS.map((c, i) => ({ id: c.id, at: c.at, end: CUTS[i + 1] ? CUTS[i + 1].at : T.dur })); OP.cues = () => [];
    OP.captions = () => phrases.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => w.w).join(' ') }));
    window.DURATION = T.dur; window.seek = draw; OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) { const t0 = performance.now(), loop = (n) => { draw(q.has('t') ? +q.get('t') : ((n - t0) / 1000) % T.dur); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
