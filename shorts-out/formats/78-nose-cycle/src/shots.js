// WHY DOES ONLY ONE SIDE OF YOUR NOSE GET BLOCKED: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', BLUE = '#6FA8DC', ORG = '#F29B38', TISSUE = '#F2A6B8', AIR = '#9AD7F0', VEIN = '#B5495F';
// front cutaway of both nostrils. sw = [left, right] swelling 0..1, air = [left, right] airflow 0..1, blood = [left, right] extra red dots 0..1
function nose(x, y, s, t, o = {}) {
  const sw = o.sw ?? [0, 0], air = o.air ?? [0.6, 0.6], bl = o.blood ?? [0.3, 0.3];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // head outline block (skin), two chambers cut out
  rr(-330, -330, 660, 760, 150, C.skin);
  ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-330, -330, 660, 760, 150); ctx.stroke();
  rr(-25, -300, 50, 700, 20, C.skinShade);
  for (let k = 0; k < 2; k++) {
    const cx = k === 0 ? -165 : 165, f = sw[k];
    const hw = 125; // chamber half width
    rr(cx - hw, -270, hw * 2, 650, 70, '#2B1E24');
    // swelling tissue pushes in from both walls
    const push = lerp(8, 92, f);
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx - hw, -270, hw * 2, 650, 70); ctx.clip();
    for (const sd of [-1, 1]) { ctx.fillStyle = TISSUE; ctx.beginPath(); ctx.ellipse(cx + sd * (hw - push + 40), 70, 80 + push * 0.4, 300, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = VEIN; ctx.lineWidth = 8; ctx.stroke(); }
    // blood dots flowing in the tissue
    const nb = Math.round(3 + bl[k] * 9);
    for (let j = 0; j < nb; j++) { const u = (t * 0.55 + j / nb) % 1, sd = j % 2 ? 1 : -1; circle(cx + sd * (hw - push + 40 + 18), lerp(330, -190, u), 11, RED); }
    // airflow lines in the gap
    const gap = hw - push - 10;
    if (air[k] > 0.02) for (let j = 0; j < 4; j++) { const u = (t * 1.2 + j / 4) % 1; ctx.globalAlpha = Math.min(1, air[k] * 1.4); rr(cx - 10 - gap * 0.2 * (j % 2), lerp(360, -250, u), 20, 70, 10, AIR); }
    ctx.globalAlpha = 1; ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(cx - hw, -270, hw * 2, 650, 70); ctx.stroke();
  }
  ctx.restore();
}
function clock(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 150, C.white); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.stroke();
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 120, -Math.cos(a) * 120); ctx.lineTo(Math.sin(a) * 138, -Math.cos(a) * 138); ctx.lineWidth = 8; ctx.stroke(); }
  ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang) * 105, -Math.cos(ang) * 105); ctx.stroke();
  ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang * 12) * 120, -Math.cos(ang * 12) * 120); ctx.stroke(); circle(0, 0, 14, C.ink);
  ctx.restore();
}
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), os = Wd('one', 0) - st, nz = Wd('nose', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 880], note: 'nose cutaway, left blocked',
      draw(lt, d, t) { fillAll(C.bg); const f = eo(seg(lt, os - 0.2, os + 0.8)); nose(540, 900, 1.1, t, { sw: [f, 0.05], air: [1 - f, 1], blood: [f, 0.2] });
        P('ONE SIDE', 540, 270, 78, ORG, C.ink, on(lt, os - 0.2)); if (lt > nz - 0.1) P('BLOCKED?', 540, 400, 78, RED, C.white, on(lt, nz - 0.1)); } });
    cue(st, 'whoosh'); cue(st + os, 'pop', { gain: 0.5 }); cue(st + nz, 'pop', { gain: 0.5 }); }

  { const st = cut(1), wr = Wd('wrong', 1) - st, sw = Wd('switching', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.07, note: 'red X then arrows swap',
      draw(lt, d, t) { fillAll(C.bg); const f = eo(seg(lt, sw - 0.1, sw + 1.2)); nose(540, 900, 1.1, t, { sw: [1 - f, f], air: [f, 1 - f], blood: [1 - f, f] });
        if (lt > wr && lt < sw - 0.1) K.redX(540, 900, lerp(2.4, 1.5, eo(seg(lt, wr, wr + 0.25))), 1);
        P('NOTHING WRONG', 540, 270, 70, BLUE, C.white, on(lt, wr - 0.2)); if (lt > sw - 0.1) P('IT SWITCHES', 540, 400, 72, C.yellow, C.ink, on(lt, sw - 0.1)); } });
    cue(st, 'whoosh'); cue(st + wr, 'slam', { gain: 0.4 }); cue(st + sw, 'slide', { dur: 0.7, gain: 0.5 }); }

  { const st = cut(2), tis = Wd('tissue', 2) - st, bl = Wd('blood', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 880], zoom: 0.08, note: 'tissue + blood vessels',
      draw(lt, d, t) { fillAll(C.bg); nose(540, 900, 1.1, t, { sw: [0.4, 0.4], air: [0.5, 0.5], blood: [0.4 + 0.6 * eo(seg(lt, bl - 0.2, bl + 0.6)), 0.4 + 0.6 * eo(seg(lt, bl - 0.2, bl + 0.6))] });
        P('SOFT TISSUE', 540, 270, 74, TISSUE, C.ink, on(lt, tis - 0.2)); if (lt > bl - 0.2) P('FULL OF BLOOD', 540, 400, 70, RED, C.white, on(lt, bl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + tis, 'pop', { gain: 0.5 }); cue(st + bl, 'pop', { gain: 0.5 }); }

  { const st = cut(3), mb = Wd('blood', 3) - st, sl = Wd('swells', 3) - st;
    add({ id: 'S04', at: st, cam: [380, 900], zoom: 0.12, note: 'left tissue swells, airway narrows',
      draw(lt, d, t) { fillAll(C.bg); const f = eo(seg(lt, sl - 0.2, sl + 1.1)); nose(540, 900, 1.1, t, { sw: [f, 0.15], air: [1 - f * 0.8, 1], blood: [0.3 + f * 0.7, 0.2] });
        P('MORE BLOOD', 540, 270, 74, RED, C.white, on(lt, mb - 0.2)); if (lt > sl - 0.2) P('TISSUE SWELLS', 540, 400, 68, C.yellow, C.ink, on(lt, sl - 0.2)); } });
    cue(st, 'whoosh'); cue(st + mb, 'pop', { gain: 0.5 }); cue(st + sl, 'boing', { gain: 0.4 }); }

  { const st = cut(4), op = Wd('open', 4) - st;
    add({ id: 'S05', at: st, cam: [700, 880], zoom: 0.08, note: 'air takes open right side',
      draw(lt, d, t) { fillAll(C.bg); nose(540, 900, 1.1, t, { sw: [1, 0.1], air: [0.1, 1], blood: [1, 0.2] });
        K.arrow(780, 560, 160, Math.PI / 2 * 0, on(lt, op - 0.3) * 0); ctx.save(); ctx.globalAlpha = Math.min(on(lt, op - 0.4), 1); bigText('AIR', 705, 560, 90, C.white, 0, 1); ctx.restore();
        P('AIR TAKES', 540, 270, 70, AIR, C.ink, on(lt, 0.1)); if (lt > op - 0.2) P('THE OPEN SIDE', 540, 400, 70, C.yellow, C.ink, on(lt, op - 0.2)); } });
    cue(st, 'whoosh'); cue(st + op, 'pop', { gain: 0.5 }); }

  { const st = cut(5), ho = Wd('hours', 5) - st, sw = Wd('swap', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.08, note: 'clock spins, sides swap',
      draw(lt, d, t) { fillAll(C.bg); const f = eio(seg(lt, sw - 0.1, sw + 0.9)); nose(540, 1000, 0.95, t, { sw: [1 - f, f], air: [f, 1 - f], blood: [1 - f, f] });
        ctx.save(); ctx.globalAlpha = Math.min(on(lt, ho - 0.3), 1); clock(850, 520, 0.7, lt * 1.6); ctx.restore();
        P('EVERY FEW HOURS', 540, 270, 62, ORG, C.ink, on(lt, 0.1)); if (lt > sw - 0.2) P('THE SIDES SWAP', 540, 400, 66, C.yellow, C.ink, on(lt, sw - 0.2)); } });
    cue(st, 'whoosh'); cue(st + ho, 'tock', { gain: 0.5 }); cue(st + sw, 'slide', { dur: 0.7, gain: 0.5 }); }

  { const st = cut(6), nc = Wd('nasal', 6) - st, cd = Wd('cold', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.07, note: 'nasal cycle label, hero, cold',
      draw(lt, d, t) { K.room(); const sad = lt > cd; K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.down, eyes: sad ? 'closed' : 'n', mouth: sad ? 'flat' : 'smile', brow: 0.2 });
        P('THE NASAL CYCLE', 540, 270, 72, C.yellow, C.ink, on(lt, nc - 0.1)); if (lt > cd - 0.2) P('UNTIL A COLD', 540, 400, 70, BLUE, C.white, on(lt, cd - 0.2)); } });
    cue(st, 'whoosh'); cue(st + nc, 'pop', { gain: 0.5 }); cue(st + cd, 'boing', { gain: 0.4 }); }

  { const st = cut(7), nt = Wd('not', 7) - st, wy = Wd('why', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 880], zoom: 0.07, note: 'question marks, unknown',
      draw(lt, d, t) { fillAll(C.bg); const a = on(lt, nt - 0.3); ctx.save(); ctx.translate(540, 880); ctx.scale(Math.min(a, 1.15), Math.min(a, 1.15)); rr(-420, -150, 840, 300, 40, C.yellow); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-420, -150, 840, 300, 40); ctx.stroke(); ctx.restore();
        bigText('NOT SURE', 540, 840, 110, C.white, 0, on(lt, nt - 0.2)); bigText('WHY', 540, 980, 130, C.white, 0, on(lt, wy - 0.1));
        bigText('?', 150, 560 + Math.sin(t * 3) * 14, 200, C.yellow, -0.2, on(lt, nt)); bigText('?', 940, 1240 + Math.sin(t * 3 + 1) * 14, 200, C.yellow, 0.2, on(lt, nt));
        P('DOCTORS DON\'T KNOW', 540, 330, 62, ORG, C.ink, on(lt, 0.1)); } });
    cue(st, 'whoosh'); cue(st + nt, 'pop', { gain: 0.5 }); cue(st + wy, 'pop', { gain: 0.5 }); }

  { const st = cut(8), nv = Wd('never', 8) - st, wh = Wd('Which', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], note: 'doctor warning then hero asks',
      draw(lt, d, t) { K.room(); K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: 'n', mouth: 'grin', brow: 0.3 });
        if (lt < wh - 0.05) { ctx.save(); ctx.globalAlpha = Math.min(on(lt, nv), 1); ctx.translate(830, 620); ctx.scale(1.6, 1.6); K.warning(0, 0, 0.7); ctx.restore(); }
        if (lt < wh - 0.05) P('STUCK? ASK A DOCTOR', 540, 270, 62, RED, C.white, on(lt, nv - 0.2)); else P('WHICH SIDE', 540, 270, 76, C.yellow, C.ink, on(lt, wh)); } });
    cue(st, 'whoosh'); cue(st + nv, 'alarm', { dur: 0.5, gain: 0.4 }); cue(st + wh, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
