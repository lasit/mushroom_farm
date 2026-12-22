# Open Questions and Checks

*Dec 2026. Everything still to ask, decide or measure, in one list. Tick it off and write the answer here; the detail stays in the doc linked on each line.*

## 1. Waiting for replies

| ☐ | Who | What | Unblocks | Detail |
|---|---|---|---|---|
| ☐ | **Tecpro** | Quote, first answers, brochure and manual received Dec 2026 (two nozzles in the room's centre; 220 V valve; ~10 weeks; 12-month warranty). Second round sent 21 Dec 2026: the **4 m spray clearance in a 3 m room**; **water feed pressure** (gravity can't lift water from the floor tank to the unit); the **water purity spec (0.07-10 µS/cm)**; **air dryness** (condensation through the cold pre-con room); solenoid valve distance; their compressor recommendation | Fog decision | [Fog options: formal quote](./fog_and_filter_options.md#tecpros-formal-quote-and-the-akimist-manual-21-dec-2026) |
| ☐ | **Coolmist, Mistafog** | High-pressure fog quotes | Fog decision | [Fog options](./fog_and_filter_options.md) |
| ☐ | **SCHNAP, iSupply Electrical** | Fan quotes sent 22 Dec 2026: 2 × Jetline EcoWatt 150, 1 × Centro EC 200 (or a 200 mm Jetline), 3 × SJK150 flaps, freight to Darwin. SCHNAP's web price that day: $865.70 each | Fan order | [Ordering plan](./ordering_plan.md) |
| ☐ | **Blauberg Australasia** | Centro EC 200 price, nearest stockist, lead time, 0-10 V control, all-day running at ~90 % RH (sent 22 Dec 2026) | Recirculation fan | [Ordering plan](./ordering_plan.md) |
| ☐ | **ESIS** (Vaisala) | Quote for the HMT120 + HMP110, a spare HMP110, a GMW90 CO₂ transmitter (0-2000 ppm, 4-20 mA) and a spare, freight, and the probe calibration price (sent 22 Dec 2026). Decides Vaisala or Dwyer for CO₂ | Sensor order | [Sensors](./automation_system.md#co2-sensor) |

## 2. Decisions

| ☐ | Decision | Depends on | What it changes |
|---|---|---|---|
| ☐ | **Fog system: high-pressure pump or AKIMist** | Section 1 | Fog relay load, compressor and its outside outlet, holes B4 and P10, when to place the RS order |
| ☑ | **Controller: Arduino Opta RS485** (decided Dec 2026; AI-written code) | [Controller options](./controller_ai_options.md) | Done: every doc, the shopping list and the wiring now use the Opta ([Opta system](./opta_system.md)). The LOGO! build stopped at Stage 6 (Stages 1-5 tested) and is archived |
| ☐ | **Intake filter box**: a quote from Air Diffusion Agencies (Camfil's suggestion), AES Environmental or Filter Makers, or a sealed DIY plenum around Camfil's holding frames. Deep enough for a 520 mm F9 bag. Draft drawings: [filter box and exhaust](./drawings/filter_box_and_exhaust.pdf) (box 850 long × 615 high × 310 wide inside). **Before it is made:** get the outside size of Camfil's AC-1 HEPA frame, choose the access side, and find a place for it: the box, fan, flap and elbow need about 1.6 m of wall, more than the 1000 × 350 mm in the [builder notes](./wall_holes_for_builder.md) | Box quotes | Camfil supplies the filters and flat frames only ([Camfil's offer](./fog_and_filter_options.md#camfils-offer-dec-2026)) |
| ☐ | Enclosure: from the electrician or a Darwin wholesaler | Electrician quote | IP66, about 500 × 400 × 200 with mounting plate ([shopping list](./shopping_list.md)) |

## 3. Ask before buying

| ☐ | Supplier | Question | Why | Detail |
|---|---|---|---|---|
| ☐ | **Fantech** (Jetline EcoWatt 150 ×2) | How do I set it to the external 0-10 V signal instead of its internal speed pot? Is the control 0 V (GND) isolated from mains, so it can be joined to the controller's 0 V? **Not asked in the 22 Dec 2026 quote emails to SCHNAP and iSupply:** ask when they reply (they can pass it to Fantech), or email Fantech directly, before ordering | The Opta (A0602) drives it with 0-10 V | [Compatibility check](./automation_system.md#opta-compatibility-check-dec-2026) |
| ☐ | **Blauberg** (Centro EC 200) | The same two questions, and what speed it runs at with 0 V. The 22 Dec 2026 email asked only whether 0-10 V control works: ask the isolated 0 V and the speed at 0 V when Blauberg replies | Same | [Compatibility check](./automation_system.md#opta-compatibility-check-dec-2026) |
| ☐ | **CO₂ sensor** (element14 / Dwyer CDT) | Order the 4-20 mA output, 24 V DC powered version; self-calibration (ABC) can be turned off | A0602 channel set to 4-20 mA input | [Sensors](./automation_system.md#co2-sensor) |
| ☐ | **ESIS** (Vaisala HMT120) | 2-wire 4-20 mA version for temperature and RH, plus a spare HMP110 probe | Fruiting room sensor | [Sensors](./automation_system.md#temperature--humidity-sensor) |
| ☐ | **Pre-con temperature** | Pt100 **with** a 4-20 mA head or DIN transmitter (the A0602 could read a bare 3-wire Pt100, but the transmitter is more robust over the cable run) | UI04 | [Compatibility check](./automation_system.md#opta-compatibility-check-dec-2026) |
| ☐ | **Floats** (tank low, leak) | Single contact, closed when OK, rated for 24 V DC at low current (reed type is fine) | 24 V fog interlock | [Compatibility check](./automation_system.md#opta-compatibility-check-dec-2026) |
| ☐ | **Camfil** (filters) | Asked 21 Dec 2026, with a request for a formal quote (Camfil closed over Christmas): which F7 bag is 36x7005CN01 ("S-Flo"; the datasheet sent is Hi-Flo II, whose half-size F7 at 380 mm is 3152063), and its datasheet? Price of the stainless holding frame (HFSS12242)? The HEPA frame price as written is unclear | Order the right bag and frames | [Camfil's offer](./fog_and_filter_options.md#camfils-offer-dec-2026) |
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
| ☐ | Test the mains water with the TDS meter: RO needed for the fog or not? (Now also decides the AKIMist: its spec asks for about 5-7 on a TDS meter, near deionised; send the reading to Tecpro) | [Plumber brief](./plumber_brief.md), [Fog options](./fog_and_filter_options.md#tecpros-formal-quote-and-the-akimist-manual-21-dec-2026) |

## 6. On site

| ☐ | What | Detail |
|---|---|---|
| ☐ | Exact position of the steel prop (the adjustable pole holding up the mezzanine beam) beside the fruiting room's right wall. Then update it in `tools/model/layout.json`, where it is still marked assumed | [3D model](../tools/model/index.html) |
| ☐ | Mark every position flagged * in the briefs (sub-board, controller box, holes) on the wall before each trade's visit | [Contractor packs](./contractor_packs.md) |

## 7. Production

| ☐ | What | Detail |
|---|---|---|
| ☐ | **Register as a food business with NT Health** before the first sale (apply at least 30 days ahead; confirm the rules for farm-gate mushrooms) | [Farm management plan §6](./farm_management_plan.md#6-food-safety-and-the-law-check-with-nt-health) |
| ☐ | Before the first inoculation: lot code (`YYWW-R#`) and bag addresses (`S#-P#`, decided: position-based tracking, no per-bag labels), grain-bag layout rule, rack card and private spreadsheet, culture library sheet | [Farm management plan §7](./farm_management_plan.md#7-what-must-be-ready-and-when) |
| ☐ | Time each job once (filling a grow bag, inoculating, harvesting a kg, packing a kg, cleaning a rack) and enter them in the simulator | [Production model](./production_model.md) |
| ☐ | Steaming capacity for 50 kg a week: a second steaming day, or one 50-bag batch filling a rack and a half? | [Production model §3](./production_model.md#3-what-it-shows-with-these-figures-oyster-only) |
| ☐ | Weekday harvest time: about 19-20 h a week needed at 50 kg against 16 h available | Same |
| ☐ | **Measure the heat and CO₂ of a 5 kg Master's Mix bag** at each stage, with the sealed-box test, and enter it in the simulator's calculator (the joined model with 5 kg bags at 1 W/kg: CO₂ at 1000 ppm or more ~8 h a week and ~13 % of the yield lost with today's fan rule; at 0.5 W/kg ~1 %, at 1.5 W/kg ~40 %) | [Bag heat test](./sop_bag_heat_test.md), [production model §5](./production_model.md#5-the-fruiting-room-through-the-year-flow-joined-to-climate) |
| ☐ | **Fans to full speed at 1,000 ppm instead of 1,100? Decide after the bag heat test, before going past ~30 kg/week** (owner, Dec 2026). Not needed in the first year (up to 30 kg/week): CO₂ stays under 1000 ppm even at 1.5× the model's bag heat. With a full room of 5 kg bags at 1 W/kg, CO₂ sits right at 1,000 ppm; the change cuts the modelled loss from ~13 % to under 1 % for ~6 % more electricity. If the bags measure well under 1 W/kg, it may not be needed | [Control sequences §9](./control_sequences.md#what-the-results-say) |
| ☐ | Dry season at light load: raise the pre-con setpoint a degree or two while few racks are in the room (the room dips to ~2.5 °C under target) | Same |
| ☑ | Re-run the climate scenarios for 4 full racks (128 bags of 5 kg): done Dec 2026, every table now uses a full room | [Production model §4](./production_model.md#4-the-fruiting-room-with-4-full-racks-128-bags) |
| ☐ | Check with a probe that the bag core reaches 95-100 °C in the steam tub and holds it for the cycle, for Master's Mix (the target to verify) | [Opta system §9](./opta_system.md#9-the-pasteurisation-controller-later) |

## 8. Programming (Opta)

| ☐ | What | Detail |
|---|---|---|
| ☑ | Program in the repo: rules, tests, room-model simulation, Opta build, all in GitHub Actions (done Dec 2026) | [Opta program](./opta_program.md) |
| ☐ | Bench: do the A0602 current inputs read the sensors as externally powered loops? Do the expansions work on Arduino's new Zephyr board package yet? | [Opta system §10](./opta_system.md#10-open-questions) |
| ☑ | Modbus register list for Home Assistant (done: in the Opta program) | [Opta program §6](./opta_program.md#6-home-assistant-the-modbus-register-map) |
| ☐ | Home Assistant `modbus:` set-up from that register list | [Opta program §6](./opta_program.md#6-home-assistant-the-modbus-register-map) |
| ☐ | Door panel on the box (Weintek 7", ~$1,000) or Home Assistant only? | [Screens](./opta_system.md#5-screens) |
| ☐ | Confirm the boiler's remote enable and running/fault terminals (and their voltage), to fix the second Opta's I/O | [Opta system §9](./opta_system.md#9-the-pasteurisation-controller-later) |
| ☑ | LOGO! program: stopped at Stage 6 (Stages 1-5 tested) when the Opta was chosen; archived. Its commissioning tests now live in the Opta program's rule tests | [Program guide (archived)](./logo9_program_guide.md) |

