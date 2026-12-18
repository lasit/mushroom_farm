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

<a id="logic-view"></a>
## 3. The logic view: what the program decides, and why

Below the Opta panel, the **logic view** draws the program the way the LOGO! simulator did, but with one block per rule instead of dozens of small function blocks:

- **Five lanes,** one per output: fresh-air fans, fog, lights, recirculation fan, alarms. Each reads left to right: what the program reads → its rules → what it drives.
- **The rule in charge is outlined.** For the fans that is the program's own answer to "why are the fans at 5 %?" (door rule, purge, power-up limit, CO₂ demand…), not a guess made by the page. The same answer appears under the outputs ("In charge: door rule"; "Why: off: tank low").
- **The priority ladder** (control sequences §4) sits on top, with the winning row highlighted, and a **state** line: normal, door open, purge, power-up, emergency, degraded.
- **Timers count down:** door rule left, power-up limit left, fog wait after the door, fog lock-out, next fan-proving bump, purge left.
- **Alarm bars fill up to their delay,** for example "room warm: 47 min / 2 h", so you can see an alarm coming before it fires.
- **The event log** adds a line each time the rule in charge changes ("Fans 5 %: door rule", "Fog off: tank low").

**How it stays in step with the program.** The view decides nothing:
1. **Every number in its text** (600 → 1,100 ppm, 20 min, 45 %…) is read from the program's own table of settings (`params()` in `FarmLogic.cpp`). Change a number in the C++ and the view shows the new one, with no other edit.
2. **Every reason and alarm** is named by the program (`fan_reason_name`, `fog_reason_name`, `alarm_name`). If a rule is added or renamed, `tools/live/test_logic_view.js` fails in CI and says what the view is missing. Nothing merges until the view draws it.
3. **The same test plays every scenario** with the real program and checks, every simulated hour, that the outlined rule is the one the program says is in charge.
4. **The same reasons and timers go to Home Assistant** (Modbus registers 17-24, [Opta program §6](./opta_program.md#6-home-assistant-the-modbus-register-map)), and the test checks that list against the program too. Later, the same view can be fed from the real Opta on your home network instead of the simulation.

To change a rule: change the C++ and its rule test, run `firmware/wasm/build.sh`, and fix whatever `test_logic_view.js` lists, if anything. CI does the rest.

## 4. Your own scenarios become tests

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

## 5. What it can and can't tell you

- **It proves:** the program's decisions in every situation you can set up, before any hardware exists, and that the browser, PC and Opta builds share the same rules.
- **It doesn't prove:**
  - **The Opta's own hardware layer.** Reading the A0602, the relays, Modbus to Home Assistant, the saved settings and the clock aren't simulated. That's the next step: the whole Opta program built for a PC with a pretend Opta underneath, answering Home Assistant on the real register addresses ([Opta program §6](./opta_program.md#6-home-assistant-the-modbus-register-map)).
  - **The wiring and the real sensors:** the bench test and commissioning cover those.
  - **The room's exact physics:** the model is simplified until real data calibrates it, starting with the [bag heat test](./sop_bag_heat_test.md). The assumptions to check at commissioning are listed in the [farm management plan §9](./farm_management_plan.md#9-data-from-the-real-room-added-from-the-earlier-discussion).
- **Known limits of the pages (Dec 2026 review):**
  - On the production simulator, showing a day you haven't viewed yet in the day zoom takes about 2 s (days already seen are instant).
  - A heatwave change you record here is saved as one value for the whole scenario (the highest you set), not replayed hour by hour, because the scenario runner uses one heatwave per run.

## 6. Rebuilding the browser copy

Only needed after changing the rules in `firmware/lib/FarmLogic` (Claude does this as part of any rule change):

```bash
firmware/wasm/build.sh                     # needs clang and lld
node tools/live/test_program.js            # identical to the design, all 92 runs
node tools/live/test_scenarios.js          # your saved scenarios
```
