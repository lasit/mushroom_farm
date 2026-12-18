// Tests for the production flow model (tools/flow/flow_model.js). Run: node tools/flow/test_flow.js
'use strict';
const F = require('./flow_model.js');
let fails = 0, checks = 0;
const check = (name, cond, info) => { checks++; if (!cond) { fails++; console.log('FAIL', name, info === undefined ? '' : info); } };
const near = (name, a, b, tol) => check(name, Math.abs(a - b) <= tol, `${a} vs ${b}`);
// most checks use the full-capacity plan (50 kg/week); the first-year default (30 kg/week) has its own block
const run = (p, runs = 0) => F.runAll(Object.assign({ demandTarget: 50 }, p), { runs });

// ---- hand-checked figures (defaults: 5 kg bag, 60 % moisture, 80 % BE, 10 % spawn, 2 kg grain bag)
{
  const p = F.defaults(), b = F.perBag(p, 'oy');
  near('dry substrate per bag', b.dryKg, 2.0, 1e-9);
  near('kg per surviving bag', b.kgPerBag, 1.6, 1e-9);
  near('kg per bag made (8 % lost)', b.kgPerBagMade, 1.472, 1e-9);
  near('grow bags per grain bag', b.growPerGrain, 4, 1e-9);
  near('oyster days on a rack (steam day + incubation … cleaning)', b.daysInRack, 1 + 14 + 7 + 10 + 3 + 2 + 1, 0);
}

// ---- the default plan respects every capacity and starts from an empty farm
const FULL = { demandTarget: 50 };
const R = run(FULL, 30);
{
  const { p, plan, expected, weeks } = R;
  check('batches planned', plan.batches.length > 20, plan.batches.length);
  check('never more racks in use than exist', weeks.every(w => w.racks <= p.racks));
  check('fruiting room never over its racks', weeks.every(w => w.racksRoom <= p.fruitingRacks));
  check('a batch never exceeds a rack or the steamer', plan.batches.every(b => b.bags <= Math.min(p.bagsPerRack, p.steamBags)));
  check('one steam batch per steaming day', expected.D.every(d => d.steam <= 1));
  check('cooker cycles per day within the limit', expected.D.every(d => d.cooker <= F.cyclesPerDay(p)));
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

// ---- the first-year default: up to 30 kg/week (owner, Dec 2026)
{
  const Y = F.runAll({}, { runs: 0 });
  near('first-year default: demand up to 30 kg/week', Y.p.demandTarget, 30, 0);
  near('first year: steady ~31 kg/week', Y.summary.steadyKg, 30.9, 0.6);
  check('first year: fits your 16 h a week', Y.summary.steadyHours < 16, Y.summary.steadyHours);
}

// ---- steady state at full capacity (oyster, one steaming day a week)
{
  near('steady state ~47 kg/week', R.summary.steadyKg, 47.1, 0.5);
  const lim = Object.fromEntries(R.capacity.rows.map(r => [r.key, r.kg]));
  check('with one steaming day, the steamer (tied with the racks) limits before the room', lim.steam <= lim.racks + 1e-9 && lim.steam < lim.room, lim);
  near('racks: 6 × 32 bags every 6 weeks (38 busy days, refilled on the next Friday)', lim.racks, 6 * 32 / 6 * 1.472, 1e-6);
  check('your hours are below the 50 kg target (about 20 h needed vs 16)', lim.labour < 50, lim.labour);
  near('steamer limit = 32 bags × 1.472 kg', lim.steam, 32 * 1.472, 1e-6);
  check('random range brackets the expected', R.steadyRange.p10 <= R.summary.steadyKg + 1 && R.steadyRange.p90 >= R.summary.steadyKg - 1, R.steadyRange);
}

// ---- every parameter reaches the result
{
  const base = run(FULL);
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
  check('same seed, same answer', JSON.stringify(F.runAll(FULL, { runs: 5, seed: 7 }).band) === JSON.stringify(F.runAll(FULL, { runs: 5, seed: 7 }).band));
  check('every parameter has a default', F.PARAMS.every(x => x[4] !== undefined && x[4] !== null));
}

// ---- bad values are pulled back into range and never hang the model
{
  const t0 = Date.now();
  const r0 = run({ cookerBags: 0 });
  check('0 grain bags per cooker cycle: returns quickly', Date.now() - t0 < 3000, Date.now() - t0);
  check('0 grain bags per cooker cycle -> 1', r0.p.cookerBags === 1, r0.p.cookerBags);
  check('weeks 0 -> 1 week, no crash', run({ weeks: 0 }).weeks.length === 1);
  check('weeks 10.5 -> 11 whole weeks', run({ weeks: 10.5 }).weeks.length === 11);
  check('weeks "abc" -> default', run({ weeks: 'abc' }).weeks.length === 52);
  const s = F.sanitize({ bagsPerRack: 0, steamBags: 0, substrateMoisture: 100, 'oy.flushDays': 0, lcJarMl: 0, growBagKg: 0, 'oy.spawnRate': 0,
    cookerDayHours: 0, racks: -3, demandTarget: '10', batchWeekdays: '4, 4, 1.5, 9, 1', unknownKey: 5 });
  check('sanitize: string numbers become numbers', s.demandTarget === 10, s.demandTarget);
  check('sanitize: unknown keys dropped', !('unknownKey' in s));
  check('sanitize: weekday list keeps whole days 0-6, no repeats', s.batchWeekdays === '1,4', s.batchWeekdays);
  check('sanitize: every number inside its range', F.meta().every(m => m.min == null || (s[m.key] >= m.min && s[m.key] <= m.max && (!m.int || Number.isInteger(s[m.key])))));
  check('sanitize: old "cooker cycles a day" becomes cooker hours', F.sanitize({ cookerMaxPerDay: 3 }).cookerDayHours === 6);
  const bad = run(s);
  check('extreme values: every figure finite or "–" (NaN), no Infinity', [bad.summary.costPerKg, bad.summary.steadyKg, ...bad.capacity.rows.map(r => r.kg)].every(x => isNaN(x) || isFinite(x)), bad.summary);
  check('nothing harvested -> cost per kg is "–" (NaN), not $ trillions', isNaN(run({ 'oy.be': 0 }).summary.costPerKg) || run({ 'oy.be': 0 }).summary.costPerKg < 1000);
  check('no weekdays: warnings, nothing started', run({ batchWeekdays: '' }).warnings.length === 1 && run({ batchWeekdays: '' }).plan.batches.length === 0);
  const noDays = run({ batchWeekdays: '' }).capacity.rows.find(r => r.key === 'steam').kg;
  check('no steaming days: the steamer gives 0 in the capacity too', noDays === 0, noDays);
  check('no pickup days: warning', run({ pickupWeekdays: 'x' }).warnings.length === 1);
}

// ---- cost per kg: the steady window, not the whole plan
{
  const S = R.summary;
  near('steady cost per kg ~$3.21', S.costPerKg, 3.21, 0.03);
  // by hand: 32 bags × (2 kg dry × ($1 + $1.5)/2 + $0.60) + 9 grain bags × (1 kg × $1.25 + $0.50) + 1 jar × $2 + (30 + 3 × 2) kWh × $0.30
  const batch = 32 * (2 * 1.25 + 0.6) + 9 * (1.25 + 0.5) + 2 + 36 * 0.3;
  near('one steady batch costs', F.batchCost(R.p, R.expected.batches.find(b => b.dFlush1 >= (52 - 12) * 7)), batch, 1e-6);
  near('cost per kg = batch ÷ 47.1 kg + packaging', S.costPerKg, batch / (32 * 1.472) + 0.5, 1e-6);
  const whole = R.months.reduce((s, m) => s + m.cost, 0) / S.kgTotal + 0.5;
  check('whole-plan purchases read higher (stock and batches still growing)', whole > S.costPerKg + 0.2, whole);
}

// ---- rack capacity agrees with a run at high demand (two steaming days, so the racks are the limit)
{
  const hi = run({ batchWeekdays: '1,4', demandStart: 200, demandTarget: 200 });
  const racks = hi.capacity.rows.find(r => r.key === 'racks').kg;
  check('racks are the equipment limit with two steaming days (the model does not cap your hours)', hi.capacity.rows.every(r => r.key === 'labour' || r.kg >= racks - 1e-9), hi.capacity.rows);
  near('rack capacity = the steady output the run reaches', hi.summary.steadyKg, racks, 0.03 * racks);
}

// ---- racks in use: the busiest DAY, not the week's incubation peak + the week's room peak
{
  const { expected, weeks, summary } = R;
  const daily = Math.max(...expected.D.map(d => d.racksInc + d.racksRoom));
  check('maxRacks = busiest day', summary.maxRacks === daily, `${summary.maxRacks} vs ${daily}`);
  check('weekly racks = busiest day of that week', weeks.every((w, i) => w.racks === Math.max(...expected.D.slice(i * 7, i * 7 + 7).map(d => d.racksInc + d.racksRoom))));
  check('weekly split adds up to the busiest day', weeks.every(w => w.peakInc + w.peakRoom === w.racks));
}

// ---- grain is prepared on the day of its cooker cycle
{
  const p = Object.assign(F.defaults(), { demandTarget: 50, cookerBags: 2, cookerDayHours: 2 });   // 1 cycle a day, 9 grain bags -> 5 days
  const r = run(p), b = r.expected.batches.find(x => x.grainBags === 9), days = F.cookerDays(r.p, b);
  check('5 cooker days for 9 bags at 2 a cycle, 1 cycle a day', days.length === 5 && days.reduce((s, c) => s + c.bags, 0) === b.grainBags, days);
  check('grain bags booked on each cooker day', days.every(c => r.expected.D[c.day].use.grainBags === c.bags), days.map(c => r.expected.D[c.day].use.grainBags));
  check('cycles per day from the cooker hours', F.cyclesPerDay(F.defaults()) === 2 && F.cyclesPerDay(Object.assign(F.defaults(), { cookerHours: 3 })) === 1);
}

// ---- weekly admin follows the first steaming day
{
  const r = run({ batchWeekdays: '1,4' }), D = r.expected.D;
  check('weekly admin on Tuesday when steaming Tue + Fri', D.filter(d => d.min.weekly).every(d => d.d % 7 === 1) && D.some(d => d.min.weekly));
  check('listOf drops non-integers', F.listOf('1.5, 2, 7, -1, 2').join() === '2');
}

console.log(`${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
