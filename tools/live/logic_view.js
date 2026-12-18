/* Logic view: the fruiting-room program drawn as live logic, like the LOGO! simulator's view, but one block per
   rule. Inputs on the left, the rules in the middle, the outputs on the right; the rule in charge of each output
   is highlighted, with every timer counting down.

   Nothing here decides anything: every value, every reason ("why the fans are at 5 %") and every number in
   the text (600 ppm, 20 min…) comes from the program itself (firmware/lib/FarmLogic, through
   tools/live/farm_program.js). If a rule changes in the C++, the numbers here follow on their own; if a
   rule is added or renamed, check() reports what this view is missing, and tools/live/test_logic_view.js
   (run by CI) fails until it is drawn.

   Browser: window.LogicView. Node: require(). Docs: docs/live_simulator.md#logic-view */
(function (root) {
  'use strict';

  const fmt = (x, d = 0) => (x == null || isNaN(x)) ? '–' : Number(x).toLocaleString('en-AU', { maximumFractionDigits: d, minimumFractionDigits: d });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : m ? `${m} min ${String(s % 60).padStart(2, '0')} s` : `${s} s`; };

  // ---- the program's numbers, by name. P('CO2_LOW') -> 600. An unknown name is a mistake in this file.
  function numbers(prog, used) {
    return key => {
      if (used) used.add(key);
      const p = prog.params[key];
      if (!p) throw new Error(`logic view: the program has no number called ${key}`);
      return p.value;
    };
  }

  // ---- what this view draws, from the program's own names. Reasons and alarms are matched by the
  // program's names (FarmLogic.cpp: fan_reason_name, fog_reason_name, alarm_name).
  const FAN = {   // fan reason name -> the block that draws it
    'CO2 demand': 'co2', 'CO2 sensor fault: fixed speed': 'co2', 'CO2 over range: full speed': 'co2',
    'temperature loop': 'temp', 'humidity demand': 'rh', 'emergency: room far too hot': 'emergency',
    'power-up limit (split restarting)': 'powerup', 'purge': 'purge', 'door rule': 'door', 'fan-proving bump': 'proving',
  };
  const FOG = {   // fog reason name -> the check that draws it
    'on: humidity below the on point': 'band', 'on: rising to the off point': 'band', 'off: waiting for the on point': 'band',
    'off: humidity above the off point': 'band', 'off: door open': 'door', 'off: just after the door': 'door',
    'off: tank low': 'tank', 'off: leak': 'leak', 'off: locked out after a 30-min run': 'limit',
    'on: humidity sensor fault timer': 'fault', 'off: humidity sensor fault timer': 'fault',
  };
  // The priority ladder (control_sequences.md §4), top wins. fan: the fan reasons each row stands for.
  const LADDER = [
    { id: 'power', text: 'No power', fan: [] },
    { id: 'co2hi', text: P => `CO₂ over range, or ≥ ${P('CO2_HIGH')} ppm: fans 100 %, also with the door open`, fan: ['CO2 over range: full speed'] },
    { id: 'purge', text: 'Purge from Home Assistant: fans 100 %', fan: ['purge'] },
    { id: 'door', text: P => `Door open, first ${P('DOOR_RULE_S') / 60} min: fans ${P('FAN_DOOR')} %, fog off`, fan: ['door rule'] },
    { id: 'proving', text: P => `Fan-proving bump: at least ${P('PROVE_EXHAUST_PCT')} % for ${P('PROVE_RUN_S')} s`, fan: ['fan-proving bump'] },
    { id: 'fogstop', text: 'Tank low, leak, fog run limit: fog off', fan: [] },
    { id: 'powerup', text: P => `Power-up, first ${P('POWER_UP_S') / 60} min: fans at most ${P('FAN_POWER_UP')} %`, fan: ['power-up limit (split restarting)'] },
    { id: 'emergency', text: P => `Emergency: room > ${P('EMERGENCY_C')} °C over target: fans 100 %`, fan: ['emergency: room far too hot'] },
    { id: 'co2fault', text: P => `CO₂ sensor fault: fans ${P('FAN_CO2_FAULT')} %`, fan: ['CO2 sensor fault: fixed speed'] },
    { id: 'normal', text: 'Normal: the largest of CO₂, temperature and humidity demand', fan: ['CO2 demand', 'temperature loop', 'humidity demand'] },
  ];
  const ALARM_GROUPS = [
    ['CO₂', ['CO2 high', 'CO2 over range', 'CO2 sensor fault']],
    ['Room temperature', ['Room hot', 'Room warm', 'Room cold', 'Room temperature sensor fault']],
    ['Humidity and fog', ['RH low', 'RH high', 'RH sensor fault', 'Fog ran 30 min', 'Tank low', 'Leak']],
    ['Pre-con room', ['Pre-con warm', 'Pre-con cold', 'Pre-con off setpoint', 'Pre-con probe fault']],
    ['Fans and filter', ['Supply fan', 'Recirculation fan', 'Exhaust fan', 'Filter dirty']],
    ['Doors', ['Fruiting door open or switch fault', 'Pre-con door open']],
  ];
  const ALARM_RULE = {   // the condition, in words, with the program's numbers (the delay comes from the program too)
    'CO2 high': P => `CO₂ > ${P('CO2_HIGH')} ppm`,
    'CO2 over range': P => `CO₂ ≥ ${P('CO2_OVER')} ppm (98 % of the sensor range)`,
    'CO2 sensor fault': P => `CO₂ < ${P('CO2_FAULT')} ppm (dead sensor or wire)`,
    'Room hot': P => `room > target + ${P('AL_ROOM_HOT_C')} °C`,
    'Room warm': P => `room > target + ${P('AL_ROOM_WARM_C')} °C (not while "room hot")`,
    'Room cold': P => `room < target − ${P('AL_ROOM_COLD_C')} °C`,
    'Room temperature sensor fault': P => `outside ${P('SENSOR_T_MIN')}-${P('SENSOR_T_MAX')} °C`,
    'RH low': P => `RH < ${P('AL_RH_LOW')} %`,
    'RH high': P => `RH > ${P('AL_RH_HIGH')} %`,
    'RH sensor fault': P => `RH < ${P('RH_FAULT_LOW')} % or > ${P('RH_FAULT_HIGH')} %`,
    'Fog ran 30 min': P => `fog on ${P('FOG_MAX_RUN_S') / 60} min non-stop; shown while it is locked out (${P('FOG_TRIP_LOCKOUT_S') / 60} min)`,
    'Pre-con warm': P => `pre-con > setpoint + ${P('AL_PRE_WARM_C')} °C`,
    'Pre-con cold': P => `pre-con < setpoint − ${P('AL_PRE_COLD_C')} °C`,
    'Pre-con off setpoint': P => `pre-con more than ${P('AL_PRE_OFF_C')} °C off setpoint`,
    'Pre-con probe fault': P => `outside ${P('SENSOR_T_MIN')}-${P('SENSOR_T_MAX')} °C`,
    'Supply fan': P => `switch open while the fan ran ≥ ${P('PROVE_TRUST_PCT')} %; latched until proven`,
    'Recirculation fan': P => `switch open while the fan ran ≥ ${P('PROVE_TRUST_PCT')} %; latched until proven`,
    'Exhaust fan': P => `switch open while the fan ran ≥ ${P('PROVE_TRUST_PCT')} %; latched until proven`,
    'Filter dirty': () => 'filter pressure switch closed',
    'Tank low': () => 'tank float open',
    'Leak': () => 'leak float open (fed through the tank float)',
    'Fruiting door open or switch fault': () => 'door switch open (or its wire broken)',
    'Pre-con door open': () => 'pre-con door switch open',
  };

  // ---- coverage check: everything the program can say must have a place here, and everything here must
  // exist in the program. Returns a list of problems (empty = in step).
  function check(prog) {
    const problems = [], used = new Set();
    const P = numbers(prog, used);
    for (const r of prog.fanReasons) if (!FAN[r]) problems.push(`fan reason "${r}" is not drawn (add it to FAN)`);
    for (const r of Object.keys(FAN)) if (!prog.fanReasons.includes(r)) problems.push(`FAN lists "${r}", which the program doesn't have`);
    for (const r of prog.fogReasons) if (!FOG[r]) problems.push(`fog reason "${r}" is not drawn (add it to FOG)`);
    for (const r of Object.keys(FOG)) if (!prog.fogReasons.includes(r)) problems.push(`FOG lists "${r}", which the program doesn't have`);
    const inLadder = LADDER.flatMap(l => l.fan);
    for (const r of prog.fanReasons) if (inLadder.filter(x => x === r).length !== 1) problems.push(`fan reason "${r}" must be on the priority ladder exactly once`);
    const grouped = ALARM_GROUPS.flatMap(g => g[1]);
    for (const a of prog.names) {
      if (grouped.filter(x => x === a).length !== 1) problems.push(`alarm "${a}" must be in exactly one group`);
      if (!ALARM_RULE[a]) problems.push(`alarm "${a}" has no rule text`);
    }
    for (const a of grouped) if (!prog.names.includes(a)) problems.push(`group lists alarm "${a}", which the program doesn't have`);
    try {   // every number the view shows must be one of the program's
      for (const l of LADDER) if (typeof l.text === 'function') l.text(P);
      for (const a of Object.keys(ALARM_RULE)) ALARM_RULE[a](P);
      html(prog, sample(prog), used);
    } catch (e) { problems.push(e.message); }
    return { problems, used: [...used].sort() };
  }

  // A neutral snapshot, for the check and for an empty page
  function sample(prog) {
    return { power: true, input: { co2: 700, room: 20, rh: 90, precon: 14, tankOk: true, leakIn: true, supplyOk: true, recircOk: true, exhaustOk: true, hour: 12 },
      o: { exhaust: 29.6, supply: 23, recirc: prog.params.RECIRC.value, fog: false, lights: true, alarmRelay: true, alarms: 0, alarmList: [], co2Demand: 29.6, tempDemand: 12, rhDemand: 12,
        fanReason: 0, fogReason: 2, fanReasonName: prog.fanReasons[0], fogReasonName: prog.fogReasons[2] },
      st: { uptime: 3600, powerUpLeft: 0, doorOpen: 0, doorRuleLeft: 0, fogLockLeft: 0, fogOn: 0, fogLockoutLeft: 0, fogCycle: 0, purgeLeft: 0, tempIntegral: 0,
        sinceProvenSupply: 0, sinceProvenExhaust: 0, sinceProvenRecirc: 0, failedSupply: 0, failedExhaust: 0, failedRecirc: 0, nextProve: 3000, provingLeft: 0,
        preconDoorOpen: 0, target: 20, preconSetpoint: 14, season: 0 },
      elapsed: prog.names.map(() => 0) };
  }

  // ---- drawing. snap: { power, input (what the program read), o (its outputs), st (its status), elapsed (alarm timers, s) }
  function html(prog, snap, used) {
    const P = numbers(prog, used), { o, st, input: i } = snap, on = snap.power !== false;
    const fan = on ? FAN[o.fanReasonName] : null, fogWhy = on ? FOG[o.fogReasonName] : null;
    const block = (id, title, body, value, state) =>
      `<div class="lv-b ${state || ''}" data-id="${id}"><div class="lv-bt"><span>${title}</span>${value != null ? `<b>${value}</b>` : ''}</div>${body ? `<div class="lv-bd">${body}</div>` : ''}</div>`;
    const st8 = (id, active) => !on ? 'dim' : fan === id ? 'win' : active ? 'on' : 'dim';
    const chip = (label, value, bad) => `<div class="lv-in ${bad ? 'bad' : ''}"><span>${label}</span><b>${value}</b></div>`;
    const target = st.target, setp = st.preconSetpoint, wet = !st.season;
    const sw = (ok, failed) => failed ? '<b class="bad">failed</b>' : ok ? 'closed' : 'open';

    // state strip + ladder
    const state = !on ? ['No power', 'bad'] : o.purge ? ['Purge', 'warn'] : o.doorRule ? ['Door open', 'warn'] : o.emergency ? ['Emergency', 'bad']
      : o.powerUp ? ['Power-up', 'warn'] : (o.co2Fault || o.roomFault || o.preconFault || o.rhFault || st.failedSupply || st.failedExhaust || st.failedRecirc || o.tempGuard) ? ['Degraded (a fallback is active)', 'warn'] : ['Normal', 'ok'];
    const ladderActive = {
      power: !on, co2hi: on && (o.co2Over || i.co2 >= P('CO2_HIGH')), purge: on && o.purge, door: on && o.doorRule, proving: on && o.fanProving,
      fogstop: on && ['tank', 'leak', 'limit'].includes(fogWhy), powerup: on && o.powerUp, emergency: on && o.emergency, co2fault: on && o.co2Fault, normal: on,
    };
    const ladder = LADDER.map((l, n) => {
      const win = on ? l.fan.includes(o.fanReasonName) || (l.id === 'fogstop' && ladderActive.fogstop) : l.id === 'power';
      return `<li class="${win ? 'win' : ladderActive[l.id] ? 'on' : ''}"><span class="lv-n">${n + 1}</span>${esc(typeof l.text === 'function' ? l.text(P) : l.text)}</li>`;
    }).join('');

    // ---- lane 1: fresh-air fans
    const insF = [
      chip('CO₂', on ? `${fmt(i.co2)} ppm` : '–', on && (o.co2Fault || o.co2Over)),
      chip('Room', on ? `${fmt(i.room, 1)} °C (target ${fmt(target, 1)})` : '–', on && o.roomFault),
      chip('Humidity', on ? `${fmt(i.rh)} %` : '–', on && o.rhFault),
      chip('Pre-con', on ? `${fmt(i.precon, 1)} °C (set ${fmt(setp, 1)})` : '–', on && (o.preconFault || i.precon > setp + P('SPLIT_SHORT_C'))),
      chip('Door', on ? (i.door ? `open ${mmss(st.doorOpen)}` : 'shut') : '–', on && i.door),
      chip('Fan switches', on ? `S ${sw(i.supplyOk, st.failedSupply)} · E ${sw(i.exhaustOk, st.failedExhaust)}${o.supply < P('PROVE_TRUST_PCT') && !st.failedSupply && !st.failedExhaust ? ' (not checked below ' + P('PROVE_TRUST_PCT') + ' %)' : ''}` : '–', on && (st.failedSupply || st.failedExhaust)),
      chip('Running for', on ? mmss(st.uptime) : 'off'),
    ].join('');
    const demands = [o.co2Demand, o.tempDemand, o.rhDemand], top = Math.max(...demands);
    const guard = [];
    if (on && o.tempGuard) {
      if (st.failedSupply || st.failedExhaust) guard.push('a supply/exhaust fan has failed');
      if (o.roomFault) guard.push('room probe fault');
      if (!o.preconFault && i.precon > setp + P('SPLIT_SHORT_C')) guard.push(`the split is short (pre-con > set + ${P('SPLIT_SHORT_C')} °C)`);
    }
    const rulesF = [
      block('co2', 'CO₂ demand', `${P('CO2_LOW')} → ${P('CO2_FULL')} ppm = ${P('FAN_MIN')} → 100 %. Sensor fault: ${P('FAN_CO2_FAULT')} %. Over range: 100 %`,
        on ? fmt(o.co2Demand) + ' %' : null, st8('co2', on && o.co2Demand === top)),
      block('temp', 'Temperature loop', `Only above target: ${100 - P('FAN_MIN')} % per ${P('TEMP_P_SPAN_C')} °C over, plus a memory that builds up (now ${fmt(st.tempIntegral)} %).${guard.length ? ` <b>Wound down:</b> ${guard.join(', ')}.` : ''}`,
        on ? fmt(o.tempDemand) + ' %' : null, st8('temp', on && o.tempDemand > P('FAN_MIN') + 0.05)),
      block('rh', 'Humidity demand', `${P('RH_DEMAND_FROM')} → ${P('RH_DEMAND_TO')} % RH = ${P('FAN_MIN')} → ${P('RH_DEMAND_MAX')} % (the supply air is drier)`,
        on ? fmt(o.rhDemand) + ' %' : null, st8('rh', on && o.rhDemand > P('FAN_MIN') + 0.05)),
      `<div class="lv-max ${on ? 'on' : ''}">largest → ${on ? fmt(top) + ' %' : '–'}</div>`,
      block('emergency', 'Emergency', `Room > target + ${P('EMERGENCY_C')} °C, pre-con at least ${P('EMERGENCY_PRECON_C')} °C cooler than the room, probes and fans healthy → 100 %`,
        on && o.emergency ? 'ON' : null, st8('emergency', on && o.emergency)),
      block('powerup', 'Power-up limit', `For ${P('POWER_UP_S') / 60} min after power returns: at most ${P('FAN_POWER_UP')} % while the split restarts (not with high CO₂)`,
        on && st.powerUpLeft > 0 ? mmss(st.powerUpLeft) + ' left' : null, st8('powerup', on && o.powerUp)),
      block('purge', 'Purge', 'Home Assistant button: 100 % for the minutes asked, also with the door open',
        on && o.purge ? mmss(st.purgeLeft) + ' left' : null, st8('purge', on && o.purge)),
      block('door', 'Door rule', `Door open: both fans ${P('FAN_DOOR')} % and fog off, for ${P('DOOR_RULE_S') / 60} min at most, only while CO₂ < ${P('CO2_HIGH')} ppm`,
        on && o.doorRule ? mmss(st.doorRuleLeft) + ' left' : null, st8('door', on && o.doorRule)),
      block('proving', 'Fan-proving bump', `Switches are trusted only while a fan runs ≥ ${P('PROVE_TRUST_PCT')} %. Every ${P('PROVE_EVERY_S') / 60} min (every ${P('PROVE_RETRY_S') / 60} min after a failure): exhaust ≥ ${P('PROVE_EXHAUST_PCT')} % for ${P('PROVE_RUN_S')} s`,
        on ? (o.fanProving ? mmss(st.provingLeft) + ' left' : 'next in ' + mmss(st.nextProve)) : null, st8('proving', on && o.fanProving)),
    ].join('');
    const ratioHi = Math.round((P('SUPPLY_RATIO_LOW') - P('SUPPLY_RATIO_DROP')) * 100) / 100;
    const outF = `<div class="lv-out ${on ? 'on' : ''}"><span>UO01 Exhaust</span><b>${on ? fmt(o.exhaust) + ' %' : 'off'}</b></div>
      <div class="lv-out ${on ? 'on' : ''}"><span>UO02 Supply</span><b>${on ? fmt(o.supply) + ' %' : 'off'}</b></div>
      <p class="lv-why">${on ? `In charge: <b>${esc(o.fanReasonName)}</b>` : 'Controller off'}</p>
      <p class="lv-note">Supply = exhaust × ${P('SUPPLY_RATIO_LOW')} at ${P('FAN_MIN')} % → ${ratioHi} at 100 % (the room stays slightly negative); ${P('FAN_DOOR')} % with the door rule.</p>`;

    // ---- lane 2: fog
    const fogDur = (wet ? P('FOG_FAULT_ON_WET_S') : P('FOG_FAULT_ON_DRY_S')) / 60, cyc = P('FOG_FAULT_CYCLE_S') / 60;
    const okRow = (id, ok, text, extra) => `<li class="${!on ? '' : fogWhy === id ? 'win' : ok ? 'ok' : 'bad'}"><span class="lv-tick">${!on ? '·' : ok ? '✓' : '✗'}</span>${text}${extra ? ` <b>${extra}</b>` : ''}</li>`;
    const lo = P('FOG_ON_BELOW'), hi = P('FOG_OFF_ABOVE'), x = v => Math.max(0, Math.min(100, (v - 70) / 30 * 100));
    const band = `<div class="lv-band"><div class="lv-bandz" style="left:${x(lo)}%;width:${x(hi) - x(lo)}%"></div>${on ? `<div class="lv-mark" style="left:${x(i.rh)}%"></div>` : ''}
      <span style="left:${x(lo)}%">${lo}</span><span style="left:${x(hi)}%">${hi}</span><span style="left:0">70</span><span style="left:100%">100 %</span></div>`;
    const insG = [chip('Humidity', on ? `${fmt(i.rh)} %` : '–', on && o.rhFault), chip('Door', on ? (i.door ? 'open' : 'shut') : '–', on && i.door),
      chip('Tank float', on ? (i.tankOk ? 'water OK' : 'low') : '–', on && !i.tankOk), chip('Leak float', on ? (!i.tankOk ? '(no feed)' : i.leakIn ? 'dry' : 'LEAK') : '–', on && i.tankOk && !i.leakIn),
      chip('Fog on for', on && o.fog ? mmss(st.fogOn) : '–')].join('');
    const rulesG = `<ul class="lv-checks">
      ${okRow('door', !(o.fogReasonName === 'off: door open' || o.fogReasonName === 'off: just after the door'), `Door shut, and ${P('FOG_LOCK_S') / 60} min since it closed`, on && i.door && st.doorRuleLeft > 0 ? 'door open' : on && st.fogLockLeft > 0 ? mmss(st.fogLockLeft) + ' to wait' : '')}
      ${okRow('tank', i.tankOk, 'Tank has water (also hard-wired)')}
      ${okRow('leak', !i.tankOk || i.leakIn, 'No leak (also hard-wired)')}
      ${okRow('limit', !(st.fogLockoutLeft > 0), `Run limit: on ${P('FOG_MAX_RUN_S') / 60} min non-stop → off ${P('FOG_TRIP_LOCKOUT_S') / 60} min`, on && st.fogLockoutLeft > 0 ? mmss(st.fogLockoutLeft) + ' locked out' : '')}
    </ul>
    ${block('band', 'Humidity band', `On below ${lo} %, off above ${hi} %; in between it keeps what it was doing. ${band}`, null, !on ? 'dim' : fogWhy === 'band' ? 'win' : 'dim')}
    ${block('fault', 'Sensor-fault timer', `RH sensor fault: ${fogDur} min on every ${cyc} min (${wet ? 'wet' : 'dry'} season)`, null, !on ? 'dim' : fogWhy === 'fault' ? 'win' : 'dim')}`;
    const outG = `<div class="lv-out ${on && o.fog ? 'on' : ''}"><span>UO05 Fog</span><b>${on ? (o.fog ? 'ON' : 'off') : 'off'}</b></div>
      <p class="lv-why">${on ? `Why: <b>${esc(o.fogReasonName)}</b>` : 'Controller off'}</p>
      <p class="lv-note">After the relay: tank float, leak float and a ${P('FOG_MAX_RUN_S') / 60}-min timer relay, hard-wired.</p>`;

    // ---- lane 3 and 4: lights, recirculation
    const hr = i.hour, lightsTxt = `On ${String(P('LIGHTS_ON_H')).padStart(2, '0')}:00 to ${P('LIGHTS_OFF_H')}:00. With no clock set: on.`;
    const insL = chip('Clock', on ? (hr == null || hr < 0 ? 'not set' : `${String(Math.floor(hr)).padStart(2, '0')}:${String(Math.floor((hr % 1) * 60)).padStart(2, '0')}`) : '–');
    const outL = `<div class="lv-out ${on && o.lights ? 'on' : ''}"><span>UO07 Lights</span><b>${on && o.lights ? 'ON' : 'off'}</b></div>`;
    const outR = `<div class="lv-out ${on && o.recirc > 0 ? 'on' : ''}"><span>UO09 Recirculation</span><b>${on ? fmt(o.recirc) + ' %' : 'off'}</b></div>`;
    const insR = chip('Recirc switch', on ? sw(i.recircOk, st.failedRecirc) : '–', on && st.failedRecirc);

    // ---- lane 5: alarms
    const active = new Set(on ? o.alarmList : []);
    const alarmRows = ALARM_GROUPS.map(([g, names]) => `<div class="lv-ag"><h4>${g}</h4>${names.map(a => {
      const k = prog.names.indexOf(a), delay = prog.alarmDelays[k], el = on ? snap.elapsed[k] || 0 : 0;
      const pct = delay > 0 ? Math.min(100, el / delay * 100) : 0, state = active.has(a) ? 'bad' : el > 0 && delay > 0 ? 'warn' : '';
      const when = delay > 0 ? `after ${delay >= 60 ? fmt(delay / 60) + ' min' : fmt(delay) + ' s'}` : 'at once';
      return `<div class="lv-al ${state}"><div><b>${esc(a)}</b> <span>${esc(ALARM_RULE[a](P))}, ${when}</span></div>
        ${delay > 0 ? `<div class="lv-bar"><i style="width:${pct}%"></i></div><span class="lv-t">${active.has(a) ? 'ALARM' : el > 0 ? mmss(el) + ' / ' + mmss(delay) : ''}</span>` : `<span class="lv-t">${active.has(a) ? 'ALARM' : ''}</span>`}</div>`;
    }).join('')}</div>`).join('');
    const outA = `<div class="lv-out ${on && o.alarmRelay ? 'on' : 'bad'}"><span>UO08 Alarm relay</span><b>${!on ? 'open (no power)' : o.alarms ? 'OPEN: alarm' : o.alarmRelay ? 'closed: healthy' : 'heartbeat pulse'}</b></div>
      <p class="lv-note">Held closed while healthy; opens on any alarm, and for 1 s every minute so Home Assistant knows the program is alive.</p>`;

    const lane = (title, ins, rules, outs) => `<section class="lv-lane"><h3>${title}</h3><div class="lv-row">
      <div class="lv-col lv-ins">${ins}</div><div class="lv-arrow ${on ? 'on' : ''}"></div><div class="lv-col lv-rules">${rules}</div><div class="lv-arrow ${on ? 'on' : ''}"></div><div class="lv-col lv-outs">${outs}</div></div></section>`;

    return `<div class="lv">
      <div class="lv-top"><div class="lv-state ${state[1]}">State: <b>${state[0]}</b></div>
        <details class="lv-ladder" open><summary>Priority ladder (control sequences §4): the highest active row wins</summary><ol>${ladder}</ol></details></div>
      ${lane('Fresh-air fans', insF, rulesF, outF)}
      ${lane('Fog', insG, rulesG, outG)}
      ${lane('Lights', insL, block('lights', 'Schedule', lightsTxt, null, on ? 'win' : 'dim'), outL)}
      ${lane('Recirculation fan', insR, block('recirc', 'Fixed speed', `${P('RECIRC')} % whenever there is power; it mixes the room and carries the fog`, null, on ? 'win' : 'dim'), outR)}
      ${lane('Alarms', `<p class="lv-note">Each alarm's timer starts when its condition starts and resets when it clears. The bar fills up to the delay.</p>`, alarmRows, outA)}
    </div>`;
  }

  const CSS = `
.lv{--lv-win:var(--s1,#257de0);--lv-on:color-mix(in srgb,var(--lv-win) 35%,transparent);--lv-bad:var(--crit,#d03b3b);--lv-warn:#c98a00;--lv-ok:var(--good,#1f9d55)}
.lv-top{display:grid;gap:8px;margin-bottom:10px}
.lv-state{padding:8px 12px;border-radius:8px;background:var(--panel);border-left:5px solid var(--lv-ok)}
.lv-state.warn{border-left-color:var(--lv-warn)}.lv-state.bad{border-left-color:var(--lv-bad)}
.lv-ladder{background:var(--panel);border-radius:8px;padding:6px 10px}.lv-ladder summary{cursor:pointer;font-size:13px;color:var(--soft)}
.lv-ladder ol{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:2px}
.lv-ladder li{font-size:13px;padding:3px 6px;border-radius:5px;color:var(--soft)}
.lv-ladder li.on{color:var(--ink);background:color-mix(in srgb,var(--lv-win) 10%,transparent)}
.lv-ladder li.win{color:var(--ink);background:color-mix(in srgb,var(--lv-win) 25%,transparent);font-weight:600}
.lv-n{display:inline-block;width:20px;color:var(--soft)}
.lv-lane{background:var(--panel);border-radius:10px;padding:8px 10px;margin:10px 0}
.lv-lane h3{margin:0 0 6px;font-size:15px}
.lv-row{display:grid;grid-template-columns:minmax(150px,1fr) 22px minmax(220px,2fr) 22px minmax(160px,1fr);align-items:start;gap:4px}
.lv-col{display:grid;gap:5px;min-width:0}
.lv-arrow{align-self:stretch;position:relative}
.lv-arrow::before{content:"";position:absolute;left:3px;right:7px;top:50%;border-top:2px solid var(--line)}
.lv-arrow::after{content:"";position:absolute;right:2px;top:calc(50% - 5px);border:5px solid transparent;border-left:7px solid var(--line)}
.lv-arrow.on::before{border-top-color:var(--lv-win)}.lv-arrow.on::after{border-left-color:var(--lv-win)}
.lv-in,.lv-out{display:flex;justify-content:space-between;gap:6px;font-size:13px;padding:4px 8px;border-radius:6px;background:var(--bg);border:1px solid var(--line)}
.lv-in span,.lv-out span{color:var(--soft)}.lv-in b,.lv-out b{font-variant-numeric:tabular-nums;text-align:right}
.lv-in.bad{border-color:var(--lv-bad)}.lv-in.bad b{color:var(--lv-bad)}
.lv-out{font-size:14px}.lv-out.on{border-color:var(--lv-win);background:color-mix(in srgb,var(--lv-win) 12%,var(--bg))}
.lv-out.bad{border-color:var(--lv-bad)}
.lv-b{border:1px solid var(--line);border-radius:7px;padding:5px 8px;background:var(--bg);transition:background .2s}
.lv-b.dim{opacity:.6}.lv-b.on{border-color:var(--lv-on)}
.lv-b.win{border:2px solid var(--lv-win);background:color-mix(in srgb,var(--lv-win) 10%,var(--bg));opacity:1}
.lv-bt{display:flex;justify-content:space-between;gap:6px;font-size:13.5px;font-weight:600}.lv-bt b{font-variant-numeric:tabular-nums}
.lv-bd{font-size:12.5px;color:var(--soft);margin-top:2px}
.lv-max{font-size:12.5px;color:var(--soft);text-align:right;border-top:1px dashed var(--line);padding:2px 4px}.lv-max.on{color:var(--ink)}
.lv-why{margin:4px 0 0;font-size:13px}.lv-note{margin:4px 0 0;font-size:12px;color:var(--soft)}
.lv-checks{list-style:none;margin:0;padding:0;display:grid;gap:3px}
.lv-checks li{font-size:13px;padding:3px 6px;border-radius:5px;border:1px solid var(--line);background:var(--bg)}
.lv-checks li.bad{border-color:var(--lv-bad)}.lv-checks li.win{border:2px solid var(--lv-win)}
.lv-tick{display:inline-block;width:16px;font-weight:700}.lv-checks li.ok .lv-tick{color:var(--lv-ok)}.lv-checks li.bad .lv-tick{color:var(--lv-bad)}
.lv-band{position:relative;height:30px;margin:6px 6px 2px;border-top:6px solid var(--line);border-radius:3px}
.lv-bandz{position:absolute;top:-6px;height:6px;background:color-mix(in srgb,var(--lv-win) 40%,transparent)}
.lv-mark{position:absolute;top:-11px;width:3px;height:16px;margin-left:-1px;background:var(--ink)}
.lv-band span{position:absolute;top:2px;transform:translateX(-50%);font-size:11px;color:var(--soft)}
.lv-ag h4{margin:6px 0 3px;font-size:13px}
.lv-al{display:grid;grid-template-columns:1fr 70px 92px;gap:6px;align-items:center;font-size:12.5px;padding:2px 0;border-bottom:1px solid var(--line)}
.lv-al span{color:var(--soft)}.lv-al.bad b,.lv-al.bad .lv-t{color:var(--lv-bad)}.lv-al.warn .lv-t{color:var(--lv-warn)}
.lv-al > div:first-child{min-width:0}
.lv-bar{height:6px;background:var(--line);border-radius:3px;overflow:hidden}.lv-bar i{display:block;height:100%;background:var(--lv-warn)}
.lv-al.bad .lv-bar i{background:var(--lv-bad)}
.lv-t{font-variant-numeric:tabular-nums;text-align:right;font-size:12px}
@media (max-width:760px){
  .lv-row{grid-template-columns:1fr}
  .lv-arrow{height:16px}
  .lv-arrow::before{left:50%;right:auto;top:0;bottom:6px;border-top:0;border-left:2px solid var(--line)}
  .lv-arrow::after{left:calc(50% - 4px);right:auto;top:auto;bottom:0;border:5px solid transparent;border-top:7px solid var(--line);border-bottom:0}
  .lv-arrow.on::before{border-left-color:var(--lv-win)}.lv-arrow.on::after{border-top-color:var(--lv-win)}
  .lv-al{grid-template-columns:1fr 60px 84px}
}`;
  function style(doc) {
    if (!doc || doc.getElementById('lv-style')) return;
    const s = doc.createElement('style'); s.id = 'lv-style'; s.textContent = CSS; doc.head.appendChild(s);
  }

  const API = { check, html, sample, style, CSS, FAN, FOG, LADDER, ALARM_GROUPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LogicView = API;
})(typeof window !== 'undefined' ? window : this);
