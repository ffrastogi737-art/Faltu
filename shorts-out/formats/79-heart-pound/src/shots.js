// WHY DOES YOUR HEART POUND WHEN YOU ARE SCARED: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', BLUE = '#6FA8DC', ORG = '#F29B38', DROP = '#5BC0EB', GREEN = '#3E8E5A';
const beatAt = (t, bpm) => { const p = (t * bpm / 60) % 1; return p < 0.18 ? Math.sin(p / 0.18 * Math.PI) : 0; };
function bolt(x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(a, 1); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(30, -130); ctx.lineTo(-50, 10); ctx.lineTo(-5, 10); ctx.lineTo(-30, 130); ctx.lineTo(55, -25); ctx.lineTo(8, -25); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
// brain side blob with a red amygdala dot
function brain(x, y, s, glow, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 230, 170, '#F2A6B8'); ctx.strokeStyle = '#B5495F'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (const [a, b, c2, d] of [[-150, -40, -60, -110], [-40, -120, 70, -80], [60, -40, 150, -90], [-120, 40, -30, 90], [30, 60, 120, 30]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2, (b + d) / 2 - 40, c2, d); ctx.stroke(); }
  if (glow > 0) { ctx.globalAlpha = 0.35 * glow * (0.6 + 0.4 * Math.sin(t * 18)); circle(40, 50, 100, RED); ctx.globalAlpha = 1; }
  circle(40, 50, 40, RED); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(40, 50, 40, 0, TAU); ctx.stroke();
  ctx.restore();
}
function gland(x, y, s, t, act) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 150, 90, '#E8B04A'); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 150, 90, 0, 0, TAU); ctx.stroke();
  for (let k = 0; k < 4; k++) { const u = (t * 1.1 + k / 4) % 1; if (act > 0) { ctx.globalAlpha = act * Math.sin(u * Math.PI); circle(-60 + k * 40, lerp(60, -240, u), 18, DROP); } }
  ctx.globalAlpha = 1; ctx.restore();
}
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), hr = Wd('heart', 0) - st, sc = Wd('scared', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 880], note: 'big heart pounding, scared hero',
      draw(lt, d, t) { fillAll(C.bg); const bpm = lerp(70, 150, eo(seg(lt, sc - 0.3, sc + 0.6))); const b = beatAt(t, bpm); K.heart(540, 900, 2.6, b * 0.4);
        P('HEART', 540, 270, 80, RED, C.white, on(lt, hr - 0.2)); if (lt > sc - 0.1) P('SCARED?', 540, 400, 80, C.yellow, C.ink, on(lt, sc - 0.1)); } });
    cue(st, 'whoosh'); cue(st + hr, 'pop', { gain: 0.5 }); cue(st + sc, 'boing', { gain: 0.4 }); }

  { const st = cut(1), dg = Wd('danger', 1) - st, th = Wd('think', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.08, note: 'brain with warning',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 900, 1.7, 0, t); const a = on(lt, dg - 0.1); ctx.save(); ctx.translate(800, 560); ctx.scale(Math.min(a, 1.1) * 1.6, Math.min(a, 1.1) * 1.6); K.warning(0, 0, 0.7); ctx.restore();
        P('SPOTS DANGER', 540, 270, 72, RED, C.white, on(lt, dg - 0.2)); if (lt > th - 0.2) P('BEFORE YOU THINK', 540, 400, 62, C.yellow, C.ink, on(lt, th - 0.2)); } });
    cue(st, 'whoosh'); cue(st + dg, 'alarm', { dur: 0.5, gain: 0.4 }); cue(st + th, 'pop', { gain: 0.5 }); }

  { const st = cut(2), am = Wd('amygdala', 2) - st, al = Wd('alarm', 2) - st;
    add({ id: 'S03', at: st, cam: [600, 940], zoom: 0.12, note: 'amygdala glows red, tag',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 900, 1.7, eo(seg(lt, am, am + 0.5)), t);
        if (lt > am) { const a = on(lt, am); ctx.save(); ctx.globalAlpha = Math.min(a, 1); K.arrow(860, 520, 150, 2.4, 1); ctx.restore(); }
        P('THE AMYGDALA', 540, 270, 72, RED, C.white, on(lt, am - 0.2)); if (lt > al - 0.2) P('SOUNDS THE ALARM', 540, 400, 62, C.yellow, C.ink, on(lt, al - 0.2)); } });
    cue(st, 'whoosh'); cue(st + am, 'pop', { gain: 0.5 }); cue(st + al, 'alarm', { dur: 0.6, gain: 0.5 }); }

  { const st = cut(3), gl = Wd('glands', 3) - st, ad = Wd('adrenaline', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.08, note: 'bolt to gland, adrenaline drops rising',
      draw(lt, d, t) { fillAll(C.bg); bolt(540, 620, 1.3, on(lt, 0.1)); gland(540, 1000, 1.6, t, eo(seg(lt, ad - 0.1, ad + 0.5)));
        P('NERVES TELL GLANDS', 540, 270, 62, ORG, C.ink, on(lt, gl - 0.3)); if (lt > ad - 0.2) P('ADRENALINE', 540, 400, 80, C.yellow, C.ink, on(lt, ad - 0.2)); } });
    cue(st, 'whoosh'); cue(st + gl, 'zip', { gain: 0.4 }); cue(st + ad, 'plop', { gain: 0.5 }); }

  { const st = cut(4), fa = Wd('faster', 4) - st, ha = Wd('harder', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.1, note: 'heart races and bigger',
      draw(lt, d, t) { fillAll(C.bg); const sp = eo(seg(lt, fa - 0.1, fa + 0.5)), hd = eo(seg(lt, ha - 0.1, ha + 0.4)); const b = beatAt(t, lerp(70, 160, sp)); K.heart(540, 900, 2.3 + b * (0.3 + hd * 0.7), 0);
        bolt(200, 620, 0.9, on(lt, 0.1)); bolt(880, 620, 0.9, on(lt, 0.1));
        P('BEATS FASTER', 540, 270, 72, RED, C.white, on(lt, fa - 0.2)); if (lt > ha - 0.2) P('AND HARDER', 540, 400, 76, C.yellow, C.ink, on(lt, ha - 0.2)); } });
    cue(st, 'whoosh'); cue(st + fa, 'pop', { gain: 0.5 }); cue(st + ha, 'thud', { gain: 0.5 }); }

  { const st = cut(5), bl = Wd('blood', 5) - st, mu = Wd('muscles', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'blood dots run to muscles',
      draw(lt, d, t) { fillAll(C.bg); K.heart(540, 700, 1.2, beatAt(t, 140) * 0.3);
        for (const sx of [-1, 1]) { ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(540, 760); ctx.quadraticCurveTo(540 + sx * 250, 800, 540 + sx * 330, 1060); ctx.stroke();
          const a = eo(seg(lt, mu - 0.2, mu + 0.5)); ell(540 + sx * 330, 1150, 110, 150, lerp(C.skin, '#E57A8A', a)); for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1; const px = lerp(540, 540 + sx * 330, u), py = lerp(760, 1060, u) + 40 * Math.sin(u * 3); if (lt > bl) circle(px, py, 14, RED); } }
        P('MORE BLOOD', 540, 270, 72, RED, C.white, on(lt, bl - 0.2)); if (lt > mu - 0.2) P('TO YOUR MUSCLES', 540, 400, 64, C.yellow, C.ink, on(lt, mu - 0.2)); } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.5 }); cue(st + mu, 'pop', { gain: 0.5 }); }

  { const st = cut(6), ch = Wd('chest', 6) - st, bt = Wd('stronger', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.08, note: 'hero, hand on chest, heart pulse rings',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.mouth, eyes: 'wide', mouth: 'o', brow: 0.8 }); const b = beatAt(t, 150);
        ctx.save(); ctx.globalAlpha = Math.min(on(lt, ch - 0.2), 1) * 0.8; K.heart(540, 1010, 0.9 + b * 0.35, 0); ctx.restore();
        if (b > 0.1 && lt > ch) K.shockLines(540, 1010, 170 + b * 80, b);
        P('FELT IN YOUR CHEST', 540, 270, 62, RED, C.white, on(lt, ch - 0.2)); if (lt > bt - 0.2) P('STRONGER BEATS', 540, 400, 64, C.yellow, C.ink, on(lt, bt - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ch, 'thud', { gain: 0.5 }); cue(st + bt, 'thud', { gain: 0.5 }); }

  { const st = cut(7), cn = Wd('calming', 7) - st, br = Wd('brakes', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.08, note: 'heart slows, green calm',
      draw(lt, d, t) { fillAll(C.bg); const sl = eo(seg(lt, br - 0.1, br + 1.5)); K.heart(540, 900, 2.4, beatAt(t, lerp(150, 65, sl)) * 0.4);
        ctx.save(); ctx.globalAlpha = Math.min(on(lt, br - 0.1), 1); rr(160, 560, 200, 90, 45, GREEN); bigText('STOP', 260, 605, 52, C.white, 0, 1); ctx.restore();
        P('CALMING NERVES', 540, 270, 66, GREEN, C.white, on(lt, cn - 0.2)); if (lt > br - 0.2) P('HIT THE BRAKES', 540, 400, 68, C.yellow, C.ink, on(lt, br - 0.2)); } });
    cue(st, 'whoosh'); cue(st + cn, 'pop', { gain: 0.5 }); cue(st + br, 'slam', { gain: 0.3 }); }

  { const st = cut(8), pn = Wd('pound', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        P('WHEN DID YOUR', 540, 270, 70, C.yellow, C.ink, on(lt, 0.1)); P('HEART POUND?', 540, 400, 76, RED, C.white, on(lt, pn - 0.2)); } });
    cue(st, 'whoosh'); cue(st + pn, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
