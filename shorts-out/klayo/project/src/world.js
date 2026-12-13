// 3D models for the KLAYO promo: the stick (base ring, body, neck, dome, inner seal, outer cap), the carton, the old-routine props,
// the stylised skin-surface model and the stage. Label textures come straight from the owner's photo (tools/make_textures.py).
import * as THREE from 'three';

export const PAL = { orange: '#EE7420', orangeDeep: '#E2560B', lilac: '#BFA6EC', lilacSoft: '#DCCFF7', cream: '#FFF0D2', plum: '#3B1F6E', clay: '#D3A877' };
const loader = new THREE.TextureLoader();
export function tex(url, { srgb = true, repeat = null, wrapS = THREE.ClampToEdgeWrapping, aniso = 8 } = {}) {
  return new Promise((res, rej) => loader.load(url, (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.wrapS = wrapS; t.generateMipmaps = true; res(t); }, undefined, rej));
}
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const shadowAll = (o, cast = true, rec = true) => o.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = rec; } });

// ------------------------------------------------------------------ the stick
export const STICK = { baseTop: 0.6, bodyTop: 3.0, neckTop: 3.47, capH: 0.9, domeH: 0.42, domeR: 0.84 };

export function buildStick(T) {
  const g = new THREE.Group(); const S = STICK;
  const orangeMat = (extra = {}) => new THREE.MeshPhysicalMaterial({ color: PAL.orange, roughness: 0.45, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.7, ...extra });
  // base ring with ribs (the twist wheel)
  const ribs = canvasTex(1024, 64, (c, w, h) => {
    c.fillStyle = '#E8700F'; c.fillRect(0, 0, w, h); const N = 30;
    for (let i = 0; i < N; i++) { const x = (i + 0.5) * w / N; const gr = c.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, '#C9560A'); gr.addColorStop(0.5, '#F68222'); gr.addColorStop(1, '#C9560A'); c.fillStyle = gr; c.fillRect(x - 15, 6, 30, h - 14); }
  });
  ribs.wrapS = THREE.RepeatWrapping; ribs.wrapT = THREE.ClampToEdgeWrapping;
  const ribBump = canvasTex(1024, 64, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); const N = 30; for (let i = 0; i < N; i++) { const x = (i + 0.5) * w / N; const gr = c.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, '#222'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, '#222'); c.fillStyle = gr; c.fillRect(x - 15, 6, 30, h - 14); } }, false);
  ribBump.wrapS = THREE.RepeatWrapping;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.93, S.baseTop, 96, 1), orangeMat({ color: '#FFFFFF', map: ribs, bumpMap: ribBump, bumpScale: 3.5 }));
  base.position.y = S.baseTop / 2; g.add(base);
  const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.9, 0.04, 96), orangeMat()); baseCap.position.y = 0.02; g.add(baseCap);
  const groove = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.03, 96), new THREE.MeshStandardMaterial({ color: '#7A2A05', roughness: 0.6 })); groove.position.y = S.baseTop - 0.005; g.add(groove);
  // body (label wrap)
  T.body.wrapS = THREE.RepeatWrapping; T.body.offset.x = 0.5; T.neck.wrapS = THREE.RepeatWrapping; T.neck.offset.x = 0.5;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, S.bodyTop - S.baseTop, 128, 1, true), new THREE.MeshPhysicalMaterial({ map: T.body, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.6 }));
  body.position.y = (S.bodyTop + S.baseTop) / 2; g.add(body);
  const shoulder = new THREE.Mesh(new THREE.RingGeometry(0.944, 1.0, 96), orangeMat({ side: THREE.DoubleSide })); shoulder.rotation.x = -Math.PI / 2; shoulder.position.y = S.bodyTop + 0.002; g.add(shoulder);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.944, 0.944, S.neckTop - S.bodyTop, 128, 1, true), new THREE.MeshPhysicalMaterial({ map: T.neck, roughness: 0.45, clearcoat: 0.25, envMapIntensity: 0.6 }));
  neck.position.y = (S.neckTop + S.bodyTop) / 2; g.add(neck);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.862, 0.944, 96), orangeMat({ side: THREE.DoubleSide })); rim.rotation.x = -Math.PI / 2; rim.position.y = S.neckTop; g.add(rim);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.862, 0.862, 0.3, 96, 1, true), new THREE.MeshStandardMaterial({ color: '#B8500A', roughness: 0.6, side: THREE.BackSide })); inner.position.y = S.neckTop - 0.15; g.add(inner);
  // dome (clay)
  const clayTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = PAL.clay; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const x = rnd(i) * w, y = rnd(i + 9000) * h, r = 0.6 + rnd(i + 5000) * 1.6; c.fillStyle = rnd(i + 3) > 0.45 ? `rgba(120,84,50,${0.25 + rnd(i + 7) * 0.4})` : `rgba(240,214,176,${0.25 + rnd(i + 7) * 0.3})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  });
  clayTex.wrapS = clayTex.wrapT = THREE.RepeatWrapping;
  const pr = []; for (let i = 0; i <= 24; i++) { const f = (i / 24) * Math.PI / 2; pr.push(new THREE.Vector2(S.domeR * Math.sin(f), S.domeH * Math.cos(f))); } pr.push(new THREE.Vector2(S.domeR, -1.3)); pr.push(new THREE.Vector2(0, -1.3));
  const dome = new THREE.Mesh(new THREE.LatheGeometry(pr, 96), new THREE.MeshStandardMaterial({ map: clayTex, bumpMap: clayTex, bumpScale: 2.0, roughness: 0.92, color: '#FFFFFF' }));
  g.add(dome);
  // inner seal: clear dish cover
  const seal = new THREE.Group(); const sp = [[0.0, 0.34], [0.55, 0.34], [0.9, 0.3], [0.97, 0.26], [0.97, 0.0], [0.93, 0.0], [0.93, 0.22], [0.88, 0.27], [0.55, 0.3], [0.0, 0.3]].map(([x, y]) => new THREE.Vector2(x, y));
  const sealMat = new THREE.MeshPhysicalMaterial({ color: '#EAF2FF', transparent: true, opacity: 0.26, roughness: 0.04, metalness: 0, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, specularIntensity: 1 });
  const sealBody = new THREE.Mesh(new THREE.LatheGeometry(sp, 96), sealMat); seal.add(sealBody);
  const sealRim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 8, 96), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false })); sealRim.rotation.x = Math.PI / 2; sealRim.position.y = 0.0; seal.add(sealRim);
  g.add(seal);
  // outer cap (orange cup) with embossed wordmark
  const cap = new THREE.Group(); const H = S.capH, Ro = 1.012, Ri = 0.962;
  const cp = [[Ri, -H / 2], [Ro, -H / 2], [Ro, H / 2 - 0.08], [Ro - 0.05, H / 2 - 0.02], [Ro - 0.1, H / 2], [0, H / 2], [0, H / 2 - 0.06], [Ri - 0.04, H / 2 - 0.06], [Ri, H / 2 - 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  const capMesh = new THREE.Mesh(new THREE.LatheGeometry(cp, 128), orangeMat({ side: THREE.DoubleSide })); cap.add(capMesh);
  const capTop = new THREE.Mesh(new THREE.CircleGeometry(0.915, 96), orangeMat({ color: '#FFFFFF', map: T.capTop, bumpMap: T.capBump, bumpScale: 2.2 })); capTop.rotation.x = -Math.PI / 2; capTop.position.y = H / 2 + 0.001; cap.add(capTop);
  g.add(cap);
  const api = { group: g, base, dome, seal, cap, ribs, ribBump };
  // state: capped() / pose
  api.set = ({ capP = null, sealP = null, twist = 0, rise = 0 } = {}) => {
    // cap / seal: null = sitting on the stick; otherwise { p:[x,y,z], q: Quaternion|Euler }
    if (capP) { cap.position.set(...capP.p); cap.quaternion.copy(capP.q); } else { cap.position.set(0, S.bodyTop + H / 2, 0); cap.quaternion.identity(); }
    if (sealP) { seal.position.set(...sealP.p); seal.quaternion.copy(sealP.q); } else { seal.position.set(0, S.neckTop - 0.06, 0); seal.quaternion.identity(); }
    base.rotation.y = twist; ribBump.offset.x = 0; // rotation shows through the ribs themselves
    dome.position.y = S.neckTop - 0.05 - S.domeH + rise;
  };
  api.apexY = (rise) => S.neckTop - 0.05 + rise;
  shadowAll(g);
  seal.traverse((m) => { if (m.isMesh) { m.castShadow = false; } });
  return api;
}

export function buildCarton(T) {
  const g = new THREE.Group(); const w = 2.6, h = 2.6 * 1836 / 1000, d = 1.3;
  const front = new THREE.MeshPhysicalMaterial({ map: T.cartonFront, roughness: 0.6, clearcoat: 0.1, clearcoatRoughness: 0.5, envMapIntensity: 0.4 });
  const side = new THREE.MeshPhysicalMaterial({ color: '#8E5FD0', roughness: 0.5, clearcoat: 0.3 });
  const top = new THREE.MeshPhysicalMaterial({ color: '#F0782A', roughness: 0.5, clearcoat: 0.3 });
  const backM = new THREE.MeshPhysicalMaterial({ color: '#A57DDD', roughness: 0.5 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, front, backM]); // +x, -x, +y, -y, +z, -z
  box.position.y = h / 2; g.add(box); shadowAll(g); g.userData = { w, h, d }; return g;
}

// ------------------------------------------------------------------ skin-surface model (stylised, no features) and swipe canvas
export function buildSkin() {
  const PW = 9.4, PH = 12.4, nx = 94, ny = 124; const geo = new THREE.PlaneGeometry(PW, PH, nx, ny); const pos = geo.attributes.position;
  const zf = (x, y) => 0.95 * Math.exp(-((x + 0.4) ** 2 / 5.5 + (y - 0.3) ** 2 / 9)) - 0.055 * x * x - 0.02 * y * y;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, zf(pos.getX(i), pos.getY(i))); geo.computeVertexNormals();
  const CW = 1024, CH = Math.round(1024 * PH / PW); const ppu = CW / PW;
  const skinC = document.createElement('canvas'); skinC.width = CW; skinC.height = CH; const sc = skinC.getContext('2d');
  const gr = sc.createRadialGradient(CW * 0.42, CH * 0.45, 40, CW * 0.5, CH * 0.5, CH * 0.62); gr.addColorStop(0, '#F8D9CC'); gr.addColorStop(0.7, '#F0C2B4'); gr.addColorStop(1, '#DDA597'); sc.fillStyle = gr; sc.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 1400; i++) { sc.fillStyle = `rgba(190,140,120,${0.04 + rnd(i) * 0.05})`; sc.beginPath(); sc.arc(rnd(i + 1) * CW, rnd(i + 2) * CH, 0.8 + rnd(i + 3) * 1.4, 0, 7); sc.fill(); }
  const clayC = document.createElement('canvas'); clayC.width = CW; clayC.height = CH; const cc = clayC.getContext('2d');
  cc.fillStyle = '#B88558'; cc.fillRect(0, 0, CW, CH); for (let i = 0; i < 9000; i++) { cc.fillStyle = rnd(i + 5) > 0.5 ? `rgba(110,76,46,${0.18 + rnd(i + 7) * 0.3})` : `rgba(245,220,185,${0.2 + rnd(i + 7) * 0.3})`; cc.beginPath(); cc.arc(rnd(i) * CW, rnd(i + 9000) * CH, 0.7 + rnd(i + 3000) * 2.2, 0, 7); cc.fill(); }
  const maskC = document.createElement('canvas'); maskC.width = CW; maskC.height = CH; const mc = maskC.getContext('2d');
  const outC = document.createElement('canvas'); outC.width = CW; outC.height = CH; const oc = outC.getContext('2d');
  const roughC = document.createElement('canvas'); roughC.width = CW / 2; roughC.height = CH / 2; const rc = roughC.getContext('2d'); const rough = new THREE.CanvasTexture(roughC);
  const bumpC = document.createElement('canvas'); bumpC.width = CW / 2; bumpC.height = CH / 2; const bc = bumpC.getContext('2d');
  const map = new THREE.CanvasTexture(outC); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const bump = new THREE.CanvasTexture(bumpC);
  const mat = new THREE.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 7, roughnessMap: rough, roughness: 1.0, sheen: 0.6, sheenColor: new THREE.Color('#FFE9DA'), clearcoat: 0.15 });
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = false; mesh.receiveShadow = true;
  const toPx = (x, y) => [(x + PW / 2) * ppu, (PH / 2 - y) * ppu];
  /** strokes: [{ pts: [[x,y],...], upTo: 0..1 }] drawn as one clay band each (dome diameter wide) */
  function paint(strokes, width, shadow = null) {
    mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, CW, CH); mc.lineCap = 'round'; mc.lineJoin = 'round'; mc.strokeStyle = '#fff'; mc.lineWidth = width * ppu;
    for (const s of strokes) {
      if (s.upTo <= 0) continue; const n = Math.max(2, Math.round(s.pts.length * s.upTo)); mc.beginPath();
      for (let i = 0; i < n; i++) { const [px, py] = toPx(...s.pts[i]); i ? mc.lineTo(px, py) : mc.moveTo(px, py); } mc.stroke();
    }
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.drawImage(skinC, 0, 0);
    const tmp = paint.tmp || (paint.tmp = document.createElement('canvas')); tmp.width = CW; tmp.height = CH; const tc = tmp.getContext('2d');
    tc.drawImage(clayC, 0, 0); tc.globalCompositeOperation = 'destination-in'; tc.filter = 'blur(2px)'; tc.drawImage(maskC, 0, 0); tc.filter = 'none';
    oc.drawImage(tmp, 0, 0);
    // creamy highlight along the top edge of each band + tight contact shadow under the stick tip
    oc.save(); oc.globalCompositeOperation = 'source-atop'; oc.globalAlpha = 0.0; oc.restore();
    if (shadow && shadow.a > 0) { const [sx, sy] = toPx(shadow.x, shadow.y); const g2 = oc.createRadialGradient(sx, sy, 6, sx, sy, 150); g2.addColorStop(0, `rgba(60,30,20,${0.55 * shadow.a})`); g2.addColorStop(1, 'rgba(60,30,20,0)'); oc.fillStyle = g2; oc.fillRect(sx - 160, sy - 160, 320, 320); }
    map.needsUpdate = true;
    bc.setTransform(1, 0, 0, 1, 0, 0); bc.fillStyle = '#000'; bc.fillRect(0, 0, CW / 2, CH / 2); bc.filter = 'blur(9px)'; bc.drawImage(maskC, 0, 0, CW / 2, CH / 2); bc.filter = 'blur(2px)'; bc.globalAlpha = 0.5; bc.drawImage(maskC, 0, 0, CW / 2, CH / 2); bc.globalAlpha = 1; bc.filter = 'none'; bump.needsUpdate = true;
    rc.setTransform(1, 0, 0, 1, 0, 0); rc.fillStyle = '#FFFFFF'; rc.fillRect(0, 0, CW / 2, CH / 2); rc.filter = 'blur(2px) brightness(0.32)'; rc.drawImage(maskC, 0, 0, CW / 2, CH / 2); rc.filter = 'none'; rough.needsUpdate = true;
  }
  paint([], 1.6);
  return { mesh, paint, zf, PW, PH, normalAt(x, y) { const e = 0.02; const dx = zf(x + e, y) - zf(x - e, y), dy = zf(x, y + e) - zf(x, y - e); return new THREE.Vector3(-dx / (2 * e), -dy / (2 * e), 1).normalize(); } };
}

// ------------------------------------------------------------------ old routine props
export function buildOldProps() {
  const g = new THREE.Group();
  const ceramic = new THREE.MeshStandardMaterial({ color: '#CDBFA9', roughness: 0.55 });
  const bp = [[0, 0], [0.55, 0], [0.64, 0.06], [0.98, 0.36], [1.18, 0.72], [1.24, 0.8], [1.2, 0.84], [1.14, 0.76], [0.92, 0.42], [0.6, 0.15], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bp, 96), new THREE.MeshStandardMaterial({ color: '#CDBFA9', roughness: 0.5, side: THREE.DoubleSide })); bowl.position.set(0.3, 0, 0); g.add(bowl);
  const pow = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#C9A67A'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(120,90,56,0.3)' : 'rgba(240,215,175,0.35)'; c.beginPath(); c.arc(rnd(i + 1) * w, rnd(i + 2) * h, 0.8 + rnd(i + 3) * 1.6, 0, 7); c.fill(); } });
  pow.wrapS = pow.wrapT = THREE.RepeatWrapping; pow.repeat.set(3, 3);
  const powder = new THREE.Mesh(new THREE.SphereGeometry(1.08, 56, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: pow, bumpMap: pow, bumpScale: 1.5, roughness: 1 })); powder.scale.set(1, 0.3, 1); powder.position.set(0.3, 0.58, 0); g.add(powder);
  // jar
  const jar = new THREE.Group(); const jarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.8, 1.5, 64), new THREE.MeshStandardMaterial({ color: '#E6DCCB', roughness: 0.45 })); jarBody.position.y = 0.75; jar.add(jarBody);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.24, 64), new THREE.MeshStandardMaterial({ color: '#8B6B4B', roughness: 0.6 })); lid.position.y = 1.62; jar.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshStandardMaterial({ color: '#8B6B4B', roughness: 0.6 })); knob.position.y = 1.78; jar.add(knob);
  jar.position.set(-1.9, 0, -0.9); g.add(jar);
  // spoon
  const spoon = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: '#A07F58', roughness: 0.65 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.7, 16), wood); handle.position.y = 0.85; spoon.add(handle);
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 16), wood); scoop.scale.set(0.9, 0.35, 1.2); scoop.position.y = -0.02; spoon.add(scoop);
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#C9A67A', roughness: 1 })); heap.scale.set(1, 0.7, 1.2); heap.position.y = 0.03; spoon.add(heap);
  g.add(spoon);
  // loose powder mounds + splats on the table
  const splats = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.18 + rnd(i) * 0.32, 24), new THREE.MeshStandardMaterial({ color: '#C9A67A', roughness: 1, transparent: true, opacity: 0.0 })); m.rotation.x = -Math.PI / 2; const a = rnd(i + 20) * 6.28, r = 1.5 + rnd(i + 40) * 1.5; m.position.set(0.3 + Math.cos(a) * r, 0.004 + i * 0.0003, Math.sin(a) * r * 0.7 + 0.3); m.userData.o = 0.55 + rnd(i) * 0.25; m.userData.i = i; g.add(m); splats.push(m); }
  const spill = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: pow, roughness: 1 })); spill.scale.set(1.2, 0.18, 0.7); spill.position.set(1.7, 0, 1.05); g.add(spill);
  shadowAll(g); splats.forEach((m) => { m.castShadow = false; });
  return { group: g, spoon, splats, bowlC: new THREE.Vector3(0.3, 0.7, 0), jar, bowl, powder };
}

// soft round sprite for particles
export function spriteTex() { return canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }); }

/** the wave backdrop (orange / lilac / cream), drawn on a canvas and used as scene.background */
export function buildWaveBg() {
  const w = 720, h = 1280, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  function band(y0, amp, ph, tt, col, col2) {
    x.beginPath(); x.moveTo(0, h);
    for (let i = 0; i <= 72; i++) { const u = i / 72, xx = u * w; const yy = y0 * h + (amp * Math.sin(u * 3.2 * 3.14159 + tt * 0.55 + ph) + amp * 0.55 * Math.sin(u * 7 * 3.14159 - tt * 0.7 + ph * 1.7) + amp * 0.28 * Math.sin(u * 12 * 3.14159 + tt * 0.9 + ph * 0.4)) * h; x.lineTo(xx, yy); }
    x.lineTo(w, h); x.closePath(); const g = x.createLinearGradient(0, y0 * h - 80, 0, h); g.addColorStop(0, col); g.addColorStop(1, col2 || col); x.fillStyle = g; x.fill();
  }
  function draw(tt, mode = 0) {
    let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#E4D8F8'); g.addColorStop(0.55, '#CBB8F0'); g.addColorStop(1, '#B49BE6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const rg = x.createRadialGradient(w * 0.5, h * 0.3, 10, w * 0.5, h * 0.3, h * 0.55); rg.addColorStop(0, 'rgba(255,245,225,0.55)'); rg.addColorStop(1, 'rgba(255,245,225,0)'); x.fillStyle = rg; x.fillRect(0, 0, w, h);
    const d = mode * 0.1;
    band(0.40 - d, 0.024, 1.3, tt, '#FFF0D2', '#FBE2B5'); band(0.485 - d, 0.026, 2.6, tt, '#C3A9F0', '#B39AE8'); band(0.565 - d * 0.5, 0.022, 0.0, tt, '#FF8A3D', '#F2630F'); band(0.62, 0.02, 3.9, tt, '#F26B1D', '#E2560B');
    t.needsUpdate = true;
  }
  draw(0); return { tex: t, draw };
}
