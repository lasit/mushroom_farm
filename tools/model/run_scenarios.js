// Run every scenario for wet/dry season x oyster/lion's mane and print a summary.
// Usage: node tools/model/run_scenarios.js [--json out.json] [--short]   (--short: first alarm only)
global.window = {};
require('./climate_sim.js'); require('./scenarios.js');
const { SCENARIOS, run } = window.Scenarios;
const combos = [['wet', 'oyster'], ['wet', 'lion'], ['dry', 'oyster'], ['dry', 'lion']];
const out = {};
for (const [season, variety] of combos) {
  const base = run(SCENARIOS[0], { season, variety, bags: window.ClimateSim.FULL_BAGS }).rows;
  for (const sc of SCENARIOS) {
  const r = run(sc, { season, variety, bags: window.ClimateSim.FULL_BAGS }, base);
  out[`${sc.id}|${season}|${variety}`] = r.summary;
}}
const a = process.argv;
if (a.includes('--json')) require('fs').writeFileSync(a[a.indexOf('--json') + 1], JSON.stringify(out, null, 1));
const head = t => (t.startsWith('Fan failure') ? t : t.split(': ')[0]).replace(/\.$/, '');
const f = x => x.toFixed(1), short = a.includes('--short');
for (const [season, variety] of combos) {
  console.log(`\n### ${season === 'wet' ? 'Wet' : 'Dry'} season, ${variety === 'oyster' ? 'oyster (target 20 °C' : "lion's mane (target 18 °C"}, pre-con ${window.ClimateSim.defaultSetp(variety, season)} °C), ${window.ClimateSim.FULL_BAGS} bags of ${window.ClimateSim.BAG_KG} kg\n`);
  console.log('| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |');
  console.log('|---|---|---|---|---|---|---|---|---|');
  for (const sc of SCENARIOS) {
    const s = out[`${sc.id}|${season}|${variety}`];
    const hm = t => `${String(Math.floor(t % 24)).padStart(2, '0')}:${String(Math.round((t % 1) * 60) % 60).padStart(2, '0')}`;
    const al = !s.alarms.length ? 'none' : short
      ? `${hm(s.alarms[0].t)} ${head(s.alarms[0].text)}${s.alarms.length > 1 ? ` (+${s.alarms.length - 1} more)` : ''}`
      : s.alarms.map(x => `${hm(x.t)} ${head(x.text)}`).join('; ');
    console.log(`| ${sc.title} | ${f(s.Tr[0])}-${f(s.Tr[1])} | ${s.C[1]} | ${Math.round(s.RH[0])}-${Math.round(s.RH[1])} | ${f(s.TpMax)} | ${s.hOutT} / ${s.hHighC} / ${s.hOutRH} | ${s.recoverMin == null ? (sc.noEnd ? 'until fixed' : sc.events.length ? 'not within the run' : '-') : s.recoverMin + ' min'} | ${al} | ${s.kwhDay} |`);
  }
}
