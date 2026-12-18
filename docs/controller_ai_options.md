# Controller Options When an AI Writes the Code

*Dec 2026. Research note, now decided (below). The LOGO! 9 program was built to Stage 6 of the [program guide](./logo9_program_guide.md), and the LOGO! hardware is not yet ordered. This page asks one question: **if the whole control program should be written, tested and maintained by an AI agent, as text in this repo, which controller should the room use?** It compares about 20 controllers against the room's real I/O and rules, and sketches how testing, simulation and a learning AI agent would work.*

> **Decision (owner, Dec 2026): Arduino Opta RS485 (Finder "Opta Plus") + 2 × Opta Analog Expansion (A0602) + 1 × Opta Digital Expansion (D1608E), programmed in C++: $1,509 inc GST for the controller parts** (vs $1,948 for the LOGO! set). The RS485 model rather than the Lite, for growth over Modbus RTU; a second Opta RS485 will run pasteurisation later. Full system: [Opta control system](./opta_system.md). The comparison below was written before the decision and is kept as the record of why. Runner-up: **Revolution Pi Connect 5** + DIO + 2 × AIO, programmed in Python, about $3,400 inc GST.

Prices are from Australian retailer listings found in Dec 2026 (element14, DigiKey AU, Core Electronics, RS Australia). Some came from search snippets, not live pages: **check stock and price before ordering.** Points marked *(verify)* could not be confirmed from a datasheet.

## 1. Why change: the LOGO! can't be written as text

LOGO! programs only exist as diagrams drawn in Soft Comfort (a proprietary `.lsc` file). That means:

- **An AI can explain and check the program, but not write it.** Every change is drawn by hand, block by block.
- **No history of what changed.** Git can't show a diff inside an `.lsc` file.
- **Tests are manual.** The simulator is good, but each test in the guide is clicked through by hand, every time something changes.
- **Upkeep grows with every rule.** 23 alarms, overrides, seasons and varieties end up as 150-250 blocks that only a person with Soft Comfort open can change.

With a controller programmed in text, the same rules become code in this repo. An AI agent can write it, run every test from [control_sequences.md §10](./control_sequences.md#10-commissioning-tests) automatically on every change, run the room model against it, and show you the result before anything reaches the room.

The LOGO! work so far is not wasted: the stage guide and its test tables were a precise specification for the automated tests. (Since done: the tests are in `firmware/tests/test_rules.cpp`, written from control_sequences.md; two rules differ from the LOGO! version, so the guide's test values are not the current spec.)

## 2. What the controller has to do

From the [I/O map](./automation_system.md#io-configuration) and [control sequences](./control_sequences.md):

| Need | Count | Signal |
|---|---|---|
| Digital inputs | 8 (+ spares wanted) | 24 V DC: filter switch, 2 doors, tank low, 3 fan-fail switches, leak |
| Analogue inputs | 4 | 4-20 mA: CO₂, room temperature, room RH, pre-con temperature |
| Analogue outputs | 3 | 0-10 V: exhaust, supply and recirculation EC fans |
| Relay outputs | 3 + spare | Fog (via interface relay + hard-wired interlocks), lights, fail-safe alarm |
| Network | Ethernet | Home Assistant reads values and writes settings (Modbus TCP today) |
| Environment | | IP66 box on the pre-con front wall, in the garage: expect 35-45 °C inside the box on a bad day |
| Nice to have | | Real-time clock (lights), watchdog, settings kept through a power cut |

**For "AI writes all the code", three more things matter:**

1. **The program is plain text** that can live in git.
2. **It builds and tests on Linux with no licence or Windows PC**, so it can run on GitHub Actions on every change (the same way the farm hub site builds today).
3. **The logic can be run on a PC against a room model**, not only on the real controller.

## 3. Everything looked at

Four families, about 20 products.

### 3.1 Arduino-type industrial controllers (C++)

| | Arduino Opta + A0602 | Industrial Shields ESP32 PLC 21+ | Portenta Machine Control | CONTROLLINO MAXI Automation | NORVI ENET / KinCony |
|---|---|---|---|---|---|
| I/O fit | ✅ with 2 × A0602 (see §4) | ✅ one unit | ⚠️ only 3 × 4-20 mA, no relays | ❌ only 2 AO, 4-20 mA by resistors | ❌ AO needs add-ons (NORVI); no 4-20 mA (KinCony) |
| 4-20 mA inputs | Real current inputs, 16-bit | Via 500 Ω resistors, 10-bit | Real, 3 only | Via resistors, 10-bit | NORVI -I: real 16-bit |
| Operating temperature | −20…50 °C | 0…60 °C | −40…85 °C | 0…55 °C | not found |
| Certification | **cULus**, CE (made with Finder) | not found | not found | EN 61131-2, no UL | not found |
| Text + Linux CI | ✅ arduino-cli / PlatformIO | ✅ | ✅ | ✅ (8-bit chip, tight memory) | ✅ (ESPHome too) |
| Price (AUD) | ~$1,000-1,050 inc GST | ~US$300 + relays; no AU retailer found | ~$610 inc GST | ~$550 inc GST | ~US$120-150 |
| Verdict | **Best fit** | Good second, weaker docs and supply | Only if heat is the main worry | Not enough analogue | Hobby or semi-industrial |

### 3.2 Linux industrial controllers (Python, C, Rust)

| | Revolution Pi Connect 5 + DIO + 2 × AIO | Unipi Patron M527 | Sfera Iono Pi Max v2 | Industrial Shields Raspberry PLC 38AR | Opto 22 groov EPIC |
|---|---|---|---|---|---|
| I/O fit | ✅ (each AIO has 4 AI + 2 AO) | ✅ one box, *if* its inputs take 4-20 mA *(verify)* | ⚠️ only 2 AO | ⚠️ 0-10 V inputs only | ✅ modular |
| Operating temperature | **−25…60 °C** | not found | not found | 0…50 °C | industrial |
| Storage / watchdog | eMMC, hardware watchdog | eMMC, watchdog | eMMC, separate watchdog chip | | |
| Text + Linux CI | ✅ Python against a fake process image | ✅ Python / Modbus | ✅ | ✅ | ✅ (free shell licence) |
| Price (AUD) | ~$3,100 ex GST (~$3,400 inc) | ~$1,300 (import) | ~US$1,100 + AO | from ~€490 | over $6,000 |
| AU supply | **Good**: RS, Core, DigiKey AU | Import | Mouser/DigiKey | RS AU | Distributor |
| Verdict | **Runner-up**: most margin, one box for control + data | Worth a look if 4-20 mA confirmed | One AO short | Too hot-sensitive | Overkill |

### 3.3 Conventional PLCs programmed in Structured Text

All of these can be programmed in IEC Structured Text (a text language), but in practice the *project* is still a binary file built by a Windows-only program, often with paid add-ons for git.

| | Text in git | Build/test on Linux CI | Cost (rough) | Verdict |
|---|---|---|---|---|
| **Beckhoff CX7000 + TwinCAT 3** | ✅ best of the PLCs: one XML file per program unit; TcUnit tests | ❌ needs Visual Studio on Windows (a CI runtime exists, still Windows) | ~$2-3k + paid Modbus TCP and MQTT licences *(verify)* | Best "real PLC" option, but needs a Windows build PC |
| **WAGO PFC200 / CC100 (CODESYS)** | ⚠️ needs the CODESYS Git add-on (~€550/year) | ❌ Windows only | PFC200 kit ~$3-3.5k; the CC100 can't do 4 AI + 3 AO | Solid hardware, awkward for AI |
| **Phoenix Contact PLCnext** | ✅ for its C++ side; ❌ the IEC side is a Windows project file | ✅ C++ builds on Linux (plcncli) | ~$3-4k with Axioline I/O | Good local support, mixed workflow |
| Eaton easyE4, Schneider M221/M241, Allen-Bradley Micro800, Mitsubishi FX5, Omron NX1P2, Unitronics, Delta | ❌ binary projects | ❌ | $600-2,000 + software | Ruled out for this goal |
| Siemens SIMATIC AX | ✅ excellent (text, VS Code, unit tests on Linux) | ✅ | S7-1500 only, restricted sales | Right idea, far too big |

### 3.4 Open-source and home-automation routes

| | Notes | Verdict |
|---|---|---|
| **OpenPLC** | Structured Text as plain text, compiles on Linux, can target the Opta or a Raspberry Pi | Adds an IEC layer without a real PLC behind it. Plain C++ on the Opta is simpler |
| **ESPHome / Home Assistant automations** | YAML, very AI-friendly | Fine for monitoring. Not for the only thing keeping the room alive: depends on a computer and Wi-Fi |
| **4diac (IEC 61499)** | Open source, small community | No advantage here |

### 3.5 For reference: the current plan

| | Siemens LOGO! 9 (12/24RCE + DM8 + 3 × AM4) |
|---|---|
| I/O fit | ✅ with spares |
| Operating temperature | 0…55 °C |
| Text + Linux CI | ❌ drawings only |
| Price | $1,948 inc GST (parts + software) |
| Strengths | Simple, known by electricians, built-in display, simulator |

## 4. Recommended: Arduino Opta + 2 × Opta Analog Expansion

### 4.1 The parts

As decided (Dec 2026). Full detail of each module and the terminal map: [Opta control system](./opta_system.md#4-the-fruiting-room-controller).

| Part | Order code | What it does here | Price (Core Electronics / element14, inc GST, Dec 2026) |
|---|---|---|---|
| Arduino Opta RS485 (Finder "Opta Plus") | AFX00001 | 8 inputs (24 V digital) → the 8 digital inputs. 4 relays, 10 A → fog interface relay, lights interface relay, alarm, spare. Ethernet, **RS485** (Modbus RTU for later devices), real-time clock | $294.95 |
| Opta Analog Expansion A0602 #1 | AFX00007 | 4 channels as 4-20 mA inputs (CO₂, TR, RH, TP) + 2 as 0-10 V outputs (exhaust, supply) | $394.95 |
| Opta Analog Expansion A0602 #2 | AFX00007 | 1 × 0-10 V output (recirculation) + 6 spare channels (spare sensors, a PT100, a 4th fan) | $394.95 |
| Opta Digital Expansion D1608E | AFX00005 | 16 spare inputs + 8 spare relays | $269.95 |
| Finder 78 series 24 V DC 2.5 A DIN supply | 78.60.1.230.2402 | Same job as the LOGO!Power | $154.33 |
| **Controller total** | | | **$1,509** |

Unchanged from the LOGO! plan: the box, fog and lights interface relays, fused terminals, Ethernet switch, sensors, fans, signal generator. Not needed: Soft Comfort licence, TDE display (Home Assistant on a phone or tablet replaces it; a 7" Modbus panel can go in the door later).

**Why RS485, not the Lite:** the same Opta with an RS485 port (about $20-50 more). That port is how the system grows: energy meters, thermocouple modules, remote I/O, panel instruments, all over Modbus RTU. The WiFi model adds only Wi-Fi, which a cabled controller doesn't need.

**Why two A0602s:** each A0602 has 8 channels that can each be an input or an output, but its datasheet recommends **no more than 2 outputs at once** (heat inside the module). Three fans need three outputs. (Running the third fan from a PWM output was the cheaper alternative; the owner chose room to grow instead.)

**Why the D1608E:** the Opta's 8 inputs are all used, as on the LOGO! base. The D1608E gives 16 inputs and 8 relays spare from day one (purge button, second leak float, AKIMist air switch, a heater).

### 4.2 Why this one

- **Industrial enough:** UL-listed, DIN rail, 24 V, 10 A relays, made with Finder (the relay maker). Real 4-20 mA inputs at 16-bit, better than the LOGO!'s 10-bit.
- **Built for AI:** plain C++, builds with `arduino-cli` or PlatformIO on Linux, so GitHub Actions can compile and test every change. No licences anywhere.
- **Cheapest** of the options that fit, and in stock at three Australian retailers.
- **Largest community**, which also means AI models know it well.

### 4.3 What to watch

| Risk | What to do |
|---|---|
| **Heat: rated to 50 °C** (LOGO! 55 °C, RevPi 60 °C). The box may reach 40-45 °C | Keep the box out of the sun and away from the split's outdoor unit. Log the box temperature (one spare A0602 channel or the CO₂ sensor's own reading) for one hot season. Revisit if it passes 45 °C |
| **Mbed → Zephyr core.** Arm's Mbed OS reached end of life in July 2026. Arduino's new Zephyr core went stable that month and lists the Opta | Start on whichever core supports the A0602 fully (check first), pin the exact version in the repo, and move cores deliberately, with the tests as a safety net |
| **No display or keypad on the box** | Settings come from Home Assistant. The hand/off/auto override switches in the [electrician brief](./electrician_brief.md) still work without any controller |
| **Things the LOGO! did for free must be written:** start-up state, settings kept through a power cut, watchdog | They become explicit requirements with their own tests (§5.2) |
| **Modbus TCP server in a sketch** (ArduinoModbus) works but has connection limits on the current core | Only Home Assistant connects. MQTT is an alternative |
| **Fewer electricians know it** | Wiring is ordinary 24 V / 4-20 mA / 0-10 V. Only the program is different, and the program is the AI's job |

### 4.4 When to pick the Revolution Pi instead

Choose the **Revolution Pi Connect 5 + DIO + 2 × AIO (+ optional relay module)** if:
- the box will run hotter than ~45 °C (rated to 60 °C), or
- you want one box that runs the control program **and** the data logging and AI side (it's a full Linux computer with eMMC storage and a hardware watchdog).

The cost is about $2,300 more, plus a Linux system to look after (OS updates, a read-only root file system). The control program would be Python, which AI writes just as well. The testing approach in §5 is the same.

## 5. How AI-written code gets tested

### 5.1 The shape of the code

```
firmware/
  logic/        pure C++: the rules. Inputs in, outputs out, no hardware
  io_opta/      thin layer: reads Opta and A0602 terminals, writes outputs
  tests/        one test per rule and per commissioning test
  sim/          runs logic/ against the room model for whole days
```

The key idea: **the rules don't know they're on an Opta.** Every 1 s the controller reads all inputs into one record, calls the logic, and writes the outputs. On a PC, the same logic gets its inputs from a test or from the room model instead.

### 5.2 Four levels of testing, all automatic

| Level | What it checks | Where it runs | When |
|---|---|---|---|
| 1. Rule tests | Each rule in [control_sequences.md](./control_sequences.md): "CO₂ 1100 ppm → exhaust 100 %", "door open 20 min → back to normal", fault values, start-up, power cut | GitHub Actions (Linux) | Every change |
| 2. Scenario simulation | Whole days against the room model: wet season, door left open, split fails, blackout, sensor faults (the same list as the [scenario dashboard](../tools/scenarios.html)). Checks temperature, RH and CO₂ stay in range and the right alarms fire | GitHub Actions | Every change |
| 3. Build for the Opta | It compiles, fits in memory, and the pinned core version is used | GitHub Actions | Every change |
| 4. Bench test | The real Opta on the bench, a signal generator on the inputs, a meter on the outputs | Your bench | Before install, and after big changes |

**The room model already exists**: `tools/model/climate_sim.js` drives the 3D model and the scenario dashboard. The simplest link is to build the logic as a small PC program and let the existing model talk to it, so the website's model and the tests use the same physics. (Porting the model to C++ is the other option.)

**You stay in charge of what reaches the room:** the AI proposes a change as a pull request, the tests run, you read a plain-language summary of what changed and the scenario results, then you upload the new program over USB from a laptop (`arduino-cli upload`) and run the relevant bench or room checks.

## 6. The AI agent that learns from the room

Yes, this makes sense. It's usually called a **digital twin**: a model of the room that is checked against the real room every day. The rule that keeps it safe: **the controller controls, the agent advises.**

```
  Sensors ─► Opta controller ─► fans, fog, lights        (runs alone, every 1 s)
                │  values every 10-60 s
                ▼
          Home Assistant + data store  ◄─ farm diary (what you did each day)
                │
                ▼
             AI agent ─► compares with the room model ─► reports, suggestions,
                                                          pull requests (you approve)
```

### 6.1 Building blocks

1. **Logging.** The Opta already sends every value to Home Assistant. Keep it long term: Home Assistant's history, or a small database (InfluxDB or SQLite) on the Home Assistant computer.
2. **Farm diary.** What you do each day, in a form the agent can read: bags in (variety, count, date), pins seen, harvest kg per variety, door opened for picking, filter changed, cleaning, problems. A simple form in Home Assistant or a spreadsheet is enough to start.
3. **Model check.** Each day, feed the model the *real* garage temperature, bag count and fan speeds, and compare its prediction with what the sensors saw. When they disagree, something changed: a filter clogging, a fan weakening, a sensor drifting, or the model is wrong (then fix the model: bag heat per kg, fog output, wall heat leak).
4. **Agent.** An AI agent with read access to the data, diary, model and this repo. Each week it writes a short report: how the room held, any drift, energy use, what the model got wrong. Over several crops it can link climate to yield per variety and suggest better setpoints.

### 6.2 Safety rules for the agent

- **Read-only on the live room.** It never writes to the controller directly.
- **Changes go through the same path as code:** a pull request, automatic tests, your approval, your upload.
- **Settings you change from Home Assistant are clamped by the controller** to safe limits (e.g. target temperature 14-24 °C), whoever sends them.
- **The hard-wired protection stays independent of all software:** tank and leak floats, the 30-minute fog timer, the fail-safe alarm relay (closed only while the program is healthy).

### 6.3 Data privacy

This repo and the website are public. Room data is harmless, but the diary may not be. Keep raw logs and the diary in Home Assistant or a **private** repo, and publish only summaries here.

## 7. Cost compared

| | LOGO! 9 (earlier plan) | **Arduino Opta (chosen)** | Revolution Pi | Beckhoff CX7000 |
|---|---|---|---|---|
| Controller + I/O | $1,948 inc software | **$1,509** (with 16 inputs and 8 relays spare) | ~$3,400 | ~$2-3k *(quote)* |
| Software | included above | free | free | free IDE; paid Modbus/MQTT licences |
| Build/test PC | Windows (Soft Comfort) | any (Linux CI) | any (Linux CI) | Windows |
| AI writes the program | ❌ | ✅ | ✅ | ✅ text, ❌ Linux CI |
| Heat rating | 55 °C | 50 °C | 60 °C | 60 °C |

## 8. What changed when the Opta was chosen (Dec 2026)

1. **Docs updated** from the LOGO! to the Opta: [automation system](./automation_system.md) (parts, I/O map, wiring), [shopping list](./shopping_list.md), [ordering plan](./ordering_plan.md), [electrician brief](./electrician_brief.md), [build order checklist](./build_order_checklist.md), [control sequences](./control_sequences.md) (programming notes). The [program guide](./logo9_program_guide.md) is archived as the record of the rules as built in the LOGO! simulator; its commissioning tests now live in `firmware/tests/test_rules.cpp`, and two rules differ on the Opta, so its test values are not the current spec.
2. **Next:** the program and its tests are written first, with no hardware: rules, rule tests, scenario simulation, all in CI. This is the equivalent of the LOGO! simulator stage, and is free. Then order, then bench test with the signal generator.
3. **A second Opta RS485** for pasteurisation is planned ([Opta system §9](./opta_system.md#9-the-pasteurisation-controller-later)).

Unchanged: sensors, fans, the box, wiring types, interlocks, override switches, alarm relay, Home Assistant.

## 9. Open questions

- [x] One or two A0602: two (room to grow), decided Dec 2026
- [ ] Is the A0602 fully supported on the Zephyr core yet, or start on Mbed and pin it?
- [ ] How hot does the box position get in the build-up season? (a cheap logger in that spot for a week answers it)
- [ ] Where does long-term data live: Home Assistant's computer, or a separate small PC?
- [ ] Unipi Patron M527: do its analogue inputs take 4-20 mA? (only if a single Linux box at ~$1,300 is of interest)

## Sources

- Arduino Opta datasheet (AFX00001-3): https://docs.arduino.cc/resources/datasheets/AFX00001-AFX00002-AFX00003-datasheet.pdf
- Opta Analog Expansion datasheet (AFX00007): https://docs.arduino.cc/resources/datasheets/AFX00007-datasheet.pdf
- Opta in PlatformIO: https://docs.platformio.org/en/latest/boards/ststm32/opta.html
- Arduino Zephyr core 0.90.0 stable (Jul 2026): https://blog.arduino.cc/2026/07/29/arduino-core-on-zephyr-0-90-0-is-officially-stable-and-leaving-beta/
- Opta prices: Core Electronics (https://core-electronics.com.au/), Opta RS485 $294.95, A0602 https://core-electronics.com.au/arduino-pro-opta-ext-a0602.html. Opta Lite at element14 AU: https://au.element14.com/arduino/afx00003/arduino-opta-lite-board-cortex/dp/4141844
- Portenta Machine Control datasheet: https://docs.arduino.cc/resources/datasheets/AKX00032-datasheet.pdf
- Industrial Shields ESP32 PLC family: https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/8734/ESP32-PLC-Family-Datasheet.pdf
- CONTROLLINO MAXI Automation: https://www.controllino.com/wp-content/uploads/2023/05/CONTROLLINO_MAXI_AUTOMATION_Datasheet.pdf
- NORVI ENET: https://norvi.io/products/industrial-esp32-ethernet-controller-enet/
- Revolution Pi Connect 5 datasheet: https://au.mouser.com/datasheet/3/5999/1/Datasheet_RevPi_Connect_5.pdf · AIO module: https://revolutionpi.com/analog-io-module/ · DIO at Core: https://core-electronics.com.au/catalog/product/view/sku/PR100197
- Unipi Patron M527: https://unipi.technology/unipi-patron-l527-p390
- Sfera Iono Pi Max v2 user guide: https://www.mouser.com/datasheet/3/1546/1/ionopimax-v2-user-guide.pdf
- Phoenix Contact PLCnext CLI: https://github.com/PLCnext/PLCnext_CLI · version control help: https://engineer.plcnext.help/latest/ProjectGeneral_VCS.htm
- Beckhoff CX7000: https://www.beckhoff.com/en-au/products/ipc/embedded-pcs/cx7000-arm-r-cortex-r/cx7000.html · TwinCAT usermode runtime (Nov 2026): https://www.beckhoff.com/en-gb/company/press/supplementary-twincat-3-usermode-runtime-2026-11.html · TcUnit: https://www.github.com/tcunit/TcUnit-Runner
- WAGO CC100 751-9402 datasheet: https://assets.cef.co.uk/downloads/pdg/wago_751-9402_datasheet/wago_751-9402_datasheet.pdf · CODESYS Git: https://us.store.codesys.com/codesys-git.html
- OpenPLC runtime: https://github.com/Autonomy-Logic/openplc-runtime
- Siemens SIMATIC AX: https://www.siemens.com/simatic-ax
