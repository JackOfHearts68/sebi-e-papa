// ===== CAREER DATA =====
const CAREER = (() => {
  const OPPN = [['Kira', '#1b55c9', '#f4f4f4'], ['Dario', '#ecece8', '#c8121d'], ['Max', '#ee7f12', '#141414'], ['Luna', '#6b2fb8', '#ffd21f'], ['Tom', '#1f8a4c', '#f4f4f4'], ['Nadia', '#e04a8a', '#ffffff'], ['Ivo', '#7a7d84', '#ff6a00'], ['Zoe', '#13a5b8', '#101010'], ['Bruno', '#8a4b1f', '#f2d16b']];
  const C = [
    { id: 'park', track: 'park', env: 'day', laps: 3, rival: { name: 'Il Muro', color: '#141518', stripe: '#ffd21f', tricks: ['block', 'brake'] }, hz: { truck: true }, name: { it: 'Autodromo del parco', en: 'Park speedway' } },
    { id: 'canyon', track: 'canyon', env: 'canyon', laps: 3, rival: { name: 'Scorpione', color: '#b5651d', stripe: '#1a1a1a', tricks: ['ram', 'block'] }, hz: { truck: true, fall: { type: 'rock', every: 7 } }, name: { it: 'Canyon nel deserto', en: 'Desert canyon' } },
    { id: 'city', track: 'city', env: 'night', laps: 3, rival: { name: 'Neon', color: '#16d6c6', stripe: '#ff2fa8', tricks: ['brake', 'oil'] }, hz: { truck: true, cones: 5 }, name: { it: 'Città di notte', en: 'City at night' } },
    { id: 'forest', track: 'forest', env: 'rain', laps: 3, rival: { name: 'Lupo', color: '#3d4a55', stripe: '#d9dde3', tricks: ['ram', 'block'] }, hz: { truck: true, patches: { type: 'puddle', n: 9, len: [10, 22], w: [4, 9] }, wet: 0.86 }, name: { it: 'Foresta sotto la pioggia', en: 'Rainy forest' } },
    { id: 'coast', track: 'coast', env: 'sunset', laps: 3, rival: { name: 'Squalo', color: '#2f6fa8', stripe: '#ffffff', tricks: ['oil', 'nitro', 'block'] }, hz: { truck: true, patches: { type: 'sand', n: 7, len: [12, 26], w: [4, 8] } }, name: { it: 'Costa al tramonto', en: 'Sunset coast' } },
    { id: 'snow', track: 'snow', env: 'snow', laps: 3, rival: { name: 'Valanga', color: '#f4f6fa', stripe: '#2a7de1', tricks: ['block', 'ram', 'brake'] }, hz: { truck: true, patches: { type: 'ice', n: 8, len: [12, 30], w: [5, 11] }, wet: 0.93 }, name: { it: 'Passo innevato', en: 'Snowy pass' } },
    { id: 'volcano', track: 'volcano', env: 'volcano', laps: 3, rival: { name: 'Magma', color: '#1a0f0c', stripe: '#ff5a1a', tricks: ['block', 'ram', 'brake', 'oil', 'nitro', 'smoke'] }, hz: { truck: true, fall: { type: 'lava', every: 5 } }, name: { it: 'Vulcano', en: 'Volcano' } }
  ];
  const UPG = [
    { k: 'engine', costs: [500, 1100, 2000] }, { k: 'tires', costs: [400, 900, 1700] },
    { k: 'nitro', costs: [350, 800, 1500] }, { k: 'armor', costs: [300, 700, 1300] }
  ];
  const PAINT = [['#c8121d', '#f4f4f4'], ['#1b55c9', '#f4f4f4'], ['#f2c40f', '#141414'], ['#1f8a4c', '#f4f4f4'], ['#f2f2ee', '#c8121d'], ['#141518', '#e3262f'], ['#ee7f12', '#141414'], ['#6b2fb8', '#ffd21f']];
  const newSave = () => ({ v: 1, credits: 0, unlocked: 1, best: {}, up: { engine: 0, tires: 0, nitro: 0, armor: 0 }, paint: 0, finale: false, done: false, diff: 'normal' });
  function base(save) { const p = PAINT[save.paint] || PAINT[0]; return { up: RL.upgradeStats(save.up), color: p[0], stripe: p[1], seed: Math.floor(Math.random() * 1e6) }; }
  function raceOpts(i, save) {
    const c = C[i], ez = save.diff === 'easy' ? 0.95 : 1, opp = [];
    for (let k = 0; k < 3; k++) { const [n, col, st] = OPPN[(i * 3 + k) % OPPN.length]; opp.push({ name: n, color: col, stripe: st, skill: (0.86 + 0.017 * i + k * 0.012) * ez, top: (0.92 + 0.012 * i + k * 0.008) * ez, tricks: [] }); }
    opp.push({ ...c.rival, rival: true, skill: (0.9 + 0.017 * i) * ez, top: (0.95 + 0.012 * i) * ez });
    return { ...base(save), track: c.track, laps: c.laps, opp, truck: c.hz.truck, fall: c.hz.fall, cones: c.hz.cones, patches: c.hz.patches, wetGrip: c.hz.wet, mult: 1 + 0.25 * i, rubber: save.diff === 'easy' ? 0.07 : 0.05 };
  }
  function moonOpts(save) {
    const ez = save.diff === 'easy' ? 0.95 : 1;
    const opp = C.map((c, i) => ({ ...c.rival, rival: i === 6, skill: (0.9 + 0.012 * i) * ez, top: (0.93 + 0.01 * i) * ez }));
    return { ...base(save), track: 'moon', laps: 2, opp, g: 4.5, fall: { type: 'rock', every: 6 }, mult: 3, rubber: 0.06 };
  }
  function chaseOpts(save) { return { ...base(save), track: 'highway', mode: 'chase', laps: 99, megaHp: 6 }; }
  return { C, UPG, PAINT, newSave, raceOpts, moonOpts, chaseOpts };
})();
if (typeof module !== 'undefined') module.exports = CAREER;
