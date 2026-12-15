// WHY DO YOU GET HANGRY: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, circle, ell, fillAll, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } };
const RED = '#D62839', PINK = '#F2A6B8', BLUE = '#6FA8DC', GREEN = '#3E8E5A', TAN = '#D9B27C', ORG = '#F29B38';
function doll(x, y, s, pins = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-60, -10, 120, 170, 40, TAN); rr(-150, 10, 100, 36, 18, TAN); rr(50, 10, 100, 36, 18, TAN); rr(-60, 140, 50, 120, 20, TAN); rr(10, 140, 50, 120, 20, TAN);
  circle(0, -70, 70, TAN); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
  for (const ex of [-26, 26]) { ctx.beginPath(); ctx.moveTo(ex - 12, -90); ctx.lineTo(ex + 12, -66); ctx.moveTo(ex + 12, -90); ctx.lineTo(ex - 12, -66); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-26, -30); ctx.lineTo(-14, -22); ctx.lineTo(0, -30); ctx.lineTo(14, -22); ctx.lineTo(26, -30); ctx.stroke();
  const spots = [[-100, 20, -0.9], [100, 24, 0.9], [-30, 60, -0.5], [30, 90, 0.6], [0, 30, 0.1], [-40, 200, -0.4], [40, 190, 0.4], [-20, -120, -0.3], [110, 30, 0.3], [-60, 110, -0.7]];
  for (let k = 0; k < Math.min(pins, spots.length); k++) { const [px, py, a] = spots[k]; ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80); ctx.stroke(); circle(0, -86, 14, RED); ctx.restore(); }
  ctx.restore(); }
function speaker(x, y, s, t, a = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-80, -120, 160, 240, 24, C.ink); circle(0, -50, 40, '#44444F'); circle(0, 50, 56, '#44444F'); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { const u = (t * 1.4 + k / 3) % 1; ctx.globalAlpha = a * (1 - u); ctx.beginPath(); ctx.arc(x + 110 * s, y, 70 + u * 330, -0.7, 0.7); ctx.stroke(); } ctx.restore(); }
function brain(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 250, 170, PINK); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 250, 170, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#D9798F'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const p of [[-150, -40, -70, -90], [-40, -80, 50, -110], [60, -80, 150, -50], [-140, 40, -50, 10], [0, 20, 90, 50], [110, 0, 190, 30]]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo((p[0] + p[2]) / 2, p[1] - 40, p[2], p[3]); ctx.stroke(); } ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const P = (txt, x, y, sz, bg, fg, a) => K.pill(txt, x, y, sz, bg, fg, a);
  const on = (lt, t, d = 0.25) => (lt > t ? eob(seg(lt, t, t + d)) : 0);

  { const st = cut(0), hu = Wd('hungry', 0) - st, an = Wd('angry', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'hero hungry then angry',
      draw(lt, d, t) { K.room(); const a = lt > an - 0.05;
        K.man({ x: 540, y: 1290, s: 1.9, arm: K.ARM.hip, eyes: a ? 'n' : 'wide', mouth: a ? 'flat' : 'o', brow: a ? 0 : 0.6, frown: a });
        if (a) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let k = 0; k < 6; k++) { const ang = -Math.PI / 2 + (k - 2.5) * 0.36, sh = Math.sin(t * 30 + k) * 8; ctx.beginPath(); ctx.moveTo(540 + Math.cos(ang) * 330, 820 + Math.sin(ang) * 330 + sh); ctx.lineTo(540 + Math.cos(ang) * 410, 820 + Math.sin(ang) * 410 + sh); ctx.stroke(); } ctx.restore(); }
        P('HUNGRY', 280, 330, 70, ORG, C.ink, on(lt, hu)); if (a) P('ANGRY', 800, 330, 70, RED, C.white, on(lt, an)); } });
    cue(st, 'whoosh'); cue(st + hu, 'pop', { gain: 0.5 }); cue(st + an, 'boing', { gain: 0.5 }); }

  { const st = cut(1), co = Wd('hundred', 1) - st, tw = Wd('twenty', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 880], zoom: 0.06, note: '107 couple dots fill in, 21 day calendar',
      draw(lt, d, t) { fillAll(C.bg); const n = Math.floor(lerp(0, 107, seg(lt, co - 0.2, co + 1.0)));
        for (let k = 0; k < 107; k++) { const x = 130 + (k % 11) * 82, y = 560 + Math.floor(k / 11) * 76; circle(x, y, k < n ? 26 : 12, k < n ? (k % 2 ? BLUE : PINK) : '#DDD6C6'); }
        if (lt > tw) K.calendar(860, lerp(-200, 1020, eob(seg(lt, tw, tw + 0.45))), 0.8, '21', 'DAYS', 0.06);
        P('107 COUPLES', 540, 330, 80, C.yellow, C.ink, on(lt, co)); if (lt > tw) P('21 DAYS', 540, 460, 62, C.ink, C.white, on(lt, tw)); } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.5 }); cue(st + tw, 'thud', { gain: 0.5 }); }

  { const st = cut(2), pi = Wd('pins', 2) - st, vo = Wd('voodoo', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 850], zoom: 0.07, note: 'voodoo doll collects pins',
      draw(lt, d, t) { fillAll(C.bg); const sc = lerp(0.2, 1, eob(seg(lt, vo - 0.4, vo)));
        doll(540, 790, 2.0 * Math.max(sc, 0.01), Math.floor(Math.max(0, (lt - pi) * 3.5)), t);
        P('VOODOO DOLL OF THEIR SPOUSE', 540, 330, 52, C.yellow, C.ink, on(lt, vo - 0.3)); } });
    cue(st, 'whoosh'); cue(st + vo, 'pop', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(st + pi + k * 0.29, 'tock', { gain: 0.4 }); }

  { const st = cut(3), lw = Wd('lower', 3) - st, pn = Wd('pins', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 860], zoom: 0.06, note: 'sugar bar falls, pin count rises',
      draw(lt, d, t) { fillAll(C.bg); const p = eio(seg(lt, lw, lw + 1.4));
        rr(170, 640, 220, 520, 30, '#E4DCCB'); const h = lerp(460, 120, p); rr(180, 1150 - h, 200, h, 24, p > 0.7 ? RED : GREEN); bigText('SUGAR', 280, 1230, 52, C.ink, 0);
        rr(690, 640, 220, 520, 30, '#E4DCCB'); const h2 = lerp(100, 460, p); rr(700, 1150 - h2, 200, h2, 24, RED); bigText('PINS', 800, 1230, 52, C.ink, 0);
        K.arrow(540, 880, 120, p > 0 ? 0 : 0, 1);
        P('LOWER SUGAR = MORE PINS', 540, 330, 56, C.yellow, C.ink, on(lt, lw - 0.2)); } });
    cue(st, 'whoosh'); cue(st + lw, 'pop', { gain: 0.5 }); cue(st + pn, 'tock', { gain: 0.5 }); }

  { const st = cut(4), lo = Wd('louder', 4) - st, no = Wd('noise', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 840], zoom: 0.08, note: 'speaker blasts, red sound waves',
      draw(lt, d, t) { fillAll(C.bg); const sh = lt > lo ? Math.sin(t * 40) * 6 : 0; speaker(330 + sh, 900, 2.0, t, Math.min(on(lt, lo), 1));
        P('LOUDER, LONGER NOISE', 540, 330, 62, RED, C.white, on(lt, lo)); } });
    cue(st, 'whoosh'); cue(st + lo, 'alarm', { dur: 0.8, gain: 0.35 }); cue(st + no, 'pop', { gain: 0.4 }); }

  { const st = cut(5), su = Wd('sugar', 5) - st, la = Wd('label', 5) - st, an = Wd('anger', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 880], zoom: 0.07, note: 'not just sugar: brain stamps ANGER label',
      draw(lt, d, t) { fillAll(C.bg); brain(540, 880, 1.7); K.pill('HUNGER FEELS BAD', 540, 1180, 56, ORG, C.ink, on(lt, su + 0.6));
        if (lt > la) { const p = eob(seg(lt, la, la + 0.5)); ctx.save(); ctx.translate(540, 700); ctx.rotate(-0.1); ctx.scale(p, p); rr(-190, -60, 380, 120, 20, RED); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(-190, -60, 380, 120, 20); ctx.stroke(); bigText('ANGER', 0, 0, 84, C.white, 0); ctx.restore(); }
        P('NOT JUST SUGAR', 540, 330, 80, C.yellow, C.ink, on(lt, su)); if (lt > la) P('BRAIN LABELS IT', 540, 460, 56, C.ink, C.white, on(lt, la)); } });
    cue(st, 'whoosh'); cue(st + su, 'pop', { gain: 0.5 }); cue(st + la, 'slam', { gain: 0.5 }); }

  { const st = cut(6), bo = Wd('body', 6) - st, br = Wd('brain', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.06, note: 'stomach signal + brain reading it',
      draw(lt, d, t) { fillAll(C.bg); K.stomach(300, 900, 1.5, 0.5 + 0.5 * Math.sin(t * 6)); brain(780, 900, 0.9);
        const a = eio(seg(lt, br - 0.3, br + 0.6)); K.arrow(500, 900, 200 * a, 0, a);
        P('BODY SIGNALS', 300, 330, 60, ORG, C.ink, on(lt, bo)); if (lt > br - 0.3) P('BRAIN READS', 780, 330, 60, C.yellow, C.ink, on(lt, br - 0.3)); } });
    cue(st, 'whoosh'); cue(st + bo, 'pop', { gain: 0.5 }); cue(st + br, 'pop', { gain: 0.5 }); }

  { const st = cut(7), sn = Wd('snap', 7) - st, la = Wd('last', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'hero checks the time since last meal',
      draw(lt, d, t) { K.room(); const w = lt > la; const p = eio(seg(lt, la, la + 0.5));
        K.man({ x: 470, y: 1290, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: w && p > 0.7 ? Math.sin(lt * 11) * 0.35 : 0, eyes: 'n', mouth: w ? 'smirk' : 'flat', brow: w ? 0.3 : 0.1, smirk: w, frown: !w });
        if (!w) P('SNAP!', 540, 330, 90, RED, C.white, on(lt, sn)); else { K.stopwatch(850, 760, 1.0, t * 2); P('LAST MEAL?', 540, 330, 84, C.yellow, C.ink, on(lt, la)); } } });
    cue(st, 'whoosh'); cue(st + sn, 'slam', { gain: 0.5 }); cue(st + la, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
