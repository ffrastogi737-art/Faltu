// Boot: fonts, script + timing, then draw(t) renders film time t (pure function of t). window.OP is the API that tools/capture.mjs drives.
// Every cut and sound hangs on the spoken words (shots.js build()), so a new voice re-times the whole film by itself.
import { setCtx, ctx, clamp, seg, eo, W, H } from './core/lib.js';
import { T, loadTiming, lineWords } from './core/timing.js';
import { build, drawFilm, CAP, FONTS } from './shots.js';

const cv = document.getElementById('cv'); setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false }); let phrases = [], film;
function buildPhrases(script) {   // the spoken phrase in at most two centred rows
  ctx.font = CAP.font; const sp = CAP.size * 0.26, tx = (w) => (CAP.upper ? w.toUpperCase() : w); phrases = [];
  const rowsOf = (ws) => { const rows = [[]]; let x = 0; ws.forEach((w) => { const tw = ctx.measureText(tx(w.w)).width; if (x && x + tw > CAP.max) { rows.push([]); x = 0; } rows[rows.length - 1].push({ w, tw }); x += tw + sp; }); return rows; };
  script.lines.forEach((_, i) => { let cur = []; lineWords(i).forEach((w) => { if (rowsOf([...cur, w]).length > 2) { phrases.push({ words: cur }); cur = []; } cur.push(w); if (/[.,?!]$/.test(w.w)) { phrases.push({ words: cur }); cur = []; } }); if (cur.length) phrases.push({ words: cur }); });
  phrases.forEach((p, k) => { const n = phrases[k + 1]; p.s = k ? p.words[0].s - 0.06 : 0; p.e = n ? n.words[0].s - 0.06 : T.dur;
    const rows = rowsOf(p.words); p.at = []; rows.forEach((r, j) => { let q = W / 2 - (r.reduce((a, b) => a + b.tw, 0) + sp * (r.length - 1)) / 2; r.forEach((o) => { p.at.push({ x: q, y: CAP.y + j * CAP.lead + (rows.length < 2 ? CAP.lead / 2 : 0), w: o.tw }); q += o.tw + sp; }); }); });
}
function drawCaption(t) {
  const p = phrases.find((q) => t >= q.s && t < q.e); if (!p) return;
  ctx.save(); ctx.font = CAP.font; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  p.words.forEach((w, i) => { const n = p.words[i + 1], on = t >= w.s - 0.03 && t < (n ? n.s - 0.03 : w.e + 0.15), said = t >= w.s - 0.03; CAP.word(CAP.upper ? w.w.toUpperCase() : w.w, p.at[i], on, said || t < 1.2, on ? eo(seg(t, w.s - 0.03, w.s + 0.1)) : 0, t); });
  ctx.restore();
}
function draw(t) { t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H); drawFilm(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; drawCaption(t); }

(async () => {
  try {
    await Promise.all(FONTS.map((f) => document.fonts.load(`100px ${f}`))); await document.fonts.ready;
    const script = await (await fetch('script.json', { cache: 'no-store' })).json(); await loadTiming(); film = build(); buildPhrases(script);
    OP.script = script; OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => film.cuts.map((c, i) => ({ id: c.id, at: c.at, end: film.cuts[i + 1] ? film.cuts[i + 1].at : T.dur, note: '' }));
    OP.cues = () => film.cues.map(([type, t, o]) => ({ t: +Math.max(0, t).toFixed(3), type, ...o })).sort((a, b) => a.t - b.t);
    OP.captions = () => phrases.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => w.w).join(' ') }));
    window.DURATION = T.dur; window.seek = draw; OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) { const t0 = performance.now(), loop = (n) => { draw(q.has('t') ? +q.get('t') : ((n - t0) / 1000) % T.dur); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
