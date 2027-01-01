// 119 · PRESSING YOUR EYE CAN SLOW YOUR HEART: pastel-lens look (peach lab-poster, giant flat eye, nerve diagram, ECG line).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { peach: '#FFD9C2', peach2: '#FFCBAE', ink: '#23384F', teal: '#2BB3A3', coral: '#F2546B', sky: '#8FD3F4', white: '#FFFFFF', yel: '#FFD23F', skin: '#F4B393', skinD: '#DC9070', nerve: '#7B5CFA' };

function bg(t) {
  ctx.fillStyle = P.peach; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.fillStyle = P.peach2; for (let i = -6; i < 16; i++) { ctx.beginPath(); const x = i * 180 + (t * 20) % 180; ctx.moveTo(x, -50); ctx.lineTo(x + 70, -50); ctx.lineTo(x - 900 + 70, 2000); ctx.lineTo(x - 900, 2000); ctx.fill(); } ctx.restore();
}
function eye(cx, cy, s, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const sq = o.press ?? 0, lx = o.look ?? 0;
  ctx.beginPath(); ctx.moveTo(-330, 0); ctx.quadraticCurveTo(0, -260 + sq * 120, 330, 0); ctx.quadraticCurveTo(0, 240 - sq * 60, -330, 0); ctx.closePath();
  ctx.fillStyle = P.white; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = P.ink; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.arc(lx * 40, sq * 14, 135 - sq * 14, 0, 7); ctx.fillStyle = P.teal; ctx.fill();
  ctx.beginPath(); ctx.arc(lx * 40, sq * 14, 66 + (o.pupil ?? 0) * 22, 0, 7); ctx.fillStyle = P.ink; ctx.fill();
  ctx.beginPath(); ctx.arc(lx * 40 - 34, sq * 14 - 36, 22, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = P.ink; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 90, -120 - 100 * (1 - Math.abs(i) / 4) + sq * 100); ctx.lineTo(i * 100, -170 - 100 * (1 - Math.abs(i) / 4) + sq * 100); ctx.stroke(); }
  ctx.restore();
}
function heart(x, y, s, beat = 0, col = P.coral) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + 0.14 * beat), s * (1 + 0.14 * beat)); ctx.beginPath();
  ctx.moveTo(0, 90); ctx.bezierCurveTo(-170, -20, -120, -130, 0, -50); ctx.bezierCurveTo(120, -130, 170, -20, 0, 90); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-60, -50, 28, 16, -0.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(); ctx.restore();
}
function finger(x, y, ang = -1.2) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rr(-42, -44, 340, 88, 44); ctx.fillStyle = P.skinD; ctx.fill(); rr(-46, -48, 130, 92, 46); ctx.fillStyle = P.skin; ctx.fill();
  ctx.beginPath(); ctx.ellipse(14, -2, 18, 26, 0, 0, 7); ctx.fillStyle = '#FFE6D8'; ctx.fill(); ctx.restore();
}
function tag(text, x, y, size, sc = 1, bgc = P.ink, fg = P.white) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function stem(x, y, s = 1, col = P.sky) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-90, -120); ctx.quadraticCurveTo(-130, 0, -60, 150); ctx.lineTo(60, 150); ctx.quadraticCurveTo(130, 0, 90, -120); ctx.quadraticCurveTo(0, -170, -90, -120); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.restore(); }
function pathPts(pts, u) { // point along polyline at fraction u
  const seglen = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(l); tot += l; }
  let d = clamp(u) * tot; for (let i = 0; i < seglen.length; i++) { if (d <= seglen[i] || i === seglen.length - 1) { const f = d / seglen[i]; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } d -= seglen[i]; }
}
function drawPath(pts, u, col, w = 18) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  const n = 40; for (let i = 1; i <= n; i++) { const p = pathPts(pts, u * i / n); ctx.lineTo(p[0], p[1]); } ctx.stroke(); ctx.restore(); }
function ecg(x0, y0, w, h, bpm, t, col = P.ink) { // scrolling ECG
  ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.beginPath(); const per = 60 / bpm;
  for (let i = 0; i <= w; i += 4) { const ph = (((i / w) * 3 - t / per * 0) % 1 + 1) % 1; const tt = (i / w * 3 * 0 + (i / 120) - t * (bpm / 60)) % 1; const p = (tt + 1) % 1;
    let y = 0; if (p > 0.40 && p < 0.44) y = -0.2; else if (p >= 0.44 && p < 0.47) y = 1; else if (p >= 0.47 && p < 0.5) y = -0.5; else if (p > 0.62 && p < 0.72) y = -0.25 * Math.sin((p - 0.62) / 0.1 * Math.PI);
    i === 0 ? ctx.moveTo(x0, y0 - y * h) : ctx.lineTo(x0 + i, y0 - y * h); }
  ctx.stroke(); ctx.restore(); }
function beatAt(t, bpm) { const p = (t * bpm / 60) % 1; return Math.exp(-p * 7); }

export function buildShots() {
  CAP.y = 250; CAP.size = 125;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const NERVE = [[540, 760], [540, 880], [420, 960], [420, 1060]];       // eye -> brainstem
  const VAGUS = [[420, 1080], [440, 1250], [640, 1320], [660, 1420]];    // brainstem -> heart

  { const st = cut(0), pr = Wd('pressing', 0) - st + 0.4;
    add({ id: 'E01', at: st, cam: [540, 850], zoom: 0.1, note: 'giant eye, finger presses the lid, heart below slows',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0.3, pr)); const press = k * (0.6 + 0.4 * Math.sin(lt * 5) * (lt > pr ? 1 : 0));
        eye(540, 800, 1.1, { press, look: Math.sin(lt * 2) * 0.5, pupil: press });
        finger(lerp(1250, 700, k), lerp(1300, 620, k), -2.55);
        heart(540, 1250, 1.1, beatAt(lt, lerp(95, 60, clamp(lt / d))));
      } });
    cue(st, 'whoosh'); cue(st + pr, 'pop'); for (let b = 0; b < 3; b++) cue(st + 0.8 + b * 0.9, 'heartbeat', { gain: 0.4 }); }

  { const st = cut(1), run = Wd('nerve', 1) - st;
    add({ id: 'E02', at: st, cam: [540, 950], zoom: 0.08, note: 'eye and brainstem appear, nerve draws between them',
      draw(lt, d, t) { bg(t); eye(540, 560, 0.55, { look: Math.sin(lt * 2) });
        const u = eo(seg(lt, run, d - 0.1)); drawPath([[540, 690], ...NERVE], u, P.nerve, 20);
        stem(420, 1160, 0.9, P.sky);
        tag('EYE', 880, 560, 58, eob(seg(lt, 0.15, 0.45))); tag('BRAINSTEM', 420, 1440, 56, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + run, 'slide', { dur: 1.0, gain: 0.4 }); }

  { const st = cut(2), tg = Wd('trigeminal', 2) - st;
    add({ id: 'E02b', at: st, cam: [540, 950], zoom: 0.08, note: 'nerve glows, TRIGEMINAL tag',
      draw(lt, d, t) { bg(t); eye(540, 560, 0.55, { look: Math.sin(lt * 2) }); drawPath([[540, 690], ...NERVE], 1, P.nerve, 20 + 6 * Math.sin(lt * 8));
        stem(420, 1160, 0.9, P.sky); tag('TRIGEMINAL NERVE', 700, 900, 54, eob(seg(lt, tg, tg + 0.3)), P.nerve);
        const f = seg(lt, tg + 0.4, d); ctx.save(); ctx.globalAlpha = eo(f); ctx.fillStyle = P.ink; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.fillText('big nerve of the face', 700, 975); ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + tg, 'pop', { gain: 0.5 }); }

  { const st = cut(6), fi = Wd('fifth', 6) - st;
    add({ id: 'E05b', at: st, cam: [540, 950], zoom: 0.08, note: 'BPM bar drops 20 percent',
      draw(lt, d, t) { bg(t); const k = eio(seg(lt, 0.3, fi + 0.4)); const bpm = lerp(80, 64, k);
        heart(540, 620, 1.1, beatAt(t, bpm)); tag(Math.round(bpm) + ' BPM', 540, 880, 70, 1, P.ink);
        rr(240, 1010, 600, 70, 35); ctx.fillStyle = 'rgba(35,56,79,0.2)'; ctx.fill(); rr(240, 1010, 600 * (bpm / 80), 70, 35); ctx.fillStyle = P.coral; ctx.fill();
        ctx.lineWidth = 8; ctx.strokeStyle = P.ink; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(240 + 600 * 0.8, 990); ctx.lineTo(240 + 600 * 0.8, 1100); ctx.stroke(); ctx.setLineDash([]);
        tag('-20 %', 540, 1230, 90, eob(seg(lt, fi, fi + 0.3)), P.coral);
      } });
    cue(st, 'whoosh'); cue(st + fi, 'pop'); cue(st + 0.5, 'heartbeat', { gain: 0.4 }); }

  { const st = cut(8), off = Wd('skip', 8) - st;
    add({ id: 'E06b', at: st, cam: [540, 950], zoom: 0.06, note: 'switch that wobbles, cannot be flipped',
      draw(lt, d, t) { bg(t); const w = Math.sin(lt * 14) * 0.06 * Math.exp(-((lt % 1.2)) * 3);
        rr(290, 700, 500, 260, 130); ctx.fillStyle = P.teal; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = P.ink; ctx.stroke();
        ctx.beginPath(); ctx.arc(670 + w * 300, 830, 100, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
        ctx.save(); ctx.globalAlpha = eo(seg(lt, off, off + 0.3)); ctx.strokeStyle = P.coral; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(270, 660); ctx.lineTo(810, 1000); ctx.moveTo(810, 660); ctx.lineTo(270, 1000); ctx.stroke(); ctx.restore();
        tag('AUTOMATIC', 540, 1160, 70, eob(seg(lt, 0.2, 0.5)), P.ink); tag('NO OFF SWITCH', 540, 1300, 60, eob(seg(lt, off, off + 0.3)), P.coral);
      } });
    cue(st, 'whoosh'); cue(st + off, 'thud', { gain: 0.5 }); }

  { const st = cut(3), press = Wd('press', 3) - st;
    add({ id: 'E03', at: st, cam: [540, 950], zoom: 0.08, note: 'finger presses, signal dots run along the nerve',
      draw(lt, d, t) { bg(t); const pk = eo(seg(lt, 0, press)); eye(540, 560, 0.55, { press: pk * 0.8, pupil: pk });
        finger(lerp(1100, 640, pk), lerp(900, 470, pk), -2.6);
        drawPath([[540, 690], ...NERVE], 1, P.nerve, 20); stem(420, 1160, 0.9, P.sky);
        for (let i = 0; i < 4; i++) { const u = ((lt - press) * 0.9 - i * 0.18); if (lt > press && u > 0 && u < 1) { const p = pathPts([[540, 690], ...NERVE], u); ctx.beginPath(); ctx.arc(p[0], p[1], 22, 0, 7); ctx.fillStyle = P.yel; ctx.fill(); } }
        tag('SIGNAL IN', 800, 880, 56, eob(seg(lt, press, press + 0.3)), P.nerve);
      } });
    cue(st, 'whoosh'); cue(st + press, 'pop'); }

  { const st = cut(4), vg = Wd('vagus', 4) - st;
    add({ id: 'E04', at: st, cam: [540, 1150], zoom: 0.08, note: 'brainstem answers: vagus nerve draws down to the heart',
      draw(lt, d, t) { bg(t); drawPath([[540, 690], ...NERVE], 1, P.nerve, 20); eye(540, 560, 0.55, { press: 0.5, pupil: 0.5 }); stem(420, 1160, 0.9, P.sky);
        const u = eo(seg(lt, 0.25, d - 0.1)); drawPath(VAGUS, u, P.coral, 20);
        heart(660, 1500, 0.7, beatAt(t, 90)); tag('VAGUS NERVE', 780, 1250, 54, eob(seg(lt, vg, vg + 0.3)), P.coral);
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'slide', { dur: 0.9, gain: 0.4 }); }

  { const st = cut(5), sl = Wd('slower', 5) - st;
    add({ id: 'E05', at: st, cam: [540, 950], zoom: 0.1, note: 'big heart, ECG slows, BPM counts down',
      draw(lt, d, t) { bg(t); const bpm = lerp(90, 58, eio(seg(lt, 0.2, sl + 0.6)));
        heart(540, 720, 1.5, beatAt(t * 1.0, bpm));
        rr(90, 1040, 900, 360, 40); ctx.fillStyle = '#EAF7F1'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = P.ink; ctx.stroke();
        ecg(120, 1240, 840, 120, bpm, t);
        tag(Math.round(bpm) + ' BPM', 540, 1100, 64, 1, P.ink);
        tag('SLOWER', 540, 1500, 66, eob(seg(lt, sl, sl + 0.3)), P.coral);
      } });
    cue(st, 'whoosh'); for (let b = 0; b < 3; b++) cue(st + 0.2 + b * 0.8, 'heartbeat', { gain: 0.4 }); }

  { const st = cut(7), nm = Wd('oculocardiac', 7) - st;
    add({ id: 'E06', at: st, cam: [540, 900], zoom: 0.08, note: 'eye + heart linked, big name tag',
      draw(lt, d, t) { bg(t); eye(270, 800, 0.45, { look: Math.sin(lt * 2) }); heart(810, 800, 0.85, beatAt(lt, 70));
        ctx.lineWidth = 16; ctx.strokeStyle = P.nerve; ctx.setLineDash([22, 18]); ctx.lineDashOffset = -lt * 60; ctx.beginPath(); ctx.moveTo(400, 800); ctx.lineTo(670, 800); ctx.stroke(); ctx.setLineDash([]);
        tag('OCULO', 270, 1020, 70, eob(seg(lt, nm, nm + 0.3)), P.teal); tag('CARDIAC', 810, 1020, 70, eob(seg(lt, nm + 0.2, nm + 0.5)), P.coral); tag('REFLEX', 540, 1200, 90, eob(seg(lt, nm + 0.45, nm + 0.8)), P.ink);
      } });
    cue(st, 'whoosh'); cue(st + nm, 'pop'); cue(st + nm + 0.3, 'pop', { gain: 0.5 }); cue(st + nm + 0.6, 'ding', { gain: 0.5 }); }

  { const st = cut(9), sg = Wd('surgeons', 9) - st;
    add({ id: 'E07', at: st, cam: [540, 950], zoom: 0.06, note: 'monitor with ECG, eye under lamp',
      draw(lt, d, t) { bg(t);
        ctx.beginPath(); ctx.moveTo(540, 250); ctx.lineTo(320, 780); ctx.lineTo(760, 780); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
        eye(540, 900, 0.7, { press: 0.5 + 0.2 * Math.sin(lt * 4), pupil: 0.3 });
        rr(200, 1200, 680, 300, 30); ctx.fillStyle = '#EAF7F1'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = P.ink; ctx.stroke(); ecg(230, 1370, 620, 80, 62, t);
        tag('SURGEONS WATCH', 540, 1160, 54, eob(seg(lt, sg, sg + 0.3)), P.ink);
      } });
    cue(st, 'whoosh'); cue(st + sg, 'pop', { gain: 0.5 }); cue(st + 0.6, 'tock', { gain: 0.4 }); }

  { const st = cut(10);
    add({ id: 'E08', at: st, cam: [540, 900], zoom: 0.05, note: 'loop: eye pressed, heart slows',
      draw(lt, d, t) { bg(t); const k = eo(seg(lt, 0.1, 0.7)); eye(540, 640, 0.9, { press: k * 0.8, pupil: k }); finger(lerp(1200, 690, k), lerp(1000, 520, k), -2.6);
        heart(540, 1250, 1.0, beatAt(lt, lerp(90, 58, clamp(lt / d))));
      } });
    cue(st, 'whoosh'); cue(st + 0.7, 'pop'); cue(st + 1.0, 'heartbeat', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
