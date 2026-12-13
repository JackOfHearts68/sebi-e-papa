global.RL = require('../src/logic.js');
const CAREER = require('../src/career.js');
function run(opts, label, maxT = 420) {
  const W = RL.createRace(opts); W.autopilot = true; W.start();
  const dt = 1 / 120; let t = 0, ev = {}, nan = false, air = 0, maxAir = 0, stuck = 0, offT = 0;
  while (t < maxT) {
    W.step(dt); t += dt;
    for (const e of W.ev) ev[e.t] = (ev[e.t] || 0) + 1; W.ev.length = 0;
    for (const c of W.cars) { if (!isFinite(c.x + c.z + c.y + c.h)) nan = true; if (c.stuckT > 2.4) stuck++; }
    const P = W.player; if (P.air) { air += dt; maxAir = Math.max(maxAir, P.y - RL.heightAt(W.track, P.s)); } if (!P.onRoad) offT += dt;
    if (W.mode === 'race' && W.cars.every(c => c.finished)) break;
    if (W.mode === 'chase' && W.phase === 'done') break;
  }
  if (W.mode === 'chase') { console.log(label.padEnd(9), 'chase phase', W.phase, 't', t.toFixed(1), 'hp', W.mega.hp, 'nan', nan, JSON.stringify(ev)); return; }
  const r = W.results();
  console.log(label.padEnd(9), 'L', Math.round(W.track.L), 't', t.toFixed(0), 'pos', r.pos, 'cr', r.credits.total, 'best', W.player.bestLap.toFixed(1), 'nan', nan, 'stuck', stuck, 'air', air.toFixed(1), 'maxAirH', maxAir.toFixed(1), 'off', offT.toFixed(1),
    'ev', JSON.stringify(Object.fromEntries(Object.entries(ev).filter(([k]) => !['lap', 'finish', 'go', 'overtake', 'thud'].includes(k)))));
  console.log('          ', r.rows.map(x => `${x.pos}.${x.player ? 'YOU' : x.name}${x.est ? '~' : ''}${x.time.toFixed(0)}`).join(' '));
}
const save = CAREER.newSave();
const which = process.argv[2] || 'all';
CAREER.C.forEach((c, i) => { if (which === 'all' || which === c.id) run(CAREER.raceOpts(i, save), c.id); });
if (which === 'all' || which === 'moon') run(CAREER.moonOpts(save), 'moon');
if (which === 'all' || which === 'chase') run(CAREER.chaseOpts(save), 'chase', 600);
