// Runs every scenario saved in firmware/sim/scenarios/*.json (recorded in the live simulator, or written by hand)
// with the real program (WebAssembly) as the room's controller, and checks each one's expectations.
// Run: node tools/live/test_scenarios.js
//
// A scenario file: { id, title, what, season, variety, bags, setp, hot, set: {...}, events: [[hour, {...}], ...],
//   expect: { alarms: ["Supply fan", ...], noAlarmsExcept: [...], alarmTimes: {"CO2 high": 10.1667, ...},
//             maxRoomC, minRoomC, maxCO2, minRH } }   (alarmTimes: hour of the first alarm, to the 15-s step)
// Alarm names are the program's own (FarmLogic.cpp, alarm_name), plus "Power cut".
'use strict';
const fs = require('fs'), path = require('path');
const CL = require('../../firmware/sim/closed_loop.js');
const P = require('./farm_program.js');
const dir = path.join(__dirname, '..', '..', 'firmware', 'sim', 'scenarios');
let fails = 0, checks = 0;
const check = (name, cond, info) => { checks++; if (!cond) { fails++; console.log('FAIL', name, info === undefined ? '' : JSON.stringify(info)); } };

(async () => {
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort() : [];
  for (const f of files) {
    const sc = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), ex = sc.expect || {};
    const failsBefore = fails;
    if (!Array.isArray(sc.events)) { check(`${f}: has an events list`, false); continue; }
    const ctrl = await P.climateController({ warm: true });
    const alarmsOf = S => !S.power ? ['Power cut'] : (S.ctrl && S.ctrl.last ? S.ctrl.last.alarmList : []);
    const r = CL.run(sc, { season: sc.season || 'wet', variety: sc.variety || 'oyster', bags: sc.bags || CL.Sim.FULL_BAGS, setp: sc.setp, ctrl, alarmsOf });
    const seen = [...new Set(r.summary.alarms.map(a => a.text))], s = r.summary;
    const name = `${f} (${sc.title})`;
    for (const a of ex.alarms || []) check(`${name}: alarm "${a}" fires`, seen.includes(a), seen);
    if (ex.noAlarmsExcept) check(`${name}: no other alarms`, seen.every(a => ex.noAlarmsExcept.includes(a)), seen.filter(a => !ex.noAlarmsExcept.includes(a)));
    for (const [a, t] of Object.entries(ex.alarmTimes || {})) {
      const first = s.alarms.find(x => x.text === a);
      check(`${name}: "${a}" at ${t} h`, first && Math.abs(first.t - t) < 0.005, first ? first.t : 'never');
    }
    if (ex.maxRoomC != null) check(`${name}: room ≤ ${ex.maxRoomC} °C`, s.Tr[1] <= ex.maxRoomC, s.Tr[1]);
    if (ex.minRoomC != null) check(`${name}: room ≥ ${ex.minRoomC} °C`, s.Tr[0] >= ex.minRoomC, s.Tr[0]);
    if (ex.maxCO2 != null) check(`${name}: CO₂ ≤ ${ex.maxCO2} ppm`, s.C[1] <= ex.maxCO2, s.C[1]);
    if (ex.minRH != null) check(`${name}: RH ≥ ${ex.minRH} %`, s.RH[0] >= ex.minRH, s.RH[0]);
    console.log(`${fails > failsBefore ? 'FAIL ' : 'ok  '}${f}: room ${s.Tr[0].toFixed(1)}-${s.Tr[1].toFixed(1)} °C, CO₂ ≤ ${s.C[1]}, RH ${Math.round(s.RH[0])}-${Math.round(s.RH[1])} %, alarms: ${seen.join(', ') || 'none'}`);
  }
  console.log(`${files.length} saved scenarios, ${checks} checks, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
