// WHY DOES A SONG GET STUCK IN YOUR HEAD: inside-out shot list.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, circle, ell, fillAll } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

function note(x, y, s, col = C.yellow, rot = 0, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  ell(0, 0, 34, 24, col); ctx.fillStyle = col; ctx.fillRect(22, -110, 11, 110);
  ctx.beginPath(); ctx.moveTo(33, -110); ctx.quadraticCurveTo(80, -90, 70, -50); ctx.lineTo(33, -70); ctx.fill(); ctx.restore();
}
// notes orbiting a centre: the loop
function orbit(cx, cy, R, t, n = 6, col = C.yellow, s = 1.1, sq = 0.55) {
  ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = '#20587E'; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * sq, 0, 0, 7); ctx.stroke(); ctx.restore();
  for (let i = 0; i < n; i++) { const a = t * 2.4 + (i / n) * 6.283; note(cx + Math.cos(a) * R, cy + Math.sin(a) * R * sq, s, col); }
}
function head(x, y, s, mouth = 'flat') { // simple side-front head with brain window
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 250, 290, C.skin || '#E8B89A'); circle(-90, 20, 18, C.ink); circle(90, 20, 18, C.ink);
  ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.beginPath();
  if (mouth === 'o') ctx.arc(0, 130, 24, 0, 7); else { ctx.moveTo(-50, 130); ctx.lineTo(50, 130); } ctx.stroke(); ctx.restore();
}
function brain(x, y, s, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const col = glow > 0 ? '#F08A9A' : '#E57A8A';
  circle(-70, -20, 110, col); circle(70, -20, 110, col); circle(0, 50, 100, col);
  ctx.lineWidth = 12; ctx.strokeStyle = '#B85468'; ctx.lineCap = 'round';
  [[-120, -40, -40, -60], [40, -70, 120, -30], [-60, 40, 40, 30], [-20, -110, 10, -20]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, (b + d) / 2 - 40, c, d); ctx.stroke(); });
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 hook: hero with notes circling the head
  { const st = cut(0), sg = Wd('stuck', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 820], note: 'hero, notes orbit head',
      draw(lt) { K.room(); K.man({ x: 540, y: 1180, s: 1.6, arm: K.ARM.down, mouth: 'o', eyes: 'wide', brow: 0.7 });
        orbit(540, 420, 230, lt, 5, C.yellow, 1.0 * eob(seg(lt, 0, 0.5)), 0.4);
        if (lt > sg) K.pill('STUCK!', 540, 190, 84, C.red, C.white, eob(seg(lt, sg, sg + 0.25))); } });
    cue(st, 'pop', { gain: 0.5 }); cue(st + sg, 'slam', { gain: 0.5 }); }

  // 2 name card
  { const st = cut(1), ew = Wd('earworm', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'EARWORM stamp over a worm with headphones-like ear',
      draw(lt) { fillAll(C.bg);
        head(540, 700, 1.1, 'flat');
        ctx.save(); ctx.translate(300, 790); ctx.rotate(-0.1); ell(0, 0, 60, 90, '#E8B89A'); ctx.restore();
        // worm crawling into the ear
        ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.strokeStyle = C.red; ctx.beginPath();
        for (let i = 0; i < 30; i++) { const q = i / 29, x = 110 + q * 170, y = 700 + Math.sin(q * 9 + lt * 7) * 26 + q * 80; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        circle(120, 700 + Math.sin(lt * 7) * 26, 6, C.ink);
        note(180, 520, 0.9, C.yellow, 0.2, eob(seg(lt, 0.3, 0.7)));
        K.pill('EARWORM', 540, 1050, 100, C.ink, C.yellow, lt > ew ? eob(seg(lt, ew, ew + 0.3)) : 0);
        K.pill('INVOLUNTARY MUSICAL IMAGERY', 540, 1140, 44, C.cyan, C.ink, eob(seg(lt, 1.3, 1.7))); } });
    cue(st, 'whoosh'); cue(st + ew, 'pop'); }

  // 3 brain plays loop
  { const st = cut(2), lp = Wd('loop', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 800], note: 'x-ray: brain with notes on a loop',
      draw(lt, d, t) { K.xray(t); brain(540, 760, 1.5);
        orbit(540, 760, 330, lt, 6, C.yellow, 1.1, 0.5);
        K.pill('BRAIN', 540, 330, 64, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('LOOP', 540, 1180, 90, C.yellow, C.ink, lt > lp ? eob(seg(lt, lp, lp + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + lp, 'pop'); }

  // 4 unfinished song
  { const st = cut(3), uf = Wd('unfinished', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'half-filled song bar, replays',
      draw(lt) { fillAll(C.bg);
        const prog = (lt * 0.6) % 1; ctx.fillStyle = C.ink; ctx.fillRect(140, 760, 800, 70);
        ctx.fillStyle = C.yellow; ctx.fillRect(140, 760, 800 * Math.min(0.55, prog), 70);
        ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.strokeRect(140, 760, 800, 70);
        note(540, 560, 1.6, C.yellow, Math.sin(lt * 4) * 0.12);
        ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = C.red; ctx.lineCap = 'round'; ctx.beginPath();
        ctx.arc(540, 950, 90, Math.PI * 0.2, Math.PI * 1.6 + lt * 3); ctx.stroke(); ctx.restore();
        K.arrow(540, 1000, 60, -Math.PI / 2, 0.0);
        K.pill('UNFINISHED?', 540, 1110, 96, C.red, C.white, lt > uf ? eob(seg(lt, uf, uf + 0.3)) : 0);
        K.pill('ONE IDEA, NOT PROVEN', 540, 1200, 44, C.ink, C.white, eob(seg(lt, 1.6, 2.0))); } });
    cue(st, 'whoosh'); cue(st + uf, 'slam', { gain: 0.5 }); }

  // 5 catchy repeating
  { const st = cut(4), rp = Wd('repeating', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'chorus blocks repeating',
      draw(lt) { fillAll(C.bg);
        for (let i = 0; i < 4; i++) { const a = eob(seg(lt, 0.2 + i * 0.35, 0.55 + i * 0.35));
          ctx.save(); ctx.translate(540, 420 + i * 200); ctx.scale(a, a); ctx.fillStyle = i % 2 ? C.cyan : C.yellow; ctx.fillRect(-380, -80, 760, 160);
          ctx.restore(); if (a > 0.2) bigText('LA LA LA', 540, 420 + i * 200, 90, C.ink, 0, a); }
        K.pill('CATCHY + REPEATING', 540, 1180, 64, C.ink, C.white, lt > rp ? eob(seg(lt, rp, rp + 0.3)) : 0); } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + 0.35 + i * 0.35, 'pop', { gain: 0.45 }); }

  // 6 whole song not a fix
  { const st = cut(5), wn = Wd('not', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], note: 'play button with red X',
      draw(lt) { fillAll(C.bg); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(540, 780, 230, 0, 7); ctx.fill();
        ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(470, 670); ctx.lineTo(470, 890); ctx.lineTo(670, 780); ctx.fill();
        if (lt > wn) K.redX(540, 780, 1.3 * eob(seg(lt, wn, wn + 0.25)), 1);
        K.pill('PLAY IT AGAIN?', 540, 1180, 72, C.cyan, C.ink, eob(seg(lt, 0.1, 0.4))); } });
    cue(st, 'whoosh'); cue(st + wn, 'slam', { gain: 0.6 }); }

  // 7 chewing gum
  { const st = cut(6), gm = Wd('gum', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 820], note: 'hero chews gum, notes break and fall',
      draw(lt) { K.room(); K.man({ x: 540, y: 1180, s: 1.6, arm: K.ARM.down, mouth: 'chew', eyes: 'n', brow: 0.2, chew: lt });
        for (let i = 0; i < 4; i++) { const f = clamp((lt - 0.4 - i * 0.2) * 0.8); note(360 + i * 120, 380 + f * f * 520, 0.9, C.yellow, f * (i % 2 ? 1.4 : -1.4), 1 - f); }
        K.pill('CHEW GUM', 540, 190, 84, C.yellow, C.ink, lt > gm ? eob(seg(lt, gm, gm + 0.25)) : 0); } });
    cue(st, 'whoosh'); cue(st + gm, 'pop'); for (let i = 0; i < 4; i++) cue(st + 0.5 + i * 0.2, 'tock', { gain: 0.4 }); }

  // 8 puzzle
  { const st = cut(7), fd = Wd('fades', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], note: 'puzzle pieces, notes fade',
      draw(lt) { fillAll(C.bg);
        const cols = [C.cyan, C.yellow, C.red, '#6BCB77'];
        for (let i = 0; i < 4; i++) { const a = eob(seg(lt, 0.1 + i * 0.25, 0.45 + i * 0.25)); ctx.save(); ctx.translate(380 + (i % 2) * 320, 640 + Math.floor(i / 2) * 320); ctx.scale(a, a); ctx.fillStyle = cols[i]; ctx.fillRect(-140, -140, 280, 280); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.strokeRect(-140, -140, 280, 280); circle(140, 0, 40, cols[i]); ctx.restore(); }
        note(540, 300, 1.2, C.yellow, 0, lt > fd ? 1 - clamp((lt - fd) * 1.4) : 1);
        K.pill('PUZZLE TIME', 540, 1160, 80, C.ink, C.white, eob(seg(lt, 0.2, 0.55))); } });
    cue(st, 'whoosh'); cue(st + fd, 'sparkle', { dur: 1.0 }); }

  // 9 last line: hero points at head, notes orbit, loop
  { const st = cut(8), rep = Wd('repeat', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'hero smirks, notes orbit',
      draw(lt) { K.room(); const p = eio(seg(lt, 0, 0.5));
        K.man({ x: 540, y: 1290, s: 2.0, arm: K.armPose(K.ARM.down, K.ARM.point, p), finger: lt > 0.35 ? Math.sin(lt * 11) * 0.35 : 0, mouth: 'smirk', brow: 0.3, smirk: true });
        orbit(540, 330, 220, lt, 5, C.yellow, 0.9, 0.4); if (lt > rep) K.pill('ON REPEAT', 540, 140, 80, C.ink, C.yellow, eob(seg(lt, rep, rep + 0.25))); } });
    cue(st, 'whoosh'); cue(st + rep, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
