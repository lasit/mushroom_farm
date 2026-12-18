# Open Questions and Checks

*Dec 2026. Everything still to ask, decide or measure, in one list. Tick it off and write the answer here; the detail stays in the doc linked on each line.*

## 1. Waiting for replies

| ☐ | Who | What | Unblocks | Detail |
|---|---|---|---|---|
| ☐ | **Tecpro** | Answers to the AKIMist follow-up: which compressor they pair with it, its noise, nozzle position, water feed | Fog decision | [Fog options](./fog_and_filter_options.md) |
| ☐ | **Coolmist, Mistafog** | High-pressure fog quotes | Fog decision | [Fog options](./fog_and_filter_options.md) |

## 2. Decisions

| ☐ | Decision | Depends on | What it changes |
|---|---|---|---|
| ☐ | **Fog system: high-pressure pump or AKIMist** | Section 1 | Fog relay load, compressor and its outside outlet, holes B4 and P10, when to place the RS order |
| ☐ | **Controller: LOGO! 9 or Arduino Opta** (AI-written code) | [Controller options](./controller_ai_options.md) | The whole program and how it's tested, the RS order, the I/O wiring. **LOGO! build paused at Stage 6 (Stages 1-5 tested) until this is decided** |
| ☐ | Enclosure: from the electrician or a Darwin wholesaler | Electrician quote | IP66, about 500 × 400 × 200 with mounting plate ([shopping list](./shopping_list.md)) |

## 3. Ask before buying

| ☐ | Supplier | Question | Why | Detail |
|---|---|---|---|---|
| ☐ | **Fantech** (Jetline EcoWatt 150 ×2) | How do I set it to the external 0-10 V signal instead of its internal speed pot? Is the control 0 V (GND) isolated from mains, so it can be joined to the controller's 0 V? | The LOGO! drives it with 0-10 V | [Compatibility check](./automation_system.md#logo-9-compatibility-check-dec-2026) |
| ☐ | **Blauberg** (Centro EC 200) | The same two questions, and what speed it runs at with 0 V | Same | [Compatibility check](./automation_system.md#logo-9-compatibility-check-dec-2026) |
| ☐ | **CO₂ sensor** (element14 / Dwyer CDT) | Order the 4-20 mA output, 24 V DC powered version; self-calibration (ABC) can be turned off | AM4 input set to 4-20 mA | [Sensors](./automation_system.md#co2-sensor) |
| ☐ | **ESIS** (Vaisala HMT120) | 2-wire 4-20 mA version for temperature and RH, plus a spare HMP110 probe | Fruiting room sensor | [Sensors](./automation_system.md#temperature--humidity-sensor) |
| ☐ | **Pre-con temperature** | Pt100 **with** a 4-20 mA head or DIN transmitter (the AM4 can't read a bare Pt100) | UI04 | [Compatibility check](./automation_system.md#logo-9-compatibility-check-dec-2026) |
| ☐ | **Floats** (tank low, leak) | Single contact, closed when OK, rated for 24 V DC at low current (reed type is fine) | 24 V fog interlock | [Compatibility check](./automation_system.md#logo-9-compatibility-check-dec-2026) |
| ☐ | **CoolBot** | Is the chosen split model on CoolBot's current compatible list? | Cooling | [Cooling unit brief](./cooling_unit_contractor_brief.md) |

## 4. For the electrician and solar installer

| ☐ | Question | Detail |
|---|---|---|
| ☐ | Inverter continuous and surge rating: can it carry ~1.5-2 kW of farm load (plus the compressor if AKIMist)? | [Electrician brief](./electrician_brief.md) |
| ☐ | Sub-board position (pre-con front wall, left of the door) and the sub-main route | [Electrician brief](./electrician_brief.md) |
| ☐ | Does the existing board have one space for the split, or does it go on the sub-board? | [Electrician brief](./electrician_brief.md) |

## 5. For the plumber

| ☐ | Question | Detail |
|---|---|---|
| ☐ | Where can the tray drain and tank overflow discharge outside? | [Plumber brief](./plumber_brief.md) |
| ☐ | Test the mains water with the TDS meter: RO needed for the fog or not? | [Plumber brief](./plumber_brief.md) |

## 6. On site

| ☐ | What | Detail |
|---|---|---|
| ☐ | Exact position of the steel prop beside the fruiting room's right wall | [3D model plan](./3d_model_plan.md) |
| ☐ | Mark every position flagged * in the briefs (sub-board, controller box, holes) on the wall before each trade's visit | [Contractor packs](./contractor_packs.md) |

## 7. Programming (Soft Comfort V9)

| ☐ | What | Detail |
|---|---|---|
| ☑ | Does the AM4 input offer 4-20 mA? **Yes**: the Analog Amplifier has a "4 … 20 mA" sensor choice (Dec 2026). TR/TP need offset −127 by hand | [Program guide 1.1](./logo9_program_guide.md) |
| ☐ | Modbus / VM mapping screen in V9, then the Home Assistant `modbus:` set-up | [Program guide, Stage 9](./logo9_program_guide.md) |
