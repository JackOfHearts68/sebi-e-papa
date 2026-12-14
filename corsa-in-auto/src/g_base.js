// ===== BASE: settings, text, renderer, textures =====
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, clamp = RL.clamp;
const LS = {
  get(k, d) { try { const v = localStorage.getItem('cia_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cia_' + k, JSON.stringify(v)); } catch (e) { } }
};
const isTouch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
if (isTouch) document.body.classList.add('touch');
let Q = LS.get('q', isTouch ? 'med' : 'high'); if (!['high', 'med', 'low'].includes(Q)) Q = 'high';
let LANG = LS.get('lang', 'en'); if (!['it', 'en'].includes(LANG)) LANG = 'it';
let MUTED = !!LS.get('mute', false);
let EXPO = Number(LS.get('exp', 1)); if (![0.75, 1, 1.3].includes(EXPO)) EXPO = 1;
let STEER = LS.get('steer', 'btn') === 'tilt' ? 'tilt' : 'btn';
let TILT_S = Number(LS.get('tiltS', 1)); if (![0, 1, 2].includes(TILT_S)) TILT_S = 1;
let AUTOGAS = !!LS.get('autoGas', false);
const QS = { high: { pr: 2, sh: 2048, aa: true, dens: 1, treeSh: true, det: 2, cell: 8 }, med: { pr: 1.5, sh: 1024, aa: true, dens: 0.7, treeSh: false, det: 1, cell: 10 }, low: { pr: 1, sh: 0, aa: false, dens: 0.42, treeSh: false, det: 0, cell: 14 } }[Q];
let SAVE = Object.assign(CAREER.newSave(), LS.get('save', {}) || {});
SAVE.up = Object.assign({ engine: 0, tires: 0, nitro: 0, armor: 0 }, SAVE.up || {});
const saveGame = () => LS.set('save', SAVE);

const STR = {
  it: {
    sub: 'Un gioco di corse di Sebi & Papà', play: 'Gioca', q: 'Grafica', high: 'Alta', med: 'Media', low: 'Bassa', lang: 'Lingua', ctl: 'Comandi',
    bright: 'Luminosità', eDark: 'Scura', eNorm: 'Normale', eBright: 'Chiara',
    keys: 'Tastiera: frecce o WASD per guidare, Spazio freno a mano, Shift o N nitro, C telecamera, R rimettiti in pista, P pausa, M audio.',
    pad: 'Joypad: levetta sinistra sterza, RT gas, LT freno, A nitro, X freno a mano, Y telecamera, View rimettiti in pista, Start pausa.',
    touch: 'Touch: frecce a sinistra, GAS e FRENO a destra, N per il nitro. Con Sterzo: Inclinazione giri il telefono come un volante e FRENO passa a sinistra.', credit: 'Un gioco di Sebi & Papà',
    career: 'Carriera', credits: 'Crediti', garage: 'Garage', race: 'Gareggia', back: 'Indietro', rival: 'Rivale', locked: 'Bloccato',
    lockHint: 'Arriva sul podio nel circuito prima per sbloccarlo.', best: 'Migliore', finale: 'Finale a sorpresa', finaleSub: 'Non è una gara come le altre... Sei pronto?', finaleDone: 'Inseguimento, volo e Gran Premio della Luna',
    diff: 'Difficoltà', easy: 'Facile', normal: 'Normale', reset: 'Nuova carriera', resetQ: 'Sicuro? Perderai crediti, circuiti e potenziamenti.', resetYes: 'Sì, ricomincia', cancel: 'Annulla',
    engine: 'Motore', engineD: 'Più velocità e accelerazione', tires: 'Gomme', tiresD: 'Più aderenza in curva', nitro: 'Nitro', nitroD: 'Si ricarica prima e spinge di più', armor: 'Carrozzeria', armorD: 'Perdi meno velocità negli urti',
    buy: 'Compra', max: 'Al massimo', paint: 'Colore', poor: 'Servono altri crediti',
    lap: 'Giro', time: 'Tempo', bestLap: 'Migliore', pause: 'Pausa', resume: 'Riprendi', restart: 'Ricomincia', quit: 'Esci',
    res: 'Risultati', you: 'Tu', again: 'Rigioca', next: 'Continua', cBase: 'Piazzamento', cClimb: 'Rimonta', cClean: 'Gara pulita', total: 'Crediti',
    unlocked: 'Nuovo circuito sbloccato!', finaleUnlocked: 'Hai sbloccato il finale!', podiumNeed: 'Arriva tra i primi 3 per sbloccare il prossimo circuito.', est: 'stimato',
    goMsg: 'VIA!', fin: 'Traguardo!', lastLap: 'Ultimo giro!', truck: 'Attento: il camion perde barili!', oil: 'Olio in pista!', ice: 'Ghiaccio!', puddle: 'Pozzanghera!', sand: 'Sabbia!', fire: 'Lava!',
    fall_rock: 'Sassi in caduta!', fall_lava: 'Bombe di lava!', stuck: 'Premi R per rimetterti in pista', hint: 'Frecce: guida · Spazio: freno a mano · Shift: nitro · C: telecamera',
    intro: { 'Il Muro': 'Non ti lascerà passare facilmente.', Scorpione: 'Punge di lato: attento alle speronate.', Neon: 'Frena all\'improvviso e sparge olio.', Lupo: 'Sotto la pioggia attacca in branco.', Squalo: 'Olio in pista e nitro quando lo superi.', Valanga: 'Sul ghiaccio ti blocca e ti spinge.', Magma: 'Conosce tutti i trucchi sporchi.' },
    taunt: { block: ['Di qui non passi!', 'Strada chiusa, pivello!', 'Prova a superarmi, se ci riesci.'], ram: ['Fatti da parte!', 'Ops, mi è scivolato il volante...'], brake: ['Freno a sorpresa!', 'Hai visto le mie luci dei freni?'], oil: ['Un regalino per te!', 'Attento, scivola!'], nitro: ['Credevi di avermi superato?', 'Nitro!'], smoke: ['Non vedi niente, eh?', 'Nuvola di fumo!'] },
    chase: 'Ferma il mega-camion GLITCH OIL!', chaseHint: 'Tamponalo da dietro 6 volte', megaHit: 'Colpito! Ne mancano', megaSide: 'Da dietro, non di lato!', megaTurbo: 'Il mega-camion accelera!', megaDown: 'Il mega-camion è fermo!',
    wings: 'Le ali!', flyHint: 'Su e giù per salire e scendere, sinistra e destra per virare. Passa negli anelli!', rings: 'Anelli', rocket: 'Razzi accesi!', toMoon: 'Destinazione: Luna',
    moonGP: 'Gran Premio della Luna', moonSub: 'Gravità bassa: salti enormi!', megaBar: 'Mega-camion', dist: 'Distanza',
    winT: 'CAMPIONI DELL\'UNIVERSO!', winD: 'Avete battuto tutti i rivali, fermato il mega-camion della GLITCH OIL e vinto sulla Luna.', loseT: 'Quasi!', loseD: 'Arriva primo sulla Luna per diventare campione dell\'universo.', retryMoon: 'Riprova la Luna', thanks: 'Grazie per aver giocato!',
    errT: 'Qualcosa non ha funzionato. Fai una foto a questo messaggio e mandala a Claude.', noGL: 'Questo browser non riesce a mostrare la grafica 3D (WebGL). Prova con Chrome, Edge o Safari aggiornati.', building: 'Costruzione del circuito…',
    p1: '1 giocatore', p2: '2 giocatori', split: 'Schermo diviso', splitH: 'Sopra e sotto', splitV: 'Affiancati', pl: 'Giocatore',
    dev: { pad0: 'Controller 1', pad1: 'Controller 2', kbA: 'Tastiera WASD', kbB: 'Tastiera frecce' },
    padsN: 'Controller collegati:', padsHint: 'Premi A su un controller per vedere se è il numero 1 o il 2. Se non compare, premi un suo tasto.',
    sameCtl: 'I due giocatori devono usare comandi diversi.', padMissing: 'Uno dei controller scelti non è collegato: accendilo e premi un tasto.',
    mode: 'Gara', duel: 'Sfida a due', withAI: 'Con avversari e rivale', haz: 'Camion e pericoli', on: 'Sì', offL: 'No', circ: 'Circuito',
    steer: 'Sterzo', stBtn: 'Frecce', stTilt: 'Inclinazione', sens: 'Sensibilità', autoGas: 'Gas automatico',
    tiltOk: 'Inclinazione attiva: tieni il telefono come un volante. Il centro si regola da solo al semaforo di partenza.',
    tiltTap: 'Tocca lo schermo per attivare l\'inclinazione.', tiltNo: 'Questo dispositivo non manda i dati di inclinazione: si usano le frecce.',
    tiltHttps: 'L\'inclinazione funziona solo aprendo il gioco dal sito (indirizzo https), non dal file scaricato.',
    tiltDenied: 'Permesso negato: si usano le frecce. Per riprovare chiudi Safari del tutto, riapri il gioco e scegli di nuovo Inclinazione.',
    wins: 'vince!', rematch: 'Rivincita', menuDuo: 'Impostazioni', keysT: 'Tasti per due giocatori',
    keys2: 'Tastiera WASD: W gas, S freno, A e D sterzo, Shift sinistro nitro, Spazio freno a mano, C telecamera, R rimettiti in pista. Tastiera frecce: frecce per guidare, Invio nitro, Shift destro freno a mano, punto (.) telecamera, Backspace rimettiti in pista. Controller: come in 1 giocatore, tasto View per rimetterti in pista, Start per la pausa.',
    stuck2: 'Bloccato? R, Backspace o View sul controller'
  },
  en: {
    sub: 'A racing game by Sebi & Papa', play: 'Play', q: 'Graphics', high: 'High', med: 'Medium', low: 'Low', lang: 'Language', ctl: 'Controls',
    bright: 'Brightness', eDark: 'Dark', eNorm: 'Normal', eBright: 'Bright',
    keys: 'Keyboard: arrows or WASD to drive, Space handbrake, Shift or N nitro, C camera, R back on track, P pause, M sound.',
    pad: 'Gamepad: left stick steers, RT throttle, LT brake, A nitro, X handbrake, Y camera, View back on track, Start pause.',
    touch: 'Touch: arrows on the left, GAS and BRAKE on the right, N for nitro. With Steering: Tilt you turn the phone like a steering wheel and BRAKE moves to the left.', credit: 'A game by Sebi & Papa',
    career: 'Career', credits: 'Credits', garage: 'Garage', race: 'Race', back: 'Back', rival: 'Rival', locked: 'Locked',
    lockHint: 'Finish on the podium in the previous circuit to unlock it.', best: 'Best', finale: 'Surprise finale', finaleSub: 'Not like the other races... Are you ready?', finaleDone: 'Chase, flight and the Moon Grand Prix',
    diff: 'Difficulty', easy: 'Easy', normal: 'Normal', reset: 'New career', resetQ: 'Sure? You will lose credits, circuits and upgrades.', resetYes: 'Yes, start over', cancel: 'Cancel',
    engine: 'Engine', engineD: 'More speed and acceleration', tires: 'Tyres', tiresD: 'More grip in corners', nitro: 'Nitro', nitroD: 'Recharges faster and pushes harder', armor: 'Bodywork', armorD: 'Lose less speed in crashes',
    buy: 'Buy', max: 'Maxed out', paint: 'Paint', poor: 'You need more credits',
    lap: 'Lap', time: 'Time', bestLap: 'Best', pause: 'Paused', resume: 'Resume', restart: 'Restart', quit: 'Quit',
    res: 'Results', you: 'You', again: 'Race again', next: 'Continue', cBase: 'Finish position', cClimb: 'Comeback', cClean: 'Clean race', total: 'Credits',
    unlocked: 'New circuit unlocked!', finaleUnlocked: 'You unlocked the finale!', podiumNeed: 'Finish in the top 3 to unlock the next circuit.', est: 'estimated',
    goMsg: 'GO!', fin: 'Finish!', lastLap: 'Final lap!', truck: 'Watch out: the truck is dropping barrels!', oil: 'Oil on the track!', ice: 'Ice!', puddle: 'Puddle!', sand: 'Sand!', fire: 'Lava!',
    fall_rock: 'Falling rocks!', fall_lava: 'Lava bombs!', stuck: 'Press R to get back on track', hint: 'Arrows: drive · Space: handbrake · Shift: nitro · C: camera',
    intro: { 'Il Muro': 'He will not let you pass easily.', Scorpione: 'Stings from the side: watch out for rams.', Neon: 'Brakes out of nowhere and spills oil.', Lupo: 'Hunts you down in the rain.', Squalo: 'Oil on the track, nitro when you pass him.', Valanga: 'Blocks and shoves you on the ice.', Magma: 'Knows every dirty trick.' },
    taunt: { block: ['You shall not pass!', 'Road closed, rookie!', 'Overtake me, if you can.'], ram: ['Out of my way!', 'Oops, my hand slipped...'], brake: ['Surprise brake!', 'Did you see my brake lights?'], oil: ['A little gift for you!', 'Careful, it is slippery!'], nitro: ['Thought you had passed me?', 'Nitro!'], smoke: ['Can you see anything?', 'Smoke screen!'] },
    chase: 'Stop the GLITCH OIL mega-truck!', chaseHint: 'Ram it from behind 6 times', megaHit: 'Hit! Still', megaSide: 'From behind, not the side!', megaTurbo: 'The mega-truck speeds up!', megaDown: 'The mega-truck has stopped!',
    wings: 'Wings!', flyHint: 'Up and down to climb and dive, left and right to turn. Fly through the rings!', rings: 'Rings', rocket: 'Rockets on!', toMoon: 'Destination: the Moon',
    moonGP: 'Moon Grand Prix', moonSub: 'Low gravity: huge jumps!', megaBar: 'Mega-truck', dist: 'Distance',
    winT: 'CHAMPIONS OF THE UNIVERSE!', winD: 'You beat every rival, stopped the GLITCH OIL mega-truck and won on the Moon.', loseT: 'So close!', loseD: 'Win on the Moon to become champion of the universe.', retryMoon: 'Retry the Moon', thanks: 'Thanks for playing!',
    errT: 'Something went wrong. Take a photo of this message and send it to Claude.', noGL: 'This browser cannot show 3D graphics (WebGL). Try an up-to-date Chrome, Edge or Safari.', building: 'Building the circuit…',
    p1: '1 player', p2: '2 players', split: 'Split screen', splitH: 'Top and bottom', splitV: 'Side by side', pl: 'Player',
    dev: { pad0: 'Controller 1', pad1: 'Controller 2', kbA: 'Keyboard WASD', kbB: 'Keyboard arrows' },
    padsN: 'Controllers connected:', padsHint: 'Press A on a controller to see whether it is number 1 or 2. If it does not show up, press any of its buttons.',
    sameCtl: 'The two players need different controls.', padMissing: 'One of the chosen controllers is not connected: switch it on and press a button.',
    mode: 'Race', duel: 'Duel', withAI: 'With opponents and rival', haz: 'Truck and hazards', on: 'On', offL: 'Off', circ: 'Circuit',
    steer: 'Steering', stBtn: 'Arrows', stTilt: 'Tilt', sens: 'Sensitivity', autoGas: 'Auto throttle',
    tiltOk: 'Tilt is on: hold the phone like a steering wheel. The centre sets itself at the start lights.',
    tiltTap: 'Tap the screen to turn on tilt.', tiltNo: 'This device does not send tilt data: the arrows are used instead.',
    tiltHttps: 'Tilt only works when the game is opened from the website (https address), not from the downloaded file.',
    tiltDenied: 'Permission denied: the arrows are used instead. To try again, fully close Safari, reopen the game and pick Tilt again.',
    wins: 'wins!', rematch: 'Rematch', menuDuo: 'Settings', keysT: 'Keys for two players',
    keys2: 'Keyboard WASD: W throttle, S brake, A and D steer, left Shift nitro, Space handbrake, C camera, R back on track. Keyboard arrows: arrows to drive, Enter nitro, right Shift handbrake, full stop (.) camera, Backspace back on track. Controller: same as 1 player, View button back on track, Start to pause.',
    stuck2: 'Stuck? R, Backspace or View on the controller'
  }
};
const tr = k => STR[LANG][k];
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = t => { if (t == null || !isFinite(t)) return '-'; const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
$('loadTxt').textContent = tr('building');

// ---------- renderer ----------
const app = $('app');
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: QS.aa, powerPreference: 'high-performance' }); }
catch (e) { $('loadTxt').textContent = tr('noGL'); window.__ciaReady = true; throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QS.pr));
renderer.setSize(innerWidth, innerHeight);
renderer.domElement.className = 'gl';
app.prepend(renderer.domElement);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
if (QS.sh) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
const MAXA = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.3, 16000);
const pmrem = new THREE.PMREMGenerator(renderer);
const skipped = [];
function safe(name, fn) { try { return fn(); } catch (e) { skipped.push(name); console.error('[corsa] ' + name + ' skipped:', e); } }

// ---------- texture helpers ----------
const R0 = RL.rng(1234), rnd = (a = 0, b = 1) => a + (b - a) * R0();
function ctex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXA; return t;
}
function speckle(g, w, h, n, lo, hi, a0, a1, s0 = 1, s1 = 2, tint) {
  for (let i = 0; i < n; i++) { const v = Math.floor(rnd(lo, hi)); g.fillStyle = tint ? tint(v, rnd(a0, a1)) : `rgba(${v},${v},${v},${rnd(a0, a1).toFixed(2)})`; const s = rnd(s0, s1); g.fillRect(rnd(0, w), rnd(0, h), s, s); }
}
function fitText(g, txt, maxW, size, style) { let s = size; do { g.font = `${style} ${s}px Impact, 'Arial Black', sans-serif`; s -= 2; } while (g.measureText(txt).width > maxW && s > 10); }
const TEXC = {};
const TX = (name, make) => TEXC[name] || (TEXC[name] = make());
function asphaltTex(base = '#4a4c50', lines = '#eeeee8') {
  return ctex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 30000, 20, 140, 0.15, 0.5); speckle(g, w, h, 2500, 150, 210, 0.2, 0.5, 1, 2.5);
    for (let i = 0; i < 260; i++) { const x = w * (0.33 + 0.34 * rnd()); g.fillStyle = `rgba(15,15,18,${rnd(0.04, 0.12).toFixed(2)})`; g.fillRect(x, 0, rnd(2, 10), h); }
    const line = x0 => { for (let y = 0; y < h; y += 2) { g.globalAlpha = rnd(0.78, 0.95); g.fillStyle = lines; g.fillRect(x0, y, 9, 2); } g.globalAlpha = 1; };
    line(8); line(w - 17);
  });
}
function groundTex(kind) {
  return TX('g_' + kind, () => ctex(512, 512, (g, w, h) => {
    const K = {
      grass: ['#4a7a2a', [78, 108], [38, 62], [18, 42]], drygrass: ['#7a7a3a', [45, 70], [30, 55], [25, 45]], darkgrass: ['#2f5a26', [85, 120], [30, 55], [12, 30]],
      sand: ['#c99a62', [24, 36], [40, 60], [45, 68]], snow: ['#eef3f8', [200, 215], [10, 30], [82, 96]], ash: ['#2a2624', [10, 30], [5, 15], [8, 22]],
      moon: ['#8d8c88', [40, 60], [2, 8], [40, 66]], concrete: ['#6e6f72', [210, 230], [3, 8], [30, 52]]
    }[kind];
    g.fillStyle = K[0]; g.fillRect(0, 0, w, h);
    const blades = kind.includes('grass');
    for (let i = 0; i < (blades ? 16000 : 22000); i++) {
      const x = rnd(0, w), y = rnd(0, h);
      const col = `hsla(${rnd(K[1][0], K[1][1]).toFixed(0)},${rnd(K[2][0], K[2][1]).toFixed(0)}%,${rnd(K[3][0], K[3][1]).toFixed(0)}%,0.7)`;
      if (blades) { g.strokeStyle = col; g.lineWidth = rnd(0.8, 1.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-1.5, 1.5), y - rnd(2, 7)); g.stroke(); }
      else { g.fillStyle = col; const s = rnd(1, kind === 'moon' ? 3 : 2.2); g.fillRect(x, y, s, s); }
    }
    if (kind === 'moon') for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(40,40,40,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(3, 14), 0, TAU); g.stroke(); }
    if (kind === 'sand') for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(120,80,40,0.12)'; g.lineWidth = 3; g.beginPath(); const y = rnd(0, h); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + rnd(-20, 20), 2 * w / 3, y + rnd(-20, 20), w, y); g.stroke(); }
  }));
}
const kerbTex = () => TX('kerb', () => ctex(64, 64, (g, w, h) => { g.fillStyle = '#d3242a'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#efefea'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 0, 6, h); g.fillRect(w - 6, 0, 6, h); }));
const checkTex = () => TX('check', () => ctex(256, 32, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#f2f2f2'; g.fillRect(x * 16, y * 16, 16, 16); } }));
const ADS = [['SEBI & PAPÀ RACING', '#c81e28', '#fff'], ['PIX ENERGY', '#16171b', '#ffd21f'], ['GRUMBO GOMME', '#1d4fb2', '#fff'], ['GLITCH OIL', '#2a1446', '#c59bff'], ['DASH MOTORS', '#f1f1ee', '#141414']];
const adTex = () => TX('ads', () => ctex(2048, 128, (g, w, h) => {
  const aw = w / ADS.length;
  ADS.forEach(([t, bg, fg], k) => { g.fillStyle = bg; g.fillRect(k * aw, 0, aw, h); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(k * aw, 0, aw, 10); g.fillStyle = fg; fitText(g, t, aw - 40, 78, 'italic'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, k * aw + aw / 2, h / 2 + 4); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(k * aw, 0, 3, h); });
}));
function bannerTex(text, bg, fg) { return TX('b_' + text + bg, () => ctex(1024, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; fitText(g, text, w - 60, 70, 'italic'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3); })); }
const crowdTex = () => TX('crowd', () => ctex(256, 1024, (g, w, h) => {
  g.fillStyle = '#2f3d5c'; g.fillRect(0, 0, w, h); const rows = 10, bw = w / rows;
  for (let r = 0; r < rows; r++) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(r * bw, 0, 3, h);
    for (let y = 4; y < h; y += rnd(9, 13)) { if (rnd() < 0.12) continue; g.fillStyle = `hsl(${rnd(0, 360).toFixed(0)},${rnd(30, 80).toFixed(0)}%,${rnd(30, 65).toFixed(0)}%)`; g.fillRect(r * bw + 4, y - 4, 11, 8); g.fillStyle = `hsl(${rnd(18, 32).toFixed(0)},${rnd(30, 55).toFixed(0)}%,${rnd(30, 75).toFixed(0)}%)`; g.beginPath(); g.arc(r * bw + 18, y, 3.6, 0, TAU); g.fill(); } }
}));
const leafTex = () => TX('leaf', () => ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#7a9a5a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = rnd(0.55, 1.15); g.fillStyle = `rgba(${Math.floor(90 * v)},${Math.floor(130 * v)},${Math.floor(70 * v)},0.8)`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(2, 5), rnd(1.5, 3), rnd(0, 3), 0, TAU); g.fill(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(20,35,15,0.5)'; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(1.5, 4), 0, TAU); g.fill(); }
}));
const barkTex = () => TX('bark', () => ctex(64, 128, (g, w, h) => { g.fillStyle = '#5b4632'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(30,20,10,${rnd(0.2, 0.5).toFixed(2)})`; g.fillRect(rnd(0, w), 0, rnd(1, 3), h); } }));
const rockTex = () => TX('rock', () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#9a9a96'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, 60, 200, 0.2, 0.6, 1, 4); for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(30,30,30,0.3)'; g.lineWidth = rnd(1, 2.5); g.beginPath(); g.moveTo(rnd(0, w), rnd(0, h)); g.lineTo(rnd(0, w), rnd(0, h)); g.stroke(); } }));
const barrelTex = () => TX('barrel', () => ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#c4431b'; g.fillRect(0, 0, w, h);
  for (const y of [0.18, 0.5, 0.82]) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y * h - 5, w, 10); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(0, y * h - 7, w, 2); }
  g.fillStyle = '#f0e6c8'; g.fillRect(w * 0.3, h * 0.26, w * 0.4, h * 0.18); g.fillStyle = '#1a1a1a'; g.font = 'bold 34px Impact, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OIL', w * 0.5, h * 0.35);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(60,25,10,${rnd(0.05, 0.25).toFixed(2)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(1, 6)); }
}));
const capTex = () => TX('cap', () => ctex(128, 128, (g) => { g.fillStyle = '#a8391a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4; for (const r of [60, 46]) { g.beginPath(); g.arc(64, 64, r, 0, TAU); g.stroke(); } g.fillStyle = '#555'; g.beginPath(); g.arc(88, 64, 8, 0, TAU); g.fill(); }));
function blobAlpha(name, rgb, a0, n = 26) {
  return TX(name, () => { const t = ctex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), r = rnd(0, 70), rr = rnd(30, 62), x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${rgb},${a0})`); gr.addColorStop(0.7, `rgba(${rgb},${a0 * 0.9})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); } }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
}
const softRect = (name, draw) => TX(name, () => { const t = ctex(256, 256, (g, w, h) => { draw(g, w, h); g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.18, 'rgba(0,0,0,1)'); gr.addColorStop(0.82, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const g2 = g.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.15, 'rgba(0,0,0,1)'); g2.addColorStop(0.85, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = g2; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
const radial = (name, stops) => TX(name, () => { const t = ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 63); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
const blobTex = () => radial('blob', [[0, 'rgba(0,0,0,0.75)'], [0.6, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]);
const puffTex = () => radial('puff', [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);
const glowTex = () => radial('glow', [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,255,255,0.6)'], [1, 'rgba(255,255,255,0)']]);
const off = (f, u) => ({ polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: u });
