// 122 · BRIGHT LIGHT CAN MAKE YOU SNEEZE: sun-profile look (sunrise gradient, huge sun, big side-profile head, glowing nerve lines, caption band low).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { CAP } from './core/captions.js';

const P = { sky1: '#FF8A3D', sky2: '#FFD36B', sky3: '#2A9D9A', ink: '#3B1F2B', skin: '#F6BE9A', skinD: '#E89F78', brain: '#F7A6C2', optic: '#FFE14A', tri: '#FF4F8B', white: '#FFFFFF', teal: '#1E8F8C', red: '#E8475F' };
const HEAD = [[380, 1240], [190, 950], [250, 600], [470, 430], [720, 440], [810, 640], [850, 720], [960, 870], [880, 905], [905, 965], [875, 1000], [860, 1080], [720, 1150], [650, 1240]];

function bg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.sky1); g.addColorStop(0.55, P.sky2); g.addColorStop(1, P.sky3); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
function sun(t, k = 1, cx = 880, cy = 330) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.15); ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1500 * k, i * Math.PI / 8, i * Math.PI / 8 + Math.PI / 16); ctx.closePath(); ctx.fill(); }
  ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, 150 * k, 0, 7); ctx.fillStyle = '#FFF6B8'; ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 90; ctx.fill(); ctx.shadowBlur = 0;
}
function headPath() { ctx.beginPath(); ctx.moveTo(...HEAD[0]); for (let i = 1; i < HEAD.length; i++) { const a = HEAD[i - 1], b = HEAD[i]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.lineTo(...HEAD[HEAD.length - 1]); ctx.closePath(); }
/** side profile head; squint 0..1 closes the eye, brain shows the brain; dx shakes */
function head(o = {}) {
  const sq = o.squint ?? 0, brain = o.brain ?? 0, dx = o.dx ?? 0;
  ctx.save(); ctx.translate(dx, 0); headPath(); ctx.fillStyle = P.skin; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke();
  if (brain > 0) { ctx.save(); ctx.globalAlpha = brain; ctx.beginPath(); ctx.ellipse(470, 640, 190, 130, 0.1, 0, 7); ctx.fillStyle = P.brain; ctx.fill(); ctx.lineWidth = 10; ctx.stroke(); ctx.beginPath(); ctx.moveTo(400, 600); ctx.quadraticCurveTo(470, 540, 540, 610); ctx.moveTo(380, 680); ctx.quadraticCurveTo(470, 620, 560, 690); ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(775, 735, 55, 40 * (1 - sq * 0.85), 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
  if (sq < 0.7) { ctx.beginPath(); ctx.arc(792, 735, 20 * (1 - sq), 0, 7); ctx.fillStyle = P.ink; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(705, 680); ctx.quadraticCurveTo(775, 655 + sq * 22, 845, 690); ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(905, 880, 10, 6, 0, 0, 7); ctx.fillStyle = P.ink; ctx.fill();
  ctx.restore();
}
const OPT = [[770, 735], [640, 700], [540, 690]], TRI = [[540, 690], [640, 800], [770, 870], [890, 880]];
function path(pts, u, col, w = 20) { if (u <= 0) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.beginPath();
  const n = 40; for (let i = 0; i <= n; i++) { const p = at(pts, u * i / n); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.restore(); }
function at(pts, u) { const l = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); l.push(d); tot += d; } let d = clamp(u) * tot;
  for (let i = 0; i < l.length; i++) { if (d <= l[i] || i === l.length - 1) { const f = Math.min(1, d / l[i]); return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } d -= l[i]; } }
function dot(pts, u, col) { const p = at(pts, u); ctx.beginPath(); ctx.arc(p[0], p[1], 20, 0, 7); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0; }
function tag(text, x, y, size, sc = 1, bgc = P.ink, fg = '#fff') {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); ctx.fillStyle = bgc; ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
function burst(x, y, r, sc, col = '#FFFFFF', rot = 0) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = i % 2 ? r * 0.6 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.restore(); }
function achoo(x, y, s, sc, txt = 'ACHOO!') { if (sc <= 0) return; burst(x, y, 230 * s, sc, '#FFFFFF', 0.2); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc); ctx.font = `900 ${110 * s}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 16; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = P.red; ctx.fillText(txt, 0, 0); ctx.restore(); }
function person(x, y, s, col, on) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, -60, 40, 0, 7); ctx.fillStyle = on ? P.red : col; ctx.fill(); rr(-46, -10, 92, 110, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = P.ink; ctx.beginPath(); ctx.arc(0, -60, 40, 0, 7); ctx.stroke(); rr(-46, -10, 92, 110, 30); ctx.stroke(); ctx.restore(); }

export function buildShots() {
  CAP.y = 1430; CAP.size = 125;
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const W1 = (w, i) => Wd(w, i) - cut(i);

  { const st = cut(0), z = W1('sneeze', 0);
    add({ id: 'Z01', at: st, cam: [540, 800], zoom: 0.09, note: 'huge sun, head squints, ACHOO',
      draw(lt, d, t) { bg(t); sun(t, 1 + 0.15 * Math.sin(lt * 3)); head({ squint: eo(seg(lt, 0.2, z)) }); achoo(830, 800, 0.7, eob(seg(lt, z, z + 0.25))); } });
    cue(st, 'whoosh'); cue(st + z, 'hit', { gain: 0.6 }); }

  { const st = cut(1), r = W1('reflex', 1);
    add({ id: 'Z02', at: st, cam: [540, 800], zoom: 0.07, note: 'head shakes, REFLEX tag',
      draw(lt, d, t) { bg(t); sun(t, 0.7); head({ squint: 0.5, dx: Math.sin(lt * 20) * 6 * eo(seg(lt, r, r + 0.3)) }); tag('NO OFF SWITCH', 540, 1170, 70, eob(seg(lt, r + 0.2, r + 0.5)), P.ink); } });
    cue(st, 'whoosh'); cue(st + r, 'thud', { gain: 0.5 }); }

  { const st = cut(2), p = W1('photic', 2);
    add({ id: 'Z03', at: st, cam: [540, 800], zoom: 0.07, note: 'sun plus PHOTIC = LIGHT',
      draw(lt, d, t) { bg(t); sun(t, 1.3, 540, 560); tag('PHOTIC', 540, 840, 120, eob(seg(lt, p, p + 0.3)), P.ink); tag('= LIGHT', 540, 1010, 90, eob(seg(lt, p + 0.9, p + 1.2)), P.white, P.ink); } });
    cue(st, 'whoosh'); cue(st + p, 'pop'); }

  { const st = cut(3), pc = W1('percent', 3);
    add({ id: 'Z04', at: st, cam: [540, 800], zoom: 0.07, note: 'ten people, three lit up',
      draw(lt, d, t) { bg(t); for (let i = 0; i < 10; i++) { const x = 140 + (i % 5) * 200, y = 560 + Math.floor(i / 5) * 330, k = eo(seg(lt, i * 0.05, 0.3 + i * 0.05)); person(x, y, 1.6 * k, P.skinD, i < 3 && lt > pc); }
        tag('10 TO 30 IN 100', 540, 1210, 80, eob(seg(lt, pc, pc + 0.3)), P.ink); } });
    cue(st, 'whoosh'); cue(st + pc, 'pop'); }

  { const st = cut(4), o = W1('optic', 4);
    add({ id: 'Z05', at: st, cam: [540, 800], zoom: 0.07, note: 'yellow optic nerve from eye to brain',
      draw(lt, d, t) { bg(t); sun(t, 0.6); head({ brain: 1 }); const u = eo(seg(lt, o - 0.2, o + 1.3)); path(OPT, u, P.optic, 22); if (u > 0 && u < 1) dot(OPT, u, P.optic);
        tag('OPTIC NERVE', 460, 1170, 64, eob(seg(lt, o, o + 0.3)), P.optic, P.ink); } });
    cue(st, 'whoosh'); cue(st + o, 'slide', { dur: 1.1, gain: 0.4 }); }

  { const st = cut(5), tr = W1('trigeminal', 5);
    add({ id: 'Z06', at: st, cam: [540, 800], zoom: 0.07, note: 'pink trigeminal nerve brain to nose',
      draw(lt, d, t) { bg(t); sun(t, 0.6); head({ brain: 1 }); path(OPT, 1, P.optic, 22); const u = eo(seg(lt, tr - 0.2, tr + 1.2)); path(TRI, u, P.tri, 22); if (u > 0 && u < 1) dot(TRI, u, P.tri);
        tag('TRIGEMINAL NERVE', 540, 1170, 58, eob(seg(lt, tr, tr + 0.3)), P.tri); } });
    cue(st, 'whoosh'); cue(st + tr, 'slide', { dur: 1.1, gain: 0.4 }); }

  { const st = cut(6), x = W1('cross', 6);
    add({ id: 'Z07', at: st, cam: [540, 800], zoom: 0.07, note: 'both nerves meet, spark at the crossing, question mark',
      draw(lt, d, t) { bg(t); sun(t, 0.6); head({ brain: 1 }); path(OPT, 1, P.optic, 22); path(TRI, 1, P.tri, 22); const k = eo(seg(lt, x, x + 0.3)); burst(540, 690, 90, k * (1 + 0.15 * Math.sin(lt * 14)), P.optic, lt * 2);
        tag('NERVES MEET', 540, 1170, 70, eob(seg(lt, x, x + 0.3)), P.ink); tag('AN IDEA, NOT PROVEN', 540, 1350, 40, eob(seg(lt, x + 0.5, x + 0.8)), P.white, P.ink); } });
    cue(st, 'whoosh'); cue(st + x, 'ding', { gain: 0.5 }); }

  { const st = cut(7), it = W1('itch', 7);
    add({ id: 'Z08', at: st, cam: [540, 800], zoom: 0.07, note: 'nose glows with itch squiggles',
      draw(lt, d, t) { bg(t); sun(t, 0.6); head({ brain: 1 }); path(OPT, 1, P.optic, 22); path(TRI, 1, P.tri, 22); const k = eo(seg(lt, it, it + 0.3)); ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = P.red; ctx.lineWidth = 12; ctx.lineCap = 'round';
        for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx.lineTo(930 + j * 26 + (i % 2 ? 14 : -14), 780 + i * 16 - j * 20 + Math.sin(lt * 15 + j) * 4); ctx.stroke(); } ctx.restore();
        tag('ITCH?', 760, 1170, 90, eob(seg(lt, it, it + 0.3)), P.red); } });
    cue(st, 'whoosh'); cue(st + it, 'pop'); }

  { const st = cut(8), z = W1('sneeze', 8);
    add({ id: 'Z09', at: st, cam: [540, 800], zoom: 0.08, note: 'ACHOO bursts, sometimes more than once',
      draw(lt, d, t) { bg(t); sun(t, 0.7); head({ squint: 0.9, dx: Math.sin(lt * 25) * 7 * eo(seg(lt, z, z + 0.2)) }); achoo(800, 640, 0.75, eob(seg(lt, z, z + 0.25)));
        achoo(300, 1080, 0.55, eob(seg(lt, z + 0.9, z + 1.15)), 'ACHOO!'); } });
    cue(st, 'whoosh'); cue(st + z, 'hit', { gain: 0.6 }); cue(st + z + 0.9, 'hit', { gain: 0.4 }); }

  { const st = cut(9), f = W1('families', 9);
    add({ id: 'Z10', at: st, cam: [540, 800], zoom: 0.07, note: 'three generations of people lit',
      draw(lt, d, t) { bg(t); sun(t, 0.8, 540, 330); for (let i = 0; i < 3; i++) { const k = eo(seg(lt, i * 0.15, 0.4 + i * 0.15)); person(240 + i * 300, 780 + (i === 1 ? 0 : 60), (i === 1 ? 2.2 : 1.8) * k, P.skinD, lt > f); }
        tag('RUNS IN FAMILIES', 540, 1170, 70, eob(seg(lt, f, f + 0.3)), P.ink); } });
    cue(st, 'whoosh'); cue(st + f, 'pop'); }

  { const st = cut(10), z = W1('sneeze', 10);
    add({ id: 'Z11', at: st, cam: [540, 800], zoom: 0.06, note: 'loop: sun and squinting head',
      draw(lt, d, t) { bg(t); sun(t, 1 + 0.15 * Math.sin(lt * 3)); head({ squint: 0.7 }); achoo(830, 800, 0.7, eob(seg(lt, z, z + 0.25))); } });
    cue(st, 'whoosh'); cue(st + z, 'hit', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
