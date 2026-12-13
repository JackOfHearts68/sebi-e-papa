// ===== FX: particles, weather, audio =====
function makeParticles(n, blending) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), sz = new Float32Array(n), al = new Float32Array(n), cl = new Float32Array(n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('psize', new THREE.BufferAttribute(sz, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('palpha', new THREE.BufferAttribute(al, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('pcol', new THREE.BufferAttribute(cl, 3).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: puffTex() }, scale: { value: 500 } },
    vertexShader: 'attribute float psize; attribute float palpha; attribute vec3 pcol; varying float vA; varying vec3 vC; uniform float scale;\nvoid main(){ vA = palpha; vC = pcol; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = psize * scale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying float vA; varying vec3 vC;\nvoid main(){ vec4 t = texture2D(map, gl_PointCoord); if (t.a * vA < 0.01) discard; gl_FragColor = vec4(vC, t.a * vA); }',
    transparent: true, depthWrite: false, blending
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
  return { pts, mat, n, pos, sz, al, cl, life: new Float32Array(n), max: new Float32Array(n), vel: new Float32Array(n * 3), s0: new Float32Array(n), s1: new Float32Array(n), a0: new Float32Array(n), grav: new Float32Array(n), next: 0 };
}
const smoke = makeParticles(260, THREE.NormalBlending), sparks = makeParticles(120, THREE.AdditiveBlending), plume = makeParticles(90, THREE.NormalBlending);
function emit(P, x, y, z, vx, vy, vz, life, s0, s1, a0, r, g, b, grav = 0) {
  const i = P.next; P.next = (P.next + 1) % P.n;
  P.pos[i * 3] = x; P.pos[i * 3 + 1] = y; P.pos[i * 3 + 2] = z; P.vel[i * 3] = vx; P.vel[i * 3 + 1] = vy; P.vel[i * 3 + 2] = vz;
  P.life[i] = life; P.max[i] = life; P.s0[i] = s0; P.s1[i] = s1; P.a0[i] = a0; P.cl[i * 3] = r; P.cl[i * 3 + 1] = g; P.cl[i * 3 + 2] = b; P.grav[i] = grav;
}
function updParticles(P, dt) {
  for (let i = 0; i < P.n; i++) {
    if (P.life[i] <= 0) { P.al[i] = 0; continue; }
    P.life[i] -= dt; const t = 1 - P.life[i] / P.max[i];
    P.vel[i * 3 + 1] -= P.grav[i] * dt; const damp = Math.exp(-1.6 * dt);
    P.vel[i * 3] *= damp; P.vel[i * 3 + 2] *= damp;
    P.pos[i * 3] += P.vel[i * 3] * dt; P.pos[i * 3 + 1] += P.vel[i * 3 + 1] * dt; P.pos[i * 3 + 2] += P.vel[i * 3 + 2] * dt;
    P.sz[i] = P.s0[i] + (P.s1[i] - P.s0[i]) * t; P.al[i] = P.life[i] > 0 ? P.a0[i] * (1 - t) * Math.min(1, t * 8) : 0;
  }
  const g = P.pts.geometry; g.attributes.position.needsUpdate = g.attributes.psize.needsUpdate = g.attributes.palpha.needsUpdate = g.attributes.pcol.needsUpdate = true;
}
function sparkBurst(x, y, z, n, power, col) {
  const c = col || [1, 0.72, 0.25];
  for (let k = 0; k < n; k++) { const a = rnd(0, TAU), s = rnd(2, 6) * power; emit(sparks, x, y, z, Math.cos(a) * s, rnd(1.5, 5) * power, Math.sin(a) * s, rnd(0.25, 0.55), 0.16, 0.05, 1, c[0], c[1] * rnd(0.85, 1.15), c[2], 14); }
}
function dustBurst(x, y, z, n, col, size = 4) { for (let k = 0; k < n; k++) { const a = rnd(0, TAU), s = rnd(1, 5); emit(smoke, x, y + 0.5, z, Math.cos(a) * s, rnd(0.5, 3), Math.sin(a) * s, rnd(1.2, 2.4), size * 0.4, size * 1.6, 0.5, col[0], col[1], col[2]); } }

// ---------- weather ----------
let WEATHER = null;
function setWeather(kind) {
  if (WEATHER) { scene.remove(WEATHER.obj); WEATHER.obj.geometry.dispose(); WEATHER.obj.material.dispose(); if (WEATHER.emb) { scene.remove(WEATHER.emb); } WEATHER = null; }
  if (!kind) return;
  const n = Math.round((kind === 'rain' ? 1500 : 1400) * Math.max(0.5, QS.dens)), box = [70, 36, 70];
  if (kind === 'rain') {
    const pos = new Float32Array(n * 6), base = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { base[i * 3] = rnd(-box[0], box[0]); base[i * 3 + 1] = rnd(0, box[1]); base[i * 3 + 2] = rnd(-box[2], box[2]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    const obj = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xb8c4d0, transparent: true, opacity: 0.42, depthWrite: false }));
    obj.frustumCulled = false; scene.add(obj); WEATHER = { kind, obj, base, n, box, t: 0 };
  } else {
    const pos = new Float32Array(n * 3), base = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { base[i * 3] = rnd(-box[0], box[0]); base[i * 3 + 1] = rnd(0, box[1]); base[i * 3 + 2] = rnd(-box[2], box[2]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    const obj = new THREE.Points(g, new THREE.PointsMaterial({ map: puffTex(), color: kind === 'snow' ? 0xffffff : 0x55504c, size: kind === 'snow' ? 0.32 : 0.22, transparent: true, depthWrite: false, opacity: 0.9 }));
    obj.frustumCulled = false; scene.add(obj); WEATHER = { kind, obj, base, n, box, t: 0 };
  }
}
function updWeather(dt) { if (WEATHER) WEATHER.t += dt; }
function fillWeather(cam) {
  if (!WEATHER) return;
  const W2 = WEATHER, c = cam.position, p = W2.obj.geometry.attributes.position.array, b = W2.base, [bx, by, bz] = W2.box;
  const fall = W2.kind === 'rain' ? 28 : W2.kind === 'snow' ? 2.2 : 1.4;
  const wrap = (v, r) => ((v % (2 * r)) + 3 * r) % (2 * r) - r;
  for (let i = 0; i < W2.n; i++) {
    const x = wrap(b[i * 3] - c.x + (W2.kind === 'rain' ? 0 : Math.sin(W2.t * 0.6 + i) * 1.5), bx) + c.x;
    const y = ((b[i * 3 + 1] - W2.t * fall) % by + by) % by + c.y - by * 0.35;
    const z = wrap(b[i * 3 + 2] - c.z, bz) + c.z;
    if (W2.kind === 'rain') { p[i * 6] = x; p[i * 6 + 1] = y; p[i * 6 + 2] = z; p[i * 6 + 3] = x + 0.12; p[i * 6 + 4] = y - 0.9; p[i * 6 + 5] = z + 0.08; }
    else { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; }
  }
  W2.obj.geometry.attributes.position.needsUpdate = true;
}

// ---------- audio ----------
const AU = {
  ctx: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = this.ctx = new C(), master = this.master = ctx.createGain(); master.gain.value = MUTED ? 0 : 0.6; master.connect(ctx.destination);
    const mkVoice = () => {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square';
      const g2 = ctx.createGain(); g2.gain.value = 0.35; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 2.5;
      const eg = ctx.createGain(); eg.gain.value = 0; const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      o1.connect(f); o2.connect(g2); g2.connect(f); f.connect(eg); if (pan) { eg.connect(pan); pan.connect(master); } else eg.connect(master); o1.start(); o2.start();
      return { o1, o2, filt: f, eg, pan };
    };
    this.voices = [mkVoice(), mkVoice()];
    const nb = this.nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, freq, q) => { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; const bf = ctx.createBiquadFilter(); bf.type = type; bf.frequency.value = freq; bf.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(bf); bf.connect(g); g.connect(master); s.start(); return g; };
    this.wind = loop('bandpass', 700, 0.6); this.skid = loop('bandpass', 1500, 5); this.rumble = loop('lowpass', 180, 1); this.rain = loop('highpass', 2500, 0.5); this.roar = loop('lowpass', 400, 0.8);
  },
  mute(m) { if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.6, this.ctx.currentTime, 0.05); },
  silence() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const g of [this.voices[0].eg, this.voices[1].eg, this.wind, this.skid, this.rumble, this.rain, this.roar]) g.gain.setTargetAtTime(0, t, 0.06); },
  engine(P, on, phase, extra = {}, vi = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime, V = this.voices[vi], det = vi ? 1.035 : 1;
    const kmh = Math.abs(P.vf) * 3.6, gears = [0, 60, 100, 140, 180, 225, 400];
    let g = 1; while (g < 6 && kmh > gears[g]) g++;
    let rpm = (kmh - gears[g - 1]) / (gears[g] - gears[g - 1]); if (g === 1) rpm = kmh / 60;
    if (phase === 'countdown') rpm = P.inp.thr ? 0.85 : 0.05;
    if (P.air) rpm = Math.min(1.1, rpm + 0.3);
    rpm = clamp(rpm, 0, 1.1);
    const f0 = 46 + rpm * 118 + (g > 1 ? 16 : 0);
    V.o1.frequency.setTargetAtTime(f0 * det, t, 0.03); V.o2.frequency.setTargetAtTime(f0 * 2.01 * det, t, 0.03);
    V.filt.frequency.setTargetAtTime(450 + rpm * 1500 + P.inp.thr * 900, t, 0.05);
    V.eg.gain.setTargetAtTime(on ? (0.09 + P.inp.thr * 0.09) * (extra.vol || 1) : 0, t, 0.06);
    if (V.pan) V.pan.pan.setTargetAtTime(extra.pan || 0, t, 0.1);
    if (vi) return;
    const sp = P.speed / 70;
    this.wind.gain.setTargetAtTime(on ? Math.min(0.22, sp * sp * 0.22) : 0, t, 0.1);
    this.skid.gain.setTargetAtTime(on && P.slip > 3 && P.speed > 8 ? Math.min(0.2, (P.slip - 3) * 0.05) : 0, t, 0.05);
    this.rumble.gain.setTargetAtTime(on && !P.onRoad && P.speed > 3 ? 0.5 : 0, t, 0.08);
    this.rain.gain.setTargetAtTime(on && extra.rain ? 0.12 : 0, t, 0.3);
    this.roar.gain.setTargetAtTime(extra.roar || 0, t, 0.2);
  },
  hit(v, metal) {
    if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime, a = clamp(v / 18, 0.08, 0.7);
    const s = ctx.createBufferSource(); s.buffer = this.nb; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = metal ? 2400 : 900; const g = ctx.createGain();
    g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + 0.4);
    if (metal) for (const fr of [260, 410, 690]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'square'; o.frequency.value = fr * (0.9 + Math.random() * 0.2); og.gain.setValueAtTime(a * 0.12, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(og); og.connect(this.master); o.start(t); o.stop(t + 0.55); }
  },
  boom(v = 1) { if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = this.nb; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(60, t + 0.8); const g = ctx.createGain(); g.gain.setValueAtTime(0.6 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.0); s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + 1.1); },
  beep(fr, d = 0.25, vol = 0.25) { if (!this.ctx) return; const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.05); },
  chime() { [660, 880, 1320].forEach((f, k) => setTimeout(() => this.beep(f, 0.22, 0.18), k * 70)); },
  whoosh() { if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = this.nb; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.6); const g = ctx.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.9); s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + 1); }
};
