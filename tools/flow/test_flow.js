// Tests for the production flow model (tools/flow/flow_model.js). Run: node tools/flow/test_flow.js
'use strict';
const F = require('./flow_model.js');
let fails = 0, checks = 0;
const check = (name, cond, info) => { checks++; if (!cond) { fails++; console.log('FAIL', name, info === undefined ? '' : info); } };
const near = (name, a, b, tol) => check(name, Math.abs(a - b) <= tol, `${a} vs ${b}`);
const run = (p, runs = 0) => F.runAll(p, { runs });

// ---- hand-checked figures (defaults: 5 kg bag, 60 % moisture, 80 % BE, 10 % spawn, 2 kg grain bag)
{
  const p = F.defaults(), b = F.perBag(p, 'oy');
  near('dry substrate per bag', b.dryKg, 2.0, 1e-9);
  near('kg per surviving bag', b.kgPerBag, 1.6, 1e-9);
  near('kg per bag made (8 % lost)', b.kgPerBagMade, 1.472, 1e-9);
  near('grow bags per grain bag', b.growPerGrain, 4, 1e-9);
  near('oyster days on a rack', b.daysInRack, 14 + 7 + 10 + 3 + 2 + 1, 0);
}

// ---- the default plan respects every capacity and starts from an empty farm
const R = run({}, 30);
{
  const { p, plan, expected, weeks } = R;
  check('batches planned', plan.batches.length > 20, plan.batches.length);
  check('never more racks in use than exist', weeks.every(w => w.racksInc + w.racksRoom <= p.racks));
  check('fruiting room never over its racks', weeks.every(w => w.racksRoom <= p.fruitingRacks));
  check('a batch never exceeds a rack or the steamer', plan.batches.every(b => b.bags <= Math.min(p.bagsPerRack, p.steamBags)));
  check('one steam batch per steaming day', expected.D.every(d => d.steam <= 1));
  check('cooker cycles per day within the limit', expected.D.every(d => d.cooker <= p.cookerMaxPerDay));
  check('steaming only on the chosen days', plan.batches.every(b => F.listOf(p.batchWeekdays).includes(b.dSteam % 7)));
  check('empty farm: first liquid culture on or after day 0', plan.batches.every(b => b.dLc >= 0));
  check('first harvest not before week 6', R.summary.firstHarvestWeek >= 6, R.summary.firstHarvestWeek);
  // a rack is not reused before it is free
  const byRack = {};
  for (const b of plan.batches) (byRack[b.rack] = byRack[b.rack] || []).push(b);
  check('racks not double-booked', Object.values(byRack).every(l => l.every((b, i) => i === 0 || b.dInoc >= l[i - 1].dFree)));
}

// ---- mass balance and materials
{
  const { p, expected } = R;
  for (const b of expected.batches) {
    const pb = F.perBag(p, b.v);
    near(`batch ${b.id}: bags made = lost + good`, b.bagsMade, b.lost + b.good, 1e-9);
    near(`batch ${b.id}: kg = good × dry × BE`, b.kg, b.good * pb.dryKg * p[b.v + '.be'] / 100, 1e-6);
  }
  const days = expected.D, used = k => days.reduce((s, d) => s + (d.use[k] || 0), 0);
  const bagsMade = expected.batches.filter(b => b.dSteam < days.length).reduce((s, b) => s + b.bagsMade, 0);
  near('sawdust used = bags × dry × 50 %', used('sawdustKg'), bagsMade * 2.0 * 0.5, 1e-6);
  near('soy hulls used = bags × dry × 50 %', used('soyKg'), bagsMade * 2.0 * 0.5, 1e-6);
  near('one grow bag per bag made', used('growBags'), bagsMade, 1e-9);
  const harvested = R.weeks.reduce((s, w) => s + w.oy + w.lm, 0);
  check('sold + wasted ≤ harvested', R.summary.soldTotal + R.summary.wasteTotal <= harvested + 1e-6);
  check('never sells more than the demand', R.weeks.every(w => w.sold <= w.demand + 1e-6));
  // purchases cover the need, month by month
  let stock = {};
  for (const m of R.months) for (const it of m.items) { stock[it.k] = (stock[it.k] || 0) + it.buy * it.size - it.need; check(`month ${m.m}: ${it.label} covered`, stock[it.k] >= -1e-6, stock[it.k]); }
}

// ---- steady state with the defaults (oyster, one steaming day a week)
{
  near('steady state ~47 kg/week', R.summary.steadyKg, 47.1, 0.5);
  const lim = Object.fromEntries(R.capacity.rows.map(r => [r.key, r.kg]));
  check('with one steaming day, the steamer limits before the racks and the room', lim.steam < lim.racks && lim.steam < lim.room, lim);
  check('your hours are below the 50 kg target (about 20 h needed vs 16)', lim.labour < 50, lim.labour);
  near('steamer limit = 32 bags × 1.472 kg', lim.steam, 32 * 1.472, 1e-6);
  check('random range brackets the expected', R.steadyRange.p10 <= R.summary.steadyKg + 1 && R.steadyRange.p90 >= R.summary.steadyKg - 1, R.steadyRange);
}

// ---- every parameter reaches the result
{
  const base = run({});
  const grain3 = run({ grainBagKg: 3 });
  check('bigger grain bags -> fewer grain bags', grain3.plan.batches.reduce((s, b) => s + b.grainBags, 0) < base.plan.batches.reduce((s, b) => s + b.grainBags, 0));
  const cooker8 = run({ cookerBags: 8 });
  check('bigger cooker -> fewer cycles', cooker8.expected.D.reduce((s, d) => s + d.cooker, 0) < base.expected.D.reduce((s, d) => s + d.cooker, 0));
  check('two steaming days -> more kg', run({ batchWeekdays: '1,4' }).summary.steadyKg > base.summary.steadyKg + 1);
  check('fewer racks -> fewer kg', run({ racks: 3 }).summary.steadyKg < base.summary.steadyKg - 5);
  check('more hours -> more labour capacity', run({ hoursFri: 10 }).capacity.rows.find(r => r.key === 'labour').kg > base.capacity.rows.find(r => r.key === 'labour').kg);
  const lion = run({ shareLion: 30 });
  const lk = lion.weeks.reduce((s, w) => s + w.lm, 0), all = lion.weeks.reduce((s, w) => s + w.oy + w.lm, 0);
  check("lion's mane share produces lion's mane", lk > 0.1 * all && lk < 0.4 * all, lk / all);
  check('higher spawn rate -> more grain', run({ 'oy.spawnRate': 20 }).plan.batches.reduce((s, b) => s + b.grainBags, 0) > base.plan.batches.reduce((s, b) => s + b.grainBags, 0));
  check('lower demand -> fewer batches', run({ demandTarget: 20 }).plan.batches.length < base.plan.batches.length);
  check('same seed, same answer', JSON.stringify(F.runAll({}, { runs: 5, seed: 7 }).band) === JSON.stringify(F.runAll({}, { runs: 5, seed: 7 }).band));
  check('every parameter has a default', F.PARAMS.every(x => x[4] !== undefined && x[4] !== null));
}

console.log(`${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
