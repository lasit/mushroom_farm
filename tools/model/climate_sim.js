/* Climate simulation for the pre-con room + fruiting room. Shared by the 2D page and the 3D model.
   Plain script: defines window.ClimateSim. Simplified estimates, not a design calculation.
   See docs/cooling_ventilation_design.md for where every number comes from.

   One mode (owner decision, Dec 2026): the pre-con room only ever sees fresh shed air. No room air goes back to it.
   The cooling unit holds the pre-con room at a fixed setpoint (about 14 °C for oyster, 12 °C for lion's mane).
   The fresh-air fans follow CO2; because bag heat and CO2 both come from respiration, that same air carries
   the bag heat away. A temperature PI loop adds extra fresh air only if the room still runs warm. */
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
  const UA_PRE = 4.4;                    // W/K: 100 mm panels on the 2.0 × 1.2 × 2.0 m pre-con room
  const ELEC = 50;                       // W: recirc fan, lights, sensors inside the fruiting room
  // A 5 kg Master's Mix grow bag (the farm's bag, docs/production_model.md). Respiration heat while fruiting:
  // 1.0 W per kg of wet substrate (0.3-1.6 W/kg published), so 5 W a bag. The bag heat test (docs/sop_bag_heat_test.md)
  // measures the real figure; the production simulator's bag heat factor scales it.
  const BAG_KG = 5, W_PER_KG = 1.0;
  // Heat storage: the bags hold ~50× more heat than the air, and they make the heat. Two parts:
  //   bags: m × 3.5 kJ/kg·K (wet substrate), coupled to the air at ~1 W/K a bag (an estimate: ~0.25 m² of
  //   bag surface in gentle air), so a fruiting bag runs ~3.5 °C above the air;
  //   air: the room air (~21 kJ/K) plus what follows it within minutes: the panels' inner steel skins
  //   (~46 m² × 0.5 mm ≈ 180 kg ≈ 90 kJ/K) and the steel racks (~40 kJ/K), ~150 kJ/K in all. (With only the air,
  //   each fog burst would swing the room by a degree and the humidity overshoots, which real rooms don't do.)
  const CP_BAG = 3500, UA_PER_BAG = 1.0, C_AIR = 150000;
  const W_PER_LH = 5.4;                  // W of heat per L/h of CO2 (glucose respiration)
  const BAG_LATENT = 0.3;                // share of bag heat that leaves as water evaporating from bags
  const FOG_LH = 2.0;                    // fog output while the pump runs, L/h (all evaporates)
  const FULL_BAGS = 128;                 // 4 racks × 32 bags: the fruiting room full (production_model.md)
  const MAX_BAGS = 160;                  // the pages' bag sliders go a little past full
  const es = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3));
  const wOf = e => 0.622 * e / (P - e);
  const wSat = T => wOf(es(T));
  const rhOf = (T, w) => (w * P / (0.622 + w)) / es(T);
  const flow = p => p <= 12 ? 28 * p / 12 : 28 + (p - 12) / 88 * 222;   // 12% = 28 m3/h, 100% = 250 m3/h
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const f1 = x => x.toFixed(1);
  const targetOf = S => S.variety === 'oyster' ? 20 : 18;
  const shedOf = S => { const se = S.shed || SEASONS[S.season]; return { T: se.T - SHED_BELOW_OUTSIDE, w: Math.min(wOf(es(se.dp)), wSat(se.T - SHED_BELOW_OUTSIDE)) }; };
  const bagHeat = S => S.bags * BAG_KG * W_PER_KG;
  const bagCO2 = S => bagHeat(S) / W_PER_LH;
  // pre-con setpoint by variety and season: the dry-season shed is cooler, so the pre-con runs warmer there
  const defaultSetp = (v, season) => season === 'dry' ? (v === 'oyster' ? 18 : 14) : (v === 'oyster' ? 14 : 12);

  const init = () => ({
    season: 'wet', bags: 40, variety: 'oyster', setp: 14, unit: 'cool35',
    door: false, pdoor: false, fault: false, speed: 10, paused: false,
    Tr: 20, Tb: 20, wr: wSat(20) * 0.9, RH: 90, C: 700, Tp: 14, wp: wSat(14), fog: false,
    tI: 0, tcs: 14, t: 0, doorMin: 0, pdoorMin: 0, hotMin: 0,
    unitShort: false, ex: 12, su: 10, rec: 50, dmp: 12, co2d: 12, tmpd: 12, Qf: 28,
    cool: 0, comp: 0, cond: 0, load_kW: 0, heatIn: 0, heatAir: 0, heatFog: 0, heatOut: 0, fogAvg: 0,
    // scenario inputs (all off by default, so the 2D and 3D pages behave as before)
    power: true, supplyFail: false, exhaustFail: false, recircFail: false, tankEmpty: false, leak: false,
    filterClog: 0,            // share of supply airflow lost to a loaded filter (0-0.8)
    co2Offset: 0, co2Dead: false, rhDead: false, tempOffset: 0, tempDead: false, preDead: false,
    shed: null,               // {T, dp} outside conditions; overrides the season (scenario day/night)
    tod: null,                // hour of day, for the light schedule; null = lights ignored (50 W fixed load)
    // internal timers and outputs
    splitDelay: 0, fogLock: 0, fogT: 0, fogRun: 0, boot: 0, doorHold: false, lights: false, Qsup: 28, Qinf: 0, co2Fault: false, rhFault: false, rhd: 12,
    tmr: {}, prove: newProve()
  });
  // fan proving state (docs/control_sequences.md §3.1): 0 supply, 1 exhaust, 2 recirculation; minutes
  const newProve = () => ({ since: [0, 0, 0], failed: [false, false, false], lastCmd: [0, 0, 0], bump: 0, sinceAttempt: 0 });
  // time-on-condition timers, in minutes
  const hold = (S, k, cond, h) => (S.tmr[k] = cond ? (S.tmr[k] || 0) + h * 60 : 0);

  function step(S, h) {
    const dt = h * 3600, sh = shedOf(S), target = targetOf(S);
    // ---- what the controller sees (sensor faults and drift) ----
    const Cm = S.co2Dead ? 0 : S.C + S.co2Offset;                          // a dead 4-20 mA loop reads 0
    const RHm = S.rhDead ? 0 : S.RH, Trm = S.tempDead ? 0 : S.Tr + S.tempOffset, Tpm = S.preDead ? 0 : S.Tp;
    S.tFault = Trm < 2 || Trm > 48; S.pFault = Tpm < 2 || Tpm > 48;     // a dead 4-20 mA loop reads 0
    S.co2Fault = Cm < 300;                                                  // below range = dead sensor or broken wire
    S.co2Over = !S.co2Fault && Cm >= 1960;                                  // top of the 0-2000 ppm range (98 %): treat as full demand
    S.rhFault = !(RHm >= 20 && RHm <= 103);                                // dead loop (0 mA) or failed high
    // fan pressure switches: closed only while the fan really turns at 25 % or more (at the 12 % baseline the
    // supply and exhaust fans make only a few pascals, below any affordable switch)
    const sw = [!S.supplyFail && S.su >= 25, !S.exhaustFail && S.ex >= 25, !S.recircFail && S.rec >= 25];
    const err = Trm - target;
    const on = S.power;
    // ---- external controller (optional): the real Opta program, run by firmware/sim/closed_loop.js.
    // Without S.ctrl (the website pages), the reference controller below runs as before.
    if (S.ctrl) {
      if (!on) S.ctrl.off();
      else {
        const o = S.ctrl.tick({
          co2: Cm, room: Trm, rh: RHm, precon: Tpm, filterDirty: S.filterClog >= 0.3, door: S.door, pdoor: S.pdoor,
          tankOk: !S.tankEmpty, leakIn: !S.tankEmpty && !S.leak,               // the leak float is fed through the tank float
          supplyOk: sw[0], recircOk: sw[2], exhaustOk: sw[1],
          hour: S.tod == null ? -1 : S.tod % 24
        }, h, S);
        Object.assign(S, { ex: o.ex, su: o.su, doorHold: o.doorRule, co2d: o.co2d, tmpd: o.tmpd, rhd: o.rhd, fogCmd: o.fog, lightsCmd: o.lights, recCmd: o.rec, ctrlAlarms: o.alarms });
        S.tcs = S.setp; S.unitShort = !S.pFault && Tpm > S.tcs + 1;
      }
    } else {
    // ---- controller (Arduino Opta) ----
    // CO2 demand: 600 -> 1100 ppm = 12 -> 100%. Sensor fault: fixed 40% so the room still breathes.
    S.co2d = S.co2Fault ? 40 : S.co2Over ? 100 : clamp(12 + 88 * (Cm - 600) / 500, 12, 100);
    // temperature PI: only adds fresh air when the room is over target
    // guard: if the unit can't hold the pre-con setpoint, more fresh air only adds load, so back off
    S.tcs = S.setp;
    S.unitShort = !S.pFault && Tpm > S.tcs + 1;
    // supply or exhaust failed (UI09/UI11): more air for temperature would only pull in warm shed air, so CO2 sets the fans.
    // A recirculation fan failure (UI10) only raises the alarm.
    S.fanAlarm = S.prove.failed[0] || S.prove.failed[1];
    if (S.unitShort || S.fanAlarm || S.tFault) { S.tI = Math.max(0, S.tI - h * 1.5); S.tmpd = 12 + 88 * S.tI; }
    else {
      const raw = 88 * (err / 1.5) + 88 * S.tI;
      if (!((raw >= 88 && err > 0) || (raw <= 0 && err < 0))) S.tI = clamp(S.tI + err * h * 1.5, 0, 1);
      S.tmpd = 12 + clamp(88 * (err / 1.5) + 88 * S.tI, 0, 88);
    }
    // humidity too high (fog already off): a little more of the dry supply air, 96 -> 99% = 12 -> 40%
    S.rhd = S.rhFault ? 0 : clamp(12 + 28 * (RHm - 96) / 3, 12, 40);
    S.ex = Math.max(S.co2d, S.tmpd, S.rhd);
    // emergency high: full air, but only if the supply air is still cooler than the room, both probes are healthy
    // and both fresh-air fans run
    if (err > 6 && !S.tFault && !S.pFault && !S.fanAlarm && Tpm < Trm - 2) S.ex = 100;
    // after power returns: hold the fans at 40% for 5 min while the split restarts, unless CO2 is high
    if (S.boot > 0 && Cm < 1500 && !S.co2Over) S.ex = Math.min(S.ex, 40);
    // door open: fans to 5%, but not with high CO2 (air it out while someone stands there),
    // and only for 20 min (a broken switch wire must not stop the ventilation for good)
    S.doorHold = S.door && S.doorMin <= 20 && Cm < 1500 && !S.co2Over;
    if (S.doorHold) S.ex = 5;
    // fan proving: if the supply or exhaust switch hasn't been checked for an hour (or every 10 min while a fan
    // failure is latched), bump the exhaust to 45 % (supply ~34 %) for 90 s. Not during the door rule.
    const P = S.prove;
    const due = (P.since[0] > 60 || P.since[1] > 60 || P.failed[0] || P.failed[1]) && P.sinceAttempt > 10;
    if (P.bump <= 0 && !S.doorHold && due) { P.bump = 1.5; P.sinceAttempt = 0; }
    S.proving = P.bump > 0 && !S.doorHold;
    if (S.proving) S.ex = Math.max(S.ex, 45);
    S.su = S.doorHold ? 5 : S.ex * (0.83 - clamp((S.ex - 12) / 88, 0, 1) * 0.18);
    }
    // ---- what the fans actually do ----
    const exOn = on && !S.exhaustFail, suOn = on && !S.supplyFail;
    if (!on) { S.ex = 0; S.su = 0; }
    S.rec = on && !S.recircFail ? (S.ctrl ? S.recCmd : 50) : 0;      // the program's command, or the reference's fixed 50 %
    const F = flow(S.ex);
    let Qsup, Qinf;
    if (!on || (!exOn && !suOn)) { Qsup = 0; Qinf = 3; }                  // natural leakage only
    else if (!suOn) { Qsup = 0.3 * F; Qinf = 0.3 * F; }                  // exhaust pulls through the stopped supply fan and the room's leaks
    else if (!exOn) { Qsup = 0.5 * F; Qinf = 0; }                         // supply pushes; air escapes through leaks and the stopped exhaust
    else { Qsup = F * (1 - S.filterClog); Qinf = 0.5 * F * S.filterClog + F * (S.infil || 0); } // loaded filter: less supply, more shed air leaks in
    // S.infil: shed air leaking in through the room's joints, as a share of the exhaust flow (default 0: the room is
    // tight and slightly negative). Measure it at commissioning (CO2-decay test) and set it if it isn't small.
    if (S.doorHold && on) { Qsup = flow(S.ex); Qinf = 0; }             // door rule: both fans at the commanded speed (5 %)
    S.Qsup = Qsup; S.Qinf = Qinf;
    S.dmp = suOn ? S.su : 0;                        // intake backdraft flap: pushed open by the supply fan
    const Qf = Qsup + Qinf, Qc = Qsup;
    const Qd = S.door && !S.doorFake ? 250 : 0, Qpd = S.pdoor ? 120 : 0;
    S.Qf = Qf;
    // ---- lights (schedule 06:00-18:00) ----
    S.lights = S.ctrl ? on && !!S.lightsCmd : S.tod == null ? true : (S.tod % 24) >= 6 && (S.tod % 24) < 18;
    const elec = S.tod == null ? ELEC : (on ? 25 + (S.lights ? 40 : 0) : 0);
    // ---- pre-con room: the unit cools the incoming shed air ----
    const mc = Qc * RHO / 3600, mpd = Qpd * RHO / 3600;
    const Tin = sh.T, win = sh.w;
    const sens = mc * CP * (Tin - S.Tp) + mpd * CP * (sh.T - S.Tp) + UA_PRE * (sh.T - S.Tp) + (on ? 20 : 0) + (S.fog ? 180 : 0);
    // the split restarts by itself about 4 minutes after power returns
    if (!on) S.splitDelay = 4; else S.splitDelay = Math.max(0, S.splitDelay - h * 60);
    if (!on) S.boot = 5; else S.boot = Math.max(0, S.boot - h * 60);
    const cap = S.fault || !on || S.splitDelay > 0 ? 0 : UNITS[S.unit];   // the unit runs on its own thermostat; the controller only watches it
    const wcoil = Math.min(win, wSat(S.Tp));
    const lat = (mc * (win - wcoil) + mpd * Math.max(0, sh.w - wcoil)) * LV;
    const cool = clamp(sens + lat + 400 * (S.Tp - S.tcs), 0, cap);
    S.Tp += (sens + lat * (cool > 0 ? 1 : 0) - cool) / 60000 * dt;
    S.wp = cool > 0 ? wcoil : win;
    S.cool = cool; S.comp = cap ? cool / cap : 0;
    S.cond = cool > 0 ? (mc * (win - wcoil)) * 3600 : 0;                     // L/h
    const wsp = Math.min(win, wSat(S.tcs));
    S.load_kW = (mc * (CP * (Tin - S.tcs) + (win - wsp) * LV) + mpd * (CP * (sh.T - S.tcs) + Math.max(0, sh.w - wsp) * LV)
      + UA_PRE * (sh.T - S.tcs) + 20 + (S.fog ? 180 : 0)) / 1000;            // incl. the pre-con door and the fog pump
    // ---- fruiting room ----
    const Ts = S.Tp + 0.5, ws = S.wp, md = Qd * RHO / 3600, mi = Qinf * RHO / 3600;
    const H = bagHeat(S), Hs = H * (1 - BAG_LATENT), mb = H * BAG_LATENT / LV;
    const fogKg = S.fog ? FOG_LH / 3600 : 0;
    const wall = UA_ROOM * (sh.T - S.Tr), doorW = (md + mi) * CP * (sh.T - S.Tr);
    const air = mc * CP * (S.Tr - Ts), fogCool = fogKg * LV;
    // the bags warm from their own respiration and pass the heat to the air
    const toAir = S.bags * UA_PER_BAG * (S.Tb - S.Tr), Cb = Math.max(1, S.bags * BAG_KG * CP_BAG);
    if (S.Tb == null) S.Tb = S.Tr;
    S.Tb += (Hs - toAir) / Cb * dt;
    S.Tr += (toAir + elec + wall + doorW - air - fogCool) / C_AIR * dt;
    S.heatBags = toAir;
    S.wr += (mc * (ws - S.wr) + (md + mi) * (sh.w - S.wr) + mb + fogKg) / 100 * dt;   // ~5x the air's own moisture buffer
    // over saturation: the excess condenses on the walls and bags and gives its latent heat to the room
    const excess = S.wr - wSat(S.Tr);
    if (excess > 0) { S.Tr += excess * 100 * LV / C_AIR; S.cond_room = (S.cond_room || 0) + excess * 100; }
    S.wr = clamp(S.wr, 0.002, wSat(S.Tr));
    S.RH = clamp(rhOf(S.Tr, S.wr) * 100, 0, 100);
    // ---- fog (UO05): on < 87%, off > 93%. Blocked while a door is open, for 2 min after it closes,
    // when the tank is low (UI08), on a leak (UI12) or with no power. RH sensor fault: fixed timer, 1 min on / 9 min off (wet season), 2 on / 8 off (dry season).
    // the door rule lasts 20 min at most (a broken switch wire must not stop the fog for good either)
    const doorRule = S.door && S.doorMin <= 20;
    if (doorRule) S.fogLock = 2; else S.fogLock = Math.max(0, S.fogLock - h * 60);
    S.fogT = (S.fogT + h * 60) % 10;                // fallback timer: 10-minute cycle
    S.fogRun = S.fog ? S.fogRun + h * 60 : 0;
    if (S.fogRun > 30) S.fogTrip = 60;                              // ran 30 min non-stop: fog locked out for an hour (alarm shown)
    S.fogTrip = Math.max(0, (S.fogTrip || 0) - h * 60);
    const fogOK = on && !doorRule && S.fogLock <= 0 && !S.tankEmpty && !S.leak && S.fogTrip <= 0;
    if (S.ctrl) S.fog = on && !!S.fogCmd && !S.tankEmpty && !S.leak && S.fogRun <= 30;   // hard-wired floats and 30-min timer after the relay
    else if (!fogOK || S.fogRun > 30) S.fog = false;
    else if (S.rhFault) S.fog = S.fogT < (S.season === 'dry' ? 2 : 1);
    else if (RHm < 87) S.fog = true; else if (RHm > 93) S.fog = false;
    S.fogAvg += ((S.fog ? fogCool : 0) - S.fogAvg) * Math.min(1, dt / 1800);
    S.heatIn = Hs + elec + Math.max(0, wall) + Math.max(0, doorW);
    S.heatAir = air; S.heatFog = S.fogAvg; S.heatOut = air + S.fogAvg;
    S.C += (bagCO2(S) * 1000 / V - (Qf + Qd) / V * (S.C - 420)) * h;
    S.Cm = Cm; S.RHm = RHm;
    S.C = Math.max(420, S.C);
    // ---- alarm timers (minutes) ----
    S.doorMin = S.door ? S.doorMin + h * 60 : 0;
    S.pdoorMin = S.pdoor ? S.pdoorMin + h * 60 : 0;
    S.hotMin = S.Tp > 20 ? S.hotMin + h * 60 : 0;
    hold(S, 'co2Hi', Cm > 1500, h); hold(S, 'trHi', !S.tFault && Trm > target + 4, h); hold(S, 'trWarm', !S.tFault && Trm > target + 2, h); hold(S, 'trLo', !S.tFault && Trm < target - 6, h);
    hold(S, 'rhLo', !S.rhFault && RHm < 75, h); hold(S, 'rhHi', RHm > 98, h);
    hold(S, 'tpHi', !S.pFault && Tpm > S.tcs + 4, h); hold(S, 'tpLo', !S.pFault && Tpm < S.tcs - 3, h);
    hold(S, 'tpOff', !S.pFault && Math.abs(Tpm - S.tcs) > 1.5, h);
    // fan switches: trusted only while the fan ran at 30 % or more when read; open 1 min while trusted = failed
    // (latched until proven again). The reference controller only; the external program keeps its own.
    if (on && !S.ctrl) {
      const P = S.prove, cmd = [S.su, S.ex, 50];
      for (let i = 0; i < 3; i++) {
        const trusted = P.lastCmd[i] >= 30;
        if (trusted && sw[i]) { P.failed[i] = false; P.since[i] = 0; } else P.since[i] += h * 60;
        hold(S, 'fan' + i, trusted && !sw[i], h);
        if (S.tmr['fan' + i] > 1) P.failed[i] = true;
        P.lastCmd[i] = cmd[i];
      }
      P.bump = Math.max(0, P.bump - h * 60); P.sinceAttempt += h * 60;
    }
    // the controller is off with no power: its delay timers start again from zero when it boots
    // (as the Opta's boot(): delay timers, the temperature loop's memory, fog timers and fan proving all restart)
    if (!on) { S.tmr = {}; S.doorMin = 0; S.pdoorMin = 0; S.prove = newProve(); S.tI = 0; S.fogT = 0; S.fogTrip = 0; S.fogLock = 0; }
    if (S.tod != null) S.tod = (S.tod + h) % 24;
    S.t += h;
  }

  // Alarm rules (docs/control_sequences.md). Each one opens the controller's fail-safe alarm relay (UO08, held closed when healthy) -> Home Assistant.
  // With no power the controller is off: Home Assistant raises that alarm from the solar inverter and its own sensors.
  function alarms(S) {
    const a = [], T = S.tmr || {};
    if (!S.power) { a.push('Power cut: Home Assistant alerts from the solar inverter (the controller is off until the battery takes over).'); return a; }
    if (S.co2Fault) a.push('CO₂ sensor fault: fans held at 40%.');
    if (S.co2Over) a.push('CO₂ above the sensor range (2000 ppm): fans at 100%.');
    if (S.tFault) a.push('Room temperature sensor fault: temperature loop off, CO₂ alone sets the fans.');
    if (S.pFault) a.push('Pre-con probe fault: split-short guard and pre-con alarms off.');
    if (S.rhFault) a.push(`Humidity sensor fault: fog on a ${S.season === 'dry' ? '2 min on / 8 min off' : '1 min on / 9 min off'} timer.`);
    if (S.filterClog >= 0.3) a.push('Intake filter dirty (filter pressure switch, UI05): change the filter.');
    if (T.co2Hi > 10) a.push('CO₂ above 1500 ppm for more than 10 minutes.');
    if (T.trHi > 30) a.push('Fruiting room more than 4 °C over target for 30 minutes.');
    else if (T.trWarm > 120) a.push('Fruiting room more than 2 °C over target for 2 hours.');
    if (T.trLo > 60) a.push('Fruiting room more than 6 °C under target for an hour.');
    if (T.rhLo > 15) a.push('Humidity below 75% for 15 minutes.');
    if (T.rhHi > 30) a.push('Humidity above 98% for 30 minutes.');
    if (T.tpHi > 30) a.push('Pre-con room more than 4 °C over its setpoint for 30 minutes: split short or failed.');
    if (T.tpLo > 10) a.push('Pre-con room more than 3 °C under its setpoint: CoolBot setpoint wrong or icing.');
    else if (T.tpOff > 120 && !(T.tpHi > 30)) a.push('Pre-con room more than 1.5 °C off its setpoint for 2 hours: check the CoolBot and controller setpoints match.');
    if (S.prove.failed[0]) a.push('Fan failure: supply (UI09).');
    if (S.prove.failed[1]) a.push('Fan failure: exhaust (UI11).');
    if (S.prove.failed[2]) a.push('Fan failure: recirculation (UI10).');
    if (S.fogTrip > 0) a.push('Fog ran 30 minutes non-stop: the run timer stopped it. Check the RH sensor and the pump.');
    if (S.tankEmpty) a.push('Fog tank low (UI08): fog stopped.');
    if (S.leak) a.push('Water leak (UI12): fog stopped.');
    if (S.doorMin > 20) a.push('Fruiting room door open (or its switch faulty) for more than 20 minutes: fans and fog back on normal control.');
    if (S.pdoorMin > 20) a.push('Pre-con door open for more than 20 minutes.');
    return a;
  }

  function status(S) {
    const target = targetOf(S), cap = UNITS[S.unit];
    if (S.fault) return ['The cooling unit has failed, so the pre-con room warms towards the shed temperature. The controller cannot cool by itself: it alarms on the pre-con probe (UI04), and the CoolBot sends its own Wi-Fi alert.', 1];
    if (S.pdoor) return [`Pre-con door open: warm shed air comes in and the cooling unit works harder.${S.pdoorMin > 20 ? ' The controller has raised the alarm: close the door.' : ' The controller raises the alarm after 20 minutes.'}`, S.pdoorMin > 20 ? 1 : 0];
    if (S.door) return ['Fruiting room door open: fresh-air fans drop to 5% to limit humidity loss. The recirculation fan keeps running.', 0];
    if (S.comp > 0.99 && S.Tp > S.tcs + 0.7) return [`The cooling unit is at full capacity (${(cap / 1000).toFixed(1)} kW) and cannot hold ${f1(S.tcs)} °C: it needs about ${S.load_kW.toFixed(1)} kW.`, 1];
    const over = S.Tr - target;
    if (S.unitShort) return [`The cooling unit cannot hold ${f1(S.tcs)} °C with this much fresh air, so the controller has stopped using extra air for cooling. The room runs warm until the load drops.`, 1];
    if (S.setp < 10) return [`Pre-con setpoint ${S.setp} °C: the coil runs close to freezing and may ice up.`, 1];
    if (S.ex > 99 && over > 0.3) return [`The room is ${f1(S.Tr)} °C, ${f1(over)} °C over target, with the fans already at full speed. Lower the pre-con setpoint or use fewer bags.`, 1];
    if (S.tmpd > S.co2d + 2) return [`The room is warm, so the temperature loop is pushing the fans to ${Math.round(S.ex)}% (CO₂ alone would need ${Math.round(S.co2d)}%). Lower the pre-con setpoint by 1-2 °C so CO₂ air alone does the cooling.`, 0];
    if (over < -1.5) return [`The room is ${f1(-over)} °C below target: CO₂ air from a ${S.setp} °C pre-con room cools more than needed. Raise the pre-con setpoint by 1-2 °C.`, 0];
    if (S.co2d > 14) return [`CO₂ at ${Math.round(S.C)} ppm sets the fans at ${Math.round(S.ex)}% (${Math.round(S.Qf)} m³/h). That same cold air carries the bag heat away: the room is holding ${f1(S.Tr)} °C.`, 0];
    return ['All in range: fans on the low baseline, fog cycling around 90% humidity.', 0];
  }

  window.ClimateSim = {
    SEASONS, UNITS, MAX_BAGS, FULL_BAGS, BAG_KG, SHED_BELOW_OUTSIDE,
    flow, clamp, init, step, alarms, status, targetOf, shedOf, bagHeat, bagCO2, defaultSetp
  };
})();
