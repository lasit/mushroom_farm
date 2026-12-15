/* Climate simulation for the pre-con room + fruiting room. Shared by the 2D page and the 3D model.
   Plain script: defines window.ClimateSim. Simplified estimates, not a design calculation.
   See docs/cooling_ventilation_design.md for where every number comes from.

   The room is built once with a filtered return duct to the coil, and runs in one of two modes:
   Mode 1 (fresh-air cooling): return damper closed, return fan off. Fresh air is the only cooling.
          Fans follow CO2; a temperature PI loop can push them higher. Fixed coil setpoint.
   Mode 2 (return-air cooling): return damper open, ~200 m3/h of filtered room air mixes with the fresh
          air before the coil. Fans follow CO2 only; a room-temperature PI loop moves the coil setpoint (11-22 °C). */
(function () {
  const SEASONS = {
    wet: { T: 33, dp: 25, n: 'wet season afternoon' },
    night: { T: 27, dp: 24, n: 'wet season night' },
    dry: { T: 32, dp: 12, n: 'dry season afternoon' }
  };
  const SHED_BELOW_OUTSIDE = 2;          // insulated roof: shed is ~2 °C cooler than outside, same moisture
  const UNITS = { split: 2600, cool35: 3500, kirby: 900 };
  const V = 17.6, RHO = 1.2, CP = 1006, LV = 2450000, P = 101.325;
  const UA_ROOM = 9;                     // W/K: 150 mm PIR panels ~46 m2, +30% joints/door/floor
  const UA_PRE = 4;                      // W/K: 100 mm panels on the pre-con room
  const ELEC = 50;                       // W: recirc fan, lights, sensors inside the fruiting room
  const BAG_KG = 2.75, W_PER_KG = 1.0;   // typical respiration heat while fruiting (0.3-1.6 W/kg published)
  const W_PER_LH = 5.4;                  // W of heat per L/h of CO2 (glucose respiration)
  const BAG_LATENT = 0.3;                // share of bag heat that leaves as water evaporating from bags
  const FOG_LH = 2.0;                    // fog output while the pump runs, L/h (all evaporates)
  const RETURN_FLOW = 200;               // m3/h of room air back to the coil in mode 2
  const MAX_BAGS = 108;
  const es = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3));
  const wOf = e => 0.622 * e / (P - e);
  const wSat = T => wOf(es(T));
  const rhOf = (T, w) => (w * P / (0.622 + w)) / es(T);
  const flow = p => p <= 12 ? 28 * p / 12 : 28 + (p - 12) / 88 * 222;   // 12% = 28 m3/h, 100% = 250 m3/h
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const f1 = x => x.toFixed(1);
  const targetOf = S => S.variety === 'oyster' ? 20 : 18;
  const shedOf = S => { const se = SEASONS[S.season]; return { T: se.T - SHED_BELOW_OUTSIDE, w: Math.min(wOf(es(se.dp)), wSat(se.T - SHED_BELOW_OUTSIDE)) }; };
  const bagHeat = S => S.bags * BAG_KG * W_PER_KG;
  const bagCO2 = S => bagHeat(S) / W_PER_LH;
  const defaultSetp = v => v === 'oyster' ? 14 : 12;

  const init = () => ({
    season: 'wet', bags: 40, variety: 'oyster', mode: 1, setp: 14, unit: 'split',
    door: false, pdoor: false, fault: false, speed: 10, paused: false,
    Tr: 20, wr: wSat(20) * 0.9, RH: 90, C: 700, Tp: 14, wp: wSat(14), fog: false,
    tI: 0, cI: 0, tcs: 16, t: 0, doorMin: 0, pdoorMin: 0, hotMin: 0, enable: true,
    unitShort: false, ex: 12, su: 10, rec: 50, ret: 0, retDmp: 0, dmp: 12, co2d: 12, tmpd: 12, Qf: 28, Qr: 0,
    cool: 0, comp: 0, cond: 0, load_kW: 0, heatIn: 0, heatAir: 0, heatFog: 0, heatOut: 0, fogAvg: 0
  });

  function step(S, h) {
    const dt = h * 3600, sh = shedOf(S), target = targetOf(S), err = S.Tr - target;
    // ---- controller (Omni C40) ----
    S.co2d = clamp(12 + 88 * (S.C - 600) / 500, 12, 100);                 // CO2 600 -> 1100 ppm = 12 -> 100%
    if (S.mode === 1) {
      // temperature PI: only adds fresh air when the room is over target
      // guard: if the coil can't hold its setpoint, more fresh air only adds load, so back off
      S.unitShort = S.Tp > S.tcs + 1;
      if (S.unitShort) { S.tI = Math.max(0, S.tI - h * 1.5); S.tmpd = 12 + 88 * S.tI; }
      else {
        const raw = 88 * (err / 1.5) + 88 * S.tI;
        if (!((raw >= 88 && err > 0) || (raw <= 0 && err < 0))) S.tI = clamp(S.tI + err * h * 1.5, 0, 1);
        S.tmpd = 12 + clamp(88 * (err / 1.5) + 88 * S.tI, 0, 88);
      }
      S.ex = Math.max(S.co2d, S.tmpd);
      S.tcs = S.setp;
      S.ret = 0; S.retDmp = 0;
    } else {
      // coil setpoint follows the room temperature (cascade PI), fresh air follows CO2 only
      S.tmpd = 12;
      const raw = 17 - (2 * err + S.cI);
      if (!((raw <= 11 && err > 0) || (raw >= 22 && err < 0))) S.cI = clamp(S.cI + err * h * 3, -5, 8);
      S.tcs = clamp(17 - (2 * err + S.cI), 11, 22);
      S.ex = S.co2d;
      S.ret = 60; S.retDmp = 100;
    }
    if (S.door) { S.ex = 5; }
    S.su = S.door ? 5 : S.ex * (0.83 - clamp((S.ex - 12) / 88, 0, 1) * 0.18);
    S.rec = 50; S.dmp = S.ex;
    const Qf = flow(S.ex), Qr = S.mode === 2 ? RETURN_FLOW : 0, Qc = Qf + Qr;
    const Qd = S.door ? 250 : 0, Qpd = S.pdoor ? 120 : 0;
    S.Qf = Qf; S.Qr = Qr;
    // ---- pre-con room: coil cools the fresh air (mode 1) or fresh + return air (mode 2) ----
    const mc = Qc * RHO / 3600, mpd = Qpd * RHO / 3600;
    const Tin = (Qf * sh.T + Qr * S.Tr) / Qc, win = (Qf * sh.w + Qr * S.wr) / Qc;
    const sens = mc * CP * (Tin - S.Tp) + mpd * CP * (sh.T - S.Tp) + UA_PRE * (sh.T - S.Tp) + 20 + (S.fog ? 180 : 0);
    S.enable = !(S.pdoorMin > 5) && S.Tp >= 6;
    const cap = (S.fault || !S.enable) ? 0 : UNITS[S.unit];
    const wcoil = Math.min(win, wSat(S.Tp));
    const lat = (mc * (win - wcoil) + mpd * Math.max(0, sh.w - wcoil)) * LV;
    const cool = clamp(sens + lat + 400 * (S.Tp - S.tcs), 0, cap);
    S.Tp += (sens + lat * (cool > 0 ? 1 : 0) - cool) / 60000 * dt;
    S.wp = cool > 0 ? wcoil : win;
    S.cool = cool; S.comp = cap ? cool / cap : 0;
    S.cond = cool > 0 ? (mc * (win - wcoil)) * 3600 : 0;                     // L/h
    const wsp = Math.min(win, wSat(S.tcs));
    S.load_kW = (mc * (CP * (Tin - S.tcs) + (win - wsp) * LV) + UA_PRE * (sh.T - S.tcs) + 20) / 1000;
    // ---- fruiting room ----
    const Ts = S.Tp + 0.5, ws = S.wp, md = Qd * RHO / 3600;
    const H = bagHeat(S), Hs = H * (1 - BAG_LATENT), mb = H * BAG_LATENT / LV;
    const fogKg = S.fog ? FOG_LH / 3600 : 0;
    const wall = UA_ROOM * (sh.T - S.Tr), doorW = md * CP * (sh.T - S.Tr);
    const air = mc * CP * (S.Tr - Ts), fogCool = fogKg * LV;
    S.Tr += (Hs + ELEC + wall + doorW - air - fogCool) / 300000 * dt;
    S.wr += (mc * (ws - S.wr) + md * (sh.w - S.wr) + mb + fogKg) / 100 * dt;   // ~5x the air's own moisture buffer
    S.wr = clamp(S.wr, 0.002, wSat(S.Tr));
    S.RH = clamp(rhOf(S.Tr, S.wr) * 100, 0, 100);
    if (S.RH < 87) S.fog = true; else if (S.RH > 93) S.fog = false;
    S.fogAvg += ((S.fog ? fogCool : 0) - S.fogAvg) * Math.min(1, dt / 1800);
    S.heatIn = Hs + ELEC + Math.max(0, wall) + Math.max(0, doorW);
    S.heatAir = air; S.heatFog = S.fogAvg; S.heatOut = air + S.fogAvg;
    S.C += (bagCO2(S) * 1000 / V - (Qf + Qd) / V * (S.C - 420)) * h;
    S.C = Math.max(420, S.C);
    // ---- alarm timers (minutes) ----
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
    if (S.C > 1500) a.push('CO₂ above 1500 ppm.');
    if (S.doorMin > 5) a.push('Fruiting room door open for more than 5 minutes.');
    if (S.pdoorMin > 5) a.push('Pre-con door open for more than 5 minutes: cooling switched off (UO06).');
    return a;
  }

  function status(S) {
    const target = targetOf(S), cap = UNITS[S.unit];
    if (S.fault) return ['The cooling unit has failed, so the pre-con room warms towards the shed temperature. The C40 cannot cool by itself; it raises the alarm.', 1];
    if (S.pdoor) return [S.pdoorMin > 5 ? 'Pre-con door open for over 5 minutes: the C40 has switched the cooling unit off (UO06) and raised the alarm. Close the door to restart it.' : `Pre-con door open: warm shed air comes in and the cooling unit works harder. The C40 switches the cooling off after 5 minutes (${f1(Math.max(0, 5 - S.pdoorMin))} min left).`, S.pdoorMin > 5 ? 1 : 0];
    if (S.door) return ['Fruiting room door open: fresh-air fans drop to 5% to limit humidity loss. The recirculation fan keeps running.', 0];
    if (S.comp > 0.99 && S.Tp > S.tcs + 0.7) return [`The cooling unit is at full capacity (${(cap / 1000).toFixed(1)} kW) and cannot hold ${f1(S.tcs)} °C: it needs about ${S.load_kW.toFixed(1)} kW.`, 1];
    const over = S.Tr - target;
    if (S.mode === 1) {
      if (S.unitShort) return [`The cooling unit cannot hold ${f1(S.tcs)} °C with this much fresh air, so the C40 has stopped using extra air for cooling. The room runs warm until the load drops.`, 1];
      if (S.setp < 10) return [`Pre-con setpoint ${S.setp} °C: the coil runs close to freezing and may ice up. Mode 2 avoids this.`, 1];
      if (S.ex > 99 && over > 0.3) return [`The room is ${f1(S.Tr)} °C, ${f1(over)} °C over target, with the fans already at full speed. Lower the pre-con setpoint, use fewer bags, or switch to mode 2.`, 1];
      if (S.tmpd > S.co2d + 2) return [`The room is warm, so the temperature loop is pushing the fans to ${Math.round(S.ex)}% (CO₂ alone would need ${Math.round(S.co2d)}%). Fresh air is doing the cooling.`, 0];
      if (S.co2d > 14) return [`CO₂ at ${Math.round(S.C)} ppm sets the fans at ${Math.round(S.ex)}% (${Math.round(S.Qf)} m³/h); the room is holding ${f1(S.Tr)} °C.`, 0];
      return ['All in range: fans on the low baseline, fog cycling around 90% humidity.', 0];
    }
    if (S.tcs <= 11.05 && over > 0.3) return [`The coil is at its 11 °C lower limit and the room is still ${f1(over)} °C over target: the cooling needs more airflow through the coil or a bigger unit.`, 1];
    if (S.tcs >= 21.95 && over < -0.3) return [`The room is below target even with the coil nearly off: fog evaporating in dry air is cooling it. There is no heating.`, 0];
    return [`Mode 2: CO₂ (${Math.round(S.C)} ppm) sets fresh air at ${Math.round(S.Qf)} m³/h; room temperature sets the coil at ${f1(S.tcs)} °C with ${S.Qr} m³/h of filtered room air through it.`, 0];
  }

  window.ClimateSim = {
    SEASONS, UNITS, MAX_BAGS, RETURN_FLOW, SHED_BELOW_OUTSIDE,
    flow, clamp, init, step, alarms, status, targetOf, shedOf, bagHeat, bagCO2, defaultSetp
  };
})();
