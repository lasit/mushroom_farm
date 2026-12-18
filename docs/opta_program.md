# Opta Program: How the Fruiting-Room Program Is Built and Tested

*Dec 2026. The program that runs on the fruiting-room [Arduino Opta](./opta_system.md). It is written in C++ by an AI agent, from [control_sequences.md](./control_sequences.md), and every change is tested automatically before it can reach the Opta. The code is in the repo's `firmware/` folder.*

## 1. In one paragraph

The rules (fans, fog, lights, alarms) are a small piece of plain C++ that knows nothing about the Opta. On a PC, the same rules are checked two ways: **54 rule tests** (one or more per commissioning test in control_sequences §10), and a **closed-loop simulation** where the program is the controller of the room model, for all **23 scenarios × wet/dry season × oyster/lion's mane = 92 runs**. Today the program gives **exactly the same results as the design** in every run. A thin hardware layer then connects the rules to the Opta's terminals, Home Assistant and the clock. GitHub runs all of this on every change, and builds the program for the Opta.

## 2. What is where

| Part | Folder | What it does |
|---|---|---|
| **Rules** | `firmware/lib/FarmLogic/` | Every rule in control_sequences.md: CO₂, temperature PI, RH, emergency, power-up, door, fog, lights, alarms, purge. Inputs in, outputs out, once a second. No hardware calls |
| **Rule tests** | `firmware/tests/test_rules.cpp` | 54 tests named after the commissioning tests (`t10_door`, `t20_fog_run_timer`…). Each sets inputs, runs the clock forward and checks the outputs and alarm times |
| **Closed-loop simulation** | `firmware/sim/` | Runs the program as the controller of the room model (`tools/model/climate_sim.js`, the same model as the [3D model](../tools/model/index.html) and the [scenario dashboard](../tools/scenarios.html)) and compares every run with the design |
| **Opta program** | `firmware/fruiting_room/` | Reads the terminals, runs the rules each second, writes the outputs. Also Home Assistant (Modbus TCP), saved settings, network time, watchdog. Terminals and network: `config.h` |
| **Automatic checks** | `.github/workflows/firmware.yml` | On every change: rule tests, all 92 simulation runs, and a build for the Opta. The result is shown on each pull request |

## 3. How it is tested

| Level | What | Where | Status (Dec 2026) |
|---|---|---|---|
| 1. Rule tests | Each rule and alarm delay, with exact numbers: CO₂ 850 ppm → exhaust 56 %; door → 5 % and fog off, fog back 2 min after; fan alarm at 1 min naming the fan; room hot alarm at 30 min; boot restarts the delays; settings clamped… | GitHub (Linux) and any PC: `make -C firmware test` | **54 tests, 27,339 checks pass** |
| 2. Closed loop | Whole days in the room model, the program in charge: every scenario in [control_sequences §6](./control_sequences.md#6-scenarios-trigger--actions--recovery--alarm) for both seasons and varieties. Compares **every 5-minute sample** (room temperature, CO₂, RH, pre-con, every fan speed, fog, lights, airflow, cooling, power) and **every alarm: which one and when**, exactly, with the design | GitHub and any PC: `make -C firmware sim` (about 70 s) | **92 of 92 runs identical to the design** |
| 3. Build for the Opta | `arduino-cli` builds the real program for the Opta, with pinned versions: board package arduino:mbed_opta 4.6.0, Arduino_Opta_Blueprint 0.2.9, ArduinoModbus 1.0.9, ArduinoRS485 1.1.1 | GitHub | **Builds**: 13 % of program memory, 13 % of RAM |
| 3b. Browser copy | The same rules compiled to WebAssembly run the [live farm simulator](./live_simulator.md), the 2D animation and the 3D model; checked identical to the design in all 92 runs (same exact comparison). GitHub tests the copy the website actually serves, then rebuilds it from the sources and fails if the two differ by a single byte. Plus your saved scenarios (`firmware/sim/scenarios/`), with the times of their alarms | GitHub | **92 of 92 identical** |

**The program explains itself.** Each step it also reports *why*: the rule in charge of the fans, why the fog is on or off, and every timer. Every number it uses is in one named table. The [logic view](./live_simulator.md#logic-view) draws exactly this, and a test (`tools/live/test_logic_view.js`, run by CI) fails if the view and the program ever disagree.

**What only the rule tests cover.** Some outputs never change the simulated room, so only the rule tests (level 1) check them: the alarm relay and its once-a-minute heartbeat pulse, and the status flags shown in Home Assistant (emergency, fan-proving bump, power-up limit). The rule tests also catch every small deliberate change we tried to their numbers (13 of 13 in the Dec 2026 review). The simulation is what checks the rules working *together* over whole days.
| 4. Bench test | The real Opta, the signal generator on the inputs, a meter on the outputs ([ordering plan §4](./ordering_plan.md#4-bench-test-on-arrival-one-afternoon)) | Your bench | When the parts arrive |

**Why there's no Opta emulator:** nothing can run Opta code on a PC ([Opta system §8](./opta_system.md#8-simulation-and-testing-what-is-and-isnt-possible)). It isn't needed: the rules are the same code on the PC and on the Opta, and only the thin hardware layer is Opta-only. That layer is checked by the build (level 3) and the bench test (level 4).

## 4. How a change is made

1. **Change the spec first**: [control_sequences.md](./control_sequences.md) is the source of truth.
2. Ask the AI agent to change the program to match. It edits the rules, adds or changes a test, and updates the room model's reference controller (`tools/model/climate_sim.js`) so the website and the simulation show the new behaviour too.
3. It opens a pull request. GitHub runs the tests, the 92 simulation runs and the Opta build. The pull request shows the result and a table of every scenario.
4. You read the plain-language summary and merge.
5. **Upload** to the Opta from a laptop (below) and run the related commissioning tests.

## 5. Uploading to the Opta

Each pull request's checks include a ready-built program (the "fruiting_room-opta" download). Or build and upload from a laptop with the Opta on USB-C:

```bash
arduino-cli core install arduino:mbed_opta@4.6.0
arduino-cli lib install "Arduino_Opta_Blueprint@0.2.9" "ArduinoModbus@1.0.9" "ArduinoRS485@1.1.1"
arduino-cli compile --fqbn arduino:mbed_opta:opta --library firmware/lib/FarmLogic firmware/fruiting_room
arduino-cli upload  --fqbn arduino:mbed_opta:opta -p <port> firmware/fruiting_room
```

`arduino-cli board list` shows the port. Before the first upload, set the network address in `firmware/fruiting_room/config.h` (default `192.168.1.50`) and reserve it in the router. After uploading, tag the version in git (`git tag opta-v1`), so going back to the last good program is one command.

**What the Opta does on its own:**
- **At power-up:** it boots in a few seconds, loads the saved settings (variety, season, target, pre-con setpoint) and starts the 5-minute power-up limit.
- **Clock:** it sets its clock from network time every 6 hours (Darwin time, UTC+9:30). The time server's address is looked up once at start-up, so a dead internet link can't stall the program. After a restart it keeps using the clock chip's time (it holds ~10 days without power) if that looks right. With no clock at all, the lights stay on.
- **Watchdog:** if the program ever stops for 10 s, the watchdog restarts the Opta. The alarm relay opens while it is down, and the heartbeat stops, so Home Assistant alerts.
- **Lost contact with an A0602 module:** if a module stops answering, the program treats it as missing until it has answered again for 10 s. Its readings then read 0 mA, so the sensor-fault alarms fire (instead of the last readings staying frozen). After 5 s with no contact the module sets its own outputs: exhaust and recirculation 40 %, supply 31 % (the room stays slightly negative).
- **Changing the variety or season** in Home Assistant loads that pair's target and pre-con setpoint ([§2](./control_sequences.md#2-setpoints)), unless the same write also sets the target or setpoint.

## 6. Home Assistant: the Modbus register map

The Opta is a Modbus TCP server on port 502, unit 1. Values marked × 10 are signed 16-bit (`int16`, `scale: 0.1`).

**Up to 3 computers can read it at once:** Home Assistant, a logger on the home-lab server (Node-RED, Telegraf or a Python script, e.g. into InfluxDB and Grafana), and a laptop or a live session for troubleshooting. Any standard Modbus TCP tool works; nothing here is specific to Home Assistant. A fourth connection replaces the one that has been quiet the longest, and a connection that sends nothing for 5 minutes is closed, so a dead one can't hold a place.

**Modbus has no password.** Anything that can reach port 502 can read the values *and* write the settings below (the program clamps every setting to safe limits). Put the Opta on its own VLAN, or allow port 502 only from Home Assistant and the home-lab server.

**Input registers (read only)**

| Address | Value | Unit |
|---|---|---|
| 0 | CO₂ | ppm |
| 1 / 2 / 3 | Room temperature / RH / pre-con temperature | × 10 |
| 4 / 5 / 6 | Exhaust / supply / recirculation fan | % × 10 |
| 7 | Output bits: 1 fog, 2 lights, 4 alarm relay closed, 8 door rule, 16 emergency, 32 power-up limit, 64 temperature guard, 128 purge, 256 clock set, 512 A0602 #1 answering, 1024 A0602 #2 answering, 2048 fan-proving bump, 4096 last settings save failed | bits |
| 8 / 9 | Alarm bits 0-15 / 16-22 (list below) | bits |
| 10 | Input contacts, 1 = closed: bit 0 UI05 … bit 7 UI12 | bits |
| 11 / 12 / 13 | CO₂ / temperature / RH demand | % × 10 |
| 14 / 15 / 16 | Hours since boot / program version / heartbeat (counts every second) | |
| 17 | **Why the fans have their speed**: 0 CO₂ demand, 1 CO₂ sensor fault, 2 CO₂ over range, 3 temperature loop, 4 humidity demand, 5 emergency, 6 power-up limit, 7 purge, 8 door rule, 9 fan-proving bump | code |
| 18 | **Why the fog is on or off**: 0 on (humidity below the on point), 1 on (rising to the off point), 2 off (waiting for the on point), 3 off (above the off point), 4 door open, 5 just after the door, 6 tank low, 7 leak, 8 locked out after a 30-min run, 9 / 10 sensor-fault timer on / off | code |
| 19 / 20 / 21 / 22 | Seconds left: power-up limit / door rule / fog wait after the door / fog lock-out | s |
| 23 / 24 | Seconds to the next fan-proving bump / temperature loop memory (% × 10) | |

**Alarm bits:** 0 CO₂ high, 1 CO₂ over range, 2 CO₂ sensor, 3 room hot, 4 room warm, 5 room cold, 6 room sensor, 7 RH low, 8 RH high, 9 RH sensor, 10 fog ran 30 min, 11 pre-con warm, 12 pre-con cold, 13 pre-con off setpoint, 14 pre-con probe, 15 supply fan, 16 recirculation fan, 17 exhaust fan, 18 filter dirty, 19 tank low, 20 leak, 21 fruiting door open or switch fault, 22 pre-con door open.

**Holding registers (read and write).** Every value written is checked and clamped by the program, then saved.

| Address | Setting | Range |
|---|---|---|
| 0 | Variety: 0 oyster, 1 lion's mane | 0-1 |
| 1 | Season: 0 wet, 1 dry | 0-1 |
| 2 | Fruiting room target, °C × 10 | 140-240 |
| 3 | Pre-con setpoint, °C × 10 (must match the CoolBot) | 100-220 |
| 4 | Purge: write minutes (1-30; more counts as 30) to run the fans at 100 %; reads the minutes left; write 0 to stop | 0-30 |

Example for Home Assistant's `configuration.yaml` (the rest follow the same pattern):

```yaml
modbus:
  - name: fruiting_opta
    type: tcp
    host: 192.168.1.50
    port: 502
    sensors:
      - name: Fruiting CO2
        slave: 1            # "device_address" in newer Home Assistant versions
        address: 0
        input_type: input
        data_type: int16
        unit_of_measurement: ppm
        scan_interval: 15
      - name: Fruiting temperature
        slave: 1
        address: 1
        input_type: input
        data_type: int16
        scale: 0.1
        precision: 1
        unit_of_measurement: "°C"
        device_class: temperature
```

## 7. Where the program differs from a word in the spec

None at the moment. The two earlier differences were settled in the spec (Dec 2026 review): the power-up limit wins over the emergency rule for the first 5 minutes (§4), and the recirculation fan alarm still works while the door rule is on (it keeps running at 50 %, §7).

## 8. Still to do

- [ ] **Bench test** with the real Opta and modules. Check especially:
  - that the A0602 reads the 4-20 mA sensors as externally powered loops (`pinCurrent`);
  - the fan output scale (0-10 V = 0-100 %);
  - the fallback speeds when the module loses contact (40 % exhaust, 31 % supply; the DAC's full scale is 11 V), and that unplugging a module raises the sensor-fault alarms;
  - the internet clock with the internet unplugged (no restarts), and the lights after a restart with no internet;
  - that settings survive a power cut (saved in the Opta's flash);
  - the alarm relay's heartbeat.
- [ ] Add a build on Arduino's new Zephyr board package (the versions above are pinned; move deliberately) ([Opta system §8](./opta_system.md#8-simulation-and-testing-what-is-and-isnt-possible)).
- [ ] Home Assistant: add the full register list and the purge button.
- [x] Purge scenario: `firmware/sim/scenarios/purge-after-blackout.json`, run by CI.
- [ ] The pasteurisation Opta, once its equipment is listed ([Opta system §9](./opta_system.md#9-the-pasteurisation-controller-later)).
