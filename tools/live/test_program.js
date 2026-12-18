// Tests the browser copy of the program (tools/live/farm_program.js, the C++ rules compiled to WebAssembly):
// it must give exactly the same room as the design in every scenario, like the native build does.
// Run: node tools/live/test_program.js [--quick]
'use strict';
const CL = require('../../firmware/sim/closed_loop.js');     // sets up the room model and the scenarios
const P = require('./farm_program.js');
let fails = 0, checks = 0;
const check = (name, cond, info) => { checks++; if (!cond) { fails++; console.log('FAIL', name, info === undefined ? '' : info); } };

(async () => {
  // ---- direct use
  const c = await P.create();
  check('23 alarm names from the C++', c.names.length === 23 && c.names[0] === 'CO2 high', c.names);
  c.settings({ variety: 'oyster', season: 'wet', target: 20, setp: 14 });
  const base = { co2: 850, room: 20, rh: 90, precon: 14, tankOk: true, supplyOk: true, recircOk: true, exhaustOk: true, leakIn: true, hour: 12 };
  let o = c.tick(base, 1);
  check('power-up limit at boot', o.powerUp && o.exhaust === 40, o);
  c.startWarm();
  o = c.tick(base, 1);
  check('CO₂ 850 ppm -> exhaust 56 %', Math.abs(o.exhaust - 56) < 1e-9, o.exhaust);
  o = c.tick(Object.assign({}, base, { door: true }), 1);
  check('door -> 5 %', o.exhaust === 5 && o.doorRule && !o.fog, o);
  o = c.tick(Object.assign({}, base, { tankOk: false, leakIn: false }), 1);
  check('tank low alarm by name', o.alarmList.includes('Tank low') && !o.alarmRelay, o.alarmList);
  c.purge(10);
  o = c.tick(base, 1);
  check('purge -> 100 %', o.exhaust === 100 && o.purge && c.purgeLeft() > 9.9, [o.exhaust, c.purgeLeft()]);
  const c2 = await P.create();
  check('separate controllers', c2.uptime() === 0 && c.uptime() > 0);

  // ---- every scenario, the browser copy as the controller, against the design
  const quick = process.argv.includes('--quick');
  const combos = quick ? [['wet', 'oyster']] : [['wet', 'oyster'], ['wet', 'lion'], ['dry', 'oyster'], ['dry', 'lion']];
  let runs = 0, maxDiff = 0;
  for (const [season, variety] of combos) {
    for (const sc of CL.SCENARIOS) {
      const ref = CL.run(sc, { season, variety, bags: CL.Sim.FULL_BAGS });
      const ctrl = await P.climateController({ warm: true });
      const prog = CL.run(sc, { season, variety, bags: CL.Sim.FULL_BAGS, ctrl, alarmsOf: CL.programAlarms });
      let d = 0;
      ref.rows.forEach((a, i) => { const b = prog.rows[i]; d = Math.max(d, Math.abs(a.Tr - b.Tr), Math.abs(a.C - b.C), Math.abs(a.RH - b.RH), Math.abs(a.ex - b.ex), Math.abs(a.fog - b.fog)); });
      maxDiff = Math.max(maxDiff, d); runs++;
      // every field of every 5-min sample, and every alarm (which one and when)
      const rowDiff = CL.compareRows(ref.rows, prog.rows), alarmDiff = CL.compareAlarms(ref.summary.alarms, prog.summary.alarms);
      check(`${sc.id} ${season}/${variety}: same room every 5 min`, rowDiff.length === 0, rowDiff);
      check(`${sc.id} ${season}/${variety}: same alarms at the same times`, alarmDiff.length === 0, alarmDiff);
    }
  }
  console.log(`${runs} scenario runs with the WebAssembly program, largest difference from the design: ${maxDiff}`);
  console.log(`${checks} checks, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
