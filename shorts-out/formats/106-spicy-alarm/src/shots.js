// WHAT HAPPENS INSIDE YOUR BODY WHEN YOU EAT SOMETHING SPICY: clay-diorama shot list.
// A shot: { id, at, cam, zoom, note, draw(lt, d, t) } · cut(i) = line i start - 0.08.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P } = K;

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  // word time with a fallback (a share of the line) so a Whisper spelling never breaks the build
  const wd = (w, i, f = 0.5) => { try { return Wd(w, i); } catch (e) { return L(i) + f * (Le(i) - L(i)); } };
  const sm = K.sm;

  // 1 · HOOK: a big red chili under a still alarm bell; the bell rings on "false"
  {
    const st = 0, ring = wd('false', 0, 0.7) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'chili under a bell, bell rings on false',
      draw(lt, d, t) {
        K.set(t); const q = sm(lt);
        K.bell(540, 520, 1.15, t, lt > ring ? clamp((lt - ring) * 5) : 0);
        K.chili(540, 1050 + Math.sin(q * 6) * 6, 1.25, t, -0.08);
        if (lt > ring) K.flame(150, 1000 + Math.sin(q * 11) * 8, 1.0 * eob(seg(lt, ring, ring + 0.25)), t, 5);
      } });
    cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + ring, 'alarm', { dur: 1.0, gain: 0.8 });
  }

  // 2 · TONGUE: capsaicin drops lock onto the green TRPV1 sensors
  {
    const st = cut(1), lock = wd('locks', 1, 0.35) - st, name = wd('trpv1', 1, 0.55) - st, heat = wd('heat', 1, 0.95) - st;
    const xs = [250, 540, 830];
    add({ id: 'S02', at: st, cam: [540, 960], zoom: 0.08, note: 'tongue, 3 sensors, orange drops land and sensors turn red; TRPV1 tag; flame on heat',
      draw(lt, d, t) {
        K.set(t, '#F59E8B', '#E57F6C', false);
        K.blob(540, 1060, 470, 330, P.tongue, P.tongueDk, 31, t);
        ctx.save(); ctx.strokeStyle = P.tongueDk; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(540, 800); ctx.lineTo(540, 1100); ctx.stroke(); ctx.restore();
        xs.forEach((x, i) => {
          const y = 880 + (i === 1 ? -40 : 20), land = lock + i * 0.12, lit = eo(seg(lt, land, land + 0.2));
          K.sensor(x, y, 1.25, t, lit, 40 + i);
          const p = seg(lt, land - 0.55, land); if (p > 0 && p < 1) K.capsa(x, lerp(160, y - 90, eo(p)), 34, t, 50 + i);
          if (p >= 1) K.capsa(x, y - 100 + Math.sin(sm(lt) * 5 + i) * 4, 34, t, 50 + i);
        });
        K.tagC('TRPV1', 540, 560, 96, lt > name ? eob(seg(lt, name, name + 0.25)) : 0);
        if (lt > heat) K.flame(540, 300, 1.05 * eob(seg(lt, heat, heat + 0.25)), t, 8);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); xs.forEach((x, i) => cue(st + lock + i * 0.12 - 0.05, 'plop', { gain: 0.5 })); cue(st + name, 'pop', { gain: 0.5 });
  }

  // 3 · NERVE: sparks run up the nerve to the brain, brain decides "burning"
  {
    const st = cut(2), fire = wd('fire', 2, 0.25) - st, brain = wd('brain', 2, 0.5) - st, burn = wd('burning', 2, 0.9) - st;
    const pts = [[540, 1500], [540, 1400], [470, 1250], [610, 1100], [470, 950], [540, 820]];
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.07, note: 'nerve rope bottom to top, spark blobs run, brain shakes and flame on burning',
      draw(lt, d, t) {
        K.set(t, '#8E6BB8', '#7A58A4', false);
        K.rope(pts, P.wire, '#D1B02E', 44, t, 3);
        K.sensor(540, 1450, 1.0, t, 1, 61);
        for (let i = 0; i < 6; i++) { const p = ((lt - fire) * 0.9 + i / 6) % 1; if (lt > fire) { const f = p * (pts.length - 1), a = pts[Math.floor(f)], b = pts[Math.min(pts.length - 1, Math.floor(f) + 1)], k = f % 1; K.capsa(lerp(a[0], b[0], k), lerp(a[1], b[1], k), 24, t, 70 + i); } }
        const sh = lt > burn ? Math.sin(lt * 50) * 7 : 0;
        K.blob(540 + sh, 560, 270, 210, P.brain, P.brainDk, 62, t); K.blob(440 + sh, 530, 120, 100, P.brain, P.brainDk, 63, t, 0.3); K.blob(650 + sh, 520, 120, 100, P.brain, P.brainDk, 64, t, -0.3);
        if (lt > brain && lt <= burn) K.tagC('BRAIN', 540, 330, 84, eob(seg(lt, brain, brain + 0.25)));
        if (lt > burn) K.flame(540, 400, 1.5 * eob(seg(lt, burn, burn + 0.2)), t, 9);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + fire, 'sparkle', { dur: 1.2, gain: 0.5 }); cue(st + burn, 'sizzle', { dur: 0.8, gain: 0.5 });
  }

  // 4 · BODY RESPONSE: sweat, red cheeks, runny nose
  {
    const st = cut(3), sweat = wd('sweat', 3, 0.4) - st, flush = wd('flushes', 3, 0.65) - st, nose = wd('nose', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 880], zoom: 0.06, note: 'clay face: sweat drops, cheeks go red, nose drip',
      draw(lt, d, t) {
        K.set(t, '#7CC6EA', '#5DAED6', false); const q = sm(lt);
        K.blob(540, 860, 360, 410, K.mix(P.skin, '#E8685A', eo(seg(lt, flush, flush + 0.4)) * 0.8), P.skinDk, 71, t);
        for (const x of [440, 640]) { K.blob(x, 800, 44, 54, P.white, P.milkDk, x, t); K.blob(x, 810, 20, 26, P.ink, P.ink, x + 1, t); }
        for (const x of [350, 730]) { ctx.save(); ctx.globalAlpha = 0.85 * eo(seg(lt, flush, flush + 0.4)); K.blob(x, 960, 70, 50, P.chili, P.chiliDk, x, t); ctx.restore(); }
        K.blob(540, 930, 40, 28, K.mix(P.skin, '#E8685A', 0.5), P.skinDk, 72, t);
        K.blob(540, 1080, 110, 36, P.chiliDk, '#6E140F', 73, t);
        if (lt > sweat) for (let i = 0; i < 5; i++) { const p = ((lt - sweat) * 0.8 + i * 0.2) % 1; K.drop([410, 500, 600, 690, 540][i] + Math.sin(i) * 6, 560 + p * 120 + i * 20, 1.1 * (1 - p * 0.3), P.water, P.waterDk, t, 80 + i); }
        if (lt > nose) { const p = clamp((lt - nose) * 0.7); K.drop(560, 990 + p * 70, 0.9, P.water, P.waterDk, t, 90); }
        if (lt > flush) { ctx.save(); ctx.globalAlpha = 0.9 * clamp((lt - flush) * 3); K.flame(560, 260, 0.8, t, 11); ctx.restore(); }
      } });
    cue(st + sweat, 'bubbles', { dur: 0.8, gain: 0.35 }); cue(st + flush, 'pop', { gain: 0.5 }); cue(st + nose, 'plop', { gain: 0.5 });
  }

  // 5 · WATER: orange oil blobs float and do not mix
  {
    const st = cut(4), barely = wd('barely', 4, 0.4) - st, oily = wd('oily', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.06, note: 'glass of water, orange blobs float on top and do not mix',
      draw(lt, d, t) {
        K.set(t, '#BFE6F5', '#9CD3EA'); const q = sm(lt);
        K.glass(540, 880, 560, 760, P.water, P.waterDk, 0.78, t);
        for (let i = 0; i < 6; i++) { const x = 330 + (i % 3) * 190 + Math.sin(q * 4 + i) * 18, y = 600 + Math.floor(i / 3) * 60 + Math.cos(q * 3 + i) * 10; K.capsa(x, y, 44 + (i % 2) * 8, t, 100 + i); }
        const p = seg(lt, 0.0, 0.5); K.drop(540, lerp(-60, 480, eo(p)), 1.2, P.water, P.waterDk, t, 99);
        K.tagC('WATER', 540, 190, 80, 1);
        if (lt > oily) K.tagC('OILY', 540, 380, 96, eob(seg(lt, oily, oily + 0.25)), P.hot);
      } });
    cue(st, 'plop', { gain: 0.5 }); cue(st + barely, 'boing', { gain: 0.35 }); cue(st + oily, 'pop', { gain: 0.5 });
  }

  // 6 · MILK: casein blobs bind to the orange blobs and pull them away
  {
    const st = cut(5), cas = wd('casein', 5, 0.5) - st, binds = wd('binds', 5, 0.7) - st, pulls = wd('pulls', 5, 0.9) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.06, note: 'glass of milk, white casein blobs hug orange blobs, pairs sink out',
      draw(lt, d, t) {
        K.set(t, '#F2D4E6', '#E3B9D3'); const q = sm(lt);
        K.glass(540, 880, 560, 760, P.milk, P.milkDk, 0.78, t);
        for (let i = 0; i < 4; i++) {
          const ox = 380 + (i % 2) * 280 + (i > 1 ? 40 : 0), oy = 760 + Math.floor(i / 2) * 150, bind = binds + i * 0.1;
          const sink = eio(seg(lt, pulls + i * 0.08, pulls + i * 0.08 + 0.9)), y = oy + sink * 340;
          const cp = eo(seg(lt, cas - 0.2 + i * 0.1, bind)), cx = lerp(ox + (i % 2 ? 220 : -220), ox + (i % 2 ? 54 : -54), cp), cy = lerp(oy - 120, y, cp);
          K.capsa(ox + Math.sin(q * 3 + i) * 6, y, 46, t, 110 + i);
          if (lt > cas - 0.2 + i * 0.1) K.blob(cx, cy, 42, 36, P.white, '#C9BBA0', 120 + i, t);
        }
        K.tagC('CASEIN', 540, 330, 96, lt > cas ? eob(seg(lt, cas, cas + 0.25)) : 0);
        K.tagC('MILK', 540, 190, 80, 1);
      } });
    cue(st, 'plop', { gain: 0.45 }); cue(st + binds, 'pop', { gain: 0.5 }); cue(st + pulls, 'slide', { dur: 0.9, gain: 0.4 });
  }

  // 7 · SENSOR GETS SLEEPY
  {
    const st = cut(6), often = wd('often', 6, 0.3) - st, quiet = wd('quiets', 6, 0.9) - st;
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.06, note: 'big sensor goes from red to green and sleepy, Zzz',
      draw(lt, d, t) {
        K.set(t, '#9AD9A2', '#7CC686'); const q = sm(lt);
        const k = 1 - eio(seg(lt, often, quiet + 0.2));
        K.sensor(540, 880, 3.1, t, k, 130, eio(seg(lt, often, quiet)));
        if (lt > quiet - 0.3) for (let i = 0; i < 3; i++) { const p = ((lt - quiet) * 0.8 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - p; ctx.font = `900 ${80 + i * 24}px Inter`; ctx.fillStyle = P.white; ctx.strokeStyle = P.ink; ctx.lineWidth = 10; ctx.textAlign = 'center'; ctx.strokeText('Z', 760 + i * 70, 560 - p * 200 - i * 70); ctx.fillText('Z', 760 + i * 70, 560 - p * 200 - i * 70); ctx.restore(); }
        K.bell(220, 330, 0.5, t, k * 0.6);
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + quiet, 'inhale', { dur: 0.9, gain: 0.35 });
  }

  // 8 · LOOP: the same chili under a still bell, nothing is burning
  {
    const st = cut(7), noth = wd('nothing', 7, 0.1) - st, al = wd('alarm', 7, 0.9) - st;
    add({ id: 'S08', at: st, cam: [540, 860], zoom: 0.05, note: 'same as the hook: still bell, calm chili, small sway on alarm',
      draw(lt, d, t) {
        K.set(t); const q = sm(lt);
        K.bell(540, 520, 1.15, t, lt > al ? 0.25 * Math.max(0, 1 - (lt - al) * 1.5) : 0);
        K.chili(540, 1050 + Math.sin(q * 3) * 3, 1.25, t, -0.08);
        if (lt < noth + 0.5) K.flame(150, 1000, 1.0 * (1 - eio(seg(lt, noth, noth + 0.5))), t, 5);
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + al, 'ding', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
