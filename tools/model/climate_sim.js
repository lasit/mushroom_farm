/* Climate simulation for the pre-con room + fruiting room.
   Extracted from tools/climate_system_animation.html so the 3D model uses the same physics.
   Plain script: defines window.ClimateSim. Simplified estimates, not a design calculation. */
(function () {
  const SEASONS = {
    wet: { T: 33, dp: 25, n: 'wet season afternoon' },
    night: { T: 27, dp: 24, n: 'wet season night' },
    dry: { T: 32, dp: 12, n: 'dry season afternoon' }
  };
  const UNITS = { split: 2600, kirby: 900 };
  const V = 17.6, RCP = 0.335;
  const es = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3));
  const wOf = e => 0.622 * e / (101.325 - e);
  const flow = p => p <= 12 ? 28 * p / 12 : 28 + (p - 12) / 88 * 122;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const f1 = x => x.toFixed(1);
  const targetOf = S => S.variety === 'oyster' ? 20 : 18;

  const init = () => ({
    season: 'wet', load: .15, setp: 16, variety: 'oyster', unit: 'split', door: false, pdoor: false, fault: false,
    speed: 10, paused: false, pdoorMin: 0, enable: true, dmp: 12,
    C: 650, Tr: 20, RH: 90, Tp: 16, fog: false, t: 0, doorMin: 0, hotMin: 0, ex: 12, su: 10, rec: 50,
    cool: 0, comp: 0, cond: 0, load_kW: 0, heatIn: 0, heatOut: 0, co2d: 12, tmpd: 12
  });

  function step(S, h) {
    const se = SEASONS[S.season], Tout = se.T, wout = wOf(es(se.dp));
    const target = targetOf(S);
    // controller: fresh air follows the larger of CO2 demand and temperature demand
    S.co2d = 12 + clamp((S.C - 500) / 1000, 0, 1) * 88;
    S.tmpd = 12 + clamp((S.Tr - target) / 3, 0, 1) * 88;
    const d = Math.max(S.co2d, S.tmpd);
    S.ex = S.door ? 5 : d;
    S.su = S.door ? 5 : S.ex * (0.83 - (S.ex - 12) / 88 * 0.18);
    S.rec = 50; S.dmp = S.door ? 5 : S.ex;
    const Qex = flow(S.ex), Qd = S.door ? 250 : 0, Qpd = S.pdoor ? 120 : 0;
    // pre-con room: all intake air passes through it
    const Qs = Qex;
    const sens = (Qs + Qpd) * RCP * (Tout - S.Tp) + 3.5 * (Tout - S.Tp) + 20 + (S.fog ? 180 : 0);
    const wsat = wOf(es(S.Tp));
    const lat = (Qs + Qpd) * 1.2 * Math.max(0, wout - wsat) * 2450000 / 3600;
    S.enable = !(S.pdoorMin > 5) && S.Tp >= 10;
    const cap = (S.fault || !S.enable) ? 0 : UNITS[S.unit];
    const cool = clamp(sens + lat + 400 * (S.Tp - S.setp), 0, cap);
    S.Tp += (sens + lat - cool) / 60000 * 3600 * h;
    S.cool = cool; S.comp = cap ? cool / cap : 0;
    S.load_kW = (Qs * RCP * (Tout - S.setp) + 3.5 * (Tout - S.setp) + 20 + Qs * 1.2 * Math.max(0, wout - wOf(es(S.setp))) * 2450000 / 3600) / 1000;
    S.cond = cool > 0 ? Qs * 1.2 * Math.max(0, wout - wOf(es(S.Tp))) : 0;
    // fruiting room
    const genL = 5 + 90 * S.load, bagW = genL * 5.4;
    const Tsup = S.Tp + 0.5;
    const wall = 6.3 * (Tout - S.Tr);
    const removed = Qs * RCP * (S.Tr - Tsup);
    const doorW = Qd * RCP * (Tout - S.Tr);
    S.heatIn = bagW + 40 + Math.max(0, wall) + Math.max(0, doorW); S.heatOut = removed;
    S.Tr += (bagW + 40 + wall - removed + doorW) / 300000 * 3600 * h;
    S.C += (genL * 1000 / V - (Qex + Qd) / V * (S.C - 420)) * h;
    // humidity
    const eSup = es(Math.min(S.Tp, se.dp));
    const RHin = clamp(eSup / es(S.Tr) * 100, 0, 100);
    const RHd = clamp(es(se.dp) / es(S.Tr) * 100, 0, 100);
    if (S.RH < 87) S.fog = true; else if (S.RH > 93) S.fog = false;
    S.RH += ((S.fog ? 400 : 0) + 8 * S.load - (Qex / V) * (S.RH - RHin) - (Qd / V) * (S.RH - RHd)) * h;
    S.RH = clamp(S.RH, 30, 100); S.C = Math.max(420, S.C);
    // alarm timers (minutes)
    S.doorMin = S.door ? S.doorMin + h * 60 : 0;
    S.pdoorMin = S.pdoor ? S.pdoorMin + h * 60 : 0;
    S.hotMin = S.Tp > 20 ? S.hotMin + h * 60 : 0;
    S.t += h;
  }

  function alarms(S) {
    const a = [], target = targetOf(S);
    if (S.fault) a.push('Cooling unit alarm input (UI09) is active.');
    if (S.hotMin > 10) a.push('Pre-con room above 20 °C for more than 10 minutes.');
    if (S.Tr > target + 6) a.push('Fruiting room over the emergency high temperature.');
    if (S.RH < 75) a.push('Humidity below 75%.');
    if (S.doorMin > 5) a.push('Fruiting room door open for more than 5 minutes.');
    if (S.pdoorMin > 5) a.push('Pre-con door open for more than 5 minutes: cooling switched off (UO06).');
    return a;
  }

  function status(S) {
    const target = targetOf(S), cap = UNITS[S.unit];
    if (S.fault) return ['The cooling unit has failed, so the pre-con room warms towards the outside temperature. The C20 cannot cool by itself; it raises the alarm.', 1];
    if (S.pdoor) return [S.pdoorMin > 5 ? 'Pre-con door open for over 5 minutes: the C20 has switched the cooling unit off (UO06) and raised the alarm. Close the door to restart it.' : `Pre-con door open: warm air comes in and the cooling unit works harder. The C20 switches the cooling off after 5 minutes (${f1(Math.max(0, 5 - S.pdoorMin))} min left).`, S.pdoorMin > 5 ? 1 : 0];
    if (S.door) return ['Fruiting room door open: fans drop to 5% to limit humidity loss. The recirculation fan keeps running.', 0];
    if (S.comp > 0.99 && S.Tp > S.setp + 0.7) return [`The cooling unit is at full capacity (${(cap / 1000).toFixed(1)} kW) and cannot hold ${S.setp} °C: the fresh-air load is ${S.load_kW.toFixed(1)} kW.`, 1];
    if (S.tmpd > S.co2d + 2) {
      let s = `The room is ${f1(S.Tr)} °C, above the ${target} °C target, so temperature is driving the fans to ${Math.round(S.ex)}%, not CO₂.`;
      if (S.ex > 99) s += ` Even at full speed the cool air removes only ${Math.round(S.heatOut)} W against ${Math.round(S.heatIn)} W coming in.`;
      return [s, S.ex > 99 ? 1 : 0];
    }
    if (S.co2d > 14) return [`CO₂ at ${Math.round(S.C)} ppm is driving the fans to ${Math.round(S.ex)}%.`, 0];
    return ['All in range: fans idle near 12%, fog cycling around 90% humidity.', 0];
  }

  window.ClimateSim = { SEASONS, UNITS, flow, clamp, init, step, alarms, status, targetOf };
})();
