// Closed-loop test: every scenario in the room model (tools/model/scenarios.js), for wet/dry season ×
// oyster/lion's mane, run twice:
//   1. with the model's reference controller (the design that docs/control_sequences.md §9 reports), and
//   2. with the real fruiting-room program (FarmLogic, C++) as the controller, through sim/bridge.cpp.
// The program passes when, scenario by scenario, every 5-minute sample (room, fans, fog, lights, power)
// is identical and the same alarms fire at the same moments. Usage: node sim/closed_loop.js --bridge build/sim_bridge [--report out.md] [--only id]
'use strict';
const fs = require('fs'), cp = require('child_process'), os = require('os'), path = require('path');

global.window = {};
require('../../tools/model/climate_sim.js');
require('../../tools/model/scenarios.js');
const Sim = window.ClimateSim, { SCENARIOS, run } = window.Scenarios;

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const bridgeExe = path.resolve(arg('--bridge', path.join(__dirname, '..', 'build', 'sim_bridge')));
const reportFile = arg('--report', null), only = arg('--only', null);

// ---- talk to the program through two named pipes, synchronously (one step = one line each way) ----
class Bridge {
  constructor(exe) {
    // opening a pipe waits for the other end, so check the program can start at all (else this would hang)
    try { fs.accessSync(exe, fs.constants.X_OK); } catch (e) { throw new Error(`bridge not found or not executable: ${exe} (run make -C firmware build/sim_bridge)`); }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'farm-sim-'));
    this.req = path.join(dir, 'req'); this.resp = path.join(dir, 'resp'); this.dir = dir;
    cp.execFileSync('mkfifo', [this.req, this.resp]);
    this.child = cp.spawn(exe, [this.req, this.resp], { stdio: ['ignore', 'inherit', 'inherit'] });
    this.w = fs.openSync(this.req, 'w'); this.r = fs.openSync(this.resp, 'r');
    this.buf = Buffer.alloc(1 << 16); this.pending = '';
  }
  call(line) {
    fs.writeSync(this.w, line + '\n');
    while (!this.pending.includes('\n')) {
      const n = fs.readSync(this.r, this.buf, 0, this.buf.length, null);
      if (n === 0) throw new Error('bridge closed');
      this.pending += this.buf.toString('utf8', 0, n);
    }
    const i = this.pending.indexOf('\n'), l = this.pending.slice(0, i);
    this.pending = this.pending.slice(i + 1);
    if (l === 'error') throw new Error('bridge rejected: ' + line);
    return l;
  }
  close() { try { fs.writeSync(this.w, 'Q\n'); fs.closeSync(this.w); fs.closeSync(this.r); } catch (e) { /* already gone */ } fs.rmSync(this.dir, { recursive: true, force: true }); }
}

// Alarm ids: the bit numbers in FarmLogic.h, and the reference model's alarm texts that mean the same
const ALARMS = [
  ['CO2_HIGH', /^CO₂ above 1500/], ['CO2_OVER_RANGE', /^CO₂ above the sensor range/], ['CO2_SENSOR', /^CO₂ sensor fault/],
  ['ROOM_HOT', /^Fruiting room more than 4/], ['ROOM_WARM', /^Fruiting room more than 2/], ['ROOM_COLD', /^Fruiting room more than 6/],
  ['ROOM_SENSOR', /^Room temperature sensor fault/], ['RH_LOW', /^Humidity below 75/], ['RH_HIGH', /^Humidity above 98/],
  ['RH_SENSOR', /^Humidity sensor fault/], ['FOG_RUN_TIMER', /^Fog ran 30/], ['PRECON_WARM', /^Pre-con room more than 4/],
  ['PRECON_COLD', /^Pre-con room more than 3/], ['PRECON_OFF_SETPOINT', /^Pre-con room more than 1\.5/], ['PRECON_SENSOR', /^Pre-con probe fault/],
  ['SUPPLY_FAN', /^Fan failure: supply/], ['RECIRC_FAN', /^Fan failure: recirculation/], ['EXHAUST_FAN', /^Fan failure: exhaust/],
  ['FILTER_DIRTY', /^Intake filter dirty/], ['TANK_LOW', /^Fog tank low/], ['LEAK', /^Water leak/],
  ['DOOR_OPEN_LONG', /^Fruiting room door open/], ['PRECON_DOOR_LONG', /^Pre-con door open/]
];
const idOfText = t => { if (/^Power cut/.test(t)) return 'POWER'; const a = ALARMS.find(([, re]) => re.test(t)); if (!a) throw new Error('unknown alarm text: ' + t); return a[0]; };

function programController(bridge, variety, season, setp) {
  bridge.call(`S ${variety === 'oyster' ? 0 : 1} ${season === 'dry' ? 1 : 0} ${variety === 'oyster' ? 20 : 18} ${setp}`);
  bridge.call('B'); bridge.call('W');                                // the reference starts as if running
  let off = false;
  return {
    off() { off = true; },
    resetTimers() { bridge.call('Z'); },
    tick(m, h) {
      if (off) { bridge.call('B'); off = false; }                      // power back: the Opta boots
      const flags = (m.filterDirty ? 1 : 0) | (m.door ? 2 : 0) | (m.pdoor ? 4 : 0) | (m.tankOk ? 8 : 0) | (m.supplyOk ? 16 : 0)
        | (m.recircOk ? 32 : 0) | (m.exhaustOk ? 64 : 0) | (m.leakIn ? 128 : 0);
      const r = bridge.call(`T ${m.co2} ${m.room} ${m.rh} ${m.precon} ${flags} ${m.hour} ${h * 3600}`).split(' ').map(Number);
      return { ex: r[0], su: r[1], rec: r[2], fog: !!r[3], lights: !!r[4], doorRule: !!r[5], alarms: r[6], co2d: r[7], tmpd: r[8], rhd: r[9] };
    }
  };
}
// The program's alarms, as ids (plus the power cut that Home Assistant raises)
const programAlarms = S => !S.power ? ['POWER'] : ALARMS.filter((a, i) => (S.ctrlAlarms >>> i) & 1).map(([id]) => id);

// ---- comparison. The program and the reference are compared exactly: every field of every 5-minute
// sample, and every alarm (which one, and when). Both run the same floating-point code on the same
// machine, so any difference is a real rule change. --tolerant restores the old summary margins (for
// trying out a deliberate change to the design before the reference is updated) ----
const tolerant = process.argv.includes('--tolerant');
const TOL = { T: 0.3, C: 40, Cpct: 0.04, RH: 3, hours: 0.75, alarmMin: 10, kwh: 0.05 };
const ROW_KEYS = ['Tr', 'RH', 'C', 'Cm', 'Tp', 'ex', 'su', 'rec', 'fog', 'lights', 'Q', 'cool', 'kw', 'alarm'];
function compareRows(refRows, progRows) {
  const problems = [];
  if (refRows.length !== progRows.length) return [`${progRows.length} samples vs ${refRows.length}`];
  for (let i = 0; i < refRows.length && problems.length < 3; i++) {
    const a = refRows[i], b = progRows[i];
    const keys = ROW_KEYS.filter(k => a[k] !== b[k]);
    if (keys.length) problems.push(`at ${a.t.toFixed(2)} h: ${keys.map(k => `${k} ${b[k]} vs ${a[k]}`).join(', ')}`);
  }
  return problems;
}
// alarms as "id@time" (time to the step), in the order they first appeared
const alarmKeys = list => list.map(a => `${a.id || idOfText(a.text)}@${a.t.toFixed(4)}`);
function compareAlarms(refAlarms, progAlarms) {
  const r = alarmKeys(refAlarms), p = alarmKeys(progAlarms.map(a => ({ id: a.text, t: a.t })));
  return r.join() === p.join() ? [] : [`alarms differ: program ${p.join(' ') || 'none'} / design ${r.join(' ') || 'none'}`];
}

module.exports = { Bridge, programController, programAlarms, idOfText, compareRows, compareAlarms, Sim, SCENARIOS, run, bridgeExe };
if (require.main === module) {
const combos = [['wet', 'oyster'], ['wet', 'lion'], ['dry', 'oyster'], ['dry', 'lion']];
const bridge = new Bridge(bridgeExe);
const t0 = Date.now();
const results = [];
let failures = 0;
try {
  for (const [season, variety] of combos) {
    const base = run(SCENARIOS[0], { season, variety, bags: Sim.FULL_BAGS }).rows;
    for (const sc of SCENARIOS) {
      if (only && sc.id !== only) continue;
      const refRun = run(sc, { season, variety, bags: Sim.FULL_BAGS }, base), ref = refRun.summary;
      const setp = Sim.defaultSetp(variety, season);
      const ctrl = programController(bridge, variety, season, setp);
      const progRun = run(sc, { season, variety, bags: Sim.FULL_BAGS, ctrl, alarmsOf: programAlarms }, base), prog = progRun.summary;
      const problems = tolerant ? [] : [...compareRows(refRun.rows, progRun.rows), ...compareAlarms(ref.alarms, prog.alarms)];
      if (tolerant) {
      const near = (name, a, b, tol) => { if (Math.abs(a - b) > tol) problems.push(`${name} ${a} vs ${b}`); };
      near('room min °C', prog.Tr[0], ref.Tr[0], TOL.T); near('room max °C', prog.Tr[1], ref.Tr[1], TOL.T);
      near('CO₂ max ppm', prog.C[1], ref.C[1], Math.max(TOL.C, ref.C[1] * TOL.Cpct));
      near('RH min %', prog.RH[0], ref.RH[0], TOL.RH); near('RH max %', prog.RH[1], ref.RH[1], TOL.RH);
      near('h off temp', prog.hOutT, ref.hOutT, TOL.hours); near('h high CO₂', prog.hHighC, ref.hHighC, TOL.hours);
      near('h off RH', prog.hOutRH, ref.hOutRH, 2 * TOL.hours);
      near('kWh/day', prog.kwhDay, ref.kwhDay, Math.max(0.3, ref.kwhDay * TOL.kwh));
      const first = list => { const m = {}; for (const a of list) { const id = a.id || idOfText(a.text); if (!(id in m)) m[id] = a.t; } return m; };
      const ra = first(ref.alarms), pa = first(prog.alarms.map(a => ({ id: a.text, t: a.t })));
      for (const id of new Set([...Object.keys(ra), ...Object.keys(pa)])) {
        if (!(id in pa)) problems.push(`alarm ${id} missing (reference at ${ra[id].toFixed(2)} h)`);
        else if (!(id in ra)) problems.push(`extra alarm ${id} at ${pa[id].toFixed(2)} h`);
        else if (Math.abs(pa[id] - ra[id]) * 60 > TOL.alarmMin) problems.push(`alarm ${id} at ${pa[id].toFixed(2)} h vs ${ra[id].toFixed(2)} h`);
      }
      }
      const pa = {}; for (const a of prog.alarms) if (!(a.text in pa)) pa[a.text] = a.t;
      if (problems.length) failures++;
      results.push({ sc, season, variety, ref, prog, problems, alarms: Object.keys(pa) });
      const tag = problems.length ? 'FAIL' : 'ok  ';
      console.log(`${tag} ${season}/${variety.padEnd(6)} ${sc.id.padEnd(14)} room ${prog.Tr[0].toFixed(1)}-${prog.Tr[1].toFixed(1)} °C  CO₂ ≤ ${prog.C[1]}  RH ${Math.round(prog.RH[0])}-${Math.round(prog.RH[1])} %  alarms: ${Object.keys(pa).join(', ') || 'none'}${problems.length ? '\n       ' + problems.join('\n       ') : ''}`);
    }
  }
} finally { bridge.close(); }

console.log(`\n${results.length} scenario runs, ${failures} failed, ${((Date.now() - t0) / 1000).toFixed(0)} s`);

if (reportFile) {
  const f = x => x.toFixed(1), lines = [];
  for (const [season, variety] of combos) {
    lines.push(`\n#### ${season === 'wet' ? 'Wet' : 'Dry'} season, ${variety === 'oyster' ? 'oyster' : "lion's mane"}\n`);
    lines.push('| Scenario | Room °C | CO₂ max | RH % | Alarms (program) | Same as the design? |', '|---|---|---|---|---|---|');
    for (const r of results.filter(x => x.season === season && x.variety === variety))
      lines.push(`| ${r.sc.title} | ${f(r.prog.Tr[0])}-${f(r.prog.Tr[1])} | ${r.prog.C[1]} | ${Math.round(r.prog.RH[0])}-${Math.round(r.prog.RH[1])} | ${r.alarms.map(a => a.toLowerCase().replace(/_/g, ' ')).join(', ') || 'none'} | ${r.problems.length ? '**no**: ' + r.problems.join('; ') : 'yes'} |`);
  }
  fs.writeFileSync(reportFile, lines.join('\n') + '\n');
}
process.exit(failures ? 1 : 0);
}
