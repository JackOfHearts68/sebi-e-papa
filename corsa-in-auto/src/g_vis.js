// ===== VISUALS: cars, trucks, debris =====
function taper(g, fn) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * fn(p.getX(i), p.getY(i))); p.needsUpdate = true; }
function topUV(g) { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + 1) / 2; uv[i * 2 + 1] = (p.getZ(i) + 2.4) / 4.8; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
const CG = (() => {
  const s = new THREE.Shape();
  s.moveTo(-2.18, 0.3); s.lineTo(1.95, 0.26);
  s.quadraticCurveTo(2.29, 0.27, 2.27, 0.42); s.quadraticCurveTo(2.17, 0.57, 1.55, 0.65); s.quadraticCurveTo(0.95, 0.73, 0.5, 0.77);
  s.lineTo(-1.25, 0.81); s.quadraticCurveTo(-1.95, 0.85, -2.21, 0.8); s.quadraticCurveTo(-2.33, 0.62, -2.27, 0.42); s.quadraticCurveTo(-2.26, 0.3, -2.18, 0.3);
  let body = new THREE.ExtrudeGeometry(s, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.07, bevelSegments: 4, curveSegments: 10, steps: 1 });
  body.translate(0, 0, -0.86);
  taper(body, (x, y) => { let f = 1; if (x > 1.3) f -= (x - 1.3) / 0.98 * 0.14; if (x < -1.5) f -= (-1.5 - x) / 0.8 * 0.07; if (y > 0.6) f -= (y - 0.6) * 0.3; return f; });
  body.rotateY(-Math.PI / 2); body = toCreasedNormals(body, Math.PI / 5); topUV(body);
  const gs = new THREE.Shape();
  gs.moveTo(0.66, 0.74); gs.quadraticCurveTo(0.25, 0.93, -0.1, 1.1); gs.lineTo(-0.85, 1.12); gs.quadraticCurveTo(-1.5, 1.02, -1.8, 0.8); gs.lineTo(0.66, 0.74);
  let glass = new THREE.ExtrudeGeometry(gs, { depth: 1.3, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 3, curveSegments: 8, steps: 1 });
  glass.translate(0, 0, -0.65); taper(glass, (x, y) => 1 - Math.max(0, y - 0.8) * 0.5); glass.rotateY(-Math.PI / 2); glass = toCreasedNormals(glass, Math.PI / 5);
  const tire = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 30, 1).rotateZ(Math.PI / 2);
  const disc = new THREE.CylinderGeometry(0.24, 0.24, 0.03, 24).rotateZ(Math.PI / 2).translate(0.135, 0, 0);
  const sp = []; for (let k = 0; k < 5; k++) sp.push(new THREE.BoxGeometry(0.04, 0.21, 0.06).translate(0, 0.115, 0).rotateX(k * TAU / 5).translate(0.155, 0, 0));
  sp.push(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 12).rotateZ(Math.PI / 2).translate(0.16, 0, 0));
  sp.push(new THREE.TorusGeometry(0.235, 0.02, 6, 28).rotateY(Math.PI / 2).translate(0.15, 0, 0));
  const spokes = mergeGeometries(sp.map(g => { g.deleteAttribute('uv'); return g; }));
  const arch = new THREE.CircleGeometry(0.44, 24, 0, Math.PI);
  const wing = new THREE.BoxGeometry(3.6, 0.07, 1.5).translate(1.8, 0, 0);
  { const p = wing.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) * (1 - x / 3.6 * 0.55) - x * 0.25); } wing.computeVertexNormals(); }
  return { body, glass, tire, disc, spokes, arch, wing };
})();
const MAT = {
  glass: new THREE.MeshPhysicalMaterial({ color: 0x0b0e13, metalness: 0.3, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 }),
  carbon: new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.45, metalness: 0.4 }),
  tire: new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 }),
  rim: new THREE.MeshStandardMaterial({ color: 0xc9ccd3, metalness: 1, roughness: 0.22 }),
  disc: new THREE.MeshStandardMaterial({ color: 0x2b2d32, metalness: 0.8, roughness: 0.4 }),
  arch: new THREE.MeshBasicMaterial({ color: 0x040404 }),
  head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2dc, emissiveIntensity: 1.4, roughness: 0.2 }),
  flame: new THREE.MeshBasicMaterial({ color: 0x6fb8ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  rflame: new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  blob: new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, color: 0x000000, ...off(-4, -16) }),
  beam: new THREE.MeshBasicMaterial({ map: radial('beam', [[0, 'rgba(255,244,220,0.5)'], [0.55, 'rgba(255,240,210,0.18)'], [1, 'rgba(255,240,210,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, ...off(-6, -24) })
};
function liveryTex(base, stripe) { return ctex(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = stripe; g.fillRect(w * 0.37, 0, w * 0.08, h); g.fillRect(w * 0.55, 0, w * 0.08, h); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); }); }
function numTex(n, stripe) { return ctex(128, 128, (g) => { g.fillStyle = '#f6f6f2'; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.fill(); g.lineWidth = 6; g.strokeStyle = stripe; g.stroke(); g.fillStyle = '#111'; g.font = 'italic bold 76px Impact, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 68); }); }
function labelSprite(text, color = '#ffd21f') {
  const t = ctex(512, 128, (g, w, h) => { g.fillStyle = 'rgba(15,15,18,0.85)'; g.beginPath(); g.roundRect ? g.roundRect(8, 16, w - 16, h - 32, 20) : g.rect(8, 16, w - 16, h - 32); g.fill(); g.fillStyle = color; fitText(g, text.toUpperCase(), w - 50, 64, 'italic bold'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text.toUpperCase(), w / 2, h / 2 + 2); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(3.2, 0.8, 1); return sp;
}
function makeCarMesh(color, stripe, num, opts = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';
  const paint = new THREE.MeshPhysicalMaterial({ map: liveryTex(color, stripe), metalness: color === '#141518' || color === '#1a0f0c' ? 0.35 : 0.5, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 });
  const owned = [paint];
  const add2 = (geo, mat, x, y, z, parent = body, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast && !!QS.sh; parent.add(m); return m; };
  add2(CG.body, paint, 0, 0, 0); add2(CG.glass, MAT.glass, 0, 0, 0);
  add2(new THREE.BoxGeometry(1.7, 0.07, 0.45), MAT.carbon, 0, 0.19, 2.12);
  for (const sx of [-1, 1]) add2(new THREE.BoxGeometry(0.08, 0.1, 2.3), MAT.carbon, sx * 0.93, 0.24, 0.0);
  add2(new THREE.BoxGeometry(1.6, 0.12, 0.3), MAT.carbon, 0, 0.27, -2.24);
  for (const sx of [-1, 1]) { add2(new THREE.BoxGeometry(0.05, 0.3, 0.16), MAT.carbon, sx * 0.55, 0.98, -1.98); add2(new THREE.BoxGeometry(0.04, 0.24, 0.44), MAT.carbon, sx * 0.88, 1.14, -2.04); }
  add2(new THREE.BoxGeometry(1.76, 0.05, 0.42), paint, 0, 1.13, -2.04);
  for (const sx of [-1, 1]) add2(new THREE.BoxGeometry(0.38, 0.07, 0.06), MAT.head, sx * 0.6, 0.54, 2.2, body, false);
  const tail = new THREE.MeshStandardMaterial({ color: 0x3a0000, emissive: 0xff1414, emissiveIntensity: 0.9, roughness: 0.3 }); owned.push(tail);
  for (const sx of [-1, 1]) add2(new THREE.BoxGeometry(0.42, 0.07, 0.06), tail, sx * 0.58, 0.7, -2.34, body, false);
  const nt = new THREE.MeshStandardMaterial({ map: numTex(num, stripe), roughness: 0.4, transparent: true, ...off(-1, -2) }); owned.push(nt);
  for (const sx of [-1, 1]) { const d = add2(new THREE.PlaneGeometry(0.52, 0.52), nt, sx * 0.966, 0.5, -0.2, body, false); d.rotation.y = sx * Math.PI / 2; }
  const flames = [];
  for (const sx of [-1, 1]) { add2(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10).rotateX(Math.PI / 2), MAT.rim, sx * 0.32, 0.27, -2.33, body, false); const f = add2(new THREE.ConeGeometry(0.11, 0.8, 10).rotateX(-Math.PI / 2), MAT.flame, sx * 0.32, 0.27, -2.8, body, false); f.visible = false; flames.push(f); }
  for (const [sx, z] of [[-1, 1.38], [1, 1.38], [-1, -1.35], [1, -1.35]]) { const a = add2(CG.arch, MAT.arch, sx * 0.968, 0.34, z, body, false); a.rotation.y = sx * Math.PI / 2; }
  const wheels = [];
  for (const [sx, z] of [[-1, 1.38], [1, 1.38], [-1, -1.35], [1, -1.35]]) {
    const piv = new THREE.Group(); piv.position.set(sx * 0.84, 0.34, z); root.add(piv);
    const spin = new THREE.Group(); spin.scale.x = sx; piv.add(spin);
    add2(CG.tire, MAT.tire, 0, 0, 0, spin); add2(CG.disc, MAT.disc, 0, 0, 0, spin, false); add2(CG.spokes, MAT.rim, 0, 0, 0, spin, false);
    wheels.push({ piv, spin, front: z > 0 });
  }
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.2).rotateX(-Math.PI / 2), MAT.blob); blob.position.y = 0.05; root.add(blob);
  // finale parts
  const wings = new THREE.Group(); body.add(wings); wings.visible = false;
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(CG.wing, paint); w.position.set(sx * 0.7, 0.62, -0.3); w.scale.x = sx; w.castShadow = !!QS.sh; wings.add(w); }
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.9), paint); fin.position.set(0, 1.55, -1.9); wings.add(fin);
  const rockets = new THREE.Group(); body.add(rockets); rockets.visible = false; const rflames = [];
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.8, 14).rotateX(Math.PI / 2), MAT.rim); r.position.set(sx * 1.25, 0.45, -1.2); rockets.add(r); const f = new THREE.Mesh(new THREE.ConeGeometry(0.26, 2.6, 12).rotateX(-Math.PI / 2), MAT.rflame); f.position.set(sx * 1.25, 0.45, -3.4); rockets.add(f); rflames.push(f); }
  return { root, body, wheels, tail, flames, wings, rockets, rflames, owned, spinA: 0, roll: 0, pitch: 0 };
}
let carVis = [], headSpot = null;
function buildCars(Wr) {
  for (const v of carVis) { scene.remove(v.root); v.owned.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }
  carVis = [];
  const nums = [7, 11, 23, 4, 9, 14, 3, 17];
  Wr.cars.forEach((c, k) => {
    const v = makeCarMesh(c.color, c.stripe, c.player ? (c.hid ? 2 : 1) : nums[k % nums.length]);
    if (c.rival) { v.label = labelSprite(c.name); v.label.position.y = 2.3; v.root.add(v.label); }
    if (THEME.night) { const b = new THREE.Mesh(new THREE.PlaneGeometry(7, 18).rotateX(-Math.PI / 2), MAT.beam); b.position.set(0, 0.07, 10.5); v.root.add(b); }
    scene.add(v.root); carVis.push(v);
  });
  if (THEME.night) Wr.cars.forEach((c, k) => { if (!c.player) return; const sp = new THREE.SpotLight(0xfff2dc, 900, 120, 0.5, 0.6, 1.6); sp.position.set(0, 1, 1.5); const tgt = new THREE.Object3D(); tgt.position.set(0, 0, 25); carVis[k].root.add(sp, tgt); sp.target = tgt; });
}
// ---------- trucks ----------
const barrelMats = [new THREE.MeshStandardMaterial({ map: barrelTex(), roughness: 0.45, metalness: 0.45 }), new THREE.MeshStandardMaterial({ map: capTex(), roughness: 0.5, metalness: 0.4 })];
barrelMats.push(barrelMats[1]);
const barrelG = new THREE.CylinderGeometry(0.33, 0.33, 0.92, 20, 1);
function makeTruck(mega) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.rotation.order = 'YXZ';
  const purple = new THREE.MeshPhysicalMaterial({ color: mega ? 0x3a1868 : 0x4a2878, roughness: 0.3, metalness: 0.45, clearcoat: 0.8 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.7, metalness: 0.3 });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = !!QS.sh; o.receiveShadow = true; body.add(o); return o; };
  const logo = bannerTex('GLITCH OIL', '#2a1446', '#c59bff');
  const L = mega ? 2 : 1, back = mega ? -10.5 : -1.3;
  box(1.5, 0.55, mega ? 21 : 11.4, dark, 0, 0.95, mega ? -4.5 : -0.4);
  box(2.5, 2.5, 2.4, purple, 0, 2.3, 4.4); box(2.52, 0.9, 1.0, purple, 0, 1.3, 5.25);
  const ws = box(2.3, 1.0, 0.06, MAT.glass, 0, 2.95, 5.61); ws.rotation.x = -0.12;
  for (const sx of [-1, 1]) box(0.04, 0.8, 1.3, MAT.glass, sx * 1.255, 2.95, 4.75);
  box(2.2, 0.55, 0.08, MAT.rim, 0, 1.35, 5.77); box(2.6, 0.3, 0.3, MAT.rim, 0, 0.75, 5.75);
  for (const sx of [-1, 1]) box(0.3, 0.16, 0.06, MAT.head, sx * 0.95, 1.05, 5.79);
  for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshStandardMaterial({ map: logo, roughness: 0.5 })); d.position.set(sx * 1.262, 2.0, 4.35); d.rotation.y = sx * Math.PI / 2; body.add(d); }
  box(2.5, 1.7, 0.16, purple, 0, 2.25, 3.05);
  { const hb = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.6), new THREE.MeshStandardMaterial({ map: logo, roughness: 0.5 })); hb.position.set(0, 2.35, 2.96); hb.rotation.y = Math.PI; body.add(hb); }
  if (mega) { for (const sx of [-1, 1]) box(0.18, 2.2, 0.18, MAT.rim, sx * 1.1, 4.2, 3.3); box(2.6, 0.8, 2.2, purple, 0, 4.05, 4.3); }
  const bi = new THREE.InstancedMesh(barrelG, barrelMats, 18 * L); let k = 0; const m4 = new THREE.Matrix4();
  for (let t = 0; t < L; t++) {
    const z0 = t ? back : -1.3;
    box(2.5, 0.25, 8.4, new THREE.MeshStandardMaterial({ color: 0x4b3a2b, roughness: 0.9 }), 0, 1.35, z0);
    for (const sx of [-1, 1]) box(0.08, 0.35, 8.4, MAT.rim, sx * 1.22, 1.62, z0);
    for (const x of [-0.78, 0, 0.78]) for (const dz of [-3.5, -2.55, -1.6, -0.65, 0.3, 1.25]) { m4.makeRotationY(rnd(0, TAU)); m4.setPosition(x, 1.94, z0 + dz); bi.setMatrixAt(k++, m4); }
    if (mega) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1.0), new THREE.MeshStandardMaterial({ map: logo, roughness: 0.5, side: THREE.DoubleSide })); sd.position.set(1.27, 1.0, z0); sd.rotation.y = Math.PI / 2; body.add(sd); }
  }
  bi.castShadow = !!QS.sh; body.add(bi);
  box(0.12, 2.0, 0.12, MAT.rim, 1.05, 3.6, 3.35);
  const beacon = box(0.5, 0.2, 0.3, new THREE.MeshStandardMaterial({ color: 0x663300, emissive: 0xff8a00, emissiveIntensity: 1.5 }), 0, mega ? 4.55 : 3.65, 4.6);
  const tail = new THREE.MeshStandardMaterial({ color: 0x3a0000, emissive: 0xff1414, emissiveIntensity: 1.2 });
  const rearZ = mega ? back - 4.25 : -5.55;
  for (const sx of [-1, 1]) box(0.4, 0.15, 0.05, tail, sx * 0.95, 1.15, rearZ);
  if (mega) box(2.4, 0.35, 0.3, MAT.rim, 0, 0.9, rearZ - 0.1);
  const wheels = [];
  const axles = mega ? [[4.3, 0], [-3.4, 1], [-4.6, 1], [back - 2.2, 1], [back - 3.4, 1]] : [[4.3, 0], [-3.4, 1], [-4.6, 1]];
  for (const [z, w2] of axles) for (const sx of [-1, 1]) {
    const sp = new THREE.Group(); sp.position.set(sx * (1.0 + w2 * 0.05), 0.52, z); body.add(sp);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.45 + w2 * 0.2, 24).rotateZ(Math.PI / 2), MAT.tire); t.castShadow = !!QS.sh; sp.add(t);
    sp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.47 + w2 * 0.2, 12).rotateZ(Math.PI / 2), MAT.rim));
    wheels.push(sp);
  }
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(3.8, mega ? 23 : 12.5).rotateX(-Math.PI / 2), MAT.blob); blob.position.set(0, 0.05, mega ? -4.5 : -0.2); g.add(blob);
  if (mega) { body.scale.setScalar(1.25); blob.scale.setScalar(1.25); }
  scene.add(g);
  return { root: g, body, wheels, beacon, spin: 0 };
}
let truckVis = null, megaVis = null;
function buildTrucks(Wr) {
  for (const v of [truckVis, megaVis]) if (v) scene.remove(v.root);
  truckVis = Wr.truck ? makeTruck(false) : null;
  megaVis = Wr.mega ? makeTruck(true) : null;
}
// ---------- debris ----------
const rockG = (() => { let g = new THREE.IcosahedronGeometry(0.95, 1); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.8 + 0.4 * hash2(Math.round(p.getX(i) * 40), Math.round(p.getZ(i) * 40 + p.getY(i) * 20)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.85, p.getZ(i) * k); } g = g.toNonIndexed(); g.computeVertexNormals(); return g; })();
const coneTex = () => TX('conet', () => ctex(64, 128, (g) => { g.fillStyle = '#ff6a10'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#f4f4f4'; g.fillRect(0, 40, 64, 18); g.fillRect(0, 80, 64, 14); }));
const debVis = [];
function debrisMesh(type) {
  const g = new THREE.Group(), roll = new THREE.Group(); g.add(roll);
  let m;
  if (type === 'barrel') { m = new THREE.Mesh(barrelG, barrelMats); m.rotation.z = Math.PI / 2; }
  else if (type === 'cone') { m = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.75, 14).translate(0, 0.42, 0), new THREE.MeshStandardMaterial({ map: coneTex(), roughness: 0.6 })); const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.55).translate(0, 0.025, 0), new THREE.MeshStandardMaterial({ color: 0x222222 })); m.add(c, b); c.castShadow = !!QS.sh; }
  else { const lava = type === 'lava'; m = new THREE.Mesh(rockG, new THREE.MeshStandardMaterial({ map: rockTex(), color: lava ? 0x2a1a14 : THEME === THEMES.moon ? 0x8c8b88 : 0xa86a44, roughness: 0.9, flatShading: true, emissive: lava ? 0xff4a10 : 0x000000, emissiveIntensity: lava ? 2 : 0 })); }
  if (m.isMesh) m.castShadow = !!QS.sh;
  roll.add(m); g.visible = false; scene.add(g);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.2, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, ...off(-6, -24) })); ring.visible = false; scene.add(ring);
  return { g, roll, m, type, ring };
}
function clearDebris() { for (const v of debVis) { scene.remove(v.g); scene.remove(v.ring); } debVis.length = 0; }
const oilVis = new Map();
const oilMat = new THREE.MeshStandardMaterial({ map: blobAlpha('oilA', '8,8,10', 0.95), roughness: 0.06, metalness: 0.3, transparent: true, depthWrite: false, ...off(-5, -20) });
const fireMat = new THREE.MeshBasicMaterial({ map: blobAlpha('fireA', '255,110,20', 0.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, ...off(-5, -20) });
function clearOils() { for (const [, m] of oilVis) { scene.remove(m); m.geometry.dispose(); } oilVis.clear(); }
