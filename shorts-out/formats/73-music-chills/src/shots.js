// WHY SONGS GIVE CHILLS: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', PINK = '#F2A6B8', BLUE = '#6FA8DC', GREEN = '#3E8E5A', ORG = '#F29B38', SKY = '#BFE3F5';
function eye(x, y, s, px = 0, py = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 150, 95, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 150, 95, 0, 0, TAU); ctx.stroke(); circle(px, py, 56, '#4A90B8'); circle(px, py, 26, C.ink); circle(px - 14, py - 16, 10, C.white); ctx.restore(); }
function ear(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 130, 190, '#E8B89A'); ctx.lineWidth = 12; ctx.strokeStyle = '#B9805F'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -10, 70, 0.4, TAU - 0.4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -10, 28, 0.4, TAU - 0.4); ctx.stroke(); ctx.restore(); }
function phone(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-110, -190, 220, 380, 30, C.ink); rr(-92, -166, 184, 330, 14, '#4FD1E8'); rr(-60, -120, 120, 22, 10, C.white); rr(-60, -70, 90, 22, 10, C.white); rr(-60, -20, 110, 22, 10, C.white); ctx.restore(); }
function brain(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 250, 170, PINK); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 250, 170, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#D9798F'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const p of [[-150, -40, -70, -90], [-40, -80, 50, -110], [60, -80, 150, -50], [-140, 40, -50, 10], [0, 20, 90, 50], [110, 0, 190, 30]]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + p[2]) / 2, p[1] - 40, p[2], p[3]); ctx.stroke(); } ctx.restore(); }
function road(t, hz = 760) { fillAll(SKY); rr(-300, hz, W + 600, 1400, 0, '#7BC47F'); ctx.fillStyle = '#4A4A55'; ctx.beginPath(); ctx.moveTo(500, hz); ctx.lineTo(580, hz); ctx.lineTo(1000, 1500); ctx.lineTo(80, 1500); ctx.fill();
  for (let k = 0; k < 6; k++) { const u = ((k / 6 + t * 0.5) % 1), y = lerp(hz + 10, 1500, u * u), w = lerp(4, 26, u * u); rr(540 - w / 2, y, w, lerp(10, 90, u * u), 4, C.white); } }

function note(x, y, s, col = C.ink) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 34, col); ctx.fillStyle = col; ctx.fillRect(22, -140, 12, 140); ctx.beginPath(); ctx.moveTo(34, -140); ctx.quadraticCurveTo(90, -110, 70, -50); ctx.lineTo(34, -90); ctx.fill(); ctx.restore(); }
function glow(x, y, r, col, a = 1) { ctx.save(); ctx.globalAlpha = 0.35 * a; circle(x, y, r * 1.5, col); ctx.globalAlpha = a; circle(x, y, r, col); ctx.restore(); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), so = Wd('song', 0) - st, ch = Wd('chills', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero hears a song, shivers',
      draw(lt, d, t) { K.room(); const c = lt > ch - 0.1;
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: c ? 'wide' : 'n', mouth: c ? 'o' : 'smile', brow: c ? 0.6 : 0.1 });
        for (const k of [0, 2]) note(150 + k * 390, 620 + Math.sin(t * 3 + k) * 30, 0.9, [BLUE, RED, GREEN][k]);
        if (c) { ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.4 + Math.sin(t * 25 + k) * 0.05; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 340, 820 + Math.sin(a) * 340); ctx.lineTo(540 + Math.cos(a) * 400, 820 + Math.sin(a) * 400); ctx.stroke(); } }
        P('SONG', 280, 330, 70, ORG, C.ink, on(lt, so)); if (c) P('CHILLS', 800, 330, 70, BLUE, C.white, on(lt, ch)); } });
    cue(st, 'whoosh'); cue(st + so, 'pop', { gain: 0.5 }); cue(st + ch, 'sparkle', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(1), br = Wd('brain', 1) - st, be = Wd('best', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.07, note: 'brain predicts the best part',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.6); bigText('?', 540, 880 + Math.sin(t * 4) * 10, 150, C.white, 0, on(lt, br + 0.2));
        P('BRAIN PREDICTS', 540, 330, 76, C.yellow, C.ink, on(lt, br)); if (lt > be - 0.2) P('THE BEST PART', 540, 460, 62, ORG, C.ink, on(lt, be - 0.2)); } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.5 }); cue(st + be, 'tock', { gain: 0.5 }); }

  { const st = cut(2), yr = Wd('2011', 2) - st, sc = Wd('scanned', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.07, note: 'brain scan line sweeps',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.6); const y = lerp(680, 1080, ((lt - sc + 0.3) * 0.9 % 1 + 1) % 1);
        if (lt > sc - 0.3) { ctx.fillStyle = 'rgba(79,209,232,0.5)'; ctx.fillRect(240, y - 14, 600, 28); }
        P('2011 STUDY', 540, 330, 80, C.yellow, C.ink, on(lt, yr)); if (lt > sc - 0.2) P('BRAIN SCAN', 540, 460, 62, BLUE, C.white, on(lt, sc - 0.2)); } });
    cue(st, 'whoosh'); cue(st + yr, 'pop', { gain: 0.5 }); cue(st + sc, 'tock', { gain: 0.5 }); }

  { const st = cut(3), jb = Wd('before', 3) - st, dp = Wd('dopamine', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 880], zoom: 0.07, note: 'dopamine glow in one spot',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.6); const a = on(lt, dp - 0.1); if (a > 0) { glow(420, 830, 50 + 12 * Math.sin(t * 8), '#FFD43B', Math.min(a, 1)); }
        P('JUST BEFORE', 540, 330, 70, ORG, C.ink, on(lt, jb)); if (lt > dp - 0.15) P('DOPAMINE', 540, 460, 80, C.yellow, C.ink, on(lt, dp - 0.15)); } });
    cue(st, 'whoosh'); cue(st + jb, 'pop', { gain: 0.5 }); cue(st + dp, 'sparkle', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(4), pk = Wd('peak', 4) - st, sb = Wd('second', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 880], zoom: 0.08, note: 'second burst in another spot',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.6); glow(420, 830, 40, '#FFD43B', 0.5); const a = on(lt, pk); if (a > 0) glow(690, 900, 55 + 14 * Math.sin(t * 9), RED, Math.min(a, 1));
        P('THE PEAK', 540, 330, 80, RED, C.white, on(lt, pk)); if (lt > sb - 0.15) P('SECOND BURST', 540, 460, 64, C.yellow, C.ink, on(lt, sb - 0.15)); } });
    cue(st, 'whoosh'); cue(st + pk, 'slam', { gain: 0.4 }); cue(st + sb, 'pop', { gain: 0.5 }); }

  { const st = cut(5), ex = Wd('expecting', 5) - st, ar = Wd('arrives', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.07, note: 'two reward stars',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, ex), b = on(lt, ar);
        ctx.save(); ctx.translate(300, 860); ctx.scale(Math.min(a, 1.2), Math.min(a, 1.2)); circle(0, 0, 120, C.yellow); circle(0, 0, 70, C.white); K.burst(0, 0, 3.2, 1); ctx.restore();
        ctx.save(); ctx.translate(780, 860); ctx.scale(Math.min(b, 1.2), Math.min(b, 1.2)); circle(0, 0, 120, C.yellow); circle(0, 0, 70, C.white); K.burst(0, 0, 3.2, 1); ctx.restore();
        P('EXPECTING', 300, 330, 56, BLUE, C.white, a); P('IT ARRIVES', 780, 330, 56, RED, C.white, b); P('REWARD #1', 300, 1100, 50, C.yellow, C.ink, a); P('REWARD #2', 780, 1100, 50, C.yellow, C.ink, b); } });
    cue(st, 'whoosh'); cue(st + ex, 'pop', { gain: 0.5 }); cue(st + ar, 'pop', { gain: 0.5 }); }

  { const st = cut(6), sw = Wd('swell', 6) - st, rp = Wd('ripple', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 840], zoom: 0.08, note: 'sound wave swells, skin ripple',
      draw(lt, d, t) { fillAll(C.bg); ctx.strokeStyle = BLUE; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); for (let x = 60; x <= 1020; x += 8) { const amp = 30 + 230 * eio(seg(x / 1080 + 0, 0.2, 0.9)) * (lt > sw - 0.2 ? 1 : 0.3); const y = 820 + Math.sin(x * 0.03 - t * 9) * amp; x === 60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
        P('BIG SWELL', 540, 330, 80, C.yellow, C.ink, on(lt, sw)); if (lt > rp - 0.2) P('SKIN RIPPLE', 540, 460, 62, ORG, C.ink, on(lt, rp - 0.2)); } });
    cue(st, 'whoosh'); cue(st + sw, 'pop', { gain: 0.5 }); cue(st + rp, 'sparkle', { dur: 0.5, gain: 0.4 }); }

  { const st = cut(7), so = Wd('song', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'hero grins with notes',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        for (const k of [0, 2]) note(150 + k * 390, 620 + Math.sin(t * 3 + k) * 30, 0.9, [BLUE, RED, GREEN][k]);
        P('YOUR SONG?', 540, 330, 84, C.yellow, C.ink, on(lt, so)); } });
    cue(st, 'whoosh'); cue(st + so, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
