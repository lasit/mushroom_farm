// Keeps the logic view (tools/live/logic_view.js) in step with the program (firmware/lib/FarmLogic).
// Fails when the program gains, loses or renames a reason, an alarm or a number that the view draws,
// when the view highlights a different rule than the one the program says is in charge, or when the
// Home Assistant register list (docs/opta_program.md) no longer matches the program's reason codes.
// Run: node tools/live/test_logic_view.js (CI: .github/workflows/firmware.yml and site.yml)
'use strict';
const fs = require('fs'), path = require('path');
const P = require('./farm_program.js'), L = require('./logic_view.js');
const CL = require('../../firmware/sim/closed_loop.js');
let fails = 0, checks = 0;
const check = (name, cond, info) => { checks++; if (!cond) { fails++; console.log('FAIL', name, info === undefined ? '' : JSON.stringify(info)); } };

const base = { co2: 700, room: 20, rh: 90, precon: 14, filterDirty: false, door: false, pdoor: false, tankOk: true, leakIn: true,
  supplyOk: true, recircOk: true, exhaustOk: true, hour: 12 };
const winners = h => [...h.matchAll(/class="lv-b win" data-id="(\w+)"/g)].map(m => m[1]);
const FAN_BLOCKS = new Set(Object.values(L.FAN));

(async () => {
  // ---- 1. coverage: the view and the program name the same things
  const c0 = await P.create();
  const { problems, used } = L.check(c0);
  check('the view draws every reason and alarm the program has, and nothing it lacks', problems.length === 0, problems);
  check('the view takes its numbers from the program', used.length > 30, used.length);

  // ---- 2. situations: the highlighted rule is the program's own reason
  async function situation(name, setup, steps, input, expectFan, expectFog) {
    const c = await P.create();
    c.settings({ variety: 'oyster', season: 'wet', target: 20, setp: 14 });
    if (setup.warm !== false) c.startWarm();
    if (setup.purge) c.purge(setup.purge);
    let o; const i = Object.assign({}, base, input);
    for (let k = 0; k < steps; k++) o = c.tick(i, 1);
    const h = L.html(c, { power: true, input: i, o, st: c.status(), elapsed: c.alarmElapsed() });
    const fanWin = winners(h).filter(id => FAN_BLOCKS.has(id));
    check(`${name}: program says "${o.fanReasonName}"`, expectFan == null || o.fanReasonName === expectFan, o.fanReasonName);
    check(`${name}: the view outlines that rule, and only it`, fanWin.length === 1 && fanWin[0] === L.FAN[o.fanReasonName], fanWin);
    if (expectFog) check(`${name}: fog "${o.fogReasonName}"`, o.fogReasonName === expectFog, o.fogReasonName);
    check(`${name}: no missing values in the view`, !/NaN|undefined|\[object/.test(h), h.match(/.{40}(NaN|undefined).{20}/));
    return { h, o };
  }
  await situation('normal day', {}, 5, {}, 'CO2 demand', 'off: waiting for the on point');
  await situation('room warm', {}, 300, { co2: 600, room: 21.5 }, 'temperature loop');
  await situation('wet room', {}, 5, { co2: 600, room: 19, rh: 98.5 }, 'humidity demand', 'off: humidity above the off point');
  await situation('door open', {}, 60, { door: true }, 'door rule', 'off: door open');
  await situation('purge', { purge: 10 }, 5, {}, 'purge');
  await situation('power returns, high demand', { warm: false }, 5, { co2: 1100 }, 'power-up limit (split restarting)');
  await situation('emergency', {}, 5, { room: 27 }, 'emergency: room far too hot');
  await situation('CO₂ sensor dead', {}, 5, { co2: 0 }, 'CO2 sensor fault: fixed speed');
  await situation('CO₂ over range', {}, 5, { co2: 1990 }, 'CO2 over range: full speed');
  await situation('tank low', {}, 5, { tankOk: false, rh: 80 }, null, 'off: tank low');
  await situation('stuck humidity sensor', {}, 1805, { rh: 50 }, null, 'off: locked out after a 30-min run');
  const proving = await (async () => {
    const c = await P.create(); c.settings({ variety: 'oyster', season: 'wet', target: 20, setp: 14 }); c.startWarm();
    let o, last = { supply: 0, exhaust: 0, recirc: 0 };
    for (let k = 0; k < 4000; k++) {
      o = c.tick(Object.assign({}, base, { co2: 600, supplyOk: last.supply >= 25, exhaustOk: last.exhaust >= 25, recircOk: last.recirc >= 25 }), 1);
      last = o; if (o.fanProving) break;
    }
    return { o, h: L.html(c, { power: true, input: base, o, st: c.status(), elapsed: c.alarmElapsed() }) };
  })();
  check('fan-proving bump: program and view agree', proving.o.fanReasonName === 'fan-proving bump' && winners(proving.h).includes('proving'), proving.o.fanReasonName);
  const off = L.html(c0, Object.assign(L.sample(c0), { power: false }));
  check('no power: nothing outlined but the ladder\'s first row', winners(off).length === 0 && /State: <b>No power/.test(off));

  // ---- 3. whole scenarios: every hour of every scenario renders, and the outlined rule is the program's
  let frames = 0;
  for (const sc of CL.SCENARIOS) {
    const S0 = []; let k = 0;
    // the program as the room's controller, with a hook: render at every simulated hour
    const ctrl2 = await P.climateController({ warm: true });
    const tick = ctrl2.tick.bind(ctrl2);
    ctrl2.tick = (m, h, S) => {
      const r = tick(m, h, S);
      if (++k % 240 === 0) {
        const p = ctrl2.program, o = ctrl2.last;
        const html = L.html(p, { power: S.power, input: ctrl2.lastIn, o, st: p.status(), elapsed: p.alarmElapsed() });
        const fanWin = winners(html).filter(id => FAN_BLOCKS.has(id));
        S0.push(fanWin.length === 1 && fanWin[0] === L.FAN[o.fanReasonName] && !/NaN|undefined/.test(html));
        frames++;
      }
      return r;
    };
    CL.run(sc, { season: 'wet', variety: 'oyster', ctrl: ctrl2, alarmsOf: CL.programAlarms }, null);
    check(`scenario ${sc.id}: every hour drawn, the outlined rule is the program's`, S0.length > 0 && S0.every(Boolean), S0.filter(x => !x).length);
  }

  // ---- 4. the Home Assistant register list names the same reason codes as the program
  const doc = fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'opta_program.md'), 'utf8');
  const row = n => (doc.match(new RegExp(`^\\| ${n} \\|(.*)$`, 'm')) || [])[1] || '';
  const codes = text => new Set([...text.matchAll(/(?:^|[ :,/])(\d{1,2})(?= [a-zA-Z(/]| \/)/g)].map(m => Number(m[1])));
  const fanCodes = codes(row(17)), fogCodes = codes(row(18));
  check(`register 17 lists fan reasons 0-${c0.fanReasons.length - 1}`, c0.fanReasons.every((_, n) => fanCodes.has(n)) && fanCodes.size === c0.fanReasons.length, [...fanCodes]);
  check(`register 18 lists fog reasons 0-${c0.fogReasons.length - 1}`, c0.fogReasons.every((_, n) => fogCodes.has(n)) && fogCodes.size === c0.fogReasons.length, [...fogCodes]);

  console.log(`logic view: ${frames} scenario frames drawn, ${checks} checks, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
