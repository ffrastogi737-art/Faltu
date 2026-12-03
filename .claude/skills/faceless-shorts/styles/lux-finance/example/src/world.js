// lux-finance story world: premium 3D scenes for founder / money stories (owner 3 Dec 2026: "cinematic 3D explainer, characters explain step by step,
// real 3D world, camera moves through the scene, gold, marble, dark glass, warm light"). No outlines, no cartoon: matte mannequin people (no faces),
// PBR materials, warm lamps. Exports: makePerson(look), buildSet(type, era), makeProp(spec), makeCar(spec).
import * as THREE from 'three';
import { rnd } from './core/lib.js';

const TAU = Math.PI * 2;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0, ...o });
const GOLD = () => mat('#E2B24A', { metalness: 1, roughness: 0.3, envMapIntensity: 1.0 });
function tex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
const lazy = (f) => { let v; return () => (v ??= f()); };
const windows = lazy(() => tex(128, 256, (g, w, h) => { g.fillStyle = '#05070D'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { const r = Math.random(); if (r < 0.45) { g.fillStyle = r < 0.3 ? '#FFD58A' : '#FFF0C8'; g.fillRect(x, y, 9, 10); } } }));
const marble = lazy(() => tex(512, 512, (g, w, h) => { g.fillStyle = '#D9D4C8'; g.fillRect(0, 0, w, h); g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(90,86,80,${0.12 + Math.random() * 0.25})`; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (Math.random() - 0.4) * 90; y += (Math.random() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(212,175,55,0.55)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [6, 6]));
const brick = lazy(() => tex(256, 256, (g, w, h) => { g.fillStyle = '#6A3B2C'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = `hsl(${12 + Math.random() * 8},38%,${22 + Math.random() * 10}%)`; g.fillRect(x + 1, y + 1, 30, 14); } }, [2, 2]));
const asphalt = lazy(() => tex(256, 256, (g, w, h) => { g.fillStyle = '#12141A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, [14, 2]));
function signTex(text, o = {}) { return tex(1024, 256, (g, w, h) => { g.fillStyle = o.bg || '#0B0F1E'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D4AF37'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = o.fg || '#F3D98B'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 110; g.font = `800 ${s}px Playfair, serif`; while (g.measureText(text).width > w - 90) { s -= 6; g.font = `800 ${s}px Playfair, serif`; } g.fillText(text, w / 2, h / 2 + 6); }); }
function docTex(lines = 9) { return tex(256, 360, (g, w, h) => { g.fillStyle = '#F3EEE0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2A2A30'; g.fillRect(40, 34, 120, 10); for (let i = 0; i < lines; i++) { g.fillStyle = 'rgba(40,40,50,0.55)'; g.fillRect(40, 70 + i * 26, 176 - (i % 3) * 20, 6); } g.strokeStyle = '#B8892C'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20); }); }

// ---------- people: matte mannequins, 1.78 m, faceless, suit + accent ----------
const cap = (r, len, m) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), m); o.castShadow = true; return o; };
export function makePerson(o = {}) {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root); root.position.y = 0.025; root.scale.setScalar((o.h || 1.78) / 1.82);
  const fem = !!o.female, suit = mat(o.suit || '#151C32', { roughness: 0.55 }), shirt = mat(o.shirt || '#EDE6D3', { roughness: 0.7 }), skin = mat(o.skin || '#C9AE94', { roughness: 0.7 }), hair = mat(o.hair || '#1A130E', { roughness: 0.45 }), acc = o.accent === false ? shirt : GOLD();
  if (o.accent && o.accent !== true) acc.color.set(o.accent);
  const legs = [-1, 1].map((sx) => { const p = new THREE.Group(); p.position.set(sx * 0.09, 0.945, 0); root.add(p); const l = cap(0.07, 0.7, fem ? mat('#1A1A22') : suit); l.position.y = -0.46; p.add(l); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.28), mat('#0B0B0F', { roughness: 0.3, metalness: 0.3 })); sh.position.set(0, -0.905, 0.05); sh.castShadow = true; p.add(sh); return p; });
  const upper = new THREE.Group(); upper.position.y = 0.945; root.add(upper);             // torso, arms and head lean together
  const torso = cap(0.15, 0.28, suit); torso.scale.set(1.3, 1, 0.8); torso.position.y = 0.3; upper.add(torso);
  if (!fem) { const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.24, 28), suit); tail.position.y = 0.0; tail.scale.z = 0.78; tail.castShadow = true; upper.add(tail); }
  else { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.3, 0.5, 30), suit); sk.position.y = -0.03; sk.castShadow = true; upper.add(sk); }
  [-1, 1].forEach((sx) => { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 14), suit); sh.position.set(sx * 0.225, 0.5, 0); upper.add(sh); });
  const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.3, 0.01), shirt); lapel.position.set(0, 0.4, 0.118); upper.add(lapel);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.012), acc); tie.position.set(0, 0.38, 0.126); upper.add(tie);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.12, 16), skin); neck.position.y = 0.62; upper.add(neck);
  const head = new THREE.Group(); head.position.y = 0.76; upper.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 24), skin); skull.scale.set(0.88, 1.12, 0.98); skull.castShadow = true; head.add(skull);
  const cap_ = new THREE.Mesh(new THREE.SphereGeometry(0.122, 32, 24, 0, TAU, 0, Math.PI * 0.56), hair); cap_.scale.set(0.9, 1.14, 1.0); cap_.position.set(0, 0.01, -0.01); head.add(cap_);
  if (fem) { const lh = cap(0.095, 0.22, hair); lh.position.set(0, -0.1, -0.07); head.add(lh); }
  if (o.hat) { const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.08, 24), mat(o.hat, { roughness: 0.6 })); hat.position.y = 0.12; const br = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.012, 28), mat(o.hat, { roughness: 0.6 })); br.position.y = 0.08; head.add(hat, br); }
  const arms = [-1, 1].map((sx) => { const p = new THREE.Group(); p.position.set(sx * 0.235, 0.5, 0); upper.add(p); const a = cap(0.045, 0.5, suit); a.position.y = -0.3; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), skin); h.position.y = -0.6; p.add(h); const hand = new THREE.Group(); hand.position.y = -0.62; p.add(hand); p.userData.hand = hand; return p; });
  g.userData = { legs, arms, upper, head, hand: arms[1].userData.hand, lhand: arms[0].userData.hand };
  /** pose at time t: stand walk point hold cheer sad give think talk reach work */
  g.userData.pose = (name, t) => {
    const sw = Math.sin(t * 6.2), br = Math.sin(t * 1.6) * 0.01;
    legs.forEach((l) => (l.rotation.x = 0)); arms.forEach((a) => a.rotation.set(0, 0, 0)); upper.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); upper.position.y = 0.945 + br;
    if (name === 'walk') { legs[0].rotation.x = sw * 0.5; legs[1].rotation.x = -sw * 0.5; arms[0].rotation.x = -sw * 0.4; arms[1].rotation.x = sw * 0.4; upper.position.y = 0.945 + Math.abs(sw) * 0.02; }
    else if (name === 'point') { arms[1].rotation.set(-1.5, 0, -0.12); arms[0].rotation.x = 0.06; head.rotation.y = -0.15; }
    else if (name === 'hold') { arms[0].rotation.set(-0.95, 0, 0.18); arms[1].rotation.set(-0.95, 0, -0.18); }
    else if (name === 'give') { arms[1].rotation.set(-1.25, 0, -0.12); arms[0].rotation.x = 0.05; }
    else if (name === 'reach') { upper.rotation.x = 0.12; arms[0].rotation.set(-1.15 + Math.sin(t * 2) * 0.05, 0, 0.12); arms[1].rotation.set(-1.25 + Math.sin(t * 2.2) * 0.05, 0, -0.12); }
    else if (name === 'work') { const s2 = Math.sin(t * 3.6); upper.rotation.x = 0.1 + s2 * 0.05; arms[0].rotation.set(-0.9 + s2 * 0.4, 0, 0.1); arms[1].rotation.set(-0.9 - s2 * 0.4, 0, -0.1); }
    else if (name === 'cheer') { const w2 = Math.sin(t * 7) * 0.12; arms[0].rotation.set(-2.7 + w2, 0, 0.25); arms[1].rotation.set(-2.7 - w2, 0, -0.25); head.rotation.x = -0.12; }
    else if (name === 'sad') { upper.rotation.x = 0.14; head.rotation.x = 0.4; arms[0].rotation.set(0.12, 0, 0.1); arms[1].rotation.set(0.12, 0, -0.1); }
    else if (name === 'think') { arms[1].rotation.set(-2.1, 0, -0.3); arms[0].rotation.set(-0.3, 0, 0.1); head.rotation.set(0.1, 0.2, 0); }
    else if (name === 'talk') { arms[1].rotation.set(-0.9 + Math.sin(t * 3.1) * 0.25, 0, -0.2); arms[0].rotation.set(-0.5 + Math.sin(t * 2.3) * 0.2, 0, 0.2); head.rotation.y = Math.sin(t * 1.3) * 0.12; }
    else { arms[0].rotation.z = 0.05; arms[1].rotation.z = -0.05; }
  };
  return g;
}

// ---------- cars: dark luxury bodies, headlights; vintage = tall rounded cabin ----------
export function makeCar(o = {}) {
  const g = new THREE.Group(), body = mat(o.col || '#0E0F14', { metalness: 0.8, roughness: 0.22, envMapIntensity: 0.9 }), glass = mat('#0A0E18', { metalness: 0.9, roughness: 0.1 });
  const vint = !!o.vintage, len = vint ? 2.1 : 2.3;
  const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.42, 0.95), body); b.position.y = 0.46; b.castShadow = true; g.add(b);
  const c = vint ? new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), glass) : new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.36, 0.84), glass); if (vint) c.scale.set(1.15, 0.85, 0.82); c.position.set(vint ? -0.1 : -0.1, vint ? 0.95 : 0.85, 0); c.castShadow = true; g.add(c);
  [[0.75, 0.46], [-0.75, 0.46]].forEach(([x], i) => [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 20), mat('#050507', { roughness: 0.5 })); w.rotation.x = Math.PI / 2; w.position.set(x * (len / 1.7), 0.22, s * 0.46); g.add(w); }));
  [-1, 1].forEach((s) => { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.22), new THREE.MeshBasicMaterial({ color: '#FFF1C8' })); hl.position.set(len / 2, 0.5, s * 0.3); g.add(hl); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.2), new THREE.MeshBasicMaterial({ color: '#FF3B2E' })); tl.position.set(-len / 2, 0.5, s * 0.3); g.add(tl); });
  return g;
}

// ---------- props ----------
export function makeProp(p) {
  const g = new THREE.Group();
  if (p.kind === 'shop') {      // storefront facing +z: brick body, lit window, door, awning, gold-framed sign
    const w = p.w || 4.2, h = p.h || 3.2, d = 3;
    const bm = mat('#FFFFFF', { map: brick(), roughness: 0.85 }); bm.color.set(p.col || '#B88870');
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bm); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
    const winMat = new THREE.MeshBasicMaterial({ color: p.lit === false ? '#2A2A30' : '#FFD18A' }); const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.56, h * 0.42), winMat); win.position.set(-w * 0.12, h * 0.38, d / 2 + 0.01); g.add(win);
    for (let i = 1; i < 3; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, h * 0.42, 0.03), GOLD()); bar.position.set(-w * 0.12 - w * 0.28 + i * w * 0.187, h * 0.38, d / 2 + 0.02); g.add(bar); }
    const hinge = new THREE.Group(); hinge.position.set(w * 0.33 - w * 0.1, 0, d / 2 + 0.03); const door = new THREE.Mesh(new THREE.BoxGeometry(w * 0.2, h * 0.6, 0.06), mat('#1A0F0B', { roughness: 0.5 })); door.position.set(w * 0.1, h * 0.3, 0); hinge.add(door); g.add(hinge); const inside = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.2, h * 0.6), new THREE.MeshBasicMaterial({ color: '#FFC57A' })); inside.position.set(w * 0.33, h * 0.3, d / 2 + 0.02); g.add(inside); g.userData.hinge = hinge; g.userData.winMat = winMat; g.userData.inside = inside; g.userData.dw = w;
    const aw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.06, 0.8), mat(p.awning || '#7A1F27', { roughness: 0.8 })); aw.position.set(0, h * 0.66, d / 2 + 0.38); aw.rotation.x = 0.28; aw.castShadow = true; g.add(aw);
    const pl = new THREE.PointLight('#FFB866', p.lit === false ? 0 : 7, 8, 1.5); pl.position.set(0, 1.3, d / 2 + 1.3); g.add(pl); g.userData.pl = pl;
    if (p.text) { const sgm = new THREE.MeshBasicMaterial({ map: signTex(p.text), toneMapped: false, color: p.lit === false ? '#555555' : '#FFFFFF' }); g.userData.signMat = sgm; const sg = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.82, w * 0.82 / 4), sgm); sg.position.set(0, h * 0.85, d / 2 + 0.03); g.add(sg); }
  } else if (p.kind === 'tower') {
    const w = p.w || 2.4, h = p.h || 12, m = new THREE.MeshStandardMaterial({ color: '#0B1020', metalness: 0.9, roughness: 0.12, emissive: '#FFFFFF', emissiveMap: windows().clone(), emissiveIntensity: 0.38, envMapIntensity: 1.1 }); m.emissiveMap.repeat.set(w * 0.3, h * 0.1); m.emissiveMap.wrapS = m.emissiveMap.wrapT = THREE.RepeatWrapping; m.emissiveMap.offset.set(rnd(w * 7), rnd(h)); m.emissiveMap.needsUpdate = true;
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); t.position.y = h / 2; g.add(t); const cr = new THREE.Mesh(new THREE.BoxGeometry(w * 1.04, 0.12, w * 1.04), GOLD()); cr.position.y = h; g.add(cr);
  } else if (p.kind === 'desk') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.0), mat('#2B1A12', { roughness: 0.3, metalness: 0.1 })); top.position.y = 0.76; top.castShadow = top.receiveShadow = true; g.add(top);
    [-1, 1].forEach((s) => { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.9), mat('#1E120C', { roughness: 0.4 })); lg.position.set(s * 1.0, 0.37, 0); g.add(lg); });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.02, 1.02), GOLD()); trim.position.y = 0.8; g.add(trim);
    const lamp = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.03, 20), GOLD()), stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 10), GOLD()), shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.14, 24, 1, true), mat('#0E5A3F', { side: THREE.DoubleSide, roughness: 0.4, emissive: '#2B7A55', emissiveIntensity: 0.4 })); stem.position.y = 0.2; shade.position.y = 0.4; lamp.add(base, stem, shade); lamp.position.set(-0.8, 0.8, -0.2); g.add(lamp);
    const pl = new THREE.PointLight('#FFC77A', 2.2, 5, 1.6); pl.position.set(-0.8, 1.35, -0.1); g.add(pl);
  } else if (p.kind === 'lease') {   // a loose document on a surface or held up
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.004, 0.42), new THREE.MeshStandardMaterial({ map: docTex(), roughness: 0.9, color: '#A8A396' })); d.castShadow = true; g.add(d);
  } else if (p.kind === 'keys') {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 8, 20), GOLD()); r.position.y = 0.0; g.add(r);
    for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, 0.006), GOLD()); k.position.set((i - 1) * 0.03, -0.08, 0); k.rotation.z = (i - 1) * 0.25; g.add(k); }
  } else if (p.kind === 'briefcase') {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.12), mat('#2A1C14', { roughness: 0.35 })); b.castShadow = true; g.add(b); [-1, 1].forEach((s) => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.02), GOLD()); c.position.set(s * 0.1, 0.08, 0.07); g.add(c); });
  } else if (p.kind === 'sign') {   // a free-standing gold-framed board
    const s = new THREE.Mesh(new THREE.PlaneGeometry(p.w || 2.4, (p.w || 2.4) / 4), new THREE.MeshBasicMaterial({ map: signTex(p.text || '', p), toneMapped: false })); s.position.y = p.y || 2.2; g.add(s);
  } else if (p.kind === 'crate') {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.38), mat('#8A5A2C', { roughness: 0.7 })); c.position.y = 0.18; c.castShadow = true; g.add(c); [-1, 1].forEach((s) => { const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.37, 0.39), GOLD()); st.position.set(s * 0.14, 0.18, 0); g.add(st); });
  } else if (p.kind === 'coins') {
    const prof = [[0, 0.036], [0.36, 0.036], [0.4, 0.05], [0.47, 0.05], [0.5, 0.036], [0.5, -0.036], [0.47, -0.05], [0.4, -0.05], [0.36, -0.036], [0, -0.036]].map(([x, y]) => new THREE.Vector2(x, y)), geo = new THREE.LatheGeometry(prof, 48), m = GOLD();
    for (let j = 0; j < (p.n || 3); j++) for (let i = 0; i < 6 + j * 3; i++) { const c = new THREE.Mesh(geo, m); c.scale.setScalar(0.34); c.position.set((j - 1) * 0.42, 0.02 + i * 0.037, 0); c.rotation.y = rnd(i + j) * TAU; c.castShadow = true; g.add(c); }
  }
  return g;
}

// ---------- sets: street (era town | city) and office ----------
const LOOK = { town: ['#6A3B2C', '#3D3A48', '#7A5A34', '#4A2F3A', '#2F4A44', '#5E4430'], city: ['#0B1020'] };
export function buildSet(type, era = 'town') {
  const g = new THREE.Group(), cars = [], walkers = [], lamps = [];
  if (type === 'office') {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat('#FFFFFF', { map: marble(), roughness: 0.22, metalness: 0.05, envMapIntensity: 0.25, color: '#9A968C' })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.3), mat('#0D1226', { roughness: 0.5, metalness: 0.3 })); wall.position.set(0, 3, -5); g.add(wall);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), new THREE.MeshBasicMaterial({ map: windows(), toneMapped: false })); win.material.map = windows().clone(); win.material.map.repeat.set(4, 1.4); win.material.map.wrapS = win.material.map.wrapT = THREE.RepeatWrapping; win.material.map.needsUpdate = true; win.position.set(0, 3.0, -4.82); g.add(win);
    for (let i = -3; i <= 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.7, 0.08), GOLD()); f.position.set(i * 1.2, 3.0, -4.78); g.add(f); }
    [[-1, 1], [1, 1]].forEach(([s]) => { const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), mat('#14182C', { roughness: 0.3, metalness: 0.5 })); col.position.set(s * 4.4, 3, -4.5); g.add(col); });
    const desk = makeProp({ kind: 'desk' }); desk.position.set(0, 0, -2.4); g.add(desk);
    return { group: g, cars, walkers, update() {} };
  }
  // street: road along x behind the cast, near sidewalk at z ~ 0, far buildings at z -9..-14
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), mat('#0D0F16', { roughness: 0.5 })); ground.rotation.x = -Math.PI / 2; ground.position.z = -8; ground.receiveShadow = true; g.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(70, 4.6), mat('#FFFFFF', { map: asphalt(), roughness: 0.35, metalness: 0.15, envMapIntensity: 0.5 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.005, -4.2); road.receiveShadow = true; g.add(road);
  for (let i = -14; i < 14; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.1), new THREE.MeshBasicMaterial({ color: '#C9B16A' })); d.rotation.x = -Math.PI / 2; d.position.set(i * 2.4, 0.012, -4.2); g.add(d); }
  [[-1.4, 1.2], [-7.6, 1.8]].forEach(([z, w]) => { const sw = new THREE.Mesh(new THREE.PlaneGeometry(70, w), mat('#1B1D28', { roughness: 0.3, metalness: 0.2, envMapIntensity: 0.6 })); sw.rotation.x = -Math.PI / 2; sw.position.set(0, 0.015, z); sw.receiveShadow = true; g.add(sw); const kb = new THREE.Mesh(new THREE.BoxGeometry(70, 0.05, 0.06), GOLD()); kb.position.set(0, 0.03, z + (z > -5 ? -w / 2 : w / 2)); g.add(kb); });
  const city = era === 'city'; let x = -17;
  for (let i = 0; x < 17; i++) {
    const w = city ? 2.2 + rnd(i * 3) * 1.6 : 3.2 + rnd(i * 5) * 1.0, h = city ? 7 + rnd(i * 7) * 13 : 2.6 + rnd(i * 11) * 1.4;
    const b = makeProp(city ? { kind: 'tower', w, h } : { kind: 'shop', w, h, col: LOOK.town[i % LOOK.town.length], awning: ['#7A1F27', '#1F4D3A', '#26324F'][i % 3], lit: rnd(i) > 0.2 });
    b.position.set(x + w / 2, 0, city ? -10.5 - rnd(i * 9) * 3 : -10.6); g.add(b); x += w + (city ? 0.5 : 0.25);
  }
  if (city) { for (let i = 0; i < 9; i++) { const t = makeProp({ kind: 'tower', w: 3 + rnd(i) * 2, h: 14 + rnd(i * 4) * 18 }); t.position.set(-18 + i * 4.5, 0, -22 - rnd(i * 6) * 6); g.add(t); } }
  for (let i = -5; i <= 5; i++) {   // lamp posts on the near sidewalk edge: warm glow heads
    const p = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 3.4, 10), mat('#14151C', { metalness: 0.8, roughness: 0.3 })); pole.position.y = 1.7; const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), new THREE.MeshBasicMaterial({ color: '#FFE0A8' })); head.position.y = 3.45; p.add(pole, head); p.position.set(i * 3.6, 0, -6.9); g.add(p); lamps.push(p);
  }
  for (let i = 0; i < (city ? 5 : 3); i++) { const c = makeCar({ col: city ? ['#0E0F14', '#6B1E24', '#C9A24A', '#1A2342', '#E9E4D6'][i % 5] : ['#1A1A1E', '#5A1E22', '#26324F'][i % 3], vintage: !city }); c.userData = { x0: -16 + i * 7, v: (city ? 2.6 : 1.5) * (i % 2 ? -1 : 1), z: i % 2 ? -3.6 : -5.0 }; c.rotation.y = c.userData.v > 0 ? 0 : Math.PI; g.add(c); cars.push(c); }
  for (let i = 0; i < (city ? 7 : 4); i++) { const p = makePerson({ suit: ['#23262F', '#3A3345', '#1D2A3A', '#40362E'][i % 4], shirt: '#CFC7B4', female: i % 3 === 1, accent: false, hair: ['#1A130E', '#3A2A1C', '#0E0E10'][i % 3] }); p.userData.walk = { x0: -10 + i * 3.1, v: (0.55 + rnd(i) * 0.4) * (i % 2 ? -1 : 1), z: -7.6 }; p.rotation.y = p.userData.walk.v > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(p); walkers.push(p); }
  const update = (t) => {
    cars.forEach((c) => { const u = c.userData; c.position.set(((u.x0 + t * u.v + 18) % 36 + 36) % 36 - 18, 0, u.z); });
    walkers.forEach((p) => { const w = p.userData.walk; p.position.set(((w.x0 + t * w.v + 18) % 36 + 36) % 36 - 18, 0, w.z); p.userData.pose('walk', t + w.x0); });
  };
  return { group: g, cars, walkers, update };
}
