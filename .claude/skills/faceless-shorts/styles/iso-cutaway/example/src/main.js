// Boot: font, script + timing, then draw(t) renders film time t (pure function of t). window.OP is the API tools/capture.mjs drives.
import { W, H, setCtx, ctx, clamp, seg, eo } from './core/lib.js';
import { T, loadTiming, lineWords } from './core/timing.js';
import { buildWorld, drawWorld } from './shots.js';

const cv = document.getElementById('cv'); setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false }), CAP = { x: 72, y: 262, size: 98, lead: 128, maxW: 936, ink: '#2A1330', hot: '#E8344A' };
let phrases = [];

/** caption = a sentence set at the top left that lights up word by word; no outline, no box round the sentence */
function buildPhrases(script) {
  phrases = []; ctx.font = `900 ${CAP.size}px Inter`; const sp = CAP.size * 0.26;
  script.lines.forEach((_, i) => { let cur = [];
    const ws = lineWords(i), put = () => { if (cur.length) phrases.push({ line: i, words: cur }); cur = []; };
    ws.forEach((w, k) => { cur.push(w); const stop = /[.,?!]$/, left = ws.slice(k + 1).findIndex((n) => stop.test(n.w)) + 1; if (stop.test(w.w) || cur.length >= 5 && left > 1) put(); }); put(); });
  phrases.forEach((p, k) => { const n = phrases[k + 1]; p.s = k ? p.words[0].s - 0.06 : 0; p.e = n ? n.words[0].s - 0.06 : T.dur;
    let x = 0, y = 0; p.at = p.words.map((w) => { const tw = ctx.measureText(w.w).width; if (x && x + tw > CAP.maxW) { x = 0; y++; } const o = { x, y, w: tw }; x += tw + sp; return o; }); });
}
function drawCaption(t) {
  const p = phrases.find((q) => t >= q.s && t < q.e); if (!p) return;
  ctx.save(); ctx.font = `900 ${CAP.size}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  p.words.forEach((w, i) => { const a = p.at[i], next = p.words[i + 1], on = t >= w.s - 0.03 && t < (next ? next.s - 0.03 : w.e + 0.12), said = t >= w.s - 0.03, x = CAP.x + a.x, y = CAP.y + a.y * CAP.lead - (on ? 10 * (1 - eo(seg(t, w.s - 0.03, w.s + 0.12))) : 0);
    if (on) { ctx.fillStyle = CAP.hot; ctx.beginPath(); ctx.roundRect(x - 16, y - CAP.size * 0.86, a.w + 32, CAP.size * 1.13, 18); ctx.fill(); }
    ctx.globalAlpha = said ? 1 : 0.3; ctx.fillStyle = on ? '#FFFFFF' : CAP.ink; ctx.fillText(w.w, x, y); ctx.globalAlpha = 1; });
  ctx.restore();
}
function draw(t) { t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; drawWorld(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; drawCaption(t); }

(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.ready;
    const script = await (await fetch('script.json', { cache: 'no-store' })).json(); await loadTiming();
    buildPhrases(script); const { cues, rooms } = buildWorld(script); OP.script = script;
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => rooms; OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.captions = () => phrases.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => w.w).join(' ') }));
    window.DURATION = T.dur; window.seek = draw; OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) { const t0 = performance.now(), loop = (n) => { draw(q.has('t') ? +q.get('t') : ((n - t0) / 1000) % T.dur); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
