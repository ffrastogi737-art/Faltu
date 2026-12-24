// NIGHT-SKY HUD look (built 24 Dec 2026): starfield, a moon drawn in code, thin-line measuring marks, horizon silhouettes. Own layout, no comic-pop kit.
import { ctx, W, H, lerp, seg, eo, eob, rnd, rr } from './core/lib.js';
import { L, Le } from './core/timing.js';
export let SERIES = '';
const WHITE = '#EAF2FF', LINE = 'rgba(160,190,255,0.55)', ORANGE = '#FFA95C', CYAN = '#7FE3FF', GOLD = '#FFE08A';
function sky(t, warm) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02030F'); g.addColorStop(0.55, warm ? '#2A1536' : '#0B1233'); g.addColorStop(1, warm ? '#5A2A2A' : '#101A44'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let k = 0; k < 90; k++) { const x = rnd(k + 1) * W, y = rnd(k + 200) * 1150, tw = 0.5 + 0.5 * Math.sin(t * (1 + rnd(k + 9) * 2) + k); ctx.globalAlpha = 0.25 + 0.6 * tw; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, 1.5 + 2.5 * rnd(k + 33), 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(120,150,255,0.10)'; ctx.lineWidth = 3; for (let r = 300; r < 1500; r += 260) { ctx.beginPath(); ctx.arc(540, 1250, r, Math.PI, 0); ctx.stroke(); }
}
function moon(x, y, r, col, glow = 1) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 2.2); g.addColorStop(0, col + '88'); g.addColorStop(1, col + '00'); ctx.globalAlpha = glow; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.clip();
  for (const [cx, cy, cr] of [[-0.35, -0.25, 0.22], [0.3, 0.1, 0.28], [-0.1, 0.45, 0.16], [0.45, -0.4, 0.12], [-0.5, 0.2, 0.1]]) { ctx.beginPath(); ctx.arc(x + cx * r, y + cy * r, cr * r, 0, 7); ctx.fillStyle = 'rgba(80,60,60,0.22)'; ctx.fill(); }
  ctx.restore();
}
function hills(y, flat) { ctx.fillStyle = '#04050C'; ctx.beginPath(); ctx.moveTo(-50, H); ctx.lineTo(-50, y); if (flat) ctx.lineTo(W + 50, y); else for (let x = -50; x <= W + 50; x += 30) ctx.lineTo(x, y - 40 * Math.sin(x * 0.011) - 28 * Math.sin(x * 0.027 + 1) - (x % 120 < 30 ? 30 : 0)); ctx.lineTo(W + 50, H); ctx.closePath(); ctx.fill();
  if (flat) { ctx.strokeStyle = 'rgba(255,170,100,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(300 + k * 30, y + 20 + k * 22); ctx.lineTo(780 - k * 30, y + 20 + k * 22); ctx.stroke(); } } }
function nail(x, y, w, p) { if (p <= 0) return; ctx.save(); ctx.translate(x, y + (1 - p) * 260); ctx.globalAlpha = Math.min(1, p * 1.5);
  rr(-w / 2, -w * 0.62, w, w * 1.25, w * 0.42); ctx.fillStyle = 'rgba(255,205,190,0.30)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#FFC9B8'; ctx.lineWidth = 9; ctx.stroke();
  rr(-w * 0.42, -w * 0.5, w * 0.84, w * 0.62, w * 0.3); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
function label(text, x, y, size, col, a = 1, w = 900) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `800 ${size}px Inter`; ctx.letterSpacing = size * 0.12 + 'px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; while (ctx.measureText(text).width > w && size > 20) { size -= 2; ctx.font = `800 ${size}px Inter`; ctx.letterSpacing = size * 0.12 + 'px'; } ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore(); }
function bracket(x0, x1, y, p) { if (p <= 0) return; const xm = (x0 + x1) / 2, a = lerp(xm, x0, p), b = lerp(xm, x1, p); ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.moveTo(a, y - 24); ctx.lineTo(a, y + 24); ctx.moveTo(b, y - 24); ctx.lineTo(b, y + 24); ctx.stroke(); }
export function buildShots(script) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  script.lines.forEach((ln, i) => {
    const v = ln.vis, st = i === 0 ? 0 : Math.max(L(i) - 0.08, 0), ls = L(i) - st;
    if (i > 0) cue(st, 'swoosh'); cue(st + ls + 0.2, 'pop'); if (v.fx === 'hit') cue(st + ls + 0.3, 'hit');
    S.push({ id: `S${String(i).padStart(2, '0')}`, at: st, cam: [540, 700], zoom: 0.04, note: `${v.k} ${v.tag || v.head}`, draw(lt, d, t) {
      const low = v.pos === 'low' || v.pos === 'sea', warm = low;
      sky(t, warm); const rise = eo(seg(lt, 0, 0.5)), a = eo(seg(lt, ls - 0.05, ls + 0.3));
      if (v.k === 'M') {
        if (v.pos === 'both') {
          const R = 190; moon(290, lerp(1050, 780, rise), R, ORANGE); hills(1090, false); moon(790, lerp(420, 380, rise), R, '#E9EEF8');
          bracket(290 - R, 290 + R, 1130, eo(seg(lt, ls, ls + 0.5))); bracket(790 - R, 790 + R, 700, eo(seg(lt, ls, ls + 0.5)));
          label('LOW', 290, 1080, 44, ORANGE, a); label('HIGH', 790, 640, 44, CYAN, a);
          if (v.nail) { nail(290, 780, 2.3 * R, eo(seg(lt, ls + 0.3, ls + 0.7))); nail(790, 380, 2.3 * R, eo(seg(lt, ls + 0.3, ls + 0.7))); }
        } else {
          const R = 230, my = v.pos === 'high' ? 560 : 900; const c = v.pos === 'high' ? '#E9EEF8' : ORANGE;
          moon(540, lerp(my + 200, my, rise), R, c); if (v.pos !== 'high') hills(1100, v.pos === 'sea');
          if (v.nail) nail(540, my, 2.3 * R, eo(seg(lt, ls - 0.1, ls + 0.35)));
        }
        label(v.tag, 540, 1270, 56, WHITE, a, 900); if (v.sub) label(v.sub, 540, 1340, 38, CYAN, a, 800);
      } else {
        const R = 150; moon(540, 520, R, '#E9EEF8', 0.6); ctx.save(); ctx.translate(540, 520); ctx.font = '900 260px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3B2A8F'; ctx.globalAlpha = eo(seg(lt, 0.1, 0.5)); if (v.head.startsWith('WHY')) ctx.fillText('?', 0, 10); else { ctx.strokeStyle = '#FF6B7A'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-R * 1.1, -R * 1.1); ctx.lineTo(R * 1.1, R * 1.1); ctx.moveTo(R * 1.1, -R * 1.1); ctx.lineTo(-R * 1.1, R * 1.1); ctx.stroke(); } ctx.restore();
        label(v.head, 540, 1000, 92, WHITE, a, 940); label(v.sub, 540, 1130, 40, CYAN, a, 900);
      }
    } });
  });
  return { shots: S, cues: CUES };
}
