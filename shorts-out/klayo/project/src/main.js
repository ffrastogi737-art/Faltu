// KLAYO promo: one pure function of film time, draw(t). window.OP is the API tools/capture.mjs drives.
import * as THREE from 'three';
import { makeEngine, lightRig, RES, AA } from './engine.js';
import { PAL, tex, buildStick, buildCarton, buildSkin, buildOldProps, spriteTex, buildWaveBg, STICK } from './world.js';

const W = 1080, H = 1920;
const cv = document.getElementById('cv'), GL = document.getElementById('gl'), ctx = cv.getContext('2d');
const OP = (window.OP = { ready: false });
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const eo = (t) => 1 - Math.pow(1 - t, 3);
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (a) => new THREE.Vector3(...a);
let TL, E, A, B, T, logoImg, HC, HJ;
const Q = new URLSearchParams(location.search), HOOK = Q.get('hook'), CARD = Q.get('card') || 'teaser';

// ---------------------------------------------------------------- camera keyframes
function kf(keys, t) {
  // keys: [t, pos[3], look[3], fov]
  if (t <= keys[0][0]) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t < b[0]) { const u = eio(seg(t, a[0], b[0])); return [t, a[1].map((v, j) => lerp(v, b[1][j], u)), a[2].map((v, j) => lerp(v, b[2][j], u)), lerp(a[3], b[3], u)]; }
  }
  return keys[keys.length - 1];
}
const camSet = (cam, k) => { cam.position.set(...k[1]); cam.lookAt(...k[2]); cam.fov = k[3]; cam.updateProjectionMatrix(); };

// ---------------------------------------------------------------- build worlds
function buildA() {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.45;
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#E9DFCD'); g.addColorStop(0.55, '#D9CCB6'); g.addColorStop(1, '#BFAE94'); x.fillStyle = g; x.fillRect(0, 0, 8, 256);
  const bt = new THREE.CanvasTexture(c); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  const rig = lightRig(scene, { key: '#FFE9CC', keyI: 2.6, keyPos: [-3, 6, 5], rimCol: '#FFFFFF', rimI: 0.8, sky: '#F3E7D2', ground: '#9A8668', hemiI: 0.8, shadowBox: 6, target: [0, 0.5, 0] });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#C4B197', roughness: 0.85 })); table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
  const props = buildOldProps(); scene.add(props.group);
  const sprite = spriteTex();
  const N = 140, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: sprite, color: '#CDAA7C', size: 0.42, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true })); pts.frustumCulled = false; scene.add(pts);
  const dust = new THREE.BufferGeometry(); dust.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3));
  const dpts = new THREE.Points(dust, new THREE.PointsMaterial({ map: sprite, color: '#FFF6E6', size: 0.07, transparent: true, opacity: 0.6, depthWrite: false })); dpts.frustumCulled = false; scene.add(dpts);
  const shards = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22 + rnd(i) * 0.36, 0.05 + rnd(i + 3) * 0.06, 0.2 + rnd(i + 9) * 0.3), new THREE.MeshStandardMaterial({ color: i % 3 ? '#CDBFA9' : '#F3EBDD', roughness: 0.5 })); m.castShadow = true; m.visible = false; scene.add(m); shards.push(m); }
  const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 100);
  return { scene, cam, props, pts, dpts, rig, shards };
}

function buildB() {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.85;
  const bg = buildWaveBg(); scene.background = bg.tex;
  const rig = lightRig(scene, { key: '#FFE8D2', keyI: 2.7, keyPos: [3.5, 7, 7], rimCol: '#FFE9D6', rimI: 4.2, sky: '#FFF3E4', ground: '#B79BE6', hemiI: 0.75, shadowBox: 7, target: [0, 2, 0] });
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fx = fc.getContext('2d'); const fg = fx.createRadialGradient(128, 128, 20, 128, 128, 128); fg.addColorStop(0, '#fff'); fg.addColorStop(0.72, '#fff'); fg.addColorStop(1, '#000'); fx.fillStyle = fg; fx.fillRect(0, 0, 256, 256);
  const fadeTex = new THREE.CanvasTexture(fc);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(11, 128), new THREE.MeshPhysicalMaterial({ color: '#CDB9F3', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.25, transparent: true, alphaMap: fadeTex, envMapIntensity: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const stick = buildStick(T); scene.add(stick.group);
  const carton = buildCarton(T); scene.add(carton);
  const ped = new THREE.Group();
  const pedBody = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.85, 0.7, 128), new THREE.MeshPhysicalMaterial({ color: '#C9B4F4', roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2 })); pedBody.position.y = 0.35; pedBody.castShadow = pedBody.receiveShadow = true; ped.add(pedBody);
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(3.72, 0.05, 12, 160), new THREE.MeshStandardMaterial({ color: '#FFF0D2', emissive: '#FFB36B', emissiveIntensity: 0.9, roughness: 0.4 })); pedRing.rotation.x = Math.PI / 2; pedRing.position.y = 0.7; ped.add(pedRing);
  scene.add(ped);
  const skin = buildSkin(); skin.mesh.position.set(40, 100, 0); scene.add(skin.mesh);
  const sprite = spriteTex(); const N = 110, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const spark = new THREE.Points(sg, new THREE.PointsMaterial({ map: sprite, color: '#FFF3DC', size: 0.2, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); spark.frustumCulled = false; scene.add(spark);
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
  return { scene, cam, bg, rig, stick, carton, ped, skin, spark, floor };
}

// ---------------------------------------------------------------- the demo choreography
const Qcap = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0.35, 0.0, 'YXZ'));
const Qsl = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.45, 0));
const Q0 = new THREE.Quaternion();
function capPose(t) {
  const [a, b] = TL.capOff; if (t < a) return null;
  const u = seg(t, a, b), rest = [-2.1, 1.012, 1.6], start = [0, STICK.bodyTop + STICK.capH / 2, 0];
  let p, q;
  if (u < 0.3) { const k = eio(u / 0.3); p = [0, lerp(start[1], 5.0, k), 0]; q = Q0.clone(); }
  else { const k = eio((u - 0.3) / 0.7); p = [lerp(0, rest[0], k), lerp(5.0, rest[1], k) + Math.sin(k * Math.PI) * 0.7, lerp(0, rest[2], k)]; q = Q0.clone().slerp(Qcap, eio(clamp(k * 1.15))); }
  if (u >= 1) { const s = t - b; p[1] = rest[1] + 0.22 * Math.exp(-5 * s) * Math.abs(Math.sin(s * 11)); }
  return { p, q };
}
function sealPose(t) {
  const [a, b] = TL.sealOff; if (t < a) return null;
  const u = seg(t, a, b), rest = [2.1, 0.02, 1.6], start = [0, STICK.neckTop - 0.06, 0];
  let p, q;
  if (u < 0.35) { const k = eio(u / 0.35); p = [0, lerp(start[1], 4.8, k), 0]; q = Q0.clone().slerp(Qsl, k * 0.3); }
  else { const k = eio((u - 0.35) / 0.65); p = [lerp(0, rest[0], k), lerp(4.8, rest[1], k) + Math.sin(k * Math.PI) * 0.6, lerp(0, rest[2], k)]; q = Q0.clone().slerp(Qsl, 0.3 + 0.7 * k); }
  if (u >= 1) { const s = t - b; p[1] = rest[1] + 0.12 * Math.exp(-6 * s) * Math.abs(Math.sin(s * 13)); }
  return { p, q };
}
function stickState(t) {
  const tw = seg(t, TL.twist[0], TL.twist[1]), du = seg(t, TL.domeUp[0], TL.domeUp[1]);
  return { capP: capPose(t), sealP: sealPose(t), twist: eio(tw) * Math.PI * 3.0, rise: eob(du) * 0.58 };
}

// swipe on the skin model
const SX = [-1.7, 0.0, 1.7], Y0 = -2.6, Y1 = 2.5, SD = 0.55, SG = 0.3;
const strokePts = (x) => Array.from({ length: 30 }, (_, i) => [x + Math.sin(i / 29 * 3.14) * 0.06, lerp(Y0, Y1, i / 29)]);
function swipeTip(t) {
  const t0 = TL.swipe[0] + 0.2; const pr = [0, 0, 0]; let x, y, lift;
  const start = (i) => t0 + i * (SD + SG);
  if (t < t0) { const k = eio(seg(t, t0 - 0.7, t0)); x = lerp(SX[0] - 2.5, SX[0], k); y = lerp(Y0 - 1.5, Y0, k); lift = lerp(3.0, 0, k); }
  else {
    let i = Math.min(2, Math.floor((t - t0) / (SD + SG))); const s0 = start(i), lt = t - s0;
    for (let j = 0; j < i; j++) pr[j] = 1;
    if (lt < SD) { const u = eio(lt / SD); x = SX[i] + Math.sin(u * 3.14) * 0.06; y = lerp(Y0, Y1, u); lift = 0; pr[i] = u; }
    else if (i < 2) { const u = eio((lt - SD) / SG); pr[i] = 1; x = lerp(SX[i], SX[i + 1], u); y = lerp(Y1, Y0, u); lift = Math.sin(u * 3.14) * 1.4 + 0.0; }
    else { pr[2] = 1; const u = eio(seg(lt, SD, SD + 0.5)); x = SX[2] + u * 1.0; y = Y1 + u * 1.5; lift = u * 3.5; }
  }
  return { x, y, lift, pr };
}

// ---------------------------------------------------------------- 2D overlay
const FONT = (w, s) => `${w} ${s}px Manrope, sans-serif`;
function maskText(text, cx, y, size, t, t0, { color = PAL.plum, maxW = 960, w = 800, ls = 2, dur = 0.55, shadow = 'rgba(59,31,110,0.18)', out = null, align = 'center' } = {}) {
  const p = seg(t, t0, t0 + dur); if (p <= 0) return; ctx.save(); ctx.font = FONT(w, size); ctx.letterSpacing = ls + 'px'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  let s = size; const mw = ctx.measureText(text).width; if (mw > maxW) { s = size * maxW / mw; ctx.font = FONT(w, s); }
  ctx.beginPath(); ctx.rect(cx - 600, y - s * 1.05, 1200, s * 1.4); ctx.clip();
  ctx.translate(0, (1 - eo(p)) * s * 1.1); ctx.globalAlpha = clamp(p * 2.2);
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(text, cx + 3, y + 5); }
  if (out) { ctx.lineWidth = s * 0.14; ctx.strokeStyle = out; ctx.lineJoin = 'round'; ctx.strokeText(text, cx, y); }
  ctx.fillStyle = color; ctx.fillText(text, cx, y); ctx.restore();
}
function pill(text, num, cx, cy, t, t0) {
  const p = seg(t, t0, t0 + 0.5); if (p <= 0) return; const sc = eob(p); ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p * 3);
  ctx.font = FONT(800, 56); ctx.letterSpacing = '3px'; const tw = ctx.measureText(text).width, w = tw + 150, h = 104;
  ctx.shadowColor = 'rgba(59,31,110,0.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.fillStyle = PAL.cream; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = PAL.orange; ctx.beginPath(); ctx.arc(-w / 2 + 56, 0, 36, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONT(800, 44); ctx.letterSpacing = '0px'; ctx.fillText(String(num), -w / 2 + 56, 3);
  ctx.fillStyle = PAL.plum; ctx.textAlign = 'left'; ctx.font = FONT(800, 56); ctx.letterSpacing = '3px'; ctx.fillText(text, -w / 2 + 112, 4); ctx.restore();
}
function swoosh(t, tc) {
  const dur = 0.9, p = (t - (tc - dur / 2)) / dur; if (p <= 0 || p >= 1) return;
  const cols = ['#B79BEA', '#FFF0D2', '#F26B1D'];
  cols.forEach((col, i) => {
    const pi = clamp((p - i * 0.1) / 0.8); const ym = lerp(H * 1.55, -H * 0.55, eio(pi)); const th = H * 0.95;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, ym - th / 2);
    for (let x = 0; x <= W; x += 30) ctx.lineTo(x, ym - th / 2 + Math.sin(x / W * 6.28 + p * 8 + i) * 50);
    for (let x = W; x >= 0; x -= 30) ctx.lineTo(x, ym + th / 2 + Math.sin(x / W * 6.28 + p * 8 + i + 1.5) * 50);
    ctx.closePath(); ctx.fill();
  });
}
const project = (cam, v) => { const q = v.clone().project(cam); return [(q.x * 0.5 + 0.5) * W, (-q.y * 0.5 + 0.5) * H]; };

// ---------------------------------------------------------------- per-frame
let shown = '';
function renderA(t) {
  const { scene, cam, props, pts, dpts, rig } = A;
  const sh = 0.16 * Math.exp(-2.2 * t); camSet(cam, kf([[0, [0.8, 5.2, 13.2], [-0.5, 1.7, 0], 32], [1.9, [0.3, 4.6, 11.2], [-0.5, 1.6, 0], 32]], t)); cam.position.x += sh * Math.sin(t * 47); cam.position.y += sh * Math.cos(t * 39);
  // spoon stirring: tip circles above the powder
  const a = t * (t < 1.4 ? 5.5 : 8.5), sp = props.spoon, r = 0.38, hx = props.bowlC.x + Math.cos(a) * r, hz = Math.sin(a) * r;
  sp.position.set(hx, 0.78 + 0.05 * Math.sin(a * 2), hz); sp.rotation.set(0.0, 0, 0); sp.rotation.z = -0.55 + 0.1 * Math.sin(a); sp.rotation.x = 0.12 * Math.cos(a); sp.rotation.y = -a * 0.2;
  // powder cloud: puffs rise from the bowl in cycles
  const pa = pts.geometry.attributes.position; const N = pa.count; const tb = Math.max(0, t - 0.12);
  for (let i = 0; i < N; i++) { const ang = rnd(i + 11) * 6.28, sp2 = 1.2 + rnd(i + 5) * 3.8, up = 2.0 + rnd(i + 3) * 3.2; pa.setXYZ(i, props.bowlC.x + Math.cos(ang) * sp2 * tb * 0.9, 0.85 + up * tb - 3.2 * tb * tb + (t < 0.12 ? -10 : 0), Math.sin(ang) * sp2 * tb * 0.9 + tb * 0.6); }
  pa.needsUpdate = true; pts.material.opacity = 0.75 * (1 - seg(t, 0.9, 1.9)) * (t > 0.1 ? 1 : 0); pts.material.size = 0.5 + tb * 0.6;
  dpts.visible = false;
  props.splats.forEach((m) => { m.material.opacity = m.userData.o * seg(t, 0.2 + m.userData.i * 0.08, 0.5 + m.userData.i * 0.08); });
  E.render(scene, cam, { bloom: 0.1, bloomThreshold: 1.0, focus: 6.2, aperture: 0.0012, maxblur: 0.006, exposure: 1.0, vignette: 0.3, grain: 0.012, sat: 0.72, warm: 0.04, t });
}

let lastWave = -1;
function hookKeys() {
  if (HOOK === '4') return [[1.8, [2.5, 4.5, 29], [0, 4.2, 0], 30], [5.9, [0.6, 4.6, 27.5], [0, 4.3, 0], 30]];
  return [[1.8, [3.0, 3.6, 18.6], [0, 2.8, 0], 30], [2.7, [1.8, 3.4, 17.0], [0, 2.8, 0], 30], [3.0, [0.8, 3.3, 16.0], [0, 2.8, 0], 30], [3.7, [0.2, 3.6, 14.4], [-0.2, 2.6, 0.4], 30], [3.85, [-0.3, 4.4, 11.6], [0, 3.6, 0], 30], [4.4, [-0.3, 4.5, 11.0], [0, 3.6, 0], 30],
    [4.7, [3.6, 3.4, 11.6], [0, 2.5, 0], 30], [5.9, [3.0, 3.6, 11.0], [0, 2.5, 0], 30]];
}
function renderB(t) {
  const { scene, cam, bg, rig, stick, carton, ped, skin, spark, floor } = B;
  const mode = t < TL.swoosh[1] ? 'demo' : t < TL.swoosh[2] ? 'skin' : t < TL.swoosh[3] ? 'ben' : 'hero';
  bg.draw(t, mode === 'hero' ? 0.0 : 0.0);
  const SKC = new THREE.Vector3(40, 100, 0);
  let look = { bloom: 0.16, bloomThreshold: 1.0, focus: 12, aperture: 0.0009, maxblur: 0.005, exposure: 1.25, vignette: 0.12, grain: 0.01, sat: 1.15, warm: 0.02, t };
  carton.visible = mode === 'hero'; ped.visible = mode === 'hero'; skin.mesh.visible = mode === 'skin'; floor.visible = mode !== 'skin';
  const g = stick.group; g.visible = true; g.rotation.set(0, 0, 0); g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.setScalar(1);
  let keyCenter = [0, 2, 0], k;
  if (mode === 'demo') {
    const st = stickState(t); stick.set(st);
    // S2 reveal: drop in with a spin, bounce, then hold
    const r0 = TL.reveal;
    if (t < TL.s3[0]) {
      const u = seg(t, r0, r0 + TL.drop), fall = eo(u), bounce = u >= 1 ? 0.35 * Math.exp(-6 * (t - r0 - TL.drop)) * Math.abs(Math.sin((t - r0 - TL.drop) * 9)) : 0;
      g.position.y = t < r0 ? 6 : lerp(6.0, 0, Math.pow(fall, 2.2)) + bounce; g.rotation.y = lerp(Math.PI * 1.4, 0, eo(clamp(u * 1.05))); g.visible = t >= r0 - 0.05;
    }
    k = kf(HOOK ? hookKeys() : [[1.9, [3.0, 3.6, 18.6], [0, 2.8, 0], 30], [3.4, [1.4, 3.4, 17.2], [0, 2.8, 0], 30], [5.0, [0.6, 3.3, 16.2], [0, 2.8, 0], 30], [6.0, [0.2, 3.6, 14.8], [-0.2, 2.6, 0.4], 30], [7.0, [-0.3, 4.6, 11.2], [0, 3.7, 0], 30], [8.1, [-0.4, 4.7, 10.6], [0, 3.7, 0], 30],
      [8.8, [3.6, 3.4, 11.6], [0, 2.5, 0], 30], [10.2, [3.1, 3.6, 11.2], [0, 2.5, 0], 30], [10.6, [3.0, 3.6, 11.0], [0, 2.5, 0], 30]], t);
    if (t >= (HOOK ? TL.reveal + TL.drop : TL.s3[0])) { g.rotation.y += 0.07 * Math.sin((t - TL.s3[0]) * 1.5); g.position.y += 0.06 * Math.sin((t - TL.s3[0]) * 2.1); }
  } else if (mode === 'skin') {
    stick.set({ capP: capPose(1e9), sealP: sealPose(1e9), twist: 0, rise: 0.58 });
    const sk = swipeTip(t), x = sk.x, y = sk.y; const z = skin.zf(x, y);
    skin.paint(SX.map((sx, i) => ({ pts: strokePts(sx), upTo: sk.pr[i] })), 1.75, { x: sk.x, y: sk.y - 0.15, a: clamp(1 - sk.lift / 1.4) });
    const al = 1.05; const u = new THREE.Vector3(Math.sin(al) * 0.45, Math.sin(al) * 0.89, -Math.cos(al)).normalize();
    const lz = new THREE.Vector3(0, 0, 1).sub(u.clone().multiplyScalar(u.z)).normalize(); const lx = new THREE.Vector3().crossVectors(u, lz).normalize();
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lx, u, lz));
    const tip = new THREE.Vector3(SKC.x + x, SKC.y + y, SKC.z + z + 0.05 + sk.lift); const off = new THREE.Vector3(0, stick.apexY(0.58), 0).applyQuaternion(g.quaternion);
    g.position.copy(tip).sub(off); stick.cap.visible = false; stick.seal.visible = false;
    const tt = seg(t, TL.swoosh[1], TL.swoosh[2]);
    k = kf([[TL.swoosh[1], [41.6, 100.9, 22.5], [40.1, 100.0, 0], 30], [TL.swoosh[2], [40.9, 100.5, 21.0], [40.0, 100.0, 0], 30]], t); keyCenter = [40, 100, 0];
  } else if (mode === 'ben') {
    stick.set({ capP: capPose(1e9), sealP: sealPose(1e9), twist: eio(seg(t, TL.ben3, TL.ben3 + 1.4)) * Math.PI * 2, rise: 0.58 }); stick.cap.visible = false; stick.seal.visible = false;
    const s = t - TL.s4[0]; g.rotation.y = Math.sin(s * 0.9) * 0.55 - 0.1; g.position.y = 0.12 * Math.sin(s * 1.4) + 0.0; g.position.x = 0;
    k = kf([[TL.s4[0], [0.8, 3.9, 17.6], [0, 3.5, 0], 30], [TL.s4[1], [-0.5, 3.7, 16.2], [0, 3.45, 0], 30]], t);
    look.focus = 12.5;
  } else {
    stick.set({}); stick.cap.visible = true; stick.seal.visible = true;
    const s = t - TL.s5[0]; g.position.set(-1.55, 0.7, 0.2); g.rotation.y = 0.28 + 0.09 * Math.sin(s * 1.3); g.position.y += 0.05 * Math.sin(s * 2.0); carton.position.set(1.45, 0.7, -0.1); carton.rotation.y = -0.36 + 0.08 * Math.sin(s * 1.1 + 1);
    const orb = Math.sin(s * 0.5) * 0.12;
    k = kf([[TL.s5[0], [3.2, 5.6, 32.0], [0, 3.7, 0], 30], [TL.s5[1], [-1.8, 5.2, 30.0], [0, 3.7, 0], 30]], t); k[1][0] += orb * 3;
    keyCenter = [0, 3, 0];
  }
  if (mode !== 'skin') { stick.cap.visible = true; stick.seal.visible = true; }
  if (mode === 'ben') { stick.cap.visible = false; stick.seal.visible = false; }
  camSet(cam, k);
  const kr = rig.key; const off = [3.5, 7, 7]; kr.target.position.set(...keyCenter); kr.position.set(keyCenter[0] + off[0], keyCenter[1] + off[1], keyCenter[2] + off[2]); rig.rim.position.set(keyCenter[0] - 3, keyCenter[1] + 3, keyCenter[2] - 5);
  kr.shadow.camera.updateProjectionMatrix();
  // sparkles
  const sa = spark.geometry.attributes.position; const sparkOn = mode === 'hero' || (t > TL.reveal && t < TL.reveal + 2.6);
  for (let i = 0; i < sa.count; i++) { const cx = mode === 'skin' ? 40 : 0, cy = mode === 'skin' ? 100 : 0; const ph = (t * 0.12 + rnd(i) * 6) % 1; const burst = mode === 'demo' ? seg(t, TL.reveal + TL.drop - 0.2, TL.reveal + TL.drop + 0.4) : 1; sa.setXYZ(i, cx + (rnd(i + 3) - 0.5) * (mode === 'demo' ? 5 + 7 * burst : 11), cy + 0.5 + ph * 8 * (mode === 'demo' ? 0.45 : 1), (rnd(i + 7) - 0.5) * 5 + 0.5); }
  sa.needsUpdate = true; spark.visible = sparkOn; spark.material.opacity = mode === 'hero' ? 0.75 : 0.85 * (1 - seg(t, TL.reveal + 1.8, TL.reveal + 2.6));
  if (mode === 'demo' && t < TL.s3[0]) { const fl = Math.exp(-5 * Math.max(0, t - (TL.reveal + TL.drop))) * (t > TL.reveal + TL.drop - 0.05 ? 1 : 0); look.bloom += fl * 0.22; }
  look.focus = mode === 'skin' ? cam.position.distanceTo(new THREE.Vector3(40, 100, 0)) : mode === 'hero' ? cam.position.length() * 0.97 : cam.position.distanceTo(new THREE.Vector3(...k[2]));
  look.aperture = mode === 'skin' ? 0.0007 : 0.0009;
  E.render(scene, cam, look);
}

// ================================================================ hook videos (v3): block A hook / block B demo / block C end-card
const RED = '#E5382A', INK = '#3A2A20';
function slam(text, cx, y, size, t, t0, { color = PAL.plum, maxW = 960, rot = 0, w = 800, ls = 2 } = {}) {
  const p = seg(t, t0, t0 + 0.38); if (p <= 0) return; ctx.save(); ctx.font = FONT(w, size); ctx.letterSpacing = ls + 'px'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  let s = size; const mw = ctx.measureText(text).width; if (mw > maxW) s = size * maxW / mw; ctx.font = FONT(w, s);
  const sc = lerp(1.7, 1, eob(p)); ctx.translate(cx, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p * 4);
  ctx.fillStyle = 'rgba(59,31,110,0.18)'; ctx.fillText(text, 3, 6); ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
function chip(text, cx, cy, bg, fg, size = 46, t = 9, t0 = 0) {
  const p = seg(t, t0, t0 + 0.35); if (p <= 0) return; ctx.save(); ctx.translate(cx, cy); const sc = eob(p); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p * 3);
  ctx.font = FONT(800, size); ctx.letterSpacing = '3px'; const tw = ctx.measureText(text).width, w = tw + 70, h = size * 1.6; ctx.fillStyle = bg; ctx.shadowColor = 'rgba(59,31,110,0.22)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 2, 3); ctx.restore();
}
const mmss = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function waveBackdrop(t) { B.bg.draw(t, 0); ctx.drawImage(B.bg.tex.image, 0, 0, W, H); }

function hook1(t) {
  const { scene, cam, props, pts, shards, rig } = A; const IMP = 0.62;
  camSet(cam, kf([[0, [0.8, 5.2, 13.2], [-0.5, 1.7, 0], 32], [1.8, [0.4, 4.9, 12.2], [-0.5, 1.6, 0], 32]], t));
  const sh = t > IMP ? 0.35 * Math.exp(-7 * (t - IMP)) : 0; cam.position.x += sh * Math.sin(t * 61); cam.position.y += sh * Math.cos(t * 53);
  const fall = (t0, t1, y0) => { const u = seg(t, t0, t1); return y0 * (1 - u * u); };
  const bowl = props.bowl, pw = props.powder, sp = props.spoon, hitB = t >= IMP;
  bowl.visible = pw.visible = !hitB; bowl.position.set(0.3, fall(0, IMP, 9), 0); pw.position.set(0.3, 0.58 + fall(0, IMP, 9), 0); bowl.rotation.set(0.3 * (1 - seg(t, 0, IMP)), t * 6, 0.35 * (1 - seg(t, 0, IMP))); pw.rotation.copy(bowl.rotation);
  // brush falls beside the bowl and lands lying down
  const u2 = seg(t, 0.05, 0.72); sp.position.set(1.7, 0.25 + 9 * (1 - u2 * u2) * 1.1, 0.9); sp.rotation.set(0, 0.3, lerp(0.4, Math.PI / 2 + 0.15, eo(u2)) + (1 - u2) * 3);
  props.jar.visible = true;
  const tb = Math.max(0, t - IMP); const pa = pts.geometry.attributes.position, N = pa.count;
  for (let i = 0; i < N; i++) { const ang = rnd(i + 11) * 6.28, sp2 = 1.4 + rnd(i + 5) * 4.2, up = 2.2 + rnd(i + 3) * 3.4; pa.setXYZ(i, 0.3 + Math.cos(ang) * sp2 * tb * 0.9, 0.5 + up * tb - 3.6 * tb * tb + (t < IMP ? -10 : 0), Math.sin(ang) * sp2 * tb * 0.9 + tb * 0.5); }
  pa.needsUpdate = true; pts.material.opacity = 0.8 * (1 - seg(t, 1.2, 1.8)) * (hitB ? 1 : 0); pts.material.size = 0.55 + tb * 0.7; A.dpts.visible = false;
  shards.forEach((m, i) => { m.visible = hitB; const ang = rnd(i) * 6.28, spd = 1.6 + rnd(i + 1) * 5, up = 3 + rnd(i + 2) * 4.5; m.position.set(0.3 + Math.cos(ang) * spd * tb, Math.max(0.06, 0.5 + up * tb - 9 * tb * tb), Math.sin(ang) * spd * tb * 0.7); m.rotation.set(tb * (3 + rnd(i + 4) * 6), tb * (2 + rnd(i + 5) * 5), tb * 4); });
  props.splats.forEach((m) => { m.material.opacity = m.userData.o * seg(t, IMP + 0.1, IMP + 0.5); });
  E.render(scene, cam, { bloom: 0.1, bloomThreshold: 1.0, focus: 12, aperture: 0.0009, maxblur: 0.005, exposure: 1.0, vignette: 0.3, grain: 0.012, sat: 0.8, warm: 0.04, t });
  ctx.drawImage(GL, 0, 0, W, H);
  // red X marks pop where the bowl broke
  [[0.3, 0.6, 0.2], [-0.9, 0.5, 0.4], [1.5, 0.5, 0.5], [0.2, 1.4, 0.0], [0.9, 0.2, 0.9]].forEach(([x, y, z], i) => { const p = seg(t, IMP + 0.08 + i * 0.05, IMP + 0.3 + i * 0.05); if (p <= 0) return; const [px, py] = project(cam, V([x, y, z])); ctx.save(); ctx.translate(px, py); ctx.scale(eob(p) * 1.2, eob(p) * 1.2); ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-34, -34); ctx.lineTo(34, 34); ctx.moveTo(34, -34); ctx.lineTo(-34, 34); ctx.stroke(); ctx.restore(); });
  slam('STILL MIXING', W / 2, 400, 112, t, 0.1, { color: INK }); slam('MULTANI MITTI IN 2026?', W / 2, 520, 92, t, 0.3, { color: INK, maxW: 980 }); slam('STOP.', W / 2, 700, 190, t, IMP + 0.1, { color: RED });
}
function hook2(t) {
  waveBackdrop(t); const rem = 300 * (1 - eio(seg(t, 0.1, 1.55)));
  ctx.save(); ctx.translate(W / 2, 1010); const pop = eob(seg(t, 0, 0.3)); ctx.scale(pop, pop);
  ctx.fillStyle = '#FFF0D2'; ctx.shadowColor = 'rgba(59,31,110,0.3)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.beginPath(); ctx.roundRect(-440, -230, 880, 460, 70); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = PAL.orange; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 200, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (rem / 300)); ctx.stroke();
  ctx.fillStyle = PAL.plum; ctx.font = FONT(800, 170); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '4px'; ctx.fillText(mmss(rem), 0, 8); ctx.restore();
  slam('GOT 5 MINS', W / 2, 420, 120, t, 0.05); slam('BEFORE GOING OUT?', W / 2, 560, 92, t, 0.3, { color: '#E2560B', maxW: 980 });
}
function hook4(t) {
  waveBackdrop(t); ctx.fillStyle = '#E9DCC7'; ctx.fillRect(0, 0, W, 930); ctx.fillStyle = 'rgba(59,31,110,0.9)'; ctx.fillRect(0, 927, W, 6);
  chip('NORMAL FACE PACK', W / 2, 345, '#F5ECDC', INK, 46, t, 0.0); chip('KLAYO STICK', W / 2, 1010, PAL.orange, '#FFF', 46, t, 0.05);
  const n = t < 0.45 ? '3' : t < 0.9 ? '2' : t < 1.3 ? '1' : 'GO!'; const t0 = t < 0.45 ? 0 : t < 0.9 ? 0.45 : t < 1.3 ? 0.9 : 1.3; const p = seg(t, t0, t0 + 0.3);
  ctx.save(); ctx.translate(W / 2, 700); const sc = lerp(1.8, 1, eob(p)); ctx.scale(sc, sc); ctx.globalAlpha = n === 'GO!' ? 1 : clamp(p * 4); ctx.font = FONT(800, n === 'GO!' ? 300 : 380); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 26; ctx.strokeStyle = '#FFF0D2'; ctx.lineJoin = 'round'; ctx.strokeText(n, 0, 0); ctx.fillStyle = n === 'GO!' ? '#E2560B' : PAL.plum; ctx.fillText(n, 0, 0); ctx.restore();
}
function hook9(t) {
  waveBackdrop(t); const IN = eo(seg(t, 0, 0.3)), OUT = eio(seg(t, 1.05, 1.5));
  ctx.save(); ctx.translate(W / 2, 960 + lerp(500, 0, IN) - OUT * 900); ctx.rotate(-0.04 + OUT * 0.2); ctx.fillStyle = '#FFFDF8'; ctx.shadowColor = 'rgba(59,31,110,0.3)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
  ctx.beginPath(); ctx.moveTo(-300, -420); ctx.lineTo(300, -420); ctx.lineTo(300, 400); for (let i = 0; i < 12; i++) ctx.lineTo(300 - (i + 0.5) * 50, 400 + (i % 2 ? 0 : 26)); ctx.lineTo(-300, 400); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = INK; ctx.font = FONT(800, 58); ctx.textAlign = 'center'; ctx.letterSpacing = '4px'; ctx.fillText('SALON FACIAL', 0, -320); ctx.font = FONT(700, 34); ctx.fillText('BILL', 0, -270);
  ctx.fillStyle = '#E4DACB'; for (let i = 0; i < 7; i++) { ctx.fillRect(-230, -190 + i * 62, 300 + (i % 3) * 40, 22); ctx.fillRect(150, -190 + i * 62, 80, 22); }
  const sp = seg(t, 0.62, 0.8); if (sp > 0) { ctx.save(); ctx.translate(20, 90); ctx.rotate(-0.22); const s2 = lerp(2.2, 1, eob(sp)); ctx.scale(s2, s2); ctx.globalAlpha = clamp(sp * 4); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.strokeRect(-250, -70, 500, 140); ctx.fillStyle = RED; ctx.font = FONT(800, 84); ctx.textBaseline = 'middle'; ctx.letterSpacing = '4px'; ctx.fillText('CANCELLED', 0, 4); ctx.restore(); }
  ctx.restore();
  slam('SALON-STYLE', W / 2, 520, 130, t, 1.15); slam('5-MIN GLOW.', W / 2, 670, 150, t, 1.3, { color: '#E2560B' }); slam('AT HOME.', W / 2, 810, 110, t, 1.45);
}
function racePanel(t) {
  if (t >= TL.swoosh[1] - 0.2) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 930); ctx.clip();
  let g = ctx.createLinearGradient(0, 0, 0, 930); g.addColorStop(0, '#D4C8B4'); g.addColorStop(1, '#EADFCB'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 930);
  chip('NORMAL FACE PACK', W / 2, 345, '#F5ECDC', INK, 46, 9, 0);
  const st = ['FINDING THE BOWL…', 'MIXING WITH ROSEWATER…', 'MESSY HANDS…', 'STILL MIXING…'], i = Math.min(3, Math.floor((t - 1.8) / 1.05)); ctx.fillStyle = INK; ctx.font = FONT(800, 54); ctx.textAlign = 'center'; ctx.letterSpacing = '2px'; ctx.fillText(st[Math.max(0, i)], W / 2, 560);
  // bowl + slowly stirring spoon (slow motion)
  ctx.fillStyle = '#CDBFA9'; ctx.beginPath(); ctx.ellipse(W / 2, 720, 190, 60, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#C9A67A'; ctx.beginPath(); ctx.ellipse(W / 2, 720, 190, 36, 0, 0, Math.PI * 2); ctx.fill();
  const a = (t - 1.8) * 1.1; ctx.strokeStyle = '#8B6B4B'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 60 + 150, 560 + 60); ctx.lineTo(W / 2 + Math.cos(a) * 60, 722 + Math.sin(a) * 10); ctx.stroke();
  if (t > 3.3) { ctx.fillStyle = 'rgba(201,166,122,0.6)'; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.arc(W / 2 + (rnd(k) - 0.5) * 520, 790 + rnd(k + 9) * 50, 8 + rnd(k + 3) * 16, 0, 7); ctx.fill(); } }
  ctx.fillStyle = 'rgba(58,42,32,0.25)'; ctx.beginPath(); ctx.roundRect(160, 862, 760, 24, 12); ctx.fill(); ctx.fillStyle = '#8B6B4B'; ctx.beginPath(); ctx.roundRect(160, 862, 760 * (0.05 + 0.3 * seg(t, 1.8, 5.9)), 24, 12); ctx.fill(); ctx.restore();
  ctx.fillStyle = 'rgba(59,31,110,0.9)'; ctx.fillRect(0, 927, W, 6);
  chip(t > 5.35 ? 'DONE!' : 'KLAYO STICK', W / 2, 985, PAL.orange, '#FFF', 46, 9, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.roundRect(160, 1032, 760, 24, 12); ctx.fill(); ctx.fillStyle = PAL.orange; ctx.beginPath(); ctx.roundRect(160, 1032, 760 * eio(seg(t, 1.9, 5.4)), 24, 12); ctx.fill();
  for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#fff' : PAL.plum; ctx.fillRect(900, 1028 + k * 6, 10, 6); ctx.fillStyle = k % 2 ? PAL.plum : '#fff'; ctx.fillRect(910, 1028 + k * 6, 10, 6); }
}
function endCard(t) {
  const EC = HC.end[CARD]; const t0 = TL.hero; const p = seg(t, t0 + 0.2, t0 + 0.9); if (t < t0 + 0.2) return;
  ctx.save(); ctx.globalAlpha = clamp(p * 2); const sc = lerp(0.9, 1, eo(p)); ctx.translate(W / 2, 395); ctx.scale(sc, sc); ctx.fillStyle = PAL.orange; ctx.shadowColor = 'rgba(59,31,110,0.28)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.beginPath(); ctx.roundRect(-260, -100, 520, 200, 100); ctx.fill(); ctx.shadowColor = 'transparent';
  const lw = 380, lh = lw * logoImg.height / logoImg.width; ctx.drawImage(logoImg, -lw / 2, -lh / 2 + 6, lw, lh); ctx.restore();
  maskText(EC.l1, W / 2, EC.l2 ? 590 : 600, 62, t, t0 + 0.4, { color: PAL.plum, ls: 1, maxW: 940 }); if (EC.l2) maskText(EC.l2, W / 2, 660, 54, t, t0 + 1.0, { color: '#5A3A9A', ls: 1, maxW: 940, w: 700 });
  const sp = seg(t, t0 + 1.6, t0 + 2.2); if (sp > 0) { ctx.save(); ctx.translate(W / 2, 1395); const s2 = eob(sp); ctx.scale(s2, s2); ctx.globalAlpha = clamp(sp * 3); let fs = 62; ctx.font = `800 ${fs}px Manrope, "Noto Sans", "DejaVu Sans", sans-serif`; ctx.letterSpacing = '4px'; let tw = ctx.measureText(EC.cta).width; if (tw > 780) { fs = fs * 780 / tw; ctx.font = `800 ${fs}px Manrope, "Noto Sans", "DejaVu Sans", sans-serif`; tw = 780; }
    const w = tw + 100, h = 124; ctx.shadowColor = 'rgba(59,31,110,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = PAL.plum; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = PAL.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(EC.cta, 3, 4); ctx.restore();
    const fp = seg(t, t0 + 2.0, t0 + 2.5); if (fp > 0) { ctx.save(); ctx.globalAlpha = fp; ctx.font = FONT(800, 54); ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.fillStyle = PAL.plum; ctx.fillText(EC.sub, W / 2, 1528 + (1 - eo(fp)) * 20); ctx.restore(); } }
}
function pillAt(t, label, n, a, b) { if (t < a || t >= b) return; const fo = 1 - seg(t, b - 0.2, b); ctx.globalAlpha = fo; pill(label, n, W / 2, 350, t, a); ctx.globalAlpha = 1; }
function hookOverlays(t) {
  const h = HOOK, T0 = TL;
  if (t >= TL.hero) { endCard(t); return; }
  if (h === '4') { racePanel(t); if (t >= TL.swoosh[1]) pillAt(t, 'SWIPE', 3, TL.swoosh[1] + 0.2, TL.hero - 0.1); return; }
  if (h === '2') {
    const clock = 300 * eio(seg(t, 1.9, 8.9)); chip(mmss(clock), W / 2, 350, PAL.cream, PAL.plum, 54, t, 1.9);
    const lab = clock >= 299 ? 'WASH OFF. 5-MIN GLOW.' : clock >= 180 ? 'ALOE + GLYCERIN + KAOLIN' : clock >= 30 ? 'TWIST & SWIPE' : ''; if (lab) maskText(lab, W / 2, 478, 70, t, 0, { color: PAL.plum, maxW: 960, dur: 0.01 });
    const bx = 120, bw = 840; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.roundRect(bx, 1470, bw, 22, 11); ctx.fill(); ctx.fillStyle = PAL.orange; ctx.beginPath(); ctx.roundRect(bx, 1470, Math.max(22, bw * clock / 300), 22, 11); ctx.fill();
    [30, 180, 300].forEach((m) => { ctx.fillStyle = clock >= m - 1 ? PAL.plum : 'rgba(59,31,110,0.35)'; ctx.beginPath(); ctx.arc(bx + bw * m / 300, 1481, 14, 0, 7); ctx.fill(); });
    return;
  }
  const lab = t < TL.pill2 ? 'CAP POP' : t < TL.pill3 ? 'SEAL OFF' : t < TL.pill4 ? 'TWIST UP' : 'SWIPE', num = t < TL.pill2 ? 1 : t < TL.pill3 ? 2 : t < TL.pill4 ? 3 : 4, st = t < TL.pill2 ? TL.pill1 : t < TL.pill3 ? TL.pill2 : t < TL.pill4 ? TL.pill3 : TL.pill4;
  if (t >= TL.pill1) pillAt(t, lab, num, st, t < TL.pill4 ? (num === 1 ? TL.pill2 : num === 2 ? TL.pill3 : TL.pill4) : TL.hero - 0.15);
  if (h === '1') { [['NO BOWL.', 6.4, 7.2], ['NO BRUSH.', 7.25, 8.05], ['ZERO MESS.', 8.1, 9.5]].forEach(([tx, a, b]) => { if (t >= a && t < b) { ctx.globalAlpha = 1 - seg(t, b - 0.15, b); slam(tx, W / 2, 600, 140, t, a); ctx.globalAlpha = 1; } }); }
  if (h === '9') {
    const n = Math.round(lerp(1, 25, eio(seg(t, 2.9, 7.4)))); if (t > 2.9 && t < TL.hero - 0.1) { ctx.globalAlpha = 1 - seg(t, TL.hero - 0.35, TL.hero - 0.1); chip((n >= 25 ? '25+' : String(n)) + ' GLOW SESSIONS IN ONE STICK', W / 2, 470, PAL.plum, PAL.cream, 36, t, 2.9); ctx.globalAlpha = 1; }
    if (t >= TL.swoosh[1] + 0.3 && t < TL.hero - 0.1) { chip('MADE IN INDIA', W / 2 - 250, 1330, PAL.cream, PAL.plum, 38, t, TL.swoosh[1] + 0.3); chip('PARABEN-FREE', W / 2 + 270, 1330, PAL.cream, PAL.plum, 38, t, TL.swoosh[1] + 0.5); }
  }
}
function drawHookFrame(t) {
  t = clamp(t, 0, TL.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  if (t < TL.s1[1]) { ({ 1: hook1, 2: hook2, 4: hook4, 9: hook9 })[HOOK](t); }
  else { renderB(t); ctx.drawImage(GL, 0, 0, W, H); hookOverlays(t); }
  [TL.swoosh[0], TL.swoosh[1], TL.swoosh[2]].forEach((tc) => swoosh(t, tc));
}

function draw(t) {
  t = clamp(t, 0, TL.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const inA = t < TL.s2[0]; if (inA) renderA(t); else renderB(t);
  ctx.drawImage(GL, 0, 0, W, H);
  // ---- S1 text
  if (inA) {
    maskText('STILL MIXING', W / 2, 400, 116, t, 0.05, { dur: 0.3, color: '#3A2A20', shadow: 'rgba(58,42,32,0.12)' });
    maskText('YOUR FACE MASK?', W / 2, 532, 116, t, 0.3, { dur: 0.3, color: '#3A2A20', shadow: 'rgba(58,42,32,0.12)' });
  }
  // ---- S2 text
  if (t >= TL.s2[0] + 0.3 && t < TL.s3[0] + 0.2) {
    const fo = 1 - seg(t, TL.s3[0] - 0.2, TL.s3[0] + 0.2); ctx.globalAlpha = fo;
    maskText('MEET THE', W / 2, 372, 72, t, TL.s2[0] + 0.9, { ls: 8 });
    maskText('NEW-GEN', W / 2, 505, 150, t, TL.s2[0] + 1.15, { color: PAL.plum });
    maskText('MULTANI MITTI.', W / 2, 625, 112, t, TL.s2[0] + 1.5, { color: '#E2560B', shadow: 'rgba(59,31,110,0.14)' }); ctx.globalAlpha = 1;
  }
  // ---- S3 pills
  const demoT = t >= TL.s3[0] && t < TL.s4[0] - 0.4;
  if (demoT) {
    const fo = 1 - seg(t, TL.swoosh[1] - 0.45, TL.swoosh[1] - 0.2), fi = seg(t, TL.swoosh[1] + 0.2, TL.swoosh[1] + 0.3);
    let txt = null, n = 0, t0 = 0;
    if (t < TL.pill2) { txt = 'CAP OFF'; n = 1; t0 = TL.pill1; } else if (t < TL.pill3) { txt = 'SEAL OFF'; n = 2; t0 = TL.pill2; } else if (t < TL.pill4) { txt = 'TWIST'; n = 3; t0 = TL.pill3; } else { txt = 'SWIPE'; n = 4; t0 = TL.pill4; }
    if (t >= TL.pill1) { ctx.globalAlpha = (t < TL.swoosh[1] ? fo : 1); pill(txt, n, W / 2, 350, t, t0); ctx.globalAlpha = 1; }
  }
  // ---- S4 benefits
  if (t >= TL.s4[0] + 0.2 && t < TL.s5[0] - 0.1) {
    const b = [['NO BOWL.', TL.ben1, TL.ben2], ['ZERO MESS.', TL.ben2, TL.ben3], ['TWIST. SWIPE. GO.', TL.ben3, TL.s5[0]]];
    for (const [txt, a, e] of b) { if (t < a || t >= e) continue; const out = 1 - seg(t, e - 0.22, e); ctx.globalAlpha = out;
      if (txt === 'TWIST. SWIPE. GO.') { const parts = ['TWIST.', 'SWIPE.', 'GO.']; parts.forEach((p, i) => maskText(p, W / 2, 440 + i * 150, 150, t, a + i * 0.32, { color: i === 2 ? '#E2560B' : PAL.plum, maxW: 900 })); }
      else maskText(txt, W / 2, 520, 176, t, a, { color: PAL.plum, maxW: 940 }); ctx.globalAlpha = 1; }
  }
  // ---- S5 hero
  if (t >= TL.s5[0] + 0.25) {
    const p = seg(t, TL.hero + 0.35, TL.hero + 1.15); ctx.save(); ctx.globalAlpha = clamp(p * 2); const sc = lerp(0.9, 1, eo(p)); ctx.translate(W / 2, 395); ctx.scale(sc, sc);
    ctx.fillStyle = PAL.orange; ctx.shadowColor = 'rgba(59,31,110,0.28)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.beginPath(); ctx.roundRect(-260, -100, 520, 200, 100); ctx.fill(); ctx.shadowColor = 'transparent';
    const lw = 380, lh = lw * logoImg.height / logoImg.width; ctx.drawImage(logoImg, -lw / 2, -lh / 2 + 6, lw, lh); ctx.restore();
    maskText('TRADITION, REIMAGINED.', W / 2, 590, 62, t, TL.tag1, { color: PAL.plum, ls: 1, maxW: 940 });
    maskText('YOUR NEW GLOW RITUAL.', W / 2, 655, 52, t, TL.tag2, { color: '#5A3A9A', ls: 1, maxW: 940, w: 700 });
    const sp = seg(t, TL.soon, TL.soon + 0.6);
    if (sp > 0) { ctx.save(); ctx.translate(W / 2, 1395); const s2 = eob(sp); ctx.scale(s2, s2); ctx.globalAlpha = clamp(sp * 3); ctx.font = FONT(800, 66); ctx.letterSpacing = '6px'; const tw = ctx.measureText('COMING SOON.').width, w = tw + 110, h = 128;
      ctx.shadowColor = 'rgba(59,31,110,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = PAL.plum; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = PAL.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('COMING SOON.', 3, 4); ctx.restore();
      const fp = seg(t, TL.soon + 0.35, TL.soon + 0.9); if (fp > 0) { ctx.save(); ctx.globalAlpha = fp; ctx.font = FONT(800, 56); ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.fillStyle = PAL.plum; ctx.fillText('FOLLOW @tryklayo', W / 2, 1528 + (1 - eo(fp)) * 20); ctx.restore(); } }
  }
  // ---- swooshes (scene transitions)
  TL.swoosh.forEach((tc) => swoosh(t, tc));
}

(async () => {
  try {
    for (const f of ['800 80px Manrope', '700 40px Manrope', '500 40px Manrope']) await document.fonts.load(f);
    await document.fonts.ready;
    TL = await (await fetch('src/timeline.json', { cache: 'no-store' })).json();
    if (HOOK) { HJ = await (await fetch('src/hooks.json', { cache: 'no-store' })).json(); TL = HJ.tl; HC = HJ['h' + HOOK]; }
    T = { body: await tex('tex/body_wrap.png'), neck: await tex('tex/neck_wrap.png'), capTop: await tex('tex/cap_top.png'), capBump: await tex('tex/cap_bump.png', { srgb: false }), cartonFront: await tex(HOOK ? 'tex/carton_front_nw.png' : 'tex/carton_front.png') };
    logoImg = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'tex/logo.png'; });
    GL.width = Math.round(W * RES); GL.height = Math.round(H * RES);
    E = makeEngine(GL, { w: GL.width, h: GL.height, samples: AA });
    A = buildA(); B = buildB();
    OP.duration = () => TL.dur; OP.draw = HOOK ? drawHookFrame : draw;
    OP.frame = (t, q = 0.92) => { OP.draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => [['s1 old routine', ...TL.s1], ['s2 new format', ...TL.s2], ['s3 demo', ...TL.s3], ['s4 benefits', ...TL.s4], ['s5 hero', ...TL.s5]].map(([n, a, b]) => ({ id: n.split(' ')[0], at: a, end: b, note: n }));
    OP.captions = () => []; OP.cues = () => [];
    OP.ready = true;
    const q = Q;
    if (!q.has('capture')) { if (q.has('t')) OP.draw(+q.get('t')); else { const t0 = performance.now(); const loop = (now) => { OP.draw(((now - t0) / 1000) % TL.dur); requestAnimationFrame(loop); }; requestAnimationFrame(loop); } }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
