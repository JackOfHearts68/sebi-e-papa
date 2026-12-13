// ===== WORLD: themes, sky, terrain, road, props =====
const THEMES = {
  day: { sky: { type: 'sky', elev: 28, az: 205, turb: 4.5, ray: 1.25 }, fog: [0xb4c8da, 420, 2900], exp: 0.6, sun: [0xfff0dc, 2.5], hemi: [0xd6e6ff, 0x4f6240, 0.4], ground: 'grass', terrain: 'rolling', amp: 10, blend: 150, road: 'std', walls: 'ads', props: { trees: 1, conifer: 0.36 }, stands: 1, pits: 1, tcol: [[0.32, 0.45, 0.22], [0.42, 0.5, 0.3]], bannerA: ['SEBI & PAPÀ GRAND PRIX', '#c81e28'], bannerB: ['AUTODROMO DEL PARCO', '#1f6b3a'] },
  canyon: { sky: { type: 'sky', elev: 40, az: 140, turb: 3, ray: 0.9 }, fog: [0xe0c19c, 500, 3300], exp: 0.55, sun: [0xfff2dc, 2.7], hemi: [0xe6d6c0, 0x8a5a3a, 0.45], ground: 'sand', terrain: 'canyon', blend: 90, road: 'dusty', walls: 'ads', props: { rocks: 1, cacti: 1 }, stands: 1, tcol: [[0.62, 0.36, 0.2], [0.78, 0.55, 0.36]], bannerA: ['CANYON GRAND PRIX', '#a8461b'], bannerB: ['SCORPIONE TERRITORY', '#1a1a1a'] },
  night: { sky: { type: 'grad', top: 0x02040c, hor: 0x1c2846, bot: 0x05070c, stars: 1, moon: 1, elev: 38, az: 120 }, fog: [0x0c1426, 160, 1500], exp: 1.15, sun: [0x9fb4ff, 0.4], hemi: [0x3a4a80, 0x101010, 0.3], ground: 'concrete', terrain: 'flat', blend: 60, road: 'wet', walls: 'ads', props: { city: 1, lamps: 1 }, night: 1, tcol: [[0.5, 0.5, 0.52], [0.6, 0.6, 0.62]], bannerA: ['NEON NIGHT RACE', '#14111f'], bannerB: ['GLITCH OIL', '#2a1446'] },
  rain: { sky: { type: 'grad', top: 0x59626a, hor: 0x8a949c, bot: 0x3a4044, elev: 60, az: 200 }, fog: [0x7f8a92, 70, 950], exp: 0.85, sun: [0xd8dde2, 1.0], hemi: [0xb8c2ca, 0x2c3a28, 0.75], ground: 'darkgrass', terrain: 'rolling', amp: 26, blend: 140, road: 'wet', walls: 'ads', props: { trees: 2.3, conifer: 0.55 }, weather: 'rain', tcol: [[0.22, 0.34, 0.18], [0.32, 0.4, 0.26]], bannerA: ['GRAN PREMIO DELLA FORESTA', '#1f4a2a'], bannerB: ['GRUMBO GOMME RAIN TYRES', '#1d4fb2'] },
  sunset: { sky: { type: 'sky', elev: 4, az: 250, turb: 7, ray: 2.6 }, fog: [0xd89b70, 380, 3000], exp: 0.55, sun: [0xffb070, 2.6], hemi: [0xffc9a0, 0x4a4030, 0.45], ground: 'drygrass', terrain: 'coast', blend: 120, road: 'std', walls: 'ads', props: { palms: 1, rocks: 0.4 }, stands: 1, sea: 1, tcol: [[0.45, 0.45, 0.25], [0.6, 0.52, 0.35]], bannerA: ['SUNSET COAST GP', '#c4521a'], bannerB: ['SQUALO BAY', '#1d4f7a'] },
  snow: { sky: { type: 'sky', elev: 26, az: 160, turb: 2, ray: 0.6 }, fog: [0xd4e0ef, 520, 3500], exp: 0.48, sun: [0xffffff, 2.6], hemi: [0xdfe9ff, 0xa0a8b0, 0.5], ground: 'snow', terrain: 'mountain', blend: 200, road: 'std', walls: 'ads', props: { snowpines: 1.4, rocks: 0.5 }, stands: 1, weather: 'snow', tcol: [[0.9, 0.93, 0.97], [0.98, 0.99, 1.0]], bannerA: ['PASSO DELLA VALANGA', '#2a7de1'], bannerB: ['DASH MOTORS SNOW CUP', '#141414'] },
  volcano: { sky: { type: 'grad', top: 0x0e0606, hor: 0x6a200c, bot: 0x120806, stars: 0.3, elev: 18, az: 300 }, fog: [0x2e1209, 160, 1800], exp: 1.0, sun: [0xff8a5a, 0.9], hemi: [0x8a3a20, 0x140806, 0.5], ground: 'ash', terrain: 'volcano', blend: 150, road: 'std', walls: 'ads', props: { rocks: 1.2, deadtrees: 0.6, lava: 1 }, weather: 'ash', tcol: [[0.16, 0.13, 0.12], [0.26, 0.2, 0.18]], bannerA: ['MAGMA INFERNO GP', '#8a1a0a'], bannerB: ['GLITCH OIL', '#2a1446'] },
  highway: { sky: { type: 'sky', elev: 10, az: 230, turb: 5, ray: 1.8 }, fog: [0xe0c8a8, 450, 3800], exp: 0.55, sun: [0xffd8a8, 2.6], hemi: [0xffe2c0, 0x4f6240, 0.45], ground: 'grass', terrain: 'rolling', amp: 14, blend: 150, road: 'std', walls: 'jersey', props: { trees: 0.5, conifer: 0.3, poles: 1 }, tcol: [[0.34, 0.45, 0.24], [0.45, 0.5, 0.3]], bannerA: ['GLITCH OIL  →', '#2a1446'], bannerB: ['LUNA 384.400 km', '#1b55c9'] },
  moon: { sky: { type: 'grad', top: 0x000000, hor: 0x06070c, bot: 0x000000, stars: 1.6, earth: 1, elev: 25, az: 200 }, fog: [0x000000, 2600, 4600], exp: 0.75, sun: [0xffffff, 3.2], hemi: [0x8090a0, 0x000000, 0.08], ground: 'moon', terrain: 'craters', blend: 100, road: 'moon', walls: 'moon', props: { rocks: 0.8, base: 1 }, tcol: [[0.42, 0.42, 0.42], [0.55, 0.55, 0.54]], bannerA: ['TRAGUARDO DELL\'UNIVERSO', '#101018'], bannerB: ['SEBI & PAPÀ SPACE PROGRAM', '#c81e28'] }
};

// ---------- noise ----------
function hash2(i, j) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, z) { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, z, o = 4) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < o; k++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s / 0.94; }
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- track spatial index ----------
let TK = null, TIDX = null, WORLD = null, TERR = null, INF = null;
function indexTrack(T) {
  const B = 50, map = new Map();
  for (let i = 0; i < T.N; i += 2) { const k = (Math.floor(T.X[i] / B) + 5000) * 10000 + Math.floor(T.Z[i] / B) + 5000; if (!map.has(k)) map.set(k, []); map.get(k).push(i); }
  return { B, map };
}
function nearTrack(x, z, R = 3) {
  const B = TIDX.B, bx = Math.floor(x / B), bz = Math.floor(z / B); let best = -1, bd = 1e18;
  for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const l = TIDX.map.get((bx + a + 5000) * 10000 + bz + b + 5000); if (!l) continue; for (const i of l) { const d = (x - TK.X[i]) ** 2 + (z - TK.Z[i]) ** 2; if (d < bd) { bd = d; best = i; } } }
  return { d: best < 0 ? 1e9 : Math.sqrt(bd), i: best };
}
function insideTrack(x, z) { let w = 0; for (let i = 0; i < TK.N; i += 2) { const j = (i + 2) % TK.N, x1 = TK.X[i] - x, z1 = TK.Z[i] - z, x2 = TK.X[j] - x, z2 = TK.Z[j] - z; w += Math.atan2(x1 * z2 - z1 * x2, x1 * x2 + z1 * z2); } return Math.abs(w) > 3; }
function infield(T) {
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < T.N; i++) { a = Math.min(a, T.X[i]); b = Math.max(b, T.X[i]); c = Math.min(c, T.Z[i]); d = Math.max(d, T.Z[i]); }
  let best = { x: (a + b) / 2, z: (c + d) / 2, d: 0 };
  for (let x = a; x <= b; x += 25) for (let z = c; z <= d; z += 25) { const n = nearTrack(x, z, 8); if (n.d > best.d && insideTrack(x, z)) best = { x, z, d: n.d }; }
  return { ...best, minX: a, maxX: b, minZ: c, maxZ: d, cx: (a + b) / 2, cz: (c + d) / 2 };
}

// ---------- natural terrain ----------
let CRATERS = [];
function natural(th, x, z, d) {
  const I = INF, r = Math.hypot(x - I.cx, z - I.cz);
  switch (th.terrain) {
    case 'flat': return 0;
    case 'rolling': return th.amp * (fbm(x / 420, z / 420) - 0.35) + smooth(1200, 2600, r) * 160 * fbm(x / 900 + 5, z / 900);
    case 'canyon': { const base = 4 + 8 * fbm(x / 220, z / 220); const wall = 62 * smooth(34, 72, d) * (0.65 + 0.55 * fbm(x / 160 + 3, z / 160)); return base + wall + smooth(1500, 3000, r) * 120 * fbm(x / 600, z / 600); }
    case 'coast': { const cs = z - (I.maxZ + 70); const land = 18 + 45 * fbm(x / 500, z / 500) + smooth(900, 2200, r) * 120; return cs > 0 ? land + (-24 - land) * smooth(0, 60, cs) : land; }
    case 'mountain': return 30 + 170 * Math.pow(fbm(x / 650, z / 650), 1.6) + Math.max(0, d - 220) * 0.42 * (0.6 + 0.6 * fbm(x / 400, z / 400)) + smooth(1500, 3200, r) * 400;
    case 'volcano': { const vr = Math.hypot(x - I.x, z - I.z), R = Math.max(140, Math.min(420, I.d * 1.6)), H = Math.min(300, R * 0.95); let cone = vr < R ? H * Math.pow(1 - vr / R, 1.25) : 0; if (vr < R * 0.16) cone = H * Math.pow(1 - 0.16, 1.25) - (R * 0.16 - vr) * 0.9; return 4 + 14 * fbm(x / 300, z / 300) + cone + smooth(1500, 3200, r) * 240 * fbm(x / 700, z / 700); }
    case 'craters': { let h = 6 * fbm(x / 320, z / 320); for (const c of CRATERS) { const q = Math.hypot(x - c[0], z - c[1]) / c[2]; if (q < 1) h -= c[3] * (1 - q * q); else if (q < 1.45) h += c[3] * 0.35 * (1 - (q - 1) / 0.45); } return h; }
  }
  return 0;
}
function terrainColor(th, h, ny, x, z) {
  const [A, B] = th.tcol, n = fbm(x / 60, z / 60, 3);
  let c = [A[0] + (B[0] - A[0]) * n, A[1] + (B[1] - A[1]) * n, A[2] + (B[2] - A[2]) * n];
  if (th.terrain === 'canyon') { const band = 0.5 + 0.5 * Math.sin(h * 0.45 + fbm(x / 90, z / 90) * 3); c = [0.55 + band * 0.25, 0.3 + band * 0.18, 0.18 + band * 0.12]; if (ny > 0.92) c = [0.78, 0.58, 0.4]; }
  if (th.terrain === 'mountain' && ny < 0.8) c = [0.45, 0.46, 0.48];
  if (th.terrain === 'volcano' && h > 60) { const k = smooth(60, 260, h); c = [c[0] + k * 0.05, c[1] - k * 0.02, c[2] - k * 0.03]; }
  if (th.terrain === 'coast' && h < 3) c = [0.8, 0.7, 0.5];
  if ((th.terrain === 'rolling') && ny < 0.82) c = [c[0] * 0.8 + 0.08, c[1] * 0.75 + 0.05, c[2] * 0.8 + 0.05];
  return c;
}
function gridLines(lo, hi, cell) {
  const out = []; for (let v = lo; v <= hi; v += cell) out.push(v);
  let st = cell, v = lo; const pre = []; while (v > lo - 4200) { st *= 1.28; v -= st; pre.push(v); }
  st = cell; v = out[out.length - 1]; while (v < hi + 4200) { st *= 1.28; v += st; out.push(v); }
  return pre.reverse().concat(out);
}
function buildTerrain(th) {
  const T = TK, I = INF, cell = QS.cell;
  const xs = gridLines(I.minX - 260, I.maxX + 260, cell), zs = gridLines(I.minZ - 260, I.maxZ + 260, cell), nx = xs.length, nz = zs.length;
  const H = new Float32Array(nx * nz), pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = xs[i], z = zs[j], k = j * nx + i, n = nearTrack(x, z, 3);
    let h = natural(th, x, z, n.d);
    if (n.i >= 0) { const ty = T.Y[n.i] - 0.18; if (n.d < 24) h = ty; else h = ty + (h - ty) * smooth(24, th.blend, n.d); }
    H[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; uv[k * 2] = x / 12; uv[k * 2 + 1] = z / 12;
  }
  const idx = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal, col = new Float32Array(nx * nz * 3);
  for (let k = 0; k < nx * nz; k++) { const c = terrainColor(th, H[k], nrm.getY(k), pos[k * 3], pos[k * 3 + 2]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2]; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const tex = groundTex(th.ground);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: th.ground === 'snow' ? 0.7 : 0.95, metalness: 0 }));
  m.receiveShadow = true; WORLD.add(m);
  TERR = { xs, zs, nx, nz, H };
}
function bsearch(a, v) { let lo = 0, hi = a.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m] <= v) lo = m; else hi = m - 1; } return lo; }
function terrainH(x, z) {
  const t = TERR; if (!t) return 0;
  const i = bsearch(t.xs, x), j = bsearch(t.zs, z), fx = clamp((x - t.xs[i]) / (t.xs[i + 1] - t.xs[i]), 0, 1), fz = clamp((z - t.zs[j]) / (t.zs[j + 1] - t.zs[j]), 0, 1);
  const k = j * t.nx + i, a = t.H[k], b = t.H[k + 1], c = t.H[k + t.nx], d = t.H[k + t.nx + 1];
  return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}

// ---------- sky & lights ----------
const sky = new Sky(); sky.scale.setScalar(12000);
const sunDir = new THREE.Vector3();
const sun = new THREE.DirectionalLight(0xffffff, 2.5);
if (QS.sh) { sun.castShadow = true; sun.shadow.mapSize.set(QS.sh, QS.sh); const c = sun.shadow.camera; c.left = -75; c.right = 75; c.top = 75; c.bottom = -75; c.near = 20; c.far = 700; c.updateProjectionMatrix(); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; }
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
scene.add(sun, sun.target, hemi);
let SKY = null, envRT = null;
function gradDome(top, hor, bot) {
  const g = new THREE.SphereGeometry(10000, 32, 20), p = g.attributes.position, col = new Float32Array(p.count * 3), A = new THREE.Color(top), Bc = new THREE.Color(hor), C = new THREE.Color(bot), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10000; if (y > 0) t.copy(Bc).lerp(A, Math.pow(y, 0.6)); else t.copy(Bc).lerp(C, Math.min(1, -y * 4)); col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
}
function makeStars(n, size) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { let x, y, z, l; do { x = rnd(-1, 1); y = rnd(-0.1, 1); z = rnd(-1, 1); l = x * x + y * y + z * z; } while (l > 1 || l < 0.05); const k = 9000 / Math.sqrt(l); pos[i * 3] = x * k; pos[i * 3 + 1] = y * k; pos[i * 3 + 2] = z * k; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false }));
}
const moonTex = () => TX('moonDisc', () => { const t = ctex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 60, 128, 128, 127); gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(0.62, 'rgba(255,250,230,1)'); gr.addColorStop(0.66, 'rgba(255,240,200,0.35)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(180,170,150,0.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(rnd(80, 176), rnd(80, 176), rnd(6, 18), 0, TAU); g.fill(); } }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
const earthTex = () => TX('earth', () => ctex(1024, 512, (g, w, h) => {
  g.fillStyle = '#1d4f9a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = ['#3a7a3a', '#6a8a3a', '#b39a64', '#4a6a2a'][i % 4]; g.beginPath(); const x = rnd(0, w), y = rnd(h * 0.15, h * 0.85); for (let k = 0; k < 9; k++) g.ellipse(x + rnd(-60, 60), y + rnd(-40, 40), rnd(20, 70), rnd(14, 46), rnd(0, 3), 0, TAU); g.fill(); }
  g.fillStyle = '#f0f4f8'; g.fillRect(0, 0, w, h * 0.06); g.fillRect(0, h * 0.94, w, h * 0.06);
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(20, 90), rnd(5, 16), rnd(-0.3, 0.3), 0, TAU); g.fill(); }
}));
function setSky(th) {
  if (SKY) { for (const o of SKY.objs) { scene.remove(o); if (o !== sky && o.geometry) { o.geometry.dispose(); o.material.dispose(); } } }
  SKY = { objs: [] };
  const S = th.sky;
  sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - (S.elev || 30)), THREE.MathUtils.degToRad(S.az || 200));
  const env = new THREE.Scene();
  let main;
  if (S.type === 'sky') { const u = sky.material.uniforms; u.turbidity.value = S.turb; u.rayleigh.value = S.ray; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.8; u.sunPosition.value.copy(sunDir); main = sky; }
  else main = gradDome(S.top, S.hor, S.bot);
  env.add(main);
  const gc = new THREE.Color(th.tcol[0][0], th.tcol[0][1], th.tcol[0][2]).multiplyScalar(0.7);
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(5000, 32), new THREE.MeshBasicMaterial({ color: gc })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -40; env.add(gnd);
  if (envRT) envRT.dispose();
  envRT = pmrem.fromScene(env, 0.02, 0.1, 14000); scene.environment = envRT.texture;
  gnd.geometry.dispose(); gnd.material.dispose();
  scene.add(main); SKY.objs.push(main); SKY.main = main;
  if (S.stars) { const st = makeStars(Math.floor(2200 * S.stars), 1.6); st.material.opacity = S.type === 'grad' && S.top === 0x000000 ? 1 : 0.8; scene.add(st); SKY.objs.push(st); SKY.stars = st; }
  if (S.moon) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), fog: false, depthWrite: false, toneMapped: false })); sp.position.copy(sunDir).multiplyScalar(8000); sp.scale.set(700, 700, 1); scene.add(sp); SKY.objs.push(sp); }
  if (S.earth) { const e = new THREE.Mesh(new THREE.SphereGeometry(950, 48, 32), new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.8, fog: false })); e.position.set(-0.35, 0.42, 0.84).normalize().multiplyScalar(7600); e.rotation.y = 2.2; scene.add(e); SKY.objs.push(e); SKY.earth = e; }
  scene.fog = th.fog ? new THREE.Fog(th.fog[0], th.fog[1], th.fog[2]) : null;
  sun.color.set(th.sun[0]); sun.intensity = th.sun[1];
  hemi.color.set(th.hemi[0]); hemi.groundColor.set(th.hemi[1]); hemi.intensity = th.hemi[2];
  renderer.toneMappingExposure = th.exp * EXPO;
}

// ---------- road, walls ----------
function stripGeo(latA, latB, yOff, vLen, i0, i1, uMap) {
  const pos = [], uv = [], nrm = [], idx = []; let k = 0;
  for (let ii = i0; ii <= i1; ii++) {
    const i = ii % TK.N, s = ii * TK.ds, rx = -TK.TZ[i], rz = TK.TX[i], y = TK.Y[i] + yOff;
    pos.push(TK.X[i] + rx * latA, y, TK.Z[i] + rz * latA, TK.X[i] + rx * latB, y, TK.Z[i] + rz * latB);
    const v = uMap ? (ii - i0) / Math.max(1, i1 - i0) : s / vLen;
    uv.push(0, v, 1, v); nrm.push(0, 1, 0, 0, 1, 0);
    if (k > 0) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    k++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
function wallGeo(side, lat, y0, y1, uLen) {
  const pos = [], uv = [], nrm = [], idx = [];
  for (let ii = 0; ii <= TK.N; ii++) {
    const i = ii % TK.N, s = ii * TK.ds, rx = -TK.TZ[i], rz = TK.TX[i], x = TK.X[i] + rx * lat, z = TK.Z[i] + rz * lat, y = TK.Y[i];
    const u = side > 0 ? -s / uLen : s / uLen; pos.push(x, y + y0, z, x, y + y1, z); uv.push(u, 0, u, 1); nrm.push(-side * rx, 0, -side * rz, -side * rx, 0, -side * rz);
    if (ii > 0) { const a = (ii - 1) * 2, b = a + 1, c = a + 2, d = a + 3; if (side > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
const add = (o) => { WORLD.add(o); return o; };
function buildRoad(th) {
  const T = TK;
  const kind = th.road;
  const tex = TX('asph_' + kind, () => kind === 'moon' ? asphaltTex('#5d5c5a', '#7fd0ff') : kind === 'wet' ? asphaltTex('#3a3c40', '#e6e6e0') : kind === 'dusty' ? asphaltTex('#5a5048', '#f0e8dc') : asphaltTex());
  const bump = TX('asphBump', () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); speckle(g, w, h, 14000, 30, 230, 0.3, 0.8); }, false));
  const mat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: bump, bumpScale: 0.7, roughness: kind === 'wet' ? 0.32 : 0.86, metalness: kind === 'wet' ? 0.08 : 0, ...off(-1, -4) });
  const road = add(new THREE.Mesh(stripGeo(-RL.ROAD_HALF - 0.3, RL.ROAD_HALF + 0.3, 0.03, 10, 0, T.N), mat)); road.receiveShadow = true;
  // kerbs on corners
  if (kind !== 'moon') {
    const kmat = new THREE.MeshStandardMaterial({ map: kerbTex(), roughness: 0.6, ...off(-2, -8) });
    for (const side of [-1, 1]) {
      const fl = new Uint8Array(T.N);
      for (let i = 0; i < T.N; i++) { const R = 1 / Math.max(Math.abs(T.K[i]), 1e-5), inside = T.K[i] > 0 ? -1 : 1; if ((R < 150 && inside === side) || R < 80) for (let o = -8; o <= 8; o++) fl[(i + o + T.N) % T.N] = 1; }
      let start = fl.indexOf(0); if (start < 0) start = 0; let runS = -1;
      for (let k = 1; k <= T.N; k++) {
        const ii = start + k, on = fl[ii % T.N];
        if (on && runS < 0) runS = ii - 1;
        if ((!on || k === T.N) && runS >= 0) { const a = side < 0 ? -(RL.ROAD_HALF + 1.35) : RL.ROAD_HALF - 0.05, b = side < 0 ? -(RL.ROAD_HALF - 0.05) : RL.ROAD_HALF + 1.35; add(new THREE.Mesh(stripGeo(a, b, 0.05, 3, runS, ii), kmat)).receiveShadow = true; runS = -1; }
      }
    }
  }
  // walls
  const W = th.walls;
  for (const side of [-1, 1]) {
    const lat = side * RL.WALL_D;
    if (W === 'ads') {
      add(new THREE.Mesh(wallGeo(side, lat, -0.4, 1.15, 22), new THREE.MeshStandardMaterial({ map: adTex(), roughness: 0.55, side: THREE.DoubleSide }))).receiveShadow = true;
      add(new THREE.Mesh(stripGeo(side < 0 ? lat - 0.3 : lat, side < 0 ? lat : lat + 0.3, 1.15, 5, 0, T.N), new THREE.MeshStandardMaterial({ color: th.ground === 'snow' ? 0xf4f7fb : 0x9a9b98, roughness: 0.9 })));
    } else if (W === 'jersey') {
      const jt = TX('jersey', () => ctex(256, 64, (g, w, h) => { g.fillStyle = '#b8b8b2'; g.fillRect(0, 0, w, h); speckle(g, w, h, 3000, 120, 200, 0.2, 0.5); g.fillStyle = '#ffb000'; g.fillRect(120, 20, 16, 10); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, 0, 3, h); }));
      add(new THREE.Mesh(wallGeo(side, lat, -0.4, 0.95, 6), new THREE.MeshStandardMaterial({ map: jt, roughness: 0.85, side: THREE.DoubleSide }))).receiveShadow = true;
      add(new THREE.Mesh(stripGeo(side < 0 ? lat - 0.35 : lat, side < 0 ? lat : lat + 0.35, 0.95, 5, 0, T.N), new THREE.MeshStandardMaterial({ color: 0xb8b8b2, roughness: 0.9 })));
    } else {
      add(new THREE.Mesh(wallGeo(side, lat, -0.4, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0x3a3c44, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide })));
      add(new THREE.Mesh(stripGeo(side < 0 ? lat - 0.25 : lat, side < 0 ? lat : lat + 0.25, 0.46, 5, 0, T.N), new THREE.MeshBasicMaterial({ color: 0x5fd8ff, toneMapped: false })));
    }
  }
  // start line & grid
  const p0 = RL.pointAt(T, 0, 0);
  const sl = add(new THREE.Mesh(new THREE.PlaneGeometry(RL.ROAD_HALF * 2 + 0.6, 1.6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: checkTex(), roughness: 0.7, ...off(-3, -12) })));
  sl.position.set(p0.x, p0.y + 0.045, p0.z); sl.rotation.y = p0.h;
  const gm = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.7, ...off(-3, -12) });
  for (let k = 0; k < 8; k++) { const p = RL.pointAt(T, T.L - 14 - k * 9 + 2.6, k % 2 ? 3 : -3); const m = add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.18).rotateX(-Math.PI / 2), gm)); m.position.set(p.x, p.y + 0.045, p.z); m.rotation.y = p.h; }
}

// ---------- structures ----------
const concrete = new THREE.MeshStandardMaterial({ color: 0xbdbcb6, roughness: 0.88 });
const steel = new THREE.MeshStandardMaterial({ color: 0xd9dbe0, roughness: 0.35, metalness: 0.7 });
let startLights = [];
function gantry(s, text, bg, fg, half, lights) {
  const p = RL.pointAt(TK, s, 0), g = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.h; add(g);
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.6, 0.9), steel); m.position.set(sx * half, 3.4, 0); m.castShadow = true; g.add(m); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 0.9, 1.5, 1.0), steel); beam.position.y = 7.0; beam.castShadow = true; g.add(beam);
  const bt = bannerTex(text, bg, fg);
  for (const sz of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(half * 2 - 1, 1.3), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.5, emissive: 0xffffff, emissiveMap: bt, emissiveIntensity: THEME.night ? 0.8 : 0 })); b.position.set(0, 7.0, sz * 0.51); if (sz < 0) b.rotation.y = Math.PI; g.add(b); }
  if (lights) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 0.5), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.5 })); box.position.set(0, 5.75, -0.1); g.add(box);
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.33, 20), new THREE.MeshBasicMaterial({ color: 0x2a2a2a, toneMapped: false })); l.position.set((k - 1) * 1.25, 5.75, -0.36); l.rotation.y = Math.PI; g.add(l); startLights.push(l); }
  }
}
function sideGroup(s, side, dist) { const p = RL.pointAt(TK, s, side * (RL.WALL_D + (dist || 2))), g = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.h + (side > 0 ? Math.PI : 0); add(g); return g; }
function grandstand(s, len) {
  const g = sideGroup(s, -1);
  const base = new THREE.Mesh(new THREE.BoxGeometry(2, 2.4, len), concrete); base.position.set(1, 1.2, 0); base.castShadow = base.receiveShadow = true; g.add(base);
  const ang = Math.atan2(7.4, 13.5), sl = Math.hypot(7.4, 13.5), ct = crowdTex().clone(); ct.needsUpdate = true; ct.repeat.set(1, len / 26);
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(sl, len).rotateX(-Math.PI / 2).rotateZ(ang), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9 })); cr.position.set(2 + 6.75, 2.4 + 3.7, 0); cr.receiveShadow = true; g.add(cr);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.6, 11, len), concrete); back.position.set(15.8, 5.5, 0); back.castShadow = true; g.add(back);
  const under = new THREE.Mesh(new THREE.BoxGeometry(14, 6, len), concrete); under.position.set(9, -3, 0); g.add(under);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(18, 0.35, len + 2), new THREE.MeshStandardMaterial({ color: 0xf0f0f2, roughness: 0.4, metalness: 0.3 })); roof.position.set(8, 13.4, 0); roof.rotation.z = -0.07; roof.castShadow = true; g.add(roof);
  for (let z = -len / 2; z <= len / 2; z += 22) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 13.5, 0.5), steel); pl.position.set(15.4, 6.7, z); g.add(pl); }
  const b2 = bannerTex('SEBI & PAPÀ RACING', '#c81e28', '#fff').clone(); b2.needsUpdate = true; b2.repeat.set(len / 40, 1);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.4), new THREE.MeshStandardMaterial({ map: b2, roughness: 0.5 })); front.position.set(-0.02, 1.4, 0); front.rotation.y = -Math.PI / 2; g.add(front);
}
function pits(s) {
  const g = sideGroup(s, 1), len = 150;
  const facade = TX('facade', () => ctex(2048, 128, (c, w, h) => { c.fillStyle = '#e4e4e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c2a3c'; c.fillRect(0, 8, w, 34); for (let k = 0; k < 14; k++) { const x = k * w / 14 + 10; c.fillStyle = '#2b2d31'; c.fillRect(x, 56, w / 14 - 20, 72); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 60; y < 128; y += 7) c.fillRect(x, y, w / 14 - 20, 2); c.fillStyle = ['#c81e28', '#1f5fd6', '#f08a1c', '#2a1446', '#1f6b3a'][k % 5]; c.fillRect(x, 48, w / 14 - 20, 6); } }));
  const b = new THREE.Mesh(new THREE.BoxGeometry(12, 7.5, len), [concrete, new THREE.MeshStandardMaterial({ map: facade, roughness: 0.6 }), concrete, concrete, concrete, concrete]); b.position.set(6, 3.75, 0); b.castShadow = b.receiveShadow = true; g.add(b);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(9, 17, 9), concrete); tw.position.set(8, 8.5, len / 2 + 8); tw.castShadow = true; g.add(tw);
  const tg = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.2, 10.5), new THREE.MeshPhysicalMaterial({ color: 0x1b2a3c, roughness: 0.05, metalness: 0.6, clearcoat: 1 })); tg.position.set(8, 18.6, len / 2 + 8); g.add(tg);
}

// ---------- props ----------
function scatter(n, dMin, dMax, opts = {}) {
  const I = INF, pts = [], span = opts.span || 700; let guard = 0;
  while (pts.length < n && guard++ < n * 30) {
    const x = rnd(I.minX - span, I.maxX + span), z = rnd(I.minZ - span, I.maxZ + span), q = nearTrack(x, z, 4);
    if (q.d < dMin || q.d > dMax) continue;
    if (q.i >= 0) { const s = q.i * TK.ds; if ((s < 230 || s > TK.L - 130) && q.d < 60) continue; }
    if (opts.test && !opts.test(x, z)) continue;
    pts.push([x, terrainH(x, z), z]);
  }
  return pts;
}
function instanced(geo, mat, pts, place, shadow) {
  if (!pts.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, pts.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
  pts.forEach((p, k) => { const r = place(p, v, q, s, col, k); m.compose(v, q, s); im.setMatrixAt(k, m); if (r !== false) im.setColorAt(k, col); });
  im.castShadow = !!shadow && !!QS.sh; im.receiveShadow = false; add(im); return im;
}
const UP = new THREE.Vector3(0, 1, 0);
function trees(n, conFrac, dark) {
  const pts = scatter(Math.round(n * QS.dens), RL.WALL_D + 8, 900);
  const con = pts.filter(() => rnd() < conFrac), brd = pts.filter(p => !con.includes(p));
  let crownG = new THREE.IcosahedronGeometry(1, QS.det + 1); crownG.deleteAttribute('normal'); crownG.deleteAttribute('uv'); crownG = mergeVertices(crownG);
  { const p = crownG.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n2 = 1 + 0.16 * Math.sin(x * 4.1 + 1.3) * Math.cos(z * 3.7) + 0.12 * Math.sin(y * 5.3 + x * 2.1); p.setXYZ(i, x * n2, y * n2 * 0.86, z * n2); uv[i * 2] = Math.atan2(z, x) / TAU * 3; uv[i * 2 + 1] = y * 1.5; } crownG.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); crownG.computeVertexNormals(); }
  const conG = mergeGeometries([new THREE.ConeGeometry(1, 1, 10, 1, true).translate(0, 0.5, 0), new THREE.ConeGeometry(0.72, 0.8, 10, 1, true).translate(0, 0.85, 0), new THREE.ConeGeometry(0.45, 0.6, 9, 1, true).translate(0, 1.2, 0)]);
  const trunkG = new THREE.CylinderGeometry(0.14, 0.24, 1, 7).translate(0, 0.5, 0);
  const L = dark ? [0.26, 0.4] : [0.32, 0.5];
  instanced(crownG, new THREE.MeshStandardMaterial({ map: leafTex(), roughness: 0.9 }), brd, (p, v, q, s, col) => { const r = rnd(2.6, 4.6), t = rnd(2.2, 3.6); v.set(p[0], p[1] + t + r * 0.7, p[2]); q.setFromAxisAngle(UP, rnd(0, TAU)); s.set(r * rnd(0.9, 1.15), r, r * rnd(0.9, 1.15)); col.setHSL(rnd(0.2, 0.3), rnd(0.35, 0.6), rnd(L[0], L[1])); p.r = r; p.t = t; }, QS.treeSh);
  instanced(conG, new THREE.MeshStandardMaterial({ map: leafTex(), roughness: 0.9, side: THREE.DoubleSide }), con, (p, v, q, s, col) => { const h = rnd(6, 11), r = h * rnd(0.26, 0.33); v.set(p[0], p[1] + 1.2, p[2]); q.setFromAxisAngle(UP, rnd(0, TAU)); s.set(r, h, r); col.setHSL(rnd(0.3, 0.38), rnd(0.3, 0.5), rnd(0.18, 0.3)); }, QS.treeSh);
  instanced(trunkG, new THREE.MeshStandardMaterial({ map: barkTex(), roughness: 0.95 }), pts, (p, v, q, s) => { v.set(p[0], p[1] - 0.3, p[2]); q.identity(); if (p.r) s.set(p.r * 0.32, p.t + p.r * 0.6 + 0.3, p.r * 0.32); else s.set(1.3, 2.7, 1.3); return false; });
}
function snowPines(n) {
  const pts = scatter(Math.round(n * QS.dens), RL.WALL_D + 8, 900);
  const parts = [[1, 1, 0.5], [0.74, 0.85, 0.95], [0.5, 0.7, 1.35]].map(([r, h, y]) => { const g = new THREE.ConeGeometry(r, h, 10, 2).translate(0, y, 0); const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - (y - h / 2)) / h, w = t > 0.4 ? 0.95 : 0.25; const k = t > 0.4 ? 1 : 0; c[i * 3] = k ? 0.94 : 0.16; c[i * 3 + 1] = k ? 0.96 : 0.3; c[i * 3 + 2] = k ? 1 : 0.2; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; });
  instanced(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), pts, (p, v, q, s, col) => { const h = rnd(6, 12); v.set(p[0], p[1], p[2]); q.setFromAxisAngle(UP, rnd(0, TAU)); s.set(h * 0.3, h, h * 0.3); col.setRGB(1, 1, 1); }, QS.treeSh);
}
function rocks(n, color, big) {
  let g = new THREE.IcosahedronGeometry(1, 1); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.75 + 0.5 * hash2(Math.round(x * 50), Math.round(z * 50 + y * 30)); p.setXYZ(i, x * k, y * k * 0.7, z * k); }
  g = g.toNonIndexed(); g.computeVertexNormals();
  const pts = scatter(Math.round(n * QS.dens), RL.WALL_D + 4, 800), c = new THREE.Color(color);
  instanced(g, new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.92, flatShading: true }), pts, (p, v, q, s, col) => { const r = big && rnd() < 0.25 ? rnd(5, 12) : rnd(0.6, 3); v.set(p[0], p[1] + r * 0.15, p[2]); q.setFromEuler(new THREE.Euler(rnd(-0.3, 0.3), rnd(0, TAU), rnd(-0.3, 0.3))); s.set(r * rnd(0.8, 1.4), r, r * rnd(0.8, 1.3)); col.copy(c).multiplyScalar(rnd(0.75, 1.15)); }, true);
}
function cacti(n) {
  const parts = [new THREE.CylinderGeometry(0.35, 0.4, 5, 10).translate(0, 2.5, 0), new THREE.SphereGeometry(0.35, 10, 6).translate(0, 5, 0),
    new THREE.CylinderGeometry(0.25, 0.25, 1.2, 8).rotateZ(Math.PI / 2).translate(0.75, 2.2, 0), new THREE.CylinderGeometry(0.25, 0.25, 1.8, 8).translate(1.3, 3.0, 0), new THREE.SphereGeometry(0.25, 8, 6).translate(1.3, 3.9, 0),
    new THREE.CylinderGeometry(0.22, 0.22, 1.0, 8).rotateZ(Math.PI / 2).translate(-0.65, 3.0, 0), new THREE.CylinderGeometry(0.22, 0.22, 1.3, 8).translate(-1.1, 3.6, 0), new THREE.SphereGeometry(0.22, 8, 6).translate(-1.1, 4.25, 0)];
  instanced(mergeGeometries(parts), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), scatter(Math.round(n * QS.dens), RL.WALL_D + 5, 600), (p, v, q, s, col) => { const k = rnd(0.7, 1.4); v.set(p[0], p[1] - 0.2, p[2]); q.setFromAxisAngle(UP, rnd(0, TAU)); s.set(k, k, k); col.setHSL(0.3, 0.45, rnd(0.25, 0.35)); }, true);
}
function palms(n) {
  const pts = scatter(Math.round(n * QS.dens), RL.WALL_D + 5, 500, { test: (x, z) => terrainH(x, z) > 1 });
  const seg = []; for (let k = 0; k < 6; k++) seg.push(new THREE.CylinderGeometry(0.2 - k * 0.012, 0.24 - k * 0.012, 1.6, 8).translate(k * k * 0.03, 0.8 + k * 1.5, 0));
  const frondTex = TX('frond', () => { const t = ctex(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#3f7a2a'; g.fillRect(w / 2 - 3, 0, 6, h); for (let y = 10; y < h - 10; y += 9) { const l = (1 - Math.abs(y / h - 0.45) * 1.6) * w * 0.48; g.fillStyle = `hsl(${rnd(90, 110)},45%,${rnd(25, 38)}%)`; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 - l, y + 22); g.lineTo(w / 2 - l + 6, y + 26); g.lineTo(w / 2, y + 8); g.lineTo(w / 2 + l - 6, y + 26); g.lineTo(w / 2 + l, y + 22); g.closePath(); g.fill(); } }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
  const fr = []; for (let k = 0; k < 8; k++) { const g = new THREE.PlaneGeometry(1.4, 4.6, 1, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 2.3; p.setXYZ(i, p.getX(i), -0.08 * y * y, y); } g.rotateY(k / 8 * TAU); g.translate(0.27, 9.5, 0); fr.push(g); }
  instanced(mergeGeometries(seg), new THREE.MeshStandardMaterial({ map: barkTex(), roughness: 0.9 }), pts, (p, v, q, s) => { v.set(p[0], p[1] - 0.2, p[2]); q.setFromAxisAngle(UP, (p.a = rnd(0, TAU))); const k = (p.k = rnd(0.85, 1.25)); s.set(k, k, k); return false; }, true);
  instanced(mergeGeometries(fr), new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 }), pts, (p, v, q, s, col) => { v.set(p[0], p[1] - 0.2, p[2]); q.setFromAxisAngle(UP, p.a); s.set(p.k, p.k, p.k); col.setRGB(1, 1, 1); }, true);
}
function deadTrees(n) {
  const parts = [new THREE.CylinderGeometry(0.12, 0.3, 6, 6).translate(0, 3, 0), new THREE.CylinderGeometry(0.06, 0.12, 2.5, 5).rotateZ(0.8).translate(0.9, 4.2, 0), new THREE.CylinderGeometry(0.05, 0.1, 2, 5).rotateZ(-0.9).translate(-0.7, 3.4, 0), new THREE.CylinderGeometry(0.04, 0.08, 1.6, 5).rotateX(0.9).translate(0, 5.2, 0.6)];
  instanced(mergeGeometries(parts), new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.95 }), scatter(Math.round(n * QS.dens), RL.WALL_D + 6, 700), (p, v, q, s, col) => { const k = rnd(0.8, 1.5); v.set(p[0], p[1] - 0.2, p[2]); q.setFromAxisAngle(UP, rnd(0, TAU)); s.set(k, k, k); col.setRGB(1, 1, 1); }, true);
}
const NIGHT = { lamps: [], pools: null };
function city() {
  const winTex = (seed) => TX('win' + seed, () => { const t = ctex(256, 512, (g, w, h) => { g.fillStyle = '#20242c'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 14) { const lit = rnd() < 0.42; g.fillStyle = lit ? ['#ffe2a0', '#fff2d0', '#a8d8ff', '#ffd080'][Math.floor(rnd(0, 4))] : '#0d1016'; g.fillRect(x, y, 9, 10); } }); return t; });
  const classes = [[18, 40, 220], [40, 80, 120], [80, 150, 50]];
  classes.forEach(([h0, h1, n], ci) => {
    const tex = winTex(ci), mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.4, roughness: 0.6, metalness: 0.2 });
    const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    tex.repeat.set(1, 1);
    const pts = scatter(Math.round(n * Math.max(0.6, QS.dens)), RL.WALL_D + 10 + ci * 20, 260 + ci * 400, { span: 900 });
    instanced(g, mat, pts, (p, v, q, s, col) => { const h = rnd(h0, h1), w = rnd(16, 34), d = rnd(16, 34); v.set(p[0], p[1] - 1, p[2]); q.setFromAxisAngle(UP, rnd(0, TAU)); s.set(w, h, d); col.setHSL(rnd(0.55, 0.65), rnd(0, 0.15), rnd(0.55, 0.85)); }, true);
  });
  // neon signs on poles beside the track
  const words = [['PIX ENERGY', '#ffd21f'], ['GLITCH OIL', '#c59bff'], ['DASH MOTORS', '#42f5c8'], ['GRUMBO', '#4fb3ff'], ['SEBI & PAPÀ', '#ff3b6b'], ['NEON', '#16d6c6'], ['PIZZA', '#ff8a2a'], ['NIGHT RACE', '#ff2fa8']];
  for (let k = 0; k < 10; k++) {
    const [w, c] = words[k % words.length], t = TX('neon' + w, () => ctex(512, 128, (g, W, H) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H); g.shadowColor = c; g.shadowBlur = 18; g.fillStyle = c; fitText(g, w, W - 40, 80, 'italic'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, W / 2, H / 2 + 4); }));
    const s = 300 + k * (TK.L - 400) / 10, side = k % 2 ? 1 : -1, p = RL.pointAt(TK, s, side * (RL.WALL_D + 6));
    const m = add(new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide }))); m.position.set(p.x, p.y + 9, p.z); m.rotation.y = p.h + Math.PI / 2 * side;
    const pole = add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 9, 8), steel)); pole.position.set(p.x, p.y + 4.5, p.z);
  }
}
function lamps(spacing, night) {
  const pts = [];
  for (let s = 0; s < TK.L; s += spacing) for (const side of [-1, 1]) { if ((s / spacing) % 2 === (side > 0 ? 0 : 1)) continue; const p = RL.pointAt(TK, s, side * (RL.WALL_D + 1.2)), q = RL.pointAt(TK, s, side * (RL.WALL_D - 3.5)); pts.push({ p, q, side }); }
  const poleG = mergeGeometries([new THREE.CylinderGeometry(0.14, 0.2, 10, 8).translate(0, 5, 0), new THREE.BoxGeometry(0.2, 0.2, 4.2).translate(0, 10, 2.0)]);
  const headG = new THREE.BoxGeometry(0.7, 0.18, 1.1).translate(0, 9.85, 4.0);
  const place = (o, v, q, s) => { v.set(o.p.x, o.p.y, o.p.z); q.setFromAxisAngle(UP, o.p.h + (o.side > 0 ? Math.PI / 2 : -Math.PI / 2)); s.set(1, 1, 1); return false; };
  instanced(poleG, steel, pts, place, false);
  instanced(headG, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: night ? 3 : 0.2 }), pts, place, false);
  if (night) {
    const pool = radial('pool', [[0, 'rgba(255,214,150,0.55)'], [0.5, 'rgba(255,200,130,0.22)'], [1, 'rgba(255,190,120,0)']]);
    instanced(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, ...off(-6, -24) }), pts, (o, v, q, s) => { v.set(o.q.x, o.q.y + 0.08, o.q.z); q.identity(); s.set(1, 1, 1); return false; }, false);
    const gp = new Float32Array(pts.length * 3); pts.forEach((o, k) => { const sh = Math.sin(o.p.h + (o.side > 0 ? Math.PI / 2 : -Math.PI / 2)), ch = Math.cos(o.p.h + (o.side > 0 ? Math.PI / 2 : -Math.PI / 2)); gp[k * 3] = o.p.x + sh * 4; gp[k * 3 + 1] = o.p.y + 9.7; gp[k * 3 + 2] = o.p.z + ch * 4; });
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    add(new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTex(), size: 9, color: 0xffd8a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  }
}
const LAVA = { tex: null, mats: [] };
function lavaTex() { return TX('lava', () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#ff6a10'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); g.fillStyle = `rgba(${rnd(120, 200) | 0},${rnd(10, 40) | 0},0,${rnd(0.3, 0.8).toFixed(2)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(6, 26), rnd(4, 14), rnd(0, 3), 0, TAU); g.fill(); } for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,${rnd(200, 255) | 0},120,${rnd(0.3, 0.7).toFixed(2)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 6), rnd(1, 3)); } })); }
function volcanoFx() {
  const t = lavaTex(), mat = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xffffff }); LAVA.mats.push(mat); LAVA.tex = t;
  const pts = scatter(Math.round(14 * Math.max(0.6, QS.dens)), 30, 90);
  for (const p of pts) { const r = rnd(6, 12), m = add(new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), mat)); m.position.set(p[0], p[1] + 0.35, p[2]); }
  const I = INF, top = terrainH(I.x, I.z);
  const crater = add(new THREE.Mesh(new THREE.CircleGeometry(Math.max(20, I.d * 0.2), 32).rotateX(-Math.PI / 2), mat)); crater.position.set(I.x, top + 2, I.z);
  const gl = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff5a10, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))); gl.position.set(I.x, top + 30, I.z); gl.scale.set(260, 160, 1);
  LAVA.plume = [I.x, top + 6, I.z];
}
function sea() {
  const nt = TX('waves', () => ctex(256, 256, (g, w, h) => { const img = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = TAU * x / w, b = TAU * y / h; const dx = Math.cos(a * 3 + Math.sin(b * 2)) * 0.5 + Math.cos(a * 7 + b * 5) * 0.25, dy = Math.cos(b * 4 + Math.sin(a * 3)) * 0.5 + Math.sin(a * 5 - b * 6) * 0.25; const i = (y * w + x) * 4; img.data[i] = 128 + dx * 90; img.data[i + 1] = 128 + dy * 90; img.data[i + 2] = 255; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); }, false));
  nt.repeat.set(220, 220);
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x174a6e, roughness: 0.1, metalness: 0.1, normalMap: nt, normalScale: new THREE.Vector2(0.6, 0.6) })));
  m.position.set(INF.cx, 0, INF.cz); LAVA.sea = nt;
  // lighthouse
  const p = RL.pointAt(TK, 120, -(RL.WALL_D + 30)), y = terrainH(p.x, p.z);
  const lt = TX('lhouse', () => ctex(32, 256, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#f4f4f0' : '#c8121d'; g.fillRect(0, k * 32, 32, 32); } }));
  const tower = add(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 24, 20), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.6 }))); tower.position.set(p.x, y + 12, p.z); tower.castShadow = true;
  const lamp = add(new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 3, 16), new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffe090, emissiveIntensity: 2 }))); lamp.position.set(p.x, y + 25.5, p.z);
}
function moonBase() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xe8eaee, roughness: 0.4, metalness: 0.3 });
  for (let k = 0; k < 4; k++) { const p = RL.pointAt(TK, 60 + k * 26, -(RL.WALL_D + 14 + (k % 2) * 8)), y = terrainH(p.x, p.z); const d = add(new THREE.Mesh(new THREE.SphereGeometry(6 + k, 24, 12, 0, TAU, 0, Math.PI / 2), mat)); d.position.set(p.x, y - 0.3, p.z); d.castShadow = true; }
  const p = RL.pointAt(TK, 40, RL.WALL_D + 10), y = terrainH(p.x, p.z);
  const mast = add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 14, 8), steel)); mast.position.set(p.x, y + 7, p.z);
  const dish = add(new THREE.Mesh(new THREE.SphereGeometry(3, 20, 10, 0, TAU, 0, Math.PI / 3), mat)); dish.position.set(p.x, y + 14, p.z); dish.rotation.x = Math.PI * 0.7;
  const flag = add(new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshStandardMaterial({ map: bannerTex('SEBI & PAPÀ', '#c81e28', '#ffffff'), side: THREE.DoubleSide }))); flag.position.set(p.x + 2.2, y + 11.5, p.z);
}
function highwayPoles() { lamps(60, false); }

// ---------- patches (ice, puddles, sand) ----------
function buildPatches(Wr) {
  const tex = {
    ice: softRect('ice', (g, w, h) => { g.fillStyle = '#cfe8ff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = rnd(0.5, 2); g.beginPath(); g.moveTo(rnd(0, w), rnd(0, h)); g.lineTo(rnd(0, w), rnd(0, h)); g.stroke(); } }),
    puddle: softRect('puddle', (g, w, h) => { g.fillStyle = '#20262c'; g.fillRect(0, 0, w, h); }),
    sand: softRect('sandp', (g, w, h) => { g.fillStyle = '#d6b07a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, 120, 220, 0.2, 0.5, 1, 2, (v, a) => `rgba(${v},${v * 0.8 | 0},${v * 0.55 | 0},${a.toFixed(2)})`); })
  };
  const mats = {
    ice: new THREE.MeshStandardMaterial({ map: tex.ice, transparent: true, roughness: 0.06, metalness: 0.2, depthWrite: false, ...off(-4, -16) }),
    puddle: new THREE.MeshStandardMaterial({ map: tex.puddle, transparent: true, opacity: 0.92, roughness: 0.02, metalness: 0.4, depthWrite: false, ...off(-4, -16) }),
    sand: new THREE.MeshStandardMaterial({ map: tex.sand, transparent: true, roughness: 1, depthWrite: false, ...off(-4, -16) })
  };
  for (const p of Wr.patches) { const i0 = Math.floor(p.s0 / TK.ds), i1 = i0 + Math.ceil(p.len / TK.ds); const m = add(new THREE.Mesh(stripGeo(p.lat0, p.lat1, 0.06, 1, i0, i1, true), mats[p.type])); m.receiveShadow = true; }
}

// ---------- assemble ----------
let THEME = THEMES.day;
function disposeWorld() {
  if (!WORLD) return;
  WORLD.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); });
  scene.remove(WORLD); WORLD = null;
}
function buildWorld(Wr, envKey, trackKey) {
  disposeWorld();
  WORLD = new THREE.Group(); scene.add(WORLD);
  THEME = THEMES[envKey]; TK = Wr.track; TIDX = indexTrack(TK); startLights = []; LAVA.mats = []; LAVA.plume = null; LAVA.sea = null;
  INF = infield(TK);
  if (THEME.terrain === 'craters') { const r = RL.rng(77); CRATERS = []; for (let k = 0; k < 70; k++) CRATERS.push([INF.cx + (r() - 0.5) * 3000, INF.cz + (r() - 0.5) * 2600, 15 + r() * 70, 4 + r() * 10]); }
  setSky(THEME);
  safe('terrain', () => buildTerrain(THEME));
  buildRoad(THEME);
  const [ba, bc] = THEME.bannerA, [bb, bd] = THEME.bannerB;
  safe('gantry', () => gantry(4, ba, bc, '#ffffff', RL.ROAD_HALF + 2.6, true));
  safe('bridges', () => { gantry(TK.L * 0.38, bb, bd, '#ffffff', RL.WALL_D + 1.4, false); gantry(TK.L * 0.72, ADS[(trackKey.length) % ADS.length][0], ADS[(trackKey.length) % ADS.length][1], ADS[(trackKey.length) % ADS.length][2], RL.WALL_D + 1.4, false); });
  if (THEME.stands) safe('stands', () => grandstand(118, THEME.pits ? 176 : 110));
  if (THEME.pits) safe('pits', () => pits(110));
  const P = THEME.props;
  if (P.trees) safe('trees', () => trees(430 * P.trees, P.conifer, THEME === THEMES.rain));
  if (P.snowpines) safe('pines', () => snowPines(380 * P.snowpines));
  if (P.rocks) safe('rocks', () => rocks(140 * P.rocks, { canyon: 0xb0623a, snow: 0x8a8e94, volcano: 0x2a2220, moon: 0x8c8b88, sunset: 0x9a8a78 }[THEME === THEMES.canyon ? 'canyon' : THEME === THEMES.snow ? 'snow' : THEME === THEMES.volcano ? 'volcano' : THEME === THEMES.moon ? 'moon' : 'sunset'] || 0x888888, THEME === THEMES.canyon));
  if (P.cacti) safe('cacti', () => cacti(120 * P.cacti));
  if (P.palms) safe('palms', () => palms(150 * P.palms));
  if (P.deadtrees) safe('dead', () => deadTrees(120 * P.deadtrees));
  if (P.city) safe('city', () => city());
  if (P.lamps) safe('lamps', () => lamps(46, true));
  if (P.poles) safe('poles', () => highwayPoles());
  if (P.lava) safe('lava', () => volcanoFx());
  if (P.base) safe('moonbase', () => moonBase());
  if (THEME.sea) safe('sea', () => sea());
  safe('patches', () => buildPatches(Wr));
  setWeather(THEME.weather);
}
