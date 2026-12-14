// WHY DO YOU SNORE: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const PINK = '#F2A6B8', PUR = '#8A5AC8', RED = '#D62839', SK = '#E8B89A', BLUE = '#6FA8DC', FLESH = '#E57A8A';
function person(x, y, s, col) { circle(x, y - 40 * s, 26 * s, col); ctx.beginPath(); ctx.roundRect(x - 30 * s, y - 8 * s, 60 * s, 80 * s, 22 * s); ctx.fillStyle = col; ctx.fill(); }
// side view of the airway: a head block with a vertical throat tube. gap = tube width, flap = soft palate wobble (0..1)
function airway(x, y, gap, flap, t, air = 0) { ctx.save(); ctx.translate(x, y); rr(-230, -300, 460, 620, 120, SK); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-230, -300, 460, 620, 120); ctx.stroke();
  rr(-gap / 2 - 40, -200, gap + 80, 480, 40, '#C86F7F'); rr(-gap / 2, -200, gap, 480, 30, '#7A2E3C');
  const sag = Math.sin(t * 26) * 14 * flap; ctx.beginPath(); ctx.moveTo(-gap / 2 - 40, -120); ctx.quadraticCurveTo(-gap / 4, -60 + sag, gap / 2 - 10 + sag, -20 + sag * 2); ctx.lineTo(gap / 2 + 40, -130); ctx.closePath(); ctx.fillStyle = FLESH; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); circle(gap / 2 - 10 + sag, -10 + sag * 2, 18, FLESH);
  if (air) { ctx.strokeStyle = C.cyan; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { const u = (t * 1.2 + k / 3) % 1; ctx.globalAlpha = air * (1 - u * 0.6); const yy = 260 - u * 420; ctx.beginPath(); ctx.moveTo(-gap / 4, yy + 40); ctx.lineTo(-gap / 4, yy - 20); ctx.stroke(); } ctx.globalAlpha = 1; } ctx.restore(); }
function bed(x, y, t, z = 1) { rr(x - 380, y + 60, 760, 90, 20, '#6F8FD0'); rr(x - 380, y - 20, 760, 100, 30, '#E6E0D0'); circle(x - 240, y - 70, 80, SK); rr(x - 160, y - 90, 520, 110, 50, BLUE); ctx.save(); ctx.globalAlpha = z; for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.translate(x - 160 + k * 50 + u * 60, y - 190 - u * 260); ctx.globalAlpha = z * (1 - u); bigText('Z', 0, 0, 110 + k * 30, C.yellow, C.ink); ctx.restore(); } ctx.restore(); }
function bottle(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); rr(-40, -130, 80, 100, 20, '#3E8E5A'); rr(-20, -190, 40, 70, 8, '#3E8E5A'); rr(-40, -40, 80, 160, 16, '#3E8E5A'); rr(-28, 0, 56, 70, 8, C.white); ctx.restore(); }
function nose(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -120); ctx.quadraticCurveTo(70, 20, 90, 80); ctx.quadraticCurveTo(0, 130, -90, 80); ctx.quadraticCurveTo(-70, 20, 0, -120); ctx.fillStyle = SK; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); circle(-35, 90, 16, '#7A4A36'); circle(35, 90, 16, '#7A4A36'); circle(0, 150, 14, C.cyan); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), sn = Wd('snore', 0) - st, aw = Wd('awake', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'person asleep in bed, Zs',
      draw(lt, d, t) { fillAll(C.bg); bed(540, 820, t, on(lt, 0.3)); P('SNORING ASLEEP?', 540, 330, 76, C.yellow, C.ink, on(lt, sn)); if (lt > aw) P('NEVER AWAKE', 540, 1130, 56, C.ink, C.white, on(lt, aw)); } });
    cue(st, 'whoosh'); cue(st + sn, 'boing', { gain: 0.5 }); }

  { const st = cut(1), th = Wd('throat', 1) - st, rl = Wd('relax', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.07, note: 'airway, throat relaxes (tube narrows)',
      draw(lt, d, t) { fillAll(C.bg); airway(540, 800, lerp(150, 110, eio(seg(lt, rl - 0.2, rl + 1.0))), 0, t); P('THROAT RELAXES', 540, 330, 80, C.cyan, C.ink, on(lt, th)); } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 }); }

  { const st = cut(2), so = Wd('soft', 2) - st, na = Wd('narrow', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.07, note: 'soft palate sags, airway narrow',
      draw(lt, d, t) { fillAll(C.bg); airway(540, 800, lerp(110, 60, eio(seg(lt, na - 0.5, na + 0.4))), 0, t); P('SOFT PALATE', 540, 330, 80, PINK, C.ink, on(lt, so)); P('AIRWAY NARROWS', 540, 1150, 56, RED, C.white, on(lt, na)); } });
    cue(st, 'whoosh'); cue(st + so, 'pop', { gain: 0.5 }); cue(st + na, 'slide', { dur: 0.4, gain: 0.4 }); }

  { const st = cut(3), ai = Wd('air', 3) - st, fl = Wd('flutter', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.07, note: 'air rushes through the gap, tissue flutters',
      draw(lt, d, t) { fillAll(C.bg); airway(540, 800, 60, clamp((lt - fl + 0.4) / 0.3, 0, 1), t, on(lt, ai - 0.1)); P('TISSUE FLUTTERS', 540, 330, 80, C.yellow, C.ink, on(lt, ai + 0.5)); } });
    cue(st, 'whoosh'); cue(st + ai, 'pop', { gain: 0.5 }); cue(st + fl, 'alarm', { dur: 1.0, gain: 0.3 }); }

  { const st = cut(4), vi = Wd('vibration', 4) - st, aw = Wd('awake', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 850], zoom: 0.06, note: 'left: asleep, vibrates; right: awake, quiet',
      draw(lt, d, t) { fillAll(C.bg); ctx.save(); ctx.translate(270, 820); ctx.scale(0.62, 0.62); airway(0, 0, lt < aw ? 60 : 60, 1, t, 1); ctx.restore(); ctx.save(); ctx.translate(810, 820); ctx.scale(0.62, 0.62); airway(0, 0, 170, 0, t, 0); ctx.restore();
        P('ASLEEP', 270, 540, 52, RED, C.white, on(lt, 0.2)); const a = on(lt, aw); if (a) P('AWAKE', 810, 540, 52, '#3E8E5A', C.white, a); P('THE VIBRATION', 540, 330, 66, C.yellow, C.ink, on(lt, vi)); if (a) P('QUIET', 540, 1180, 60, C.ink, C.white, on(lt, aw + 0.6)); } });
    cue(st, 'whoosh'); cue(st + vi, 'alarm', { dur: 0.8, gain: 0.3 }); cue(st + aw, 'pop', { gain: 0.5 }); }

  { const st = cut(5), ba = Wd('back', 5) - st, nz = Wd('stuffy', 5) - st, al = Wd('alcohol', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 850], zoom: 0.06, note: 'back sleeping, stuffy nose, alcohol',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, ba), b = on(lt, nz), c = on(lt, al);
        if (a) { ctx.save(); ctx.translate(200, 820); ctx.scale(a * 0.38, a * 0.38); bed(0, 0, t, 0); ctx.restore(); P('ON BACK', 190, 1020, 44, PUR, C.white, a); }
        if (b) { nose(540, 780, 1.4 * b, b); P('STUFFY NOSE', 540, 1020, 44, BLUE, C.white, b); }
        if (c) { bottle(880, 800, 1.7 * c, c); P('ALCOHOL', 880, 1020, 44, RED, C.white, c); }
        P('MAKES IT WORSE', 540, 330, 76, C.yellow, C.ink, on(lt, 0.1)); } });
    cue(st, 'whoosh'); cue(st + ba, 'pop', { gain: 0.5 }); cue(st + nz, 'pop', { gain: 0.5 }); cue(st + al, 'pop', { gain: 0.5 }); }

  { const st = cut(6), su = Wd('surveys', 6) - st, ha = Wd('half', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.07, note: '10 people, 2.5 to 5 highlighted',
      draw(lt, d, t) { fillAll(C.bg); const n = Math.floor(lerp(0, 5, seg(lt, su + 0.3, ha + 0.5)) + 0.01); for (let k = 0; k < 10; k++) { const x = 190 + (k % 5) * 175, y = 650 + Math.floor(k / 5) * 260; const hi = k < n; person(x, y, hi ? 2.0 + 0.15 * Math.sin(t * 8 + k) : 1.8, hi ? RED : '#9DB0C8'); }
        P('SNORERS: UP TO HALF', 540, 330, 66, C.yellow, C.ink, on(lt, su)); P('SURVEYS VARY', 540, 1130, 54, C.ink, C.white, on(lt, ha)); } });
    cue(st, 'whoosh'); cue(st + su, 'pop', { gain: 0.5 }); cue(st + ha, 'tock', { gain: 0.5 }); }

  { const st = cut(7), dc = Wd('doctor', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.07, note: 'medical cross, doctor check',
      draw(lt, d, t) { fillAll(C.bg); const q = on(lt, 0.15, 0.35); ctx.save(); ctx.translate(540, 780); ctx.scale(q || 0.01, q || 0.01); rr(-90, -250, 180, 500, 30, C.white); rr(-250, -90, 500, 180, 30, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-90, -250, 180, 500, 30); ctx.stroke(); rr(-70, -70, 140, 140, 10, RED); rr(-200, -45, 400, 90, 10, RED); rr(-45, -200, 90, 400, 10, RED); ctx.restore();
        P('ASK A DOCTOR', 540, 330, 80, C.yellow, C.ink, on(lt, dc)); } });
    cue(st, 'whoosh'); cue(st + dc, 'pop', { gain: 0.5 }); }

  { const st = cut(8), wh = Wd('who', 8) - st, ev = Wd('tell', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero points at the viewer',
      draw(lt) { K.room(); const p = eio(seg(lt, ev, ev + 0.5)); K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: p > 0.7 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        P('WHO SNORES?', 540, 330, 80, C.yellow, C.ink, on(lt, wh)); } });
    cue(st, 'whoosh'); cue(st + wh, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
