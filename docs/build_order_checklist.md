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

## Phase 0: Plan, quotes and orders (2-6 weeks before building; the AKIMist fog unit takes about 10)

- [ ] **O** Read the [design note](./cooling_ventilation_design.md) and this list once, start to finish.
- [x] **O** The **Opta program** and its tests are written from [control_sequences.md](./control_sequences.md) and every scenario passes in simulation (done Dec 2026: [Opta program](./opta_program.md)). After any change to the rules, check the tests still pass.
- [ ] **O** Check stock of the Opta set at Core Electronics ([where to buy](./ordering_plan.md#arduino-opta-where-to-buy)). Decide on the door panel (optional) and the spare Opta test rig (optional).
- [ ] **O** Ask your **solar installer**: are the farm circuits on the battery-backed (essential loads) side? Can the inverter supply 1.5-2 kW continuous, plus up to 1.5 kW and its start-up for the fog compressor? How many hours does the battery last at 1.1-1.3 kW (full room, wet season)?
- [ ] **O** Get quotes from:
  - [ ] **B** builder: pre-con room (**2.0 long × 1.2 deep × 2.0 m high** inside, 100 mm PIR panels or 150 mm EPS, coolroom door and seals, no floor insulation), plus cutting the holes. Give them [wall_holes_for_builder.md](./wall_holes_for_builder.md), the [method](./sop_wall_holes_method.md), drawing sheet 2 and sheet 3 of the [filter box drawings](./drawings/filter_box_and_exhaust.pdf).
  - [ ] **S** 2-3 split installers: 3.5 kW inverter split, CoolBot-compatible model, coastal coil, auto-restart. Give them the [brief](./cooling_unit_contractor_brief.md).
  - [ ] **E** electrician: farm sub-board and circuits from the battery-backed side, conduits, IP65 outlets, controller box, override switches, cabling to sensors and fans. Give them the [electrician brief](./electrician_brief.md) and the [services layout](./services_layout.md).
  - [ ] **P** plumber (or do it yourself): mains feed with valves to the tank, tray drain. Give them the [plumber brief](./plumber_brief.md).
  - What to send each trade: [contractor packs](./contractor_packs.md).
- [ ] **O** Check the split model the installer offers is on **CoolBot's compatible list**.
- [ ] **O + E** First get the maker's **written** answers (asked through the seller): the fan's 0-10 V input is isolated from the mains, and the flap opens at low airflow. **Order no flap before that.** Then buy **one** Jetline EcoWatt 150, **one** SJK150 flap and the signal generator, and buy or hire the gauge. **E** prepares the fan (external signal, plug, low-voltage connector). **O** does the [fan and flap bench test](./sop_fan_flap_bench_test.md). The second fan, the other flaps, the pressure switches and every hole wait for it.
- [ ] **O** Order the long-lead items first (allow several weeks for imports and special orders):
  - [ ] CoolBot Pro, **once the split model is chosen** (Australian version: ActiveVista or CoolBot Australia)
  - [ ] Fog unit: AKIMist dry fog (Tecpro). **Only after Tecpro's answers**, then at once: it takes about 10 weeks. Compressor and water feed pump: in Darwin, after that. (Fallback: high-pressure fog)
  - [ ] The second Fantech Jetline EcoWatt 150 and the other flaps (**after the bench test passes**), 1 × Blauberg Centro EC 200
  - [ ] 4 pressure switches (3 fans, 1 intake filter): **not yet**, the models are chosen after the bench test ([why](./automation_system.md#ec-inline-fans)); 6 mm tube and barbed taps locally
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
- [ ] **Stop: has the [fan and flap bench test](./sop_fan_flap_bench_test.md) passed? No hole is cut before that**, brick holes included.
- [ ] **B** Cut the pre-con holes, following the [method](./sop_wall_holes_method.md): P4 fresh air in (160 mm, about 1200 mm high and 980 mm from the inside face of the back wall, which is 1080 mm from the outside back corner; cut it last, with the filter box, stand, fan support, fan, flap, elbows, straight duct and clamps on hand, or leave it for Phase 5), P7 water, P8a/P8b conduits, P9 overflow.
- [ ] **B** Cut the shared-wall holes through the existing fruiting room wall: P1 supply outlet (350 mm from the back), P2 fog line, P3a/P3b conduits. Check the wall for cables first.
- [ ] **B** Cut F1 (exhaust) in the fruiting room's right wall, front part. Check it clears the stairs.
- [ ] **B** Measure the thickness of both walls, then cut each fixed tube to that thickness + 100 mm (250 mm for a 150 mm panel). Fit it in P1 (and in P4, if it is cut now), standing 50 mm proud on both sides, and the collars in F1. Seal the cut foam edges.
- [ ] **B (or core-drill contractor)** **Not before the pillar beside the front roller door is measured and the place of B1 and B4 is set** ([why](./wall_holes_for_builder.md)). Core B1 (~130-135 mm, for a 125 mm sleeve) through the front brick wall for the exhaust. If the AKIMist is chosen, also core B4 (25 mm) beside it for the air line, and cut P10 (20 mm) in the pre-con front wall.
- [ ] **O** Check every cut hole against the schedule. Tick "cut" and "cleaned" on the [sign-off sheet](./sop_wall_holes_method.md#sign-off-sheet).

*Leave P5 (split) for the installer to mark.*

## Phase 3: Electrical first fix (electrician, 1-2 days)

- [ ] **E** Sub-main from the **battery-backed side** of the existing board (under the stairs; no free spaces) to a new **farm sub-board** on the pre-con front wall, left of the door. Main switch "FARM: ALL OFF" and RCBOs: split (with lockable isolator at the outdoor unit), farm controls (controller box), compressor outlet outside (AKIMist only), spare. See the [electrician brief](./electrician_brief.md).
- [ ] **E** Mount the IP66 controller box (about 500 × 400 × 200, with mounting plate) on the pre-con front wall, right of the door: breakers, two DIN rails of about 35 cm, no door cut-out for now (a 7" panel may be added later). The Opta and modules, power supply, 3 relays, fused terminals and Ethernet switch are ours. Run a Cat6 cable from the router to the box.
- [ ] **E** Fit the conduits through P8a/P8b and P3a/P3b, 240 V and low voltage kept separate.
- [ ] **E** IP65 outlets: pre-con room (UV sterilizer; water feed pump, high up, switched by the fog relay with the valve), fruiting room as needed.
- [ ] **E** Manual override panel: fans and fog OFF/AUTO/ON, with the three manual fan speed knobs. It is tested in Phase 7 (the sub-board main switch is the all-off).
- [ ] **E** Pull the cables to every sensor and fan position, leaving tails.

## Phase 4: Split + CoolBot (installer, 1 day; CoolBot by you)

- [ ] **S** Mark and cut P5 (far end wall, below the indoor unit) and core B2 (pipes, ~2.2 m) and B3 (condensate, ~1350 mm) through the brick wall.
- [ ] **S** Mount the indoor unit high on the far end wall, centred, and the outdoor unit on its bracket. Keep the pipes and drain above our intake gear on the shed side (it reaches about 1350 mm).
- [ ] **S** Run the pipes, cable and drain. Insulation unbroken through both walls. Putty both holes.
- [ ] **S** Condensate drain: falls at least **1:50** all the way, out through **B3**, with a **trap** near the outlet.
- [ ] **S** Pressure test, vacuum, commission. Check **auto-restart after power loss is on**.
- [ ] **O** Fit the CoolBot Pro beside the indoor unit: fin probe, heater on the split's sensor, room probe on the **back** wall beside our own probe, out of the cold jet (not touching metal), Wi-Fi app. Set **14 °C** (oyster, wet season; 18 °C in the dry season, see [control_sequences.md](./control_sequences.md#2-setpoints)).
- [ ] **O** Set the split's fan to **high** and the louvres **level**.
- [ ] **O** Run the split with the pre-con door shut for a day. Check it holds 14 °C and the drain runs.

## Phase 5: Ventilation (owner or ventilation installer, 2-3 days)

Shed side of the pre-con far end wall:
- [ ] **P** First, before the filter box: the outside pipe and trap of the tray drain (P9), with the trap clear of the box so it can be cleaned.
- [ ] Stand the filter box, riser, fan, flap and elbows in place, mark P4 from them, and cut it if it isn't cut yet. **First switch off "Farm controls" at the sub-board and the split at its isolator, have the electrician prove both are dead with a tester, and look on both sides of the wall:** the fan's cable runs just above, and the split hangs inside ([method](./sop_wall_holes_method.md); you need the builder's 160 mm hole saw). Seal the cut foam edges, then seal the 150 mm tube in P4 for good, 50 mm proud on both sides: it never comes out again.
- [ ] Intake: filter box on its stand (mesh, G4, F7) → elbow up at the back corner → riser (a straight piece of about 400 mm: measure it with the parts in place, the fan's centre is about 1200 mm high) → elbow → 60 mm straight piece → Jetline supply fan, level, on its own support → light backdraft flap, level, hinge at the top → elbow onto the P4 tube. Smooth elbows, bend radius about 150 mm: **no more than 165 mm from the centre line to the end**, so measure one before buying. Every joint a clamp with a rubber sleeve, no tape: nothing leaks in after the filter, and the fan and flap lift out. **Try it now:** unplug the fan, take the fan and the flap out and put them back.
- [ ] **E** Run the supply fan's 240 V and 0-10 V cables along the outside of the pre-con walls from the controller box.

Pre-con room:
- [ ] Inside P4: one **insulated** 150 mm elbow turning **up**, with a small grille on top (about 1.37 m high, just below the split). The shed air is released where the split draws it straight into its coil, so it can't drip on the cold walls.
- [ ] Supply outlet at P1: light backdraft flap clamped to the pre-con end of the fixed tube, level, hinge at the top, then the grille on the flap. Keep about 420 mm clear beyond the grille: that space is kept for a fan, in case start-up shows the pressures right but too little air through P1.

Fruiting room:
- [ ] Leave the fruiting end of the P1 tube **open**. Fix the recirculation intake (200 mm, flared mouth, guard mesh) in line with it, with a **gap of 100-150 mm**. Never join the two.
- [ ] Blauberg Centro EC 200 on that intake, held by two clamps so it lifts out, then the fabric sock along the ceiling above the aisle. Hang them from the ceiling.
- [ ] **Insulate** the P1 tube with closed-cell foam, on both sides and right to its open end, taped to the panel. On the pre-con side, make the piece round the flap's clamp a separate wrap, so the clamp can still be undone.
- [ ] Mark a line on the floor **500 mm from the back wall**, on the right side: the two right-hand racks never stand behind it. The tube and gap may drip a little, and the intake is too low for bags to stand under it.
- [ ] **First settle the [exhaust filter](./exhaust_filter.md):** it can change this run and hole F1.
- [ ] Exhaust: grille low in the front-right corner, duct rising inside the room to F1.

Shed:
- [ ] Exhaust duct from F1 up to ~2.1 m and to B1. **First check that the fan (244 mm across) clears the joists.** Jetline fan on a bracket, backdraft flap, then a 150 → 125 mm reducer into the 125 mm sleeve through B1, and a 125 mm cowl with bird mesh outside. **Insulate this run** (it carries cool, wet air through the warm shed).

Fan-failure switches:
- [ ] One pressure switch on each fan, tubes to the fan's pressure side, each to its own input: supply UI09, recirculation UI10, exhaust UI11. Set each to close reliably at 25 % fan speed (the program trusts the supply and exhaust switches from 30 %). **Check the switch range first** ([note](./automation_system.md#ec-inline-fans)). Tubes: [how to make them](./shopping_list.md#pressure-switch-tubes-how-to-make-them).
- [ ] A fourth pressure switch across the intake filter box (tubes before and after the filters) to UI05. Set it about 30 Pa, or 1.5 × the clean-filter reading taken at full fan.

## Phase 6: Fog and water (owner or plumber, 1-2 days)

- [ ] **P** Mains water through P7 to the tank's float valve (auto-refill): isolation valve, pressure-limiting valve (~350 kPa) and dual check valve (backflow). Float-valve outlet above the overflow. Set the float to hold about half the tank (~50 L).
- [ ] **O** Tank stand (200 mm) with the drip tray on it, in the back corner by the shared wall. 100 L tank (lidded) in the tray; 5 µm sediment filter and UV sterilizer on the back wall, out of the doorway; water feed pump and fog valve on the shared wall above the tank; outlet mounted high.
- [ ] **O** Compressed air (AKIMist): compressor in its vented box outside, on its own outlet; water separator, coalescing filter, regulator and ball valve on the wall above it; air line through B4 and P10; AKIMist air kit on the shared wall above the tank, with the **vent valve and gauge on the compressor side of the fog valve**.
- [ ] **O** Hang the fog unit. **E** connects the fog valve and the feed pump in Phase 7.
- [ ] **O** Air tube and water tube through P2, up behind the right-hand rack and along the ceiling to the one fog unit (2 nozzles), beside the air sock near the middle of the room. Agree the exact place with Tecpro first. Keep the room sensor out of the spray.
- [ ] **P** Tank overflow empties into the drip tray. Tray drain: 25 mm pipe, low along the back wall and the far end wall, falling all the way, to P9. The outside pipe and trap are already in (Phase 5).
- [ ] **O** Low-water switch in the tank (UI08), leak float in a small shallow tray on the floor under the split (UI12), tripping at about 10 mm.
- [ ] **O** **Before undoing any air hose or nozzle, now or later: switch the fog to OFF, shut the ball valve at the compressor, then open the vent valve beside the fog valve until the gauge there reads zero. Before a water hose or strainer: also let the water pressure off. Never open the filter bowls at the compressor before its tank is empty.**

## Phase 7: Controls (owner + electrician)

- [ ] **O** Mount the sensors:
  - [ ] CO₂ + temp/RH in the fruiting room, hung in the aisle at bag height, away from the sock outlets.
  - [ ] Pre-con temperature probe (UI04) on the back wall, about 0.6 m from the far end wall and 1.1 m high, beside the CoolBot room probe: out of the split's cold jet, about 1 m from the fresh-air outlet, away from the fog pump.
  - [ ] Door switches on both doors (UI06, UI07).
  - [ ] CO₂ sensor: turn its automatic self-calibration (ABC) **off** before use.
  - [ ] Temp/RH probe (HMT120) mounted horizontally or pointing down, away from the fog nozzles.
- [ ] **E** Final connections: sensors, fan 0-10 V cables (only once each fan's maker has confirmed that the input is isolated from the mains), interface relays (fog, lights), the Opta and its modules (each with its own 24 V feed), the alarm relay (relay 3) to the Shelly input, and the Opta's Ethernet cable to the router.
- [ ] **O** Upload the tested program to the Opta over USB-C (tag the version in git); check each A0602 input reads 4-20 mA and each output gives 0-10 V, and that the clock has network time ([control logic](./automation_system.md#control-logic), [design note](./cooling_ventilation_design.md#control)).
- [ ] **O** Home Assistant: add the Opta (Modbus TCP integration), the Shelly input, the 4 room sensors and the solar inverter. Make the phone alerts, plus a "sensor stopped reporting" alert.

- [ ] **O + E** Test the switches with the controller **off**: fans ON turns all three fans, each at its knob's speed; fog ON sprays, and stops when either float is lifted out of place.
- [ ] **O + E** Test the fog: air at about 2 bar at the unit, water at about 1 bar, check every joint and both nozzles. If it wets the racks, plug one nozzle.
- [ ] **O** Look through the controller box's clear door, then open it with "Farm controls" off: every 240 V part is behind a fixed cover.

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
- [ ] Fans: measure the airflow at the lowest speed (about 25-65 m³/h expected) and find the speed that gives 250 m³/h: that is the new maximum. Then set the supply ratio from the room pressures (tests 2 and 34).
- [ ] Flaps: air comes through all three at the lowest speed (test 33 says how to check). No alarm warns you if one stays shut.
- [ ] Check each sensor against a handheld meter (temperature, RH, CO₂).

**The Opta program follows [control_sequences.md](./control_sequences.md)** and passes all its tests in simulation first; then run its commissioning tests (section 10 there): one test per scenario, with what should happen and when.

**Test every alarm** and check the phone alert arrives through Home Assistant:
- [ ] Fruiting room door open > 20 min
- [ ] Pre-con door open > 20 min
- [ ] Filter dirty (blow gently into the switch's high-pressure tube, or cover half the filter face)
- [ ] CO₂ sensor fault (unplug it: fans go to 40%)
- [ ] RH sensor fault (unplug it: fog goes onto the timer)
- [ ] Tank low water (pull the float up out of the water and let it hang down): the valve and the feed pump both stop
- [ ] Leak float (lift it): the valve and the feed pump both stop
- [ ] Fan failure (unplug one fan)
- [ ] High CO₂ (breathe on the sensor, or use a CO₂ source)
- [ ] Pre-con warm (switch the split off at the isolator for 30+ minutes)
- [ ] Home Assistant "sensor stopped reporting"

**Test a power cut:**
- [ ] Switch the farm supply off at the board for 1 minute (or let the solar system switch over), then on.
- [ ] Check the Opta, fans and fog restart by themselves.
- [ ] Check the split restarts by itself after its 3-5 minute delay.

## Phase 10: Clean, then the first crop

- [ ] **O** Clean and sanitise the fruiting room, sock, ducts and recirculation intake, and the pre-con room.
- [ ] **O** For the first month, look in the pre-con room weekly: floor, drip tray, leak-float tray and around the fresh-air elbow. Wipe and sanitise any water. Then monthly.
- [ ] **O** Start with a **small batch** (about 20-40 bags).
- [ ] **O** **Measure the real bag heat** ([how](./cooling_ventilation_design.md#measuring-the-bags)) and compare with the design.
- [ ] **O** Adjust the CoolBot setpoint by a degree if the room runs warm or cold.
- [ ] **O** Fill the room over the next few weeks, watching temperature, CO₂ and RH as the load grows.
- [ ] **O** For lion's mane: set the CoolBot to **12 °C**.
- [ ] **O** After the first wet-season week: look at every hole for drips or damp patches.

## Ongoing

- [ ] Follow the [routine checks](./sop_routine_checks.md): filters, sock, fan blades, nozzles, sensor checks, monthly alarm test.
