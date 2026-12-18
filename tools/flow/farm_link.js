/* Joins the production flow model (flow_model.js) to the room climate model (../model/climate_sim.js).
   Flow -> climate: each day, the racks in the fruiting room (bags, variety, stage) set the room's heat and CO₂
   load; picking and rack moves open the door; the season sets the weather and the pre-con setpoint.
   Climate -> flow: hours off target while a flush pins and grows cost part of that flush.
   Browser: window.FarmLink (load flow_model.js, climate_sim.js and scenarios.js first). Node: module.exports. */
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const Sim = () => (isNode ? global.window.ClimateSim : root.ClimateSim);
  const Sc = () => (isNode ? global.window.Scenarios : root.Scenarios);
  const H = 1 / 240;                                   // 15-s steps, as in the scenarios

  const seasonOf = (p, d) => { const m = ((p.startMonth - 1 + Math.floor(d / 30.44)) % 12) + 1; return m >= 5 && m <= 10 ? 'dry' : 'wet'; };
  const varietyName = v => (v === 'lm' ? 'lion' : 'oyster');

  // Stage of a rack on day d, and its respiration factor
  function stage(p, b, d) {
    const fd = p[b.v + '.flushDays'], pin = p.pinDays;
    if (d < b.dMove || d >= b.dOut) return null;
    if (d >= b.dFlush2 + fd) return ['spent', p.respSpent];
    if (d >= b.dFlush2) return ['flush 2', p.respFlush];
    if (d >= b.dFlush2 - pin) return ['pinning 2', p.respPinning];
    if (d >= b.dFlush1 + fd) return ['rest', p.respRest];
    if (d >= b.dFlush1) return ['flush 1', p.respFlush];
    if (d >= b.dFlush1 - pin) return ['pinning 1', p.respPinning];
    return ['settling', p.respSettle];
  }

  // What is in the room each day
  function roomLoad(R) {
    const p = R.p, days = p.weeks * 7, out = [];
    let lastV = 'oy';
    for (let d = 0; d < days; d++) {
      const racks = [];
      for (const b of R.expected.batches) { const st = stage(p, b, d); if (st) racks.push({ b, st: st[0], f: st[1] }); }
      const bags = { oy: 0, lm: 0 };
      for (const r of racks) bags[r.b.v] += r.b.good;
      const v = racks.length ? (bags.lm > bags.oy ? 'lm' : 'oy') : lastV; lastV = v;
      const eq = racks.reduce((s, r) => s + r.b.good * r.f, 0) * p.bagHeatScale;
      const kg = R.expected.D[d] ? R.expected.D[d].kg.oy + R.expected.D[d].kg.lm : 0;
      const moves = R.expected.batches.filter(b => b.dMove === d || b.dOut === d).length;
      out.push({ d, racks: racks.length, bags: bags.oy + bags.lm, eq, v, mixed: bags.oy > 0 && bags.lm > 0, kg, moves,
        stages: racks.map(r => `rack ${r.b.rack} ${r.st}`) });
    }
    return out;
  }

  // Door schedule for a day: [startHour, endHour] intervals
  function doorTimes(p, L) {
    const t = [];
    if (L.kg > 0) t.push([p.harvestHour, p.harvestHour + Math.min(p.doorMaxMin, L.kg * p.doorMinPerKg) / 60]);
    for (let i = 0; i < L.moves; i++) t.push([p.harvestHour + 1 + i * 0.5, p.harvestHour + 1 + i * 0.5 + p.moveDoorMin / 60]);
    return t;
  }

  function setDay(S, p, L, d) {
    const season = seasonOf(p, d);
    S.season = season; S.variety = varietyName(L.v); S.bags = L.eq; S.setp = Sim().defaultSetp(S.variety, season);
  }

  // Run the room for every day of the plan. keepRows: day index whose 5-min rows to return (day zoom).
  function runClimate(R, opts) {
    const o = Object.assign({ keepRows: -1 }, opts || {});
    const p = R.p, L = roomLoad(R), S0 = Sim().init(), Scn = Sc();
    const S = Object.assign(S0, { unit: 'cool35', tod: 0 });
    setDay(S, p, L[0], 0); S.Tp = S.setp; S.Tr = Sim().targetOf(S);
    // warm-up: two days like day 0, door shut
    for (let i = 0; i < 48 / H; i++) { S.shed = Scn.weather(S.season, S.tod, 0); Sim().step(S, H); }
    S.tmr = {}; S.doorMin = 0; S.pdoorMin = 0;
    const days = [], rows = [];
    for (let d = 0; d < L.length; d++) {
      setDay(S, p, L[d], d);
      const target = Sim().targetOf(S), doors = doorTimes(p, L[d]);
      const day = { d, season: S.season, v: L[d].v, setp: S.setp, target, racks: L[d].racks, bags: L[d].bags, eq: L[d].eq, mixed: L[d].mixed,
        stages: L[d].stages, TrMin: 99, TrMax: -99, TrSum: 0, RHmin: 999, RHmax: -1, Cmax: 0, TpMax: -99, kwh: 0, hOffT: 0, hHot: 0, hCold: 0, hHighC: 0, hOffRH: 0, fog: 0, exSum: 0, alarms: [] };
      const seen = new Set(), n = Math.round(24 / H);
      let doorWin = false, fogWin = false;     // anything during the 5-min sample window
      for (let i = 0; i < n; i++) {
        const hr = i * H;
        S.door = doors.some(([a, b]) => hr >= a && hr < b);
        const w = Scn.weather(S.season, S.tod, 0); S.shed = w;
        Sim().step(S, H);
        const pw = Scn.power(S, w.T);
        day.kwh += pw.total * H / 1000;
        day.TrMin = Math.min(day.TrMin, S.Tr); day.TrMax = Math.max(day.TrMax, S.Tr); day.TrSum += S.Tr;
        day.RHmin = Math.min(day.RHmin, S.RH); day.RHmax = Math.max(day.RHmax, S.RH); day.Cmax = Math.max(day.Cmax, S.C); day.TpMax = Math.max(day.TpMax, S.Tp);
        if (S.Tr > target + 2) day.hHot += H; else if (S.Tr < target - 2) day.hCold += H;
        if (Math.abs(S.Tr - target) > 2) day.hOffT += H;
        if (S.C >= 1000) day.hHighC += H;
        if (S.RH < 85 || S.RH > 95) day.hOffRH += H;
        day.fog += S.fog ? H : 0; day.exSum += S.ex;
        doorWin = doorWin || S.door; fogWin = fogWin || S.fog;
        for (const a of Sim().alarms(S)) if (!seen.has(a)) { seen.add(a); day.alarms.push({ h: hr, text: a }); }
        if (i % 20 === 19) {
          if (d === o.keepRows) rows.push({ h: +(hr + H).toFixed(3), Tr: S.Tr, RH: S.RH, C: S.C, Tp: S.Tp, ex: S.ex, su: S.su, fog: fogWin ? 1 : 0, door: doorWin ? 1 : 0, out: w.T });
          doorWin = false; fogWin = false;
        }
      }
      day.TrMean = day.TrSum / n; day.exMean = day.exSum / n; delete day.TrSum; delete day.exSum;
      days.push(day);
    }
    return { days, rows, load: L };
  }

  // Climate -> flow: each flush loses yield for the hours off target while it pins and is picked
  function yieldLoss(R, C) {
    const p = R.p, out = [], weekly = new Array(p.weeks).fill(0).map(() => ({ before: 0, after: 0 }));
    let before = 0, after = 0;
    for (const b of R.expected.batches) {
      const fd = p[b.v + '.flushDays'], f1 = p[b.v + '.flush1Share'] / 100;
      for (const [flush, start, share] of [[1, b.dFlush1, f1], [2, b.dFlush2, 1 - f1]]) {
        let hours = 0;
        for (let d = start - p.pinDays; d < start + fd; d++) { const x = C.days[d]; if (x) hours += Math.max(x.hHot, x.hHighC) + 0.5 * x.hOffRH; }   // cool slows a flush but costs little: not counted
        const loss = Math.min(p.yieldLossMax, p.yieldLossPerHour * hours) / 100;
        const kg = b.kg * share;
        out.push({ batch: b.id, rack: b.rack, flush, hours, loss, kg, kgAfter: kg * (1 - loss) });
        for (let i = 0; i < fd; i++) {
          const d = start + i, w = Math.floor(d / 7);
          if (d < p.weeks * 7) { weekly[w].before += kg / fd; weekly[w].after += kg * (1 - loss) / fd; before += kg / fd; after += kg * (1 - loss) / fd; }
        }
      }
    }
    return { flushes: out, weekly, before, after, lost: before - after };
  }

  function summary(R, C, Y) {
    const D = C.days, n = D.length, sum = f => D.reduce((s, x) => s + f(x), 0);
    const counts = {};
    for (const x of D) for (const a of x.alarms) { const k = a.text.split(':')[0].replace(/\.$/, ''); counts[k] = (counts[k] || 0) + 1; }
    const bySeason = s => { const xs = D.filter(x => x.season === s); return xs.length ? xs.reduce((a, x) => a + x.kwh, 0) / xs.length : NaN; };
    return {
      days: n, kwh: sum(x => x.kwh), kwhWet: bySeason('wet'), kwhDry: bySeason('dry'),
      hOffTPerWeek: sum(x => x.hOffT) / (n / 7), hHotPerWeek: sum(x => x.hHot) / (n / 7), hColdPerWeek: sum(x => x.hCold) / (n / 7), hHighCPerWeek: sum(x => x.hHighC) / (n / 7), hOffRHPerWeek: sum(x => x.hOffRH) / (n / 7),
      peakRoom: Math.max(...D.map(x => x.TrMax)), peakCO2: Math.max(...D.map(x => x.Cmax)), minRH: Math.min(...D.map(x => x.RHmin)),
      mixedDays: D.filter(x => x.mixed).length, alarmCounts: counts, alarmDays: D.filter(x => x.alarms.length).length,
      kgBefore: Y.before, kgAfter: Y.after, kgLost: Y.lost, lostPct: Y.before ? 100 * Y.lost / Y.before : 0,
    };
  }

  function run(R, opts) { const C = runClimate(R, opts), Y = yieldLoss(R, C); return { climate: C, yield: Y, summary: summary(R, C, Y) }; }

  // Bag heat test (docs/sop_bag_heat_test.md): CO₂ rise in a sealed box -> CO₂ and heat per bag, at 20 °C,
  // and the ratio to the climate model's bag
  const W_PER_LH = 5.4;
  function bagTest(t) {
    const bags = Number(t.bags), air = (Number(t.boxL) - bags * Number(t.bagL)) / 1000, min = Number(t.minutes);
    const rise = Number(t.ppmEnd) - Number(t.ppmStart);
    const err = !(bags > 0) ? 'Enter how many bags were in the box.' : !(air > 0) ? 'The bags take up more room than the box.'
      : !(min > 0) ? 'Enter the minutes.' : !(rise > 0) ? 'The CO₂ should rise during the test.' : null;
    if (err) return { error: err };
    const ppmPerH = rise / min * 60;
    const lhPerBag = ppmPerH * air / 1000 / bags;
    const w = lhPerBag * W_PER_LH;
    const w20 = w * Math.pow(2, (20 - Number(t.tempC)) / 10);
    const modelW = (isNode ? global.window.ClimateSim : root.ClimateSim).bagHeat({ bags: 1 });
    return { airM3: air, ppmPerH, lhPerBag, w, w20, modelW, factor: w20 / modelW,
      warning: Number(t.ppmEnd) > 5000 ? 'Above 5,000 ppm the bags slow down: use a shorter test.' : (min < 5 ? 'Less than 5 minutes: the reading may be noisy.' : null) };
  }

  const API = { stage, roomLoad, doorTimes, runClimate, yieldLoss, run, seasonOf, bagTest };
  if (isNode) module.exports = API; else root.FarmLink = API;
})(typeof window !== 'undefined' ? window : this);
