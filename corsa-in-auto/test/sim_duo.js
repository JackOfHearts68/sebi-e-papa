global.RL = require('../src/logic.js'); const CAREER = require('../src/career.js');
function run(i, duel, haz, label) {
  const save = CAREER.newSave(); const o = i === 7 ? CAREER.moonOpts(save) : CAREER.raceOpts(i, save);
  Object.assign(o, { players: 2, color2: '#1b55c9', stripe2: '#fff' }); if (duel) o.opp = []; if (!haz) Object.assign(o, { truck: false, fall: null, cones: 0, patches: null });
  const W = RL.createRace(o); W.autopilot = true; W.humans[1].skill = 0.93; W.start();
  const dt = 1 / 120; let t = 0, ev = {}, nan = false, stuck = 0;
  while (t < 400) { W.step(dt); t += dt; for (const e of W.ev) ev[e.t] = (ev[e.t] || 0) + 1; W.ev.length = 0;
    for (const c of W.cars) { if (!isFinite(c.x + c.z + c.y)) nan = true; if (c.stuckT > 2.4) stuck++; }
    if (W.phase === 'done' && W.cars.every(c => c.finished)) break; }
  const r = W.results();
  console.log(label.padEnd(16), 'cars', W.cars.length, 'humans', W.humans.length, 'phase', W.phase, 't', t.toFixed(0), 'P1', r.pos, 'P2', r.pos2, 'nan', nan, 'stuck', stuck, JSON.stringify(ev));
}
run(0, true, true, 'park duel+haz'); run(1, false, true, 'canyon withAI'); run(2, true, false, 'city duel nohaz'); run(6, false, true, 'volcano withAI'); run(7, false, true, 'moon withAI');
