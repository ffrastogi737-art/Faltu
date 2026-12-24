// TERMINAL LOG look (built 24 Dec 2026): dark window, typed prompt lines that scroll up, amber output, ASCII progress bar. Own layout and motion, no comic-pop circle / burst kit.
import { ctx, W, H, lerp, seg, eo, eob, rr } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
export let SERIES = '';
const MINT = '#3EF2B0', AMBER = '#FFC247', RED = '#FF5C6C', DIM = '#5B6B7B', WHITE = '#EAF2FF', MONO = '"DejaVu Sans Mono", "Liberation Mono", monospace';

function bg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1B1550'); g.addColorStop(1, '#0A0B22'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.strokeStyle = 'rgba(120,140,255,0.08)'; ctx.lineWidth = 2; const o = (t * 20) % 60;
  for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
  for (let y = -60 + o; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
}
function windowFrame(title) {
  ctx.save(); ctx.shadowColor = 'rgba(62,242,176,0.45)'; ctx.shadowBlur = 50; rr(70, 160, 940, 1180, 34); ctx.fillStyle = '#0B1020'; ctx.fill(); ctx.restore();
  rr(70, 160, 940, 1180, 34); ctx.lineWidth = 6; ctx.strokeStyle = MINT; ctx.stroke();
  ctx.save(); rr(70, 160, 940, 1180, 34); ctx.clip(); ctx.fillStyle = '#16203A'; ctx.fillRect(70, 160, 940, 96); ctx.restore();
  [[RED, 130], [AMBER, 190], [MINT, 250]].forEach(([c, x]) => { ctx.beginPath(); ctx.arc(x, 208, 17, 0, 7); ctx.fillStyle = c; ctx.fill(); });
  ctx.font = `700 38px ${MONO}`; ctx.fillStyle = DIM; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 600, 210);
}
function fit(text, size, maxW, weight = 800) { ctx.font = `${weight} ${size}px ${MONO}`; const w = ctx.measureText(text).width; return w > maxW ? size * maxW / w : size; }
function entry(e, y, dim, typed, outP, bar) {          // one prompt + output block, baseline y of the prompt line
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `800 62px ${MONO}`; ctx.fillStyle = dim ? DIM : MINT; ctx.fillText('$', 110, y);
  const cmd = e.cmd.slice(0, Math.floor(e.cmd.length * typed)); ctx.fillStyle = dim ? DIM : WHITE; ctx.fillText(cmd, 180, y);
  if (e.out && outP > 0) e.out.forEach((o, k) => { const sz = fit(o, 78, 840); ctx.font = `900 ${sz}px ${MONO}`; const w = ctx.measureText(o).width;
    if (!dim) { ctx.fillStyle = 'rgba(255,194,71,0.16)'; ctx.fillRect(110, y + 62 + k * 100, w + 20, sz + 14); }
    ctx.fillStyle = dim ? '#8A7A4E' : AMBER; ctx.fillText(o.slice(0, Math.ceil(o.length * Math.min(1, outP * 1.6))), 120, y + 120 + k * 100); });
  if (bar !== undefined) { const n = 16, f = Math.round(bar * n); ctx.font = `800 52px ${MONO}`; ctx.fillStyle = MINT; ctx.fillText('[' + '#'.repeat(f) + '.'.repeat(n - f) + '] ' + String(Math.round(bar * 100)).padStart(3, ' ') + '%', 120, y + 250); }
}
export function buildShots(script) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const lines = script.lines; let hold = 0; const cut = (i) => (i === 0 ? 0 : Math.max(L(i) - 0.08, hold));
  const ents = lines.map((ln) => ln.vis);
  lines.forEach((ln, i) => {
    const v = ln.vis, st = cut(i), ls = L(i) - st, le = Le(i) - st;
    if (i > 0) cue(st, 'swoosh');
    const tp = 0.55, outAt = Math.max(ls + 0.1, tp + 0.05);
    let pAt = outAt;
    if (v.k === 'S') { pAt = (() => { try { return Wd('burn', i) - st; } catch { return outAt + 0.3; } })(); cue(st + 0.05, 'riser', { dur: Math.max(0.3, pAt - 0.05) }); cue(st + pAt, 'boom'); cue(st + pAt + 0.1, 'ding'); hold = st + pAt + 0.75; }
    else { cue(st + outAt, 'pop'); if (v.fx === 'hit') cue(st + outAt + 0.1, 'hit'); }
    S.push({ id: `S${String(i).padStart(2, '0')}`, at: st, cam: [540, 800], zoom: 0.03, note: `${v.k} ${v.cmd}`, draw(lt, d, t) {
      bg(t); windowFrame('sunburn.sh  -  zsh');
      const slide = 1 - eo(seg(lt, 0, 0.3)), bottom = 900;
      ctx.save(); rr(70, 256, 940, 1084, 0); ctx.clip();
      for (let k = Math.max(0, i - 2); k < i; k++) { const dist = i - k; entry(ents[k].k === 'S' ? { cmd: ents[k].cmd, out: [ents[k].big] } : ents[k], bottom - dist * 340 + slide * 340, true, 1, 1); }
      ctx.restore();
      const cur = v.k === 'S' ? { cmd: v.cmd } : v;
      const typed = Math.min(1, eo(seg(lt, 0.05, tp)));
      entry(cur, bottom + slide * 0, false, typed, v.k === 'S' ? 0 : eo(seg(lt, outAt, outAt + 0.3)), v.k === 'S' ? undefined : Math.min(1, lt / Math.max(0.5, d - 0.3)));
      if (typed >= 1 && Math.floor(t * 2.4) % 2 === 0 && lt < outAt) { ctx.fillStyle = WHITE; ctx.fillRect(180 + ctx.measureText(cur.cmd).width + 6, bottom - 28, 26, 56); }
      if (v.k === 'S' && lt > pAt - 0.05) { const p = eob(seg(lt, pAt - 0.05, pAt + 0.2)), j = lt < pAt + 0.4 ? (Math.sin(lt * 90) * 6) : 0; ctx.save(); ctx.translate(540 + j, bottom + 200); ctx.scale(p, p); ctx.font = `900 ${fit(v.big, 300, 800, 900)}px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = RED; ctx.fillText(v.big, 8, 8); ctx.fillStyle = AMBER; ctx.fillText(v.big, 0, 0);
        ctx.font = `800 48px ${MONO}`; ctx.fillStyle = MINT; ctx.fillText(v.label, 0, 150); ctx.restore(); }
    } });
  });
  return { shots: S, cues: CUES };
}
