// WHY YOU LAUGH BECAUSE SOMEONE ELSE DOES: sticker-pop shot list (die-cut stickers popping over halftone colour).
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';
const { S, pop } = K;

export function buildShots() {
  const SH = [], CUES = [];
  const add = (o) => (SH.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const wd = (w, i, f = 0.5) => { try { return Wd(w, i); } catch (e) { return L(i) + f * (Le(i) - L(i)); } };
  const wob = (t, k = 1) => Math.sin(t * 9 * k) * 0.05;

  // 1 · HOOK: two friends laugh, the viewer catches it without hearing the joke
  {
    const st = 0, lau = wd('laugh', 0, 0.2) - st, never = wd('never', 0, 0.55) - st, some = wd('someone', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'two laughing faces, viewer face catches it, WHAT JOKE? bubble',
      draw(lt, d, t) {
        K.bg(t, S.pink, S.purple);
        const a = pop(lt, 0.05), b = pop(lt, 0.15), v = pop(lt, 0.25);
        K.sticker(250, 420, a, wob(t), K.face(150, 0.6 + 0.4 * Math.abs(Math.sin(t * 12)), S.skin, 1));
        K.sticker(560, 260, b, -wob(t, 1.2), K.face(120, 0.6 + 0.4 * Math.abs(Math.sin(t * 11 + 1)), '#FFB38A', 1));
        K.sticker(690, 380, pop(lt, lau), 0.1, K.bubble('HA HA!', 70, S.yellow));
        const caught = lt > some;
        K.sticker(760, 930, v, caught ? wob(t, 1.4) : 0, caught ? K.face(170, 0.5 + 0.5 * Math.abs(Math.sin(t * 12)), '#A8E6A3', 1) : K.faceBlank(170, '#A8E6A3'));
        K.sticker(330, 980, pop(lt, never), -0.08, K.bubble('WHAT JOKE?', 64));
      } });
    cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + lau, 'boing', { gain: 0.4 }); cue(st + never, 'pop', { gain: 0.5 }); cue(st + some, 'sparkle', { dur: 0.6, gain: 0.4 });
  }

  // 2 · HEARING: waves into a brain, the premotor cortex lights up
  {
    const st = cut(1), br = wd('brain', 1, 0.4) - st, pm = wd('premotor', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.05, note: 'sound waves, brain pops, premotor patch glows with label',
      draw(lt, d, t) {
        K.bg(t, S.blue, '#4B6BFF');
        K.sticker(190, 600, pop(lt, 0.05) * 1.3, 0, K.waves(S.yellow));
        K.sticker(250, 880, pop(lt, 0.1), -0.1, K.label('HA HA HA', 64, S.yellow));
        K.sticker(660, 700, pop(lt, br) * 1.45, wob(t, 0.6), K.brain(lt > pm ? clamp((lt - pm) * 4) : 0, t));
        K.sticker(600, 400, pop(lt, pm), 0.05, K.label('PREMOTOR CORTEX', 54, S.pink, S.white));
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + br, 'pop', { gain: 0.5 }); cue(st + pm, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  // 3 · FACE MUSCLES: a smile starts before you decide
  {
    const st = cut(2), fc = wd('face', 2, 0.2) - st, sm = wd('smile', 2, 0.55) - st, bef = wd('before', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.05, note: 'big face, mouth opens as smile starts, BEFORE YOU DECIDE sticker',
      draw(lt, d, t) {
        K.bg(t, S.mint, '#2EC4F1');
        const o = eio(seg(lt, sm, sm + 0.7));
        K.sticker(540, 760, pop(lt, 0.05) * 1.6, wob(t, 0.5) * o, o < 0.05 ? K.faceBlank(190, S.skin) : K.face(190, o, S.skin, 0));
        K.sticker(540, 300, pop(lt, fc), -0.04, K.label('FACE MUSCLES: READY', 54, S.yellow));
        K.sticker(540, 1190, pop(lt, bef), 0.04, K.bubble('BEFORE YOU DECIDE', 58, S.pink, S.white));
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + fc, 'pop', { gain: 0.5 }); cue(st + sm, 'boing', { gain: 0.4 }); cue(st + bef, 'pop', { gain: 0.5 });
  }

  // 4 · SOUNDS: happy sounds lead, screams light it up too
  {
    const st = cut(3), hp = wd('happy', 3, 0.1) - st, sc = wd('screams', 3, 0.7) - st, lit = wd('light', 3, 0.9) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.05, note: 'two bars, HAPPY tall, SCREAM shorter with a face',
      draw(lt, d, t) {
        K.bg(t, S.yellow, S.orange);
        const bar = (x, h, col, p) => { const hh = h * eo(clamp(p)); K.sticker(x, 1020 - hh / 2, p > 0 ? 1 : 0, 0, (e) => { ctx.beginPath(); ctx.roundRect(-120, -hh / 2, 240, hh, 36); ctx.fillStyle = col; ctx.fill(); if (e) { ctx.lineWidth = 2 * e; ctx.strokeStyle = '#fff'; ctx.stroke(); } }); };
        bar(330, 560, S.pink, seg(lt, hp, hp + 0.5)); bar(730, 330, S.purple, seg(lt, sc, sc + 0.5));
        K.sticker(330, 380, pop(lt, hp + 0.3), 0, K.face(95, 0.8 + 0.2 * Math.sin(t * 12), S.skin, 1));
        K.sticker(730, 640, pop(lt, sc + 0.3), 0, (e) => { K.face(95, 1, '#FFE08A', 0)(e); });
        K.sticker(330, 1130, pop(lt, hp), -0.04, K.label('HAPPY', 52, S.white));
        K.sticker(730, 1130, pop(lt, sc), 0.04, K.label('SCREAM', 52, S.white));
        K.sticker(540, 250, pop(lt, lit), 0, K.brain(lt > lit ? 1 : 0, t));
      } });
    cue(st + hp, 'pop', { gain: 0.5 }); cue(st + sc, 'pop', { gain: 0.5 }); cue(st + lit, 'sparkle', { dur: 0.8, gain: 0.4 });
  }

  // 5 · SOCIAL SIGNAL: we're all okay
  {
    const st = cut(4), soc = wd('social', 4, 0.4) - st, ok = wd('okay', 4, 0.85) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.05, note: 'two faces, SOCIAL SIGNAL label, we are all ok bubble and check',
      draw(lt, d, t) {
        K.bg(t, S.purple, '#B04BFF');
        K.sticker(260, 760, pop(lt, 0.05), wob(t), K.face(140, 0.5 + 0.4 * Math.abs(Math.sin(t * 6)), S.skin, 0));
        K.sticker(820, 760, pop(lt, 0.15), -wob(t), K.face(140, 0.5 + 0.4 * Math.abs(Math.sin(t * 6 + 1)), '#FFB38A', 0));
        K.ring(540, 760, ((lt * 0.8) % 1), S.white);
        K.sticker(540, 330, pop(lt, soc), 0, K.label('SOCIAL SIGNAL', 64, S.yellow));
        K.sticker(540, 1020, pop(lt, ok), 0.03, K.bubble('WE ARE ALL OKAY', 58));
        K.sticker(540, 760, pop(lt, ok + 0.15), 0, K.check());
      } });
    cue(st + soc, 'pop', { gain: 0.5 }); cue(st + ok, 'ding', { gain: 0.5 });
  }

  // 6 · LAUGH TRACK and a giggling friend
  {
    const st = cut(5), trk = wd('track', 5, 0.25) - st, gig = wd('giggling', 5, 0.5) - st, ign = wd('ignore', 5, 0.95) - st;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.05, note: 'TV with LAUGH, giggling friend face, bubble',
      draw(lt, d, t) {
        K.bg(t, '#FF7A59', S.pink);
        K.sticker(330, 560, pop(lt, 0.05), -0.04, K.tv(lt > trk ? S.yellow : '#9AA0B8'));
        if (lt > trk) K.sticker(330, 560, pop(lt, trk), 0, K.label('HA HA HA', 70, S.pink, S.white));
        K.sticker(790, 940, pop(lt, gig), wob(t, 1.5), K.face(160, 0.6 + 0.4 * Math.abs(Math.sin(t * 13)), '#A8E6A3', 1));
        K.sticker(640, 650, pop(lt, gig + 0.1), 0.1, K.bubble('HEHEHE', 56, S.white));
        K.sticker(300, 1090, pop(lt, ign), -0.05, K.label('HARD TO IGNORE', 52, S.yellow));
      } });
    cue(st + trk, 'applause', { dur: 1.0, gain: 0.3 }); cue(st + gig, 'boing', { gain: 0.4 }); cue(st + ign, 'pop', { gain: 0.5 });
  }

  // 7 · LOOP: the whole room laughs together
  {
    const st = cut(6), joke = wd('joke', 6, 0.35) - st, room = wd('room', 6, 0.9) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.04, note: 'row of laughing faces, crossed-out JOKE sticker, WITH THE ROOM ring',
      draw(lt, d, t) {
        K.bg(t, S.pink, S.purple);
        [[250, 420, 150, S.skin], [560, 260, 120, '#FFB38A'], [760, 930, 170, '#A8E6A3'], [330, 980, 120, '#FFE08A']].forEach(([x, y, r, c], i) => K.sticker(x, y, pop(lt, 0.05 + i * 0.07), wob(t, 1 + i * 0.2) * (i % 2 ? -1 : 1), K.face(r, 0.6 + 0.4 * Math.abs(Math.sin(t * 12 + i)), c, 1)));
        if (lt > joke) { K.sticker(540, 640, pop(lt, joke), -0.06, K.bubble('THE JOKE?', 70)); ctx.save(); ctx.globalAlpha = clamp((lt - joke - 0.3) * 5); ctx.strokeStyle = S.pink; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(340, 560); ctx.lineTo(740, 720); ctx.stroke(); ctx.restore(); }
        K.ring(540, 700, lt > room ? seg(lt, room, room + 0.9) : 0, S.yellow);
      } });
    cue(st + joke, 'scratch', { gain: 0.3 }); cue(st + room, 'ding', { gain: 0.5 });
  }

  return { shots: SH, cues: CUES };
}
