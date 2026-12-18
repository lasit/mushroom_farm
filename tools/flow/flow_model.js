/* Production flow model for the farm: liquid culture -> grain spawn -> Master's Mix grow bags (steamed)
   -> incubation -> fruiting (2 flushes) -> harvest -> sales. One batch = one rack of bags on wheels, which
   rolls from the incubation room into the fruiting room. Day steps; every number is a parameter.
   Works in the browser (window.FlowModel) and in Node (module.exports). Docs: docs/production_model.md */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- parameters
  // [key, group, label, unit, default, note]. Keys with a variety prefix exist for both varieties.
  const P = [
    // plan
    ['weeks', 'Plan', 'Weeks to simulate', 'weeks', 52, ''],
    ['demandStart', 'Plan', 'Demand at the start', 'kg/week', 10, 'Owner, Dec 2026'],
    ['demandTarget', 'Plan', 'Demand after the ramp', 'kg/week', 30, 'Owner, Dec 2026: first year up to ~30 kg/week; 50 kg/week later'],
    ['rampStartWeek', 'Plan', 'Ramp starts in week', 'week', 8, 'Assumption: once the first harvests are in'],
    ['rampWeeks', 'Plan', 'Ramp length', 'weeks', 26, 'Assumption'],
    ['shareLion', 'Plan', "Lion's mane share of bags", '%', 0, 'Start with oyster only; try 20-30 %'],
    ['minBatchBags', 'Plan', 'Smallest batch worth steaming', 'bags', 8, 'Assumption'],
    ['batchWeekdays', 'Plan', 'Steaming days (0 Mon … 6 Sun)', 'list', '4', 'Fill and steam on Friday; inoculate Saturday'],
    ['pickupWeekdays', 'Plan', 'Farm pickup days (0 Mon … 6 Sun)', 'list', '5', 'Saturday'],
    ['runs', 'Plan', 'Random runs for the range', 'runs', 200, ''],
    // equipment and space
    ['grainBagKg', 'Equipment', 'Grain bag size (hydrated)', 'kg', 2, 'Owner'],
    ['cookerBags', 'Equipment', 'Grain bags per pressure-cooker cycle', 'bags', 4, 'Owner'],
    ['cookerHours', 'Equipment', 'Pressure-cooker cycle (heat up, hold, cool down)', 'h', 2, 'Owner'],
    ['cookerDayHours', 'Equipment', 'Cooker time you can fit in a day (cycles per day = this ÷ the cycle)', 'h', 4, 'Assumption: 2 cycles of 2 h'],
    ['growBagKg', 'Equipment', 'Grow bag size (wet)', 'kg', 5, 'Owner'],
    ['steamBags', 'Equipment', 'Bags per steam batch (tub + boiler)', 'bags', 50, 'Owner'],
    ['steamHours', 'Equipment', 'Steam time (bags above water, automated boiler)', 'h', 18, 'Owner'],
    ['coolHours', 'Equipment', 'Cooling after steaming', 'h', 6, 'Owner'],
    ['racks', 'Equipment', 'Racks on wheels (incubation + fruiting)', 'racks', 6, 'Owner'],
    ['bagsPerRack', 'Equipment', 'Bags per rack (8 per shelf × 4 shelves)', 'bags', 32, 'Owner'],
    ['fruitingRacks', 'Equipment', 'Racks the fruiting room holds', 'racks', 4, 'Owner (4 × 32 = 128 bags)'],
    ['rackTurnDays', 'Equipment', 'Clean and dry a rack before refilling', 'days', 1, 'Assumption'],
    // biology, per variety (oy = oyster, lm = lion's mane)
    ['oy.lcDays', 'Oyster', 'Liquid culture ready', 'days', 10, 'Typical 7-14'],
    ['oy.grainDays', 'Oyster', 'Grain colonisation (2 kg bag)', 'days', 14, 'Typical 10-21'],
    ['oy.incDays', 'Oyster', 'Incubation of grow bags', 'days', 14, 'Owner: ~2 weeks; typical 10-21'],
    ['oy.toFlush1', 'Oyster', 'Into the fruiting room → first flush', 'days', 7, 'Typical 5-10'],
    ['oy.betweenFlush', 'Oyster', 'First flush → second flush', 'days', 10, 'Typical 7-14'],
    ['oy.afterFlush2', 'Oyster', 'Second flush → bags out', 'days', 2, 'Assumption'],
    ['oy.flushDays', 'Oyster', 'Days a flush is picked over', 'days', 3, 'Assumption'],
    ['oy.be', 'Oyster', 'Biological efficiency, both flushes', '%', 80, 'Typical 50-100 % (fresh kg per dry kg)'],
    ['oy.beCv', 'Oyster', 'Batch-to-batch yield variation (1 sd)', '%', 15, 'Assumption'],
    ['oy.flush1Share', 'Oyster', 'Share of the yield in the first flush', '%', 65, 'production_planning.md'],
    ['oy.spawnRate', 'Oyster', 'Spawn rate (grain ÷ wet substrate)', '%', 10, 'Extension 5-10 %; ≥ 10 % when starting'],
    ['oy.grainContam', 'Oyster', 'Grain bags lost to contamination', '%', 5, 'Assumption'],
    ['oy.growContam', 'Oyster', 'Grow bags lost to contamination', '%', 8, 'Assumption (steamed Master\'s Mix)'],
    ['oy.shelfDays', 'Oyster', 'Shelf life (fridge)', 'days', 6, 'Typical 5-7'],
    ['oy.price', 'Oyster', 'Price', '$/kg', 25, 'production_planning.md'],
    ['lm.lcDays', "Lion's mane", 'Liquid culture ready', 'days', 10, 'Typical 7-14'],
    ['lm.grainDays', "Lion's mane", 'Grain colonisation (2 kg bag)', 'days', 21, 'Typical 14-28'],
    ['lm.incDays', "Lion's mane", 'Incubation of grow bags', 'days', 21, 'Typical 14-28 (slower)'],
    ['lm.toFlush1', "Lion's mane", 'Into the fruiting room → first flush', 'days', 12, 'Typical 10-14'],
    ['lm.betweenFlush', "Lion's mane", 'First flush → second flush', 'days', 14, 'Typical 10-18'],
    ['lm.afterFlush2', "Lion's mane", 'Second flush → bags out', 'days', 2, 'Assumption'],
    ['lm.flushDays', "Lion's mane", 'Days a flush is picked over', 'days', 3, 'Assumption'],
    ['lm.be', "Lion's mane", 'Biological efficiency, both flushes', '%', 60, 'Typical 40-75 % on Master\'s Mix'],
    ['lm.beCv', "Lion's mane", 'Batch-to-batch yield variation (1 sd)', '%', 20, 'Assumption'],
    ['lm.flush1Share', "Lion's mane", 'Share of the yield in the first flush', '%', 65, 'Assumption'],
    ['lm.spawnRate', "Lion's mane", 'Spawn rate (grain ÷ wet substrate)', '%', 10, 'Assumption'],
    ['lm.grainContam', "Lion's mane", 'Grain bags lost to contamination', '%', 5, 'Assumption'],
    ['lm.growContam', "Lion's mane", 'Grow bags lost to contamination', '%', 12, 'Assumption: steam, not autoclave, is riskier for a slow grower'],
    ['lm.shelfDays', "Lion's mane", 'Shelf life (fridge)', 'days', 7, 'Typical 7-10'],
    ['lm.price', "Lion's mane", 'Price', '$/kg', 35, 'Assumption'],
    // substrate and materials
    ['substrateMoisture', 'Materials', "Master's Mix moisture (wet basis)", '%', 60, 'Typical 58-62 %'],
    ['sawdustShare', 'Materials', 'Hardwood sawdust share of the dry mix', '%', 50, "Master's Mix is 50/50"],
    ['soyShare', 'Materials', 'Soy hull share of the dry mix', '%', 50, "Master's Mix is 50/50"],
    ['grainMoisture', 'Materials', 'Hydrated grain moisture', '%', 50, 'Typical 45-55 %'],
    ['lcMlPerGrainBag', 'Materials', 'Liquid culture per grain bag', 'ml', 20, 'Typical 10-30 ml'],
    ['lcJarMl', 'Materials', 'Liquid culture per jar', 'ml', 400, 'Assumption'],
    ['sawdustSackKg', 'Materials', 'Hardwood sawdust/pellets per sack', 'kg', 15, 'Assumption: hardwood fuel pellets'],
    ['sawdustSackPrice', 'Materials', 'Price per sawdust sack', '$', 15, 'Assumption'],
    ['soySackKg', 'Materials', 'Soy hull pellets per sack', 'kg', 20, 'Assumption: stock-feed store'],
    ['soySackPrice', 'Materials', 'Price per soy hull sack', '$', 30, 'Assumption'],
    ['grainSackKg', 'Materials', 'Grain per sack (dry)', 'kg', 20, 'Assumption'],
    ['grainSackPrice', 'Materials', 'Price per grain sack', '$', 25, 'Assumption'],
    ['growBagPrice', 'Materials', 'Filter-patch grow bag', '$ each', 0.6, 'Assumption'],
    ['grainBagPrice', 'Materials', 'Filter-patch grain bag', '$ each', 0.5, 'Assumption'],
    ['lcJarPrice', 'Materials', 'Liquid culture media per jar', '$', 2, 'Assumption'],
    ['packPerKg', 'Materials', 'Packaging', '$/kg', 0.5, 'Assumption'],
    ['steamKwh', 'Materials', 'Energy per steam batch', 'kWh', 30, 'Assumption: boiler, 18 h'],
    ['cookerKwh', 'Materials', 'Energy per cooker cycle', 'kWh', 2, 'Assumption'],
    ['kwhPrice', 'Materials', 'Electricity', '$/kWh', 0.3, 'Assumption'],
    ['safetyStock', 'Materials', 'Extra stock to keep on hand', '%', 20, 'Assumption'],
    // labour
    ['hoursMon', 'Labour', 'Hours available Monday', 'h', 1, 'Owner'],
    ['hoursTue', 'Labour', 'Hours available Tuesday', 'h', 1, 'Owner'],
    ['hoursWed', 'Labour', 'Hours available Wednesday', 'h', 1, 'Owner'],
    ['hoursThu', 'Labour', 'Hours available Thursday', 'h', 1, 'Owner'],
    ['hoursFri', 'Labour', 'Hours available Friday', 'h', 6, 'Owner'],
    ['hoursSat', 'Labour', 'Hours available Saturday', 'h', 3, 'Owner'],
    ['hoursSun', 'Labour', 'Hours available Sunday', 'h', 3, 'Owner'],
    ['tLcJar', 'Labour', 'Make a liquid culture jar', 'min/jar', 20, 'Assumption'],
    ['tGrainPrep', 'Labour', 'Prepare a grain bag (rinse, simmer, drain, fill)', 'min/bag', 8, 'Assumption'],
    ['tCooker', 'Labour', 'Load, run and unload the cooker', 'min/cycle', 20, 'Assumption'],
    ['tGrainInoc', 'Labour', 'Inoculate a grain bag', 'min/bag', 3, 'Assumption'],
    ['tGrainShake', 'Labour', 'Shake a grain bag', 'min/bag', 1, 'Assumption'],
    ['tMixBag', 'Labour', 'Mix and fill a grow bag', 'min/bag', 3, 'Assumption'],
    ['tSteam', 'Labour', 'Load and start the steamer', 'min/batch', 30, 'Assumption'],
    ['tUnload', 'Labour', 'Unload the steamer onto the rack', 'min/batch', 20, 'Assumption'],
    ['tInoc', 'Labour', 'Inoculate a grow bag', 'min/bag', 2, 'Assumption'],
    ['tMove', 'Labour', 'Roll a rack into the fruiting room and cut the bags', 'min/rack', 30, 'Assumption'],
    ['tHarvest', 'Labour', 'Harvest', 'min/kg', 8, 'Assumption'],
    ['tPack', 'Labour', 'Weigh and pack', 'min/kg', 4, 'Assumption'],
    ['tClean', 'Labour', 'Empty and clean a rack', 'min/rack', 60, 'Assumption'],
    ['tPickup', 'Labour', 'Pickup day (customers)', 'min/day', 45, 'Assumption'],
    ['tWeekly', 'Labour', 'Weekly cleaning, checks and admin (on the first steaming day)', 'min/week', 90, 'Assumption'],
    // the room climate model, driven by the racks in the fruiting room (tools/flow/farm_link.js)
    ['startMonth', 'Room climate', 'Month of week 0 (1 Jan … 12 Dec)', 'month', 1, 'Wet season Nov-Apr, dry May-Oct'],
    ['bagHeatScale', 'Room climate', "Bag heat factor: a 5 kg bag's heat and CO₂ vs the model's 5 W bag (1 W/kg)", '×', 1, 'Unknown until measured: the bag heat test (sop_bag_heat_test.md)'],
    ['respSettle', 'Room climate', 'Respiration: rack just moved in', '×', 1, 'Assumption'],
    ['respPinning', 'Room climate', 'Respiration: pinning (days before a flush)', '×', 1.6, 'Assumption; the pinning-surge scenario uses ×2'],
    ['respFlush', 'Room climate', 'Respiration: flush being picked', '×', 1.3, 'Assumption'],
    ['respRest', 'Room climate', 'Respiration: resting between flushes', '×', 0.8, 'Assumption'],
    ['respSpent', 'Room climate', 'Respiration: after the second flush', '×', 0.5, 'Assumption'],
    ['pinDays', 'Room climate', 'Pinning days before each flush', 'days', 3, 'Assumption'],
    ['harvestHour', 'Room climate', 'Picking time', 'h of day', 7, 'Assumption'],
    ['doorMinPerKg', 'Room climate', 'Door open while picking', 'min/kg', 1, 'Assumption'],
    ['doorMaxMin', 'Room climate', 'Longest door opening per picking', 'min', 15, 'Under the 20-min door rule'],
    ['moveDoorMin', 'Room climate', 'Door open to roll a rack in or out', 'min', 10, 'Assumption'],
    ['yieldLossPerHour', 'Room climate', 'Flush yield lost per hour off target while it pins and grows', '%/h', 1, 'Assumption: hours more than 2 °C over target or CO₂ ≥ 1000 ppm; RH outside 85-95 % counts half; cool hours are not counted'],
    ['yieldLossMax', 'Room climate', 'Most a flush can lose to the climate', '%', 50, 'Assumption'],
  ];
  const TASKS = { lc: 'Liquid culture', grain: 'Grain spawn', substrate: 'Substrate and steaming', inoc: 'Inoculating grow bags',
    move: 'Moving racks', harvest: 'Harvest and packing', clean: 'Emptying and cleaning', sales: 'Pickups', weekly: 'Weekly cleaning and admin' };

  // Allowed range of every parameter: [min, max, whole numbers only]. Set by unit, then a few per key.
  // Values outside it are pulled back in by sanitize(), so a typo can't hang or break the page
  // (0 bags per cooker cycle used to loop forever; 0 weeks crashed; 100 % moisture gave $ trillions per kg).
  const BIG = 1e6;
  const BY_UNIT = {
    weeks: [1, 520, true], week: [0, 520, true], 'kg/week': [0, 100000, false], '%': [0, 100, false], bags: [1, 10000, true],
    runs: [0, 2000, true], kg: [0.1, 1000, false], h: [0, 24, false], racks: [1, 100, true], days: [0, 365, true],
    ml: [1, 10000, false], month: [1, 12, true], '×': [0, 20, false], 'h of day': [0, 22, false], '%/h': [0, 100, false],
    min: [0, 1440, false], '$/kWh': [0, 100, false], kWh: [0, 10000, false],
  };
  const BY_KEY = {
    weeks: [1, 520, true], rampWeeks: [0, 520, true], cookerHours: [0.25, 24, false], cookerDayHours: [0.25, 24, false],
    steamHours: [0, 240, false], coolHours: [0, 240, false], growBagKg: [0.5, 50, false], grainBagKg: [0.1, 20, false],
    sawdustSackKg: [1, 1000, false], soySackKg: [1, 1000, false], grainSackKg: [1, 1000, false], lcJarMl: [10, 10000, false],
    substrateMoisture: [0, 95, false], grainMoisture: [0, 95, false], safetyStock: [0, 500, false],
    pinDays: [0, 30, true], doorMaxMin: [0, 120, false], moveDoorMin: [0, 120, false],
  };
  const BY_SUFFIX = { flushDays: [1, 30, true], spawnRate: [1, 100, false], be: [0, 300, false], grainContam: [0, 99, false], growContam: [0, 99, false] };
  function limitsOf(key, unit) {
    const suffix = key.includes('.') ? key.split('.')[1] : null;
    if (BY_KEY[key]) return BY_KEY[key];
    if (suffix && BY_SUFFIX[suffix]) return BY_SUFFIX[suffix];
    if (BY_UNIT[unit]) return BY_UNIT[unit];
    if (/^min\//.test(unit)) return [0, 10000, false];       // task times
    if (/^\$/.test(unit)) return [0, BIG, false];             // prices
    return null;                                              // text (weekday lists)
  }
  const LIMITS = Object.fromEntries(P.map(([key, , , unit]) => [key, limitsOf(key, unit)]));

  const defaults = () => Object.fromEntries(P.map(p => [p[0], p[4]]));
  const meta = () => P.map(([key, group, label, unit, def, note]) => {
    const l = LIMITS[key];
    return { key, group, label, unit, def, note, min: l ? l[0] : null, max: l ? l[1] : null, int: l ? l[2] : false };
  });
  // weekdays 0 (Mon) … 6 (Sun): whole numbers only, no repeats, in order
  const listOf = v => [...new Set(String(v == null ? '' : v).split(/[ ,;]+/).filter(s => s !== '').map(Number)
    .filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort((a, b) => a - b);

  // One clean parameter set from anything (saved values, an imported file, a shared link): only known keys,
  // each converted to the type of its default and kept inside its range; bad or missing values -> default.
  function sanitize(params) {
    const d = defaults(), src = params && typeof params === 'object' ? params : {}, out = {};
    // older saves had "most cooker cycles in a day": turn it into cooker hours a day
    const legacy = Object.assign({}, src);
    if (legacy.cookerDayHours == null && legacy.cookerMaxPerDay != null) legacy.cookerDayHours = Number(legacy.cookerMaxPerDay) * Number(legacy.cookerHours != null ? legacy.cookerHours : d.cookerHours);
    for (const k in d) {
      const def = d[k], raw = legacy[k];
      if (typeof def === 'string') { out[k] = raw == null ? def : listOf(raw).join(','); continue; }
      let v = raw == null || raw === '' ? NaN : Number(raw);
      if (!isFinite(v)) { out[k] = def; continue; }
      const l = LIMITS[k];
      if (l) { if (l[2]) v = Math.round(v); v = Math.min(l[1], Math.max(l[0], v)); }
      out[k] = v;
    }
    return out;
  }

  // ---------------------------------------------------------------- helpers
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const binom = (n, p, r) => { let k = 0; for (let i = 0; i < n; i++) if (r() < p) k++; return k; };
  const normal = r => { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const V = (p, v, k) => p[v + '.' + k];
  const steamDays = p => Math.ceil((p.steamHours + p.coolHours) / 24);            // steam day -> inoculation day
  const cyclesPerDay = p => Math.max(1, Math.floor(p.cookerDayHours / p.cookerHours + 1e-9));   // at least one a day

  // derived figures for one variety
  function perBag(p, v) {
    const dryKg = p.growBagKg * (1 - p.substrateMoisture / 100);
    const spawnKg = p.growBagKg * V(p, v, 'spawnRate') / 100;
    const kgPerBag = dryKg * V(p, v, 'be') / 100;                        // per bag that survives
    const kgPerBagMade = kgPerBag * (1 - V(p, v, 'growContam') / 100);   // per bag inoculated
    const growPerGrain = p.grainBagKg / spawnKg;                          // grow bags one grain bag inoculates
    // a rack is filled on the steaming day and is free again after it is cleaned
    const daysInRack = steamDays(p) + V(p, v, 'incDays') + V(p, v, 'toFlush1') + V(p, v, 'betweenFlush') + V(p, v, 'flushDays') + V(p, v, 'afterFlush2') + p.rackTurnDays;
    const daysInRoom = V(p, v, 'toFlush1') + V(p, v, 'betweenFlush') + V(p, v, 'flushDays') + V(p, v, 'afterFlush2');
    return { dryKg, spawnKg, kgPerBag, kgPerBagMade, growPerGrain, daysInRack, daysInRoom };
  }

  // A rack can only be refilled on a steaming day: the average days from one fill to the next, given the
  // days it is busy and the steaming weekdays (e.g. 38 busy days with Friday steaming -> 42 days).
  function rackCycle(p, busy) {
    const days = listOf(p.batchWeekdays);
    if (!days.length) return Infinity;
    let sum = 0;
    for (const s of days) { let d = s + busy; while (!days.includes(((d % 7) + 7) % 7)) d++; sum += d - s; }
    return sum / days.length;
  }

  // ---------------------------------------------------------------- capacity by resource (steady state, kg/week)
  function capacity(p) {
    const lionShare = p.shareLion / 100, mix = [['oy', 1 - lionShare], ['lm', lionShare]].filter(x => x[1] > 0);
    const avg = f => mix.reduce((s, [v, w]) => s + w * f(perBag(p, v), v), 0);
    const kgPerBagMade = avg(b => b.kgPerBagMade);
    const bagsPerRack = Math.min(p.bagsPerRack, p.steamBags);
    const rackDays = rackCycle(p, Math.round(avg(b => b.daysInRack))), roomDays = avg(b => b.daysInRoom);
    const batchDays = listOf(p.batchWeekdays).length, perDay = cyclesPerDay(p);
    // labour minutes per bag made and per kg
    const grainPerBag = avg((b, v) => 1 / b.growPerGrain * (1 + V(p, v, 'grainContam') / 100));
    const minPerBag = p.tMixBag + p.tInoc + p.tSteam / bagsPerRack + p.tUnload / bagsPerRack + p.tMove / bagsPerRack + p.tClean / bagsPerRack
      + grainPerBag * (p.tGrainPrep + p.tGrainInoc + p.tGrainShake + p.tCooker / p.cookerBags + p.tLcJar * p.lcMlPerGrainBag / p.lcJarMl);
    const minPerKg = minPerBag / kgPerBagMade + p.tHarvest + p.tPack;
    const fixedMin = (batchDays ? p.tWeekly : 0) + p.tPickup * listOf(p.pickupWeekdays).length;
    const availMin = 60 * ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].reduce((s, d) => s + Number(p['hours' + d]), 0);
    const kg = bags => bags * kgPerBagMade;
    return {
      kgPerBagMade, minPerBag, minPerKg, availHours: availMin / 60,
      rows: [
        { key: 'racks', label: `Racks (${p.racks} × ${bagsPerRack} bags, ${isFinite(rackDays) ? `~${(rackDays / 7).toFixed(1)} weeks each, steaming day to steaming day` : 'no steaming days'})`, kg: isFinite(rackDays) ? kg(p.racks * bagsPerRack / (rackDays / 7)) : 0 },
        { key: 'room', label: `Fruiting room (${p.fruitingRacks} racks, ~${(roomDays / 7).toFixed(1)} weeks each)`, kg: kg(p.fruitingRacks * bagsPerRack / (roomDays / 7)) },
        { key: 'steam', label: `Steamer (${batchDays} batch day${batchDays === 1 ? '' : 's'} a week, ${bagsPerRack} bags per rack)`, kg: kg(batchDays * bagsPerRack) },
        { key: 'cooker', label: `Pressure cooker (${perDay} cycle${perDay > 1 ? 's' : ''} a day × ${p.cookerBags} grain bags)`, kg: kg(7 * perDay * p.cookerBags / grainPerBag) },
        { key: 'labour', label: `Your hours (${(availMin / 60).toFixed(0)} h a week, ~${minPerKg.toFixed(0)} min per kg)`, kg: Math.max(0, (availMin - fixedMin) / minPerKg) },
      ],
    };
  }

  // ---------------------------------------------------------------- planning (expected values)
  const demandOn = (p, week) => week < p.rampStartWeek ? p.demandStart
    : p.demandStart + (p.demandTarget - p.demandStart) * Math.min(1, (week - p.rampStartWeek) / Math.max(1, p.rampWeeks));

  function plan(p) {
    const days = p.weeks * 7, batchDays = listOf(p.batchWeekdays), lion = p.shareLion / 100;
    const rackFree = new Array(p.racks).fill(-1e9);       // day each rack is free again
    const room = [];                                       // [dMove, dOut) intervals in the fruiting room
    const roomOk = (a, b) => { for (let d = a; d < b; d++) if (room.filter(([x, y]) => x <= d && d < y).length >= p.fruitingRacks) return false; return true; };
    const batches = [], blocked = { racks: 0, room: 0 };
    let owed = 0, last = null, madeOy = 0, madeLm = 0;
    for (let d = 0; d < days; d++) {
      if (!batchDays.includes(d % 7)) continue;
      // which variety is behind its share
      const v = lion > 0 && (madeLm + madeOy === 0 ? lion >= 0.5 : madeLm / (madeLm + madeOy) < lion) ? 'lm' : 'oy';
      const b = perBag(p, v);
      const dInoc = d + steamDays(p);
      const dMove = dInoc + V(p, v, 'incDays');
      const dHarvest = dMove + V(p, v, 'toFlush1') + 1;
      // an empty farm starts from scratch: the liquid culture and the grain for this batch must fit after day 0
      if (dInoc - V(p, v, 'grainDays') - V(p, v, 'lcDays') - 1 < 0) continue;
      // bags owed: demand at harvest time, per day since the last batch day
      const gap = last == null ? 7 : d - last; last = d;
      owed += demandOn(p, Math.floor(dHarvest / 7)) / b.kgPerBagMade * gap / 7;
      if (owed < p.minBatchBags) continue;
      const dOut = dMove + V(p, v, 'toFlush1') + V(p, v, 'betweenFlush') + V(p, v, 'flushDays') + V(p, v, 'afterFlush2');
      const dFree = dOut + p.rackTurnDays;
      const rack = rackFree.findIndex(f => f <= d);
      if (rack < 0) { blocked.racks++; continue; }
      if (!roomOk(dMove, dOut)) { blocked.room++; continue; }
      const bags = Math.min(Math.ceil(owed), p.bagsPerRack, p.steamBags);
      owed = Math.max(0, owed - bags);
      rackFree[rack] = dFree; room.push([dMove, dOut]);
      const grainBags = Math.ceil(bags / b.growPerGrain * (1 + V(p, v, 'grainContam') / 100));
      const dGrainInoc = dInoc - V(p, v, 'grainDays');
      batches.push({ id: batches.length + 1, v, rack: rack + 1, bags, grainBags, dSteam: d, dInoc, dMove, dOut, dFree, dGrainInoc,
        dLc: dGrainInoc - V(p, v, 'lcDays'), dFlush1: dMove + V(p, v, 'toFlush1'), dFlush2: dMove + V(p, v, 'toFlush1') + V(p, v, 'betweenFlush') });
      if (v === 'lm') madeLm += bags; else madeOy += bags;
    }
    return { batches, blocked };
  }

  // Cooker days for a batch: [{ day, cycles, bags }], last cycles on the day before the grain is inoculated
  function cookerDays(p, b) {
    const per = cyclesPerDay(p), cycles = Math.ceil(b.grainBags / p.cookerBags), out = [];
    for (let c = 0; c < cycles; c++) {
      const day = b.dGrainInoc - 1 - Math.floor(c / per), bags = Math.min(p.cookerBags, b.grainBags - c * p.cookerBags);
      const x = out.find(o => o.day === day);
      if (x) { x.cycles++; x.bags += bags; } else out.push({ day, cycles: 1, bags });
    }
    return out.sort((a, b2) => a.day - b2.day);
  }

  // ---------------------------------------------------------------- one run (random or expected)
  function simulate(p, batches, r) {
    const days = p.weeks * 7, D = [];
    for (let d = 0; d < days; d++) D.push({ d, min: {}, kg: { oy: 0, lm: 0 }, grain: 0, inc: 0, fruit: 0, racksInc: 0, racksRoom: 0, cooker: 0, steam: 0, varieties: new Set(), use: {} });
    const add = (d, task, m) => { if (d >= 0 && d < days) D[d].min[task] = (D[d].min[task] || 0) + m; };
    const use = (d, k, q) => { if (d >= 0 && d < days) D[d].use[k] = (D[d].use[k] || 0) + q; };
    const out = [];
    for (const b of batches) {
      const v = b.v, pb = perBag(p, v);
      // grain: losses, then how many grow bags the good grain can inoculate
      const grainLost = r ? binom(b.grainBags, V(p, v, 'grainContam') / 100, r) : b.grainBags * V(p, v, 'grainContam') / 100;
      const bags = Math.min(b.bags, Math.floor((b.grainBags - grainLost) * pb.growPerGrain + 1e-9));
      const lost = r ? binom(bags, V(p, v, 'growContam') / 100, r) : bags * V(p, v, 'growContam') / 100;
      const good = bags - lost;
      const be = Math.max(0, V(p, v, 'be') * (r ? 1 + V(p, v, 'beCv') / 100 * normal(r) : 1)) / 100;
      const kg = good * pb.dryKg * be, f1 = V(p, v, 'flush1Share') / 100, fd = V(p, v, 'flushDays');
      out.push({ ...b, bagsMade: bags, lost, good, kg });
      // labour and equipment, day by day
      const jars = Math.ceil(b.grainBags * p.lcMlPerGrainBag / p.lcJarMl);
      add(b.dLc, 'lc', jars * p.tLcJar); use(b.dLc, 'lcJars', jars);
      // grain is prepared and cooked on the day of its cooker cycle (extra cycles spill to the days before)
      for (const c of cookerDays(p, b)) {
        add(c.day, 'grain', c.cycles * p.tCooker + c.bags * p.tGrainPrep); if (c.day >= 0 && c.day < days) D[c.day].cooker += c.cycles;
        use(c.day, 'grainKg', c.bags * p.grainBagKg * (1 - p.grainMoisture / 100)); use(c.day, 'grainBags', c.bags);
      }
      add(b.dGrainInoc, 'grain', b.grainBags * p.tGrainInoc);
      add(b.dGrainInoc + Math.round(V(p, v, 'grainDays') / 3), 'grain', b.grainBags * p.tGrainShake);
      add(b.dSteam, 'substrate', bags * p.tMixBag + p.tSteam); if (b.dSteam < days) D[b.dSteam].steam++;
      use(b.dSteam, 'sawdustKg', bags * pb.dryKg * p.sawdustShare / 100); use(b.dSteam, 'soyKg', bags * pb.dryKg * p.soyShare / 100); use(b.dSteam, 'growBags', bags);
      add(b.dInoc, 'inoc', p.tUnload + bags * p.tInoc);
      add(b.dMove, 'move', p.tMove);
      add(b.dOut, 'clean', p.tClean);
      for (let i = 0; i < fd; i++) {
        const k1 = kg * f1 / fd, k2 = kg * (1 - f1) / fd;
        if (b.dFlush1 + i < days) { D[b.dFlush1 + i].kg[v] += k1; add(b.dFlush1 + i, 'harvest', k1 * (p.tHarvest + p.tPack)); }
        if (b.dFlush2 + i < days) { D[b.dFlush2 + i].kg[v] += k2; add(b.dFlush2 + i, 'harvest', k2 * (p.tHarvest + p.tPack)); }
      }
      for (let d = Math.max(0, b.dGrainInoc); d < Math.min(days, b.dInoc); d++) D[d].grain += b.grainBags - grainLost;
      for (let d = Math.max(0, b.dInoc); d < Math.min(days, b.dMove); d++) { D[d].inc += good; D[d].racksInc++; }
      for (let d = Math.max(0, b.dMove); d < Math.min(days, b.dOut); d++) { D[d].fruit += good; D[d].racksRoom++; D[d].varieties.add(v); }
    }
    // weekly fixed work, pickups and sales (FIFO, with shelf life)
    const pickups = listOf(p.pickupWeekdays), lots = [], adminDay = listOf(p.batchWeekdays)[0];
    let sold = 0, waste = 0;
    for (let d = 0; d < days; d++) {
      if (d % 7 === adminDay) add(d, 'weekly', p.tWeekly);      // on the first steaming day of the week
      for (const v of ['oy', 'lm']) if (D[d].kg[v] > 0) lots.push({ v, kg: D[d].kg[v], exp: d + V(p, v, 'shelfDays') });
      D[d].sold = 0; D[d].waste = 0;
      for (const l of lots) if (l.kg > 0 && l.exp < d) { D[d].waste += l.kg; l.kg = 0; }
      if (pickups.includes(d % 7)) {
        add(d, 'sales', p.tPickup);
        let want = demandOn(p, Math.floor(d / 7)) / (pickups.length || 1);
        for (const l of lots) { if (want <= 0) break; const q = Math.min(want, l.kg); l.kg -= q; want -= q; D[d].sold += q; }
      }
      sold += D[d].sold; waste += D[d].waste;
    }
    return { D, batches: out, sold, waste };
  }

  // ---------------------------------------------------------------- weekly roll-up, materials, money
  const HOURS = p => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => Number(p['hours' + d]));
  function weekly(p, run) {
    const W = [], hrs = HOURS(p);
    for (let w = 0; w < p.weeks; w++) {
      const ds = run.D.slice(w * 7, w * 7 + 7), task = {};
      let overDays = 0;
      for (const x of ds) {
        let m = 0; for (const [k, v] of Object.entries(x.min)) { task[k] = (task[k] || 0) + v / 60; m += v; }
        if (m / 60 > hrs[x.d % 7] + 1e-9) overDays++;
      }
      const sum = f => ds.reduce((s, x) => s + f(x), 0), max = f => Math.max(...ds.map(f));
      const pk = ds.reduce((a, x) => (x.racksInc + x.racksRoom > a.racksInc + a.racksRoom ? x : a), ds[0]);
      W.push({ w, demand: demandOn(p, w), oy: sum(x => x.kg.oy), lm: sum(x => x.kg.lm), sold: sum(x => x.sold), waste: sum(x => x.waste),
        task, hours: Object.values(task).reduce((a, b) => a + b, 0), avail: hrs.reduce((a, b) => a + b, 0), overDays,
        grain: max(x => x.grain), inc: max(x => x.inc), fruit: max(x => x.fruit), racksInc: max(x => x.racksInc), racksRoom: max(x => x.racksRoom),
        // racks in use: the busiest day (incubation + room on the same day), and how that day splits
        racks: pk.racksInc + pk.racksRoom, peakInc: pk.racksInc, peakRoom: pk.racksRoom,
        cooker: sum(x => x.cooker), steam: sum(x => x.steam), mixed: ds.filter(x => x.varieties.size > 1).length });
    }
    return W;
  }

  // Purchases, month by month (4-week blocks): buy whole sacks/packs to cover the month plus safety stock
  function materials(p, run) {
    const items = [
      ['sawdustKg', 'Hardwood sawdust / pellets', 'sack', p.sawdustSackKg, p.sawdustSackPrice],
      ['soyKg', 'Soy hull pellets', 'sack', p.soySackKg, p.soySackPrice],
      ['grainKg', 'Grain (dry)', 'sack', p.grainSackKg, p.grainSackPrice],
      ['growBags', 'Filter-patch grow bags', 'bag', 1, p.growBagPrice],
      ['grainBags', 'Filter-patch grain bags', 'bag', 1, p.grainBagPrice],
      ['lcJars', 'Liquid culture jars (media)', 'jar', 1, p.lcJarPrice],
    ];
    const months = [], stock = Object.fromEntries(items.map(i => [i[0], 0]));
    const blocks = Math.ceil(p.weeks / 4);
    for (let m = 0; m < blocks; m++) {
      const ds = run.D.slice(m * 28, m * 28 + 28);
      const row = { m, from: m * 4, items: [], cost: 0 };
      for (const [k, label, unit, size, price] of items) {
        const need = ds.reduce((s, x) => s + (x.use[k] || 0), 0);
        const want = need * (1 + p.safetyStock / 100);
        const buy = Math.max(0, Math.ceil((want - stock[k]) / size - 1e-9));
        stock[k] += buy * size - need;
        row.items.push({ k, label, unit, need, buy, size, cost: buy * price });
        row.cost += buy * price;
      }
      const steam = ds.reduce((s, x) => s + x.steam, 0), cook = ds.reduce((s, x) => s + x.cooker, 0);
      row.energyKwh = steam * p.steamKwh + cook * p.cookerKwh;
      row.cost += row.energyKwh * p.kwhPrice;
      months.push(row);
    }
    return months;
  }

  // What one batch uses, in $: grow bags, substrate, grain, liquid culture, steam and cooker energy
  function batchCost(p, b) {
    const pb = perBag(p, b.v), bags = b.bagsMade != null ? b.bagsMade : b.bags;
    const substrate = pb.dryKg * (p.sawdustShare / 100 * p.sawdustSackPrice / p.sawdustSackKg + p.soyShare / 100 * p.soySackPrice / p.soySackKg);
    const grain = p.grainBagKg * (1 - p.grainMoisture / 100) * p.grainSackPrice / p.grainSackKg + p.grainBagPrice;
    const jars = Math.ceil(b.grainBags * p.lcMlPerGrainBag / p.lcJarMl), cycles = Math.ceil(b.grainBags / p.cookerBags);
    return bags * (substrate + p.growBagPrice) + b.grainBags * grain + jars * p.lcJarPrice + (p.steamKwh + cycles * p.cookerKwh) * p.kwhPrice;
  }

  function summarize(p, run, W, months) {
    const last = W.slice(-12), avg = f => last.reduce((s, x) => s + f(x), 0) / Math.max(1, last.length);
    const first = W.findIndex(x => x.oy + x.lm > 0);
    let reach = -1;
    for (let i = 0; i + 3 < W.length; i++) if ([0, 1, 2, 3].every(j => W[i + j].oy + W[i + j].lm >= 0.95 * W[i + j].demand && W[i + j].demand > 0)) { reach = i; break; }
    const kgTotal = W.reduce((s, x) => s + x.oy + x.lm, 0), soldTotal = W.reduce((s, x) => s + x.sold, 0);
    const priceOf = v => V(p, v, 'price');
    const oyKg = W.reduce((s, x) => s + x.oy, 0), lmKg = W.reduce((s, x) => s + x.lm, 0);
    const avgPrice = (oyKg * priceOf('oy') + lmKg * priceOf('lm')) / Math.max(1e-9, oyKg + lmKg);
    // Cost per kg in the steady state: the batches whose first flush falls in the same last-12-weeks window
    // as the steady output; what each one used (materials at the sack price per kg, energy) ÷ the kg it
    // gives, plus packaging. Totals over the whole plan would also count batches still growing when the
    // plan ends and the leftover safety stock, and read about 15 % high.
    const from = (W.length - last.length) * 7, to = W.length * 7;
    const inWin = (run.batches || []).filter(b => b.dFlush1 >= from && b.dFlush1 < to);
    const winCost = inWin.reduce((s, b) => s + batchCost(p, b), 0), winKg = inWin.reduce((s, b) => s + b.kg, 0);
    return {
      steadyKg: avg(x => x.oy + x.lm), steadyDemand: avg(x => x.demand), steadySold: avg(x => x.sold), steadyWaste: avg(x => x.waste),
      steadyHours: avg(x => x.hours), availHours: W[0] ? W[0].avail : 0, overDaysPerWeek: avg(x => x.overDays),
      firstHarvestWeek: first, reachWeek: reach, kgTotal, soldTotal, wasteTotal: W.reduce((s, x) => s + x.waste, 0),
      revenue: soldTotal * avgPrice, costPerKg: winKg > 1e-6 ? winCost / winKg + p.packPerKg : NaN, costBatches: inWin.length, mixedDays: W.reduce((s, x) => s + x.mixed, 0),
      maxRacks: Math.max(0, ...W.map(x => x.racks)), maxRoom: Math.max(0, ...W.map(x => x.racksRoom)),
    };
  }

  // ---------------------------------------------------------------- everything
  function runAll(params, opts) {
    const p = sanitize(params);
    const o = Object.assign({ seed: 1, runs: p.runs }, opts || {});
    const pl = plan(p);
    const exp = simulate(p, pl.batches, null);
    const W = weekly(p, exp), months = materials(p, exp), summary = summarize(p, exp, W, months);
    // Monte Carlo: weekly kg range
    const runs = Math.min(2000, Math.max(0, Math.floor(Number(o.runs) || 0))), weeksKg = [], steady = [];
    const r = rng(o.seed);
    for (let i = 0; i < runs; i++) {
      const s = simulate(p, pl.batches, r), w = weekly(p, s);
      weeksKg.push(w.map(x => x.oy + x.lm)); steady.push(summarize(p, s, w, []).steadyKg);
    }
    const pct = (a, q) => { if (!a.length) return NaN; const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(q * b.length))]; };
    const band = W.map((_, w) => ({ p10: pct(weeksKg.map(k => k[w]), 0.1), p50: pct(weeksKg.map(k => k[w]), 0.5), p90: pct(weeksKg.map(k => k[w]), 0.9) }));
    const warnings = [];
    if (!listOf(p.batchWeekdays).length) warnings.push('No steaming days: nothing is started. Enter weekdays as numbers 0 (Mon) to 6 (Sun), e.g. 4 for Friday.');
    if (!listOf(p.pickupWeekdays).length) warnings.push('No pickup days: nothing is sold. Enter weekdays as numbers 0 (Mon) to 6 (Sun), e.g. 5 for Saturday.');
    return { p, plan: pl, expected: exp, weeks: W, months, summary, capacity: capacity(p), band, warnings,
      steadyRange: { p10: pct(steady, 0.1), p50: pct(steady, 0.5), p90: pct(steady, 0.9) } };
  }

  const API = { PARAMS: P, TASKS, LIMITS, defaults, meta, sanitize, perBag, capacity, rackCycle, cookerDays, cyclesPerDay, batchCost, plan, simulate, weekly, materials, runAll, demandOn, listOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.FlowModel = API;
})(typeof window !== 'undefined' ? window : this);
