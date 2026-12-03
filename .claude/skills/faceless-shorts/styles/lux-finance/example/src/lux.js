// lux-finance 3D stage: dark luxury set + real PBR objects (gold bars, coins, cash bundles, coin-column charts, skyline, gold dust).
// No outlines, no cartoon: metal + glass + matte paper, warm key light, cool rim, shallow depth of field (engine.js Bokeh), bloom, film grain.
//   const S = makeStage(E, W, H);   S.show(sceneSpec)  (builds the hero once per scene)   S.update(lt, k, t)   → renders into E's canvas
import * as THREE from 'three';
import { clamp, seg, eo, eob, eio, rnd } from './core/lib.js';
import { makePerson, buildSet, makeProp } from './world.js';

const TAU = Math.PI * 2;
export const PAL = { gold: '#D4AF37', gold2: '#F3D98B', gold3: '#8F6B1B', ivory: '#F6F0DF', navy: '#0B1226', ink: '#05070D', emerald: '#34C98E', crimson: '#E5484D' };

// ---------- canvas textures ----------
function tex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const gradTex = (stops, glow) => tex(256, 512, (g, w, h) => {
  const lg = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => lg.addColorStop(p, c)); g.fillStyle = lg; g.fillRect(0, 0, w, h);
  if (glow) { const rg = g.createRadialGradient(w / 2, h * glow.y, 0, w / 2, h * glow.y, h * glow.r); rg.addColorStop(0, glow.c); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); }
});
const SETS = {
  vault:   { stops: [[0, '#03040A'], [0.45, '#080E24'], [0.8, '#0D1226'], [1, '#14100A']], glow: { y: 0.42, r: 0.42, c: 'rgba(212,160,60,0.13)' } },
  night:   { stops: [[0, '#02030A'], [0.5, '#060D2B'], [0.85, '#0B1434'], [1, '#14100A']], glow: { y: 0.46, r: 0.4, c: 'rgba(240,190,90,0.10)' }, stars: true },
  skyline: { stops: [[0, '#03040A'], [0.4, '#0A1230'], [0.7, '#1C1B36'], [0.88, '#5A3A22'], [1, '#120D08']], glow: { y: 0.72, r: 0.3, c: 'rgba(255,190,100,0.26)' }, skyline: true },
  emerald: { stops: [[0, '#03070A'], [0.5, '#06161A'], [1, '#0A1A12']], glow: { y: 0.5, r: 0.5, c: 'rgba(52,201,142,0.16)' } },
  crimson: { stops: [[0, '#08040A'], [0.5, '#16070E'], [1, '#1A0A0A']], glow: { y: 0.5, r: 0.5, c: 'rgba(229,72,77,0.16)' } },
};
const spriteTex = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(0.25, 'rgba(255,214,120,0.7)'); r.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const glowTex = tex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,205,120,0.5)'); r.addColorStop(0.45, 'rgba(255,170,70,0.1)'); r.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
const floorAlpha = tex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#444'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }, { srgb: false });

const lazy = (f) => { let v; return () => (v ??= f()); };
const bankNote = lazy(() => {
  return tex(768, 336, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#B9CDA6'); bg.addColorStop(0.5, '#D3E0BF'); bg.addColorStop(1, '#AFC59C'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(30,80,58,0.55)'; g.lineWidth = 2;
    for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(w * 0.5, h * 0.5, 40 + i * 13, 20 + i * 7, 0, 0, TAU); g.stroke(); }
    g.fillStyle = 'rgba(214,228,196,0.92)'; g.beginPath(); g.ellipse(w * 0.5, h * 0.5, 118, 98, 0, 0, TAU); g.fill();
    g.strokeStyle = '#1F4D3A'; g.lineWidth = 6; g.beginPath(); g.ellipse(w * 0.5, h * 0.5, 118, 98, 0, 0, TAU); g.stroke();
    g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
    g.fillStyle = '#1F4D3A'; g.font = '800 120px Playfair, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('100', w * 0.5, h * 0.5 + 6);
    g.font = '800 64px Playfair, serif'; g.fillText('100', 120, 100); g.fillText('100', w - 120, h - 96);
    g.globalAlpha = 0.5; for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#fff' : '#1F4D3A'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.globalAlpha = 1;
  });
});
const paperSide = lazy(() => tex(256, 64, (g, w, h) => { g.fillStyle = '#C8D6B4'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? '#E8EFDC' : '#9DB28A'; g.fillRect(0, y, w, 2); } }));
const barStamp = lazy(() => tex(512, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(70,45,5,0.85)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 52px Manrope, sans-serif'; g.fillText('RICH HABITS', w / 2, 62); g.font = '700 34px Manrope, sans-serif'; g.fillText('FINE GOLD  999.9', w / 2, 128);
  g.font = '700 30px Manrope, sans-serif'; g.fillText('1 KG', w / 2, 178); g.strokeStyle = 'rgba(70,45,5,0.8)'; g.lineWidth = 4; g.strokeRect(14, 14, w - 28, h - 70);
}));
const coinFace = lazy(() => tex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(90,60,8,0.85)'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(90,60,8,0.85)'; g.font = '800 150px Playfair, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 128, 136);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.arc(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96, 3.5, 0, TAU); g.fill(); }
}));

// ---------- materials ----------
const goldMat = (rough = 0.2) => new THREE.MeshPhysicalMaterial({ color: '#E9B84F', metalness: 1, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 1.1 });
const GOLD = goldMat(0.27), GOLD_SATIN = goldMat(0.38);
const darkMat = new THREE.MeshStandardMaterial({ color: '#0A0D18', metalness: 0.7, roughness: 0.22, envMapIntensity: 0.25 });

// ---------- geometry ----------
function barGeo() {
  const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.41, 0.3); s.lineTo(-0.41, 0.3); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 4, steps: 1 });
  g.translate(0, 0, -0.25); return g;
}
function coinGeo() {
  const p = [[0, 0.036], [0.36, 0.036], [0.4, 0.05], [0.47, 0.05], [0.5, 0.036], [0.5, -0.036], [0.47, -0.05], [0.4, -0.05], [0.36, -0.036], [0, -0.036]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(p, 72);
}
const BAR_G = barGeo(), COIN_G = coinGeo();

function makeBar(withStamp = true) {
  const g = new THREE.Group(), m = new THREE.Mesh(BAR_G, GOLD); m.castShadow = m.receiveShadow = true; g.add(m);
  if (withStamp) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshStandardMaterial({ map: barStamp(), transparent: true, color: '#fff', metalness: 0.6, roughness: 0.5 }));
    st.rotation.x = -Math.PI / 2; st.position.set(0, 0.3 + 0.028, 0); g.add(st);
  }
  return g;
}
function makeCoin(face = true) {
  const g = new THREE.Group(), m = new THREE.Mesh(COIN_G, GOLD_SATIN); m.castShadow = m.receiveShadow = true; g.add(m);
  if (face) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.3, 48), new THREE.MeshStandardMaterial({ map: coinFace(), transparent: true, metalness: 1, roughness: 0.4, color: '#F0C25A' })); f.rotation.x = -Math.PI / 2; f.position.y = 0.0375; g.add(f); }
  return g;
}
function makeBundle(w = 2.0, d = 0.9, h = 0.34) {
  const g = new THREE.Group();
  const top = new THREE.MeshStandardMaterial({ map: bankNote(), roughness: 0.8, metalness: 0, color: '#9FA894', envMapIntensity: 0.4 }), side = new THREE.MeshStandardMaterial({ map: paperSide(), roughness: 0.85, color: '#9FA894', envMapIntensity: 0.4 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.32, h + 0.012, d + 0.012), new THREE.MeshStandardMaterial({ color: '#B9AE90', roughness: 0.65, envMapIntensity: 0.4 })); band.position.y = h / 2; g.add(band);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, h + 0.016, 0.1), new THREE.MeshStandardMaterial({ color: '#B8892C', metalness: 0.8, roughness: 0.3 })); stripe.position.y = h / 2; g.add(stripe);
  return g;
}

// ---------- heroes: each returns { group, update(lt, t), h (height), labels?(lt) } ----------
const drop = (lt, delay, dur = 0.7, from = 2.2) => { const k = clamp((lt - delay) / dur); return { y: (1 - eo(k)) * from + Math.sin(k * Math.PI) * 0, on: k > 0, k }; };
const HEROES = {
  bar(o) { const g = makeBar(); g.scale.setScalar(o.s || 1.3); return { group: g, grounded: true, update(lt, t) { g.rotation.y = -0.55 + Math.sin(t * 0.35) * 0.35; } }; },
  bars(o) {
    const g = new THREE.Group(), items = [];
    const layout = (o.n === 3 ? [[-0.54, 0], [0.54, 0], [0, 1]] : o.n === 10 ? [[-1.62, 0], [-0.54, 0], [0.54, 0], [1.62, 0], [-1.08, 1], [0, 1], [1.08, 1], [-0.54, 2], [0.54, 2], [0, 3]] : [[-1.08, 0], [0, 0], [1.08, 0], [-0.54, 1], [0.54, 1], [0, 2]]);
    layout.forEach(([x, r], i) => { const b = makeBar(true); b.position.set(x * 0.98, r * 0.36, 0); b.rotation.y = (rnd(i + 3) - 0.5) * 0.18; g.add(b); items.push(b); });
    g.scale.setScalar(o.s || 0.72);
    return { group: g, grounded: true, update(lt, t) { items.forEach((b, i) => { const d = drop(lt, 0.1 + i * 0.13); b.visible = d.on; b.position.y = (layout[i][1]) * 0.36 + d.y; }); g.rotation.y = -0.35 + Math.sin(t * 0.3) * 0.22; } };
  },
  coin(o) {
    const g = makeCoin(), pivot = new THREE.Group(); pivot.add(g); g.scale.setScalar(o.s || 2.3); pivot.position.y = 0;
    return { group: pivot, update(lt, t) { g.rotation.x = Math.PI / 2 + 0.3; pivot.rotation.y = t * 1.1; pivot.position.y = Math.sin(t * 1.2) * 0.07; } };
  },
  coins(o) {
    const g = new THREE.Group(), stacks = [[-0.62, 0.15, 7], [0.55, -0.05, 12], [-0.05, 0.55, 4]], parts = [];
    stacks.forEach(([x, z, n], si) => { for (let i = 0; i < n; i++) { const c = makeCoin(i === n - 1); c.position.set(x + (rnd(si * 31 + i) - 0.5) * 0.03, 0.05 + i * 0.1, z); c.rotation.y = rnd(i + si * 7) * TAU; g.add(c); parts.push({ c, y: 0.05 + i * 0.1, d: si * 0.35 + i * 0.07 }); } });
    const fl = makeCoin(); fl.scale.setScalar(0.95); g.add(fl); g.scale.setScalar(o.s || 0.9);
    return { group: g, grounded: true, update(lt, t) { parts.forEach((p) => { const d = drop(lt, p.d, 0.5, 1.8); p.c.visible = d.on; p.c.position.y = p.y + d.y; }); fl.position.set(0.1, 1.5 + Math.sin(t * 1.3) * 0.08, 0.1); fl.rotation.set(Math.PI / 2 - 0.35, t * 3.2, 0.2); g.rotation.y = Math.sin(t * 0.3) * 0.3; } };
  },
  cash(o) {
    const g = new THREE.Group(), L = [[0, 0, 0], [0.03, 0.34, 0.05], [-0.04, 0.68, -0.03]], items = [];
    L.forEach(([x, y, a], i) => { const b = makeBundle(); b.position.set(x, y, 0); b.rotation.y = a * 2.2; g.add(b); items.push(b); });
    const side = makeBundle(1.6, 0.8, 0.3); side.position.set(1.05, 0, 0.5); side.rotation.y = 0.5; g.add(side); items.push(side);
    g.scale.setScalar(o.s || 0.8);
    return { group: g, grounded: true, update(lt, t) { items.forEach((b, i) => { const d = drop(lt, 0.1 + i * 0.2, 0.6, 2); b.visible = d.on; b.position.y = (i < 3 ? L[i][1] : 0) + d.y; }); g.rotation.y = -0.45 + Math.sin(t * 0.3) * 0.3; } };
  },
  growth(o) {   // 3D column chart made of gold coins: o.values, o.labels, o.at (s), o.dur (s); labels projected to the screen by the UI
    const vals = o.values, vmax = Math.max(...vals), n = vals.length, maxC = o.maxCoins || 22, g = new THREE.Group();
    const colW = 2.7 / n, rad = Math.min(0.24, colW * 0.46), cnt = vals.map((v) => Math.max(1, Math.round(v / vmax * maxC)));
    const inst = new THREE.InstancedMesh(COIN_G, GOLD, cnt.reduce((a, b) => a + b, 0)); inst.castShadow = true; inst.frustumCulled = false; g.add(inst);
    const slots = []; cnt.forEach((c, j) => { for (let i = 0; i < c; i++) slots.push({ j, i, c }); });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    const x0 = -(n - 1) * colW / 2, tops = [];
    return {
      group: g, grounded: true, labels: true,
      update(lt, t) {
        const a = o.at || 0.3, du = o.dur || 2.2, tp = vals.map(() => 0);
        slots.forEach((s, k) => {
          const colK = clamp((lt - a - s.j * (du * 0.5 / n)) / (du * 0.5)), kk = clamp((colK * s.c - s.i) / 1.4), vis = kk > 0;
          q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(k) * TAU); const y = 0.05 + s.i * 0.1 + (1 - eo(kk)) * 1.2;
          p.set(x0 + s.j * colW, y, 0); sc.setScalar(vis ? rad / 0.5 : 0.0001); sc.y = vis ? 1 : 0.0001; m.compose(p, q, sc); inst.setMatrixAt(k, m);
          if (vis && kk > 0.95) tp[s.j] = Math.max(tp[s.j], 0.05 + s.i * 0.1 + 0.06);
        });
        inst.instanceMatrix.needsUpdate = true; this.tops = tp.map((y, j) => new THREE.Vector3(x0 + j * colW, y, 0)); g.rotation.y = Math.sin(t * 0.3) * 0.12;
      },
      tops: [],
    };
  },
  sign(o) {   // glowing serif sign (a year, a number): o.text, o.s
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${o.size || 340}px Playfair, serif`; const gr = g.createLinearGradient(0, 100, 0, 420); gr.addColorStop(0, '#FFF3C9'); gr.addColorStop(0.45, '#F0C25A'); gr.addColorStop(1, '#8F6B1B');
    g.shadowColor = 'rgba(255,190,80,0.9)'; g.shadowBlur = 50; g.fillStyle = gr; g.fillText(o.text, 512, 256); g.shadowBlur = 0; g.fillText(o.text, 512, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    const grp = new THREE.Group(); grp.add(m); grp.scale.setScalar(o.s || 0.9);
    return { group: grp, update(lt, t2) { grp.position.y = Math.sin(t2 * 0.9) * 0.06; grp.rotation.y = Math.sin(t2 * 0.35) * 0.18; m.material.opacity = Math.min(1, lt * 1.6); } };
  },
  none() { return { group: new THREE.Group(), update() {} }; },
};

// ---------- the stage ----------
export function makeStage(E, W, H) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  const cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 200); cam.position.set(0, 0.5, 10); cam.lookAt(0, 0.3, 0);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 25), new THREE.MeshBasicMaterial({ map: gradTex(SETS.vault.stops, SETS.vault.glow), depthWrite: false, fog: false }));
  back.position.set(0, 0.5, -16); scene.add(back);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 })); glow.position.set(0, 0.8, -3); scene.add(glow);
  // lights: warm gold key from the upper left with a soft shadow, cool blue rim from behind, dark hemisphere fill, a small gold point glow
  const key = new THREE.SpotLight('#FFE2B0', 150, 40, 0.5, 0.8, 1.4); key.position.set(-4.5, 7, 6); key.target.position.set(0, 0.4, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.radius = 5;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#7FA6FF', 1.7); rim.position.set(4, 3, -5); scene.add(rim);
  const rim2 = new THREE.DirectionalLight('#FFB866', 1.0); rim2.position.set(-4, 1, -4); scene.add(rim2);
  const hemi = new THREE.HemisphereLight('#6F83C8', '#1A1208', 0.35); scene.add(hemi);
  const pt = new THREE.PointLight('#FFC266', 2.2, 9, 1.8); pt.position.set(1.4, 0.6, 2.4); scene.add(pt);
  // floor: dark glossy disc, only for grounded heroes
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshStandardMaterial({ color: '#0A0D18', metalness: 0.85, roughness: 0.2, envMapIntensity: 0.3, transparent: true, alphaMap: floorAlpha, opacity: 0.8 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // gold dust (two layers, near layer blurs with the depth of field)
  const mkDust = (n, spread, size, seed) => {
    const geo = new THREE.BufferGeometry(), arr = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: spriteTex, size, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85, sizeAttenuation: true }));
    m.userData = { n, spread, seed, arr }; m.frustumCulled = false; scene.add(m); return m;
  };
  const dust = [mkDust(160, [3.4, 5, 3], 0.09, 1), mkDust(60, [3.4, 5, 8], 0.2, 2)];
  const stars = (() => { const n = 260, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (rnd(i) - 0.5) * 12; a[i * 3 + 1] = (rnd(i + 500) - 0.3) * 18; a[i * 3 + 2] = -10 - rnd(i + 900) * 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: spriteTex, size: 0.1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 })); p.visible = false; scene.add(p); return p; })();
  // skyline: three layers of towers with lit windows, drifting slowly
  const winTex = tex(128, 256, (g, w, h) => { g.fillStyle = '#080C18'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) { if (Math.random() < 0.38) { g.fillStyle = Math.random() < 0.7 ? '#FFD58A' : '#FFF1CC'; g.fillRect(x + 1, y + 1, 4, 5); } } });
  const sky = new THREE.Group(); sky.visible = false; scene.add(sky);
  [[-7.5, 0.06, 0.55], [-9.5, 0.04, 0.4], [-12, 0.025, 0.3]].forEach(([z, , sh], L) => {
    const row = new THREE.Group(); row.userData = { speed: 0.06 / (L + 1), span: 16 };
    for (let i = 0; i < 26; i++) {
      const w = 0.5 + rnd(i * 3 + L) * 0.9, h = 1.5 + rnd(i * 7 + L * 11) * (4.5 - L), x = -8 + (i / 26) * 16;
      const mat = new THREE.MeshStandardMaterial({ color: '#080C18', emissive: '#FFFFFF', emissiveMap: winTex, emissiveIntensity: 0.15 - L * 0.03, roughness: 0.6, metalness: 0.4 }); mat.emissiveMap = winTex.clone(); mat.emissiveMap.repeat.set(w * 0.8, h * 0.5); mat.emissiveMap.wrapS = mat.emissiveMap.wrapT = THREE.RepeatWrapping; mat.emissiveMap.offset.set(rnd(i), rnd(i + 3)); mat.emissiveMap.needsUpdate = true;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.8), mat); b.position.set(x, -3.2 + h / 2 + L * 0.2, z); row.add(b);
    }
    sky.add(row);
  });
  const heroHost = new THREE.Group(); scene.add(heroHost);
  const worldHost = new THREE.Group(), castHost = new THREE.Group(); scene.add(worldHost, castHost);
  let world = null, worldKey = '', castKey = '', castObjs = [], propObjs = [];
  const LIGHTS = { dusk: { key: '#FFB070', I: 300, hemi: 0.22, hc: '#8A7AA8', fog: '#1B1424', fd: 0.018, exp: 1.0 }, night: { key: '#9DB4FF', I: 190, hemi: 0.2, hc: '#3A4A9A', fog: '#05070F', fd: 0.02, exp: 1.0 }, day: { key: '#FFF0D6', I: 300, hemi: 0.7, hc: '#9AA8C8', fog: '#222638', fd: 0.012, exp: 1.0 }, gold: { key: '#FFD9A0', I: 300, hemi: 0.25, hc: '#9A8458', fog: '#1A130A', fd: 0.016, exp: 1.0 }, office: { key: '#FFE2B0', I: 240, hemi: 0.25, hc: '#7A83B0', fog: '#0A0D18', fd: 0.012, exp: 1.0 } };
  let hero = null, cur = null, key_ = '', born = 0;

  const S = {
    scene, cam, hero: () => hero,
    /** build (or keep) the set + hero of a scene spec { set, hero: { kind, slot, ...opts }, cam } */
    show(sp, bornAt = 0) {
      cur = sp;
      const wk = sp.world ? JSON.stringify(sp.world) : '';
      if (wk !== worldKey) { worldKey = wk; worldHost.clear(); world = null; if (sp.world) { world = buildSet(sp.world.type, sp.world.era); if (sp.world.cars === false) world.cars.forEach((c) => (c.visible = false)); worldHost.add(world.group); } sky.visible = false; }
      const ck = JSON.stringify([sp.cast, sp.props]);
      if (ck !== castKey) {
        castKey = ck; castHost.clear(); castObjs = []; propObjs = [];
        (sp.cast || []).forEach((c) => { const p = makePerson(c.look || {}); p.userData.spec = c; ['hold', 'lhold'].forEach((hk) => { if (c[hk]) { const pr = makeProp({ kind: c[hk] }); const hand = hk === 'hold' ? p.userData.hand : p.userData.lhand; if (c[hk] === 'lease') { pr.rotation.set(0.5, 0, 0); pr.position.set(0, -0.02, 0.12); pr.scale.setScalar(1.15); } else if (c[hk] === 'keys') { pr.position.set(0, -0.01, 0.04); } else if (c[hk] === 'briefcase') { pr.position.set(0, -0.2, 0); } hand.add(pr); } }); castHost.add(p); castObjs.push(p); });
        (sp.props || []).forEach((pp) => { const o = makeProp(pp); o.position.set(...(pp.pos || [0, 0, 0])); if (pp.ry) o.rotation.y = pp.ry * Math.PI / 180; if (pp.s) o.scale.setScalar(pp.s); castHost.add(o); propObjs.push({ o, spec: pp }); });
      }
      const k = JSON.stringify([sp.set, sp.hero]); if (k === key_) { return; } key_ = k; born = bornAt;
      const set = SETS[sp.set || 'vault'] || SETS.vault; back.material.map = gradTex(set.stops, set.glow); back.material.needsUpdate = true;
      stars.visible = !!set.stars && !sp.world; sky.visible = !!set.skyline && !sp.world;
      heroHost.clear(); const h = sp.hero || { kind: 'none' }; hero = (HEROES[h.kind] || HEROES.none)(h); hero.spec = h; heroHost.add(hero.group);
      floor.visible = !!hero.grounded && !sp.world;
    },
    /** lt = seconds into the scene, k = scene progress 0..1, t = film time */
    update(lt, k, t, look = {}) {
      const sp = cur, h = hero.spec || {}, slot = { top: [1.2, 0.62], full: [-0.15, 1], mid: [0.35, 0.82], bg: [0.5, 1.5], low: [-0.7, 0.9] }[h.slot || 'full'];
      const y = h.y ?? slot[0], sc = (h.scale ?? 1) * slot[1], x = h.x ?? 0;
      heroHost.position.set(x, y, 0); heroHost.scale.setScalar(sc);
      floor.position.set(x, y + (hero.grounded ? -0.01 : -9), 0); floor.scale.setScalar(Math.max(0.6, sc));
      glow.position.set(x, y + 0.5, -3); glow.material.opacity = sp.world ? 0 : 0.22 + 0.06 * Math.sin(t * 0.8);
      hero.update(t - born, t);
      // story world: cast + set animation, light preset, camera path
      let wlook = {};
      if (sp.world) {
        const L = LIGHTS[sp.light] || LIGHTS.dusk; world.update(t);
        key.color.set(L.key); key.intensity = L.I; key.angle = 0.9; key.position.set(-4.5, 8, 7); key.target.position.set(0, 0.8, -1.5); hemi.intensity = L.hemi; hemi.color.set(L.hc); scene.fog = new THREE.FogExp2(L.fog, L.fd); wlook = { exposure: L.exp };
        const rmp = (a, b, k0) => clamp((k - a) / (b - a));
        propObjs.forEach(({ o, spec }) => {
          const e = eio(k), u = o.userData;
          if (spec.move) { const a = spec.pos || [0, 0, 0], b = spec.move; o.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(e * Math.PI) * (spec.arc || 0), a[2] + (b[2] - a[2]) * e); }
          if (u.hinge) {
            const open = spec.door === 'open' ? eio(rmp(0.1, 0.4)) : spec.door === 'close' ? 1 - eio(rmp(0.2, 0.5)) : spec.door === 'ajar' ? 1 : 0; u.hinge.rotation.y = -1.25 * open; u.inside.visible = open > 0.05;
            const lv = spec.light === 'on' ? eio(rmp(0.08, 0.35)) : spec.light === 'off' ? 1 - eio(rmp(0.25, 0.6)) : spec.light === false ? 0 : 1;
            u.winMat.color.set('#2A2A30').lerp(new THREE.Color('#FFD18A'), lv); if (u.signMat) u.signMat.color.set('#555555').lerp(new THREE.Color('#FFFFFF'), lv); if (u.pl) u.pl.intensity = 7 * lv; u.inside.material.color.set('#2A2A30').lerp(new THREE.Color('#FFC57A'), lv);
          }
        });
        castObjs.forEach((p) => { const c = p.userData.spec, a = c.at || [0, 0], b = c.to || a, mv = c.mv || 1, e = eio(Math.min(1, k / mv)), moving = !!c.to && k < mv, x = a[0] + (b[0] - a[0]) * e, z = a[1] + (b[1] - a[1]) * e; p.visible = !(c.hideAtEnd && k > 0.96) && !(c.showAt != null && k < c.showAt); p.position.set(x, c.y || 0, z); const face = c.face != null ? c.face * Math.PI / 180 : (moving ? Math.atan2(b[0] - a[0], b[1] - a[1]) : 0); p.rotation.y = face + (c.turn ? c.turn * eio(k) * Math.PI / 180 : 0); if (c.s) p.scale.setScalar(c.s); const pk = c.poses ? c.poses.filter((q) => k >= q[0]).pop()[1] : null; p.userData.pose(pk || c.pose || (moving && k > 0 ? 'walk' : 'stand'), t + (c.phase || 0), k); });
      } else scene.fog = null;
      // camera: slow moves only
      const mv = sp.cam || 'push', z0 = 10.4;
      const g = look.g ?? k, mvs = { gpush: [z0 - g * 1.3, 0, 0.5 - g * 0.15], gorbit: [z0 - 0.3, (g - 0.5) * 1.3, 0.5], push: [z0 - k * 1.1, 0, 0.5 - k * 0.2], pull: [z0 - 1.1 + k * 1.1, 0, 0.3], orbit: [z0, (k - 0.5) * 1.1, 0.5], drift: [z0 - 0.4, Math.sin(t * 0.25) * 0.35, 0.5 + Math.sin(t * 0.18) * 0.12], still: [z0, 0, 0.5] }[mv] || [z0, 0, 0.5];
      if (sp.camPath) { const cp = sp.camPath, e = eio(k), L2 = (a, b) => a.map((v, i) => v + (b[i] - v) * e); const pp = L2(cp.from, cp.to || cp.from), lk = L2(cp.look, cp.lookTo || cp.look); cam.position.set(pp[0], pp[1], pp[2]); cam.lookAt(lk[0], lk[1], lk[2]); cam.fov = cp.fov || 32; cam.updateProjectionMatrix(); }
      else { cam.fov = 28; cam.updateProjectionMatrix(); cam.position.set(mvs[1], mvs[2] + 1.6, mvs[0]); cam.lookAt(0, 0.2, 0); }
      // moving parts
      sky.children.forEach((row) => { row.position.x = ((t * row.userData.speed * 3) % 1) * 0; row.children.forEach((b, i) => { /* static layers; parallax comes from the camera */ }); });
      sky.position.x = Math.sin(t * 0.1) * 0.35; sky.position.y = 0.2;
      dust.forEach((d) => { const { n, spread, seed, arr } = d.userData; for (let i = 0; i < n; i++) { const r1 = rnd(i * 3 + seed), r2 = rnd(i * 3 + 1 + seed), r3 = rnd(i * 3 + 2 + seed); arr[i * 3] = (r1 - 0.5) * 2 * spread[0] + Math.sin(t * 0.4 + i) * 0.08; arr[i * 3 + 1] = -3 + (((r2 * spread[1] * 2 + t * (0.1 + r3 * 0.18)) % (spread[1] * 2))) - 0.5; arr[i * 3 + 2] = (r3 - 0.3) * spread[2]; } d.geometry.attributes.position.needsUpdate = true; d.material.opacity = 0.55 + 0.25 * Math.sin(t * 1.3 + seed); });
      stars.material.opacity = 0.55 + 0.25 * Math.sin(t * 0.9);
      if (!sp.world) { key.intensity = 150 * (look.keyBoost ?? 1); key.color.set('#FFE2B0'); key.angle = 0.5; key.position.set(-4.5, 7, 6); key.target.position.set(0, 0.4, 0); hemi.intensity = 0.35; hemi.color.set('#6F83C8'); }
      const dist = sp.world ? cam.position.distanceTo(new THREE.Vector3(...(sp.focus || [0, 1.1, 0]))) : cam.position.distanceTo(new THREE.Vector3(x, y + 0.4, 0));
      E.render(scene, cam, { bloom: 0.38, bloomThreshold: 0.92, focus: dist, aperture: sp.world ? 0.00022 : 0.00055, maxblur: 0.0085, exposure: look.exposure ?? wlook.exposure ?? 1.0, vignette: 0.5, grain: 0.03, sat: 1.05, warm: 0.0, t: Math.floor(t * 24) / 24 });
    },
    /** project a hero-local point to 1080x1920 screen px */
    project(v) { const w = v.clone(); heroHost.localToWorld(w); w.project(cam); return [(w.x * 0.5 + 0.5) * 1080, (1 - (w.y * 0.5 + 0.5)) * 1920]; },
  };
  return S;
}
