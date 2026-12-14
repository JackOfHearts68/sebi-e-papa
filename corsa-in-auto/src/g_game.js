// ===== GAME: states, UI, input, loop =====
let W = null, state = 'boot', paused = false, camMode = 0, resultsT = -1, msgT = 0, shake = 0, lastLights = -1, acc = 0, last = performance.now();
let CUR = { kind: 'circuit', idx: 0 }, SEL = 0;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmpV = new THREE.Vector3(); let camH = 0, orbitA = 0.6;
const msgCd = {};
const STEP = 1 / 120;
const camera2 = new THREE.PerspectiveCamera(58, 1, 0.3, 16000), CAMS = [camera, camera2];
const ST = [0, 1].map(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), h: 0, mode: 0, shake: 0 }));
let DUO = Object.assign({ split: 'h', ctl: null, paint: [0, 1], mode: 'ai', haz: true, circ: 0 }, LS.get('duo', {}) || {});
if (!Array.isArray(DUO.ctl) || DUO.ctl.length !== 2) DUO.ctl = null; if (!Array.isArray(DUO.paint) || DUO.paint.length !== 2) DUO.paint = [0, 1];
DUO.on = false; DUO.touched = !!DUO.ctl; DUO.padsSeen = -1; DUO.firstFin = null;
function bindHud(root) { const q = s2 => root.querySelector(s2); return { root, hp: q('.k-hp'), hpn: q('.k-hpn'), lap: q('.k-lap'), time: q('.k-time'), best: q('.k-best'), spd: q('.k-spd'), nit: q('.k-nit'), msg: q('.k-msg'), tag: q('.k-tag'), cache: {}, msgT: 0 }; }
const HUDS = [bindHud($('hud'))];
function ensureHud2() {
  if (HUDS[1]) return;
  const h2 = document.createElement('div'); h2.id = 'hud2'; h2.className = 'hudroot'; h2.hidden = true;
  for (const id of ['hl', 'hs', 'msg']) { const c = $(id).cloneNode(true); c.removeAttribute('id'); c.hidden = false; c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); h2.appendChild(c); }
  $('app').appendChild(h2); HUDS[1] = bindHud(h2);
}

// ---------- text ----------
function applyLang() {
  document.documentElement.lang = LANG;
  const T = (id, k) => { const e = $(id); if (e) e.textContent = tr(k); };
  T('tSub', 'sub'); T('bPlay', 'p1'); T('bDuo', 'p2'); T('tQ', 'q'); T('qHigh', 'high'); T('qMed', 'med'); T('qLow', 'low'); T('tB', 'bright'); T('eDark', 'eDark'); T('eNorm', 'eNorm'); T('eBright', 'eBright');
  T('tL', 'lang'); T('tCtl', 'ctl'); T('tKeys', 'keys'); T('tPad', 'pad'); T('tTouch', 'touch'); T('tCredit', 'credit');
  T('tCareer', 'career'); T('tCred1', 'credits'); T('tCred2', 'credits'); T('bRace', 'race'); T('bGarage', 'garage'); T('bBack', 'back'); T('tDiff', 'diff'); T('dEasy', 'easy'); T('dNorm', 'normal');
  T('bReset', 'reset'); T('tResetQ', 'resetQ'); T('bResetY', 'resetYes'); T('bResetN', 'cancel'); T('tGarage', 'garage'); T('tPaint', 'paint'); T('bGBack', 'back');
  document.querySelectorAll('.l-lap').forEach(e => e.textContent = tr('lap')); document.querySelectorAll('.l-time').forEach(e => e.textContent = tr('time')); document.querySelectorAll('.l-best').forEach(e => e.textContent = tr('bestLap'));
  T('tDuo', 'p2'); T('tSplit', 'split'); T('spH', 'splitH'); T('spV', 'splitV'); T('tMode', 'mode'); T('mDuel', 'duel'); T('mAI', 'withAI'); T('tHaz', 'haz'); T('hzOn', 'on'); T('hzOff', 'offL'); T('tCirc', 'circ'); T('bDuoGo', 'race'); T('bDuoBack', 'back'); T('tDuoKeys', 'keysT'); T('duoKeys', 'keys2'); T('tPause', 'pause'); T('bResume', 'resume'); T('bRestart', 'restart'); T('bQuit', 'quit');
  T('tRes', 'res'); T('bNext', 'next'); T('bAgain', 'again'); T('errT', 'errT'); T('tMega', 'megaBar'); T('bEndMenu', 'quit'); T('bEndRetry', 'retryMoon'); T('endC', 'credit'); T('endThanks', 'thanks');
  T('tSteer', 'steer'); T('stBtn', 'stBtn'); T('stTilt', 'stTilt'); T('tSens', 'sens'); T('ts0', 'low'); T('ts1', 'med'); T('ts2', 'high'); T('tAutoGas', 'autoGas'); T('ag1', 'on'); T('ag0', 'offL');
  document.querySelectorAll('[data-st]').forEach(b => b.setAttribute('aria-pressed', b.dataset.st === STEER));
  document.querySelectorAll('[data-ts]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.ts) === TILT_S));
  document.querySelectorAll('[data-ag]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.ag === '1') === AUTOGAS));
  $('rowSteer').hidden = !isTouch; $('rowTilt').hidden = !(isTouch && STEER === 'tilt'); updTiltMsg();
  document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === LANG));
  document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === Q));
  document.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.e) === EXPO));
  document.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === SAVE.diff));
  $('trophy').innerHTML = SAVE.done ? `<span class="trophy">${esc(tr('winT'))}</span>` : '';
  if (state === 'career') renderCareer();
  if (state === 'garage') renderGarage();
  if (state === 'duo') renderDuo();
}

// ---------- screens ----------
const SCREENS = ['menu', 'career', 'garage', 'pause', 'res', 'ending', 'duo'];
function showScreen(id) { for (const s of SCREENS) $(s).hidden = s !== id; }
function setHud(on) { $('hud').hidden = !on; if (HUDS[1]) HUDS[1].root.hidden = !(on && DUO.on); $('touch').hidden = !(on && isTouch && !DUO.on); $('duoLine').hidden = !(on && DUO.on); }
function busy(on, t) { $('busy').hidden = !on; if (on) { $('busyT').textContent = t || ''; $('busyS').textContent = tr('building'); } }
function showMsg(html, dur = 2.6, who) { HUDS.forEach((H, i) => { if (i > 0 && !DUO.on) return; if (who != null && who !== i) return; H.msg.innerHTML = `<div>${html}</div>`; H.msg.style.opacity = 1; H.msgT = dur; }); }
function msgOnce(key, html, dur, cd, who) { const t = performance.now(), k = key + (who == null ? '' : who); if (msgCd[k] && t - msgCd[k] < cd * 1000) return; msgCd[k] = t; showMsg(html, dur, who); }
const frameWait = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));

async function loadRace(opts, env, trackKey, title) {
  state = 'loading'; paused = false; DUO.on = (opts.players || 1) > 1; setDuoLayout(DUO.on); busy(true, title);
  await frameWait();
  W = RL.createRace(opts);
  buildWorld(W, env, trackKey);
  buildCars(W); buildTrucks(W); clearDebris(); clearOils(); removeFlightBits();
  buildMinimap();
  W.humans.forEach((H, i) => { const S = ST[i]; S.h = H.h; S.shake = 0; S.pos.set(H.x - Math.sin(H.h) * 7, H.y + 2.6, H.z - Math.cos(H.h) * 7); S.look.set(H.x, H.y + 1, H.z); CAMS[i].position.copy(S.pos); CAMS[i].lookAt(S.look); });
  camPos.copy(ST[0].pos); camLook.copy(ST[0].look); camH = ST[0].h; DUO.firstFin = null;
  acc = 0; resultsT = -1;
  syncVisuals(0);
  safe('compile', () => renderer.compile(scene, camera));
  busy(false);
}
function beginRace() {
  state = 'race'; paused = false; showScreen(null); setHud(true);
  $('hud').classList.toggle('chase', !!W.mega); $('mega').hidden = !W.mega; $('rings').hidden = true; $('hl').hidden = false; $('map').hidden = false; $('hs').hidden = false; $('tUp').hidden = true;
  W.start(); $('lights').hidden = false; $('lights').className = 'r'; lastLights = -1;
  if (!isTouch && !DUO.on) { $('hint').textContent = tr('hint'); $('hint').style.opacity = 1; setTimeout(() => $('hint').style.opacity = 0, 9000); }
}
async function startCircuit(i) {
  AU.init(); CUR = { kind: 'circuit', idx: i };
  const c = CAREER.C[i];
  await loadRace(CAREER.raceOpts(i, SAVE), c.env, c.track, c.name[LANG]);
  beginRace();
  const rv = W.cars.find(x => x.rival); if (rv) showMsg(`<b>${esc(rv.name)}</b>${esc(STR[LANG].intro[rv.name] || '')}`, 4.5);
}
async function startChase() {
  AU.init(); CUR = { kind: 'chase' };
  await loadRace(CAREER.chaseOpts(SAVE), 'highway', 'highway', tr('finale'));
  beginRace(); showMsg(`<b>GLITCH OIL</b>${esc(tr('chase'))} ${esc(tr('chaseHint'))}`, 5);
}
async function startMoon() {
  AU.init(); CUR = { kind: 'moon' };
  await loadRace(CAREER.moonOpts(SAVE), 'moon', 'moon', tr('moonGP'));
  $('flash').style.opacity = 0;
  beginRace(); showMsg(`<b>${esc(tr('moonGP'))}</b>${esc(tr('moonSub'))}`, 4.5);
}
function restartCurrent() { if (CUR.kind === 'circuit') startCircuit(CUR.idx); else if (CUR.kind === 'moon') startMoon(); else if (CUR.kind === 'duo') startDuo(); else startChase(); }
function toCareer() { if (['transform', 'flight', 'rocket'].includes(state)) { removeFlightBits(); const v = carVis[carVis.length - 1]; if (v) { v.wings.visible = false; v.rockets.visible = false; } } leaveDuo(); state = 'career'; paused = false; AU.silence(); setHud(false); showScreen('career'); renderCareer(); }
function toMenu() { leaveDuo(); state = 'menu'; paused = false; AU.silence(); setHud(false); showScreen('menu'); applyLang(); }
function setPause(p) { if (!['race', 'transform', 'flight', 'rocket'].includes(state)) return; paused = p; if (!p) recenterTilt(); showScreen(p ? 'pause' : null); if (p) AU.silence(); }

// ---------- career ----------
const medal = p => p === 1 ? 'g' : p === 2 ? 's' : p === 3 ? 'b' : '';
function renderCareer() {
  $('credV').textContent = SAVE.credits;
  const fin = SAVE.unlocked >= 8;
  if (SEL > 7 || (SEL === 7 && !fin) || (SEL < 7 && SEL >= SAVE.unlocked)) SEL = Math.min(SAVE.unlocked - 1, 6);
  const cards = CAREER.C.map((c, i) => {
    const un = i < SAVE.unlocked, b = SAVE.best[c.id];
    return `<button class="cc ${un ? '' : 'lock'}" data-i="${i}" aria-pressed="${SEL === i}" ${un ? '' : 'aria-disabled="true"'}><span class="n">${i + 1}</span><p class="nm">${esc(c.name[LANG])}</p><div class="rv">${un ? `${esc(tr('rival'))}: <b>${esc(c.rival.name)}</b>` : esc(tr('lockHint'))}</div>${b ? `<span class="bp ${medal(b)}">${esc(tr('best'))}: ${b}°</span>` : ''}<span class="sw" style="background:${c.rival.stripe}"></span></button>`;
  });
  cards.push(`<button class="cc fin ${fin ? '' : 'lock'}" data-i="7" aria-pressed="${SEL === 7}"><span class="n">★</span><p class="nm">${esc(tr('finale'))}</p><div class="rv">${SAVE.done ? esc(tr('finaleDone')) : fin ? esc(tr('finaleSub')) : esc(tr('lockHint'))}</div>${SAVE.done ? `<span class="bp g">${esc(tr('winT'))}</span>` : ''}<span class="sw" style="background:#7a4bd6"></span></button>`);
  $('cards').innerHTML = cards.join('');
  $('cards').querySelectorAll('.cc').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.i); if (i === 7 ? !fin : i >= SAVE.unlocked) return; SEL = i; renderCareer(); }));
  document.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === SAVE.diff));
}
function raceSelected() { if (SEL === 7) startChase(); else startCircuit(SEL); }

// ---------- garage ----------
const G = { scene: null, car: null, cam: new THREE.PerspectiveCamera(36, 1, 0.1, 300), a: 0.8 };
function initGarage() {
  if (G.scene) return;
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0b0d11);
  safe('roomenv', () => { s.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.22, metalness: 0.5 })); floor.receiveShadow = true; s.add(floor);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, 0.08, 64), new THREE.MeshStandardMaterial({ color: 0x24272e, roughness: 0.35, metalness: 0.7 })); disc.position.y = 0.04; disc.receiveShadow = true; s.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.68, 0.03, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe3262f, toneMapped: false })); ring.position.y = 0.08; s.add(ring);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 14, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1d23, roughness: 0.8, side: THREE.BackSide })); wall.position.y = 7; s.add(wall);
  for (let k = 0; k < 12; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6, 0.15), new THREE.MeshBasicMaterial({ color: 0xbfc8d8, toneMapped: false })); const a = k / 12 * TAU; st.position.set(Math.cos(a) * 25.5, 5, Math.sin(a) * 25.5); s.add(st); }
  const key = new THREE.SpotLight(0xffffff, 600, 40, 0.6, 0.5, 1.5); key.position.set(3, 12, 6); key.castShadow = !!QS.sh; if (QS.sh) key.shadow.mapSize.set(1024, 1024); s.add(key, key.target);
  const rim1 = new THREE.DirectionalLight(0x6fa8ff, 1.2); rim1.position.set(-8, 4, -6); s.add(rim1);
  const rim2 = new THREE.DirectionalLight(0xffa060, 0.8); rim2.position.set(8, 3, -4); s.add(rim2);
  s.add(new THREE.HemisphereLight(0xb0c0d0, 0x101010, 0.4));
  G.scene = s;
}
function garageCar() {
  if (G.car) { G.scene.remove(G.car.root); G.car.owned.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }
  const p = CAREER.PAINT[SAVE.paint] || CAREER.PAINT[0];
  G.car = makeCarMesh(p[0], p[1], 1); G.scene.add(G.car.root);
}
function toGarage() { initGarage(); garageCar(); state = 'garage'; showScreen('garage'); renderGarage(); $('gMsg').textContent = ''; }
function renderGarage() {
  $('credG').textContent = SAVE.credits;
  $('ups').innerHTML = CAREER.UPG.map(u => {
    const lv = SAVE.up[u.k] || 0, cost = u.costs[lv];
    return `<div class="up"><div class="nm">${esc(tr(u.k))}</div><div class="ds">${esc(tr(u.k + 'D'))}</div><div class="pips">${[0, 1, 2].map(k => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}</div><button data-u="${u.k}" ${lv >= 3 ? 'disabled' : ''}>${lv >= 3 ? esc(tr('max')) : `${esc(tr('buy'))} · ${cost}`}</button></div>`;
  }).join('');
  $('ups').querySelectorAll('[data-u]').forEach(b => b.addEventListener('click', () => {
    const u = CAREER.UPG.find(x => x.k === b.dataset.u), lv = SAVE.up[u.k] || 0; if (lv >= 3) return;
    if (SAVE.credits < u.costs[lv]) { $('gMsg').textContent = tr('poor'); return; }
    SAVE.credits -= u.costs[lv]; SAVE.up[u.k] = lv + 1; saveGame(); AU.init(); AU.chime(); $('gMsg').textContent = ''; renderGarage();
  }));
  $('paints').innerHTML = CAREER.PAINT.map((p, k) => `<button data-p="${k}" aria-pressed="${SAVE.paint === k}" aria-label="${k + 1}" style="background:linear-gradient(90deg,${p[0]} 0 62%,${p[1]} 62% 72%,${p[0]} 72%)"></button>`).join('');
  $('paints').querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { SAVE.paint = Number(b.dataset.p); saveGame(); garageCar(); renderGarage(); }));
}
function renderGarageScene(dt) {
  renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
  G.a += dt * 0.25; const r = 8.5;
  const narrow = innerWidth < 760;
  G.cam.aspect = innerWidth / innerHeight; G.cam.fov = narrow ? 48 : 34; G.cam.updateProjectionMatrix();
  G.cam.position.set(Math.sin(G.a) * r, 2.6, Math.cos(G.a) * r);
  G.cam.lookAt(0, 0.6, 0);
  if (!narrow) { G.cam.setViewOffset(innerWidth * 1.35, innerHeight, innerWidth * 0.02, 0, innerWidth, innerHeight); } else G.cam.clearViewOffset();
  if (G.car) G.car.wheels.forEach(w => { w.spin.rotation.x += dt * 0.3; });
  renderer.toneMappingExposure = 1.0 * EXPO;
  renderer.render(G.scene, G.cam);
}

// ---------- two players ----------
const DEVS = ['pad0', 'pad1', 'kbA', 'kbB'];
const saveDuo = () => LS.set('duo', { split: DUO.split, ctl: DUO.ctl, paint: DUO.paint, mode: DUO.mode, haz: DUO.haz, circ: DUO.circ });
const padCount = () => (navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected).length : 0);
function defaultCtl() { const n = padCount(); return n >= 2 ? ['pad0', 'pad1'] : n === 1 ? ['pad0', 'kbB'] : ['kbA', 'kbB']; }
function setDuoLayout(on) { document.body.classList.toggle('duo', on); document.body.classList.toggle('duo-h', on && DUO.split !== 'v'); document.body.classList.toggle('duo-v', on && DUO.split === 'v'); if (on) ensureHud2(); }
function leaveDuo() { DUO.on = false; setDuoLayout(false); if (HUDS[1]) HUDS[1].root.hidden = true; $('duoLine').hidden = true; }
function pingPad(i) { document.querySelectorAll(`[data-dev="pad${i}"]`).forEach(b => { b.classList.add('ping'); setTimeout(() => b.classList.remove('ping'), 700); }); AU.init(); AU.beep(660 + i * 220, 0.12); }
function renderDuo() {
  if (!DUO.ctl) DUO.ctl = defaultCtl();
  const n = padCount();
  document.querySelectorAll('[data-sp]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sp === DUO.split));
  document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === DUO.mode));
  document.querySelectorAll('[data-hz]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.hz === '1') === !!DUO.haz));
  $('pcols').innerHTML = [0, 1].map(p => {
    const col = (CAREER.PAINT[DUO.paint[p]] || CAREER.PAINT[0])[0];
    const chips = DEVS.map(d => `<button class="chip" data-pc="${p}" data-dev="${d}" aria-pressed="${DUO.ctl[p] === d}"${d.startsWith('pad') && Number(d[3]) >= n ? ' data-off="1"' : ''}>${esc(STR[LANG].dev[d])}</button>`).join('');
    const sw = CAREER.PAINT.map((c, k) => `<button data-pp="${p}" data-k="${k}" aria-pressed="${DUO.paint[p] === k}" aria-label="${k + 1}" style="background:linear-gradient(90deg,${c[0]} 0 62%,${c[1]} 62% 72%,${c[0]} 72%)"></button>`).join('');
    return `<div class="pcol"><b><i style="background:${col}"></i>${esc(tr('pl'))} ${p + 1}</b><div class="lbl">${esc(tr('ctl'))}</div><div class="chips">${chips}</div><div class="lbl">${esc(tr('paint'))}</div><div class="paint">${sw}</div></div>`;
  }).join('');
  $('duoPads').textContent = `${tr('padsN')} ${n}. ${tr('padsHint')}`;
  if (DUO.circ === 7 && !SAVE.done) DUO.circ = 0;
  const circs = CAREER.C.map((c, i) => [i, c.name[LANG]]); if (SAVE.done) circs.push([7, tr('moonGP')]);
  $('circs').innerHTML = circs.map(([i, nm]) => `<button class="chip" data-c="${i}" aria-pressed="${DUO.circ === i}">${esc(nm)}</button>`).join('');
  const bad = DUO.ctl[0] === DUO.ctl[1];
  $('duoErr').textContent = bad ? tr('sameCtl') : (DUO.ctl.some(d => d.startsWith('pad') && Number(d[3]) >= n) ? tr('padMissing') : '');
  $('bDuoGo').disabled = bad;
}
function duoClick(e) {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.sp) DUO.split = d.sp;
  else if (d.dev) { DUO.ctl[Number(d.pc)] = d.dev; DUO.touched = true; }
  else if (d.pp != null && d.k != null) DUO.paint[Number(d.pp)] = Number(d.k);
  else if (d.m) DUO.mode = d.m;
  else if (d.hz != null) DUO.haz = d.hz === '1';
  else if (d.c != null) DUO.circ = Number(d.c);
  else return;
  saveDuo(); renderDuo();
}
function toDuo() { leaveDuo(); state = 'duo'; paused = false; AU.silence(); setHud(false); showScreen('duo'); renderDuo(); }
async function startDuo() {
  if (!DUO.ctl || DUO.ctl[0] === DUO.ctl[1]) return;
  AU.init(); CUR = { kind: 'duo' };
  const i = DUO.circ, moon = i === 7, base = moon ? CAREER.moonOpts(SAVE) : CAREER.raceOpts(i, SAVE);
  const p1 = CAREER.PAINT[DUO.paint[0]] || CAREER.PAINT[0], p2 = CAREER.PAINT[DUO.paint[1]] || CAREER.PAINT[1];
  const o = { ...base, players: 2, color: p1[0], stripe: p1[1], color2: p2[0], stripe2: p2[1] };
  if (DUO.mode === 'duel') o.opp = [];
  if (!DUO.haz) Object.assign(o, { truck: false, fall: null, cones: 0 });
  await loadRace(o, moon ? 'moon' : CAREER.C[i].env, moon ? 'moon' : CAREER.C[i].track, moon ? tr('moonGP') : CAREER.C[i].name[LANG]);
  beginRace();
  const rv = W.cars.find(x => x.rival); if (rv) showMsg(`<b>${esc(rv.name)}</b>${esc(STR[LANG].intro[rv.name] || '')}`, 4.5);
}
function showDuoResults() {
  state = 'results'; const r = W.results();
  const winner = (r.pos2 && r.pos2 < r.pos) ? 2 : 1, H = W.humans[winner - 1];
  $('tRes').innerHTML = `<span style="color:${H.color};-webkit-text-stroke:1px rgba(255,255,255,.6)">${esc(tr('pl'))} ${winner}</span> ${esc(tr('wins'))}`;
  $('resT').innerHTML = r.rows.map(x => `<tr class="${x.player ? 'me' : ''} ${x.rival ? 'rv' : ''}"><td>${x.pos}</td><td>${x.player ? `${esc(tr('pl'))} ${(x.hid || 0) + 1}` : esc(x.name)}</td><td class="t">${x.est ? '~' : ''}${fmt(x.time)}</td><td class="t">${x.best ? fmt(x.best) : '-'}</td></tr>`).join('');
  $('resC').hidden = true; $('resN').textContent = ''; $('resN').className = 'note'; $('bNext').textContent = tr('menuDuo'); $('bAgain').textContent = tr('rematch');
  showScreen('res'); setHud(false); AU.chime();
}

// ---------- results & ending ----------
function showResults() {
  state = 'results'; const r = W.results(), i = CUR.idx, c = CAREER.C[i];
  $('resC').hidden = false; $('tRes').textContent = tr('res'); $('bNext').textContent = tr('next'); $('bAgain').textContent = tr('again');
  SAVE.credits += r.credits.total;
  if (!SAVE.best[c.id] || r.pos < SAVE.best[c.id]) SAVE.best[c.id] = r.pos;
  let note = '', good = false;
  if (r.pos <= 3 && SAVE.unlocked < i + 2) { SAVE.unlocked = i + 2; note = i === 6 ? tr('finaleUnlocked') : tr('unlocked'); good = true; SEL = Math.min(i + 1, 7); }
  else if (r.pos > 3 && SAVE.unlocked < i + 2) note = tr('podiumNeed');
  saveGame();
  $('resT').innerHTML = r.rows.map(x => `<tr class="${x.player ? 'me' : ''} ${x.rival ? 'rv' : ''}"><td>${x.pos}</td><td>${x.player ? esc(tr('you')) : esc(x.name)}</td><td class="t">${x.est ? '~' : ''}${fmt(x.time)}</td><td class="t">${x.best ? fmt(x.best) : '-'}</td></tr>`).join('');
  const k = r.credits;
  $('resC').innerHTML = `<div><span>${esc(tr('cBase'))} (${r.pos}°)</span><span>${k.base}</span></div>` + (k.climb ? `<div><span>${esc(tr('cClimb'))}</span><span>+${k.climb}</span></div>` : '') + (k.clean ? `<div><span>${esc(tr('cClean'))}</span><span>+${k.clean}</span></div>` : '') + `<div class="tot"><span>${esc(tr('total'))}</span><span>+${k.total}</span></div>`;
  $('resN').textContent = note; $('resN').className = 'note' + (good ? ' good' : '');
  showScreen('res'); setHud(false); if (good) AU.chime();
}
function showEnding() {
  state = 'ending'; const r = W.results(), win = r.pos === 1;
  SAVE.credits += r.credits.total; if (win) SAVE.done = true; if (!SAVE.best.moon || r.pos < SAVE.best.moon) SAVE.best.moon = r.pos; saveGame();
  $('endT').textContent = win ? tr('winT') : tr('loseT'); $('endD').textContent = win ? tr('winD') : tr('loseD');
  $('endR').innerHTML = r.rows.slice(0, 4).map(x => `<div><span>${x.pos}° ${x.player ? esc(tr('you')) : esc(x.name)}</span><span>${x.est ? '~' : ''}${fmt(x.time)}</span></div>`).join('');
  showScreen('ending'); setHud(false); AU.chime(); if (win) setTimeout(() => AU.chime(), 500);
}

// ---------- flight & rockets ----------
const FL = { t: 0, pos: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, speed: 55, rings: [], got: 0, objs: [], space: null, stars: null, dir: new THREE.Vector3() };
function removeFlightBits() { for (const o of FL.objs) scene.remove(o); FL.objs = []; FL.rings = []; FL.space = null; FL.stars = null; }
const cloudTex = () => TX('cloud', () => { const t = ctex(256, 128, (g) => { g.clearRect(0, 0, 256, 128); for (let i = 0; i < 22; i++) { const x = rnd(50, 206), y = rnd(45, 85), r = rnd(18, 42), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
function startTransform() {
  state = 'transform'; FL.t = 0; const v = carVis[carVis.length - 1]; v.wings.visible = true; v.wings.scale.set(0.05, 1, 1);
  showMsg(`<b>${esc(tr('wings'))}</b>`, 3); AU.whoosh(); $('mega').hidden = true; $('lights').hidden = true;
}
function startFlight() {
  recenterTilt();
  state = 'flight'; FL.t = 0; FL.got = 0; camPos.copy(camera.position);
  const P = W.player; FL.pos.set(P.x, P.y + 1, P.z); FL.yaw = P.h; FL.pitch = 0.22; FL.roll = 0; FL.speed = 58;
  removeFlightBits();
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffb000, emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.3 });
  let x = FL.pos.x, z = FL.pos.z, y = FL.pos.y + 25, yaw = FL.yaw;
  for (let k = 0; k < 12; k++) {
    yaw += rnd(-0.32, 0.32); x += Math.sin(yaw) * 175; z += Math.cos(yaw) * 175; y = Math.max(y + rnd(18, 40), terrainH(x, z) + 40);
    const m = new THREE.Mesh(new THREE.TorusGeometry(9, 0.75, 12, 48), ringMat.clone()); m.position.set(x, y, z); m.rotation.y = yaw; scene.add(m); FL.objs.push(m);
    FL.rings.push({ m, p: m.position.clone(), n: new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), got: false });
  }
  const ct = cloudTex();
  for (let k = 0; k < 80; k++) { const r = FL.rings[Math.floor(rnd(0, 12))].p; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, depthWrite: false, opacity: rnd(0.6, 0.95) })); const s = rnd(60, 170); sp.scale.set(s, s * 0.5, 1); sp.position.set(r.x + rnd(-420, 420), r.y + rnd(-120, 160), r.z + rnd(-420, 420)); scene.add(sp); FL.objs.push(sp); }
  $('rings').hidden = false; $('hl').hidden = true; $('map').hidden = true; $('hs').hidden = true; $('tUp').hidden = false;
  showMsg(esc(tr('flyHint')), 5);
}
function startRocket() {
  state = 'rocket'; FL.t = 0; const v = carVis[carVis.length - 1]; v.rockets.visible = true;
  showMsg(`<b>${esc(tr('rocket'))}</b>${esc(tr('toMoon'))}`, 4); AU.boom(0.8);
  FL.space = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 16), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false })); scene.add(FL.space); FL.objs.push(FL.space);
  FL.stars = makeStars(2500, 1.8); FL.stars.material.opacity = 0; scene.add(FL.stars); FL.objs.push(FL.stars);
  $('tUp').hidden = true; $('rings').hidden = true;
}
function flightInput() {
  let steer = 0, up = 0;
  if (tiltActive()) steer = tiltSteer();
  if (keys.ArrowLeft || keys.KeyA || touchK.l) steer -= 1; if (keys.ArrowRight || keys.KeyD || touchK.r) steer += 1;
  if (keys.ArrowUp || keys.KeyW || touchK.u || touchK.g) up += 1; if (keys.ArrowDown || keys.KeyS || touchK.b) up -= 1;
  if (padState) { if (padState.steer) steer = padState.steer; if (Math.abs(padState.sy) > 0.15) up = -padState.sy; if (padState.thr > 0.3) up = Math.max(up, padState.thr); if (padState.brk > 0.3) up = Math.min(up, -padState.brk); }
  return { steer, up };
}
function updFlight(dt) {
  FL.t += dt; const v = carVis[carVis.length - 1];
  if (state === 'transform') {
    const k = Math.min(1, FL.t / 2.4); v.wings.scale.set(0.05 + 0.95 * k * k * (3 - 2 * k), 1, 1);
    orbitCam(dt, v.root.position, 9, 0.6);
    if (FL.t > 3.2) startFlight();
    return;
  }
  const c = state === 'flight' ? flightInput() : { steer: 0, up: 0 };
  if (state === 'flight') {
    FL.yaw -= c.steer * 0.85 * dt;
    FL.pitch = clamp(FL.pitch + c.up * 0.9 * dt, -0.45, 0.6); if (!c.up) FL.pitch += (0.08 - FL.pitch) * dt * 0.8;
    FL.roll += (c.steer * 0.65 - FL.roll) * Math.min(1, dt * 4);
  } else {
    FL.pitch += (1.15 - FL.pitch) * Math.min(1, dt * 0.9); FL.roll *= 1 - Math.min(1, dt * 2); FL.speed = Math.min(650, FL.speed + 75 * dt);
  }
  FL.dir.set(Math.sin(FL.yaw) * Math.cos(FL.pitch), Math.sin(FL.pitch), Math.cos(FL.yaw) * Math.cos(FL.pitch));
  FL.pos.addScaledVector(FL.dir, FL.speed * dt);
  const minY = terrainH(FL.pos.x, FL.pos.z) + 10; if (FL.pos.y < minY) { FL.pos.y = minY; FL.pitch = Math.max(FL.pitch, 0.15); }
  v.root.position.copy(FL.pos); v.root.rotation.set(-FL.pitch, FL.yaw, FL.roll);
  for (const f of v.flames) { f.visible = state === 'rocket'; }
  if (state === 'rocket') for (const f of v.rflames) f.scale.set(1, 1, 0.8 + Math.random() * 0.6);
  if (state === 'flight') {
    for (const r of FL.rings) {
      r.m.rotation.z += dt * 0.6;
      if (r.got) continue;
      tmpV.copy(FL.pos).sub(r.p); const along = tmpV.dot(r.n), lat = Math.sqrt(Math.max(0, tmpV.lengthSq() - along * along));
      if (Math.abs(along) < 4 && lat < 9) { r.got = true; FL.got++; r.m.material.color.set(0x34e07a); r.m.material.emissive.set(0x20c060); AU.chime(); SAVE.credits += 50; }
    }
    $('rings').textContent = `${tr('rings')} ${FL.got}/12`;
    const lr = FL.rings[FL.rings.length - 1]; tmpV.copy(FL.pos).sub(lr.p);
    if (FL.t > 50 || tmpV.dot(lr.n) > 40) { saveGame(); startRocket(); }
    if (Math.random() < 0.5) emit(smoke, FL.pos.x - FL.dir.x * 2.5, FL.pos.y + 0.4, FL.pos.z - FL.dir.z * 2.5, 0, 0, 0, 1.2, 0.3, 2.2, 0.35, 1, 1, 1);
  } else if (FL.space) {
    const k = smooth(1.2, 6, FL.t);
    FL.space.material.opacity = k; FL.stars.material.opacity = k; if (scene.fog) { scene.fog.near = 420 + k * 9000; scene.fog.far = 3800 + k * 20000; }
    for (let i = 0; i < 3; i++) emit(smoke, FL.pos.x - FL.dir.x * 4, FL.pos.y - FL.dir.y * 4, FL.pos.z - FL.dir.z * 4, rnd(-2, 2), rnd(-2, 2), rnd(-2, 2), 1.6, 1.2, 7, 0.55, 1, 0.85, 0.7);
    shake = Math.max(shake, 0.25);
    AU.engine(W.player, false, 'race', { roar: 0.35 * (1 - smooth(6, 7.5, FL.t)) });
    if (FL.t > 6.4) $('flash').style.opacity = 1;
    if (FL.t > 7.3 && !FL.leaving) { FL.leaving = true; setTimeout(() => { FL.leaving = false; startMoon(); }, 520); }
  }
  // camera
  tmpV.copy(FL.pos).addScaledVector(FL.dir, state === 'rocket' ? -16 : -13); tmpV.y += state === 'rocket' ? 2 : 4;
  camPos.lerp(tmpV, 1 - Math.exp(-dt * 5)); camera.position.copy(camPos);
  camLook.copy(FL.pos).addScaledVector(FL.dir, 12); camera.lookAt(camLook);
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake * 0.5; camera.position.y += (Math.random() - 0.5) * shake * 0.4; shake = Math.max(0, shake - dt * 1.5); }
  camera.fov += ((state === 'rocket' ? 74 : 64) - camera.fov) * Math.min(1, dt * 2); camera.updateProjectionMatrix();
  followShadow(FL.pos.x, FL.pos.z);
}

// ---------- input ----------
const keys = {}, touchK = {};
// ---------- tilt steering: the phone or tablet is the steering wheel ----------
const TILT = { on: false, busy: false, live: false, last: 0, raw: null, zero: 0, err: '' };
const wrapDeg = d => ((d % 360) + 540) % 360 - 180;
function onOrient(e) {
  if (e.beta == null || e.gamma == null) return;
  const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
  const dx = Math.sin(g) * Math.cos(b), dy = -Math.sin(b); // where gravity points, seen in the plane of the screen
  TILT.last = performance.now();
  if (Math.hypot(dx, dy) < 0.3) return; // phone almost flat: the angle is not reliable, keep the last one
  const a = Math.atan2(dx, -dy) * 180 / Math.PI; // grows when the phone turns clockwise, like a wheel turning right
  if (TILT.raw == null) { TILT.raw = a; TILT.zero = a; } else TILT.raw = wrapDeg(TILT.raw + wrapDeg(a - TILT.raw) * 0.5);
  if (!TILT.live) { TILT.live = true; TILT.err = ''; updTiltMsg(); }
}
function enableTilt() { // must run inside a tap: iOS only asks for permission then
  TILT.err = '';
  const DOE = window.DeviceOrientationEvent;
  if (!DOE) { TILT.err = 'tiltNo'; updTiltMsg(); return; }
  if (!window.isSecureContext) { TILT.err = 'tiltHttps'; updTiltMsg(); return; }
  const listen = () => {
    if (!TILT.on) { addEventListener('deviceorientation', onOrient); TILT.on = true; }
    setTimeout(() => { if (!TILT.live && STEER === 'tilt') { TILT.err = 'tiltNo'; updTiltMsg(); } }, 2000);
    updTiltMsg();
  };
  if (typeof DOE.requestPermission === 'function') {
    if (TILT.busy) return; TILT.busy = true;
    DOE.requestPermission().then(r => { TILT.busy = false; if (r === 'granted') listen(); else { TILT.err = 'tiltDenied'; updTiltMsg(); } })
      .catch(() => { TILT.busy = false; TILT.err = 'tiltTap'; updTiltMsg(); });
  } else listen();
}
function tiltGesture() { if (STEER === 'tilt' && !TILT.on && isTouch) enableTilt(); }
addEventListener('touchend', tiltGesture, true); addEventListener('click', tiltGesture, true);
const tiltActive = () => STEER === 'tilt' && TILT.live && TILT.raw != null && performance.now() - TILT.last < 1500 && !DUO.on;
function tiltSteer() {
  const s = wrapDeg(TILT.raw - TILT.zero), max = [32, 22, 15][TILT_S], dz = 2.5;
  return Math.sign(s) * Math.pow(Math.min(1, Math.max(0, (Math.abs(s) - dz) / (max - dz))), 1.25);
}
const recenterTilt = () => { if (TILT.raw != null) TILT.zero = TILT.raw; };
function updTiltMsg() { const el = $('tiltMsg'); if (el) el.textContent = STEER !== 'tilt' ? '' : TILT.err ? tr(TILT.err) : TILT.live ? tr('tiltOk') : tr('tiltTap'); }
let tiltCls = null;
function updTilt() {
  const ta = tiltActive();
  if (ta && W && state === 'race' && !paused && (W.phase === 'countdown' || W.phase === 'grid')) recenterTilt(); // straight = how you hold it at the start lights
  const cls = ta ? (AUTOGAS ? 'ta' : 't') : '';
  if (cls !== tiltCls) { tiltCls = cls; document.body.classList.toggle('tilt', ta); document.body.classList.toggle('autogas', ta && AUTOGAS); }
  const bar = $('tiltBar'), show = ta && !$('touch').hidden;
  if (bar.hidden === show) bar.hidden = !show;
  if (show) bar.firstChild.style.transform = `translateX(${(tiltSteer() * 80).toFixed(1)}px)`;
}
const KB = { kbA: { l: 'KeyA', r: 'KeyD', g: 'KeyW', b: 'KeyS', n: 'ShiftLeft', hb: 'Space', cam: 'KeyC', reset: 'KeyR' }, kbB: { l: 'ArrowLeft', r: 'ArrowRight', g: 'ArrowUp', b: 'ArrowDown', n: 'Enter', hb: 'ShiftRight', cam: 'Period', reset: 'Backspace' } };
const ownerOf = dev => DUO.on ? DUO.ctl.indexOf(dev) : 0;
function camToggle(i) { if (i >= 0 && ST[i]) ST[i].mode = (ST[i].mode + 1) % 3; }
function resetHuman(i) { if (i >= 0 && state === 'race' && !paused && W && W.phase !== 'countdown' && W.humans[i]) RL.resetCar(W.humans[i], W.track); }
addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || (e.code === 'Backspace' && state === 'race')) e.preventDefault();
  if (e.repeat) return; keys[e.code] = true;
  if (state === 'menu' && e.code === 'Enter') toCareer();
  if (DUO.on) { for (const d of ['kbA', 'kbB']) { if (e.code === KB[d].cam) camToggle(ownerOf(d)); if (e.code === KB[d].reset) resetHuman(ownerOf(d)); } }
  else { if (e.code === 'KeyC') camToggle(0); if (e.code === 'KeyR') resetHuman(0); }
  if (e.code === 'KeyM') { MUTED = !MUTED; LS.set('mute', MUTED); AU.mute(MUTED); }
  if (e.code === 'KeyP' || e.code === 'Escape') setPause(!paused);
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (!paused) setPause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !paused) setPause(true); });
for (const [id, k] of [['tL1', 'l'], ['tR1', 'r'], ['tGas', 'g'], ['tBrk', 'b'], ['tNit', 'n'], ['tUp', 'u']]) {
  const el = $(id);
  const on = e => { e.preventDefault(); touchK[k] = true; el.classList.add('on'); AU.init(); }, offF = e => { e.preventDefault(); touchK[k] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', offF); el.addEventListener('pointercancel', offF); el.addEventListener('pointerleave', offF);
}
$('tPs').addEventListener('click', () => setPause(true));
let padPrev = [], padState = null, PADS = [];
function readPads() {
  const gps = navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected).slice(0, 2) : [];
  PADS = gps.map((gp, i) => {
    const prev = padPrev[i] || (padPrev[i] = {});
    const b = k => gp.buttons[k] ? (gp.buttons[k].value || (gp.buttons[k].pressed ? 1 : 0)) : 0;
    const edge = k => { const p = b(k) > 0.5, was = prev[k]; prev[k] = p; return p && !was; };
    const ax = Math.abs(gp.axes[0] || 0) > 0.12 ? gp.axes[0] : 0;
    return { steer: Math.sign(ax) * Math.pow(Math.abs(ax), 1.4), sy: gp.axes[1] || 0, thr: b(7), brk: Math.max(b(6), b(1)), hb: b(2) > 0.5, nit: b(0) > 0.5 || b(5) > 0.5, eY: edge(3), eStart: edge(9), eA: edge(0), eBack: edge(8) };
  });
  if (PADS.length !== DUO.padsSeen) { DUO.padsSeen = PADS.length; if (state === 'duo') { if (!DUO.touched) DUO.ctl = defaultCtl(); renderDuo(); } }
  PADS.forEach((p, i) => {
    if (p.eY) camToggle(ownerOf('pad' + i));
    if (p.eBack) resetHuman(ownerOf('pad' + i));
    if (p.eStart) { if (['race', 'transform', 'flight', 'rocket'].includes(state)) setPause(!paused); else if (state === 'menu') toCareer(); else if (state === 'career') raceSelected(); else if (state === 'duo') startDuo(); }
    if (p.eA) { if (state === 'menu') toCareer(); else if (state === 'career') raceSelected(); else if (state === 'results') $('bNext').click(); else if (state === 'duo') pingPad(i); }
  });
  padState = PADS[0] || null;
}
function devInput(dev) {
  const I = { steer: 0, thr: 0, brk: 0, hb: 0, nit: 0, analog: false };
  if (KB[dev]) { const K = KB[dev]; if (keys[K.l]) I.steer -= 1; if (keys[K.r]) I.steer += 1; if (keys[K.g]) I.thr = 1; if (keys[K.b]) I.brk = 1; if (keys[K.hb]) I.hb = 1; if (keys[K.n]) I.nit = 1; }
  else { const p = PADS[dev === 'pad1' ? 1 : 0]; if (p) { if (p.steer) { I.steer = p.steer; I.analog = true; } I.thr = p.thr; I.brk = p.brk; I.hb = p.hb ? 1 : 0; I.nit = p.nit ? 1 : 0; } }
  return I;
}
function setCarInput(P, I, dt) {
  P.inp.thr = I.thr; P.inp.brk = I.brk; P.inp.hb = I.hb; P.inp.nitro = I.nit;
  if (P.finished || state !== 'race') { P.inp.thr = 0; P.inp.brk = 0.35; }
  RL.steerPlayer(P, I.steer, dt, I.analog);
}
function applyInput(dt) {
  if (W.autopilot) return;
  if (DUO.on) { W.humans.forEach((P, i) => setCarInput(P, devInput(DUO.ctl[i]), dt)); return; }
  const I = { steer: 0, thr: 0, brk: 0, hb: 0, nit: 0, analog: false };
  if (keys.ArrowLeft || keys.KeyA || touchK.l) I.steer -= 1;
  if (keys.ArrowRight || keys.KeyD || touchK.r) I.steer += 1;
  if (keys.ArrowUp || keys.KeyW || touchK.g) I.thr = 1;
  if (keys.ArrowDown || keys.KeyS || touchK.b) I.brk = 1;
  if (keys.Space) I.hb = 1;
  if (keys.ShiftLeft || keys.ShiftRight || keys.KeyN || touchK.n) I.nit = 1;
  const p = padState; if (p) { if (p.steer) { I.steer = p.steer; I.analog = true; } I.thr = Math.max(I.thr, p.thr); I.brk = Math.max(I.brk, p.brk); if (p.hb) I.hb = 1; if (p.nit) I.nit = 1; }
  if (tiltActive()) { if (!(p && p.steer)) { I.steer = tiltSteer(); I.analog = true; } if (AUTOGAS) I.thr = I.brk > 0 ? 0 : 1; }
  setCarInput(W.player, I, dt);
}

// ---------- minimap ----------
let minimap = () => { };
function buildMinimap() {
  const cv = $('map'), g = cv.getContext('2d'), base = document.createElement('canvas'); base.width = base.height = 336; const bg = base.getContext('2d'), T = W.track;
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < T.N; i++) { a = Math.min(a, T.X[i]); b = Math.max(b, T.X[i]); c = Math.min(c, T.Z[i]); d = Math.max(d, T.Z[i]); }
  const sc = 290 / Math.max(b - a, d - c), ox = 168 - (a + b) / 2 * sc, oz = 168 - (c + d) / 2 * sc, P = (x, z) => [ox + x * sc, oz + z * sc];
  bg.lineJoin = 'round'; bg.beginPath(); for (let i = 0; i <= T.N; i++) { const [u, v] = P(T.X[i % T.N], T.Z[i % T.N]); i ? bg.lineTo(u, v) : bg.moveTo(u, v); }
  bg.strokeStyle = 'rgba(255,255,255,0.85)'; bg.lineWidth = 9; bg.stroke(); bg.strokeStyle = '#3a3d44'; bg.lineWidth = 5; bg.stroke();
  { const [u, v] = P(T.X[0], T.Z[0]); bg.fillStyle = '#fff'; bg.beginPath(); bg.arc(u, v, 5, 0, TAU); bg.fill(); }
  minimap = () => {
    g.clearRect(0, 0, 336, 336); g.drawImage(base, 0, 0);
    for (const tk of [W.truck, W.mega]) if (tk) { const [u, v] = P(tk.x, tk.z); g.fillStyle = '#a77bff'; g.fillRect(u - 7, v - 7, 14, 14); }
    for (const c2 of W.cars) { if (c2.player) continue; const [u, v] = P(c2.x, c2.z); g.fillStyle = c2.rival ? '#ffd21f' : '#d9dde5'; g.beginPath(); g.arc(u, v, 7, 0, TAU); g.fill(); }
    const two = W.humans.length > 1;
    for (const H of W.humans) { const [u, v] = P(H.x, H.z); g.fillStyle = two ? H.color : '#e3262f'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(u, v, two ? 13 : 10, 0, TAU); g.fill(); g.stroke(); if (two) { g.fillStyle = lumi(H.color) > 0.55 ? '#111' : '#fff'; g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String((H.hid || 0) + 1), u, v + 1); } }
  };
}

// ---------- per-frame visuals ----------
function syncVisuals(dt) {
  const T = W.track, flying = state === 'transform' || state === 'flight' || state === 'rocket';
  W.cars.forEach((c, k) => {
    const v = carVis[k]; if (!v) return;
    if (flying && c.player) return;
    v.root.position.set(c.x, c.y, c.z);
    const tp = c.air ? clamp(Math.atan2(c.vy, Math.max(6, c.vf)) * 0.6, -0.5, 0.5) : Math.atan(RL.slopeAt(T, c.s));
    v.pr = (v.pr || 0) + (tp - (v.pr || 0)) * Math.min(1, dt * 10);
    v.root.rotation.set(-v.pr, c.h, 0);
    const latA = clamp(c.vf * c.yawR, -30, 30), roll = clamp(latA * 0.0028, -0.07, 0.07), pitch = clamp(-c.accel * 0.0035, -0.05, 0.05);
    v.roll += (roll - v.roll) * Math.min(1, dt * 8); v.pitch += (pitch - v.pitch) * Math.min(1, dt * 6);
    v.body.rotation.set(v.pitch, 0, v.roll); v.body.position.y = Math.abs(v.roll) * 0.3;
    v.spinA += c.vf * dt / 0.34;
    const st = c.steerSm * 0.6 / (1 + Math.abs(c.vf) / 16) * 1.4;
    for (const w of v.wheels) { w.spin.rotation.x = v.spinA; if (w.front) w.piv.rotation.y = -st; }
    v.tail.emissiveIntensity = c.braking ? 5 : THEME.night ? 2 : 0.9;
    const nit = c.nitroT > 0; for (const f of v.flames) { f.visible = nit; if (nit) f.scale.set(1, 1, 0.7 + Math.random() * 0.6); }
    if (dt > 0 && camDist2(v.root.position) < 26000) {
      const sh = Math.sin(c.h), ch = Math.cos(c.h), rx = (s) => c.x - sh * 1.4 - ch * 0.8 * s, rz = (s) => c.z - ch * 1.4 + sh * 0.8 * s, y = c.y + 0.3;
      if (c.slip > 3.2 && c.onRoad && c.speed > 6) { const n = c.slip > 6 ? 2 : 1; for (let s = -1; s <= 1; s += 2) for (let j = 0; j < n; j++) emit(smoke, rx(s), y, rz(s), rnd(-1, 1), rnd(0.6, 1.4), rnd(-1, 1), rnd(1.2, 2.0), 0.9, 4.5, Math.min(0.45, 0.12 + c.slip * 0.03), 0.86, 0.86, 0.86); }
      const col = THEME.ground === 'snow' ? [0.95, 0.97, 1] : THEME.ground === 'sand' ? [0.78, 0.6, 0.4] : THEME.ground === 'moon' ? [0.6, 0.6, 0.6] : THEME.ground === 'ash' ? [0.25, 0.22, 0.2] : [0.55, 0.46, 0.32];
      if ((!c.onRoad || c.surf === 'sand') && c.speed > 6 && !c.air) for (let s = -1; s <= 1; s += 2) if (Math.random() < 0.7) emit(smoke, rx(s), y - 0.05, rz(s), -c.vx * 0.1 + rnd(-1, 1), rnd(0.5, 1.6), -c.vz * 0.1 + rnd(-1, 1), rnd(0.8, 1.5), 0.6, 3.2, 0.35, c.surf === 'sand' ? 0.82 : col[0], c.surf === 'sand' ? 0.66 : col[1], c.surf === 'sand' ? 0.45 : col[2]);
      if ((THEME.weather === 'rain' || c.surf === 'puddle') && c.speed > 14 && !c.air) for (let s = -1; s <= 1; s += 2) if (Math.random() < (c.surf === 'puddle' ? 1 : 0.4)) emit(smoke, rx(s), y, rz(s), -c.vx * 0.15 + rnd(-1.5, 1.5), rnd(1, 2.5), -c.vz * 0.15 + rnd(-1.5, 1.5), rnd(0.5, 0.9), 0.5, c.surf === 'puddle' ? 3 : 2, c.surf === 'puddle' ? 0.6 : 0.3, 0.8, 0.84, 0.88);
      if (c.smokeT > 0) for (let j = 0; j < 3; j++) emit(smoke, c.x - sh * 2.6 + rnd(-1, 1), y + 0.4, c.z - ch * 2.6 + rnd(-1, 1), -c.vx * 0.2, rnd(0.3, 1), -c.vz * 0.2, rnd(2, 3), 2, 9, 0.75, 0.12, 0.12, 0.13);
    }
  });
  for (const [tk, vis] of [[W.truck, truckVis], [W.mega, megaVis]]) {
    if (!tk || !vis) continue;
    vis.root.position.set(tk.x, tk.y || 0, tk.z); vis.root.rotation.set(-(tk.pitch || 0), tk.h, 0); vis.spin += tk.v * dt / 0.52; for (const w of vis.wheels) w.rotation.x = vis.spin;
    vis.beacon.material.emissiveIntensity = (Math.floor(performance.now() / 280) % 2) ? 2.5 : 0.2;
    if (tk === W.mega && W.phase !== 'race' && W.phase !== 'countdown' && W.phase !== 'grid' && dt > 0) { vis.body.rotation.z += (0.08 - vis.body.rotation.z) * dt; for (let j = 0; j < 2; j++) emit(smoke, tk.x + rnd(-2, 2), (tk.y || 0) + 5, tk.z + rnd(-2, 2), rnd(-1, 1), rnd(2, 4), rnd(-1, 1), 3, 3, 12, 0.6, 0.15, 0.15, 0.16); }
  }
  W.debris.forEach((b, i) => {
    let v = debVis[i];
    if (!v || v.type !== b.type) { if (v) { scene.remove(v.g); scene.remove(v.ring); } v = debVis[i] = debrisMesh(b.type); }
    v.g.visible = !!b.alive; if (!b.alive) { v.ring.visible = false; return; }
    v.g.position.set(b.x, b.y, b.z); v.g.rotation.y = b.yaw;
    if (b.type === 'cone' && b.standing) v.roll.rotation.set(0, 0, 0); else v.roll.rotation.set(b.roll, 0, b.spin);
    if (b.type === 'lava' && v.m.material) v.m.material.emissiveIntensity = 0.3 + b.glow * 2.4;
    v.ring.visible = !!b.falling;
    if (b.falling) { v.ring.position.set(b.tx, b.ty + 0.12, b.tz); const s = 1 + 0.25 * Math.sin(performance.now() / 90); v.ring.scale.set(s, 1, s); if (dt > 0 && (b.type === 'lava' || THEME === THEMES.moon)) emit(smoke, b.x, b.y + 1, b.z, 0, 2, 0, 1.2, 1.5, 4, 0.5, b.type === 'lava' ? 0.35 : 0.7, 0.3, 0.28); }
  });
  for (let i = W.debris.length; i < debVis.length; i++) { debVis[i].g.visible = false; debVis[i].ring.visible = false; }
  const ids = new Set(W.oils.map(o => o.id));
  for (const [id, m] of oilVis) if (!ids.has(id)) { scene.remove(m); m.geometry.dispose(); oilVis.delete(id); }
  for (const o of W.oils) {
    let m = oilVis.get(o.id);
    if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(o.r * 2.3, o.r * 2.3).rotateX(-Math.PI / 2), o.type === 'fire' ? fireMat : oilMat); m.position.set(o.x, (o.y || 0) + 0.07, o.z); m.rotation.y = o.rot; m.receiveShadow = true; scene.add(m); oilVis.set(o.id, m); }
    if (o.type === 'fire') { const s = 0.9 + 0.12 * Math.sin(performance.now() / 70 + o.id); m.scale.set(s, 1, s); if (dt > 0 && Math.random() < 0.3) emit(sparks, o.x + rnd(-1.5, 1.5), (o.y || 0) + 0.3, o.z + rnd(-1.5, 1.5), 0, rnd(1, 3), 0, 0.6, 0.2, 0.05, 1, 1, 0.5, 0.1, -1); }
  }
}
function animWorld(dt) {
  if (LAVA.tex) { LAVA.tex.offset.x += dt * 0.01; LAVA.tex.offset.y += dt * 0.004; }
  if (LAVA.sea) { LAVA.sea.offset.x += dt * 0.004; LAVA.sea.offset.y += dt * 0.0025; }
  if (LAVA.plume && Math.random() < 0.4) emit(plume, LAVA.plume[0] + rnd(-10, 10), LAVA.plume[1], LAVA.plume[2] + rnd(-10, 10), rnd(-2, 2), rnd(8, 14), rnd(-2, 2), 9, 25, 90, 0.55, 0.16, 0.13, 0.12);
  if (SKY && SKY.earth) SKY.earth.rotation.y += dt * 0.01;
}

// ---------- events ----------
const addShake = (car, v) => { if (car && car.player && ST[car.hid || 0]) { const S = ST[car.hid || 0]; S.shake = Math.min(1, S.shake + v); } };
const whoOf = car => (car && car.player) ? (DUO.on ? (car.hid || 0) : 0) : undefined;
function targetOf(rv) { if (!DUO.on) return 0; let best = 0, bg = 1e18; W.humans.forEach((H, i) => { if (H.finished) return; const g = Math.abs(rv.total - H.total); if (g < bg) { bg = g; best = i; } }); return best; }
function handleEvents() {
  const P = W.player, hum = W.humans;
  const near = (x, z) => hum.some(H => (x - H.x) ** 2 + (z - H.z) ** 2 < 3600);
  for (const e of W.ev) {
    switch (e.t) {
      case 'go': AU.beep(880, 0.5); $('lights').className = 'g'; setTimeout(() => { $('lights').hidden = true; }, 1200); $('cd').textContent = tr('goMsg'); setTimeout(() => { $('cd').textContent = ''; }, 900); break;
      case 'lap': if (e.car.player) { const w = whoOf(e.car); if (e.car.lap === W.laps) showMsg(esc(tr('lastLap')), 2.2, w); else if (e.car.lap > 1 && e.car.lap <= W.laps) showMsg(`${esc(tr('lap'))} ${e.car.lap}/${W.laps} · ${fmt(e.lt)}`, 2, w); } break;
      case 'finish': if (e.car.player) { showMsg(`${esc(tr('fin'))} ${e.car.rank}°`, 3, whoOf(e.car)); if (DUO.firstFin == null) DUO.firstFin = W.time; if (hum.every(H => H.finished)) resultsT = 3.2; } break;
      case 'wall': if (near(e.x, e.z)) { sparkBurst(e.x, (e.y || 0) + 0.6, e.z, Math.min(18, 4 + e.v * 1.5), Math.min(1.6, e.v / 8)); AU.hit(e.v, true); } addShake(e.car, e.v / 14); break;
      case 'bump': if (near(e.x, e.z)) { sparkBurst(e.x, (e.y || 0) + 0.6, e.z, Math.min(14, 3 + e.v), Math.min(1.4, e.v / 8)); if ((e.a && e.a.player) || (e.b && e.b.player)) AU.hit(e.v, true); } addShake(e.a, e.v / 12); addShake(e.b, e.v / 12); break;
      case 'barrelHit': if (near(e.b.x, e.b.z)) { AU.hit(e.big ? 30 : 18, e.b.type !== 'cone'); sparkBurst(e.b.x, e.b.y + 0.4, e.b.z, 8, 1); if (e.b.type === 'rock' || e.b.type === 'lava') dustBurst(e.b.x, e.b.y, e.b.z, 6, [0.6, 0.5, 0.4]); } addShake(e.car, e.big ? 1 : 0.7); break;
      case 'drop': if (near(e.x, e.z)) AU.hit(6, true); break;
      case 'thud': if (near(e.b.x, e.b.z)) AU.hit(5, true); break;
      case 'impact': if (near(e.x, e.z)) AU.boom(0.7); for (const H of hum) if ((e.x - H.x) ** 2 + (e.z - H.z) ** 2 < 1600) addShake(H, 0.4); dustBurst(e.x, e.y, e.z, 10, e.b.type === 'lava' ? [0.3, 0.2, 0.18] : THEME === THEMES.moon ? [0.6, 0.6, 0.6] : [0.7, 0.55, 0.4], 5); if (e.b.type === 'lava') sparkBurst(e.x, e.y + 0.5, e.z, 16, 1.4, [1, 0.45, 0.1]); break;
      case 'fallWarn': msgOnce('fall', esc(tr('fall_' + e.type) || ''), 2, 9); break;
      case 'surf': if (e.car.player && tr(e.k)) msgOnce('s' + e.k, esc(tr(e.k)), 1.4, 5, whoOf(e.car)); break;
      case 'land': if (e.car.player) { addShake(e.car, e.v / 10); AU.hit(e.v * 1.5, false); dustBurst(e.car.x, e.car.y, e.car.z, 6, THEME === THEMES.moon ? [0.6, 0.6, 0.6] : [0.5, 0.45, 0.4]); } break;
      case 'taunt': { const ti = targetOf(e.car), H = hum[ti] || P; if (e.car.rival && Math.abs(e.car.total - H.total) < 70) showMsg(`<b>${esc(e.car.name)}</b>${esc(pick(STR[LANG].taunt[e.k]))}`, 2.6, DUO.on ? ti : 0); break; }
      case 'truckWarn': showMsg(esc(tr('truck')), 3); AU.beep(520, 0.15); break;
      case 'nitro': if (e.car.player || near(e.car.x, e.car.z)) AU.whoosh(); break;
      case 'overtake': { const H = e.car || P; H.nitro = Math.min(1, H.nitro + 0.1); break; }
      case 'megaHit': AU.boom(1); addShake(P, 1); sparkBurst(P.x, P.y + 1, P.z, 24, 1.6); showMsg(e.hp > 0 ? `<b>GLITCH OIL</b>${esc(tr('megaHit'))} ${e.hp}` : esc(tr('megaDown')), 2.2); break;
      case 'megaSide': msgOnce('mside', esc(tr('megaSide')), 1.6, 4); break;
      case 'megaTurbo': msgOnce('mturbo', esc(tr('megaTurbo')), 2, 6); break;
      case 'megaDown': AU.boom(1.2); showMsg(`<b>GLITCH OIL</b>${esc(tr('megaDown'))}`, 3.5); break;
      case 'chaseWon': startTransform(); break;
    }
  }
  W.ev.length = 0;
}

// ---------- HUD ----------
const hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function hset(H, k, v) { if (H.cache[k] !== v) { H.cache[k] = v; H[k].textContent = v; } }
const lumi = hex => { const n = parseInt(String(hex).slice(1), 16) || 0; return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) / 255; };
function updHUD(dt) {
  const P = W.player;
  W.humans.forEach((Hm, i) => {
    const H = HUDS[i]; if (!H || (i > 0 && !DUO.on)) return;
    if (W.mode === 'race') { hset(H, 'hp', String(Hm.rank)); hset(H, 'hpn', '/' + W.cars.length); hset(H, 'lap', `${clamp(Hm.lap, 1, W.laps)}/${W.laps}`); hset(H, 'best', Hm.bestLap ? fmt(Hm.bestLap) : '-'); }
    else { hset(H, 'hp', '★'); hset(H, 'hpn', ''); hset(H, 'lap', '-'); hset(H, 'best', '-'); }
    hset(H, 'time', fmt(W.phase === 'countdown' ? 0 : (Hm.finished ? Hm.finishTime : W.time)));
    hset(H, 'spd', String(Math.round(Math.abs(Hm.vf) * 3.6)));
    const bars = H.nit.children; for (let k = 0; k < 3; k++) { const f = clamp((Hm.nitro - k * 0.3334) / 0.3334, 0, 1); bars[k].firstChild.style.width = (f * 100).toFixed(0) + '%'; }
    H.nit.classList.toggle('on', Hm.nitroT > 0);
    if (DUO.on && H.tag) { hset(H, 'tag', `${tr('pl')} ${i + 1}`); H.tag.style.background = Hm.color; H.tag.style.color = lumi(Hm.color) > 0.55 ? '#111' : '#fff'; }
    if (Hm.stuckT > 2 && !Hm.finished && H.msgT <= 0) showMsg(esc(tr(DUO.on ? 'stuck2' : 'stuck')), 2, DUO.on ? i : 0);
  });
  if (W.mega) {
    const m = W.mega, hp = $('megaHp'); if (hp.children.length !== m.hpMax) hp.innerHTML = '<i></i>'.repeat(m.hpMax);
    [...hp.children].forEach((x, k) => x.classList.toggle('off', k >= m.hp));
    setText('megaD', `${tr('dist')} ${Math.max(0, Math.round(RL.sGap(W.track, m.s, P.s) + RL.BOX_MEGA.rear - 2.2))} m`);
  }
  if (W.phase === 'countdown') {
    const n = W.count >= 2.6 ? 3 : W.count >= 1.6 ? 2 : W.count >= 0.6 ? 1 : 0;
    if (n !== lastLights) { lastLights = n; if (n) AU.beep(440, 0.25); [...$('lights').children].forEach((l, k) => l.classList.toggle('on', k < n)); startLights.forEach((l, k) => l.material.color.set(k < n ? 0xff2020 : 0x2a2a2a)); }
  } else if (W.phase === 'race' && lastLights !== 9) { lastLights = 9; startLights.forEach(l => l.material.color.set(0x20e050)); }
  minimap();
}
function tickMsg(dt) { for (const H of HUDS) if (H.msgT > 0) { H.msgT -= dt; if (H.msgT <= 0) H.msg.style.opacity = 0; } }

// ---------- camera ----------
function followShadow(x, z) { if (!QS.sh) return; const fx = Math.round(x), fz = Math.round(z), y = terrainH(fx, fz); sun.target.position.set(fx, y, fz); sun.position.set(fx + sunDir.x * 300, y + Math.max(0.25, sunDir.y) * 300, fz + sunDir.z * 300); }
function orbitCam(dt, at, r, h) {
  orbitA += dt * 0.12;
  camera.position.set(at.x + Math.sin(orbitA) * r, at.y + h + 1.4 + Math.sin(orbitA * 0.7) * 0.4, at.z + Math.cos(orbitA) * r);
  camera.lookAt(at.x, at.y + 0.75, at.z);
  camera.fov += (55 - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
  followShadow(at.x, at.z);
}
function updRaceCam(cam, S, P, dt, follow) {
  const fw = P.vf < -2 ? P.h + Math.PI : P.h;
  S.h += RL.wrapA(fw - S.h) * Math.min(1, dt * (S.mode === 2 ? 14 : 5.5));
  const sh = Math.sin(S.h), ch = Math.cos(S.h);
  if (S.mode === 2) { cam.position.set(P.x + Math.sin(P.h) * 0.4, P.y + 1.22, P.z + Math.cos(P.h) * 0.4); cam.lookAt(P.x + Math.sin(P.h) * 20, P.y + 0.9 + RL.slopeAt(W.track, P.s) * 20, P.z + Math.cos(P.h) * 20); S.pos.copy(cam.position); }
  else {
    const dist = S.mode === 1 ? 10 : 6.6, hgt = S.mode === 1 ? 3.6 : 2.3;
    tmpV.set(P.x - sh * dist, P.y + hgt, P.z - ch * dist);
    const gy = terrainH(tmpV.x, tmpV.z) + 1; if (tmpV.y < gy) tmpV.y = gy;
    S.pos.lerp(tmpV, 1 - Math.exp(-dt * 10));
    S.look.lerp(tmpV.set(P.x + sh * 3.5, P.y + 1.0, P.z + ch * 3.5), 1 - Math.exp(-dt * 14));
    cam.position.copy(S.pos); cam.lookAt(S.look);
  }
  const fov = 58 + Math.min(12, Math.abs(P.vf) * 0.16) + (P.nitroT > 0 ? 6 : 0);
  if (S.shake > 0) { cam.position.x += (Math.random() - 0.5) * S.shake * 0.35; cam.position.y += (Math.random() - 0.5) * S.shake * 0.25; S.shake = Math.max(0, S.shake - dt * 2.5); }
  if (!P.onRoad && P.speed > 5 && !P.air) cam.position.y += (Math.random() - 0.5) * 0.05;
  cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix();
  if (follow) followShadow(P.x, P.z);
}
function updCamera(dt) {
  const P = W.player;
  if (['menu', 'career', 'ending', 'boot', 'loading', 'duo'].includes(state)) { orbitCam(dt, tmpV.set(P.x, P.y, P.z), 8.2, 0.6); return; }
  if (DUO.on) W.humans.forEach((H, i) => updRaceCam(CAMS[i], ST[i], H, dt, false));
  else updRaceCam(camera, ST[0], P, dt, true);
}
const camDist2 = p => DUO.on ? Math.min(CAMS[0].position.distanceToSquared(p), CAMS[1].position.distanceToSquared(p)) : camera.position.distanceToSquared(p);
function setPScale(hpx, cam) { const sc = hpx / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2)); smoke.mat.uniforms.scale.value = sparks.mat.uniforms.scale.value = plume.mat.uniforms.scale.value = sc; }
function renderViews() {
  const w = innerWidth, h = innerHeight, pr = renderer.getPixelRatio();
  if (!(DUO.on && W && W.humans.length > 1 && (state === 'race' || state === 'results'))) {
    renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
    if (Math.abs(camera.aspect - w / h) > 1e-4) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    setPScale(h * pr, camera); fillWeather(camera); renderer.render(scene, camera); return;
  }
  const rects = DUO.split === 'v' ? [[0, 0, w / 2, h], [w / 2, 0, w / 2, h]] : [[0, h / 2, w, h / 2], [0, 0, w, h / 2]];
  renderer.setScissorTest(true);
  W.humans.forEach((H, i) => {
    const [x, y, vw, vh] = rects[i], cam = CAMS[i];
    renderer.setViewport(x, y, vw, vh); renderer.setScissor(x, y, vw, vh);
    cam.aspect = vw / vh; cam.updateProjectionMatrix();
    followShadow(H.x, H.z); setPScale(vh * pr, cam); fillWeather(cam);
    renderer.render(scene, cam);
  });
  renderer.setScissorTest(false);
}

// ---------- loop ----------
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  readPads(); updTilt();
  if (state === 'garage') { renderGarageScene(dt); return; }
  if (!W) return;
  renderer.toneMappingExposure = THEME.exp * EXPO;
  let simDt = 0;
  if ((state === 'race' || state === 'results' || state === 'ending') && !paused) {
    acc += dt;
    while (acc >= STEP) { applyInput(STEP); W.step(STEP); acc -= STEP; simDt += STEP; }
    handleEvents();
    if (DUO.on && state === 'race' && DUO.firstFin != null && resultsT < 0 && W.time - DUO.firstFin > 40) resultsT = 0.1;
    if (resultsT > 0) { resultsT -= dt; if (resultsT <= 0 && state === 'race') { if (CUR.kind === 'moon') showEnding(); else if (CUR.kind === 'circuit') showResults(); else if (CUR.kind === 'duo') showDuoResults(); } }
    const sv = DUO.split === 'v';
    AU.engine(W.player, state === 'race', W.phase, { rain: THEME.weather === 'rain', pan: DUO.on && sv ? -0.6 : 0, vol: DUO.on ? 0.75 : 1 });
    AU.engine(W.humans[1] || W.player, state === 'race' && DUO.on, W.phase, { pan: sv ? 0.6 : 0, vol: 0.75 }, 1);
  } else if ((state === 'transform' || state === 'flight' || state === 'rocket') && !paused) {
    acc += dt; while (acc >= STEP) { W.step(STEP); acc -= STEP; simDt += STEP; } W.ev.length = 0;
    updFlight(dt);
  }
  syncVisuals(simDt);
  const pd = paused ? 0 : dt;
  updParticles(smoke, pd); updParticles(sparks, pd); updParticles(plume, pd); updWeather(pd); animWorld(pd); tickMsg(dt);
  if (!['transform', 'flight', 'rocket'].includes(state)) updCamera(pd);
  if (state === 'race') updHUD(dt);
  renderViews();
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// ---------- wiring ----------
$('bPlay').addEventListener('click', () => { AU.init(); toCareer(); });
$('bDuo').addEventListener('click', () => { AU.init(); toDuo(); });
$('duo').addEventListener('click', duoClick);
$('bDuoGo').addEventListener('click', startDuo);
$('bDuoBack').addEventListener('click', toMenu);
addEventListener('gamepadconnected', () => { if (state === 'duo') { if (!DUO.touched) DUO.ctl = defaultCtl(); renderDuo(); } });
$('bRace').addEventListener('click', raceSelected);
$('bGarage').addEventListener('click', toGarage);
$('bBack').addEventListener('click', toMenu);
$('bGBack').addEventListener('click', () => { G.cam.clearViewOffset(); toCareer(); });
$('bResume').addEventListener('click', () => setPause(false));
$('bRestart').addEventListener('click', () => { paused = false; restartCurrent(); });
$('bQuit').addEventListener('click', () => (CUR.kind === 'duo' ? toDuo() : toCareer()));
$('bNext').addEventListener('click', () => (CUR.kind === 'duo' ? toDuo() : toCareer()));
$('bAgain').addEventListener('click', restartCurrent);
$('bEndMenu').addEventListener('click', toCareer);
$('bEndRetry').addEventListener('click', startMoon);
$('bReset').addEventListener('click', () => { $('rsConfirm').hidden = false; $('bReset').hidden = true; });
$('bResetN').addEventListener('click', () => { $('rsConfirm').hidden = true; $('bReset').hidden = false; });
$('bResetY').addEventListener('click', () => { const d = SAVE.diff; SAVE = CAREER.newSave(); SAVE.diff = d; saveGame(); SEL = 0; $('rsConfirm').hidden = true; $('bReset').hidden = false; renderCareer(); });
document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { if (b.dataset.q === Q) return; LS.set('q', b.dataset.q); location.reload(); }));
document.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => { LANG = b.dataset.l; LS.set('lang', LANG); applyLang(); }));
document.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { STEER = b.dataset.st; LS.set('steer', STEER); if (STEER === 'tilt' && !TILT.on) enableTilt(); applyLang(); }));
document.querySelectorAll('[data-ts]').forEach(b => b.addEventListener('click', () => { TILT_S = Number(b.dataset.ts); LS.set('tiltS', TILT_S); applyLang(); }));
document.querySelectorAll('[data-ag]').forEach(b => b.addEventListener('click', () => { AUTOGAS = b.dataset.ag === '1'; LS.set('autoGas', AUTOGAS); applyLang(); }));
document.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => { EXPO = Number(b.dataset.e); LS.set('exp', EXPO); applyLang(); }));
document.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { SAVE.diff = b.dataset.d; saveGame(); applyLang(); }));
window.CIA = {
  skipped, TILT, tiltSteer, tiltActive, get W() { return W; }, get state() { return state; }, get SAVE() { return SAVE; }, auto(b) { W.autopilot = !!b; }, cam(m) { ST[0].mode = m; }, startDuo, toDuo, DUO, ST,
  startCircuit, startChase, startMoon, toCareer, toGarage, showResults, showEnding, startTransform, startFlight, startRocket, FL, renderer, scene, camera
};

// ---------- boot ----------
applyLang();
await loadRace(CAREER.raceOpts(0, SAVE), 'day', 'park', '');
state = 'menu';
requestAnimationFrame(t => { last = t; frame(t); });
window.__ciaReady = true;
$('load').hidden = true;
showScreen('menu');
