// ===== RACE LOGIC v2 (pure JS, no THREE) =====
const RL = (() => {
const TAU = Math.PI * 2;
const ROAD_HALF = 7, WALL_D = 16, DS = 2, CAR_R = 1.05, CAR_OFF = 1.15;
const GRIP = 22, L_WB = 2.6, VMAX = 70, ACCEL = 10, BRAKE = 24;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- tracks ----------
const TRACKS = {
  park: { pts: [[-250, 0], [40, 0], [300, 0], [420, 45], [465, 160], [410, 275], [290, 300], [205, 245], [95, 255], [25, 335], [-95, 365], [-235, 350], [-320, 285], [-315, 205], [-345, 145], [-385, 125], [-425, 105], [-442, 62], [-420, 18], [-370, 0]], elev: [] },
  canyon: { pts: [[522, -50], [279, 130], [225, 397], [-77, 430], [-213, 201], [-424, 109], [-355, -110], [-308, -258], [-94, -252], [202, -226], [478, -231]], elev: [[1, 4, 0.3], [3, 2.5, 1.2]] },
  city: { pts: [[446, 32], [428, 192], [176, 230], [-3, 277], [-246, 328], [-323, 137], [-235, -10], [-288, -123], [-185, -262], [-18, -231], [174, -288], [282, -127]], elev: [[2, 1.2, 0]] },
  forest: { pts: [[517, 33], [347, 161], [297, 367], [-15, 363], [-206, 209], [-421, 157], [-432, 24], [-319, -119], [-275, -296], [-4, -308], [243, -264], [498, -160]], elev: [[2, 5, 0.5], [3, 3, 2.0]] },
  coast: { pts: [[512, 43], [367, 150], [345, 377], [-168, 415], [-290, 221], [-533, 128], [-589, -130], [-370, -224], [-149, -387], [165, -242], [507, -283]], elev: [[1, 7, 0.8], [4, 2, 0.3]], base: 16 },
  snow: { pts: [[393, -33], [370, 144], [241, 312], [7, 406], [-283, 338], [-261, 116], [-385, 16], [-370, -147], [-150, -165], [12, -325], [254, -285], [285, -147]], elev: [[1, 17, 0], [2, 5, 1.1]], base: 20 },
  volcano: { pts: [[480, 28], [370, 149], [222, 296], [25, 206], [-237, 345], [-359, 159], [-392, 25], [-503, -169], [-298, -361], [26, -356], [137, -213], [409, -222]], elev: [[1, 8, 2.0], [3, 3, 0.4]], base: 6 },
  highway: { pts: [[985, 10], [784, 454], [191, 630], [-523, 565], [-804, 205], [-770, -206], [-387, -510], [177, -634], [782, -457]], elev: [] },
  moon: { pts: [[338, -7], [355, 199], [151, 282], [-202, 380], [-260, 173], [-523, -24], [-421, -230], [-110, -245], [124, -413], [429, -201]], elev: [[2, 2.2, 0], [5, 0.6, 1]], base: 4, ramps: 4 }
};

function catmull(pts, per) {
  const out = [], n = pts.length, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let i = 0; i < n; i++) {
    const P0 = pts[(i - 1 + n) % n], P1 = pts[i], P2 = pts[(i + 1) % n], P3 = pts[(i + 2) % n];
    const t0 = 0, t1 = t0 + Math.sqrt(d(P0, P1)), t2 = t1 + Math.sqrt(d(P1, P2)), t3 = t2 + Math.sqrt(d(P2, P3));
    for (let k = 0; k < per; k++) {
      const t = t1 + (t2 - t1) * k / per, r = [];
      for (let c = 0; c < 2; c++) {
        const A1 = (t1 - t) / (t1 - t0) * P0[c] + (t - t0) / (t1 - t0) * P1[c];
        const A2 = (t2 - t) / (t2 - t1) * P1[c] + (t - t1) / (t2 - t1) * P2[c];
        const A3 = (t3 - t) / (t3 - t2) * P2[c] + (t - t2) / (t3 - t2) * P3[c];
        const B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2;
        const B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3;
        r.push((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2);
      }
      out.push(r);
    }
  }
  return out;
}

function buildTrack(def) {
  if (Array.isArray(def)) def = { pts: def, elev: [] };
  const dense = catmull(def.pts, 60), cum = [0];
  for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const Ltot = cum[dense.length], N = Math.round(Ltot / DS), ds = Ltot / N;
  let X = new Float32Array(N), Z = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = i * ds; while (cum[j + 1] < s) j++;
    const a = dense[j], b = dense[(j + 1) % dense.length], f = (s - cum[j]) / (cum[j + 1] - cum[j]);
    X[i] = a[0] + (b[0] - a[0]) * f; Z[i] = a[1] + (b[1] - a[1]) * f;
  }
  const headings = (X, Z) => { const TH = new Float32Array(N); for (let i = 0; i < N; i++) { const p = (i - 1 + N) % N, q = (i + 1) % N; TH[i] = Math.atan2(X[q] - X[p], Z[q] - Z[p]); } return TH; };
  const curv = TH => { const k0 = new Float32Array(N), K = new Float32Array(N); for (let i = 0; i < N; i++) k0[i] = wrapA(TH[(i + 3) % N] - TH[(i - 3 + N) % N]) / (6 * ds); for (let i = 0; i < N; i++) { let s = 0; for (let w = -5; w <= 5; w++) s += k0[(i + w + N) % N]; K[i] = s / 11; } return K; };
  let TH = headings(X, Z), K = curv(TH);
  // start on the straightest stretch (grid behind, straight ahead)
  if (def.start !== false) {
    let best = 0, bs = -1;
    const back = Math.round(110 / ds), fwd = Math.round(200 / ds);
    for (let i = 0; i < N; i += 2) { let m = 0; for (let k = -back; k <= fwd; k++) m = Math.max(m, Math.abs(K[(i + k + N) % N])); const sc = 1 / Math.max(m, 1e-5); if (sc > bs) { bs = sc; best = i; } }
    const rot = a => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = a[(i + best) % N]; return o; };
    X = rot(X); Z = rot(Z); TH = rot(TH); K = rot(K);
  }
  const TX = new Float32Array(N), TZ = new Float32Array(N), VC = new Float32Array(N), Y = new Float32Array(N), SL = new Float32Array(N);
  for (let i = 0; i < N; i++) { TX[i] = Math.sin(TH[i]); TZ[i] = Math.cos(TH[i]); const R = 1 / Math.max(Math.abs(K[i]), 1e-4); VC[i] = Math.min(VMAX, Math.sqrt(GRIP * 0.95 * Math.max(R - 6, 12))); }
  const base = def.base || 0;
  for (let i = 0; i < N; i++) { const u = i / N; let y = base; for (const [f, a, p] of def.elev || []) y += a * Math.sin(TAU * f * u + p); Y[i] = y; }
  const ramps = [];
  if (def.ramps) {
    // kickers on straight-ish stretches, away from the start
    const cand = [];
    for (let i = Math.round(160 / ds); i < N - Math.round(160 / ds); i += 3) { let m = 0; for (let k = -14; k <= 55; k++) m = Math.max(m, Math.abs(K[(i + k + N) % N])); if (m < 1 / 150) cand.push([i, m]); }
    cand.sort((a, b) => a[1] - b[1]);
    for (const [i] of cand) { if (ramps.every(r => Math.min(Math.abs(r - i), N - Math.abs(r - i)) * ds > 280)) ramps.push(i); if (ramps.length >= def.ramps) break; }
    ramps.sort((a, b) => a - b);
    const up = Math.round(26 / ds), dn = Math.round(6 / ds), H = 2.0;
    for (const r of ramps) { for (let k = 0; k < up; k++) Y[(r - up + k + N) % N] += H * (k / up) ** 1.6; for (let k = 0; k < dn; k++) Y[(r + k) % N] += H * (1 - k / dn); }
  }
  for (let i = 0; i < N; i++) SL[i] = (Y[i] - Y[(i - 1 + N) % N]) / ds;
  return { N, L: Ltot, ds, X, Z, TX, TZ, TH, K, VC, Y, SL, ramps };
}

function nearest(T, x, z, hint) {
  let best = -1, bd = 1e18;
  if (hint < 0) { for (let i = 0; i < T.N; i++) { const d = (x - T.X[i]) ** 2 + (z - T.Z[i]) ** 2; if (d < bd) { bd = d; best = i; } } return best; }
  for (let o = -40; o <= 40; o++) { const i = (hint + o + T.N) % T.N, d = (x - T.X[i]) ** 2 + (z - T.Z[i]) ** 2; if (d < bd) { bd = d; best = i; } }
  return best;
}
function project(T, x, z, i) {
  const dx = x - T.X[i], dz = z - T.Z[i];
  const lat = dx * -T.TZ[i] + dz * T.TX[i];
  let s = i * T.ds + dx * T.TX[i] + dz * T.TZ[i];
  if (s < 0) s += T.L; if (s >= T.L) s -= T.L;
  return { lat, s };
}
function heightAt(T, s) { s = ((s % T.L) + T.L) % T.L; const f = s / T.ds, i = Math.floor(f) % T.N, n = (i + 1) % T.N, t = f - Math.floor(f); return T.Y[i] + (T.Y[n] - T.Y[i]) * t; }
function slopeAt(T, s) { s = ((s % T.L) + T.L) % T.L; const f = s / T.ds, i = Math.floor(f) % T.N, n = (i + 1) % T.N, t = f - Math.floor(f); return T.SL[i] + (T.SL[n] - T.SL[i]) * t; }
function pointAt(T, s, lat) {
  s = ((s % T.L) + T.L) % T.L;
  const f = s / T.ds, i = Math.floor(f) % T.N, n = (i + 1) % T.N, t = f - Math.floor(f);
  const x = T.X[i] + (T.X[n] - T.X[i]) * t, z = T.Z[i] + (T.Z[n] - T.Z[i]) * t;
  const tx = T.TX[i] + (T.TX[n] - T.TX[i]) * t, tz = T.TZ[i] + (T.TZ[n] - T.TZ[i]) * t, l = Math.hypot(tx, tz);
  return { x: x - tz / l * lat, z: z + tx / l * lat, y: T.Y[i] + (T.Y[n] - T.Y[i]) * t, h: Math.atan2(tx, tz), i };
}
const sGap = (T, a, b) => { let g = a - b; if (g < -T.L / 2) g += T.L; if (g > T.L / 2) g -= T.L; return g; };

// ---------- surfaces ----------
const SURF = {
  road: { grip: 1, latK: 10, drag: 0 }, grass: { grip: 0.6, latK: 5, drag: 3 },
  ice: { grip: 0.34, latK: 0.9, drag: 0 }, puddle: { grip: 0.62, latK: 2.5, drag: 5 }, sand: { grip: 0.72, latK: 4, drag: 6 },
  oil: { grip: 0.45, latK: 1.0, drag: 0, wobble: 1 }, fire: { grip: 0.8, latK: 6, drag: 5 }
};

// ---------- cars ----------
function makeCar(o) {
  return Object.assign({
    x: 0, z: 0, y: 0, vy: 0, air: false, h: 0, vx: 0, vz: 0, steerSm: 0, idx: -1, s: 0, lat: 0, lap: 0, half: true,
    finished: false, finishTime: 0, lapStart: 0, bestLap: 0, nitro: 0.34, nitroT: 0, surf: 'road', surfT: 0, lastSurf: 'road',
    slip: 0, onRoad: true, stuckT: 0, lane: 0, laneT: 0, laneWant: 0, baseLane: 0, inp: { thr: 0, brk: 0, str: 0, hb: 0, nitro: 0 },
    speed: 0, vf: 0, yawR: 0, accel: 0, braking: false, ramT: 0, ramCd: 3, bcT: 0, bcCd: 4, blockCd: 0, tauntCd: 6, oilCd: 5, nitCd: 6, smokeCd: 8,
    wallHits: 0, skill: 1, top: 1, accelMul: 1, gripMul: 1, nitroMul: 1, armor: 0, total: 0, rank: 0, tricks: [], airT: 0
  }, o);
}
function surfaceAt(c, W) {
  for (const o of W.oils) if ((c.x - o.x) ** 2 + (c.z - o.z) ** 2 < o.r * o.r) return o.type || 'oil';
  for (const p of W.patches) { const g = sGap(W.track, c.s, p.s0); if (g >= 0 && g <= p.len && c.lat >= p.lat0 && c.lat <= p.lat1) return p.type; }
  return c.onRoad ? 'road' : 'grass';
}

function stepCar(c, dt, T, W) {
  const inp = c.inp;
  c.idx = nearest(T, c.x, c.z, c.idx);
  const pr = project(T, c.x, c.z, c.idx); c.lat = pr.lat;
  const prevS = c.s; c.s = pr.s;
  const racing = W.phase === 'race' || W.phase === 'done' || W.phase === 'megaDown';
  if (racing && !c.finished && W.mode === 'race') {
    if (c.s > T.L * 0.4 && c.s < T.L * 0.6) c.half = true;
    if (prevS > T.L - 60 && c.s < 60 && c.half) {
      c.lap++; c.half = false;
      if (c.lap > 1) { const lt = W.time - c.lapStart; if (!c.bestLap || lt < c.bestLap) c.bestLap = lt; W.ev.push({ t: 'lap', car: c, lt }); }
      c.lapStart = W.time;
      if (c.lap > W.laps) { c.finished = true; c.finishTime = W.time; c.finOrder = ++W.finCount; W.ev.push({ t: 'finish', car: c }); }
    }
    if (prevS < 60 && c.s > T.L - 60) { c.lap--; c.half = true; }
  }
  c.total = c.lap * T.L + c.s;
  c.onRoad = Math.abs(c.lat) < ROAD_HALF + 0.9;
  // surface
  const surf = c.air ? 'road' : surfaceAt(c, W);
  if (surf !== c.lastSurf && surf !== 'road' && surf !== 'grass') W.ev.push({ t: 'surf', car: c, k: surf });
  c.lastSurf = surf; c.surf = surf;
  if (surf === 'oil' || surf === 'ice') c.surfT = surf === 'oil' ? 0.9 : 0.25;
  if (c.surfT > 0) c.surfT -= dt;
  const S = SURF[(c.surfT > 0 && surf === 'road') ? 'oil' : surf] || SURF.road;
  // nitro
  if (c.nitroT > 0) c.nitroT -= dt;
  else if (inp.nitro && c.nitro >= 0.33 && racing) { c.nitro -= 0.33; c.nitroT = 2.2; W.ev.push({ t: 'nitro', car: c }); }
  if (racing) c.nitro = Math.min(1, c.nitro + dt * 0.03 * c.nitroMul);

  const sh = Math.sin(c.h), ch = Math.cos(c.h);
  let vf = c.vx * sh + c.vz * ch, vr = c.vx * -ch + c.vz * sh;
  const boost = c.nitroT > 0 ? 1 : 0;
  const vmax = VMAX * (c.top || 1) * (boost ? 1.14 + 0.03 * c.nitroMul : 1) * (c.onRoad ? 1 : 0.5);
  let grip = GRIP * S.grip * c.gripMul * (W.wetGrip || 1), latK = S.latK;
  if (inp.hb && vf > 8) latK = Math.min(latK, 1.6);
  const sp = Math.abs(vf);
  const maxSt = 0.6 / (1 + sp / 16), delta = c.steerSm * maxSt;
  let yawDem = -vf * Math.tan(delta) / L_WB;
  const cap = (grip * (inp.hb ? 1.5 : 1)) / Math.max(sp, 3);
  let scrub = 0;
  if (Math.abs(yawDem) > cap) { scrub = Math.min(2, Math.abs(yawDem) / cap - 1); yawDem = Math.sign(yawDem) * cap; }
  if (S.wobble) yawDem += Math.sin(W.time * 9 + c.id) * 0.5 * Math.min(1, sp / 20);
  if (c.air) { yawDem *= 0.15; latK = 0; scrub = 0; }
  c.yawR = yawDem;
  let s = Math.hypot(vf, vr);
  if (vf > 0.5) {
    let beta = Math.atan2(vr, vf);
    beta *= Math.exp(-latK * dt);
    if (!c.air) s -= (Math.abs(Math.sin(beta)) * 5 + scrub * 3 + (inp.hb ? 4 : 0)) * dt;
    s = Math.max(0, s);
    vf = s * Math.cos(beta); vr = s * Math.sin(beta);
  } else vr *= Math.exp(-8 * dt);
  c.slip = c.air ? 0 : Math.abs(vr) + (inp.hb && sp > 8 ? 4 : 0) + (inp.brk > 0.8 && sp > 25 ? 2 : 0);
  let a = 0;
  if (racing && !c.air && W.phase !== 'megaDown') {
    if (inp.thr > 0) a += vf < vmax ? ACCEL * c.accelMul * inp.thr * (1 - (vf / vmax) ** 2) + boost * 7 * c.nitroMul : -(vf - vmax) * 0.8;
    if (inp.brk > 0) a += vf > 0.5 ? -BRAKE * inp.brk : (vf > -12 ? -6 * inp.brk : 0);
  }
  if (!c.air) {
    a -= 0.0006 * vf * Math.abs(vf) + 0.25 * Math.sign(vf);
    if (S.drag && sp > 4) a -= S.drag * Math.sign(vf) * (surf === 'puddle' ? Math.min(1, sp / 30) : 1);
    if (vf > vmax && inp.thr <= 0) a -= (vf - vmax) * 0.8;
    a -= W.gEff * slopeAt(T, c.s) * 0.55;
  } else a -= 0.0003 * vf * Math.abs(vf);
  c.accel = a; c.braking = inp.brk > 0.1 && vf > 1;
  vf += a * dt;
  if (Math.abs(vf) < 0.25 && !(inp.thr > 0) && !(inp.brk > 0) && !c.air) vf = 0;
  c.h += c.yawR * dt;
  const sh2 = Math.sin(c.h), ch2 = Math.cos(c.h);
  c.vx = vf * sh2 + vr * -ch2; c.vz = vf * ch2 + vr * sh2;
  c.x += c.vx * dt; c.z += c.vz * dt;
  c.vf = vf; c.speed = Math.hypot(c.vx, c.vz);
  // vertical
  const gY = heightAt(T, c.s);
  if (!c.air) {
    const yFree = c.y + c.vy * dt - 0.5 * W.g * dt * dt;
    if (yFree > gY + W.airTh && c.speed > 8) { c.air = true; c.y = yFree; c.vy -= W.g * dt; c.airT = 0; }
    else { c.y = gY; c.vy = slopeAt(T, c.s) * vf; }
  } else {
    c.airT += dt; c.vy -= W.g * dt; c.y += c.vy * dt;
    if (c.y <= gY) { const imp = slopeAt(T, c.s) * vf - c.vy; c.y = gY; c.air = false; c.vy = slopeAt(T, c.s) * vf; if (imp > 4) W.ev.push({ t: 'land', car: c, v: imp }); }
  }
  // walls
  const absLat = Math.abs(c.lat), lim = WALL_D - 1.0;
  if (absLat > lim) {
    const i = c.idx, nx = -T.TZ[i] * Math.sign(c.lat), nz = T.TX[i] * Math.sign(c.lat);
    const pen = absLat - lim; c.x -= nx * pen; c.z -= nz * pen;
    const vn = c.vx * nx + c.vz * nz;
    if (vn > 0) {
      c.vx -= 1.25 * vn * nx; c.vz -= 1.25 * vn * nz;
      const k = 1 - 0.3 * (1 - 0.15 * c.armor) * Math.min(1, vn / 12); c.vx *= k; c.vz *= k;
      const dh = wrapA(T.TH[i] - c.h); c.h += clamp(dh, -0.3, 0.3) * 0.25;
      if (vn > 1.5) { W.ev.push({ t: 'wall', car: c, x: c.x + nx, z: c.z + nz, y: c.y, v: vn }); if (vn > 5) c.wallHits++; }
    }
  }
  if (racing && !c.finished && c.speed < 1.5) c.stuckT += dt; else c.stuckT = 0;
}

function resetCar(c, T) {
  const i = c.idx >= 0 ? c.idx : nearest(T, c.x, c.z, -1);
  const p = pointAt(T, i * T.ds, 0);
  c.x = p.x; c.z = p.z; c.y = p.y; c.vy = 0; c.air = false; c.h = T.TH[i]; c.vx = c.vz = 0; c.steerSm = 0; c.stuckT = 0; c.surfT = 0;
}

// ---------- AI ----------
function laneObstacles(c, T, W) {
  const obs = [];
  c.follow = null; let fg = 1e9;
  for (const o of W.cars) {
    if (o === c) continue;
    const g = o.total - c.total;
    if (g > 0 && g < 38 && (o.speed < c.speed + 1 || g < 10)) obs.push(o.lat);
    else if (g > -6 && g <= 0) obs.push(o.lat);
    if (g > 0 && g < 30 && Math.abs(o.lat - c.lane) < 2.3 && g < fg) { fg = g; c.follow = o; }
  }
  for (const b of W.debris) { if (!b.alive || b.y > 3) continue; const g = sGap(T, b.s, c.s); if (g > 0 && g < 48) obs.push(b.lat); }
  for (const b of W.debris) if (b.alive && b.falling) { const g = sGap(T, b.ts, c.s); if (g > 0 && g < 60) obs.push(b.tlat); }
  if (W.truck) { const g = sGap(T, W.truck.s, c.s); if (g > 0 && g < 55) obs.push(W.truck.lat, W.truck.lat - 1.3, W.truck.lat + 1.3); }
  if (W.mega) { const g = sGap(T, W.mega.s, c.s); if (g > 0 && g < 60) obs.push(W.mega.lat, W.mega.lat - 1.6, W.mega.lat + 1.6); }
  for (const o of W.oils) { const pr = project(T, o.x, o.z, nearest(T, o.x, o.z, c.idx)); const g = sGap(T, pr.s, c.s); if (g > 0 && g < 40) obs.push(pr.lat); }
  for (const p of W.patches) { const g = sGap(T, p.s0, c.s); if (g > 0 && g < 45 && p.type !== 'puddle') { obs.push((p.lat0 + p.lat1) / 2); obs.push(p.lat0 + 0.5, p.lat1 - 0.5); } }
  return obs;
}
function nearHuman(W, c) {
  let best = null, bd = 1e9;
  for (const h of W.humans) { if (h.finished) continue; const d = Math.abs(c.total - h.total - 5); if (d < bd) { bd = d; best = h; } }
  return best || W.player;
}
function aiDrive(c, dt, T, W) {
  const vf = c.vf, P = c.player ? W.player : nearHuman(W, c), tr = c.tricks;
  const has = k => tr.includes(k);
  c.laneT -= dt;
  if (c.laneT <= 0) {
    c.laneT = 0.1;
    let want = c.baseLane, block = false;
    const obs = laneObstacles(c, T, W);
    if (c.rival && P && !P.finished && has('block')) {
      const g = c.total - P.total;
      if (g > 2 && g < 30) { want = clamp(P.lat, -5, 5); block = true; }
      if (block && c.blockCd <= 0 && c.tauntCd <= 0) { W.ev.push({ t: 'taunt', car: c, k: 'block' }); c.tauntCd = 9; c.blockCd = 9; }
    }
    if (obs.length && !block) {
      let best = want, bs = -1e9;
      for (const L of [-5, -3, -1, 1, 3, 5]) {
        let m = 99; for (const ol of obs) m = Math.min(m, Math.abs(L - ol));
        const sc = Math.min(m, 4) * 3 - Math.abs(L - c.lane) * 0.4 - Math.abs(L - want) * 0.2;
        if (sc > bs) { bs = sc; best = L; }
      }
      want = best;
    }
    c.laneWant = want;
  }
  c.lane += clamp(c.laneWant - c.lane, -3 * dt, 3 * dt);
  const la = 9 + Math.max(vf, 0) * 0.42, tp = pointAt(T, c.s + la, c.lane);
  let st = clamp(-wrapA(Math.atan2(tp.x - c.x, tp.z - c.z) - c.h) * 3.0, -1, 1);
  let wantNitro = 0;
  if (c.rival && P && !P.finished && W.phase === 'race') {
    c.ramCd -= dt; c.bcCd -= dt; c.blockCd -= dt; c.oilCd -= dt; c.nitCd -= dt; c.smokeCd -= dt;
    const g = c.total - P.total, ld = P.lat - c.lat;
    if (has('ram') && c.ramT <= 0 && c.ramCd <= 0 && Math.abs(g) < 3.5 && Math.abs(ld) < 4.2 && Math.abs(ld) > 1.2 && c.speed > 15) { c.ramT = 0.45; c.ramDir = Math.sign(ld); c.ramCd = 8; W.ev.push({ t: 'taunt', car: c, k: 'ram' }); }
    if (c.ramT > 0) { c.ramT -= dt; st = clamp(c.ramDir * 0.9, -1, 1); }
    if (has('brake') && c.bcT <= 0 && c.bcCd <= 0 && g > 3 && g < 13 && Math.abs(ld) < 2.2 && P.speed > 20) { c.bcT = 0.55; c.bcCd = 11; W.ev.push({ t: 'taunt', car: c, k: 'brake' }); }
    if (has('oil') && c.oilCd <= 0 && g > 10 && g < 45 && Math.abs(ld) < 5) { c.oilCd = 10; const sh = Math.sin(c.h), ch = Math.cos(c.h); addOil(W, c.x - sh * 3.5, c.z - ch * 3.5, 'oil'); W.ev.push({ t: 'taunt', car: c, k: 'oil' }); }
    if (has('nitro') && c.nitCd <= 0 && g < 0 && g > -12) { c.nitCd = 13; c.nitroT = 2.6; W.ev.push({ t: 'taunt', car: c, k: 'nitro' }); W.ev.push({ t: 'nitro', car: c }); }
    if (has('smoke') && c.smokeCd <= 0 && g > 5 && g < 35) { c.smokeCd = 14; c.smokeT = 3; W.ev.push({ t: 'taunt', car: c, k: 'smoke' }); }
  }
  if (c.smokeT > 0) c.smokeT -= dt;
  if (c.tauntCd > 0) c.tauntCd -= dt;
  // target speed
  let target = VMAX * c.top;
  const n = Math.ceil((Math.max(vf, 0) * 2.2 + 30) / T.ds);
  for (let k = 1; k < n; k++) { const i = (c.idx + k) % T.N, allowed = Math.sqrt(T.VC[i] ** 2 * c.skill * c.skill * (W.wetGrip || 1) + 2 * 15 * k * T.ds); if (allowed < target) target = allowed; }
  target = Math.min(target, VMAX * c.top * (c.nitroT > 0 ? 1.15 : 1));
  for (const p of W.patches) { const g = sGap(T, p.s0, c.s); if (g > -p.len && g < 30 && c.lat >= p.lat0 - 1 && c.lat <= p.lat1 + 1) target *= p.type === 'ice' ? 0.8 : 0.9; }
  if (W.leadHuman && W.rubber && !c.player) { const gap = c.total - W.leadHuman.total; target *= 1 - clamp(gap / 130, -1, 1) * W.rubber; }
  if (!c.onRoad) target = Math.min(target, 30);
  if (c.follow && !(c.rival && c.ramT > 0)) { const o = c.follow, g = o.total - c.total; if (g > 0 && g < 32 && Math.abs(o.lat - c.lat) < 2.4) target = Math.min(target, o.speed + (g - 9) * 0.6); }
  let thr = 0, brk = 0;
  if (vf < target - 0.5) thr = 1; else if (vf > target + 1.2) brk = clamp((vf - target) / 6, 0.2, 1);
  if (c.bcT > 0) { c.bcT -= dt; thr = 0; brk = 0.8; }
  c.inp.thr = thr; c.inp.brk = brk; c.inp.hb = 0; c.inp.nitro = wantNitro;
  c.steerSm += clamp(st - c.steerSm, -8 * dt, 8 * dt);
  if (c.stuckT > 2.5) resetCar(c, T);
}

// ---------- collisions ----------
function circles(c) { const sh = Math.sin(c.h), ch = Math.cos(c.h); return [[c.x + sh * CAR_OFF, c.z + ch * CAR_OFF], [c.x - sh * CAR_OFF, c.z - ch * CAR_OFF]]; }
function collideCars(W) {
  const cs = W.cars;
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const a = cs[i], b = cs[j];
    if ((a.x - b.x) ** 2 + (a.z - b.z) ** 2 > 36 || Math.abs(a.y - b.y) > 1.6) continue;
    for (const p of circles(a)) for (const q of circles(b)) {
      let dx = q[0] - p[0], dz = q[1] - p[1], d = Math.hypot(dx, dz);
      if (d < CAR_R * 2 && d > 1e-4) {
        dx /= d; dz /= d; const pen = CAR_R * 2 - d;
        a.x -= dx * pen / 2; a.z -= dz * pen / 2; b.x += dx * pen / 2; b.z += dz * pen / 2;
        const rv = (b.vx - a.vx) * dx + (b.vz - a.vz) * dz;
        if (rv < 0) { const imp = -rv * 0.65; a.vx -= dx * imp; a.vz -= dz * imp; b.vx += dx * imp; b.vz += dz * imp; if (-rv > 1.5) W.ev.push({ t: 'bump', a, b, x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, y: a.y, v: -rv }); }
      }
    }
  }
}
function bodyCircles(tk, offs) { const sh = Math.sin(tk.h), ch = Math.cos(tk.h); return offs.map(o => [tk.x + sh * o, tk.z + ch * o]); }
const BOX_TRUCK = { front: 5.9, rear: -5.6, hw: 1.35 }, BOX_MEGA = { front: 7.4, rear: -18.8, hw: 1.7 };
function collideBox(W, tk, B, onHit) {
  const fx = Math.sin(tk.h), fz = Math.cos(tk.h), px = fz, pz = -fx, reach = Math.max(B.front, -B.rear) + 4;
  for (const c of W.cars) {
    if ((c.x - tk.x) ** 2 + (c.z - tk.z) ** 2 > reach * reach) continue;
    for (let j = 0; j < 2; j++) {
      const sh = Math.sin(c.h), ch = Math.cos(c.h), o = j ? -CAR_OFF : CAR_OFF;
      const qx = c.x + sh * o - tk.x, qz = c.z + ch * o - tk.z;
      const u = qx * fx + qz * fz, v = qx * px + qz * pz;
      const cu = clamp(u, B.rear, B.front), cv = clamp(v, -B.hw, B.hw);
      let du = u - cu, dv = v - cv, d = Math.hypot(du, dv), nu, nv, pen;
      if (d > 1e-6) { if (d >= CAR_R) continue; nu = du / d; nv = dv / d; pen = CAR_R - d; }
      else {
        const f = [[B.front - u, 1, 0], [u - B.rear, -1, 0], [B.hw - v, 0, 1], [v + B.hw, 0, -1]].sort((a, b) => a[0] - b[0])[0];
        nu = f[1]; nv = f[2]; pen = f[0] + CAR_R;
      }
      const nx = fx * nu + px * nv, nz = fz * nu + pz * nv;
      c.x += nx * pen; c.z += nz * pen;
      const rv = (c.vx - tk.vx) * nx + (c.vz - tk.vz) * nz;
      if (rv < 0) {
        c.vx -= nx * rv * 1.3; c.vz -= nz * rv * 1.3;
        if (-rv > 1.5) W.ev.push({ t: 'bump', a: c, b: null, x: c.x - nx * CAR_R, z: c.z - nz * CAR_R, y: c.y, v: -rv });
        if (onHit) onHit(c, nu < -0.55 ? 'rear' : nu > 0.55 ? 'front' : 'side', -rv);
      }
    }
  }
}
function collideKinematic(W, tk, offs, R, onHit) {
  const tc = bodyCircles(tk, offs);
  for (const c of W.cars) {
    if ((c.x - tk.x) ** 2 + (c.z - tk.z) ** 2 > (offs[0] + 6) ** 2) continue;
    for (const p of circles(c)) for (let k = 0; k < tc.length; k++) {
      const q = tc[k]; let dx = p[0] - q[0], dz = p[1] - q[1], d = Math.hypot(dx, dz);
      if (d < R + CAR_R && d > 1e-4) {
        dx /= d; dz /= d; const pen = R + CAR_R - d; c.x += dx * pen; c.z += dz * pen;
        const rv = (c.vx - tk.vx) * dx + (c.vz - tk.vz) * dz;
        if (rv < 0) { c.vx -= dx * rv * 1.3; c.vz -= dz * rv * 1.3; if (-rv > 1.5) W.ev.push({ t: 'bump', a: c, b: null, x: q[0] + dx * R, z: q[1] + dz * R, y: c.y, v: -rv }); if (onHit) onHit(c, k, -rv, dx, dz); }
      }
    }
  }
}

// ---------- truck, mega truck ----------
function kinematicAlong(W, tk, dt, vt) {
  const T = W.track;
  tk.v += clamp(vt - tk.v, -7 * dt, 3.5 * dt);
  tk.s = (tk.s + tk.v * dt) % T.L;
  const p = pointAt(T, tk.s, tk.lat), p2 = pointAt(T, tk.s + 3, tk.lat);
  tk.vx = (p.x - tk.x) / dt; tk.vz = (p.z - tk.z) / dt;
  if (!isFinite(tk.vx) || Math.hypot(tk.vx, tk.vz) > 90) tk.vx = tk.vz = 0;
  tk.x = p.x; tk.z = p.z; tk.y = p.y; tk.h = Math.atan2(p2.x - p.x, p2.z - p.z); tk.pitch = Math.atan2(p2.y - p.y, 3);
}
function dropBarrel(W, tk, back, spread) {
  const sh = Math.sin(tk.h), ch = Math.cos(tk.h), side = W.rand() - 0.5;
  spawnDebris(W, 'barrel', tk.x - sh * back - ch * side * spread, tk.z - ch * back + sh * side * spread, (tk.y || 0) + 1.6,
    tk.vx * 0.55 + ch * side * 5, tk.vz * 0.55 - sh * side * 5, 1.5);
}
function stepTruck(W, dt) {
  const T = W.track, tk = W.truck, P = W.player, racing = W.phase === 'race' || W.phase === 'done';
  const i = Math.floor(tk.s / T.ds) % T.N;
  let vt = 23; for (let k = 0; k < 40; k++) vt = Math.min(vt, T.VC[(i + k) % T.N] * 0.62 + k * 0.4);
  kinematicAlong(W, tk, dt, racing ? vt : 0);
  if (!racing) { tk.vx = tk.vz = 0; }
  const gaps = W.humans.filter(h => !h.finished).map(h => sGap(T, tk.s, h.s));
  const gap = gaps.length ? Math.max(...gaps.map(g => (g > 8 && g < 170) ? g : -1e9)) : -1e9;
  tk.near = racing && gaps.some(g => g > 8 && g < 170);
  if (tk.near) {
    if (!tk.warned) { tk.warned = true; W.ev.push({ t: 'truckWarn' }); }
    tk.dropT -= dt;
    if (tk.dropT <= 0) { tk.dropT = 1.35 + W.rand() * 0.6; dropBarrel(W, tk, 6.2, 1.6); W.ev.push({ t: 'drop', x: tk.x, z: tk.z }); }
  } else if (gaps.every(g => g < 0 || g > 400)) tk.warned = false;
  collideBox(W, tk, BOX_TRUCK);
}
function stepMega(W, dt) {
  const T = W.track, m = W.mega, P = W.player;
  const i = Math.floor(m.s / T.ds) % T.N;
  const gap = sGap(T, m.s, P.s), gr = gap + BOX_MEGA.rear + 10.4; // gr: distances measured from the solid rear, same feel as before the fix
  let vt = 44; for (let k = 0; k < 60; k++) vt = Math.min(vt, T.VC[(i + k) % T.N] * 0.8 + k * 0.35);
  if (gap > 200) vt = Math.min(vt, 30); else if (gr < 45 && gap > 0) vt = Math.min(vt, 40);
  if (gap < -3) { vt = Math.min(80, P.speed + 14); if (!m.turbo) { m.turbo = true; W.ev.push({ t: 'megaTurbo' }); } } else if (gap > 15) m.turbo = false;
  if (m.hp <= 0) vt = 0;
  if (W.phase !== 'race' && W.phase !== 'megaDown') vt = 0;
  m.latT = (m.latT || 0) + dt;
  const wantLat = gap > 0 && gr < 55 && m.hp > 0 ? clamp(P.lat, -4.2, 4.2) : Math.sin(m.latT * 0.45) * 3.2;
  m.lat += clamp(wantLat - m.lat, -2.6 * dt, 2.6 * dt);
  kinematicAlong(W, m, dt, vt);
  m.v = Math.max(m.v, 0);
  if (W.phase === 'race' && m.hp > 0) {
    m.dropT -= dt; m.oilT -= dt; m.hitCd -= dt;
    if (gr > 30 && gr < 140 && m.dropT <= 0) { m.dropT = 1.7 + W.rand() * 0.9; dropBarrel(W, m, -BOX_MEGA.rear + 0.6, 2.6); W.ev.push({ t: 'drop', x: m.x, z: m.z }); }
    if (gr > 35 && gr < 120 && m.oilT <= 0) { m.oilT = 5 + W.rand() * 3; const sh = Math.sin(m.h), ch = Math.cos(m.h); addOil(W, m.x - sh * (-BOX_MEGA.rear + 1.5), m.z - ch * (-BOX_MEGA.rear + 1.5), 'oil'); }
  }
  collideBox(W, m, BOX_MEGA, (c, face, rv) => {
    if (!c.player || m.hp <= 0 || m.hitCd > 0) return;
    if (face === 'rear' && rv > 2.5) { m.hp--; m.hitCd = 0.9; m.v -= 6; W.ev.push({ t: 'megaHit', hp: m.hp }); if (m.hp <= 0) { W.phase = 'megaDown'; W.downT = 0; W.ev.push({ t: 'megaDown' }); } }
    else if (rv > 2.2 && m.hitCd <= 0) { m.hitCd = 0.6; W.ev.push({ t: 'megaSide' }); }
  });
}

// ---------- debris & hazards ----------
const DEB = { barrel: { r: 0.45, mass: 1, slow: 0.72, ground: 0.34 }, rock: { r: 0.95, mass: 8, slow: 0.55, ground: 0.8 }, lava: { r: 0.95, mass: 8, slow: 0.55, ground: 0.8 }, cone: { r: 0.32, mass: 0.25, slow: 0.95, ground: 0.0 } };
function spawnDebris(W, type, x, z, y, vx, vz, vy, extra) {
  const T = W.track;
  let b = W.debris.find(b => !b.alive);
  if (!b) { if (W.debris.length < 40) { b = {}; W.debris.push(b); } else b = W.debris.reduce((a, b) => a.age > b.age ? a : b); }
  const idx = nearest(T, x, z, -1), pr = project(T, x, z, idx);
  Object.assign(b, { id: ++W.debSeq, type, alive: true, age: 0, hitT: 0.3, x, z, y, vx, vz, vy, roll: 0, yaw: Math.atan2(vx, vz) || 0, spin: 0, idx, s: pr.s, lat: pr.lat, falling: false, standing: false, glow: type === 'lava' ? 1 : 0 }, extra || {});
  return b;
}
function spawnFalling(W) {
  const hs = W.humans.filter(h => !h.finished), T = W.track, P = hs.length ? hs[Math.floor(W.rand() * hs.length)] : W.player, f = W.fall;
  const s = P.s + 70 + W.rand() * 80, lat = (W.rand() * 2 - 1) * 5.5, p = pointAt(T, s, lat);
  spawnDebris(W, f.type, p.x + (W.rand() - 0.5) * 6, p.z + (W.rand() - 0.5) * 6, p.y + 38, 0, 0, -6, { falling: true, tx: p.x, tz: p.z, ty: p.y, ts: s % T.L, tlat: lat });
  const b = W.debris[W.debris.length - 1];
  W.ev.push({ t: 'fallWarn', type: f.type });
}
function stepDebris(W, dt) {
  const T = W.track;
  for (const b of W.debris) {
    if (!b.alive) continue;
    const D = DEB[b.type];
    b.age += dt; if (b.hitT > 0) b.hitT -= dt;
    if (b.age > (b.type === 'cone' ? 1e9 : 45)) { b.alive = false; continue; }
    if (b.glow > 0 && !b.falling) b.glow = Math.max(0, 1 - b.age / 16);
    if (b.falling) {
      const k = 1 - Math.exp(-3 * dt); b.x += (b.tx - b.x) * k; b.z += (b.tz - b.z) * k;
      b.vy -= 22 * dt; b.y += b.vy * dt; b.spin += dt * 4;
      if (b.y <= b.ty + D.ground) {
        b.y = b.ty + D.ground; b.falling = false; b.vy = 0; b.vx = (W.rand() - 0.5) * 4; b.vz = (W.rand() - 0.5) * 4; b.age = 0;
        W.ev.push({ t: 'impact', b, x: b.x, z: b.z, y: b.y });
        if (b.type === 'lava') addOil(W, b.x, b.z, 'fire');
        for (const c of W.cars) if ((c.x - b.x) ** 2 + (c.z - b.z) ** 2 < 4) { const k2 = 0.45 + 0.07 * c.armor; c.vx *= k2; c.vz *= k2; W.ev.push({ t: 'barrelHit', car: c, b, v: c.speed, big: true }); }
      }
      continue;
    }
    b.idx = nearest(T, b.x, b.z, b.idx);
    const pr = project(T, b.x, b.z, b.idx); b.lat = pr.lat; b.s = pr.s;
    const gy = heightAt(T, b.s) + D.ground;
    b.vy -= 20 * dt; b.y += b.vy * dt;
    if (b.y <= gy) { b.y = gy; if (b.vy < -2.5) { b.vy = -b.vy * 0.3; if (b.vy > 1.5) W.ev.push({ t: 'thud', b }); } else b.vy = 0; }
    const sp = Math.hypot(b.vx, b.vz), onG = b.y <= gy + 0.02;
    if (onG && sp > 0) { const fr = b.type === 'barrel' ? 2.2 : b.type === 'cone' ? 6 : 9, ns = Math.max(0, sp - fr * dt); b.vx *= ns / sp; b.vz *= ns / sp; }
    b.x += b.vx * dt; b.z += b.vz * dt;
    if (sp > 0.3) { b.yaw = Math.atan2(b.vx, b.vz); b.roll += sp / Math.max(0.2, D.ground || 0.3) * dt * (b.type === 'barrel' ? 1 : 0.3); }
    if (!onG) b.spin += dt * 6;
    if (Math.abs(b.lat) > WALL_D - D.r) {
      const nx = -T.TZ[b.idx] * Math.sign(b.lat), nz = T.TX[b.idx] * Math.sign(b.lat), pen = Math.abs(b.lat) - (WALL_D - D.r);
      b.x -= nx * pen; b.z -= nz * pen; const vn = b.vx * nx + b.vz * nz; if (vn > 0) { b.vx -= 1.5 * vn * nx; b.vz -= 1.5 * vn * nz; }
    }
    for (const c of W.cars) {
      if (b.y > c.y + 1.4 || b.y < c.y - 1.2) continue;
      if ((c.x - b.x) ** 2 + (c.z - b.z) ** 2 > 16) continue;
      for (const p of circles(c)) {
        let dx = b.x - p[0], dz = b.z - p[1], d = Math.hypot(dx, dz);
        if (d < CAR_R + D.r && d > 1e-4) {
          dx /= d; dz /= d; const pen = CAR_R + D.r - d, mf = 1 / (1 + D.mass);
          b.x += dx * pen * mf; b.z += dz * pen * mf; c.x -= dx * pen * (1 - mf); c.z -= dz * pen * (1 - mf);
          if (b.hitT <= 0) {
            b.hitT = 0.7;
            const k = Math.min(0.97, D.slow + (c.player ? 0.06 * c.armor : 0.05)); c.vx *= k; c.vz *= k;
            const push = 1.15 / Math.sqrt(D.mass);
            b.vx = c.vx * push + dx * 5 / D.mass; b.vz = c.vz * push + dz * 5 / D.mass; b.vy = (4 + W.rand() * 2.5) / Math.sqrt(D.mass);
            if (b.type === 'cone') { b.standing = false; b.vy = 5 + W.rand() * 3; }
            W.ev.push({ t: 'barrelHit', car: c, b, v: c.speed });
            if (b.type === 'barrel' && W.rand() < 0.35) addOil(W, b.x, b.z, 'oil');
          } else { const rv = (b.vx - c.vx) * dx + (b.vz - c.vz) * dz; if (rv < 0) { b.vx -= dx * rv * 1.4 / D.mass; b.vz -= dz * rv * 1.4 / D.mass; } }
          break;
        }
      }
    }
  }
  const bs = W.debris;
  for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
    const a = bs[i], b = bs[j]; if (!a.alive || !b.alive || a.falling || b.falling) continue;
    const rr = DEB[a.type].r + DEB[b.type].r - 0.1;
    let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    if (d < rr && d > 1e-4) { dx /= d; dz /= d; const p = (rr - d) / 2; a.x -= dx * p; a.z -= dz * p; b.x += dx * p; b.z += dz * p; }
  }
  // fire and oil decay
  for (const o of W.oils) if (o.type === 'fire') { o.life -= dt; }
  if (W.oils.some(o => o.type === 'fire' && o.life <= 0)) W.oils = W.oils.filter(o => o.type !== 'fire' || o.life > 0);
}
function addOil(W, x, z, type) {
  if (W.oils.length >= 12) W.oils.shift();
  const o = { x, z, type: type || 'oil', r: (type === 'fire' ? 2.4 : 2.1) + W.rand() * 0.6, rot: W.rand() * TAU, id: ++W.oilSeq, life: 14 };
  o.y = heightAt(W.track, project(W.track, x, z, nearest(W.track, x, z, -1)).s);
  W.oils.push(o); W.ev.push({ t: 'oilNew', o });
}

// ---------- race setup ----------
function makePatches(T, spec, seed) {
  const out = []; if (!spec) return out;
  const r = rng(seed);
  for (let k = 0; k < spec.n; k++) {
    for (let tries = 0; tries < 20; tries++) {
      const s0 = 180 + r() * (T.L - 300), len = spec.len[0] + r() * (spec.len[1] - spec.len[0]);
      if (out.some(p => Math.abs(sGap(T, p.s0, s0)) < 90)) continue;
      const w = spec.w[0] + r() * (spec.w[1] - spec.w[0]), c = (r() * 2 - 1) * (ROAD_HALF - w / 2);
      out.push({ type: spec.type, s0, len, lat0: c - w / 2, lat1: c + w / 2, id: out.length }); break;
    }
  }
  return out;
}
function placeCones(W, n) {
  const T = W.track, r = rng(99);
  for (let k = 0; k < n; k++) {
    const s0 = 250 + (T.L - 400) * (k + 0.3 * r()) / n, side = k % 2 ? 1 : -1;
    for (let j = 0; j < 7; j++) { const lat = side * (6.6 - j * 0.85), p = pointAt(T, s0 + j * 4.5, lat); spawnDebris(W, 'cone', p.x, p.z, p.y, 0, 0, 0, { standing: true, age: 0 }); }
  }
}
const CREDITS = [600, 420, 300, 200, 130, 90, 60, 40];

function createRace(o = {}) {
  const T = buildTrack(TRACKS[o.track || 'park']);
  const W = {
    track: T, cars: [], debris: [], oils: [], patches: [], ev: [], time: 0, phase: 'grid', laps: o.laps || 3, finCount: 0, mode: o.mode || 'race',
    rand: rng(o.seed || 7), rubber: o.rubber == null ? 0.05 : o.rubber, oilSeq: 0, debSeq: 0, count: 0, g: o.g || 13, gEff: o.g ? o.g * 0.5 : 9.8, airTh: o.g ? 0.03 : 0.09,
    wetGrip: o.wetGrip || 1, fall: o.fall || null, fallT: 6, mult: o.mult || 1
  };
  const opps = o.mode === 'chase' ? [] : (o.opp || []);
  const nH = o.mode === 'chase' ? 1 : (o.players || 1);
  W.humans = [];
  const grid = [...opps.slice().reverse(), ...Array(nH).fill(null)];
  grid.forEach((od, k) => {
    const s = T.L - 14 - k * 9, lat = k % 2 ? 3 : -3, p = pointAt(T, s, lat);
    const c = makeCar({ id: k, x: p.x, z: p.z, y: p.y, h: p.h, s, idx: p.i, grid: k + 1, lane: lat, laneWant: lat, baseLane: lat * 0.6 });
    if (od) Object.assign(c, { name: od.name, color: od.color, stripe: od.stripe, skill: od.skill, top: od.top, rival: !!od.rival, tricks: od.tricks || [] });
    else { const hi = W.humans.length; Object.assign(c, { name: hi ? 'player2' : 'player', player: true, hid: hi, color: (hi ? o.color2 : o.color) || '#c8121d', stripe: (hi ? o.stripe2 : o.stripe) || '#f4f4f4', baseLane: 0, skill: 0.97 }, o.up || {}); W.humans.push(c); }
    W.cars.push(c);
  });
  W.player = W.humans[0]; W.leadHuman = W.player;
  if (o.truck) { const tp = pointAt(T, 260, 3.6); W.truck = { s: 260, lat: 3.6, v: 0, x: tp.x, z: tp.z, y: tp.y, h: tp.h, vx: 0, vz: 0, dropT: 0.5, near: false, warned: false }; }
  if (o.mode === 'chase') { const tp = pointAt(T, 140, 0); W.mega = { s: 140, lat: 0, v: 0, x: tp.x, z: tp.z, y: tp.y, h: tp.h, vx: 0, vz: 0, hp: o.megaHp || 6, hpMax: o.megaHp || 6, dropT: 2, oilT: 4, hitCd: 0, lap: 0, total: 140 }; }
  W.patches = makePatches(T, o.patches, (o.seed || 7) + 5);
  if (o.cones) placeCones(W, o.cones);
  W.start = () => { W.phase = 'countdown'; W.count = 0; };
  W.step = (dt) => {
    if (W.phase === 'countdown') { W.count += dt; if (W.count >= 3.6) { W.phase = 'race'; W.time = 0; for (const c of W.cars) c.lapStart = 0; W.ev.push({ t: 'go' }); } }
    if (W.phase === 'race' || W.phase === 'done' || W.phase === 'megaDown') W.time += dt;
    if (W.phase === 'megaDown') { W.downT += dt; if (W.downT > 4) { W.phase = 'done'; W.ev.push({ t: 'chaseWon' }); } }
    const racing = W.phase === 'race' || W.phase === 'done' || W.phase === 'megaDown';
    for (const c of W.cars) {
      if (!c.player || W.autopilot) { if (racing) aiDrive(c, dt, T, W); else { c.inp.thr = 0; c.inp.brk = 1; } }
      if (W.autopilot && c.player && W.mega && W.mega.hp > 0 && racing) { const g = sGap(T, W.mega.s, c.s); if (g > 0 && g < 60) { c.laneWant = c.lane = W.mega.lat; c.backT = (c.backT || 0) - dt; if (g < -BOX_MEGA.rear + 2.9 && c.backT < -1) c.backT = 0.7; c.inp.thr = c.backT > 0 ? 0 : 1; c.inp.brk = c.backT > 0 ? 0.7 : 0; } else if (g <= 0 && g > -40) { c.inp.thr = 0; c.inp.brk = 0.6; c.laneWant = W.mega.lat > 0 ? -5 : 5; } }
      if (c.finished || W.phase === 'megaDown') { c.inp.thr = 0; c.inp.brk = W.phase === 'megaDown' ? 0.5 : 0.35; c.inp.nitro = 0; }
      stepCar(c, dt, T, W);
    }
    if (W.truck) stepTruck(W, dt);
    if (W.mega) stepMega(W, dt);
    collideCars(W);
    if (W.fall && W.phase === 'race' && W.humans.some(h => !h.finished)) { W.fallT -= dt; if (W.fallT <= 0) { W.fallT = W.fall.every * (0.7 + W.rand() * 0.6); spawnFalling(W); } }
    stepDebris(W, dt);
    if (W.mode === 'race') {
      const r = W.cars.slice().sort((a, b) => (a.finished && b.finished) ? a.finOrder - b.finOrder : a.finished ? -1 : b.finished ? 1 : b.total - a.total);
      r.forEach((c, k) => c.rank = k + 1);
      for (const h of W.humans) { if (racing && h.prevRank && h.rank < h.prevRank) W.ev.push({ t: 'overtake', car: h }); h.prevRank = h.rank; }
      W.leadHuman = W.humans.reduce((a, b) => (b.total > a.total ? b : a));
      if (W.phase === 'race' && W.humans.every(h => h.finished)) W.phase = 'done';
    } else W.player.rank = 1;
  };
  W.results = () => {
    const P = W.player, cars = W.cars.slice().sort((a, b) => a.rank - b.rank);
    const rows = cars.map(c => {
      let time = c.finished ? c.finishTime : null;
      if (!c.finished) { const left = (W.laps + 1) * T.L - c.total; time = W.time + left / Math.max(25, c.speed || 30); }
      return { name: c.name, player: !!c.player, hid: c.hid, rival: !!c.rival, time, est: !c.finished, best: c.bestLap };
    });
    rows.sort((a, b) => a.time - b.time); rows.forEach((r, k) => r.pos = k + 1);
    const pos = rows.find(r => r.player && !r.hid).pos, pos2 = (rows.find(r => r.player && r.hid === 1) || {}).pos;
    const base = Math.round((CREDITS[pos - 1] || 0) * W.mult / 10) * 10, climb = Math.max(0, P.grid - pos) * 30, clean = P.wallHits === 0 ? 100 : 0;
    return { rows, pos, pos2, credits: { base, climb, clean, total: base + climb + clean } };
  };
  return W;
}

function steerPlayer(c, target, dt, analog) {
  if (analog) c.steerSm += clamp(target - c.steerSm, -10 * dt, 10 * dt);
  else if (target === 0) c.steerSm += clamp(-c.steerSm, -5 * dt, 5 * dt);
  else { const r = Math.sign(target) !== Math.sign(c.steerSm) ? 7 : 3.2; c.steerSm += clamp(target - c.steerSm, -r * dt, r * dt); }
}
function upgradeStats(up) {
  up = up || {};
  return { top: 1 + 0.035 * (up.engine || 0), accelMul: 1 + 0.09 * (up.engine || 0), gripMul: 1 + 0.06 * (up.tires || 0), nitroMul: 1 + 0.2 * (up.nitro || 0), armor: up.armor || 0 };
}

return { BOX_MEGA, createRace, buildTrack, TRACKS, pointAt, nearest, project, heightAt, slopeAt, resetCar, steerPlayer, upgradeStats, sGap, ROAD_HALF, WALL_D, VMAX, clamp, wrapA, rng, DEB };
})();
if (typeof module !== 'undefined') module.exports = RL;
