# Mushroom Farm Automation System

Comprehensive automation design for the fruiting room climate control using an **Arduino Opta RS485** controller ("Opta Plus"), programmed in C++ that an AI agent writes and tests in this repo.

**Which page wins:** control rules → [control_sequences.md](./control_sequences.md); hardware and wiring → [automation_system.md](./automation_system.md); physical design (rooms, air path, sizing) → [cooling_ventilation_design.md](./cooling_ventilation_design.md). If two pages disagree, the one named here for that topic wins.

## System Overview

### Controller Selection

**Arduino Opta RS485 (Finder "Opta Plus")** *(decision, Dec 2026. It replaces the Siemens LOGO! 9, which was never ordered: a LOGO! program can only be drawn by hand, never written and tested as text. Why: [controller options for AI-written code](./controller_ai_options.md). Every module, screens, simulation and the second controller for pasteurisation: [Opta control system](./opta_system.md))*

| Part | Order code | What it gives |
|------|--------------|---------------|
| Arduino Opta RS485 (Ethernet, RS485, real-time clock) | AFX00001 | 8 inputs (I1-I8, 24 V digital), 4 relays (1-4, 10 A 250 V AC) |
| Opta Analog Expansion A0602, × 2 | AFX00007 | Each: 8 channels, each set in the program as a 4-20 mA input, 0-10 V input or output, or PT100 input; plus 4 PWM outputs. **No more than 2 outputs per module**, so the 3 fans need two |
| Opta Digital Expansion D1608E | AFX00005 | 16 inputs + 8 relays (6 A): all spare |
| Finder 78 series 24 V DC 2.5 A DIN supply | 78.60.1.230.2402 (or any DIN 24 V DC supply ≥ 2.5 A) | Powers the Opta, modules and sensors |
| Software | arduino-cli / PlatformIO, free | The program is C++ in this repo, built and tested automatically on every change |

| Specification | Value |
|---------------|-------|
| Points used | 8 DI, 4 AI, 3 AO, 3 relays |
| Spares | Relay 4; A0602 #1 I5-I6; A0602 #2: 6 channels (1 more output) + 4 PWM; D1608E: 16 inputs, 8 relays; 2 free module slots |
| Growth | Up to 5 expansion modules; then Modbus RTU (RS485) or Modbus TCP remote I/O, or another Opta |
| Program size | No practical limit for this job (1 MB RAM, 16 MB flash) |
| Communication | Ethernet: Modbus TCP (Home Assistant), network time. RS485: Modbus RTU (energy meters, thermocouple modules, remote I/O) |
| Power | 12-24 V DC (24 V here); each module has its own 24 V feed |
| Operating temperature | **−20 to 50 °C**, IP20 (inside the IP66 enclosure) |
| Cost | $1,509 for the Opta, modules and power supply (Core Electronics and element14, Dec 2026), $1,857 with the relays, test tool and wiring accessories (AUD inc GST; see [shopping list](./shopping_list.md#1-controller-arduino-opta-rs485-1857)) |

Manufacturer pages: https://docs.arduino.cc/hardware/opta/ and https://opta.findernet.com/

### Why this Opta set-up

- **An AI agent writes, tests and maintains the program** as text in this repo. Every rule in [control_sequences.md](./control_sequences.md) becomes an automatic test, and the whole program runs against the room model on every change, before anything is uploaded ([testing](./opta_system.md#8-simulation-and-testing-what-is-and-isnt-possible)).
- **RS485 model, not the Lite:** the RS485 port is the way to grow later (energy meters, thermocouple modules, remote I/O over Modbus RTU).
- **Two A0602 modules** give the 4 sensor inputs and 3 fan outputs (2 outputs per module at most), with 8 spare channels: a shed sensor, a second CO₂ sensor, a PT100, one more fan.
- **The D1608E is cheap insurance**: 16 spare inputs (purge button, second leak float, AKIMist air switch) and 8 spare relays.
- **One controller per area.** Pasteurisation and lab equipment get their own Opta later, so a change there can never stop the fruiting room ([Opta system](./opta_system.md#9-the-pasteurisation-controller-later)).
- **Split + CoolBot for cooling.** A split has no fault output; the pre-con probe (UI04) and the CoolBot's Wi-Fi alerts cover it. The controller never switches the split.
- **No UPS input.** The solar battery takes over 30 s after a power cut, and Home Assistant already knows when the grid is down.
- **Alarms go to Home Assistant** two ways: the fail-safe alarm relay (UO08, held closed when healthy, so a dead controller also alarms) and every value over Modbus TCP.
- **No motorised fresh-air damper.** A gravity backdraft flap on the intake does the job.
- **One fan-failure input per fan** (UI09 supply, UI10 recirculation, UI11 exhaust), so the alarm names the fan.
- **Lights are on/off only (UO07).**
- **UI05 is a filter pressure switch** across the intake filter box (a half-blocked filter warmed the room 1-3 °C in the simulations).
- **No screen on the box at first.** Home Assistant shows everything; a 7" Modbus TCP panel can go in the door later ([screens](./opta_system.md#5-screens)).
- **Nice-to-have monitoring stays off the controller**: shed temperature, incubation room and energy use go to Home Assistant from cheap Wi-Fi sensors.

### Signal names

The point names from the original design (UI01-UI12, UO01-UO09) are kept as **signal tags** in every document, drawing and simulation. The Opta terminal for each is in the [I/O Configuration](#io-configuration).

### Future Expansion Strategy

| Scenario | Solution | Additional Cost |
|----------|----------|-----------------|
| More inputs or relays on this room | Already spare on the D1608E; then another D1608E (2 slots free) | ~$270 |
| More sensors (shed, incubation) on the controller | 6 spare channels on A0602 #2, 2 on A0602 #1; then another A0602 | ~$395 |
| Energy metering, thermocouples, far-away equipment | Modbus RTU devices on the RS485 port | ~$150-600 each |
| Pasteurisation and lab equipment | A second Opta RS485 ([plan](./opta_system.md#9-the-pasteurisation-controller-later)) | ~$1,500 |
| Second fruiting room | A third Opta set with the same program (they share data over Ethernet) | ~$1,500 |

### Room Specifications

| Room | Dimensions | Volume | Insulation |
|------|------------|--------|------------|
| **Fruiting Room** (built) | ~3.0m × 3.0m × 1.95m | ~17.6 m³ | 150mm |
| **Pre-Conditioning Room** | 2.0m long × 1.2m deep × 2.0m high | 4.8 m³ | 100mm PIR (or 150mm EPS) |

**Site Layout (confirmed Dec 2026):**
- Both rooms are **freestanding insulated panel rooms inside a building**. Neither touches a brick (outside) wall. The pre-con room shares one wall with the fruiting room.
- Pre-con room: 2.0 m long × 1.2 m deep × 2.0 m high, 4.8 m³. Deepened from 1.0 m (Dec 2026, after an independent review): the 1.2 m end wall fits any brand's 3.5 kW indoor unit (780-840 mm wide plus side clearance), and the water filter and UV unit clear the doorway. The volume itself doesn't matter much: the load comes from the fresh air, not the room size. No floor insulation needed at 12-14 °C. Its door is smaller than the fruiting room door; both doors swing outwards.
- Cooling outdoor unit: on a brick wall about **3.3 m** from the pre-con room. Allow ~5 m of copper pipe and cable with the rise and bends.
- Exhaust: captured **low, near the floor**, inside the fruiting room on its right wall near the front. The duct **rises inside the room**, leaves it high and runs at about 2.1 m to the front brick wall, so nothing is at floor level where you walk. Air goes top to bottom: sock at the ceiling, exhaust at the floor.
- Stairs to the mezzanine start beside the fruiting room's right wall near the front and climb towards the brick wall with the cooling unit.
- Cooling outdoor unit: on a bracket **2 m off the ground** (shorter pipe run, since the pipes travel at about 2.2 m).
- Brick walls: at the back of the lab/incubation room and in front of it (opposite each other); lab split AC on the lab brick wall, right-hand side.
- Fresh-air intake: draws from **inside the shed** (clean, low dust; owner getting an EV) through a grille and G4/F7 filter box, the supply fan and a light backdraft flap, **all on the shed side** of the pre-con room's far end wall; the box stands low along the wall, a pipe rises behind it at the back corner, and the fan and flap sit level above the box, each held by two clamps so it lifts out without touching the wall. The air enters the room through a fixed, sealed tube (hole P4, 160 mm, about 1200 mm high, 980 mm from the inside face of the back wall), under the split. No outside hood or long duct.
- The pre-con room goes in the car bay where the grey cabinets are now (they must be moved). Keep its door swing clear of the steel mezzanine prop and the parked car.
- About **20 cm** between the room tops and the mezzanine joists: enough for the copper pipes, cables and the uninsulated 150 mm fresh-air duct. An insulated 150 mm duct (~200 mm outside) will not fit, so keep insulated ducts short and inside.
- Behind the rooms: a ~30 cm gap, then the neighbour. Nothing vents or drains to the back.
- Lab and incubation are one room, split by a curtain, with a split AC on the lab side. Incubation needs no climate control.
- Photos: `media/site_photos_2026-12/`.
- Plan sketch: `media/site_plan_sketch_2026-12.jpg`. Lab and incubation room on the left, fruiting room in the middle, pre-con room to its right along the back, with its 1.2 m end as the shared wall and its 2 m length running towards the AC wall. Both doors face the front roller door.
- Fruiting room: start with 4 racks on wheels (2 left, 2 right, running front to back, centre aisle; the right pair starts 500 mm from the back wall, clear of the cold-air gap), 4 shelves each, ~1.6 m high × 1.8 m long × 0.4 m deep. The air sock runs above the centre aisle, with one fog unit (2 nozzles) beside it near the middle of the room.
- Controller: on the pre-con room's outside wall (recommended), or inside the pre-con room.
- Coordinates for every component: `tools/model/layout.json`. The ASCII diagrams in this document are schematic.

**What changes because the rooms are freestanding:**

| Item | Change |
|------|--------|
| Copper pipes | ~5 m of pipe (3.3 m across) instead of through one wall; check the cooling unit's minimum and maximum pipe lengths with the installer |
| Condensate | Leaves the pre-con room at about 1.5 m with the pipes (P5), then a ~3 m run to the brick wall at a fall of **at least 1:50** (about 65 mm), no sags, with a **trap**. It goes out through **its own low brick hole (B3, about 1350 mm)**: it can't rise to the pipe hole at 2.2 m. |
| Tank overflow | Tank on a 200 mm stand in a drip tray; the overflow empties into the tray, and the tray drains through a low line to P9 (trap). It can't reach the high condensate line by gravity |
| Fresh air | Drawn from inside the shed: filter box and supply fan on the shed side of the pre-con wall, about 2.5 m of run with three smooth elbows |
| Exhaust | ~4 m duct, 150 mm; exhaust fan inline near the brick wall end (outside the fruiting room), backdraft flap just inside the wall, then a 150 → 125 mm reducer: only the brick hole (B1) is 125 mm |
| Air leaking in | Air leaking into the fruiting room comes from the building, not straight from outside, so it is somewhat cooler and cleaner |


### Fan Placement Strategy

Fans are positioned to keep them out of the high-humidity, spore-laden fruiting room environment.

| Fan | Location | Action | Environment | Why |
|-----|----------|--------|-------------|-----|
| **Supply** | On the shed side of the pre-con far end wall, after the filter box | Pushing into the pre-con room | Warm shed air, filtered | Keeps the pre-con room slightly above shed and fruiting room pressure; no condensation on the fan; quieter |
| **Exhaust** | Outside fruiting room (in exhaust duct) | Pulling | Ambient | Avoids 90% RH + spores |

**Supply Fan (shed side, pushing into the pre-con room):**
- Moved here from the shared wall (Dec 2026). Shed air → grille → G4/F7 filter box → riser → supply fan (level) → light backdraft flap (level) → fixed sealed tube through the wall (P4) → one insulated elbow turned up inside the pre-con room → released at about 1.37 m, just below the split, which draws it straight into its coil.
- Because it **pushes**, and because nothing sucks on the pre-con room, that room sits slightly **above** shed pressure and above the fruiting room (by only about 1 Pa at the lowest speed: check it at start-up). Any leak in the shared wall or around the hole sleeves goes from the clean, cold pre-con room into the fruiting room, never the other way. With the fan at the shared wall pulling, the filter's resistance put the pre-con room *below* the fruiting room at higher flows, so spore-laden air could leak back into it and onto the split's coil.
- It sits in warm shed air, so it never runs cold and wet. The filter is on the warm side too, so it stays dry.
- The cold air leaves the pre-con room through a light flap and a fixed, insulated tube in the shared wall (P1), then blows across an **open gap** into the intake of the recirculation fan ([why a gap](#layout-fabric-sock-along-the-ceiling)). No fan is needed at P1. Space is kept beside the flap for one, in case start-up shows the room pressures right but too little air coming through P1.

**Exhaust Fan (outside fruiting room, pulling):**
- Mounted in exhaust duct after it exits fruiting room wall
- Pulls humid, CO2-rich air out of fruiting room
- Fan stays in ambient environment, not 90% RH
- Spores pass through but don't accumulate on motor (exhaust direction)

```
[SHED]                 [PRE-CON ROOM]              [FRUITING ROOM]
                       2.0m × 1.2m × 2.0m
                       ┌──────────────────┐        ┌──────────────────────────┐
  Split outdoor unit   │ SPLIT INDOOR     │  P1    │  Fog unit, 2 nozzles     │
  (brick wall, 3 m) ○──┤ UNIT + COOLBOT   │ sleeve │                          │
             copper    │ ◄═══ blows down  ├─+flap─►│ gap → recirc fan         │
                       │      the length  │        │  → sock → racks + bags   │
  Grille → G4/F7 box   │                  │        │                       ┌──────────┐
  → SUPPLY FAN (push)  │                  │        │                  ───►│ EXHAUST  │──► Out
  → flap ═══ P4 ═══════► up, under split  │        │  exhaust low         │ FAN(pull)│
                       └──────────────────┘        └──────────────────────────┘
  Pressure:  shed 0       pre-con slightly +          fruiting room slightly −
```

**Duct Lengths (adjacent rooms):**

| Duct | Length | Type | Notes |
|------|--------|------|-------|
| Intake (shed side) | ~2.5m, 3 elbows | 150mm smooth rigid, not insulated (warm side) | Filter box → riser → fan → flap → P4 |
| Supply | Wall thickness + 100 mm | 150mm fixed smooth tube, insulated | Through the shared wall (P1), its fruiting end open |
| Exhaust | ~4 m | 150mm standard | To external wall + fan |

### Demand-Based Ventilation

> **Updated Dec 2026:** see [cooling_ventilation_design.md](./cooling_ventilation_design.md). A full room needs about 175-210 m³/h most of the time (CO₂ from the bags), so the fans are sized for 250 m³/h. The temperature control is a PI loop with a guard. There is no return air to the pre-con room: CO₂ sets the fresh air, and that same cold air carries the bag heat away (one mode).

**Key insight:** Fans don't run at full speed continuously. CO2-based demand ventilation operates as follows:

| Situation | Fan speed | Airflow |
|---|---|---|
| Empty or nearly empty room | 12% (baseline) | about 30 m³/h |
| Light room (40 bags) | around 30% | about 75 m³/h |
| Full room (128 bags of 5 kg) | mostly 70-85% | about 175-210 m³/h |
| Top | 100% | 250 m³/h |

Speeds are the simulation's ([control sequences](./control_sequences.md#31-fresh-air-fans-uo01-exhaust-uo02-supply)).

### Programming

The program is **C++ written and maintained by an AI agent** in this repo, not drawn by hand:
- The control rules are plain C++ with no hardware calls, so they run on a PC as well as on the Opta.
- Every rule and scenario in [control_sequences.md](./control_sequences.md) (§6 and §10) is an automatic test, and the whole program runs against the room model for whole days. GitHub Actions does all of this on every change, then builds the program for the Opta.
- No hardware is needed for any of that: the program is written and proven first, then the parts are ordered.
- The finished program is uploaded from a laptop over USB-C (`arduino-cli upload`). Each upload is a tagged version in git.
- **The program, its tests and the Home Assistant register map: [Opta program](./opta_program.md).**
- Details, including why there is no Opta emulator and why that doesn't matter: [Opta system §8](./opta_system.md#8-simulation-and-testing-what-is-and-isnt-possible). The rules as first built in the LOGO! simulator are archived: [LOGO! 9 program guide](./logo9_program_guide.md) (not the current spec).

---

## I/O Configuration

### Input Summary

| Tag | Opta terminal | Type | Description | Signal | Range |
|-------|------|------|-------------|--------|-------|
| UI01 | A0602 #1 I1 | AI | CO2 sensor - fruiting room | 4-20mA | 0-2000 ppm |
| UI02 | A0602 #1 I2 | AI | Temperature - fruiting room | 4-20mA | 0-50°C |
| UI03 | A0602 #1 I3 | AI | Humidity - fruiting room | 4-20mA | 0-100% RH |
| UI04 | A0602 #1 I4 | AI | Temperature - pre-con room (air leaving the cooling unit) | 4-20mA | 0-50°C |
| UI05 | I1 | DI | Intake filter dirty: air-pressure switch across the G4/F7 filter box (set about 30 Pa, see [EC inline fans](#ec-inline-fans)) | Dry contact | NO |
| UI06 | I2 | DI | Door switch - fruiting room | Dry contact | NC |
| UI07 | I3 | DI | Door switch - pre-con room | Dry contact | NC |
| UI08 | I4 | DI | Fog tank low water (float, in the 24 V fog interlock chain) | Dry contact | NC (on = water OK) |
| UI09 | I5 | DI | Fan failure: supply (air-pressure switch) | Dry contact | NC |
| UI10 | I6 | DI | Fan failure: recirculation (air-pressure switch) | Dry contact | NC |
| UI11 | I7 | DI | Fan failure: exhaust (air-pressure switch) | Dry contact | NC |
| UI12 | I8 | DI | Water leak / condensate drain overflow (float on the pre-con floor, in the 24 V fog interlock chain after the tank float) | Dry contact | NC (on = dry) |
| | | | **Total inputs: 12** (8 digital, 4 analogue) | | |

The old supply-duct temperature probe is not needed: the pre-con probe UI04 reads the same air. Fan failure uses an air-pressure switch on each fan (the Jetline has no fault contact). The filter switch on UI05 is the same model, with its tubes either side of the filter.

### Output Summary

| Tag | Opta terminal | Type | Description | Signal | Load |
|-------|------|------|-------------|--------|------|
| UO01 | A0602 #1 O1 | AO | Exhaust fan speed | 0-10V | EC fan |
| UO02 | A0602 #1 O2 | AO | Supply fan speed | 0-10V | EC fan |
| UO05 | Relay 1 | Relay | Humidifier control | 24 V through both floats → relay 1 → 30-min timer → interface relay coil; relay contact → 240V | Fog: AKIMist valve + water feed pump (or a high-pressure pump). Never the compressor |
| UO07 | Relay 2 | Relay | Lights on/off | Relay 2 → interface relay → 240V | LED lights |
| UO08 | Relay 3 | Relay | Alarm output | Relay 3 dry contact | Wi-Fi dry-contact input (e.g. Shelly) → Home Assistant |
| UO09 | A0602 #2 O1 | AO | Recirculation fan speed | 0-10V | EC fan (fruiting room) |
| | | | **Total outputs: 6** (3 analogue, 3 relay) | | |

**Note:** The Opta relay outputs are volt-free normally-open contacts (10 A 250 V AC resistive, much less for motors). The fog unit and lights still go through a **24 V DC DIN interface relay** each: it protects the Opta contacts and keeps 240 V out of the controller. The fog relay's 24 V coil is fed through the tank and leak floats and the hard-wired 30-min timer, so no float ever carries 240 V ([compatibility check](#opta-compatibility-check-dec-2026)). The alarm (relay 3) is a low-current dry contact straight to the Wi-Fi input. The split is not switched by the controller: it has its own 240V circuit with a lockable isolator at the outdoor unit.

**Analogue settings:** the program sets each A0602 channel: I1-I4 as **4-20 mA inputs reading an externally powered loop**, O1/O2 as **0-10 V outputs**. The 4-20 mA sensors are powered from the same 24 V DC supply through the fused terminals. (The A0602 can also power a loop itself; the bench test confirms which works best.)

**Module order on the DIN rail:** Opta → A0602 #1 → A0602 #2 → D1608E, joined by the side connector (plug and clips come with each module). Each module also needs its own 24 V and 0 V wires. Leave room on the rail for 2 more modules.

**Network:** the Opta RS485 has an Ethernet port and no Wi-Fi. Run a Cat6 cable to the router or a switch (best), or use a Wi-Fi-to-Ethernet bridge beside the box on the battery-backed circuit. Give it a fixed IP address. The RS485 terminals stay free for Modbus RTU devices later.

### Point Utilization

```
Used:      8 DI (Opta I1-I8), 4 AI (A0602 #1 I1-I4), 3 AO (A0602 #1 O1-O2, #2 O1), 3 relays (Opta 1-3)
Spare:     Opta relay 4; A0602 #1 I5-I6; A0602 #2 I1-I6, O2 (one more output) + 4 PWM;
           D1608E: 16 inputs, 8 relays; 2 free module slots; RS485 port
Old tags not used: UO03 (was fresh-air damper), UO04 (light dimming), UO06 (was cooling on/off)
```

---

## Control Logic

> **The full rules, every scenario and the simulation results are in [control_sequences.md](./control_sequences.md) (Dec 2026).** That document is the one the program and its tests are written from. The sections below explain the reasoning; where they differ, control_sequences.md wins.

### 1. CO2-Based Ventilation

Primary control loop for fresh air exchange.

```
SENSOR: CO2 (4-20mA) → Universal Curve (4mA=0ppm, 20mA=2000ppm)
                              ↓
                        Linear Scale
                              ↓
         ┌────────────────────┴────────────────────┐
         ↓                                         ↓
   Exhaust Fan                              Duty Reducer
   (0-10V output)                                 ↓
                                           Supply Fan
                                           (0-10V output)
```

#### Setpoints

Straight line from 600 ppm (12%) to 1100 ppm (100%). Supply follows at the ratio below.

| CO2 (measured) | Exhaust Fan | Supply Fan | Notes |
|-----------|-------------|------------|-------|
| < 600 ppm | 12% | 10% | Minimum (fans never stop) |
| 850 ppm | 56% | 41% | Halfway |
| ≥ 1100 ppm | 100% | 65% | Full |
| ≥ 2000 ppm (sensor over range) | 100% | 65% | Treated as full demand, alarm |
| < 300 ppm (sensor dead or wire broken) | 40% | 30% | Safe fixed speed, alarm |

#### Pressure Ratio and the Pressure Cascade

Supply fan always runs slower than exhaust, so the fruiting room stays slightly negative:

| Exhaust % | Supply % | Ratio |
|-----------|----------|-------|
| 12% | 10% | 0.83 |
| 50% | 38% | 0.76 |
| 75% | 52% | 0.69 |
| 100% | 65% | 0.65 |

**Pressures, from clean to dirty (Dec 2026):**

| Space | Pressure vs shed | Why |
|---|---|---|
| Shed | 0 | Reference |
| Pre-con room | Slightly **positive**: about 0 to +1 Pa at the lowest speed, +2 to +7 Pa above it (calculated; about -2 Pa in a very tight room at full speed, to correct with the fan ratio at start-up) | The supply fan pushes air in; it can only leave through P1 and small leaks |
| Fruiting room | Slightly **negative**: about -1 to -2 Pa at the lowest speed, more at higher speed. At start-up, set it to -2 to -8 Pa at 40 % and above | The exhaust removes more air than the supply brings in |

- **Fruiting room negative:** spores stay in. Every leak (door gaps, panel joints) pulls shed air *in* rather than pushing spore-laden air out into the shed and towards the lab. This is standard practice for fruiting rooms.
- **Pre-con room positive:** it is the clean room in the chain. Any leak through the shared wall goes from pre-con to fruiting room, so spores never reach the split's coil. Shed air can't seep in through its joints either, which would bring in heat and humidity and cause condensation in the panel joints.
- **Lab and incubation:** keep their door closed; their own split runs separately. The fruiting room being negative helps keep spores away from them.
- **What happens when the fruiting room needs no more cool air** (CO₂ and temperature both fine): the fans drop to their 12% minimum (about 28 m³/h exhaust, 23 m³/h supply) and never stop. The pre-con room just sits at its setpoint; the split recirculates the pre-con room's own air and its inverter (and the CoolBot) throttles back or cycles. No air "goes" anywhere else, and no cold air is dumped. The flaps stay lightly open with the minimum flow and close if the fans stop.
- **Check at commissioning:** tissue at the fruiting room door gap is drawn *in*; tissue at the pre-con door gap is pushed *out*. The differences are only a few pascals, so also measure them with a gauge that reads 0.1 Pa ([commissioning tests](./control_sequences.md#10-commissioning-tests)).

### 2. Temperature Control

**Two controllers, no link between them.** The pre-con room is cooled by a **3.5 kW inverter wall split with a CoolBot** (decision, Dec 2026). The CoolBot is the split's thermostat: it holds the pre-con room at a fixed setpoint, protects the coil from icing and restarts the split by itself after a power cut. The controller does not switch or set the split. It only watches the pre-con temperature and alarms.

```
SPLIT + COOLBOT (independent):
  CoolBot room probe → tells the split to keep cooling down to the setpoint
  CoolBot fin probe  → pauses cooling to defrost the coil if ice starts to form
  Split's own controls → compressor protection, restart delay, inverter speed
  CoolBot Pro Wi-Fi  → its own alerts and temperature log (app)

OPTA CONTROLLER (watches only):
  UI04 pre-con temperature  → alarm if the room runs warm (split short or failed)
  UI02 fruiting room temp   → fans + alarm
```

**Why two controllers:** the Opta runs the room, not a refrigeration cycle. The split and CoolBot handle compressor timing and defrost themselves. If the Opta stops, the cooling keeps going.

#### Split + CoolBot Settings (set by the owner)

| Setting | Value |
|---------|-------|
| CoolBot setpoint | Wet season: 14 °C oyster, 12 °C lion's mane. Dry season: 18 °C oyster, 14 °C lion's mane (the shed is cooler; at 14 °C the oyster room ran 2-4 °C under target in the simulation) |
| Split mode | Cool, fan on **high** (not auto), as the CoolBot installation guide says |
| Split auto-restart after power loss | **On** (check this at install: most splits have it, some need it enabled) |
| Lowest setpoint | Don't go below about 10 °C: the coil gets close to icing |

#### Controller Monitoring Setpoints

| Parameter | Oyster | Lion's Mane |
|-----------|--------|-------------|
| Target fruiting room temp | 20°C | 18°C |
| Pre-con room target (set on the CoolBot) | 14°C wet / 18°C dry | 12°C wet / 14°C dry |
| Deadband | ±1°C | ±1°C |
| Warm (alarm after 2 h) | > 22°C | > 20°C |
| Hot (alarm after 30 min) | > 24°C | > 22°C |
| Cold (alarm after 60 min) | < 14°C | < 12°C |
| Emergency low (pre-con) | < setpoint − 3°C | < setpoint − 3°C |

#### Controller Logic

```
IF pre-con temp (UI04) > setpoint + 4°C for > 30 minutes:
  - ALARM (split short of capacity or failed)

IF pre-con temp (UI04) < setpoint − 3°C for 10 minutes:
  - ALARM (CoolBot setpoint wrong, or icing)

IF fruiting room temp (UI02) > target + 6°C AND pre-con air at least 2°C cooler than the room
   AND both probes healthy AND supply and exhaust fans running:
  - Max ventilation (fans to 100%)

IF fruiting room temp > target + 4°C for 30 min (or > target + 2°C for 2 h):
  - ALARM

IF the supply or exhaust fan has failed (UI09/UI11) or the pre-con room is > 1°C over its setpoint:
  - Temperature loop stops adding air (it would only bring in warm air); CO2 sets the fans

IF pre-con door (UI07) OPEN > 20 minutes:
  - ALARM (warm shed air is getting in; close the door)
```

Every alarm opens the fail-safe alarm relay (UO08), which Home Assistant turns into a phone alert (see [Remote Alerts](#remote-alerts-home-assistant)).

### 3. Humidity Control

PID control loop for humidity.

```
SENSOR: Humidity (4-20mA) → PID Controller → Humidifier (Relay)
                                   ↓
                            Exhaust Fan (adjustment)
```

#### Setpoints

| Parameter | Value |
|-----------|-------|
| Target RH | 90% |
| Deadband | ±3% |
| Humidifier ON | < 87% |
| Humidifier OFF | > 93% |
| Emergency high | > 98% |
| Emergency low | < 75% |

#### Logic

```
IF RH < 87%:
  - Humidifier ON (humidity never slows the fans: CO2 and temperature come first)

IF RH > 93%:
  - Humidifier OFF

IF RH > 96%:
  - Fans may rise a little: 96 → 99% adds 12 → 40% (the supply air is drier)

IF RH > 98% for 30 minutes:
  - ALARM (fog stuck on, or the split has failed)

IF RH < 75% for 15 minutes:
  - ALARM (tank empty, pump fault, door open)

IF RH sensor fault (reads < 20%):
  - Fog on a timer: 1 min on / 9 off (wet season), 2 on / 8 off (dry season); ALARM

Fog is also OFF while a door is open, for 2 minutes after it closes, on tank low (UI08) and on a leak (UI12).
```

### 4. Lighting Control

Schedule-based, on/off through UO07 (dimming not used, not needed for mushrooms).

```
SCHEDULE → Light Relay (on/off, UO07)
```

#### Schedule

| Time | Lights | Notes |
|------|--------|-------|
| 06:00 | ON | On/off only (no dimming) |
| 18:00 | OFF | Night |

Total photoperiod: 12 hours (typical for fruiting). Opening the door doesn't change the lights.

### 5. Door Interlock

Safety logic to pause systems when door opens.

```
SENSOR: Door Switch (NC) → Logic Block
                              ↓
         ┌────────────────────┼────────────────────┐
         ↓                    ↓                    ↓
   Exhaust Fan 5%     Humidifier OFF    Supply Fan 5%
   (not OFF - backflow             (not OFF - backflow
    prevention)                     prevention)
```

#### Logic

```
IF Door Switch OPEN (for the first 20 minutes, and only while CO2 < 1500 ppm):
  - Exhaust fan → 5% (NOT OFF - prevents backflow)
  - Supply fan → 5% (NOT OFF - prevents backflow)
  - Humidifier → OFF
  - Lights → unchanged (for visibility)
  - Split → unchanged (runs on its own CoolBot)
  - Backdraft dampers provide additional protection

IF Door CLOSED:
  - Resume normal operation (fans return to CO2-based control); fog waits 2 more minutes

IF Door OPEN > 20 minutes (a normal harvest takes 10-15), or a broken switch wire:
  - Fans and fog go back to normal control
  - ALARM (door left open)
```

### 6. Alarm Conditions

Every alarm, its delay and what the controller does about it: [control_sequences.md §7](./control_sequences.md#7-alarms) (the only list; it replaces the table that was here). Every alarm opens UO08 (held closed when healthy) → Home Assistant → phone.

### 7. Backflow Prevention

Preventing humid, spore-laden air from flowing back into the pre-conditioning room.

#### The Problem

When fans stop or slow down, natural convection can push hot humid air from the fruiting room back into the pre-conditioning room:

```
FANS RUNNING (Normal):
[Pre-con Room]  →→→  [Fruiting Room]  →→→  [Outside]
   Cold/Dry         Slight Negative         Exhaust
   Positive         Pressure

FANS OFF (Problem):
[Pre-con Room]  ←←←  [Fruiting Room]      [Outside]
   Gets humid!       Hot/Humid/Spores      No exhaust
                     can backflow
```

**Consequences of backflow:**
- Condensation on the split's indoor coil
- Spore buildup in pre-con room (oyster spores are aggressive)
- Cooling efficiency drops
- Mold risk in ductwork

#### Solution: Continuous Operation + Backdraft Dampers

**Two-layer protection:**

1. **Fans never fully stop** - Minimum 10-12% speed maintains airflow and pressure
2. **Backdraft dampers** - Physical barriers that close when airflow stops

```
                   INTAKE + SUPPLY FAN (shed side of the pre-con wall)
[Shed] → [Grille + G4/F7 filter] → [Supply EC Fan] → [Backdraft flap] → P4 → [Pre-con Room]
                                     min 12%, pushes   light flap, falls shut if the fan stops

                   SUPPLY PATH (pre-con room slightly positive)
[Pre-con Room] → [Backdraft flap at P1] → (open gap) → [Recirc fan] → [Fruiting Room]
     Split +        light gravity flap,
     CoolBot        closes if flow stops
     cold air

                   EXHAUST PATH
[Fruiting Room] → [Exhaust EC Fan] → [Backdraft Damper] → [Outside]
   humid air          min 12%          Light gravity flap,
   + CO2              always on        prevents outdoor
   + spores                            air entering
```

#### Fan Minimum Speed Configuration

In the program (a straight line between the two points):

```
CO2 Input:     600 ppm (minimum) → 1100 ppm (maximum)
Fan Output:    12% (minimum)     → 100% (maximum)
                ↑
         NEVER goes to 0%
```

**Why 12% minimum?**
- EC fans need minimum airflow to cool motor
- Maintains slight negative pressure at all times
- Power consumption at 12% is negligible (~5-10W per fan)
- Barely audible at night

#### Door Interlock Exception

When door opens, fans can reduce to 5% (not 0%) to prevent backflow while minimizing humidity loss:

```
IF Door OPEN:
  - Exhaust fan → 5% (not OFF)
  - Supply fan → 5% (not OFF)
  - Backdraft dampers provide additional protection
```

---

### 8. Air Circulation (Recirculation Breeze)

The fruiting room needs a **gentle, even breeze** across the bags: **0.1-0.3 m/s** (barely felt on skin). Strong airflow dries and cracks caps. Circulation is separate from fresh-air exchange.

#### Two Airflows, Two Jobs

| Airflow | Path | Rate | Job | Controlled by |
|---------|------|------|-----|---------------|
| **Fresh air** | Shed → filter → supply fan → pre-con (cooled) → fruiting room → exhaust fan → outside | About 28-250 m³/hr, varies | Removes CO2, brings cooling | CO2 sensor (+ temperature, see below) |
| **Recirculation** | Fruiting room → recirc fan → fabric sock → back into fruiting room | About 285-300 m³/hr at 50 % (maker's curve), constant. Keep it above the largest supply flow | Even temperature, humidity and CO2; gentle breeze; spreads fog | Fixed speed (Omni UO09) |

Recirculation **does not remove CO2**. It only stirs the room so there are no stale pockets around the bags and the CO2 sensor reads the room average. CO2 removal is still done only by the fresh-air path.

#### Layout: Fabric Sock Along the Ceiling

```
 PRE-CON ROOM                FRUITING ROOM
 (15-17°C)
   (insulated 150 mm tube through the shared wall, open end)
   ══[backdraft flap]══════►  open gap    ┌───────────────┐    ┌─────────────────────────┐
                              100-150 mm  │ RECIRC EC FAN ├───►│ FABRIC SOCK (ceiling)   │
              room air, all round ──────► │ (open intake) │    └─────────────────────────┘
                                          └───────────────┘      ↓ ↓ ↓ ↓  holes along one side,
                                                                 ↓ ↓ ↓ ↓  angled toward the racks
                                                [RACKS + BAGS]  0.1-0.3 m/s
                                                     CO2 sensor at bag height, mid-room
                                       exhaust grille ──► exhaust EC fan ──► outside
```

**Why mix the fresh air into the recirculation:**
- Cold supply air (15-17°C) mixes with a larger stream of room air (~20°C) before it leaves the sock. Example: 50 m³/hr at 16°C + 150 m³/hr at 20°C → ~19°C. No cold jet onto the bags, and no cold spot where condensation forms.
- One set of holes distributes both the fresh air and the breeze evenly.

**Why an open gap, and why on the fan's suction side (changed 25 Dec 2026):**
- The cold air leaves the P1 tube and blows across a **100-150 mm open gap** (125 drawn) straight into the open 200 mm intake of the recirculation fan. Room air is drawn in all round, so the two mix before the sock. **Never join the two parts.**
- The earlier design joined them with a sealed Y-piece. An independent airflow check found that the fan's suction then reaches the pre-con room: at the lowest speed it would sit 2-4 Pa *below* the shed and the fruiting room 1-2 Pa *above* it, the wrong way round. With the gap the order is right at every speed, by about 1 Pa at the lowest.
- The intake is a short 200 mm duct with a flared mouth and a guard mesh, in line with P1. Insulate the P1 tube with closed-cell foam right to its end: at 12-14 °C it sweats in the 90% RH room. A few drips at the open end are likely, so **no rack stands under it**: park the two right-hand racks at least **500 mm from the back wall**. Their tops (about 1.65 m with the wheels) are level with the underside of the intake, so bags there would touch it. Moved forward, they lose no places, and drips fall on the floor.
- The flap at P1 stops air going back into the pre-con room when the fans stop.
- Keep the recirculation airflow above the largest supply airflow (about 300 against 250 m³/h). Otherwise cold air spills out of the gap onto the nearest rack.
- Joining after the fan (into the pressurised sock) would risk recirculated, spore-laden air backing into the pre-con room when the supply fan runs slowly.
- The supply and exhaust fans set the fresh-air flow; the recirculation fan does not change it. Tune at commissioning by watching the CO2 response.

#### Fresh-Air Control (CO2 + Temperature)

> **Updated Dec 2026:** the temperature demand is now a PI loop that backs off if the cooling unit can't keep up. With the pre-con room at about 14 °C (oyster) or 12 °C (lion's mane), CO₂ air alone holds the room in the model; the temperature loop is a backup. If it runs often, lower the pre-con setpoint by 1-2 °C. See [cooling_ventilation_design.md](./cooling_ventilation_design.md).

The fruiting room's only cooling is the cool fresh air. When CO2 is low (e.g. early pinning, light load), fresh-air flow drops, and on a hot day the room can drift warm. So the fan speed is set by **whichever demand is higher**:

```
CO2 demand   = scale(CO2 600→1100 ppm  →  12%→100%)
Temp demand  = PI: 12% + 88% × (room - target)/1.5°C + integral (only above target)
RH demand    = scale(RH 96→99%  →  12%→40%)
Exhaust fan  = MAX(CO2, Temp, RH demand)
Supply fan   = Exhaust × ratio (keeps negative pressure, see section 1)
Recirc fan   = constant (e.g. 40-60%), never off
```

- Recirc fan keeps running when the door is open (it doesn't affect pressure balance).
- Fog nozzles are placed so the sock's airflow carries fog across the room; fog should evaporate before reaching surfaces.
- The CO2 sensor is kept away from the sock outlets and from the open gap at P1, so it reads mixed room air.

#### Recirculation Fan Selection (90%+ RH, fog, spores)

| Option | Notes |
|--------|-------|
| **Recommended: refrigeration-grade EC fan, IP55 + humidity class H2** (e.g. ebm-papst evaporator/AxiBlade range) | Built for coolroom evaporators: wet, condensing air. Stocked by Australian refrigeration wholesalers. |
| Inline EC duct fan, IP65+ (e.g. AC Infinity Cloudline H-series, Sigilventus IP68) | Marketed for mushroom rooms; check rated humidity (H4 lists up to 95% RH — borderline). |
| ❌ Grow-tent clip fans (IP44/IP54, e.g. Cloudray) | Rated to ~85% RH — below fruiting room conditions. |
| ❌ Bathroom exhaust fans | Not rated for continuous 90%+ RH. |

- Chosen: Blauberg Centro EC 200 (0-10 V; IP rating to confirm with Blauberg); see [EC Inline Fans](#ec-inline-fans). Runs at a steady, gentle speed all the time.
- Mount at the ceiling near the shared wall, accessible for cleaning. Oyster spores coat everything: add fan + sock cleaning to the maintenance schedule.
- **Fabric sock:** washable fabric duct or cheap replaceable perforated poly tube, 150-200mm diameter, running the length of the room. Size holes so the sock stays gently inflated.

### Opta compatibility check (Dec 2026)

Every device was first chosen for the Innotech C20, then checked for the LOGO! 9. This is the same check for the Opta RS485, A0602 and D1608E. **All of them work with it**, with the same wiring change and small addition as before, and three points to confirm when buying.

**What the Opta gives**

| Part | What it accepts or drives |
|---|---|
| Opta RS485 (I1-I8) | 0-24 V inputs, 8.9 kΩ (about 2.7 mA at 24 V): a contact between 24 V and the input. Relays 1-4: volt-free, normally open, 10 A 250 V AC, not short-circuit protected (fuse them) |
| A0602 (×2) | 8 channels, each a 0-25 mA input (from a loop it powers or an outside one), 0-10 V input, 0-11 V output, 0-25 mA output or PT100 input. No more than 2 outputs per module. 24 V DC, under 2 W |
| D1608E | 16 more 0-24 V inputs, 8 more relays, 6 A (spare) |

**Device by device**

| Tag | Device | Signal | Works with the Opta? |
|---|---|---|---|
| UI01 | CO₂ transmitter (Dwyer CDT or similar, ABC off) | 4-20 mA, powered 16-35 V DC, drives up to 500 Ω | **Yes.** A0602 channel as a current input. Buy the DC-powered 4-20 mA version. It draws up to ~160 mA at 24 V (lamp peaks) |
| UI02, UI03 | Vaisala HMT120 (temp + RH) | 2 × 4-20 mA, loop-powered: needs 20-30 V when the loop load is under 500 Ω | **Yes.** 24 V from the fused terminals, through the A0602 current input. Keep the supply at 24 V (not lower) |
| UI04 | Pt100 + 4-20 mA head transmitter | 4-20 mA, loop-powered | **Yes.** (The A0602 can also read a bare 3-wire PT100 on I1/I2, but the transmitter is more robust over the cable run: keep it) |
| UI05, UI09-UI11 | Dwyer ADPS pressure switches: ADPS-03-2-N (filter), 3 × ADPS-04-2-N (fans) | Dry contact | **Yes.** Check the switch's minimum contact current suits the Opta's ~2.7 mA input; if not, or if unsure, fit a 2.2 kΩ 1 W resistor from each input to 0 V (see below) |
| UI06, UI07 | Door reed switches | Dry contact | **Yes** |
| UI08, UI12 | Tank-low and leak floats | Dry contact | **Yes**, wired at 24 V only (see the fog interlock below) |
| UO01, UO02 | Fantech Jetline EcoWatt 150 | 0-10 V input, 10-100 % speed | **Yes.** Confirm with Fantech how to set the fan to the external signal instead of its internal pot, and that its 0 V (GND) may be joined to the controller's 0 V |
| UO09 | Blauberg Centro EC 200 | 0-10 V input (CTR terminal) | **Yes.** Same two questions for Blauberg |
| UO05, UO07 | Finder 38.51 interface relays, 24 V DC coil | ~7 mA coil | **Yes,** switched by Opta relays 1 and 2 |
| UO08 | Alarm to a Shelly dry-contact input | Dry contact, held closed | **Yes.** A very small current through a relay contact can, over years, make it read open: that gives a false alarm, never a missed one |
| — | Brainboxes SW-505 Ethernet switch; optional Weintek 7" panel | Ethernet, 24 V | **Yes** |

**Why the pressure-switch resistor.** Some switch contacts need a minimum current to stay clean. An Opta input only draws about 2.7 mA, so over time such a contact can stop making clean contact. Check the switch's datasheet for its minimum contact current and that it suits the Opta's ~2.7 mA input. If it needs more, or the datasheet doesn't say, a 2.2 kΩ 1 W resistor from the input terminal to 0 V makes about 11 mA flow through the switch whenever it is closed (0.26 W each). It doesn't change how the Opta reads the input. Four resistors: I1, I5, I6, I7.

**Fog interlock: floats at 24 V only (changed).** The old idea put one changeover float contact in the 240 V fog supply and the other on a 24 V controller input. That puts mains and the 24 V control wiring on the same switch, which isn't safe. Now the floats and the timer are in the **24 V coil circuit of the fog relay**:

```
24 V ─► tank-low float (closed = water OK) ─┬─► I4 (UI08)
                                            └─► leak float (closed = dry) ─┬─► I8 (UI12)
                                                                           └─► relay 1 ─► 30-min timer ─► fog relay coil ─► 0 V
fog relay contact (6 A) ─► 240 V fog load
```

If the tank runs low or the tray floods, the fog relay coil loses its 24 V whatever the controller does. The Opta still sees each float: I4 off = tank low; I4 on and I8 off = leak. (With the tank low, a leak can't be told apart: the fog is stopped anyway.) Simple single-contact floats will do; no changeover contacts needed. Both inputs now read **on = OK**, so the program treats them as normally closed.

**Power budget (Finder 78 series, 2.5 A):** Opta ~0.15 A, two A0602 and the D1608E ~0.3 A, sensors ~0.2 A (CO₂ peaks), relays and timer ~0.05 A, Ethernet switch ~0.1 A, pressure-switch resistors ~0.05 A, optional 7" panel ~0.4 A. **About 1.25 A**, half of what it can give.

**To confirm when buying:**
1. **Fantech** (Jetline EcoWatt 150): how to switch it to the external 0-10 V signal, and that its control 0 V is isolated from mains so it can share the controller's 0 V.
2. **Blauberg** (Centro EC 200): the same, and its speed at 0 V.
3. **CO₂ sensor**: the 4-20 mA, 24 V DC-powered version, with ABC turned off.

---

## Equipment Specifications

### Sensors

#### CO2 Sensor

| Specification | Requirement |
|---------------|-------------|
| Type | NDIR (non-dispersive infrared) |
| Range | 0-2000 ppm (minimum) |
| Output | 4-20mA or 0-10V |
| Accuracy | ±50 ppm or ±3% |
| Response time | < 60 seconds |
| Power | 24VDC |
| Environment | High humidity rated (IP65+) |

**Recommended Products (Australia):**

| Product | Supplier | Output | Price (est) |
|---------|----------|--------|-------------|
| Dwyer CDT series (0-2000 ppm) | element14 Australia | 4-20mA / 0-10V | ~$450-550 |
| Vaisala GMW90 series (0-2000 ppm) | ESIS Australia (quote) | 4-20mA | ~$900-1,200 |
| Sensaphone CO2 | Sensaphone AU | 4-20mA | ~$400-500 |

**Australian Suppliers:**
- [element14 Australia](https://au.element14.com/) - Dwyer CDT CO2 transmitters

*Not the Vaisala GMP251: it measures 0-20 % CO2 (incubators), not ppm. The ppm probe is the GMP252, but a complete transmitter (GMW90) is simpler.*

**Turn self-calibration (ABC) off.** Many cheaper CO₂ sensors, including the Dwyer CDT (it ships with ABC on), re-zero themselves by assuming the lowest reading each week or so is fresh outdoor air (~420 ppm). A fruiting room never drops that low, so ABC would slowly make the sensor read low, and the fans would ventilate too little. Set ABC to OFF in the menu, and check the sensor against outdoor air (or a handheld meter) every 1-3 months. The Vaisala GMW90 uses a reference measurement instead of ABC, so it doesn't have this problem.
- [ESIS Australia](https://www.esis.com.au/) - Vaisala products

#### Temperature & Humidity Sensor

| Specification | Requirement |
|---------------|-------------|
| Humidity range | 0-100% RH |
| Humidity accuracy | ±2% RH |
| Temperature range | -10 to 60°C |
| Temperature accuracy | ±0.3°C |
| Output | 4-20mA (2 channels) |
| Power | 24VDC |
| Mounting | Wall or duct |

**Recommended Products (Australia):**

| Product | Supplier | Outputs | Price (est) |
|---------|----------|---------|-------------|
| **Vaisala HMT120 with HMP110 probe (recommended, fruiting room)** | ESIS Australia | 2× 4-20mA | ~$600-700 |
| Vaisala HMD60 | ESIS Australia | 2× 4-20mA | ~$400-600 |
| BAPI BA/H200 (budget; pre-con room or Home Assistant backup only) | Control Store AU | 2× 4-20mA | ~$250-350 |

**Why a better RH sensor for the fruiting room (Dec 2026 review):** the room runs at 85-95 % RH and the control bands sit at 87-93 % (fog) and 96-99 % (fans). That is where cheap capacitive sensors drift and where condensation on the sensor makes it read 100 %. The HMT120's HMP110 probe is interchangeable: keep a spare probe, swap it in every year or two and send the old one for calibration, with no rewiring. Mount it horizontally or pointing down so water drains off, away from the fog nozzles and the sock outlets.

**Pre-con room probe (UI04):** temperature only, so a simple 4-20 mA temperature transmitter (Pt100 + head or DIN transmitter, ~$150) is enough. It doesn't need an RH sensor.

**Australian Suppliers:**
- [ESIS Australia](https://www.esis.com.au/) - Vaisala HMD/HMT series
- [Control Store Australia](https://www.controlstore.com.au/) - BAPI sensors

#### Door Switch

| Specification | Requirement |
|---------------|-------------|
| Type | Magnetic reed switch |
| Contact | NC (normally closed) |
| Voltage rating | 24VDC |
| Gap distance | 15-25mm |
| Mounting | Surface mount |

**Recommended Products (Australia):**

| Product | Supplier | Price (est) |
|---------|----------|-------------|
| Magnetic Reed Switch NO/NC | Wiltronics | ~$10-20 |

**Australian Supplier:**
- [Wiltronics](https://www.wiltronics.com.au/) - Door reed switches

### Actuators

#### EC Inline Fans

Three fans, all run by the Opta (A0602 outputs) with a 0-10 V speed signal. The split's own two fans (indoor and outdoor) are not on the controller.

| | Exhaust (UO01) | Supply (UO02) | Recirculation (UO09) |
|---|---|---|---|
| Where | Duct from low in the fruiting room to the front brick wall | In the shed, after the filter box, pushing into the pre-con room | Fruiting room ceiling, facing the P1 tube across the open gap, feeding the sock |
| Size | 150 mm | 150 mm | 200 mm (matches the sock) |
| Flow | Up to 250 m³/h | About 213-238 m³/h when the exhaust moves 250 (ratio 0.85-0.95, set at start-up) | 885 m³/h free air at full speed; about 285-300 m³/h at 50% (maker's curve) |
| Pressure to beat (estimate) | About 85 Pa at 250 m³/h (grille, ~4 m duct, bends, flap, 125 mm sleeve, cowl; calculated) | **About 75-90 Pa** at 250 m³/h with clean filters (mesh, G4/F7, elbows, flap, tube; calculated) | ~35 Pa at 300 m³/h (sock; estimate) |
| Air it handles | Saturated, spore-laden | Warm shed air, filtered | 90% RH, fog, spores |
| Rating | IP44 minimum, IP55 better | IP44+ | **IP55 wanted**; the chosen fan's rating is to confirm |

**Chosen models**

| Fan | Model | Why | Price (AUD, Dec 2026) |
|---|---|---|---|
| Exhaust | **Fantech Jetline EcoWatt 150 (JETLINE-150ECO)** | EC, 10-100% speed by 0-10 V. Curve: about 640 m³/h at 50 Pa and 80 m³/h at 300 Pa, 58 W, so it has the pressure for the filter. | Budget $950 each |
| Supply | **Fantech Jetline EcoWatt 150 (JETLINE-150ECO)** | Same fan: the supply has the hardest job (the F7 filter). One spare fits both. | Budget $950 |
| Recirculation | **Blauberg Centro EC 200** | EC, 0-10 V, 84 W. **IP rating to confirm before buying:** Blauberg's product page gives IPX4 for the fan and IP55 for the motor, but its Australian datasheet gives IP44 for the motor. The room is at 90 % RH with fog. | No Australian price found; UK £238, so roughly $500-700 here (estimate) |

**Alternatives**
- **Fantech TD-P EcoWatt 150/200:** cheaper bathroom-type EC fan, IP44, 0-10 V input. Fine for the exhaust if the duct stays short; less pressure for the supply filter.
- **Systemair KD EC** (recirculation): IP55 terminal box, 0-10 V; some sizes have an alarm relay. Usually dearer; get a quote.
- **Sodeca CA/LINE/EC:** 0-10 V, Modbus and an alarm relay on some sizes; 150 mm size and Australian supply not confirmed.

> **Before ordering any pressure switch (25 Dec 2026):** the calculated pressures are lower than these switches read. In the hourly 45 % check the supply fan makes about 31-34 Pa, right at the 30 Pa minimum of the ADPS-04, and a filter four times dirtier than new makes only about 32 Pa (68 Pa at full speed), so the ADPS-03 (50-500 Pa) would hardly ever trip. A 20 Pa-range switch, or a stronger hourly check, is needed. Decide after the [fan and flap bench test](./sop_fan_flap_bench_test.md).
>
> **Real airflow is higher than our tables.** From the maker's curves, 250 m³/h comes at about 65 % exhaust speed, not 100 %. The top speed must be capped, and the supply-to-exhaust ratio set, from start-up measurements.

**Fan failure detection (UI09, UI10, UI11):** small EC fans like the Jetline have no simple fault contact. Fit an **air pressure switch on each fan**: **Dwyer ADPS-04-2-N** (30-400 Pa, adjustable; AUD 37.29 from Dwyer Omega Australia, ~2 weeks), and an **ADPS-03-2-N** (50-500 Pa) across the filter. They replaced the Siemens QBM81-3 (20-300 Pa, about $250 at RS) in Dec 2026. Tubes and taps are made from 6 mm tube and barbed connectors ([how](./shopping_list.md#pressure-switch-tubes-how-to-make-them)). **At the 12 % baseline the supply and exhaust fans make only a few pascals, below any of these switches**, so the program trusts their switches only above 30 % and bumps the fans for 90 s once an hour to prove them ([control sequences §3.1](./control_sequences.md#31-fresh-air-fans-uo01-exhaust-uo02-supply)). The recirculation fan runs at 50 %, so its switch is always trusted. Each switch has its own input (UI09 supply, UI10 recirculation, UI11 exhaust), so the alarm names the fan. Set each switch so it **closes reliably at 25 % of that fan's speed** (and opens with the fan off). The program trusts a switch from 30 %, and the hourly check runs the supply at ~34 %, so a switch set for 40 % would raise a false alarm every hour. Check at commissioning (test 16). A fourth switch across the intake filter box goes to UI05 (dirty filter).

**Ask every supplier:** 0-10 V input; airflow at our pressure; the **airflow at the lowest speed** (our baseline is about 25-65 m³/h, and many EC fans don't turn down below 10% of full flow); IP rating; fault relay or not. Use a large filter face on the intake so the F7 doesn't choke the supply fan as it loads up.

**Australian suppliers:**
- [SCHNAP Electric Products](https://schnap.com.au/fan-in-line-ec-jetline-series-150mm-jetline-150eco.html) and [iSupply Electrical](https://www.isupplyelectrical.com.au/?p=131008): Fantech Jetline EcoWatt
- [Fantech Australia](https://www.fantech.com.au/images/PDF/Catalogue/jetline_ec.pdf): Jetline EC catalogue
- [Blauberg Australia](https://blaubergventilation.com.au/download/centro-ec-aus-datasheet-12237.pdf): Centro EC datasheet; ask them for the nearest stockist
- [Dwyer Omega Australia](https://au.omega.com/pptst/ADPS-SERIES.html): Dwyer ADPS-03-2-N and ADPS-04-2-N pressure switches

#### Humidification System (High-Pressure Fogging)

> **Dec 2026: the plan and the drawings now use the AKIMist dry fog: one unit with two nozzles, or one if one is enough.** The high-pressure kit below, with its 4-6 nozzles, is kept only as the fallback until Tecpro's last answers are in ([fog options](./fog_and_filter_options.md)).

**Why High-Pressure Fogging over Ultrasonic?**

| Factor | Ultrasonic | High-Pressure Fog |
|--------|------------|-------------------|
| Droplet size | 1-5 microns | 5-15 microns |
| Wets surfaces? | Slightly | No (evaporates mid-air) |
| Mineral dust | Yes, unless RO water | Also yes: no atomiser removes dissolved minerals. Test the mains with a TDS meter; RO if above ~200 ppm |
| Water quality needs | RO/distilled required | Filtered + UV |
| Maintenance | High (weekly tank cleaning) | Low (monthly nozzle check) |
| Bacteria risk | Reservoir at room temperature, cleaned weekly | Lower: cool tank in the pre-con room + UV (any atomiser spreads what is in the water) |
| Lifespan | 1-2 years | 10+ years |

High-pressure fog creates 5-15 micron droplets that evaporate before hitting surfaces, cools the room while it runs, and keeps the water out of the fruiting room. Full comparison (ultrasonic, centrifugal, steam, evaporative) and the reasoning: [fog and filter options](./fog_and_filter_options.md).

| Specification | Requirement |
|---------------|-------------|
| Type | High-pressure fog (40-70 bar / 600-1000 PSI) |
| Droplet size | 5-15 microns |
| Flow rate | 0.5-1 L/min |
| Nozzles | 4-6 anti-drip stainless steel |
| Control | On/off (relay to pump) |
| Power | 240V |
| Water treatment | 5μm filter + UV sterilization |

**Fallback: a small 70 bar kit (Mistify M-100 as the example)**

*Dec 2026: the Mistify website could not be confirmed online. Get quotes from Tecpro Australia (Fog 70 range), Coolmist or Mistafog for a small kit: 4-6 fine nozzles, about 2-4 L/h total, relay input.*

| Specification | Value |
|---------------|-------|
| Model | M-100 |
| Price | $1,875 AUD |
| Nozzles included | 20 (use 4-6 for 9m² room) |
| Pressure | 40-70 bar |
| Flow rate | 1 L/min |
| Power | 180W |
| Control | Phone app + relay trigger |
| Noise | 55 dB |

**Alternative Options (Australia):**

| System | Supplier | Price | Notes |
|--------|----------|-------|-------|
| Mistify M-050 | Mistify | $1,495 | 14 nozzles, 0.5 L/min - minimum viable |
| Mistify M-100 | Mistify | $1,875 | 20 nozzles, recommended |
| MistKing Advanced | Aquatic Supplies AU | ~$700 | Mid-pressure (125 PSI), smaller droplets |
| Custom build | Various | ~$1,500 | DIY with AR pump + Irribiz nozzles |

**Australian Suppliers:**
- [Mistify](https://mistify.com.au/) - Complete high-pressure fog systems
- [Mistafog](https://mistafog.com.au/) - Custom commercial systems, mushroom farm experience
- [CoolMist Systems](https://www.coolmist.com.au/) - Greenhouse fog systems
- [Aquatic Supplies Australia](https://www.aquaticsupplies.com.au/) - MistKing systems

**Water Treatment (Required):**

| Component | Supplier | Price (est) |
|-----------|----------|-------------|
| 5μm Sediment Filter | Clarence Water Filters | ~$50 |
| UV Sterilizer (12LPM, 240V) | Shield Water Filter | ~$250 |
| Float valve + tank fittings | Bunnings/plumbing | ~$50 |

**Australian Water Treatment Suppliers:**
- [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) - Filters and UV
- [Shield Water Filter](https://shieldwaterfilter.com.au/) - UV sterilizers
- [Water Filtration Solutions](https://waterfiltrationsolutions.com.au/) - Complete systems

**Installation Notes:**
- Mount nozzles on ceiling pointing down or at 45° angle toward walls
- Space nozzles 1-1.5m apart for even coverage
- Install UV sterilizer inline before pump inlet
- Use 5μm filter before UV (sediment blocks UV rays)
- Anti-drip nozzles prevent dripping when pump stops
- Connect pump power through the fog interface relay, driven by Opta relay 1 (UO05) through the hard-wired timer and floats

**Integration with the controller:**
```
Humidity Sensor (UI03) → PID Controller → Relay Output (UO05) → Fog Pump Power
                                ↓
                         Setpoint: 90% RH
                         Deadband: ±3%
                         On < 87%, Off > 93%
```

#### Lights: LED Battens

**Decision (Dec 2026):** two plain **IP65 LED battens**, not a grow light. Mushrooms only need light to orient and colour up: about 200-1,000 lux of white light for 12 hours a day. A 150 W plant grow light was overkill and used about 1.4 kWh a day more.

| Specification | Requirement |
|---------------|-------------|
| Type | IP65 (or IP66) vapour-proof / "tri-proof" LED batten, 1.2 m |
| Number and power | 2 × about 20 W (40 W total) |
| Colour | Daylight, 5,000-6,500 K |
| Light level | About 500 lux at the shelves (two battens over the racks in a 3 × 3 m room) |
| Control | On/off by the Opta (UO07 = relay 2, interface relay). No dimming. |
| Mounting | On the ceiling over each rack pair, clear of the sock and the fog nozzles; cable glands sealed (90% RH) |

**Where to buy:** any electrical wholesaler (Rexel, L&H) or Bunnings: look for "IP65 LED batten" or "weatherproof LED batten". About $40-60 each.

#### Backdraft Dampers

Three needed: fresh-air intake, supply and exhaust (the intake one replaced the motorised damper in Dec 2026).

| Specification | Requirement |
|---------------|-------------|
| Size | 150mm (6") |
| Type | **Light gravity flap.** Not a spring type: it needs about 25 Pa and would stay shut at low speed |
| Opening pressure | 2 Pa or less, tested on the bench before ordering all of them |
| Material | Galvanized steel body, aluminum flaps |
| Mounting | Inline duct insertion |
| Orientation | **Level duct only.** Standing up, the air would have to carry the flap's weight |

**Planned flap. Not confirmed yet:** the supplier must first confirm that it opens at low airflow, then we test one. Order none before that.

| Product | Supplier | Type | Price (est) |
|---------|----------|------|-------------|
| Fantech SJK150 | Isupply Electrical | Gravity (low resistance) | ~$50-70 |

**Australian Suppliers:**
- [iSupply Electrical](https://www.isupplyelectrical.com.au/) - Fantech SJK150
- [Rexel Australia](https://www.rexel.com.au/) and [CNW Electrical](https://shop.cnw.com.au/) - ask for the Fantech **SJK**150, not the RSK150 (spring)

**Installation Notes:**
- Install with arrow pointing in direction of airflow
- Supply duct: arrow pointing toward fruiting room
- Exhaust duct: arrow pointing toward outside
- Join with clamps and rubber sleeves, not tape, so each flap lifts out
- Intake and exhaust flaps go after their fan. The third goes on the pre-con end of the P1 tube, not inside the wall
- Mount each one level

#### Cooling: Inverter Wall Split + CoolBot

**Decision (Dec 2026):** a standard **3.5 kW inverter wall split with a CoolBot**, in place of a coolroom unit. It is cheaper, any air-conditioning installer can fit it, parts are easy to get in Darwin, and the simulation shows it holds 12-14 °C in the pre-con room through the wet season.

| Specification | Requirement |
|---------------|-------------|
| Type | Inverter reverse-cycle or cool-only wall split (indoor + outdoor unit) |
| Size | **3.5 kW nominal.** 2.5 kW is just enough for oyster; 3.5 kW leaves margin for a full room of lion's mane and heavy bags. At a 12-14 °C room a split delivers less than its nameplate, roughly 80%. |
| Load (simulated, wet season) | 1.1-2.0 kW oyster, 1.3-2.4 kW lion's mane, mostly drying the incoming shed air |
| Electrical draw | Up to about 1.5 kW flat out; the average depends on the season and the number of bags. See [Electricity Use](#electricity-use). |
| Controller | CoolBot (Pro recommended: Wi-Fi alerts and logging) |
| Brand | One that CoolBot lists as compatible. Check the exact model on Store It Cold's current list (or with their support) before buying: CoolBot says a mini-split "will work" but some brands' sensor layouts don't. |
| Fan setting | **High**, not auto or low. CoolBot's own advice; a low fan makes the coil too cold, so it ices and the room gets misty. |
| Louvres | Set level, so the cold jet blows down the room's length and not straight into the supply outlet (P1 is 250 mm off the split's centreline). |
| Mounting | High on the 1.2 m far end wall, blowing down the 2 m length (CoolBot: mount on a short wall, base at about eye level). |
| Sensors | CoolBot room sensor and the controller's probe (UI04) side by side on the back wall, about 0.6 m from the far end wall, away from the fresh-air outlet, away from the cold jet, not touching metal, away from the fog pump's heat. |
| Outdoor unit | On a bracket 2 m up on the brick wall, ~5 m of pipe. Coastal (anti-corrosion) coil treatment for Darwin. |
| Auto-restart | Must restart by itself after a power cut (solar battery takes over after ~30 s) |
| Isolator | Lockable isolator at the outdoor unit (standard for any split) |

**How the CoolBot works:** a split normally stops cooling at 16-18 °C. The CoolBot puts a tiny heater on the split's own room sensor, so the split thinks the room is warmer and keeps cooling down to the CoolBot's setpoint. A second probe on the coil fins watches for ice and pauses cooling to defrost it.

**What it costs (estimate, check quotes):** a 3.5 kW inverter split supplied and installed in Darwin about $2,500-3,000; a CoolBot Pro about $840 from an Australian seller (ActiveVista or CoolBot Australia). See the [contractor brief](./cooling_unit_contractor_brief.md) for what to ask installers.

**No fault contact.** Splits don't have a volt-free fault output. That's fine: the controller's pre-con probe (UI04) alarms if the room warms up, and the CoolBot Pro sends its own Wi-Fi alert.

**Why not a coolroom unit any more:** a coolroom condensing unit and evaporator (e.g. Kirby, Zanotti) needs a refrigeration contractor, costs more at 3.5 kW, and the earlier small Kirby BA9 (~0.9 kW) was far too small for the fresh-air load. The split + CoolBot does the same job for this room size.

#### Electricity Use

Estimates from the simulation (`tools/model/climate_sim.js`) over a 24-hour day: 8 hours each of afternoon, evening and night conditions. Split efficiency (COP) from a simple refrigeration estimate (45% of ideal, less 15% for cycling under the CoolBot): about 2.4-2.8 in the wet season afternoon, 3-3.8 at night. Treat these as ±30%.

**The split (pre-con cooling):**

| Season | Bags | Oyster, 14 °C | Lion's mane, 12 °C |
|---|---|---|---|
| Wet season (Nov-Apr) | 40 | 8.7 kWh/day | 10.4 kWh/day |
| | 75 | 12.4 kWh/day | 14.8 kWh/day |
| | 108 × 2.75 kg (earlier estimate) | **15.2 kWh/day** | **18.2 kWh/day** |
| Dry season (May-Oct) | 40 | 2.6 kWh/day | 3.3 kWh/day |
| | 108 × 2.75 kg (earlier estimate) | 4.4 kWh/day | 5.4 kWh/day |

Most of it goes into drying the humid wet-season shed air, not cooling it. The dry season is cheap because the shed air is dry.

**Everything else, about 2.7 kWh/day all year:**

| Load | Estimate |
|---|---|
| LED battens, 2 × 20 W, 12 h/day | about 0.5 kWh |
| Fans: exhaust, supply, recirculation (EC, mostly at low speed) | about 1.0 kWh |
| Fog pump, 180 W at ~10% duty (the fallback; the AKIMist's small feed pump uses less) | about 0.45 kWh |
| UV sterilizer, on all the time | about 0.4 kWh |
| Opta, sensors, CoolBot, Shelly | about 0.3 kWh |

**Not counted here or in the totals below: the AKIMist's air compressor.** Add about 1.5-6 kWh a day for it ([fog options](./fog_and_filter_options.md)).

**Totals:**

| | kWh/day | Average draw |
|---|---|---|
| Wet season, full room of oyster (128 bags of 5 kg) | about 27 | 1.1 kW |
| Wet season, full room of lion's mane | about 32 | 1.3 kW |
| Dry season, full room | about 8.5-11 | 0.4 kW |
| **Year, full room of oyster all year** | **about 6,500 kWh** | |
| First year, ramping up (production model) | about 4,100 kWh | |

Figures from [control sequences §9](./control_sequences.md#9-simulation-results) (Dec 2026, a full room of 5 kg bags; earlier figures used 108 lighter bags). At about 30 c/kWh a full room all year is roughly **$1,950 a year**, less whatever the solar covers (the load is highest on hot wet-season afternoons, when the panels produce most). Check against your own tariff. Not included: the lab's split.

**Ways to cut it:**
- **Raise the pre-con setpoint in the dry season** (e.g. 16-18 °C): the fruiting room runs 17-18 °C there anyway, below the oyster target. The CoolBot Pro's app lets you change it remotely.
- Keep the bag count and fresh air no higher than needed: fresh air is the load.
- Keep the split's filters and coil clean, and the outdoor unit in shade.

#### Fog Pump Location (Inside the Pre-Con Room)

> **With the AKIMist (the current plan)**, the same corner holds the tank, filter, UV, a small water feed pump and the fog valve. Two low-pressure tubes, air and water, go through P2 to the one fog unit near the middle of the room. The compressor stands outside. The text and sketch below describe the high-pressure fallback.

**Decision (Dec 2026), high-pressure fallback:** the Mistify fog pump, 100L tank, sediment filter and UV sterilizer sit **inside the pre-conditioning room**. The 4.8 m³ room has space for them, out of the doorway (the earlier 2.0 m³ design did not). A high-pressure line runs from the pump through the shared wall to the fog nozzles in the fruiting room ceiling.

**Why inside the pre-con room?**

| Factor | Rationale |
|--------|-----------|
| Room size | 4.8 m³ (1.2 m deep) leaves floor space beside the air path: tank in the back corner by the shared wall, filter and UV on the back wall, pump on a bracket above the tank |
| Short HP line | Pump is one wall away from the fruiting room: short high-pressure run, easy to inspect |
| Clean, cool water | Tank sits in a 15-17°C filtered room: cooler water, less biofilm growth than a warm under-house tank |
| Protection | Inside an insulated, filtered room: no dust, insects or weather |
| Noise | 55 dB pump is enclosed by 100mm insulated panels |

**Trade-offs to manage:**
- **Pump heat:** 180W while running, at ~10-20% duty ≈ 20-40W average added to the pre-con cooling load (small next to the ~0.4-2 kW fresh-air load).
- **Keep the air path and the doorway clear:** tank and pump go in the back corner by the shared wall, filter and UV on the back wall, away from the fresh-air inlet → split → supply outlet path and out of the doorway.
- **Mist:** at low load the split cycles and the pre-con room can get misty. Use a **lidded tank** and splash-rated (IP65) gear; keep the pump away from the temperature probe.
- **Water and electrics together:** IP65 outlet mounted high, drip loop on the pump cable, RCD-protected circuit.
- **Overflow:** the tank stands in a drip tray on a 200 mm stand. Its overflow empties into the tray, and the tray drains through one low line to P9 (with a trap). It can't reach the high condensate line by gravity, and there is no floor drain.
- **Condensation control (Dec 2026).** There is no floor drain, so stray water must be kept off the floor and easy to see:
  - **Sealed, coved floor:** epoxy or welded vinyl over the slab, coved about 100 mm up the walls, with a 15-20 mm lip at the door. Water can't creep under the panels and wipes up in seconds.
  - **Fresh air released high, not low:** P4 is about 1200 mm high (Dec 2026: it was 450, with a riser inside). Inside it, one **insulated** 150 mm elbow turns up and releases the shed air at about 1.37 m, just below the split. The split draws it straight into its coil, so the humid air is dried before it can touch a cold wall. The insulation keeps the elbow's inner wall warm, so it doesn't sweat inside.
  - **Tank on a 200 mm stand, in a drip tray.** The tank overflow empties into the tray; the tray drains through one 25 mm pipe along the back and far end walls, low and falling, to P9 (trap at the wall). Filter changes and drips land in the tray, not on the floor.
  - **Leak float in a small catch tray under the split**, set to trip at about 10 mm: a blocked split drain trips it, a few drops of condensation don't.
  - **Pump and outlet at least 300 mm off the floor** (IP65, RCD).
  - **Weekly look and wipe** at first, until you know how much forms.
- **Access:** opening the pre-con door for tank and filter checks lets warm air in briefly; the door alarm (> 20 min) covers longer visits.

**Fog System Layout:**

```
  PRE-CONDITIONING ROOM (4.8 m³, 12-14°C)                      FRUITING ROOM

  Mains water in (piped from the building supply)
       │
  [Isolation Valve]
       │
  [Float Valve] ──► [100L Tank, lidded] ── overflow (P9, low, trap) ──► outside
                          │
                     [5μm Filter]
                          │
                     [UV Sterilizer]
                          │
                     [Fog Pump] (wall-mounted, 180W)
                          │
                     HP line ── up the wall ── through shared wall ──► ceiling nozzles
                                                                       (4-6 anti-drip stainless)
```

**Control:** Humidity sensor (UI03, fruiting room) → Opta → relay 1 (UO05) → interface relay → 240V to the fog unit. On below 87% RH, off above 93% RH.

**Installation Notes:**
- Wall-mount pump above tank for gravity drain-back
- Vibration pads under pump recommended (~$20)
- HP line runs up the pre-con wall and through the shared wall at ceiling height
- Keep pump, filter and UV lamp reachable from the pre-con door
- Connect pump power through the fog interface relay (Opta relay 1, UO05)

#### Ducting Materials

**Critical:** Galvanized steel corrodes within 2 years in high-humidity exhaust applications. Use corrosion-resistant materials.

| Duct | Type | Material | Why |
|------|------|----------|-----|
| **Supply** (P1) | Fixed smooth tube, insulated | See below | Prevents condensation; stays in the wall for good |
| **Exhaust** | Semi-rigid aluminium | 0.89mm aluminium | Corrosion resistant, smooth interior, cleanable |

**Duct Type Comparison:**

| Type | Airflow | Humidity Resistance | Cleanability | Price (150mm) |
|------|---------|---------------------|--------------|---------------|
| Semi-rigid aluminium | Good (smooth) | Excellent | Good | ~$48/3m |
| Insulated flexible | Moderate | Good | Poor (ribbed) | ~$59-89/6m |
| Galvanized spiral | Excellent | **Poor (corrodes)** | Excellent | ~$50-80/3m |
| PVC rigid | Good | Excellent | Good | ~$30-50/3m |

**Supply Duct - Fixed Insulated Tube (P1):**

| Specification | Value |
|---------------|-------|
| Diameter | 150mm internal |
| Material | Smooth PVC or aluminium tube (not galvanised: its open end may sweat), wrapped in closed-cell insulation to its open end |
| Length needed | Wall thickness + 100 mm (measure the wall): 50 mm proud on each side |

Why insulated: Cold air (15°C) passing through warmer environment causes condensation on uninsulated metal. No flexible duct is used on the supply side any more.

**Exhaust Duct - Semi-Rigid Aluminium:**

| Specification | Value |
|---------------|-------|
| Diameter | 150mm |
| Material thickness | 0.89mm aluminium |
| Temperature range | -70°C to +220°C |
| Standards | AS1668.1, AS1530.3 (4-Zero fire rated) |
| Length needed | ~4 m (from the low grille to the front brick wall) |

Why aluminium:
- Won't corrode in 85-95% RH exhaust air
- Smooth interior minimizes spore buildup
- Easy to wipe clean during maintenance
- Self-supporting with minimal sag

**Australian Suppliers:**

| Product | Supplier | Price | Notes |
|---------|----------|-------|-------|
| Semi-rigid aluminium (3m) | Mitre 10 (Deflecto) | $48 | AS1668.1 compliant |
| Semi-rigid aluminium (3m) | Bunnings | ~$45 | In-store |

**Installation Notes:**
- Secure with metal clamps (not cable ties)
- Seal joints with aluminium tape (not duct tape). Exception: the intake run uses clamps with rubber sleeves, so the fan and flap come out without cutting tape
- Slope exhaust duct slightly toward exit (drainage)
- Support semi-rigid duct every 1m to prevent sag

#### Fresh Air Intake Filtration

Prevents contamination from the shed air entering the pre-conditioning room. **Location (Dec 2026): a large-face filter box on the shed side of the pre-con far end wall, before the supply fan.** On the warm side the filter never meets cold air, so humid air can't condense in it and grow mould; and it can be changed without opening the pre-con room.

| Specification | Requirement |
|---------------|-------------|
| Filter stages | 3-stage (mesh + G4 + F7) |
| Insect mesh | Stainless steel, removable |
| Pre-filter | G4 pleated panel (>10um) |
| Fine filter | F7 pocket/bag (>1um, 80-90% mold spores) |
| Housing | **HEPA-ready**: one 592 × 287 frame (stood upright; box 850 long × 615 high × 310 wide inside, [drawings](./drawings/filter_box_and_exhaust.pdf)), a deep slot (~550 mm, for a 520 mm F9 bag; [Camfil's offer](./fog_and_filter_options.md#camfils-offer-dec-2026)) that takes an F7 bag now and an F9 bag or compact H13 later, a separate G4 slot, gasketed clamped seal, pressure taps, 150 mm round outlet to the supply fan; changed from the shed side. See [fog and filter options](./fog_and_filter_options.md#part-2-intake-filter) |

**Filter Path:**
```
Shed Air -> [Insect Mesh] -> [G4 Pre-filter] -> [F7 Fine Filter] -> Supply fan -> Flap -> Pre-con Room
                  Clean            Replace            Replace
                  monthly          3-6 months         6-12 months
```

**Why F7 now, not HEPA?**
- F7 (about MERV 13) catches most mould spores: the usual value point for growing rooms
- HEPA costs more and the fruiting room has its own spores anyway; it keeps out outside moulds a little better, not completely
- The housing is HEPA-ready, so upgrading is a filter swap: F9 bag, then H13 compact if contamination ever needs it. Reset the UI05 switch after any change.
- Seal the duct between the filter box and the supply fan carefully: it is under suction, so a leak there bypasses the filter.

**Australian Suppliers:**
- [Camfil Australia](https://www.camfil.com/en-au/) - Commercial air filters
- [AES Environmental](https://www.aesenvironmental.com.au/product-showcase/air-filtration/) - Bag, compact and HEPA filters; makes a HEPA module in a galvanised housing
- [Filter Makers](https://filtermakers.com.au/) (Kilsyth South, VIC) - HVAC and HEPA filters, custom sizes

#### Water Supply System

Auto-fill reservoir for the fog. (With the AKIMist, "Fog Pump" below is the small water feed pump.)

**Water Path:**
```
Mains -> [Isolation Valve] -> [Float Valve] -> [100L Tank] -> [5um Filter] -> [UV] -> Fog Pump
               |                    |               |
          Manual shutoff       Auto-fill      Food-grade
                               maintains      polyethylene
                               level
```

| Component | Specification |
|-----------|---------------|
| Tank | 100L food-grade polyethylene |
| Float valve | 1/2" brass, adjustable |
| Isolation valve | 1/2" ball valve |
| Overflow | 25mm fitting, emptying into the drip tray under the tank (tray drains to P9) |
| Level indicator | Visual sight tube or clear tank |

**Auto-refill and water use (Dec 2026):**
- The tank refills itself: mains comes in through P7 to the float valve. You don't carry water.
- Use: the fog adds what the room loses, about **5-15 L a day** (the model gives 4-11 L/day; more in the dry season and with a full room). A full 100 L tank lasts **1-3 weeks** with no mains, so a mains outage is not urgent.
- Set the float valve to hold about **half the tank (~50 L)**. The water then turns over every few days instead of sitting for weeks.
- The plumber fits an isolation valve, a pressure-limiting valve (~350 kPa, protects the float valve) and a **dual check valve** (stops tank water flowing back into the drinking supply). Keep the float-valve outlet above the overflow (air gap).
- The tank-low float (UI08) still stops the fog and alarms if the mains fails or the float valve sticks shut. The overflow into the drip tray (P9) catches a float valve that sticks open; the leak float (UI12) sits under the split, so it alarms only if water reaches that spot, not when the tank's tray fills.
- If the mains water is chlorinated, that is fine: the 5 µm filter and UV handle the rest.

**Why a tank (not direct from mains)?**
- Buffers pressure fluctuations
- UV sterilizer needs consistent flow rate
- Visual confirmation of water level
- Easy to add treatment chemicals if needed

**Australian Suppliers:**
- [Bunnings](https://www.bunnings.com.au/) - Tanks, valves, fittings
- [Irrigation Warehouse](https://www.irrigationwarehouse.com.au/) - Float valves
- [Reece Plumbing](https://www.reece.com.au/) - Commercial fittings

#### Emergency Manual Overrides

Backup controls if the controller fails.

| Override | Type | Function |
|----------|------|----------|
| Fan override | 3-position switch (OFF/AUTO/ON) | Force ventilation: ON takes each fan's speed from its manual knob |
| Fog override | 3-position switch (OFF/AUTO/ON) | Emergency humidity |
| All off | The farm sub-board's main switch, "FARM: ALL OFF" | Kill all systems |

For the fans, ON switches the **0-10 V speed wire** from the controller to a manual knob (one per fan, on its own small 24 V supply): the parts are not chosen yet ([electrician brief](./electrician_brief.md)).

The fog override works on the 24 V side and bypasses only the controller's relay. The tank float, the leak float and the 30-min timer always stay in circuit.

**Location:** Mount override panel near door entry, outside high-humidity zone, at eye level.

#### Electrical Safety

Requirements for high-humidity environment (AS/NZS 3000 compliance).

| Requirement | Specification |
|-------------|---------------|
| RCD protection | 30mA on all circuits |
| Outlets/switches | IP65 minimum (dust-tight, water jet resistant) |
| Controller enclosure | IP65 with ventilation, mounted high |
| Junction boxes | IP65, sealed cable glands |
| Cable glands | IP68 rated |
| GPO height | Minimum 1.2m from floor |
| Labeling | All circuits clearly labeled |

**Australian Standards:**
- AS/NZS 3000 (Wiring Rules) - RCD protection required in wet areas
- AS/NZS 3012 - Electrical installations on construction sites

**Australian Suppliers:**
- [Clipsal](https://www.clipsal.com/) - IP65 outlets and switches
- [NHP](https://www.nhp.com.au/) - Industrial enclosures
- [RS Components](https://au.rs-online.com/) - IP68 cable glands

#### Remote Alerts (Home Assistant)

**Decision (Dec 2026):** no beacon, no 4G dialler, no UPS, no generator inlet. The owner already has:
- **a solar system with battery backup** that takes over about 30 seconds after a power cut, and
- **Home Assistant**, which sends phone alerts.

**How alarms reach the phone:**

| Source | Path to Home Assistant | Covers |
|--------|------------------------|--------|
| Opta alarm relay (UO08 = relay 3) | Relay contact → Wi-Fi dry-contact input (e.g. Shelly) → Home Assistant | Every controller alarm: CO₂, temperature, humidity, doors, fans, low water, leak, pre-con warm |
| Wi-Fi/Zigbee temp/RH sensors in the fruiting room and pre-con room | Direct to Home Assistant | Backup if the controller itself stops or loses power |
| CoolBot Pro | Its own Wi-Fi app alerts | Split or CoolBot problems |
| Solar inverter / battery | Usually already in Home Assistant | Power cut, battery low |
| Home Assistant watchdog | Automation: alert if the Shelly input or the room sensors stop reporting | A dead link doesn't stay silent |
| **Fail-safe alarm relay** | UO08 is held **closed while the Opta is healthy** and opens on an alarm, so a dead or unpowered Opta also reads as "alarm". The program also pulses UO08 open for 1 s every minute as a heartbeat; Home Assistant alerts if the pulses stop for 5 min (a hung program) | A failed controller doesn't stay silent ([control_sequences.md](./control_sequences.md#7-alarms)) |

**All readings in Home Assistant:** the Opta speaks **Modbus TCP** over Ethernet, and Home Assistant has a built-in Modbus integration. HA reads every sensor value, fan speed and alarm flag, and can write a few settings (season, variety, a purge request). Keep the Opta on the home LAN only and never open its ports to the internet. The program accepts settings only within safe limits, whoever writes them.

**What happens in a power cut**

| Time | What happens |
|------|--------------|
| 0-30 s | Everything stops: fans, split, fog, controller. Harmless: CO₂ and temperature barely move in 30 s. |
| ~30 s | Solar battery takes over. The Opta restarts with its stored program and settings; fans and fog resume. |
| ~3-5 min | The split's restart delay ends and it starts cooling again (auto-restart must be on). |
| Hours | Runs on the battery. Farm draw is about 1.1-1.3 kW (full room, wet season), so a 10 kWh battery lasts roughly 7-9 hours at night with no sun (estimate). |

**Check with your electrician/solar installer:** the farm circuits (split, fans, fog pump, controller, lights) must be on the battery-backed (essential loads) side of the inverter, along with the router and the Home Assistant server. The inverter must be able to supply 1.5-2 kW continuous, plus up to 1.5 kW and its start-up if the fog compressor is on the same side.

#### Spore Management

Oyster mushroom spores are respiratory irritants and colonize damp surfaces aggressively.

| Area | Management Strategy |
|------|---------------------|
| Exhaust duct | Smooth inside: aluminium or PVC, not galvanised (it corrodes) |
| Exhaust filter | Planned, design open: [exhaust filter](./exhaust_filter.md) |
| Exhaust termination | Point downward, away from intake (min 3m separation) |
| Wall/ceiling surfaces | Wipe monthly with diluted bleach or H2O2 |
| Between batches | Full sanitization (fog with H2O2 or Virkon) |
| Personal protection | P2/N95 mask during heavy harvests |
| Work clothes | Dedicated clothing, wash separately |

**Sanitization Products:**
- Hydrogen peroxide 3-6% (food-safe)
- Virkon S (broad spectrum disinfectant)
- Sodium hypochlorite (bleach) diluted 1:10

#### Workflow Considerations

Optimized for stainless steel racks on castors.

| Consideration | Recommendation |
|---------------|----------------|
| Floor surface | Sealed, smooth concrete (no catching wheels) |
| Door threshold | Flush or ramped entry (no lip) |
| Turning space | Minimum 1.5m clear for rack rotation |
| Rack spacing | 300-400mm between racks for airflow |
| Parking positions | Mark floor with tape for consistent placement |
| Wheel locks | Engage during fruiting cycle |
| Cleaning access | Racks fully removable for room sanitization |

**Rack Specifications:**

| Spec | Requirement |
|------|-------------|
| Material | 304 stainless steel |
| Shelves | 4-5 tiers, ventilated/mesh |
| Load capacity | 150kg+ total |
| Castors | 100mm, 2 locking |
| Width | To fit door with 50mm clearance each side |

**Australian Suppliers:**
- [Mantova](https://www.mantova.com.au/) - Commercial kitchen racks
- [StoreSafe](https://www.storesafe.com.au/) - Industrial shelving
- [Vogue Australia](https://www.vogueaustralia.com.au/) - Stainless steel racks

---

## Wiring Diagram

### Controller Connections

```
                    ┌──────────────────────────────────────────────────┐
                    │  ARDUINO OPTA RS485  (DIN rail, IP66 enclosure)  │
                    │  Opta │ A0602 #1 │ A0602 #2 │ D1608E (spare)      │
   SENSORS          │  INPUTS                       OUTPUTS            │   ACTUATORS
                    │                                                  │
 CO2 4-20mA ───────►│ UI01  A0602#1 I1     A0602#1 O1  UO01 (0-10V) ───┼──► Exhaust fan (EC)
 Room temp 4-20mA ─►│ UI02  A0602#1 I2     A0602#1 O2  UO02 (0-10V) ───┼──► Supply fan (EC)
 Room RH 4-20mA ───►│ UI03  A0602#1 I3     A0602#2 O1  UO09 (0-10V) ───┼──► Recirculation fan (EC)
 Pre-con temp ─────►│ UI04  A0602#1 I4     A0602#2: 6 channels spare   │
                    │                                                  │
 Filter ΔP switch ─►│ UI05  I1             Relay 1  UO05 ─[30-min timer]┼──► [IR] ─► Fog unit (240V)
 Door, fruiting ───►│ UI06  I2             (24 V fed via tank + leak floats)
 Door, pre-con ────►│ UI07  I3             Relay 2  UO07 ──────────────┼──► [IR] ─► Lights (240V)
 Tank low float ───►│ UI08  I4             Relay 3  UO08 (dry contact) ┼──► Wi-Fi input → Home Assistant
 Fan ΔP supply ────►│ UI09  I5             Relay 4  spare              │
 Fan ΔP recirc ────►│ UI10  I6             D1608E: 8 relays spare      │
 Fan ΔP exhaust ───►│ UI11  I7                                         │
 Leak float ───────►│ UI12  I8             D1608E: 16 inputs spare     │
                    │                                                  │
                    │  ETHERNET ◄── Modbus TCP ──► Home Assistant      │
                    │  RS485: free (Modbus RTU devices later)          │
                    │  POWER: 24 V DC (Finder 78 series, 2.5 A)        │
                    │  [IR] = DIN interface relay, 24 V DC coil        │
                    └──────────────────────────────────────────────────┘

SPLIT + COOLBOT — independent system, no wires to the controller:
  ┌───────────────────────────────────────────────────┐
  │  Power: own 240V circuit + lockable isolator      │
  │  CoolBot room probe + fin (frost) probe            │
  │  CoolBot heater on the split's own room sensor     │
  │  CoolBot Pro: Wi-Fi alerts and log (own app)       │
  │  Split: auto-restart after power loss ON           │
  └───────────────────────────────────────────────────┘
```

### Power Distribution

The existing board (under the stairs) has no free spaces, so the farm gets its own **sub-board**, fed from the battery-backed side. Full scope: [electrician brief](./electrician_brief.md).

```
EXISTING BOARD (under the stairs) ── battery-backed side
   │
   └── sub-main (~32 A, ~8 m, high under the joists)
          │
   FARM SUB-BOARD (pre-con front wall, left of the door)
   Main switch "FARM: ALL OFF", 30 mA RCBO per circuit
   ├── Split (16-20 A) ──► lockable isolator at the outdoor unit ──► indoor unit
   ├── Farm controls (10-16 A) ──► controller box (right of the door)
   │       ├── 24 V DC supply (Finder 78, 2.5 A) ──► Opta + modules, sensors,
   │       │                                        door switches, relays, Ethernet switch
   │       ├── Fans: supply, exhaust, recirculation (EC, 240 V)
   │       └── Lights relay ──► LED battens · UV sterilizer · fog relay contact ──► fog (relay coil: 24 V via floats + 30-min timer)
   ├── Compressor outlet outside (16 A, AKIMist option only)
   └── Spare (10 A outlet by the bench)
```

---

## Bill of Materials

### Controller & Infrastructure

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Arduino Opta RS485 (AFX00001) | 1 | $295 | $295 |
| Opta Analog Expansion A0602 (AFX00007) | 2 | $395 | $790 |
| Opta Digital Expansion D1608E (AFX00005), spare I/O | 1 | $270 | $270 |
| Finder 78 series 24 V 2.5 A DIN supply (78.60.1.230.2402) | 1 | $154 | $154 |
| Signal generator, DFRobot FIT0778 (bench test and commissioning) | 1 | $45 | $45 |
| Cat6 cable + plugs, or small DIN Ethernet switch | 1 lot | $80 | $80 |
| Fused terminals for the 24 V sensor supply | 1 lot | $40 | $40 |
| DIN end stops, earth terminals, ferrules + crimper | 1 lot | $60 | $60 |
| **Subtotal** | | | **$1,734** |

*The Opta, modules, power supply and relays go on the DIN rail inside the IP66 enclosure (under Infrastructure & Safety). Opta prices from Core Electronics, power supply from element14 AU, inc GST (Dec 2026). The software is free. Optional, not included: a 7" Modbus TCP touch panel for the enclosure door (Weintek, ~$900-1,100 by quote; see [screens](./opta_system.md#5-screens)); a spare Opta + A0602 as a test rig and ready spare (~$690). The future pasteurisation controller is listed separately in the [shopping list](./shopping_list.md#10-later-pasteurisation-controller-1494).*

### Sensors

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| CO2 Sensor (NDIR, 0-2000 ppm, 4-20mA, self-calibration (ABC) turned off) | 1 | $550 | $550 |
| Temp/RH transmitter for high humidity, fruiting room (Vaisala HMT120 with HMP110 probe, or similar) | 1 | $650 | $650 |
| Temperature transmitter 4-20 mA, pre-con room (Pt100 + transmitter) | 1 | $150 | $150 |
| Door Switch (NC) | 2 | $20 | $40 |
| Float switches: tank low (UI08) and leak (UI12) | 2 | $40 | $80 |
| CO₂ logger 0-9,999 ppm (Aranet4 Home): bag heat test, then the CO₂ cross-check | 1 | $295 | $295 |
| Wi-Fi/Zigbee temp/RH sensors for Home Assistant (fruiting room, pre-con room, shed, incubation) | 4 | $40 | $160 |
| **Subtotal** | | | **$1,925** |

### Actuators

Fan models and sources: see [EC Inline Fans](#ec-inline-fans). Each fan has an air-pressure switch on its own input (UI09, UI10, UI11), so the alarm names the failed fan.

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Fantech Jetline EcoWatt 150 (JETLINE-150ECO), exhaust | 1 | $950 | $950 |
| Fantech Jetline EcoWatt 150 (JETLINE-150ECO), supply | 1 | $950 | $950 |
| Blauberg Centro EC 200, recirculation (IP rating to confirm) | 1 | $600 | $600 |
| Air-pressure switch, Dwyer ADPS-04-2-N (30-400 Pa), fan failure (don't order before the bench test) | 3 | $42 | $126 |
| Air-pressure switch, Dwyer ADPS-03-2-N (50-500 Pa), intake filter (don't order before the bench test) | 1 | $36 | $36 |
| Tubing (6 mm ID, ~10 m) and 8 barbed taps for the pressure switches | 1 lot | $28 | $28 |
| Backdraft flap 150mm (intake, supply, exhaust), **type not confirmed yet** | 3 | $50 | $150 |
| LED batten, IP65, ~20 W, daylight | 2 | $60 | $120 |
| Fabric air sock 150-200mm (ceiling length) | 1 | $250 | $250 |
| Recirculation intake (short 200mm duct, flared mouth, guard mesh) + grille for P1 + closed-cell insulation | 1 | $120 | $120 |
| **Subtotal** | | | **$3,330** |

### Humidification System

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| AKIMist E dry fog, 2 nozzles, solenoid + air-filtration kits (our own rounded allowance; fog choice still open) | 1 | $4,000 | $4,000 |
| Air compressor, oil-free, silent, 40-50 L | 1 | $430 | $430 |
| Air treatment (FRL, auto-drain), air hose and fittings, air-line pressure switch | 1 lot | $405 | $405 |
| Compressor box and weatherproof outlet | 1 | $300 | $300 |
| Water feed pump, pressure tank and regulator (0.5-2 bar) | 1 | $350 | $350 |
| 5μm Sediment Filter | 1 | $50 | $50 |
| UV Sterilizer (12LPM, 240V) | 1 | $250 | $250 |
| Float valve + tank fittings | 1 | $50 | $50 |
| Mains feed: isolation, pressure-limiting and dual check (backflow) valves | 1 lot | $120 | $120 |
| TDS meter (test the mains water before choosing RO or not) | 1 | $25 | $25 |
| **Subtotal** | | | **$5,980** |

*Not included: water purification (RO, maybe a deioniser, ~$300-600), if the TDS reading and Tecpro say the AKIMist needs it.*

### Wiring & Accessories

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Shielded cable (4-20mA) | 50m | $3/m | $150 |
| Control cable (0-10V) | 30m | $2/m | $60 |
| DIN interface relay, 24 V DC coil (lights) | 1 | $41 | $41 |
| Fog relay + 1 spare (6 A interface relays: the AKIMist compressor has its own outlet, so the relay switches its solenoid valve and the water feed pump, or a small HP pump; the electrician checks the starting current) | 2 | $41 | $82 |
| Cable glands, terminals, 4 × 2.2 kΩ 1 W wetting resistors (pressure switches) | 1 lot | $100 | $100 |
| Fog interlock: DIN timer relay, 24 V (30-min maximum run), in the fog relay's 24 V coil circuit with the tank and leak floats | 1 lot | $60 | $60 |
| **Subtotal** | | | **$493** |

### Ducting

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| 200mm duct, about 0.9m, recirculation fan to sock (our own allowance) | 1 | $59 | $59 |
| Semi-rigid aluminium 150mm (3m) | 1 | $48 | $48 |
| Metal clamps 150mm | 4 | $5 | $20 |
| Aluminium tape | 1 | $15 | $15 |
| Wall flanges/grilles | 2 | $20 | $40 |
| Intake run, shed side: 150mm smooth elbows (3) + 1m smooth rigid duct | 1 lot | $60 | $60 |
| Intake elbow, pre-con side: 150mm elbow turned up + insulation + grille (releases fresh air high, under the split) | 1 lot | $45 | $45 |
| Gauge reading 0.1 Pa and a vane air meter (buy or hire) | 1 lot | to price | from the contingency |
| Clamps with rubber sleeve: 12 × 150mm (10 on the intake run, 2 at P1) + 2 × 200mm (recirculation fan) | 14 | to price | from the contingency |
| Stand for the filter box, and a support holding the supply fan and flap level | 1 lot | to price | from the contingency |
| **Subtotal** | | | **$287** |

### Infrastructure & Safety

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Intake filter housing, HEPA-ready 592 × 287 face, + G4/F7 | 1 | $400 | $400 |
| Water tank 100L + float valve | 1 | $100 | $100 |
| Overflow fitting + drain line | 1 | $30 | $30 |
| Manual override panel (fans and fog OFF/AUTO/ON; the all-off is the sub-board main switch) | 1 | $150 | $150 |
| IP65 controller enclosure | 1 | $180 | $180 |
| IP65 outlets (x4) | 4 | $40 | $160 |
| IP68 cable glands (pack) | 1 | $50 | $50 |
| Hole fittings and sealants (2 fixed tubes for P1 and P4, 2 duct collars for F1, sealant, low-expansion foam, grommets, putty, traps, exhaust cowl) | 1 lot | $270 | $270 |
| **Subtotal** | | | **$1,340** |

### Cooling: Split + CoolBot

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| 3.5 kW inverter wall split (CoolBot-compatible brand), supplied and installed, bracket 2 m up, ~5 m of pipe, isolator | 1 | $2,800 | $2,800 |
| CoolBot Pro (Australian version, ActiveVista or CoolBot Australia) | 1 | $842 | $842 |
| **Subtotal** | | | **$3,642** |

*Estimates: get 2-3 installer quotes with the [brief](./cooling_unit_contractor_brief.md).*

### Fog Pump Installation (Pre-Con Room)

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Vibration isolation pads | 1 | $20 | $20 |
| Wall mounting bracket | 1 | $30 | $30 |
| 240V power run + IP65 outlet (pre-con room) | 1 | $50 | $50 |
| Tank stand (200 mm) + drip tray (~850 × 600, with drain spigot) | 1 | $100 | $100 |
| Tray drain to P9: 25 mm PVC ~3.5 m + fittings | 1 lot | $40 | $40 |
| Small catch tray for the leak float (under the split) | 1 | $10 | $10 |
| **Subtotal** | | | **$250** |

*Note: Fog pump, tank, filter and UV sterilizer are inside the 4.8 m³ pre-con room. The tank stands in a drip tray; overflow and tray drain share one low line out (P9, with a trap). The sealed, coved floor is part of the builder's room price.*

### Alerts (Home Assistant)

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Wi-Fi dry-contact input for the controller alarm relay (e.g. Shelly) | 1 | $60 | $60 |
| **Subtotal** | | | **$60** |

*No UPS, 4G dialler or generator inlet: the owner's solar battery covers power cuts and Home Assistant sends the alerts. The room sensors for Home Assistant are under Sensors.*

### Backup Sensors & Spares

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Spare HMP110 probe (swap in while the other is checked or recalibrated) | 1 | $350 | $350 |
| CO2 Sensor (spare) | 1 | $550 | $550 |
| Door Switch (spare) | 2 | $20 | $40 |
| UV Lamp (spare) | 1 | $80 | $80 |
| Fog nozzles (spare pack) | 1 | $50 | $50 |
| Sediment filter cartridges (3-pack) | 1 | $30 | $30 |
| **Subtotal** | | | **$1,100** |

### Total Estimated Cost

| Category | Cost (AUD) |
|----------|------------|
| Controller & Infrastructure | $1,734 |
| Sensors | $1,925 |
| Actuators (fans, pressure switches, backdraft flaps, lights, sock) | $3,330 |
| Humidification System | $5,980 |
| Wiring & Accessories | $493 |
| Ducting | $287 |
| Infrastructure & Safety | $1,340 |
| Cooling: split + CoolBot | $3,642 |
| Fog Pump Installation | $250 |
| Backup Sensors & Spares | $1,100 |
| Alerts (Home Assistant) | $60 |
| **TOTAL** | **$20,141** |
| Contingency (15%) | $3,021 |
| **GRAND TOTAL** | **$23,162** |

*Shopping list with where to buy each item: [shopping_list.md](./shopping_list.md).*

*Not included: building the pre-con and fruiting rooms (panels, doors, seals, floor, drain), general electrical work, racks, bags and lab equipment.*

---

## Implementation Steps

### Phase 1: Planning & Procurement (2-4 weeks)

1. ~~Write the program and its tests~~ Done (Dec 2026): every scenario passes against the room model in CI ([Opta program](./opta_program.md)). Order the Opta parts (see the [ordering plan](./ordering_plan.md))
2. Once the supplier confirms that the flap opens at low airflow, buy one fan and one flap first and do the [bench test](./sop_fan_flap_bench_test.md). When it passes, order the other fans, flaps, sensors and actuators
3. Design final wiring layout
4. Prepare mounting locations in fruiting room

### Phase 2: Program and bench test (1-2 weeks)

1. Check the program still passes every test in CI after any rule change
2. Upload it to the Opta over USB-C
3. Bench-test the Opta and modules on the desk with the sensors and the signal generator before installing

### Phase 3: Installation (1-2 weeks)

1. Install DIN rail enclosure and controller
2. Run cables to sensor locations
3. Mount sensors (CO2, Temp/RH)
4. Install EC fans with 0-10V control cables and their pressure switches (UI09-UI11)
5. Install the backdraft flaps (intake, supply, exhaust)
6. Install door switches
7. Connect humidifier relay
8. Wire the alarm relay (UO08) to a Wi-Fi dry-contact input and set up the Home Assistant alerts

### Phase 4: Programming (1 week)

1. Check the A0602 channel set-up (4-20 mA in, 0-10 V out) reads and drives correctly on the real hardware
2. Set the season, variety and setpoints over Home Assistant (the rules themselves are already written and tested: [Opta program](./opta_program.md))
3. Run the commissioning tests in [control_sequences.md §10](./control_sequences.md#10-commissioning-tests) on the real room

### Phase 5: Commissioning (1 week)

1. Upload configuration to controller
2. Verify all sensors read correctly
3. Test each output individually
4. Tune PID loops (temperature, humidity)
5. Test door interlock
6. Test alarm conditions
7. Monitor for 48-72 hours under load

### Phase 6: Documentation & Handover

1. Document final configuration
2. Tag the installed program version in git (the repo is the backup)
3. Create operator guide
4. Establish maintenance schedule

---

## Maintenance Schedule

All the regular jobs, with how to do them, are on one page: [routine checks](./sop_routine_checks.md).

---

## Troubleshooting

| Symptom | Possible Cause | Solution |
|---------|---------------|----------|
| CO2 reading stuck at 0 | Sensor fault, wiring | Check 4-20mA loop, power |
| Fans not responding | 0-10V cable, EC board | Check voltage at fan, wiring |
| Humidity won't reach setpoint | Humidifier fault, airflow too high | Check water level, reduce exhaust |
| Temperature swings | CoolBot defrost cycles, split fan on low | Check the CoolBot fin probe position, set the split fan to high |
| Door interlock not working | Switch gap, wiring | Adjust magnet distance, check NC contact |

---

## References

- [Arduino Opta documentation](https://docs.arduino.cc/hardware/opta/)
- [Opta control system: modules, screens, testing, pasteurisation](./opta_system.md)
- [Controller options for AI-written code](./controller_ai_options.md)
- [Earlier comparison: LOGO! 9 vs Innotech (archived)](./controller_options.md)
- [ESIS Australia - Vaisala Sensors](https://www.esis.com.au/)
- [Fantech Australia - EC Fans](https://www.fantech.com.au/)
- [Control Store Australia - Actuators](https://www.controlstore.com.au/)
