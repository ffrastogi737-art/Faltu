// WHY DOES YOUR VISION GO DARK WHEN YOU STAND UP FAST: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, rr, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const RED = '#D62839';
function eyeView(x, y, s, dark) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 300, 190, C.white); ctx.beginPath(); ctx.ellipse(0, 0, 300, 190, 0, 0, TAU); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 0, 110, '#4C8AD0'); circle(0, 0, 55, C.ink); circle(-25, -25, 18, C.white);
  ctx.fillStyle = `rgba(10,10,14,${dark})`; ctx.beginPath(); ctx.ellipse(0, 0, 300, 190, 0, 0, TAU); ctx.fill(); ctx.restore(); }
function legs(x, y, s, lvl) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-120, 120]) { rr(dx - 85, -300, 170, 700, 80); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    const h = 620 * lvl; rr(dx - 50, 360 - h, 100, h, 50); ctx.fillStyle = RED; ctx.fill(); }
  ctx.restore(); }
function bottle(x, y, s, fill) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -200, 180, 440, 50); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-90, 240 - 440 * fill, 180, 440 * fill, 50); ctx.fillStyle = RED; ctx.fill(); rr(-45, -270, 90, 80, 20); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
function gauge(x, y, s, v) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 220, C.white); ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.8 + 1.4 * k / 10); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 170, Math.sin(a) * 170); ctx.lineTo(Math.cos(a) * 200, Math.sin(a) * 200); ctx.lineWidth = 8; ctx.stroke(); }
  const a = Math.PI * (0.8 + 1.4 * v); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 160, Math.sin(a) * 160); ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = RED; ctx.stroke(); circle(0, 0, 24, C.ink); ctx.restore(); }
function brain(x, y, s, glow) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 300, 220, glow ? C.pink : '#9C6B77'); ctx.beginPath(); ctx.ellipse(0, 0, 300, 220, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke(); ctx.lineWidth = 8; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 90 - 30, -120); ctx.quadraticCurveTo(k * 90 + 30, -20, k * 90 - 20, 120); ctx.stroke(); } ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), dk = Wd('dark', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], zoom: 0.08, note: 'eye going dark',
      draw(lt) { fillAll(C.bg); eyeView(540, 760, 1.6, eio(seg(lt, dk - 0.3, dk + 1.2)) * 0.95); } });
    cue(st, 'whoosh'); cue(st + dk, 'pop', { gain: 0.5 }); }

  { const st = cut(1), fa = Wd('fading', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'hero swaying, room fading',
      draw(lt) { K.room(); ctx.save(); ctx.translate(Math.sin(lt * 5) * 14, 0); K.man({ x: 540, y: 1250, s: 1.7, arm: K.ARM.down, mouth: 'o', eyes: 'wide', brow: 0.8 }); ctx.restore();
        ctx.fillStyle = `rgba(10,10,14,${0.55 * eio(seg(lt, 0.9, fa + 0.6))})`; ctx.fillRect(0, 0, W, H); } });
    cue(st, 'whoosh'); }

  { const st = cut(2), gr = Wd('gravity', 2) - st, le = Wd('legs', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.08, note: 'x-ray legs fill with red blood, down arrows',
      draw(lt, d, t) { K.xray(t); legs(540, 800, 1.0, 0.15 + 0.5 * eo(seg(lt, gr, le + 0.8)));
        for (const dx of [-250, 250]) K.arrow(540 + dx, 330, 100, Math.PI / 2, on(lt, gr)); P('GRAVITY', 540, 250, 76, C.yellow, C.ink, on(lt, gr - 0.1)); } });
    cue(st, 'whoosh'); cue(st + gr, 'pop', { gain: 0.5 }); }

  { const st = cut(3), hu = Wd('Hundreds', 3) - st, ei = Wd('eight', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'bottle fills; 800 mL label',
      draw(lt) { fillAll(C.bg); bottle(540, 760, 1.5, 0.15 + 0.8 * eo(seg(lt, hu, ei + 0.6))); P('UP TO 800 mL', 540, 330, 90, RED, C.white, on(lt, ei - 0.1)); } });
    cue(st, 'whoosh'); cue(st + ei, 'slam', { gain: 0.5 }); }

  { const st = cut(4), le = Wd('less', 4) - st, di = Wd('dips', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'x-ray heart with fewer drops, gauge falls',
      draw(lt, d, t) { K.xray(t); K.heart(540, 560, 1.3, 0.5 + 0.5 * Math.sin(lt * 6)); gauge(540, 1000, 0.9, lerp(0.7, 0.3, eo(seg(lt, di - 0.3, di + 0.5))));
        P('LESS BLOOD BACK', 540, 230, 64, RED, C.white, on(lt, le)); } });
    cue(st, 'whoosh'); cue(st + le, 'pop', { gain: 0.5 }); cue(st + di, 'slam', { gain: 0.5 }); }

  { const st = cut(5), br = Wd('brain', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.08, note: 'brain dims',
      draw(lt, d, t) { K.xray(t); brain(540, 760, 1.4, lt < br + 0.2); const dm = eio(seg(lt, br, br + 1.0)); ctx.fillStyle = `rgba(10,10,14,${0.5 * dm})`; ctx.beginPath(); ctx.ellipse(540, 760, 420, 308, 0, 0, TAU); ctx.fill();
        P('LESS BLOOD', 540, 1160, 70, RED, C.white, on(lt, br)); } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.5 }); }

  { const st = cut(6), se = Wd('Sensors', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'x-ray neck sensors flash',
      draw(lt, d, t) { K.xray(t); const pu = 0.5 + 0.5 * Math.sin(lt * 10);
        for (const dx of [-170, 170]) { circle(540 + dx, 560, 60 + pu * 14, C.yellow); circle(540 + dx, 560, 28, C.ink); }
        rr(430, 560, 220, 600, 100); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        P('SENSORS', 540, 330, 84, C.yellow, C.ink, on(lt, se - 0.1)); } });
    cue(st, 'whoosh'); cue(st + se, 'ding', { gain: 0.5 }); }

  { const st = cut(7), fa = Wd('faster', 7) - st, ti = Wd('tighter', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'heart beats fast, vessel squeezes',
      draw(lt, d, t) { K.xray(t); K.heart(540, 480, 1.2, 0.5 + 0.5 * Math.sin(lt * (lt > fa ? 14 : 6)));
        const q = eo(seg(lt, ti - 0.2, ti + 0.5)); ctx.lineCap = 'round'; ctx.strokeStyle = RED; ctx.lineWidth = lerp(110, 30, q); ctx.beginPath(); ctx.moveTo(80, 1000); ctx.lineTo(1000, 1000); ctx.stroke();
        for (let k = 0; k < 6; k++) circle(100 + ((lt * 260 + k * 160) % 900), 1000, 12, '#FF8A94');
        P('FASTER', 300, 250, 70, C.yellow, C.ink, on(lt, fa)); P('TIGHTER', 790, 820, 70, RED, C.white, on(lt, ti)); } });
    cue(st, 'whoosh'); cue(st + fa, 'pop', { gain: 0.5 }); cue(st + ti, 'slam', { gain: 0.5 }); }

  { const st = cut(8), la = Wd('late', 8) - st, di = Wd('dims', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], note: 'stopwatch 1 s late, then eye dims',
      draw(lt) { fillAll(C.bg); if (lt < la + 0.6) { K.stopwatch(540, 760, 1.4, lerp(0, 0.5, eo(seg(lt, 0, la + 0.4)))); P('1 SECOND LATE', 540, 330, 76, RED, C.white, on(lt, la)); }
        else { eyeView(540, 760, 1.6, eio(seg(lt, di - 0.2, di + 0.8)) * 0.85); } } });
    cue(st, 'whoosh'); cue(st + la, 'slam', { gain: 0.5 }); cue(st + di, 'pop', { gain: 0.5 }); }

  { const st = cut(9), la = Wd('late', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'hero smirks, finger point',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('1 SECOND LATE', 780, 330, 60, RED, C.white, on(lt, la)); } });
    cue(st, 'whoosh'); cue(st + la, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
