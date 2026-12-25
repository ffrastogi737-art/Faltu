// WHAT HAPPENS INSIDE YOUR BODY WHEN YOU HOLD YOUR BREATH (104): Deep Dive 3D, own shot list.
// A shot: { id, at, note, draw(lt, d, t, blit) } : render the 3D frame with E.render(...), call blit() to put it on the
// 2D canvas, then draw 2D overlays (labels, pills). The camera moves in EVERY shot. Times come from the voice:
// cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning, blackout } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, focus: 3.2 };

  // ── the world ──────────────────────────────────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat); const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  const VS = SETS.vessel(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');
  const chest = (h, k) => h.parts[0].scale.set(1 + 0.03 * k, 1 + 0.012 * k, 1 + 0.08 * k);          // inhale 0..1
  const lungs = (k) => I.lungs.forEach((l) => l.scale.set(1 + 0.12 * k, 1 + 0.1 * k, 1 + 0.12 * k));
  const reset = () => { hero.pose({}); chest(hero, 0); xh.pose({}); chest(xh, 0); lungs(0); I.heart.scale.setScalar(1); xmat.uniforms.uCol.value.copy(CYAN); };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);


  // 0 · hook: face close-up, big inhale then hold (camera pushes in)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'face close-up: inhale, hold, wide eyes', draw(lt, d, t, blit) {
      reset(); const k = eo(seg(lt, 0.1, 1.0));
      hero.pose({ head: [-8 * k + 6 * seg(lt, 1.0, 1.5), 4, 0], spine: [-3 * k, 0, 0], lid: lerp(0, -0.35, k), look: [0, -4 * k], shL: [5, 0, 6 + 4 * k], shR: [5, 0, 6 + 4 * k] }); chest(hero, k);
      cam.position.copy(lerpV(V3(0.42, 1.72, 0.45), V3(0.3, 1.7, 0.12), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE)); blit();
      pill('NOT OXYGEN', 540, 330, eob(seg(lt, 2.0, 2.3)), '#FF8A8A');
    } });
    cue(st + 0.12, 'inhale', { dur: 1.0 }); }

  // 1 · cells burn oxygen, dump CO2 into the blood (vessel macro, bubbles rise)
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'blood vessel: CO2 bubbles fill it, cells darken', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); VS.update(t, -lt * 1.3, 0.1 + 0.9 * k, 0.45 * k);
      cam.position.set(Math.sin(lt) * 0.1, 0, -lt * 1.3); cam.lookAt(0.1, -0.05, -lt * 1.3 - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('CO₂ ↑', 540, 330, eob(seg(lt, Wd('dump', 1) - st, Wd('dump', 1) - st + 0.3)) * (1 + 0.06 * Math.sin(lt * 8)), '#C9D6DD');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: cut(2) - st }); }

  // 2 · sensors in brain and arteries watch it (x-ray, head and neck, labels)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'x-ray head and chest, SENSORS labels', draw(lt, d, t, blit) {
      reset(); chest(xh, 1); lungs(1); xh.pose({ head: [2, -8, 0] }); const p = 0.5 + 0.5 * Math.sin(lt * 5); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.12 + 0.2 * p);
      cam.position.copy(lerpV(V3(0.7, 1.65, 1.5), V3(0.35, 1.6, 1.0), eio(lt / d))); cam.lookAt(0, 1.55, 0); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.55, 0)) }); blit();
      label('BRAINSTEM', 780, 500, ...screen(V3(0, 1.7, -0.02), cam), eob(seg(lt, 0.25, 0.5)));
      label('ARTERIES', 300, 900, ...screen(V3(-0.06, 1.55, 0.03), cam), eob(seg(lt, 0.6, 0.85)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.5 }); }

  // 3 · it climbs, the diaphragm spasms
  { const st = cut(3), P = 0.62, twitch = (lt) => { const c = (lt - 0.9) % P; return lt < 0.9 ? 0 : Math.exp(-c * 14) * (c >= 0 ? 1 : 0); };
    add({ id: 'S04', at: st, note: 'diaphragm spasms: red alarm, lungs jerk', draw(lt, d, t, blit) {
      reset(); const j = twitch(lt), p = 0.5 + 0.5 * Math.sin(lt * 7); chest(xh, 1 + j * 0.8); lungs(1 + j * 1.2); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, clamp(lt / 0.9) * (0.4 + 0.3 * p));
      xh.pose({ spine: [6 * j, 0, 0], head: [4 * j, -15, 0], lid: -0.3 });
      cam.position.copy(lerpV(V3(1.25, 1.35, 1.05), V3(0.95, 1.3, 0.8), eio(lt / d))); cam.lookAt(0, 1.25, 0); E.render(X.scene, cam, { ...XLOOK, bloom: 0.2, exposure: 0.7, focus: cam.position.distanceTo(V3(0, 1.25, 0)) }); blit();
      label('DIAPHRAGM', 330, 1150, ...screen(V3(0.02, 1.2, 0.08), cam), eob(seg(lt, 1.0, 1.25)));
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'alarm', { dur: 1.2 }); for (let k = 0; st + 0.9 + k * P < cut(4); k++) cue(st + 0.9 + k * P, 'thud', { gain: 0.45 }); }

  // 4 · heart slows, vessels tighten
  { const st = cut(4), end = cut(5), beats = []; let bt = 0.15, gap = 0.5; while (st + bt < end) { beats.push(bt); bt += gap; gap = Math.min(1.05, gap * 1.18); }
    const pulse = (lt) => beats.reduce((a, b) => Math.max(a, lt >= b ? Math.exp(-(lt - b) * 9) : 0), 0);
    add({ id: 'S05', at: st, note: 'heart close-up, beats slow down', draw(lt, d, t, blit) {
      reset(); chest(xh, 1); lungs(1); const p = pulse(lt); I.heart.scale.setScalar(1 + p * 0.16); I.heart.material.emissiveIntensity = 0.18 + p * 0.8;
      const H0 = V3(0.025, 1.41, 0.07); cam.position.copy(lerpV(V3(0.25, 1.48, 0.62), V3(0.12, 1.44, 0.42), eio(lt / d))); cam.lookAt(H0); E.render(X.scene, cam, { ...XLOOK, bloom: 0.15, exposure: 0.6, focus: cam.position.distanceTo(H0), aperture: 0.004 }); blit();
      pill('HEART RATE ↓', 540, 330, eob(seg(lt, 0.2, 0.45)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); beats.forEach((b) => cue(st + b, 'heartbeat')); }

  // 5 · breathe fast first: alarm goes quiet while oxygen falls (red fades to calm cyan, O2 pill sinks)
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'x-ray: alarm red fades to calm, OXYGEN falls', draw(lt, d, t, blit) {
      reset(); chest(xh, 1); lungs(1 + 0.05 * Math.sin(lt * 4)); const calm = eio(seg(lt, 0.6, d * 0.7)); xmat.uniforms.uCol.value.copy(RED).lerp(CYAN, calm);
      xh.pose({ head: [3, -6, 0], lid: -0.1 });
      cam.position.copy(lerpV(V3(-0.5, 1.55, 1.8), V3(-0.2, 1.5, 1.3), eio(lt / d))); cam.lookAt(0, 1.4, 0); E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.4, 0)) }); blit();
      pill('ALARM: QUIET', 540, 330, eob(seg(lt, 0.7, 1.0)), '#7CF29A');
      const o2 = Math.round(98 - 20 * eio(seg(lt, 1.2, d))); pill(`OXYGEN ${o2}%`, 540, 1180, eob(seg(lt, 1.2, 1.5)), '#FFD43B', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(st, 'whoosh'); cue(st + 0.7, 'pop', { gain: 0.5 }); cue(st + 1.3, 'slide', { dur: 1.5, gain: 0.45 }); }

  // 6 · swimmers black out (face, eyes close, black)
  { const st = cut(6), off = Wd('black', 6) - st;
    add({ id: 'S07', at: st, note: 'face: eyes close, head drops, blackout', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, off - 0.2, d)); chest(hero, 1 - k * 0.5);
      hero.pose({ head: [12 * k, -4, 6 * k], spine: [5 * k, 0, 2 * k], lid: lerp(-0.1, 1.05, k), look: [0, 6 * k] });
      cam.position.copy(lerpV(V3(-0.25, 1.7, 0.2), V3(-0.18, 1.62, 0.0), eio(lt / d))); cam.up.set(Math.sin(k * 0.12), 1, 0); cam.lookAt(V3(0.1, 1.64 - 0.05 * k, -0.6)); kitchenRender(0.75, { aperture: 0.004 }); cam.up.set(0, 1, 0); blit();
      blackout(seg(lt, off + 0.15, d - 0.05));
    } });
    cue(st + off, 'slide', { dur: 1.0, gain: 0.5 }); }

  // 7 · the final line: a CO2 alarm, not an oxygen one (back in the kitchen, warning)
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'hero looks at camera, CO2 ALARM pill', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-2, 0, 0], lid: 0.05, look: [0, 0] }); chest(hero, 0.3);
      cam.position.copy(lerpV(V3(0.0, 1.62, 0.9), V3(0.05, 1.64, 0.55), eio(lt / d))); cam.lookAt(0.1, 1.6, -0.6); kitchenRender(cam.position.distanceTo(FACE)); blit();
      pill('CO₂ ALARM, NOT O₂', 540, 1150, eob(seg(lt, 0.3, 0.6)), '#C9D6DD');
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
