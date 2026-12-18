// Tests for the flow -> climate link (tools/flow/farm_link.js). Run: node tools/flow/test_link.js
'use strict';
global.window = {};
require('../model/climate_sim.js');
require('../model/scenarios.js');
const F = require('./flow_model.js'), L = require('./farm_link.js');
let fails = 0, checks = 0;
const check = (name, cond, info) => { checks++; if (!cond) { fails++; console.log('FAIL', name, info === undefined ? '' : info); } };
const near = (name, a, b, tol) => check(name, Math.abs(a - b) <= tol, `${a} vs ${b}`);

const R = F.runAll({ demandTarget: 50 }, { runs: 0 }), p = R.p;   // a full room (the first-year default stops at 30 kg/week)

// ---- stages of one rack
{
  const b = R.expected.batches[0], fd = p['oy.flushDays'];
  check('not in the room before it moves', L.stage(p, b, b.dMove - 1) === null);
  check('settling after the move', L.stage(p, b, b.dMove)[0] === 'settling');
  check('pinning before flush 1', L.stage(p, b, b.dFlush1 - 1)[0] === 'pinning 1');
  check('flush 1', L.stage(p, b, b.dFlush1)[0] === 'flush 1');
  check('rest between flushes', L.stage(p, b, b.dFlush1 + fd)[0] === 'rest');
  check('flush 2', L.stage(p, b, b.dFlush2)[0] === 'flush 2');
  check('spent after flush 2', L.stage(p, b, b.dFlush2 + fd)[0] === 'spent');
  check('out of the room', L.stage(p, b, b.dOut) === null);
}

// ---- the room load follows the racks
{
  const load = L.roomLoad(R);
  check('one entry per day', load.length === p.weeks * 7);
  check('empty room before the first rack moves in', load[R.expected.batches[0].dMove - 1].eq === 0);
  check('racks in the room = the flow model', load.every((x, d) => x.racks === R.expected.D[d].racksRoom), 'mismatch');
  const maxF = Math.max(p.respSettle, p.respPinning, p.respFlush, p.respRest, p.respSpent);
  check('load within racks × bags × the largest factor', load.every(x => x.eq <= p.fruitingRacks * p.bagsPerRack * maxF * p.bagHeatScale + 1e-9));
  const day = load.find(x => x.kg > 0);
  const doors = L.doorTimes(p, day);
  near('door open while picking = min(15 min, 1 min per kg)', (doors[0][1] - doors[0][0]) * 60, Math.min(p.doorMaxMin, day.kg * p.doorMinPerKg), 1e-9);
}

// ---- a year in the room
const X = L.run(R);
{
  const D = X.climate.days;
  check('one climate day per plan day', D.length === p.weeks * 7);
  check('numbers are numbers', D.every(x => [x.TrMin, x.TrMax, x.RHmin, x.Cmax, x.kwh].every(Number.isFinite)));
  check('room stays between 10 and 35 °C', D.every(x => x.TrMin > 10 && x.TrMax < 35));
  check('energy every day', D.every(x => x.kwh > 0));
  check('wet season uses more energy than dry', X.summary.kwhWet > X.summary.kwhDry, X.summary);
  check('no alarms with the defaults', X.summary.alarmDays === 0, X.summary.alarmCounts);
  check('hot/cold hours add up to off-target hours', D.every(x => Math.abs(x.hHot + x.hCold - x.hOffT) < 1e-9));
  const flowKg = R.expected.D.reduce((s, d) => s + d.kg.oy + d.kg.lm, 0);
  near('kg before climate losses = the flow model harvest', X.yield.before, flowKg, 1e-6);
  check('losses within 0 and the cap', X.yield.flushes.every(f => f.loss >= 0 && f.loss <= p.yieldLossMax / 100 + 1e-12));
}

// ---- parameters reach the result
{
  const none = L.run(F.runAll({ demandTarget: 50, yieldLossPerHour: 0 }, { runs: 0 }));
  near('no loss when the loss rate is 0', none.yield.lost, 0, 1e-9);
  const heavy = L.run(F.runAll({ demandTarget: 50, bagHeatScale: 2 }, { runs: 0 }));
  check('heavier bags -> more CO₂', heavy.summary.peakCO2 > X.summary.peakCO2 + 50, [heavy.summary.peakCO2, X.summary.peakCO2]);
  check('heavier bags -> more energy', heavy.summary.kwh > X.summary.kwh * 1.1);
  check('heavier bags -> more yield lost', heavy.yield.lost > X.yield.lost);
  const lion = L.run(F.runAll({ demandTarget: 50, shareLion: 30 }, { runs: 0 }));
  check("both varieties in the room are counted", lion.summary.mixedDays > 0);
  check('season follows the start month', L.seasonOf({ startMonth: 7 }, 0) === 'dry' && L.seasonOf({ startMonth: 1 }, 0) === 'wet');
}

// ---- bag heat test (docs/sop_bag_heat_test.md worked example)
{
  const t = L.bagTest({ boxL: 80, bagL: 8, bags: 1, ppmStart: 500, ppmEnd: 1700, minutes: 12, tempC: 22 });
  near('air in the box', t.airM3, 0.072, 1e-12);
  near('rise per hour', t.ppmPerH, 6000, 1e-9);
  near('CO₂ per bag', t.lhPerBag, 0.432, 1e-12);
  near('heat per bag', t.w, 0.432 * 5.4, 1e-12);
  near('at 20 °C', t.w20, 0.432 * 5.4 * Math.pow(2, -0.2), 1e-12);
  near("the climate model's bag", t.modelW, 5, 1e-12);
  near('factor ≈ 0.41 (2.03 W vs the 5 W model bag)', t.factor, 0.406, 0.001);
  near('two bags, twice the rise -> same per bag', L.bagTest({ boxL: 80, bagL: 8, bags: 2, ppmStart: 500, ppmEnd: 500 + 2 * 1200 * 72 / 64, minutes: 12, tempC: 22 }).lhPerBag, 0.432, 1e-9);
  check('at 20 °C nothing is scaled', L.bagTest({ boxL: 80, bagL: 8, bags: 1, ppmStart: 500, ppmEnd: 1700, minutes: 12, tempC: 20 }).w20 === L.bagTest({ boxL: 80, bagL: 8, bags: 1, ppmStart: 500, ppmEnd: 1700, minutes: 12, tempC: 20 }).w);
  check('falling CO₂ is an error', !!L.bagTest({ boxL: 80, bagL: 8, bags: 1, ppmStart: 900, ppmEnd: 800, minutes: 10, tempC: 20 }).error);
  check('too many bags is an error', !!L.bagTest({ boxL: 20, bagL: 8, bags: 3, ppmStart: 500, ppmEnd: 900, minutes: 10, tempC: 20 }).error);
  check('warns above 5,000 ppm', !!L.bagTest({ boxL: 80, bagL: 8, bags: 1, ppmStart: 500, ppmEnd: 6000, minutes: 10, tempC: 20 }).warning);
}

console.log(`${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
