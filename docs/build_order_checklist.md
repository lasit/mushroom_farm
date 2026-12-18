# Build Order Checklist: Climate System

*Dec 2026. The whole build, in order, from quotes to the first crop. Each step says who does it. Tick as you go. Related: [holes](./wall_holes_for_builder.md), [hole method](./sop_wall_holes_method.md), [shopping list](./shopping_list.md), [installer brief](./cooling_unit_contractor_brief.md), [design note](./cooling_ventilation_design.md), [automation and wiring](./automation_system.md), [drawings](./drawings/farm_drawings.pdf).*

**Who:** **O** = owner (you) · **B** = builder (pre-con room) · **S** = split installer · **E** = electrician · **P** = plumber (or owner, for simple fittings)

**The order in one line:** plan and order → clear the site → build the pre-con room and cut the holes → split and electrics → ventilation → fog and water → controls → seal and test → run empty for a week → first small batch.

Why this order:
- The **holes** must exist before anything goes through them, and must be marked once the panels are up.
- The **split** goes in before the ducts and fog gear crowd the pre-con room.
- The **electrician** comes twice: first fix (circuits and conduits, before the equipment), then final connections (after it).
- The **Opta program is written and tested first** (C++ written by the AI agent; every rule and scenario tested automatically against the room model), then bench-tested on the real Opta, then installed once everything is wired.
- **Run the rooms empty first.** Problems are cheap to fix with no mushrooms at stake.

---

## Phase 0: Plan, quotes and orders (2-6 weeks before building)

- [ ] **O** Read the [design note](./cooling_ventilation_design.md) and this list once, start to finish.
- [ ] **O** Have the AI agent write the **Opta program** and its tests from [control_sequences.md](./control_sequences.md) (the [LOGO! program guide](./logo9_program_guide.md) test tables carry over), and check every scenario passes in simulation ([automation_system.md](./automation_system.md#programming), [Opta system](./opta_system.md#8-simulation-and-testing-what-is-and-isnt-possible)).
- [ ] **O** Check stock of the Opta set at Core Electronics ([where to buy](./ordering_plan.md#arduino-opta-where-to-buy)). Decide on the door panel (optional) and the spare Opta test rig (optional).
- [ ] **O** Ask your **solar installer**: are the farm circuits on the battery-backed (essential loads) side? Can the inverter supply ~1.5 kW continuous? How many hours does the battery last at 0.6-1.2 kW?
- [ ] **O** Get quotes from:
  - [ ] **B** builder: pre-con room (**2.0 long × 1.2 deep × 2.0 m high** inside, 100 mm PIR panels or 150 mm EPS, coolroom door and seals, no floor insulation), plus cutting the holes. Give them [wall_holes_for_builder.md](./wall_holes_for_builder.md), the [method](./sop_wall_holes_method.md) and drawing sheet 2.
  - [ ] **S** 2-3 split installers: 3.5 kW inverter split, CoolBot-compatible model, coastal coil, auto-restart. Give them the [brief](./cooling_unit_contractor_brief.md).
  - [ ] **E** electrician: farm sub-board and circuits from the battery-backed side, conduits, IP65 outlets, controller box, override switches, cabling to sensors and fans. Give them the [electrician brief](./electrician_brief.md) and the [services layout](./services_layout.md).
  - [ ] **P** plumber (or do it yourself): mains feed with valves to the tank, tray drain. Give them the [plumber brief](./plumber_brief.md).
  - What to send each trade: [contractor packs](./contractor_packs.md).
- [ ] **O** Check the split model the installer offers is on **CoolBot's compatible list**.
- [ ] **O** Order the long-lead items first (allow several weeks for imports and special orders):
  - [ ] CoolBot Pro (Australian version: ActiveVista or CoolBot Australia)
  - [ ] High-pressure fog kit (quotes: Tecpro, Coolmist, Mistafog)
  - [ ] 2 × Fantech Jetline EcoWatt 150, 1 × Blauberg Centro EC 200
  - [ ] Dwyer pressure switches from Dwyer Omega Australia: 3 × ADPS-04-2-N (fans) + 1 × ADPS-03-2-N (intake filter); 6 mm tube and barbed taps locally
  - [ ] CO₂ sensor (ABC can be turned off), Vaisala HMT120 temp/RH + spare probe, pre-con temperature transmitter
  - [ ] Intake filter box, HEPA-ready (592 × 287 face, deep slot, 150 mm outlet) + G4/F7 filters
  - [ ] Opta set from Core Electronics: Opta RS485, 2 × A0602, D1608E, plus the signal generator and ferrule crimper. Finder 78 24 V supply (element14). From RS Australia: lights relay, fog relay + a spare relay, fused terminals + fuses, DIN rail, Ethernet switch
- [ ] **O** Order everything else from the [shopping list](./shopping_list.md) so it's on site before each phase needs it.

## Phase 1: Site preparation (1-2 days)

- [ ] **O** Move the grey cabinets out of the car bay.
- [ ] **O** Clean the floor where the pre-con room goes. Check it is level.
- [ ] **O** Mark the pre-con room footprint on the floor. Check:
  - [ ] the door swing clears the steel mezzanine prop and the parked car
  - [ ] about 20 cm stays free between the room top and the mezzanine joists, for pipes and cables
  - [ ] the controller position (front wall, right of the door) is reachable and out of the car's way
- [ ] **O** Confirm where the outdoor unit goes (bracket 2 m up on the brick wall) and the exhaust outlet on the front brick wall.

## Phase 2: Pre-con room and holes (builder, 2-5 days)

- [ ] **B** Build the pre-con room against the fruiting room's right wall: panels, sealed joints, coolroom-style door and seal.
- [ ] **B** Seal the pre-con floor: epoxy or welded vinyl, coved about 100 mm up the walls, with a 15-20 mm lip at the door. There is no floor drain, so stray water must stay on top where you can see and wipe it.
- [ ] **O + B** **Mark all holes on site together** ([schedule](./wall_holes_for_builder.md)). Adjust the * heights.
- [ ] **B** Cut the pre-con holes, following the [method](./sop_wall_holes_method.md): P4 fresh air in (160 mm), P7 water, P8a/P8b conduits, P9 overflow.
- [ ] **B** Cut the shared-wall holes through the existing fruiting room wall: P1 supply outlet (350 mm from the back), P2 fog line, P3a/P3b conduits. Check the wall for cables first.
- [ ] **B** Cut F1 (exhaust) in the fruiting room's right wall, front part. Check it clears the stairs.
- [ ] **B** Fit the duct collars in P1, P4 and F1. Seal the cut foam edges.
- [ ] **B (or core-drill contractor)** Core B1 (~130-135 mm, for a 125 mm sleeve) through the front brick wall for the exhaust. If the AKIMist is chosen, also core B4 (25 mm) beside it for the air line, and cut P10 (20 mm) in the pre-con front wall.
- [ ] **O** Check every cut hole against the schedule. Tick "cut" and "cleaned" on the [sign-off sheet](./sop_wall_holes_method.md#sign-off-sheet).

*Leave P5 (split) for the installer to mark.*

## Phase 3: Electrical first fix (electrician, 1-2 days)

- [ ] **E** Sub-main from the **battery-backed side** of the existing board (under the stairs; no free spaces) to a new **farm sub-board** on the pre-con front wall, left of the door. Main switch "FARM: ALL OFF" and RCBOs: split (with lockable isolator at the outdoor unit), farm controls (controller box), compressor outlet outside (AKIMist only), spare. See the [electrician brief](./electrician_brief.md).
- [ ] **E** Mount the IP66 controller box (about 500 × 400 × 200, with mounting plate) on the pre-con front wall, right of the door: breakers, two DIN rails of about 35 cm, no door cut-out for now (a 7" panel may be added later). The Opta and modules, power supply, 3 relays, fused terminals and Ethernet switch are ours. Run a Cat6 cable from the router to the box.
- [ ] **E** Fit the conduits through P8a/P8b and P3a/P3b, 240 V and low voltage kept separate.
- [ ] **E** IP65 outlets: pre-con room (fog pump, high up), fruiting room as needed.
- [ ] **E** Manual override panel (fans, fog, all-off).
- [ ] **E** Pull the cables to every sensor and fan position, leaving tails.

## Phase 4: Split + CoolBot (installer, 1 day; CoolBot by you)

- [ ] **S** Mark and cut P5 (far end wall, below the indoor unit) and core B2 (pipes, ~2.2 m) and B3 (condensate, ~1350 mm) through the brick wall.
- [ ] **S** Mount the indoor unit high on the far end wall, centred, and the outdoor unit on its bracket. Keep the pipes and drain above the low intake gear on the shed side.
- [ ] **S** Run the pipes, cable and drain. Insulation unbroken through both walls. Putty both holes.
- [ ] **S** Condensate drain: falls at least **1:50** all the way, out through **B3**, with a **trap** near the outlet.
- [ ] **S** Pressure test, vacuum, commission. Check **auto-restart after power loss is on**.
- [ ] **O** Fit the CoolBot Pro beside the indoor unit: fin probe, heater on the split's sensor, room probe on the front wall out of the cold jet (not touching metal), Wi-Fi app. Set **14 °C** (oyster, wet season; 18 °C in the dry season, see [control_sequences.md](./control_sequences.md#2-setpoints)).
- [ ] **O** Set the split's fan to **high** and the louvres **level**.
- [ ] **O** Run the split with the pre-con door shut for a day. Check it holds 14 °C and the drain runs.

## Phase 5: Ventilation (owner or ventilation installer, 2-3 days)

Shed side of the pre-con far end wall:
- [ ] Intake: grille + filter box (G4 + F7) → Jetline supply fan on its own bracket → light backdraft flap → elbow into the P4 collar. Every joint taped; nothing leaks in after the filter.
- [ ] Run the supply fan's 240 V and 0-10 V cables along the outside of the pre-con walls from the controller box.

Pre-con room:
- [ ] Inside P4: a 150 mm elbow turning **up**, a 0.6 m **insulated** riser on the far end wall, and a small grille at the top (about 1.1 m high, just below the split). The shed air is released where the split draws it straight into its coil, so it can't drip on the cold walls.
- [ ] Supply outlet: grille + light backdraft flap on the P1 collar, insulated sleeve through the wall.

Fruiting room:
- [ ] Y-junction on the P1 collar: 150 mm branch from the supply, room-air grille on the open branch.
- [ ] Blauberg Centro EC 200 after the Y, then the fabric sock along the ceiling above the aisle. Hang them from the ceiling.
- [ ] **Insulate** the cold supply duct, the P1 collar and the Y-junction with closed-cell foam, taped to the panel.
- [ ] Exhaust: grille low in the front-right corner, duct rising inside the room to F1.

Shed:
- [ ] Exhaust duct from F1 up to ~2.2 m and to B1. Jetline fan on a bracket, backdraft flap, then a 150 → 125 mm reducer into the 125 mm sleeve through B1, and a 125 mm cowl with bird mesh outside. **Insulate this run** (it carries cool, wet air through the warm shed).

Fan-failure switches:
- [ ] One pressure switch on each fan, tubes to the fan's pressure side, each to its own input: supply UI09, recirculation UI10, exhaust UI11. Set each to close reliably at 40 % fan speed (the program only trusts the supply and exhaust switches above 30 %). Tubes: [how to make them](./shopping_list.md#pressure-switch-tubes-how-to-make-them).
- [ ] A fourth pressure switch across the intake filter box (tubes before and after the filters) to UI05. Set it about 150 Pa, or 2 × the clean-filter reading taken at 100% fan.

## Phase 6: Fog and water (owner or plumber, 1-2 days)

- [ ] **P** Mains water through P7 to the tank's float valve (auto-refill): isolation valve, pressure-limiting valve (~350 kPa) and dual check valve (backflow). Float-valve outlet above the overflow. Set the float to hold about half the tank (~50 L).
- [ ] **O** Tank stand (200 mm) with the drip tray on it, in the back corner by the shared wall. 100 L tank (lidded) in the tray; 5 µm sediment filter and UV sterilizer on the back wall, out of the doorway; fog pump on its bracket and pads above the tank; outlet mounted high.
- [ ] **O** High-pressure line through P2 to the nozzles above the inner edge of each rack pair.
- [ ] **P** Tank overflow empties into the drip tray. Tray drain: 25 mm pipe, low along the back wall and the far end wall, falling all the way, to P9 with a trap, to outside.
- [ ] **O** Low-water switch in the tank (UI08), leak float in a small shallow tray on the floor under the split (UI12), tripping at about 10 mm.
- [ ] **O** Pressure-test the fog line: run the pump, check every joint and nozzle.

## Phase 7: Controls (owner + electrician)

- [ ] **O** Mount the sensors:
  - [ ] CO₂ + temp/RH in the fruiting room, hung in the aisle at bag height, away from the sock outlets.
  - [ ] Pre-con temperature probe (UI04) on the front wall between the door and the far end, beside the CoolBot room probe: out of the split's cold jet, away from the fog pump.
  - [ ] Door switches on both doors (UI06, UI07).
  - [ ] CO₂ sensor: turn its automatic self-calibration (ABC) **off** before use.
  - [ ] Temp/RH probe (HMT120) mounted horizontally or pointing down, away from the fog nozzles.
- [ ] **E** Final connections: sensors, fan 0-10 V cables, interface relays (fog, lights), the Opta and its modules (each with its own 24 V feed), the alarm relay (relay 3) to the Shelly input, and the Opta's Ethernet cable to the router.
- [ ] **O** Upload the tested program to the Opta over USB-C (tag the version in git); check each A0602 input reads 4-20 mA and each output gives 0-10 V, and that the clock has network time ([control logic](./automation_system.md#control-logic), [design note](./cooling_ventilation_design.md#control)).
- [ ] **O** Home Assistant: add the Opta (Modbus TCP integration), the Shelly input, the 4 room sensors and the solar inverter. Make the phone alerts, plus a "sensor stopped reporting" alert.

## Phase 8: Seal and test (1 day)

- [ ] **O** Finish every hole: sealed both faces, conduit ends puttied, insulation unbroken. Complete the [sign-off sheet](./sop_wall_holes_method.md#sign-off-sheet).
- [ ] **O** Smoke test every hole with the fans running.
- [ ] **O** Water test both drains (split drain pan, tank overflow).
- [ ] **O** Check the pressures: the fruiting room is **slightly negative** (a tissue at its door gap is drawn in) and the pre-con room is **slightly positive** (a tissue at its door gap is pushed out).

## Phase 9: Commissioning, empty rooms (about 1 week)

Run everything for several days with no bags.

- [ ] Pre-con room holds its setpoint, day and night.
- [ ] Fruiting room settles at about 19-20 °C with fresh air only (it will run cooler with no bag heat).
- [ ] Fog holds 87-93% RH without wetting surfaces.
- [ ] Fans: check the lowest speed gives about 28 m³/h, not much more. Set the supply slightly below the exhaust.
- [ ] Check each sensor against a handheld meter (temperature, RH, CO₂).

**The Opta program follows [control_sequences.md](./control_sequences.md)** and passes all its tests in simulation first; then run its commissioning tests (section 10 there): one test per scenario, with what should happen and when.

**Test every alarm** and check the phone alert arrives through Home Assistant:
- [ ] Fruiting room door open > 20 min
- [ ] Pre-con door open > 20 min
- [ ] Filter dirty (blow gently into the switch's high-pressure tube, or cover half the filter face)
- [ ] CO₂ sensor fault (unplug it: fans go to 40%)
- [ ] RH sensor fault (unplug it: fog goes onto the timer)
- [ ] Tank low water (lift the float)
- [ ] Leak float (lift it)
- [ ] Fan failure (unplug one fan)
- [ ] High CO₂ (breathe on the sensor, or use a CO₂ source)
- [ ] Pre-con warm (switch the split off at the isolator for 30+ minutes)
- [ ] Home Assistant "sensor stopped reporting"

**Test a power cut:**
- [ ] Switch the farm supply off at the board for 1 minute (or let the solar system switch over), then on.
- [ ] Check the Opta, fans and fog restart by themselves.
- [ ] Check the split restarts by itself after its 3-5 minute delay.

## Phase 10: Clean, then the first crop

- [ ] **O** Clean and sanitise the fruiting room, sock, ducts and Y-junction, and the pre-con room.
- [ ] **O** For the first month, look in the pre-con room weekly: floor, drip tray, leak-float tray and around the fresh-air riser. Wipe and sanitise any water. Then monthly.
- [ ] **O** Start with a **small batch** (about 20-40 bags).
- [ ] **O** **Measure the real bag heat** ([how](./cooling_ventilation_design.md#measuring-the-bags)) and compare with the design.
- [ ] **O** Adjust the CoolBot setpoint by a degree if the room runs warm or cold.
- [ ] **O** Fill the room over the next few weeks, watching temperature, CO₂ and RH as the load grows.
- [ ] **O** For lion's mane: set the CoolBot to **12 °C**.
- [ ] **O** After the first wet-season week: look at every hole for drips or damp patches.

## Ongoing

- [ ] Follow the [maintenance schedule](./automation_system.md#maintenance-schedule): filters, sock, fan blades, nozzles, sensor checks, monthly alarm test.
