// The Ashfall Observatory v1.0.0 — a volcano at dusk, ash on the wind.
import * as THREE from 'three';
import * as P from './physics.js?v=1.0.0';

const $ = (id) => document.getElementById(id);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const DIRS = { '1,0': 'east', '-1,0': 'west', '0,1': 'south', '0,-1': 'north' };
const dirName = (d) => DIRS[d.join(',')] || '';
const oppName = (d) => DIRS[[-d[0], -d[1]].join(',')] || '';
const readingLabel = (r) => r.exact !== undefined ? String(r.exact)
  : (r.band[0] === r.band[1] ? String(r.band[0]) : r.band.join('\u2013'));
const params = new URLSearchParams(location.search);
const unlockAll = params.has('unlock');

// ---------- save / settings ----------
const save = JSON.parse(localStorage.getItem('ashfall-save') || '{"ranks":{},"unlocked":1}');
const settings = JSON.parse(localStorage.getItem('ashfall-settings') || '{"sound":true,"shake":true,"flash":false}');
function persist() {
  localStorage.setItem('ashfall-save', JSON.stringify(save));
  localStorage.setItem('ashfall-settings', JSON.stringify(settings));
}

// ---------- audio ----------
let audio = null;
function tone(freq, dur = 0.15, type = 'sine', gain = 0.12, slide = 0) {
  if (!settings.sound) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const t = audio.currentTime;
  const osc = audio.createOscillator(); const g = audio.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(audio.destination); osc.start(t); osc.stop(t + dur);
}
const sfx = {
  hover: () => tone(880, 0.05, 'sine', 0.03),
  plant: (d) => { tone(180, 0.12, 'triangle', 0.16, -60); tone(1180 - d * 90, 0.35, 'sine', 0.10); },
  deny: () => tone(140, 0.18, 'square', 0.06, -40),
  drill: () => tone(90, 0.7, 'sawtooth', 0.10, 160),
  miss: () => tone(220, 0.4, 'triangle', 0.12, -140),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'sine', 0.12), i * 130)),
};

// ---------- renderer / scene ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x8a6a5c, 34, 92);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
const camBase = new THREE.Vector3(0, 7.6, 10.6);
const camPos = new THREE.Vector3(0, 8.5, 17);
const camLook = new THREE.Vector3(-2, 2.4, -8);
let trauma = 0;

const hemi = new THREE.HemisphereLight(0xffe0bc, 0x40343e, 0.95);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb37a, 2.15);
sun.position.set(-14, 16, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
scene.add(sun);
const emberLight = new THREE.PointLight(0xff6a33, 12, 26, 1.8);
emberLight.position.set(0, 3, -9);
scene.add(emberLight);
const rim = new THREE.DirectionalLight(0x93a7cc, 0.75);
rim.position.set(14, 9, -12);
scene.add(rim);
const lanternLight = new THREE.PointLight(0xffc36b, 7, 15, 1.9);
lanternLight.position.set(0, 2.2, 6.5);
scene.add(lanternLight);

function canvasTexture(draw, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const basaltTex = canvasTexture((g, s) => {
  g.fillStyle = '#5d5258'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) {
    const v = 66 + rnd() * 52;
    g.fillStyle = `rgb(${v + 12},${v},${v + 8})`;
    g.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 5, 2 + rnd() * 5);
  }
  for (let i = 0; i < 46; i++) { // wind-blown ash dusting
    g.fillStyle = `rgba(216,198,168,${0.05 + rnd() * 0.10})`;
    g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 14 + rnd() * 42, 5 + rnd() * 13, rnd() * 0.7 - 0.35, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = 'rgba(20,14,18,.55)'; g.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    g.beginPath(); let x = rnd() * s, y = rnd() * s; g.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += (rnd() - .5) * 70; y += (rnd() - .5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
});
const ashTex = canvasTexture((g, s) => {
  g.fillStyle = '#a08d7c'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 3200; i++) {
    const v = 128 + rnd() * 58;
    g.fillStyle = `rgb(${v + 14},${v},${v - 16})`;
    g.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 4, 2 + rnd() * 4);
  }
  for (let i = 0; i < 60; i++) { // soft drifts + darker cinder patches
    const pale = rnd() > 0.45;
    g.fillStyle = pale ? `rgba(228,212,184,${0.06 + rnd() * 0.09})` : `rgba(84,66,60,${0.05 + rnd() * 0.08})`;
    g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 18 + rnd() * 55, 6 + rnd() * 16, rnd() * 0.6 - 0.3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = 'rgba(232,216,190,.13)'; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { // wind streaks
    const y = rnd() * s; g.beginPath(); g.moveTo(rnd() * s * 0.5, y);
    g.quadraticCurveTo(s * 0.55, y - 6 + rnd() * 12, s, y - 3 + rnd() * 6); g.stroke();
  }
});
ashTex.repeat.set(10, 10);

const MAT = {
  basalt: new THREE.MeshStandardMaterial({ map: basaltTex, roughness: .92 }),
  basaltDark: new THREE.MeshStandardMaterial({ color: 0x37303c, roughness: .95 }),
  ash: new THREE.MeshStandardMaterial({ map: ashTex, roughness: 1, color: 0xb8a58e }),
  ashPale: new THREE.MeshStandardMaterial({ map: ashTex, roughness: 1, color: 0xc9b294 }),
  ridge: new THREE.MeshStandardMaterial({ color: 0x4a3a44, roughness: 1 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc9973f, metalness: .85, roughness: .32 }),
  brassDark: new THREE.MeshStandardMaterial({ color: 0x8a6428, metalness: .8, roughness: .45 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x2e2a30, metalness: .6, roughness: .55 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: .9 }),
  lava: new THREE.MeshStandardMaterial({ color: 0xe84e1e, emissive: 0xd63c00, emissiveIntensity: 1.55, roughness: .6 }),
  pine: new THREE.MeshStandardMaterial({ color: 0x2e4a36, roughness: 1 }),
  parchment: new THREE.MeshStandardMaterial({ color: 0xefe3cb, roughness: .85 }),
};

// sky dome with dusk gradient
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(90, 24, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x2b1d2e) }, horizon: { value: new THREE.Color(0xd9764a) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 horizon;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){ vec3 d = normalize(vP);
        float h = clamp(d.y * 1.6 + 0.22, 0.0, 1.0);
        vec3 col = mix(horizon, top, pow(h, 0.75));
        float sun = pow(max(dot(normalize(d.xz), normalize(vec2(-0.5,-0.86))), 0.0), 5.0) * (1.0 - h);
        col += vec3(0.62, 0.26, 0.07) * sun;
        float star = step(0.9985, hash(floor(d * 160.0))) * smoothstep(0.35, 0.8, h);
        col += vec3(0.9, 0.85, 0.75) * star * 0.8;
        gl_FragColor = vec4(col, 1.0); }`,
  }),
);
scene.add(sky);

// ground apron
const ground = new THREE.Mesh(new THREE.CircleGeometry(64, 48), MAT.ash);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.62;
ground.receiveShadow = true;
scene.add(ground);

// volcano cone + smoke
const volcano = new THREE.Group();
const cone = new THREE.Mesh(new THREE.ConeGeometry(11, 13, 36, 5),
  new THREE.MeshStandardMaterial({ map: basaltTex, color: 0x9a8a90, roughness: 1 }));
cone.position.y = 5.4; cone.castShadow = true;
volcano.add(cone);
const crater = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.4, 1.1, 24), MAT.basalt);
crater.position.y = 11.6; volcano.add(crater);
const craterGlow = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), MAT.lava);
craterGlow.rotation.x = -Math.PI / 2; craterGlow.position.y = 12.16;
volcano.add(craterGlow);
const ashCap = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.85, 8, 28), MAT.ashPale);
ashCap.rotation.x = Math.PI / 2; ashCap.position.y = 11.15; ashCap.scale.z = 0.55;
volcano.add(ashCap);
for (let i = 0; i < 6; i++) {
  // lava gullies on the camera slope: dark channel, tapered ember core
  const a = Math.PI * (0.18 + i * 0.13);
  const dirx = Math.cos(a), dirz = Math.sin(a);
  const chan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.62, 8.6, 7),
    new THREE.MeshStandardMaterial({ color: 0x2c2126, roughness: 1 }));
  chan.scale.z = 0.4;
  chan.position.set(dirx * 5.4, 6.2, dirz * 5.4);
  chan.rotation.z = dirx * 0.70; chan.rotation.x = -dirz * 0.70;
  volcano.add(chan);
  const flow = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.30, 8.2, 7), MAT.lava);
  flow.scale.z = 0.35;
  flow.position.set(dirx * 5.55, 6.25, dirz * 5.55);
  flow.rotation.z = dirx * 0.70; flow.rotation.x = -dirz * 0.70;
  volcano.add(flow);
}
volcano.position.set(-7.5, -0.6, -29);
volcano.scale.setScalar(1.04);
scene.add(volcano);

const smoke = [];
const smokeMat = new THREE.MeshStandardMaterial({ color: 0x9a8d90, transparent: true, opacity: 0.34, roughness: 1 });
for (let i = 0; i < 14; i++) {
  const puff = new THREE.Mesh(new THREE.SphereGeometry(1.1 + rnd() * 1.5, 10, 8), smokeMat);
  puff.userData.t = rnd();
  scene.add(puff); smoke.push(puff);
}

// observatory hut + telescope silhouette
const hut = new THREE.Group();
const hutBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 2.1, 10), MAT.basalt);
hutBase.position.y = 1.05; hutBase.castShadow = true; hut.add(hutBase);
const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.2, 10),
  new THREE.MeshStandardMaterial({ color: 0x4e3428, roughness: .95 }));
hutRoof.position.y = 2.7; hutRoof.castShadow = true; hut.add(hutRoof);
const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 2.3, 10), MAT.brass);
scope.position.set(0.5, 3.1, 0); scope.rotation.z = -0.85; hut.add(scope);
const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8),
  new THREE.MeshStandardMaterial({ color: 0xffc36b, emissive: 0xff9a33, emissiveIntensity: 2.4 }));
lamp.position.set(1.35, 1.6, 0.7); hut.add(lamp);
const hutWindow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.08),
  new THREE.MeshStandardMaterial({ color: 0xffc36b, emissive: 0xff9a33, emissiveIntensity: 2.0 }));
hutWindow.position.set(-0.7, 1.35, 1.42); hut.add(hutWindow);
const hutDoor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.08), MAT.wood);
hutDoor.position.set(0.55, 0.95, 1.5); hut.add(hutDoor);
hut.position.set(10.9, -0.6, -9.6);
hut.rotation.y = -0.5;
hut.scale.setScalar(1.12);
scene.add(hut);

// pines + rocks ring
for (let i = 0; i < 26; i++) {
  const a = rnd() * Math.PI * 2;
  const r = 20 + rnd() * 13;
  const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.72 - 3;
  if (z > 9) continue;
  const pine = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.1, 6), MAT.wood);
  trunk.position.y = 0.55; pine.add(trunk);
  for (let j = 0; j < 3; j++) {
    const tier = new THREE.Mesh(new THREE.ConeGeometry(1.15 - j * 0.3, 1.7, 8), MAT.pine);
    tier.position.y = 1.5 + j * 0.95; tier.castShadow = true; pine.add(tier);
  }
  pine.position.set(x, -0.6, z);
  pine.scale.setScalar(0.8 + rnd() * 0.7);
  scene.add(pine);
}
for (let i = 0; i < 30; i++) {
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + rnd() * 0.55, 0), MAT.basaltDark);
  const a = rnd() * Math.PI * 2, r = 9.5 + rnd() * 15;
  rock.position.set(Math.cos(a) * r, -0.45, Math.sin(a) * r * 0.7 - 2);
  rock.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
  rock.castShadow = true;
  scene.add(rock);
}

// ash drifts, basalt columns, distant ridges — layered depth
for (let i = 0; i < 30; i++) {
  const drift = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), MAT.ashPale);
  const a = rnd() * Math.PI * 2, r = 10 + rnd() * 22;
  drift.position.set(Math.cos(a) * r, -0.88, Math.sin(a) * r * 0.72 - 3);
  drift.scale.set(2.2 + rnd() * 3.6, 0.22 + rnd() * 0.2, 1.1 + rnd() * 1.6);
  drift.rotation.y = rnd() * Math.PI;
  drift.receiveShadow = true;
  scene.add(drift);
}
for (const side of [-1, 1]) {
  for (let i = 0; i < 7; i++) { // column clusters framing the field
    const hgt = 1.1 + rnd() * 2.6;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.34 + rnd() * 0.22, 0.42 + rnd() * 0.22, hgt, 6), MAT.basalt);
    col.position.set(side * (10.5 + rnd() * 3.4), hgt / 2 - 0.62, 3.5 - i * 2.1 - rnd() * 1.4);
    col.rotation.set((rnd() - .5) * 0.14, rnd() * 3, (rnd() - .5) * 0.14);
    col.castShadow = true; col.receiveShadow = true;
    scene.add(col);
  }
}
for (let i = 0; i < 6; i++) {
  const ridge = new THREE.Mesh(new THREE.ConeGeometry(13 + rnd() * 9, 6 + rnd() * 5, 7), MAT.ridge);
  ridge.position.set(-42 + i * 16 + rnd() * 6, 1.2, -44 - rnd() * 8);
  ridge.scale.z = 0.45;
  scene.add(ridge);
}
for (const side of [-1, 1]) { // lantern posts flanking the survey ground
  const post = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.3, 7), MAT.wood);
  pole.position.y = 1.15; pole.castShadow = true; post.add(pole);
  const cage = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.34), MAT.iron);
  cage.position.y = 2.45; post.add(cage);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffc36b, emissive: 0xff9a33, emissiveIntensity: 2.6 }));
  flame.position.y = 2.45; flame.name = 'lantern-flame'; post.add(flame);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 4), MAT.brassDark);
  cap.position.y = 2.8; cap.rotation.y = Math.PI / 4; post.add(cap);
  post.position.set(side * 7.7, -0.6, 3.1);
  scene.add(post);
}

// falling ash
const ASH_N = 700;
const ashPos = new Float32Array(ASH_N * 3);
for (let i = 0; i < ASH_N; i++) {
  ashPos[i * 3] = (rnd() - .5) * 44;
  ashPos[i * 3 + 1] = rnd() * 18;
  ashPos[i * 3 + 2] = (rnd() - .5) * 34;
}
const ashGeo = new THREE.BufferGeometry();
ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPos, 3));
const ashFall = new THREE.Points(ashGeo, new THREE.PointsMaterial({
  color: 0xe8dcc8, size: 0.07, transparent: true, opacity: 0.6,
}));
scene.add(ashFall);

// eruption particles (pooled)
const ERUPT_N = 420;
const eruptPos = new Float32Array(ERUPT_N * 3);
const eruptVel = new Float32Array(ERUPT_N * 3);
const eruptGeo = new THREE.BufferGeometry();
eruptGeo.setAttribute('position', new THREE.BufferAttribute(eruptPos, 3));
const eruption = new THREE.Points(eruptGeo, new THREE.PointsMaterial({
  color: 0xffa03c, size: 0.22, transparent: true, opacity: 0.95,
}));
eruption.visible = false;
scene.add(eruption);
let eruptT = 99;
function fireEruption(x, z) {
  eruptT = 0; eruption.visible = true;
  for (let i = 0; i < ERUPT_N; i++) {
    eruptPos.set([x, 0.4, z], i * 3);
    const a = rnd() * Math.PI * 2, sp = 0.6 + rnd() * 2.6;
    eruptVel.set([Math.cos(a) * sp, 4.5 + rnd() * 5.5, Math.sin(a) * sp], i * 3);
  }
  eruptGeo.attributes.position.needsUpdate = true;
}

// ---------- field ----------
let game = null;
let mode = 'stake'; // 'stake' | 'drill'
let cursor = { x: 0, y: 0 };
let paused = false;
let screen = 'menu';
const fieldGroup = new THREE.Group();
scene.add(fieldGroup);
let tileMeshes = [];
let stakeGroup = new THREE.Group();
let cursorMesh = null;
let hoverMesh = null;
let hoverRow = null;
let hoverCol = null;
let drillRig = null;
let ventMesh = null;
let stakeViews = [];
let windVec = [0, 0];
const anims = [];

const cellToWorld = (level, x, y) => ({
  wx: x - (level.w - 1) / 2,
  wz: y - (level.h - 1) / 2,
});

const STAKE_COLORS = [0xffb347, 0x63c7b2, 0xff8a7a, 0xf2e3a1, 0xb49ae0, 0x9ad47f];
const STAKE_CSS = ['#c47a1e', '#2e7d6b', '#c24e3a', '#9a8622', '#6b4fa0', '#4f7d36'];
function numberSprite(text, css = '#a97c2f') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2);
  g.fillStyle = '#efe3cb'; g.fill();
  g.lineWidth = 9; g.strokeStyle = css; g.stroke();
  g.fillStyle = '#33200f';
  g.font = `bold ${String(text).length > 1 ? 42 : 62}px Georgia, serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(text), 64, 68);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  spr.scale.setScalar(0.88);
  return spr;
}

function ringDiamond(level, x, y, d, opts = {}) {
  // Truthful geometry: the Manhattan ring of radius d around the stake,
  // clipped to the field — it is the reading drawn, not a solution.
  const pts = [];
  for (let i = 0; i <= d * 16; i++) {
    const t = i / (d * 16 || 1) * Math.PI * 2;
    // parametrize diamond by angle sectors
    const seg = Math.floor(t / (Math.PI / 2)) % 4;
    const f = (t % (Math.PI / 2)) / (Math.PI / 2);
    const corners = [[d, 0], [0, d], [-d, 0], [0, -d]];
    const a = corners[seg], b = corners[(seg + 1) % 4];
    const gx = x + a[0] + (b[0] - a[0]) * f;
    const gy = y + a[1] + (b[1] - a[1]) * f;
    if (gx < -0.5 || gy < -0.5 || gx > level.w - 0.5 || gy > level.h - 0.5) {
      pts.push(null); continue;
    }
    const { wx, wz } = cellToWorld(level, gx, gy);
    pts.push(new THREE.Vector3(wx, 0.34, wz));
  }
  const group = new THREE.Group();
  const ringMat = new THREE.MeshStandardMaterial({
    color: opts.color || 0xffc36b, emissive: opts.emissive || 0xcc7722,
    emissiveIntensity: opts.glow ?? 0.85, roughness: .4,
    transparent: !!opts.opacity, opacity: opts.opacity ?? 1 });
  // continuous ribbon segments so the ring can be traced by eye;
  // the pulse's inner ring is dashed to tell the pair apart
  const width = opts.width || 0.10;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (!a || !b) continue;
    if (opts.dashed && i % 2 === 1) continue;
    const len = a.distanceTo(b);
    if (len < 0.01) continue;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(len + width * 0.7, 0.055, width), ringMat);
    seg.position.copy(a).lerp(b, 0.5);
    seg.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    group.add(seg);
  }
  // brass beads only on true lattice plots of the ring
  const beadGeo = new THREE.SphereGeometry(opts.bead || 0.115, 10, 8);
  for (let dx = -d; dx <= d; dx++) {
    const rem = d - Math.abs(dx);
    for (const dy of rem === 0 ? [0] : [rem, -rem]) {
      const gx = x + dx, gy = y + dy;
      if (gx < 0 || gy < 0 || gx >= level.w || gy >= level.h) continue;
      const { wx, wz } = cellToWorld(level, gx, gy);
      const bead = new THREE.Mesh(beadGeo, ringMat);
      bead.position.set(wx, 0.38, wz);
      group.add(bead);
    }
  }
  return group;
}

function buildField(level) {
  fieldGroup.clear();
  tileMeshes = [];
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(level.w + 1.1, 0.55, level.h + 1.1), MAT.basaltDark);
  slab.position.y = -0.34; slab.receiveShadow = true; slab.castShadow = true;
  fieldGroup.add(slab);
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(level.w + 1.5, 0.22, level.h + 1.5), MAT.brassDark);
  rim.position.y = -0.58; fieldGroup.add(rim);
  for (const [rx, rz, rw, rd] of [
    [0, -(level.h / 2 + 0.52), level.w + 1.16, 0.09], [0, level.h / 2 + 0.52, level.w + 1.16, 0.09],
    [-(level.w / 2 + 0.52), 0, 0.09, level.h + 1.16], [level.w / 2 + 0.52, 0, 0.09, level.h + 1.16]]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.1, rd), MAT.brass);
    rail.position.set(rx, -0.02, rz); fieldGroup.add(rail);
  }
  for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), MAT.brass);
    cap.position.set(cx * (level.w / 2 + 0.52), 0.08, cz * (level.h / 2 + 0.52));
    fieldGroup.add(cap);
  }
  // survey coordinates stamped along the front and left edges
  for (let x = 0; x < level.w; x++) {
    const s = numberSprite(String(x + 1), '#8a6428');
    s.scale.setScalar(0.34);
    s.position.set(x - (level.w - 1) / 2, 0.02, level.h / 2 + 0.52);
    fieldGroup.add(s);
  }
  for (let y = 0; y < level.h; y++) {
    const s = numberSprite(String(y + 1), '#8a6428');
    s.scale.setScalar(0.34);
    s.position.set(-(level.w / 2 + 0.52), 0.02, y - (level.h - 1) / 2);
    fieldGroup.add(s);
  }

  const tileGeo = new THREE.BoxGeometry(0.92, 0.3, 0.92);
  for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
    const { wx, wz } = cellToWorld(level, x, y);
    const blocked = P.isBlocked(level, x, y);
    const tint = 1.18 + ((x + y) % 2) * 0.10 + ((x * 7 + y * 13) % 5) * 0.045;
    const mat = blocked
      ? new THREE.MeshStandardMaterial({ color: 0x33262a, roughness: 1 })
      : new THREE.MeshStandardMaterial({ map: basaltTex, roughness: .92, color: new THREE.Color(tint * 0.97, tint * 0.94, tint * 1.05) });
    const tile = new THREE.Mesh(tileGeo, mat);
    tile.position.set(wx, 0, wz);
    tile.castShadow = true; tile.receiveShadow = true;
    tile.userData.cell = { x, y };
    fieldGroup.add(tile); tileMeshes.push(tile);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 0.84),
      blocked ? mat : new THREE.MeshStandardMaterial({
        map: basaltTex, roughness: .88,
        color: new THREE.Color(tint * 1.08, tint * 1.04, tint * 1.14) }));
    plate.position.set(wx, 0.17, wz);
    plate.receiveShadow = true;
    fieldGroup.add(plate);
    if (blocked) {
      // jagged fissure: dark split with a thin ember core, deterministic per plot
      let hx = ((x * 31 + y * 57) % 97) / 97, hy = ((x * 17 + y * 41) % 89) / 89;
      let px = wx - 0.36, pz = wz + (hy - 0.5) * 0.4;
      for (let i = 0; i < 4; i++) {
        const nx = px + 0.19 + hx * 0.05, nz = wz + (Math.sin((x + 3) * (i + 2) + y * 5) * 0.24);
        const len = Math.hypot(nx - px, nz - pz);
        const ang = -Math.atan2(nz - pz, nx - px);
        const split = new THREE.Mesh(new THREE.BoxGeometry(len + 0.05, 0.05, 0.17),
          new THREE.MeshStandardMaterial({ color: 0x1c1214, roughness: 1 }));
        split.position.set((px + nx) / 2, 0.215, (pz + nz) / 2); split.rotation.y = ang;
        fieldGroup.add(split);
        const core = new THREE.Mesh(new THREE.BoxGeometry(len, 0.055, 0.038), MAT.lava);
        core.position.set((px + nx) / 2, 0.225, (pz + nz) / 2); core.rotation.y = ang;
        fieldGroup.add(core);
        px = nx; pz = nz; hx = (hx * 7 + 0.31) % 1;
      }
      const glowRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), MAT.basaltDark);
      glowRock.position.set(wx + 0.28, 0.26, wz - 0.26); glowRock.castShadow = true;
      fieldGroup.add(glowRock);
    } else {
      for (const [sx, sz] of [[-0.36, -0.36], [0.36, 0.36]]) {
        const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 8), MAT.brassDark);
        stud.position.set(wx + sx, 0.22, wz + sz);
        fieldGroup.add(stud);
      }
    }
  }

  stakeGroup = new THREE.Group();
  stakeViews = [];
  windVec = level.rules && level.rules.ashDrift ? level.rules.ashDrift : [0, 0];
  fieldGroup.add(stakeGroup);

  cursorMesh = new THREE.Group();
  const bracketMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.07), bracketMat);
    hBar.position.set(cx * 0.36, 0, cz * 0.5); cursorMesh.add(hBar);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.3), bracketMat);
    vBar.position.set(cx * 0.5, 0, cz * 0.36); cursorMesh.add(vBar);
  }
  cursorMesh.position.y = 0.24;
  fieldGroup.add(cursorMesh);

  hoverMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.06, 0.98),
    new THREE.MeshBasicMaterial({ color: 0xffc36b, transparent: true, opacity: 0.28 }));
  hoverMesh.position.y = 0.24; hoverMesh.visible = false;
  fieldGroup.add(hoverMesh);
  const barMat = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.13, depthWrite: false });
  hoverRow = new THREE.Mesh(new THREE.BoxGeometry(level.w, 0.04, 0.94), barMat);
  hoverRow.position.y = 0.23; hoverRow.visible = false;
  fieldGroup.add(hoverRow);
  hoverCol = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.04, level.h), barMat);
  hoverCol.position.y = 0.23; hoverCol.visible = false;
  fieldGroup.add(hoverCol);

  drillRig = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.9, 8), MAT.iron);
  mast.position.y = 0.95; mast.castShadow = true; drillRig.add(mast);
  const bit = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.62, 10), MAT.brass);
  bit.rotation.x = Math.PI; bit.position.y = 0.32; drillRig.add(bit);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 20), MAT.brassDark);
  wheel.position.set(0, 1.72, 0); drillRig.add(wheel);
  for (const [lx, lz] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 6), MAT.wood);
    leg.position.set(lx * 0.72, 0.55, lz * 0.72);
    leg.rotation.z = lx * 0.62; leg.rotation.x = -lz * 0.62;
    drillRig.add(leg);
  }
  drillRig.visible = false;
  fieldGroup.add(drillRig);

  ventMesh = new THREE.Group();
  const ventCone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.66, 14), MAT.basaltDark);
  ventCone.position.y = 0.42; ventCone.castShadow = true; ventMesh.add(ventCone);
  const ventGlow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), MAT.lava);
  ventGlow.rotation.x = -Math.PI / 2; ventGlow.position.y = 0.76; ventMesh.add(ventGlow);
  ventMesh.visible = false;
  fieldGroup.add(ventMesh);

  // frame the ground: closer on the small teaching fields (board was
  // ~35% of frame at M1), pulled back so the 9-wide apron fits
  frameCamera(level);
  sky.material.uniforms.top.value.set(level.sky[0]);
  sky.material.uniforms.horizon.value.set(level.sky[1]);
  scene.fog.color.set(level.fog).lerp(new THREE.Color(0x8d7f78), 0.35);
  sun.color.set(level.sun);
  // mute the plain toward ash grey; the relight still reads per field
  MAT.ash.color.set(level.ground ?? 0xb8a58e).lerp(new THREE.Color(0x9a8d80), 0.62);
  updateCursor();
}

function addStakeMesh(stake) {
  const { level } = game;
  const { wx, wz } = cellToWorld(level, stake.x, stake.y);
  const g = new THREE.Group();
  const ci = (game.stakes.length - 1 + STAKE_COLORS.length) % STAKE_COLORS.length;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 1.2, 8), MAT.wood);
  post.position.y = 0.72; post.castShadow = true; g.add(post);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 6), MAT.brassDark);
    foot.position.set(Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2);
    foot.rotation.z = Math.cos(a) * 0.62; foot.rotation.x = -Math.sin(a) * 0.62;
    g.add(foot);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 16), MAT.brass);
  collar.rotation.x = Math.PI / 2; collar.position.y = 1.02; g.add(collar);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.14, 0.24, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xd9a94e, metalness: .85, roughness: .3, side: THREE.DoubleSide }));
  dish.position.y = 1.4; dish.castShadow = true; g.add(dish);
  const gemMat = new THREE.MeshStandardMaterial({
    color: STAKE_COLORS[ci], emissive: STAKE_COLORS[ci], emissiveIntensity: 1.15 });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), gemMat);
  gem.position.y = 1.6; g.add(gem);
  const num = numberSprite(readingLabel(stake.reading), STAKE_CSS[ci]);
  num.position.set(0, 2.3, 0); g.add(num);
  // ash mound that grows as burial nears, swallows the stake whole
  const mound = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.55, 12),
    new THREE.MeshStandardMaterial({ map: ashTex, roughness: 1, color: 0xe2d2b4 }));
  mound.position.y = 0.16; mound.scale.setScalar(0.001);
  mound.castShadow = true; g.add(mound);
  g.position.set(wx, 1.6, wz);
  stakeGroup.add(g);
  anims.push({ obj: g, from: 1.6, to: 0.12, t: 0, dur: 0.34, ease: (v) => 1 - Math.pow(1 - v, 3) });
  // the reading drawn truthfully: one ring, or the pulse's pair
  const ring = new THREE.Group();
  if (stake.reading.exact !== undefined) {
    if (stake.reading.exact > 0) ring.add(ringDiamond(level, stake.x, stake.y, stake.reading.exact,
      { color: STAKE_COLORS[ci], emissive: STAKE_COLORS[ci], glow: 0.55 }));
  } else {
    const [lo, hi] = stake.reading.band;
    if (hi > 0) ring.add(ringDiamond(level, stake.x, stake.y, hi,
      { color: STAKE_COLORS[ci], emissive: STAKE_COLORS[ci], glow: 0.55 }));
    if (lo > 0) {
      ring.add(ringDiamond(level, stake.x, stake.y, lo,
        { bead: 0.085, width: 0.07, dashed: true, color: 0xf2e6cc, emissive: 0x9a7a52, glow: 0.4, opacity: 0.92 }));
    }
  }
  stakeGroup.add(ring);
  stakeViews.push({ group: g, ring, num, gem, gemMat, mound, dish });
  refreshStakeViews();
}

// Burial made visible: mounds grow on ageing stakes, the oldest
// live gem pulses when the next stake would silence it, and a
// buried stake sinks with its ring and number gone.
function refreshStakeViews() {
  if (!game) return;
  const burial = game.rules.burial;
  const live = P.liveStakes(game);
  game.stakes.forEach((stake, i) => {
    const v = stakeViews[i];
    if (!v) return;
    if (stake.buried) {
      v.ring.visible = false;
      v.num.visible = false;
      v.mound.scale.set(1.5, 2.1, 1.5);
      v.gemMat.emissiveIntensity = 0.04;
      v.gemMat.color.set(0x8a7a6a);
      v.dish.rotation.z = 0.5;
      v.group.position.y = -0.42;
    } else if (burial) {
      const grow = 0.25 + (stake.age / burial) * 0.95;
      v.mound.scale.set(grow, grow * 0.8, grow);
      v.warn = live.length >= burial && stake === live[0] &&
        P.stakesUsed(game) < game.level.budget;
    }
  });
}

// ---------- HUD / screens ----------
let bannerTimer = 0;
function banner(msg, ms = 2600) {
  const b = $('banner');
  b.textContent = msg; b.classList.remove('hidden');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.classList.add('hidden'), ms);
}
function updateHUD() {
  const { level } = game;
  $('field-name').textContent = level.name;
  $('field-sub').textContent =
    `${level.field} · Field ${ROMAN[level.n - 1]} · par ${level.par} · ${game.drillsLeft} drill bit${game.drillsLeft === 1 ? '' : 's'}`;
  $('hint').textContent = level.hint;
  const pips = $('stake-pips');
  pips.innerHTML = '';
  for (let i = 0; i < level.budget; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip' + (i < P.stakesUsed(game) ? ' spent' : '');
    pips.appendChild(pip);
  }
  buildRuleChips(level);
  $('mode-label').textContent = 'Plant stakes';
  $('drill-btn').classList.toggle('armed', mode === 'drill');
  $('mode-btn').classList.toggle('armed', mode === 'stake');
}
function readout(msg) { $('readout').textContent = msg; }

// Rule chips: lit with the field's terms when active, named when
// taught but dormant, sealed "?" before their teaching field.
function buildRuleChips(level) {
  const wrap = $('rule-chips');
  wrap.innerHTML = '';
  const rules = level.rules || {};
  const defs = [
    ['ashDrift', rules.ashDrift ? `Ash drift: ${dirName(rules.ashDrift)}` : 'Ash drift'],
    ['burial', rules.burial ? `Burial: ${rules.burial} rings` : 'Burial'],
    ['pulse', rules.pulse ? 'Pressure pulse: paired rings' : 'Pressure pulse'],
  ];
  for (const [key, label] of defs) {
    const chip = document.createElement('span');
    if (rules[key]) { chip.className = 'chip active'; chip.textContent = label; }
    else if (level.n >= P.RULES[key].from) {
      chip.className = 'chip dormant'; chip.textContent = P.RULES[key].name + ': still';
    } else {
      chip.className = 'chip sealed';
      chip.textContent = `? ${P.RULES[key].name} \u00b7 Field ${ROMAN[P.RULES[key].from - 1]}`;
    }
    chip.title = P.RULES[key].blurb;
    wrap.appendChild(chip);
  }
}

function show(id) {
  for (const s of ['menu', 'how', 'settings', 'pause', 'win', 'lost']) {
    $(s).classList.toggle('hidden', s !== id);
  }
  screen = id || 'play';
  $('hud').classList.toggle('hidden', screen === 'menu');
}
function ruleTag(level) {
  if (!level.rules) return '';
  const names = { ashDrift: 'drift', burial: 'burial', pulse: 'pulse' };
  return ' \u00b7 ' + Object.keys(level.rules).map((k) => names[k]).join(' + ');
}
function buildCards() {
  const wrap = $('field-cards');
  wrap.innerHTML = '';
  P.LEVELS.forEach((level, i) => {
    const locked = !unlockAll && level.n > save.unlocked;
    const card = document.createElement('button');
    card.className = 'field-card' + (locked ? ' locked' : '');
    card.style.animationDelay = `${i * 0.08}s`;
    card.innerHTML = `<div class="fc-num">FIELD ${ROMAN[level.n - 1]}</div>
      <div class="fc-name">${locked ? 'Unsurveyed' : level.name}</div>
      <div class="fc-sub">${locked ? 'Clear the field before' : level.field + ruleTag(level)}</div>
      <div class="fc-rank">${save.ranks[level.n] ? 'Rank ' + save.ranks[level.n] : ''}</div>`;
    card.addEventListener('click', () => {
      if (locked) { sfx.deny(); return; }
      startField(level.n);
    });
    card.addEventListener('mouseenter', () => sfx.hover());
    wrap.appendChild(card);
  });
}

function startField(n) {
  game = P.createGame(n);
  mode = 'stake'; paused = false;
  cursor = { x: 0, y: 0 };
  buildField(game.level);
  show(null);
  updateHUD();
  readout('No stakes planted. The mountain is quiet.');
  banner(`${game.level.name} — ${game.level.field}`);
}

function plantAt(x, y) {
  const res = P.plantStake(game, x, y);
  if (!res.ok) { sfx.deny(); banner(res.message); return res; }
  addStakeMesh(res.stake);
  const r = res.stake.reading;
  const drift = game.rules.ashDrift;
  sfx.plant(r.exact !== undefined ? r.exact : r.band[0]);
  const zero = r.exact === 0 || (r.band && r.band[1] === 0);
  let line;
  if (zero && drift) {
    line = `Reading zero \u2014 the rings agree here, so the vent lies one plot ${oppName(drift)}.`;
    banner(line);
  } else if (zero) {
    line = 'The dish screams \u2014 the vent is under this very stake!';
    banner('Reading zero \u2014 drill here!');
  } else if (r.band) {
    line = `Stake at ${x + 1},${y + 1} rings ${readingLabel(r)} \u2014 the pulse pairs its rings` +
      (drift ? `, bent ${dirName(drift)}.` : '.');
  } else {
    line = `Stake at ${x + 1},${y + 1} rings ${r.exact} plot${r.exact === 1 ? '' : 's'}` +
      (drift ? `, wind-bent ${dirName(drift)}.` : ' from the vent.');
  }
  if (res.buried) {
    banner(`Ash swallows the stake at ${res.buried.x + 1},${res.buried.y + 1} \u2014 its ring is gone.`);
    line += ` The oldest ring is buried.`;
    tone(120, 0.4, 'triangle', 0.12, -50);
  }
  readout(line);
  updateHUD();
  return res;
}

function drillAt(x, y) {
  const { wx, wz } = cellToWorld(game.level, x, y);
  const res = P.drill(game, x, y);
  if (!res.ok) { sfx.deny(); banner(res.message); return res; }
  drillRig.position.set(wx, 0.15, wz);
  drillRig.visible = true;
  sfx.drill();
  if (settings.shake) trauma = Math.min(1, trauma + 0.45);
  updateHUD();
  if (res.hit) {
    ventMesh.position.set(wx, 0.12, wz);
    ventMesh.visible = true;
    fireEruption(wx, wz);
    emberLight.position.set(wx, 3, wz);
    sfx.win();
    const rank = res.rank;
    const prev = save.ranks[game.level.n];
    if (!prev || rank < prev) save.ranks[game.level.n] = rank;
    save.unlocked = Math.max(save.unlocked, Math.min(P.LEVELS.length, game.level.n + 1));
    persist();
    $('win-stamp').textContent = rank;
    $('win-line').textContent =
      `The vent breathes at ${x + 1},${y + 1}. ${P.stakesUsed(game)} stakes against par ${game.level.par}, ` +
      `${game.drillsUsed} drill${game.drillsUsed === 1 ? '' : 's'} — rank ${rank}.`;
    readout(`The vent breathes at ${x + 1},${y + 1} — rank ${rank}.`);
    $('banner').classList.add('hidden');
    $('next-btn').style.display = game.level.n < P.LEVELS.length ? '' : 'none';
    setTimeout(() => show('win'), settings.flash ? 500 : 1100);
  } else {
    sfx.miss();
    banner(res.lost
      ? 'Cold basalt — the last bit snaps.'
      : `Cold basalt, ${res.near} plot${res.near === 1 ? '' : 's'} from the vent. ${game.drillsLeft} bit${game.drillsLeft === 1 ? '' : 's'} left.`);
    readout(`The hole at ${x + 1},${y + 1} is cold — ${res.near} plot${res.near === 1 ? '' : 's'} out.`);
    if (res.lost) setTimeout(() => show('lost'), 900);
  }
  return res;
}

function actAt(x, y, forceDrill = false) {
  if (screen !== 'play' || paused || !game) return;
  cursor = { x, y }; updateCursor();
  if (forceDrill || mode === 'drill') drillAt(x, y);
  else plantAt(x, y);
}

function updateCursor() {
  if (!cursorMesh || !game) return;
  const { wx, wz } = cellToWorld(game.level, cursor.x, cursor.y);
  cursorMesh.position.x = wx; cursorMesh.position.z = wz;
}

// ---------- input ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
function pickCell(ev) {
  pointer.x = (ev.clientX / innerWidth) * 2 - 1;
  pointer.y = -(ev.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(tileMeshes);
  return hits.length ? hits[0].object.userData.cell : null;
}
canvas.addEventListener('pointermove', (ev) => {
  if (screen !== 'play' || !game) return;
  const cell = pickCell(ev);
  const tip = $('hover-tip');
  if (cell) {
    const { wx, wz } = cellToWorld(game.level, cell.x, cell.y);
    hoverMesh.position.x = wx; hoverMesh.position.z = wz;
    hoverMesh.visible = true;
    hoverRow.position.z = wz; hoverRow.visible = true;
    hoverCol.position.x = wx; hoverCol.visible = true;
    canvas.style.cursor = mode === 'drill' ? 'crosshair' : 'pointer';
    const blocked = P.isBlocked(game.level, cell.x, cell.y);
    const staked = game.stakes.some((s) => s.x === cell.x && s.y === cell.y && !s.buried);
    tip.textContent = blocked
      ? `Plot ${cell.x + 1},${cell.y + 1} \u00b7 lava crack`
      : staked ? `Plot ${cell.x + 1},${cell.y + 1} \u00b7 stake listening`
      : `Plot ${cell.x + 1},${cell.y + 1} \u00b7 ${mode === 'drill' ? 'drill here' : 'plant stake'}`;
    tip.style.left = `${ev.clientX + 16}px`;
    tip.style.top = `${ev.clientY + 18}px`;
    tip.classList.remove('hidden');
  } else {
    hoverMesh.visible = false; hoverRow.visible = false; hoverCol.visible = false;
    tip.classList.add('hidden');
  }
});
canvas.addEventListener('pointerleave', () => {
  if (hoverMesh) { hoverMesh.visible = false; hoverRow.visible = false; hoverCol.visible = false; }
  $('hover-tip').classList.add('hidden');
});
canvas.addEventListener('pointerdown', (ev) => {
  $('hover-tip').classList.add('hidden');
  const cell = pickCell(ev);
  if (cell) actAt(cell.x, cell.y, ev.button === 2);
});
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'm') { settings.sound = !settings.sound; syncSettings(); persist(); return; }
  if (screen === 'menu') {
    if (k === 'enter' || k === ' ') { ev.preventDefault(); startField(Math.min(save.unlocked, P.LEVELS.length)); }
    return;
  }
  if (k === 'escape') {
    if (screen === 'play') { buildCards(); show('menu'); }
    else show(game && screen !== 'menu' ? null : 'menu');
    return;
  }
  if (screen !== 'play') return;
  if (k === 'p') { paused = !paused; show(paused ? 'pause' : null); return; }
  if (paused) return;
  const { level } = game;
  if (k === 'arrowleft') cursor.x = Math.max(0, cursor.x - 1);
  else if (k === 'arrowright') cursor.x = Math.min(level.w - 1, cursor.x + 1);
  else if (k === 'arrowup') cursor.y = Math.max(0, cursor.y - 1);
  else if (k === 'arrowdown') cursor.y = Math.min(level.h - 1, cursor.y + 1);
  else if (k === ' ') { ev.preventDefault(); actAt(cursor.x, cursor.y, ev.shiftKey); return; }
  else if (k === 'enter') { actAt(cursor.x, cursor.y, true); return; }
  else if (k === 'd') { mode = mode === 'stake' ? 'drill' : 'stake'; updateHUD(); banner(mode === 'drill' ? 'Drill armed — choose the vent.' : 'Planting stakes.'); return; }
  else if (k === '1') { mode = 'stake'; updateHUD(); return; }
  else if (k === '2') { mode = 'drill'; updateHUD(); banner('Drill armed — choose the vent.'); return; }
  else if (k === 'r') { startField(level.n); return; }
  else return;
  updateCursor();
});

$('mode-btn').addEventListener('click', () => {
  mode = 'stake'; updateHUD();
});
$('drill-btn').addEventListener('click', () => {
  mode = 'drill'; updateHUD(); banner('Drill armed — choose the vent.');
});
$('restart-btn').addEventListener('click', () => game && startField(game.level.n));
$('pause-btn').addEventListener('click', () => { paused = true; show('pause'); });
$('mute-btn').addEventListener('click', () => { settings.sound = !settings.sound; syncSettings(); persist(); });
$('menu-btn').addEventListener('click', () => { buildCards(); show('menu'); });
$('play-btn').addEventListener('click', () => startField(Math.min(save.unlocked, P.LEVELS.length)));
$('how-btn').addEventListener('click', () => show('how'));
$('settings-btn').addEventListener('click', () => show('settings'));
$('resume-btn').addEventListener('click', () => { paused = false; show(null); });
$('pause-menu-btn').addEventListener('click', () => { paused = false; buildCards(); show('menu'); });
$('next-btn').addEventListener('click', () => startField(Math.min(P.LEVELS.length, game.level.n + 1)));
$('win-menu-btn').addEventListener('click', () => { buildCards(); show('menu'); });
$('retry-btn').addEventListener('click', () => startField(game.level.n));
$('lost-menu-btn').addEventListener('click', () => { buildCards(); show('menu'); });
document.querySelectorAll('[data-close]').forEach((b) =>
  b.addEventListener('click', () => show(game && screen !== 'menu' ? null : 'menu')));
for (const b of document.querySelectorAll('button')) {
  b.addEventListener('mouseenter', () => sfx.hover());
}

function syncSettings() {
  $('set-sound').checked = settings.sound;
  $('set-shake').checked = settings.shake;
  $('set-flash').checked = settings.flash;
  $('mute-btn').textContent = settings.sound ? 'Snd' : 'Off';
}
$('set-sound').addEventListener('change', (e) => { settings.sound = e.target.checked; syncSettings(); persist(); });
$('set-shake').addEventListener('change', (e) => { settings.shake = e.target.checked; persist(); });
$('set-flash').addEventListener('change', (e) => { settings.flash = e.target.checked; persist(); });
syncSettings();

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); paused = true; });
canvas.addEventListener('webglcontextrestored', () => { paused = false; });

function frameCamera(level) {
  const aspect = innerWidth / innerHeight;
  const fit = Math.max(level.w / 9, level.h / 6.2) *
    Math.min(2.7, Math.max(1, 1.32 / aspect));
  camBase.set(0.4, 7.7 * fit + 0.4, 10.7 * fit + 0.4);
}
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  if (game) frameCamera(game.level);
}
addEventListener('resize', resize);
resize();

// ---------- loop ----------
const clock = new THREE.Clock();
let elapsed = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  if (!paused) {
    // ash drift
    const pos = ashGeo.attributes.position.array;
    for (let i = 0; i < ASH_N; i++) {
      pos[i * 3 + 1] -= dt * (0.55 + (i % 7) * 0.07);
      pos[i * 3] += dt * (0.35 + windVec[0] * 1.1);
      pos[i * 3 + 2] += dt * windVec[1] * 1.1;
      if (pos[i * 3 + 1] < 0) { pos[i * 3 + 1] = 17; pos[i * 3] = (rnd() - .5) * 44; }
      if (pos[i * 3] > 23) pos[i * 3] = -23;
      if (pos[i * 3] < -23) pos[i * 3] = 23;
      if (pos[i * 3 + 2] > 18) pos[i * 3 + 2] = -18;
      if (pos[i * 3 + 2] < -18) pos[i * 3 + 2] = 18;
    }
    ashGeo.attributes.position.needsUpdate = true;
    // crater smoke
    for (const puff of smoke) {
      puff.userData.t += dt * 0.045;
      if (puff.userData.t > 1) puff.userData.t = 0;
      const t = puff.userData.t;
      puff.position.set(-7.5 + t * 8, 12.6 + t * 6.5, -29 + Math.sin(t * 9) * 1.2);
      puff.scale.setScalar(0.7 + t * 2.6);
      puff.material.opacity = 0.34 * (1 - t);
    }
    craterGlow.material.emissiveIntensity = 2 + Math.sin(elapsed * 2.2) * 0.5;
    lamp.material.emissiveIntensity = 2.2 + Math.sin(elapsed * 7) * 0.35;
    lanternLight.intensity = 6.5 + Math.sin(elapsed * 9.3) * 1.1 + Math.sin(elapsed * 23) * 0.5;
    emberLight.intensity = 11 + Math.sin(elapsed * 3.1) * 3;
    if (cursorMesh && screen === 'play') {
      cursorMesh.position.y = 0.24 + Math.sin(elapsed * 3.4) * 0.035;
      cursorMesh.visible = true;
    } else if (cursorMesh) cursorMesh.visible = false;
    if (drillRig && drillRig.visible && game && !game.won) {
      drillRig.rotation.y += dt * 2.4;
    }
    // burial warning: the oldest live gem pulses
    for (const v of stakeViews) {
      if (v.warn) v.gem.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.35);
      else v.gem.scale.setScalar(1);
    }
    // stake drop animations
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i];
      a.t += dt / a.dur;
      const v = Math.min(1, a.t);
      a.obj.position.y = a.from + (a.to - a.from) * a.ease(v);
      if (v >= 1) anims.splice(i, 1);
    }
    // eruption
    if (eruptT < 3.2) {
      eruptT += dt;
      for (let i = 0; i < ERUPT_N; i++) {
        eruptVel[i * 3 + 1] -= dt * 6.5;
        eruptPos[i * 3] += eruptVel[i * 3] * dt;
        eruptPos[i * 3 + 1] = Math.max(0.2, eruptPos[i * 3 + 1] + eruptVel[i * 3 + 1] * dt);
        eruptPos[i * 3 + 2] += eruptVel[i * 3 + 2] * dt;
      }
      eruptGeo.attributes.position.needsUpdate = true;
      eruption.material.opacity = Math.max(0, 0.95 - eruptT * 0.28);
      if (eruptT >= 3.2) eruption.visible = false;
    }
  }
  trauma = Math.max(0, trauma - dt * 1.6);
  const shake = settings.shake ? trauma * trauma * 0.35 : 0;
  const sway = screen === 'menu' ? Math.sin(elapsed * 0.14) * 1.8 : 0;
  const wantPos = screen === 'menu'
    ? new THREE.Vector3(sway, 6.4, 16.5) : camBase;
  const wantLook = screen === 'menu'
    ? new THREE.Vector3(-2.5, 2.6, -9) : new THREE.Vector3(0, 0.1, -1.1);
  const blend = 1 - Math.pow(0.0015, dt);
  camPos.lerp(wantPos, blend);
  camLook.lerp(wantLook, blend);
  camera.position.set(
    camPos.x + (rnd() - .5) * shake,
    camPos.y + (rnd() - .5) * shake,
    camPos.z,
  );
  camera.lookAt(camLook);
  renderer.render(scene, camera);
}

// ---------- boot ----------
game = P.createGame(1);
buildField(game.level);
buildCards();
show('menu');
const startLevel = parseInt(params.get('level') || '', 10);
if (startLevel >= 1 && startLevel <= P.LEVELS.length) startField(startLevel);
frame();

// test hook (not player-facing)
window.__ashfall = {
  version: P.VERSION,
  state: () => ({
    version: P.VERSION, screen, mode, paused,
    level: game.level.n, par: game.level.par, budget: game.level.budget,
    rules: game.rules,
    stakes: game.stakes.map((s) => ({ x: s.x, y: s.y, reading: s.reading, buried: s.buried })),
    liveStakes: P.liveStakes(game).length,
    stakesUsed: P.stakesUsed(game), drillsLeft: game.drillsLeft,
    won: game.won, lost: game.lost, cursor: { ...cursor },
    candidates: P.candidates(game).length,
  }),
  start: (n) => startField(n),
  plant: (x, y) => plantAt(x, y),
  drill: (x, y) => drillAt(x, y),
  solution: () => ({
    stakes: game.level.solutionStakes.map(([x, y]) => ({ x, y })),
    vent: { x: game.level.vent[0], y: game.level.vent[1] },
  }),
};
