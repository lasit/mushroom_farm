/* Scenario runner for the climate simulation (tools/model/climate_sim.js).
   Plays a 24-hour day with events (doors, faults, power cuts, sensor failures...) and records every 5 minutes.
   Works in the browser (window.Scenarios, after climate_sim.js) and in Node (require, after setting global.window).
   The rules being tested are in docs/control_sequences.md. Simplified physics: compare scenarios, don't read
   the numbers as exact predictions. */
(function () {
  const Sim = window.ClimateSim;

  // Outside conditions over a day. Wet season: 27-33 °C, dew point ~24-25 °C. Dry season: 20-32 °C, dew point 12 °C.
  // Coolest at 06:00, hottest at 15:00. hot = extra °C (heatwave).
  function weather(season, hour, hot) {
    const c = Math.cos(2 * Math.PI * (hour - 15) / 24);
    if (season === 'dry') return { T: 26 + 6 * c + hot, dp: 12 };
    return { T: 30 + 3 * c + hot, dp: Math.min(24.5 + 0.5 * c, 30 + 3 * c + hot - 1) };
  }

  const SCENARIOS = [
    { id: 'normal', group: 'Everyday', title: 'Normal day', what: 'Nothing happens. The baseline every other scenario is compared with.', events: [] },
    { id: 'harvest', group: 'Everyday', title: 'Harvest: door open twice', what: 'Fruiting room door open 07:00-07:15 and 16:00-16:10.',
      events: [[7, { door: true }], [7.25, { door: false }], [16, { door: true }], [16 + 10 / 60, { door: false }]] },
    { id: 'pinning', group: 'Everyday', title: 'CO₂ surge: pinning peak', what: 'Bag respiration (CO₂ and heat) doubles from 08:00 to 20:00, as it can around pinning.',
      events: [[8, { bagsX: 2 }], [20, { bagsX: 1 }]] },
    { id: 'lowload', group: 'Everyday', title: 'CO₂ low: few bags', what: 'Only 20 bags fruiting all day: little CO₂, so the fans sit near their minimum.', bags: 20, events: [] },
    { id: 'hotday', group: 'Weather', title: 'Heatwave', what: 'Outside 4 °C hotter than usual all day, same humidity.', hot: 4, events: [] },
    { id: 'doorleft', group: 'People', title: 'Fruiting door left open', what: 'Fruiting room door left open 10:00-10:30.',
      events: [[10, { door: true }], [10.5, { door: false }]] },
    { id: 'doorwire', group: 'People', title: 'Door switch wire breaks', what: 'The fruiting door switch reads open from 10:00 (broken wire or misaligned magnet). After 20 minutes the controller alarms and returns the fans and fog to normal control.',
      events: [[10, { door: true, doorFake: true }]], noEnd: true },
    { id: 'predoor', group: 'People', title: 'Pre-con door open', what: 'Pre-con door open 09:00-09:20 (tank and filter check).',
      events: [[9, { pdoor: true }], [9 + 20 / 60, { pdoor: false }]] },
    { id: 'splitfail', group: 'Equipment', title: 'Split fails', what: 'The split stops at 14:00 and is fixed at 20:00.',
      events: [[14, { fault: true }], [20, { fault: false }]] },
    { id: 'supplyfail', group: 'Equipment', title: 'Supply fan fails', what: 'Supply fan stops 10:00-16:00. The exhaust pulls warm shed air in through leaks and the stopped fan.',
      events: [[10, { supplyFail: true }], [16, { supplyFail: false }]] },
    { id: 'exhaustfail', group: 'Equipment', title: 'Exhaust fan fails', what: 'Exhaust fan stops 10:00-16:00. Only the supply moves air; the room goes slightly positive.',
      events: [[10, { exhaustFail: true }], [16, { exhaustFail: false }]] },
    { id: 'supplyfaillow', group: 'Equipment', title: 'Supply fan fails at the baseline', what: 'Only 20 bags, so the fans sit near 12 %, where the pressure switches can\'t see them. The supply fan stops at 02:00 and is fixed at 08:00. The next hourly proving bump (exhaust 40 %, supply ~31 % for 90 s) finds it.', bags: 20,
      events: [[2, { supplyFail: true }], [8, { supplyFail: false }]] },
    { id: 'filterclog', group: 'Equipment', title: 'Intake filter half blocked', what: 'A loaded F7 filter cuts the supply airflow by half all day; the difference leaks in as shed air.', set: { filterClog: 0.5 }, events: [] },
    { id: 'tankempty', group: 'Equipment', title: 'Fog tank empty', what: 'Mains water off: the tank runs low at 11:00 and is refilled at 17:00.',
      events: [[11, { tankEmpty: true }], [17, { tankEmpty: false }]] },
    { id: 'leak', group: 'Equipment', title: 'Water leak', what: 'The leak float trips at 11:00 and is cleared at 14:00. Fog stops while it is tripped.',
      events: [[11, { leak: true }], [14, { leak: false }]] },
    { id: 'power30', group: 'Power', title: 'Power cut, battery takes over', what: 'Mains fails at 15:00; the solar battery takes over after 30 s. The split restarts about 4 minutes later.',
      events: [[15, { power: false }], [15 + 0.5 / 60, { power: true }]] },
    { id: 'blackout', group: 'Power', title: 'Blackout, battery flat (4 h)', what: 'Everything off 22:00-02:00, for example the battery is flat or the inverter trips. Worst case.',
      events: [[22, { power: false }], [26, { power: true }]] },
    { id: 'blackoutenter', group: 'Power', title: 'Blackout, then straight in', what: 'As the 4-hour blackout, but someone opens the fruiting door 5 minutes after power returns (02:05-02:20). With CO₂ high, the fans stay at 100% with the door open.',
      events: [[22, { power: false }], [26, { power: true }], [26 + 5 / 60, { door: true }], [26 + 20 / 60, { door: false }]] },
    { id: 'co2dead', group: 'Sensors', title: 'CO₂ sensor dies', what: 'The CO₂ sensor reads 0 from 09:00 (broken wire or dead sensor). The controller sees the fault and holds the fans at 40%.',
      events: [[9, { co2Dead: true }]], noEnd: true },
    { id: 'co2drift', group: 'Sensors', title: 'CO₂ sensor reads 300 ppm low', what: 'Drift the controller cannot detect: the sensor reads 300 ppm under the real value all day.', set: { co2Offset: -300 }, events: [] },
    { id: 'tempdead', group: 'Sensors', title: 'Room temperature sensor dies', what: 'The room temperature probe reads 0 from 09:00. The controller turns the temperature loop off; CO₂ alone sets the fans.',
      events: [[9, { tempDead: true }]], noEnd: true },
    { id: 'recircfail', group: 'Equipment', title: 'Recirculation fan fails', what: 'The recirculation fan stops 10:00-16:00. Fresh air still flows; the room mixes less (not modelled), alarm only.',
      events: [[10, { recircFail: true }], [16, { recircFail: false }]] },
    { id: 'rhdead', group: 'Sensors', title: 'Humidity sensor dies', what: 'The RH sensor reads 0 from 09:00. Fog falls back to a timer: 1 min on / 9 off (wet season), 2 on / 8 off (dry season).',
      events: [[9, { rhDead: true }]], noEnd: true }
  ];

  // Electricity, rough: split from a simple COP estimate; EC fans by the cube law.
  function power(S, outT) {
    const Te = S.Tp - 10 + 273.15, Tc = outT + 12 + 273.15;
    const cop = 0.45 * Te / Math.max(5, Tc - Te) * 0.85;
    const split = S.cool / cop + (S.power && !S.fault && !(S.splitDelay > 0) ? 25 : 0);   // + indoor fan on high, while the unit runs
    const fan = (p, max) => p > 0 ? 3 + max * Math.pow(p / 100, 3) : 0;
    const fans = fan(S.ex, 55) + fan(S.su, 55) + fan(S.rec, 80);
    const other = S.power ? (S.fog ? 180 : 0) + 16 + 12 + (S.lights ? 40 : 0) : 0;   // fog, UV, controls, lights
    return { split, fans, other, total: split + fans + other };
  }

  /* Run one scenario. o: {season, variety, bags, setp}; base: rows of the normal day, for the recovery time. Returns {rows, summary}. */
  function run(sc, o, base) {
    const bags0 = sc.bags || o.bags || Sim.FULL_BAGS;
    const S = Object.assign(Sim.init(), { season: o.season, variety: o.variety, bags: bags0, unit: 'cool35' });
    S.setp = o.setp != null ? o.setp : Sim.defaultSetp(o.variety, o.season);
    S.Tp = S.setp; S.Tr = Sim.targetOf(S); S.tod = 0;
    Object.assign(S, sc.set || {});
    if (o.ctrl) S.ctrl = o.ctrl;                                     // the real program as the controller (firmware/sim)
    const h = 1 / 240, hot = sc.hot || 0;                            // 15 s steps
    const apply = ev => {
      const e = Object.assign({}, ev);
      if (e.bagsX != null) { S.bags = bags0 * e.bagsX; delete e.bagsX; }
      if (e.purge != null) { if (S.ctrl && S.ctrl.program) S.ctrl.program.purge(e.purge); delete e.purge; }   // the program's purge (Home Assistant button)
      Object.assign(S, e);
    };
    // warm-up: two days with no events
    for (let i = 0; i < 48 / h; i++) { const w = weather(o.season, S.tod, hot); S.shed = w; Sim.step(S, h); }
    S.tmr = {}; S.doorMin = 0; S.pdoorMin = 0;
    if (S.ctrl) S.ctrl.resetTimers();
    const evs = sc.events.slice().sort((a, b) => a[0] - b[0]);
    const end = Math.max(24, ...evs.map(e => e[0] + 6));   // at least 6 h after the last event, to see the recovery
    const rows = [], alarmsSeen = [], target = Sim.targetOf(S);
    let k = 0, e = 0, kwh = 0;
    for (let t = 0; t < end - 1e-9; t += h, k++) {
      while (e < evs.length && evs[e][0] <= t + 1e-9) apply(evs[e++][1]);
      const w = weather(o.season, t % 24, hot); S.shed = w;
      Sim.step(S, h);
      const p = power(S, w.T); kwh += p.total * h / 1000;
      const al = o.alarmsOf ? o.alarmsOf(S) : Sim.alarms(S);
      for (const a of al) if (!alarmsSeen.find(x => x.text === a)) alarmsSeen.push({ t: t + h, text: a });
      if (k % 20 === 19) rows.push({
        t: +(t + h).toFixed(4), out: +w.T.toFixed(2), Tr: +S.Tr.toFixed(2), RH: +S.RH.toFixed(1), C: Math.round(S.C), Cm: Math.round(S.Cm),
        Tp: +S.Tp.toFixed(2), ex: +S.ex.toFixed(1), su: +S.su.toFixed(1), rec: S.rec, fog: S.fog ? 1 : 0, lights: S.lights ? 1 : 0,
        Q: Math.round(S.Qf), cool: Math.round(S.cool), kw: +(p.total / 1000).toFixed(3), alarm: al.length ? 1 : 0
      });
    }
    // summary against the targets: CO2 < 1000 ppm, room within ±2 °C, RH 85-95%
    const dt = 5 / 60, min = a => Math.min(...a), max = a => Math.max(...a);
    const inBand = r => r.C < 1000 && Math.abs(r.Tr - target) <= 2 && r.RH >= 85 && r.RH <= 95;
    // back to normal: within 0.5 °C, 50 ppm and 3% RH of the same moment on a normal day (base), from the last event on
    const lastEv = evs.length ? evs[evs.length - 1][0] : null;
    let recover = null;
    if (lastEv != null && base && !sc.noEnd) {
      const near = (r, i) => { const q = base[i % base.length]; return Math.abs(r.Tr - q.Tr) < 0.5 && Math.abs(r.C - q.C) < 50 && Math.abs(r.RH - q.RH) < 3; };
      const i0 = rows.findIndex(r => r.t >= lastEv - 1e-9);
      for (let i = i0; i >= 0 && i < rows.length; i++) if (near(rows[i], i)) { recover = +((rows[i].t - lastEv) * 60).toFixed(0); break; }
    }
    const day = rows.filter(r => r.t <= 24);
    const summary = {
      target, Tr: [min(rows.map(r => r.Tr)), max(rows.map(r => r.Tr))], RH: [min(rows.map(r => r.RH)), max(rows.map(r => r.RH))],
      C: [min(rows.map(r => r.C)), max(rows.map(r => r.C))], TpMax: max(rows.map(r => r.Tp)),
      hOutT: +(rows.filter(r => Math.abs(r.Tr - target) > 2).length * dt).toFixed(1),
      hHighC: +(rows.filter(r => r.C >= 1000).length * dt).toFixed(1),
      hOutRH: +(rows.filter(r => r.RH < 85 || r.RH > 95).length * dt).toFixed(1),
      inBandPct: Math.round(100 * rows.filter(inBand).length / rows.length),
      recoverMin: recover, alarms: alarmsSeen.map(a => ({ t: +a.t.toFixed(2), text: a.text })),
      kwhDay: +(kwh * 24 / end).toFixed(1), fogPct: Math.round(100 * day.filter(r => r.fog).length / day.length)
    };
    return { rows, summary, end };
  }

  window.Scenarios = { SCENARIOS, run, weather, power };
})();
