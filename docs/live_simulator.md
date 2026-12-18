# Live Farm Simulator: The Real Program, Running the Room

*Dec 2026. **Open the [live farm simulator](../tools/live/index.html).** The fruiting-room program, the same C++ that goes on the Opta, runs here in your browser, controlling the room model in real time or up to an hour per second. Flip a switch (open a door, kill a fan, cut the power, break a sensor) and watch what the program does: the fans, the fog, the alarms, and what the Opta's terminals see. Record what you did and it becomes an automatic test.*

## 1. How it works

```
firmware/lib/FarmLogic  (the rules, C++)
   ├─► Opta build (arduino-cli)              → the real controller
   ├─► PC build (g++)                        → rule tests, closed-loop simulation
   └─► WebAssembly build (clang, 7.5 KB)     → tools/live/farm_program.js → every page in the browser
                                                      │
       room model (tools/model/climate_sim.js) ◄──────┘  the program is the room's controller
```

- **Same code everywhere.** The browser copy is the same C++ file compiled to WebAssembly, a format every browser can run. It isn't a JavaScript rewrite.
- **Proven identical.** On every change, GitHub rebuilds it and runs it through all 23 scenarios in both seasons for both varieties (92 runs). The room it produces must match the design exactly, sample by sample, with the same alarms at the same moments. GitHub tests the very file this page loads, and fails if a fresh build from the sources differs from it by a single byte. Today the largest difference is **0**.
- **It can't go stale.** The browser copy carries a fingerprint of its C++ sources. If someone changes the rules without rebuilding it, the check fails.

## 2. What you can do on the page

| | |
|---|---|
| **Time** | Play, pause, step 15 minutes, restart. Speed from real time up to 1 hour per second |
| **The farm** | Season, variety, number of bags, pre-con setpoint (as set on the CoolBot), heatwave |
| **Switches** | Fruiting door open; door switch wire broken (reads open while shut); pre-con door; power cut; split failed; supply, exhaust or recirculation fan dead; fog tank empty; water leak; intake filter 30-80 % blocked; CO₂ sensor dead or reading 300 ppm low; room temperature sensor dead or reading 2 °C high; humidity sensor dead; pre-con probe dead; **purge** (the Home Assistant button: fans 100 % for 10 min) |
| **The rooms** | A live diagram: fans turning at their speed, fog, doors, the split, the alarm light |
| **What the Opta sees** | Its 8 inputs (lit when the contact is closed), the A0602 sensor currents in mA and fan voltages, the 4 relays, the program's states (door rule, fan proving, emergency, power-up limit, temperature guard, purge), and the **active alarms named by the program itself** |
| **Live curves** | Room, pre-con and shed temperature against the target; CO₂ against 1000 ppm; humidity with the fog; fan speeds with the door and alarm-relay strips. The last 6 h, 24 h or 3 days |
| **Event log** | Every switch you flip, every alarm raised and cleared, with the simulated time |
| **Scenarios** | Play any of the 23 standard scenarios, or import one of yours |

**The 2D animation and the 3D model** now run on the real program too. Their **Real Opta program** button is on by default; turn it off to use the room model's own copy of the rules (which gives identical results).

## 3. Your own scenarios become tests

1. On the simulator, press **Record my switches**, play out what you want to check (e.g. "power cut at night, then I open the door straight away"), and press **Stop**.
2. **Export as a scenario.** It saves a small file with the starting conditions, every switch with its time, and some expectations taken from your run:
   - which alarms are allowed
   - the highest room temperature
   - the highest CO₂
3. Edit the expectations if you like, then put the file in `firmware/sim/scenarios/` (send it to Claude, or commit it).
4. From then on GitHub replays it with the real program on every change and fails if the program does something the file doesn't allow.

A scenario file:

```json
{
 "title": "Heatwave with a half-blocked filter",
 "season": "wet", "variety": "oyster", "bags": 128, "hot": 4,
 "set": {"filterClog": 0.5},
 "events": [[10, {"door": true}], [10.25, {"door": false}]],
 "expect": {"alarms": ["Filter dirty"], "noAlarmsExcept": ["Filter dirty", "Room warm"], "maxRoomC": 24, "maxCO2": 1000}
}
```

- **Events:** a time in hours from the start of the day (26 = 02:00 the next day), and what changes then. The same names as the switches: `door`, `pdoor`, `power`, `fault` (split), `supplyFail`, `exhaustFail`, `recircFail`, `tankEmpty`, `leak`, `filterClog`, `co2Dead`, `co2Offset`, `tempDead`, `tempOffset`, `rhDead`, `preDead`, `bags`, `purge` (minutes).
- **Expectations:**
  - `alarms`: these must fire
  - `noAlarmsExcept`: nothing else may fire
  - `maxRoomC`, `minRoomC`, `maxCO2`, `minRH`
- **Alarm names** are the program's own, as shown on the page.

Two are saved already:

| Scenario | What it shows |
|---|---|
| **Blackout, then purge before going in** | After 4 h off, CO₂ is about 9,700 ppm and the fans go straight to 100 %. A purge at 02:05 brings it to about 650 ppm by 02:20, so opening the door then drops the fans to 5 % as usual |
| **Heatwave with a half-blocked filter** | The filter alarm fires at once and the room stays under 24 °C (with a "room warm" alarm) |

## 4. What it can and can't tell you

- **It proves:** the program's decisions in every situation you can set up, before any hardware exists, and that the browser, PC and Opta builds share the same rules.
- **It doesn't prove:**
  - **The Opta's own hardware layer.** Reading the A0602, the relays, Modbus to Home Assistant, the saved settings and the clock aren't simulated. That's the next step: the whole Opta program built for a PC with a pretend Opta underneath, answering Home Assistant on the real register addresses ([Opta program §6](./opta_program.md#6-home-assistant-the-modbus-register-map)).
  - **The wiring and the real sensors:** the bench test and commissioning cover those.
  - **The room's exact physics:** the model is simplified until real data calibrates it, starting with the [bag heat test](./sop_bag_heat_test.md).

## 5. Rebuilding the browser copy

Only needed after changing the rules in `firmware/lib/FarmLogic` (Claude does this as part of any rule change):

```bash
firmware/wasm/build.sh                     # needs clang and lld
node tools/live/test_program.js            # identical to the design, all 92 runs
node tools/live/test_scenarios.js          # your saved scenarios
```
