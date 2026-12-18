# Opta Control System: Controllers, Modules and Testing

*Dec 2026. **Decision (owner, Dec 2026): the farm's controllers are Arduino Opta RS485 units ("Opta Plus"), programmed in C++ that an AI agent writes and tests in this repo.** One runs the fruiting room now; a second one will run pasteurisation and the lab equipment later. This page covers the whole system: which Opta, every expansion module that exists, screens, more I/O, useful extras, simulation and testing, and the pasteurisation controller. Why the Opta and not the LOGO! 9 or another controller: [controller options for AI-written code](./controller_ai_options.md). Fruiting-room I/O map and wiring: [automation system](./automation_system.md#io-configuration). Prices: [shopping list](./shopping_list.md#1-controller-arduino-opta-rs485-1857).*

Specifications below come from Arduino's own documentation source (docs-content repo, Dec 2026) and the Arduino_Opta_Blueprint library (v0.2.9). Prices are Core Electronics, inc GST, from Dec 2026 listings: check before ordering. *(verify)* marks points the documentation doesn't settle.

## 1. The system at a glance

```
                        Home Assistant (+ long-term data, AI agent: read-only)
                                     ▲ Ethernet, Modbus TCP
               ┌─────────────────────┴──────────────────────┐
     FRUITING ROOM OPTA (now)                      PASTEURISATION OPTA (later)
     Opta RS485 + 2 × A0602 + D1608E               Opta RS485 + A0602 (+ D1608E)
     fans, fog, lights, alarms                     probes, heater, cycle timer, alarms
     [optional 7" panel in the box door]           RS485: thermocouple / energy meters
```

**One controller per area, never one for everything.** A change or a bug in the pasteurisation program can't stop the fruiting room's fans, each box sits beside its own equipment (short cables), and each can be bench-tested on its own. Both use the same code library in the repo (alarms, logging, settings, watchdog, Modbus), so the second controller is mostly reuse.

## 2. Which Opta: RS485 ("Opta Plus")

| | Opta Lite | **Opta RS485 = Finder "Opta Plus"** | Opta WiFi = Finder "Opta Advanced" |
|---|---|---|---|
| Arduino code | AFX00003 | **AFX00001** | AFX00002 |
| Ethernet (Modbus TCP) | ✓ | ✓ | ✓ |
| RS485 (Modbus RTU) | – | **✓** | ✓ |
| Wi-Fi + Bluetooth | – | – | ✓ |
| Price (Core, inc GST) | not listed | **$294.95** | $339.95 |

The same in all three: dual-core STM32H747 (480 + 240 MHz), 1 MB RAM, 16 MB flash, secure element, user button, **8 inputs** (each 0-24 V digital or 0-10 V analogue, 8.9 kΩ), **4 relays** (normally open, 10 A 250 V AC), real-time clock (about 10 days without power, plus network time), up to **5 expansion modules**, 12-24 V DC supply, IP20, **−20 to +50 °C**.

**Why RS485:** a huge range of industrial gear speaks Modbus RTU over RS485: thermocouple and PT100 input modules, energy meters, pressure transmitters, panel temperature controllers, remote I/O. That is the way to grow past the Opta's own modules. Wi-Fi isn't needed: both controllers sit on an Ethernet cable, which is more reliable. (RS485 has no built-in end resistor: fit a 120 Ω resistor at each end of a long bus.)

## 3. Every Opta expansion module

As of Dec 2026 there are **three** (Finder sells the same modules as 8A.26, 8A.58 and 8A.88). No thermocouple, communication or other module exists yet.

| Module | What it has | Power | Price (Core, inc GST) |
|---|---|---|---|
| **A0602** Analog Expansion, AFX00007 | **8 channels, each one of:** voltage input 0-10 V (16-bit), current input 0-25 mA (4-20 mA sensors), digital input, voltage output 0-11 V, current output 0-25 mA, **PT100 (RTD) input**. Plus **4 PWM outputs** | 1.5-1.8 W | $394.95 |
| **D1608E** Digital Expansion, AFX00005 | 16 inputs (0-24 V digital or analogue) + **8 relays** (6 A 250 V AC, suitable for contactor coils) | ≤ 3 W | $269.95 |
| **D1608S** Digital Expansion, AFX00006 | 16 inputs + 8 **solid-state** outputs (24 V DC, 3 A): silent and wear-free, DC loads only | ≤ 3 W | $279.95 |

Rules that apply to all three:
- **Up to 5 per Opta, mixed freely**, clipped to the right of the Opta through its side connector (the plug and clips come in the box).
- **Each module needs its own 12-24 V DC feed** from the same power supply.
- All are IP20, −20 to +50 °C, and driven from C++ by the Arduino_Opta_Blueprint library.

**A0602 details that matter here:**
- **Only 2 channels should be outputs at the same time** (the datasheet's heat limit). Any of the 8 can be the output: the "O1/O2" labels aren't fixed. So 3 fan outputs need **2 A0602s**.
- **Current inputs can power the sensor loop themselves** (programmable limit) **or read a loop powered from outside.** This design keeps the sensors on the fused 24 V terminals and reads them as externally powered loops, the same wiring as before.
- **PT100:** 2-wire on any channel, **3-wire only on channels I1 and I2**. It returns ohms and the program converts to °C. No accuracy is published, so calibrate each probe against a reference thermometer. PT1000 should also work *(verify)*.
- **PWM outputs** need their own 8-24 V supply pin. They can drive a fan's PWM speed input or a small SSR.

## 4. The fruiting-room controller

| Part | Order code | Job | Price |
|---|---|---|---|
| Opta RS485 | AFX00001 | 8 inputs: UI05-UI12 (filter, doors, floats, fan-fail switches). Relays 1-3: fog, lights, alarm; relay 4 spare | $294.95 |
| A0602 #1 | AFX00007 | I1-I4: the four 4-20 mA sensors (UI01-UI04). O1, O2: exhaust and supply fans (UO01, UO02). I5, I6 spare | $394.95 |
| A0602 #2 | AFX00007 | O1: recirculation fan (UO09). 6 spare channels (one more output, or PT100s, extra sensors) | $394.95 |
| D1608E | AFX00005 | **Spares**: 16 inputs (purge button, second leak float, AKIMist air-pressure switch) and 8 relays (a heater, a second light circuit) | $269.95 |
| Finder 78 series 24 V DC 2.5 A DIN supply | 78.60.1.230.2402 | Opta, 3 modules, sensors, relays, Ethernet switch, panel | ~$154 |

That leaves 2 expansion slots free. Full terminal list: [automation system](./automation_system.md#io-configuration).

**Power budget (2.5 A supply):** Opta ~0.15 A, modules ~0.3 A, sensors ~0.2 A (CO₂ lamp peaks), relays and timer ~0.05 A, Ethernet switch ~0.1 A, pressure-switch resistors ~0.05 A, optional 7" panel ~0.4 A. **About 1.25 A.**

**Heat:** the Opta and its modules are rated to **50 °C**, the LOGO! to 55 °C. The box is in the garage, out of the sun, and the parts dissipate under 10 W in total, so it should stay well under that. Check it in the first build-up season: the program logs the box temperature from the Opta's own board sensor *(verify which reading is available)*, or put a spare PT100 on A0602 #2.

## 5. Screens

**Neither Arduino nor Finder makes a screen for the Opta.** Finder's own tutorials pair it with ordinary Modbus TCP touch panels.

| Option | Where | Talks to the Opta by | Price (approx.) | Verdict |
|---|---|---|---|---|
| **Weintek cMT-X / MT8000iP, 7"** | Box door, IP65 front with its gasket | Modbus TCP (Ethernet switch) | ~$900-1,100 (by quote) | **Best**: industrial, well known, free EasyBuilder Pro software |
| Kinco GL070E, 7" | Box door, IP65 front | Modbus TCP / RTU | ~$300 | Budget industrial |
| Home Assistant on a phone or wall tablet | Anywhere | Already set up | $0-300 | **Start here**: it shows everything already |
| ESP32 touch display (e.g. Waveshare 7") | Needs its own enclosure | Code-it-yourself | ~$60-80 | Hobby grade, not for a wet room |

**Recommendation:** start without a panel. Home Assistant shows every value and setting, and the override switches work without any controller. If a panel by the door turns out to be wanted, add a **Weintek 7"**. The Opta program publishes a fixed list of Modbus registers (written and tested in the repo), and the panel screens are drawn once in EasyBuilder Pro. Fit a hinged clear cover over it against condensation.

## 6. More inputs and outputs, beyond the 5 modules

| Way | Use it for | Price |
|---|---|---|
| D1608E / D1608S modules | Up to 5 modules per Opta | $270-280 each |
| **Industrial Modbus remote I/O** (Moxa ioLogik E1212 over Ethernet; Advantech ADAM-4000 over RS485 or ADAM-6000 over Ethernet) | Equipment far from the box, or more points than 5 modules give | ~$370-600 each |
| Thermocouple input module over RS485 (Advantech ADAM-4118: 8 thermocouples) | Burners, steam, anything above PT100 range | ~$380 |
| Hobby Modbus relay/IO boards (Waveshare) | Non-critical extras only | ~$40-60 |
| **Another Opta** | A new area or process | ~$295 + modules |

## 7. Useful extras in the same family

| Item | Why | Price (approx.) |
|---|---|---|
| **Finder 78 series DIN power supplies** | Same maker as the Opta, 24 V, sized per box | ~$154 (2.5 A) |
| **Finder 7M energy meter** (Modbus RTU) | Measure the split, the fog and the pasteuriser separately on the RS485 bus. Finder has an Opta tutorial for it | ~$150-200 |
| Finder 38 series interface relays | Already in the plan for fog and lights | ~$30-41 |
| Finder 22 series contactors | Switching heaters and large loads | ~$60-120 |
| Surge protection (Finder 7P series) on the farm sub-board | Darwin storms. Ask the electrician | ~$150-300 |
| USB-C cable, 2 m | Uploading programs from the laptop | ~$15 |
| **A spare Opta RS485 + one A0602** | Bench test rig now (§8), and a ready spare if a controller fails | ~$690 |

Not needed: **Arduino Cloud** (it needs a paid plan for over-the-air updates, and Home Assistant already does the dashboards) and the **Arduino PLC IDE** (a Windows IEC editor; this project writes C++).

## 8. Simulation and testing: what is and isn't possible

**There is no emulator for the Opta.** None of these can run Opta code on a PC:
- the Arduino PLC IDE simulator: Arduino says it doesn't work for the Opta;
- Wokwi: no STM32H7 chips;
- Renode or QEMU: no Opta, and the expansion modules aren't modelled.

That's normal for controllers and doesn't matter, because the program is written so it doesn't need one:

| Level | How | Where | When |
|---|---|---|---|
| 1. **Rule tests** | The control rules are plain C++ with no hardware calls. Every rule in [control_sequences.md](./control_sequences.md) and every commissioning test in its §10 is a test | GitHub Actions (Linux) | Every change |
| 2. **Whole-system simulation** | The same rules run against the room model (`tools/model/climate_sim.js`, already used by the 3D model and the [scenario dashboard](../tools/scenarios.html)) for whole days: seasons, door left open, split fails, blackout, sensor faults | GitHub Actions | Every change |
| 3. **Build for the real Opta** | `arduino-cli compile` for the Opta, pinned board package and library versions; memory use reported | GitHub Actions | Every change |
| 4. **Hardware in the loop** (optional) | The spare Opta + A0602 plays the room: it feeds 4-20 mA "sensor" signals into the real controller and reads its 0-10 V fan outputs, driven by the room model on a laptop | Bench | Before install, before big changes |
| 5. **Bench test** | Signal generator on each input, meter on each output, every relay clicked | Bench | On arrival |

Levels 1-3 are the "simulator" the LOGO! had, but automatic: every change is tested against every scenario before you see it. They are built and running: [Opta program](./opta_program.md) (54 rule tests; 92 of 92 simulation runs identical to the design, sample by sample). The [logic view](./live_simulator.md#logic-view) shows the program working, like the LOGO! simulator did.

**Board package:** Arduino's older Mbed-based package for the Opta is being phased out (Mbed OS reached end of life in July 2026). The new Zephyr-based package reached 1.0 in Sep 2026 and supports the Opta. The expansion library is being prepared for it, but whether the expansion modules work on Zephyr isn't confirmed. **Plan:** ship on the Mbed package with pinned versions, build on Zephyr in CI as well, and switch once the expansions are proven on the bench.

**Uploading:** from the laptop over USB-C (`arduino-cli upload`). Each upload is a tagged version in git, so going back to the last good program is one command.

## 9. The pasteurisation controller (later)

**The equipment** ([production model](./production_model.md)): a big stainless steel tub with the grow bags on a rack above the water, and steam from an **automated boiler**. One batch is 50 bags of Master's Mix, steamed for 18 h, then 6 h to cool. Grain is done separately in a pressure cooker: 4 × 2 kg grain bags per 2-hour cycle.

**The boiler controls itself.** It has its own burner or element control, pressure and water-level controls, and its own safety devices. The second Opta does not run the heat. Its main job is to **watch, time and record** each batch, and to raise an alarm.

**Target to verify:** this is long steaming at atmospheric pressure, so the bag core should reach about **95-100 °C** and stay there for the whole cycle. Check it with a probe in the first batches (the coldest bag, in the middle of the stack): [open questions](./open_questions.md).

**What it would do:**
- Read temperature at 3 points: the steam space in the tub, and the core of 2 bags (one in the middle of the stack, one near the coldest corner).
- Count the time at temperature only while **both** bag cores are above the target (e.g. 95 °C), and show when the batch has had its full time.
- Read the boiler's **running** and **fault** signals, so a boiler that stops or trips during the 18 h is caught.
- Log each batch: start, time to reach temperature, time above target, lowest bag-core temperature, any boiler fault.
- Alarm (and tell Home Assistant) on: slow heat-up, the bag core dropping below target, a boiler fault or stop, a probe fault.
- **Optional:** start and stop the boiler through its own remote-enable terminals (e.g. a timed start so the batch is ready in the morning). Only if the boiler has such terminals.
- **Optional:** log a probe in the grain pressure cooker (temperature and cycle time). Watch and record only.

| Part | Job | Price |
|---|---|---|
| Opta RS485 (AFX00001) | Inputs: boiler running, boiler fault, start-batch button. Relays: boiler enable (optional), alarm beacon, spare | $294.95 |
| A0602 (AFX00007) | 2 × 3-wire PT100 (channels I1, I2) for the bag cores; the tub probe on a 4-20 mA input; spare channels | $394.95 |
| 2 × PT100 spike probes, 3-wire, stainless, rated 150 °C+ | Pushed into the core of 2 bags | ~$90 each |
| PT100 with a 4-20 mA head transmitter | Steam space in the tub | ~$120 |
| 2 × interface relays (Finder 38 series) | Only if the boiler's running and fault signals are 240 V: they turn them into clean contacts for the Opta | ~$60 |
| 24 V alarm beacon or buzzer | Batch finished, or a fault | ~$50 |
| Finder 78 24 V supply, IP66 box, DIN rail, terminals | As for the fruiting room | ~$394 |

**About $1,500** for the set. Shopping list: [section 10](./shopping_list.md#10-later-pasteurisation-controller-1494).

**Safety rule:** the boiler's own controls are the safety: its relief valve, low-water cut-out and over-temperature limit. They stay in place and work without the Opta. The Opta's enable contact goes **in series with** the boiler's own controls, so it can only stop the boiler, never bypass them. The same for the pressure cooker: its own relief valve is the safety, and the Opta only watches. No controller output should be able to stop a relief valve working.

## 10. Open questions

- [ ] Check the boiler's manual: does it have remote-enable terminals, and running and fault outputs? At what voltage? This fixes the second controller's I/O.
- [ ] Probe the bag core in the first batches: does it reach 95-100 °C and hold it for the cycle?
- [ ] Is a door panel wanted on the fruiting-room box, or is Home Assistant enough? (Weintek 7" ~$1,000)
- [ ] Bench test: do the A0602 current inputs read the sensors correctly as externally powered loops, and do the expansions work on the Zephyr board package yet?
- [ ] First build-up season: box temperature log (limit 50 °C).
- [ ] Buy the spare Opta + A0602 now (test rig + spare) or later?

## Sources

- Opta datasheet and specs: [docs.arduino.cc/hardware/opta](https://docs.arduino.cc/hardware/opta/) (source: github.com/arduino/docs-content)
- A0602 datasheet: https://docs.arduino.cc/resources/datasheets/AFX00007-datasheet.pdf
- Opta expansions library: https://github.com/arduino-libraries/Arduino_Opta_Blueprint
- Arduino Zephyr core: https://github.com/arduino/ArduinoCore-zephyr · stable release note: https://blog.arduino.cc/2026/07/29/arduino-core-on-zephyr-0-90-0-is-officially-stable-and-leaving-beta/
- Finder Opta tutorials (Modbus TCP panels, 7M energy meter): https://opta.findernet.com/
- Arduino Opta FAQ (no PLC IDE simulation on Opta): Arduino Help Center, https://support.arduino.cc/
- Prices: [Core Electronics](https://core-electronics.com.au/) (Opta RS485, WiFi, A0602, D1608E/S), [element14 AU](https://au.element14.com/) (Finder 78 supply), [PB Tech AU](https://www.pbtech.com/au/) (Moxa, Advantech), Dec 2026
