// WHY YOUR LIPS CRACK IN WINTER: doc-cinema shot list (film gate 960 x 1060, origin top-left of the gate).
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';
const { D } = K;
const SKIN = '#E0A582', SKIN_DK = '#B8765A', DROP = '#BFE4F5';


const LIP = '#D9667A', LIP_DK = '#9E3B52';
/** big lips; crack 0..1 shows cracks; cx, cy centre */
function lips(cx, cy, s, crack, t) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-300, 0); ctx.bezierCurveTo(-200, -60, -80, -150, 0, -90); ctx.bezierCurveTo(80, -150, 200, -60, 300, 0);
  ctx.bezierCurveTo(200, 40, 90, 60, 0, 60); ctx.bezierCurveTo(-90, 60, -200, 40, -300, 0); ctx.fillStyle = LIP; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = LIP_DK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-300, 0); ctx.bezierCurveTo(-180, 70, -80, 190, 0, 190); ctx.bezierCurveTo(80, 190, 180, 70, 300, 0); ctx.bezierCurveTo(200, 40, 90, 60, 0, 60); ctx.bezierCurveTo(-90, 60, -200, 40, -300, 0); ctx.fillStyle = '#E27C8E'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = LIP_DK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-300, 0); ctx.bezierCurveTo(-180, 30, -90, 40, 0, 38); ctx.bezierCurveTo(90, 40, 180, 30, 300, 0); ctx.stroke();
  const n = Math.round(14 * crack); ctx.lineWidth = 5;
  for (let i = 0; i < n; i++) { const x = -230 + rnd(i * 2) * 460, up = rnd(i * 2 + 1) > 0.5, y0 = up ? -40 : 90, len = 28 + rnd(i + 20) * 40; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + 8, y0 + len * (up ? 0.5 : 1) * (up ? 1 : -0.5)); ctx.lineTo(x - 6, y0 + len * (up ? 1 : -1) * 0.8); ctx.stroke(); }
  ctx.restore();
}
function skinBlock(x, w, top, thick, glands, label) {
  ctx.fillStyle = D.derm; ctx.fillRect(x, top, w, 520);
  ctx.fillStyle = D.epi; ctx.fillRect(x, top - thick, w, thick); ctx.strokeStyle = D.skinDk; ctx.lineWidth = 4; ctx.strokeRect(x, top - thick, w, thick);
  if (glands) for (const gx of [x + w * 0.25, x + w * 0.65]) { ctx.beginPath(); ctx.ellipse(gx, top + 120, 32, 50, 0, 0, TAU); ctx.fillStyle = '#F4D58A'; ctx.fill(); ctx.strokeStyle = '#B58B2E'; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(gx, top + 70); ctx.lineTo(gx, top - thick * 0.4); ctx.stroke(); }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const wd = (w, i, f = 0.5) => { try { const v = Wd(w, i); if (Number.isFinite(v)) return v; } catch (e) {} return L(i) + f * (Le(i) - L(i)); };

  // 1 HOOK
  { const st = 0, cr = wd('crack', 0, 0.35) - st, wt = wd('water', 0, 0.9) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.04, note: 'lips crack on crack, WATER tag',
      draw(lt, d, t) { K.gate(t, () => { lips(480, 640, 1.2, eo(seg(lt, cr, cr + 0.8)), t); K.tag('WINTER', 240, 220, 48, lt > cr ? eob(seg(lt, cr, cr + 0.25)) : 0, D.blue); K.tag('WATER? NOT THE FIX', 620, 1000, 44, lt > wt ? eob(seg(lt, wt, wt + 0.25)) : 0, D.amber); }, 'FILE 12 · CRACKED LIPS'); } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + cr, 'pop', { gain: 0.5 }); cue(st + wt, 'pop', { gain: 0.4 }); }

  // 2 THIN SKIN
  { const st = cut(1), th = wd('thin', 1, 0.5) - st, fw = wd('few', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.05, note: 'thin lip layer vs thick face layer',
      draw(lt, d, t) { K.gate(t, () => { const p = eo(seg(lt, 0.1, 0.6)); skinBlock(60, 380, 560, 28 * p + 2, false); skinBlock(520, 380, 560, 100 * p + 2, true); K.tag('LIP: A FEW LAYERS', 250, 330, 38, lt > th ? eob(seg(lt, th, th + 0.25)) : 0, D.red, D.cream); K.tag('FACE: THICK SHIELD', 710, 440, 38, lt > fw ? eob(seg(lt, fw, fw + 0.25)) : 0, D.blue); }, 'THIN SKIN'); } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + th, 'pop', { gain: 0.5 }); cue(st + fw, 'pop', { gain: 0.5 }); }

  // 3 NO OIL GLANDS
  { const cer = wd('ceramides', 3, 0.3) - cut(2), st = cut(2), no = wd('no', 2, 0.15) - st, coat = wd('coat', 2, 0.9) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'lip block with NO OIL stamp, face block with glands',
      draw(lt, d, t) { K.gate(t, () => { skinBlock(60, 380, 560, 28, false); skinBlock(520, 380, 560, 90, true); K.tag('OIL GLANDS', 710, 360, 40, eob(seg(lt, 0.1, 0.4)), D.amber);
        if (lt > no) { ctx.save(); ctx.translate(250, 780); ctx.rotate(-0.08); const k = eob(seg(lt, no, no + 0.2)); ctx.scale(k, k); ctx.strokeStyle = D.red; ctx.lineWidth = 12; ctx.strokeRect(-170, -60, 340, 120); ctx.fillStyle = D.red; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NO OIL', 0, 4); ctx.restore(); }
        K.tag('FEWER CERAMIDES', 480, 1000, 38, lt > cer ? eob(seg(lt, cer, cer + 0.25)) : 0, D.amber); K.tag('NO OWN COAT', 250, 330, 40, lt > coat ? eob(seg(lt, coat, coat + 0.25)) : 0, D.red, D.cream); }, 'NO OIL'); } });
    cue(st + no, 'slam', { gain: 0.5 }); cue(st + coat, 'pop', { gain: 0.5 }); }

  // 4 3x WATER LOSS
  { const st = cut(4), lo = wd('lose', 4, 0.2) - st, th = wd('three', 4, 0.5) - st, ch = wd('cheeks', 4, 0.9) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.05, note: 'two bars of water loss, lips 3x cheeks',
      draw(lt, d, t) { K.gate(t, () => { const b1 = eo(seg(lt, ch - 0.1, ch + 0.4)) * 200, b2 = eo(seg(lt, lo, lo + 0.9)) * 600; ctx.fillStyle = D.blue; ctx.fillRect(220, 900 - b1, 190, b1); ctx.fillStyle = D.red; ctx.fillRect(560, 900 - b2, 190, b2);
        ctx.fillStyle = D.cream; ctx.font = '800 44px Inter'; ctx.textAlign = 'center'; ctx.fillText('CHEEK', 315, 960); ctx.fillText('LIPS', 655, 960);
        for (let i = 0; i < 8; i++) { const p = ((t * 0.7 + i / 8) % 1); ctx.beginPath(); ctx.arc(655 + (i - 4) * 18, 900 - b2 - p * 160, 9, 0, TAU); ctx.fillStyle = DROP; ctx.globalAlpha = 1 - p; ctx.fill(); ctx.globalAlpha = 1; }
        K.tag('3x', 655, 250, 120, lt > th ? eob(seg(lt, th, th + 0.25)) : 0, D.amber); }, 'WATER LOSS'); } });
    cue(st + lo, 'bubbles', { dur: 0.8, gain: 0.3 }); cue(st + th, 'ding', { gain: 0.5 }); }

  // 5 COLD WIND
  { const st = cut(5), cold = wd('Cold', 5, 0.05) - st, more = wd('more', 5, 0.9) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.05, note: 'wind streaks blow over lips, droplets leave',
      draw(lt, d, t) { K.gate(t, () => { lips(480, 640, 1.15, 0.7, t); ctx.strokeStyle = '#BFE4F5'; ctx.lineWidth = 8; ctx.lineCap = 'round'; const a = lt > cold ? 1 : 0;
        for (let i = 0; i < 7; i++) { const y = 260 + i * 120, x = ((t * 700 + i * 233) % 1300) - 200; ctx.globalAlpha = 0.8 * a; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 180, y); ctx.stroke(); }
        ctx.globalAlpha = 1; K.tag('COLD, DRY WIND', 480, 200, 48, lt > cold ? eob(seg(lt, cold, cold + 0.25)) : 0, D.blue);
        for (let i = 0; i < 6 && lt > more - 0.6; i++) { const p = ((lt - more + 0.6) * 0.9 + i / 6) % 1; ctx.beginPath(); ctx.arc(250 + i * 100, 680 - p * 300, 10, 0, TAU); ctx.fillStyle = DROP; ctx.globalAlpha = 1 - p; ctx.fill(); ctx.globalAlpha = 1; } }, 'WINTER AIR'); } });
    cue(st + cold, 'whoosh', { gain: 0.5 }); cue(st + more, 'pop', { gain: 0.4 }); }

  // 6 LICKING
  { const en = wd('enzymes', 7, 0.3) - cut(6), st = cut(6), li = wd('lick', 6, 0.2) - st, dr = wd('dries', 6, 0.6) - st, mo = wd('moisture', 6, 0.9) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'tongue swipes lips, droplet dries and pulls water out',
      draw(lt, d, t) { K.gate(t, () => { lips(480, 700, 1.15, 0.8, t);
        const sw = lt > li ? Math.sin(clamp((lt - li) * 2.2, 0, 1) * Math.PI) : 0; ctx.save(); ctx.translate(480, 880 - sw * 120); ctx.beginPath(); ctx.ellipse(0, 0, 90, 130, 0, 0, TAU); ctx.fillStyle = '#E8707F'; ctx.fill(); ctx.strokeStyle = LIP_DK; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 60); ctx.stroke(); ctx.restore();
        const dp = lt > li ? 1 - 0.8 * eo(seg(lt, dr - 0.3, dr + 0.7)) : 0; ctx.beginPath(); ctx.arc(700, 620, 40 * dp, 0, TAU); ctx.fillStyle = DROP; ctx.fill();
        K.tag('SALIVA DRIES', 700, 330, 40, lt > dr ? eob(seg(lt, dr, dr + 0.25)) : 0, D.amber); K.tag('ENZYMES IRRITATE', 480, 200, 38, lt > en ? eob(seg(lt, en, en + 0.25)) : 0, D.red, D.cream); K.tag('TAKES WATER', 300, 1000, 40, lt > mo ? eob(seg(lt, mo, mo + 0.25)) : 0, D.red, D.cream); }, 'THE LICK'); } });
    cue(st + li, 'slide', { dur: 0.6, gain: 0.4 }); cue(st + dr, 'pop', { gain: 0.5 }); cue(st + mo, 'pop', { gain: 0.4 }); }

  // 7 LOOP: balm fixes
  { const st = cut(8), bm = wd('balm', 8, 0.4) - st, tg = wd('tongue', 8, 0.9) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.04, note: 'balm stick glides over lips, cracks fade, NOT TONGUE',
      draw(lt, d, t) { K.gate(t, () => { const heal = 1 - eo(seg(lt, bm, bm + 1.2)); lips(480, 640, 1.2, 0.8 * heal, t);
        const bx = 200 + eo(seg(lt, bm - 0.2, bm + 1.0)) * 560; ctx.save(); ctx.translate(bx, 520); ctx.rotate(-0.5); ctx.fillStyle = '#F2EDE0'; ctx.fillRect(-40, -20, 80, 200); ctx.fillStyle = D.amber; ctx.fillRect(-34, -90, 68, 80); ctx.restore();
        K.tag('BALM', 240, 220, 54, lt > bm ? eob(seg(lt, bm, bm + 0.25)) : 0, D.amber); K.tag('NOT YOUR TONGUE', 620, 1000, 44, lt > tg ? eob(seg(lt, tg, tg + 0.25)) : 0, D.red, D.cream); }, 'FILE 12 · CRACKED LIPS'); } });
    cue(st + bm, 'sparkle', { dur: 0.9, gain: 0.5 }); cue(st + tg, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
