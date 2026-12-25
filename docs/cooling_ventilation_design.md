# Cooling and Ventilation Design: One Mode, Fresh Air Only

**Which page wins:** control rules → [control_sequences.md](./control_sequences.md); hardware and wiring → [automation_system.md](./automation_system.md); physical design (rooms, air path, sizing) → [cooling_ventilation_design.md](./cooling_ventilation_design.md). If two pages disagree, the one named here for that topic wins.

*December 2026. The simulation in `tools/model/climate_sim.js` (used by the [2D animation](../tools/climate_system_animation.html) and the [3D model](../tools/model/index.html)) follows this note. What to ask builders and refrigeration contractors: [cooling_unit_contractor_brief.md](./cooling_unit_contractor_brief.md).*

## Summary

**Decision (owner, Dec 2026):** one mode. The pre-con room only ever sees fresh shed air, and no room air goes back to it. That keeps it dry and free of spores, and keeps the build simple. This replaces the earlier "one build, two modes" design: the return duct, return fan, return damper, spore filter and coil setpoint signal are gone, and the controller count fell to 15 points (the controller is now an Arduino Opta: [Opta control system](./opta_system.md)). Later the same month the motorised fresh-air damper, the cooling on/off relay and the custom mixing box were dropped, the cooling was chosen as a **3.5 kW inverter wall split with a CoolBot**, and alarms moved to Home Assistant (see [Simplifications](#simplifications-dec-2026)).

```
Shed air → G4/F7 filter → supply fan (pushes) → backdraft flap → split + CoolBot (pre-con room held at a fixed setpoint)
        → flap → tube in the shared wall → open gap (+ room air drawn in) → recirculation fan → sock → room → exhaust (low) → outside
```

- **CO₂ sets the airflow, and fresh air flows all the time.** With the fans off, the bags would push the room from 600 to 1,000 ppm in 8-20 minutes (see the table below). Running the fans on and off doesn't reduce the daily air volume, which is fixed by the bags and the CO₂ target. It would only add swings in CO₂, temperature and humidity. So the fans run continuously at a gentle, varying speed: about **4-8 room air changes per hour** for a reasonably full room, as growers recommend.
- **The same cold air does the cooling.** Bag heat and CO₂ both come from respiration, so they rise and fall together. The fresh air needed to hold about 800 ppm also carries the bag heat away, as long as it arrives about 5-6 °C below the room.
- **Temperature is set by the pre-con setpoint, not by more air.** Hold the pre-con room at **about 14 °C for oyster** and **12 °C for lion's mane**, and adjust a degree by season. A temperature loop can still add air if the room runs warm, as a backup. If that happens often, lower the setpoint.
- **Cooling unit**: about 1.1-2.0 kW for oyster and 1.3-2.4 kW for a full room of lion's mane in the wet season, mostly to dry the incoming shed air. **Chosen: a 3.5 kW inverter wall split with a CoolBot** (2.5 kW would only just cover oyster).
- **Pressures: shed 0, pre-con room slightly positive, fruiting room slightly negative.** The supply fan sits on the shed side and pushes, so leaks always run from clean to dirty. When the room needs no more cool air, the fans sit at the 12% minimum and the split just holds the pre-con room's own air at its setpoint. Details: [automation_system.md](./automation_system.md#pressure-ratio-and-the-pressure-cascade).
- **Electricity:** about 27 kWh/day in the wet season and 8.5 kWh/day in the dry season for a full room of oyster, roughly 6,500 kWh a year. See [Electricity Use](./automation_system.md#electricity-use).
- **Measure the real bag heat** before buying the unit (see [Measuring the bags](#measuring-the-bags)).

## Numbers and where they come from

| Item | Value used | Source and confidence |
|---|---|---|
| Wall heat gain, fruiting room | 9 W/K (about 100 W in the wet season) | 150 mm PIR panels (k ≈ 0.023 W/m·K), about 46 m² including ceiling and floor, plus 30% for joints, door and floor. EPS panels would be about 14 W/K. The walls are a small load. |
| Wall heat gain, pre-con room | 4.4 W/K | 100 mm panels on the 2.0 × 1.2 × 2.0 m room, about 18 m². Volume and wall area hardly matter: an independent check found walls and door are 3-7% of the load at any size from 2 to 8 m³. |
| Fans, lights and sensors in the room | 50 W | Estimate. |
| Bag heat while fruiting | **1 W per kg of substrate** (published range 0.3-1.6) | Measured CO₂ output of oyster-type and shiitake substrate during fruiting: Jung & Son 2021, tabulated in Meilleur et al. 2023, *Sustainability* 15:16740. No published data for pink oyster or lion's mane. **This is the biggest unknown.** |
| Heat per CO₂ | 5.4 W per L/h of CO₂ | Glucose respiration, about 467 kJ per mol of CO₂. Checked independently, and it matches USDA Handbook 66. |
| Share of bag heat that leaves as water from the bags | 30% | Estimate. It goes into humidity, not temperature. |
| Bag | **5 kg** Master's Mix grow bag; a full room is **128 bags** (4 racks × 32). (Until Dec 2026 this page used 2.75 kg and 108 bags: under half the substrate.) | [production_model.md](./production_model.md) |
| CO₂ target | about 800 ppm (oyster below 800-1000 ppm; lion's mane below 1000 ppm) | Grower guides; a Thai oyster house held 700-1000 ppm. No peer-reviewed setpoint for lion's mane. |
| Shed air | Outside temperature minus 2 °C, same dew point | Owner: insulated roof. |
| Seasons (outside) | Wet afternoon 33 °C, dew point 25 °C; wet night 27 °C, dew point 24 °C; dry afternoon 32 °C, dew point 12 °C | Darwin typical. |
| Fog | 2 L/h while the pump runs, all evaporating in the room | Estimate. |

### Bag heat, CO₂ and how fast the room fills

| Bags fruiting | Heat at 1 W/kg | CO₂ | Fresh air for 800 ppm | Fans off: 600 → 1,000 ppm in |
|---|---|---|---|---|
| 20 | 100 W | 19 L/h | ~49 m³/h | ~23 min |
| 40 | 200 W | 37 L/h | ~98 m³/h | ~11 min |
| 75 | 375 W | 69 L/h | ~183 m³/h | ~6 min |
| 128 (full room, about 50 kg/week) | 640 W | 119 L/h | **~310 m³/h: more than the fans' 250 m³/h.** At 1,000 ppm it takes ~205 m³/h | ~4 min |

**With a full room the fans can't hold 800 ppm;** they hold about 1,000 ppm. A whole-room pinning surge (×2) needs more than the fans can give. In practice the racks are a week apart, so only one rack pins at a time (see [control sequences §9](./control_sequences.md#what-the-results-say)).

At the high end of the published range (1.6 W/kg), multiply heat, CO₂ and airflow by 1.6 and divide the time by 1.6.

**Why the CO₂ air also cools.** Each litre of CO₂ per hour comes with 5.4 W of heat. Holding the room about 300-400 ppm above outside air takes about 3 m³/h of fresh air per L/h of CO₂. At 6 °C colder than the room, that air removes about 6-7 W, a little more than the 5.4 W of bag heat. The rest covers the walls and fans. Allowing higher CO₂ means less air, so the air has to be colder.

## The fan plan

**The exhaust and supply fans run all the time.** There is a low baseline (12%), and CO₂ speeds them up. What changed:

- **CO₂ band**: 600 ppm → 12%, 1,100 ppm → 100%. The room settles around 650-850 ppm.
- **Fan size**: 100% = **250 m³/h** (was 150 m³/h). 12% stays about 28 m³/h. *(These are the simulation's figures. The real fans reach 250 m³/h at about 65% speed: see [control sequences §3.1](./control_sequences.md#31-fresh-air-fans-uo01-exhaust-uo02-supply).)*
- **The baseline only suits a light room.** At 40 bags the fans settle around 30% (about 75 m³/h). At a full room (128 bags of 5 kg) they mostly run at 70-85% (about 175-210 m³/h).
- **Supply runs slightly slower than exhaust** (ratio 0.83 → 0.65) to keep the room under slight negative pressure. Unchanged.
- **Door open**: both fans drop to 5%. Unchanged.
- **The recirculation fan** (fabric sock) runs at a constant speed and only stirs the room. Unchanged.

## Control

```
Fresh-air fans   = MAX(CO₂ demand, temperature demand)
CO₂ demand       = 12% at 600 ppm → 100% at 1,100 ppm  (the room settles around 650-850 ppm)
Temp demand      = PI loop on room temperature; only adds air above target (backup)
Guard            = if the pre-con room is more than 1 °C above its setpoint (the unit can't keep up),
                   the temperature loop backs off, because more hot shed air only makes it worse
Pre-con setpoint = 14 °C oyster, 12 °C lion's mane, held by the CoolBot on the split
Fog              = on below 87% RH, off above 93%
```

The controller doesn't set the split's temperature. You set it on the CoolBot when you change variety or season. The controller doesn't switch the split on or off either. It runs all the time on the CoolBot, like a fridge. The controller only watches it: it alarms on the pre-con temperature (UI04). Splits have no fault contact; the CoolBot Pro sends its own Wi-Fi alerts. A lockable isolator at the outdoor unit is for servicing.

**Simulated results** for a full room (128 bags of 5 kg, 3.5 kW unit): see [control sequences §9](./control_sequences.md#9-simulation-results). In short:
- **Wet season, normal day:** oyster holds 18.6-19.7 °C with the pre-con at its 14 °C setpoint; lion's mane 16.9-18.1 °C at 12 °C. CO₂ ~1,000 ppm, fans mostly 70-85%.
- **The 3.5 kW unit keeps up on a normal day, with little margin.** On a wet-season lion's mane pinning peak it falls behind (pre-con 14.7 °C against 12) and the room runs ~3 °C warm for some hours.
- **Dry season:** both varieties hold at about a third of the cooling.
- The temperature loop rarely adds air: the CO₂ air does the cooling. That is why lion's mane needs a 12 °C pre-con room.
- (The earlier table here used 108 lighter bags: 19.0 °C / 132 m³/h / 2.0 kW for oyster. It understated the load by half.)

What it means in practice:

- **Set the pre-con setpoint by variety and season**, and watch the room temperature. Room warm → lower it 1 °C. Room cold → raise it 1 °C. There is no heating.
- **Below about 10 °C the coil gets close to icing.** 12 °C is fine; colder isn't recommended.
- **Bag heat decides the margin.** At 1 W/kg a full room uses most of the 3.5 kW unit on wet-season afternoons. If the [bag heat test](./sop_bag_heat_test.md) shows more than ~1.2 W/kg, plan for a bigger unit (or fewer bags in the room) before the wet season.

## Why the old simulation showed 21-22 °C

The earlier 2D and 3D pages held the pre-con room at 16 °C and the fruiting room still sat at 21-22 °C, even at 12 °C. Three faults caused that, not the room:

1. **The temperature control was proportional only.** As the room got close to 20 °C the fans slowed down again, so the room settled 1-2 °C above target. The fans never reached full speed. A real controller uses a PI loop, which keeps pushing until the target is reached.
2. **It left out fog cooling.** The air leaving the coil is cold and dry. When the fog and the bags bring it back to 90% humidity, evaporating that water takes heat out of the room: about 70-200 W.
3. **It used outside air at 33 °C.** The intake is shed air. The shed has an insulated roof, so it is about 2 °C cooler than outside, with the same moisture.

## What to build

| Item | Notes |
|---|---|
| **3.5 kW inverter wall split + CoolBot Pro** | Indoor unit high in the pre-con room, outdoor unit 2 m up on the brick wall. CoolBot-compatible model, coastal coil, auto-restart on. It cools the pre-con room's own air, so no ducting to the coil. See the brief. |
| Fresh-air intake + supply EC fan (UO02): grille, G4/F7 filter box, fan, light backdraft flap | All on the **shed side** of the pre-con far end wall: the box low along the wall, a riser at the back corner, the fan and flap level above the box, into a fixed sealed tube (hole P4) about 1200 mm high. The two extra elbows cost about 5 Pa, about 1-2 % of the airflow at full speed (estimate). The fan pushes, so the pre-con room is slightly positive; the filter stays warm and dry. |
| Supply outlet: grille, light backdraft flap and fixed insulated tube (P1) | Through the shared wall, 350 mm from the back (off the split's centreline). The flap clamps on the pre-con end of the tube; the other end stays open, 100-150 mm from the recirculation intake. |
| Open recirculation intake (200 mm, flared) + recirculation EC fan (UO09) + sock | The cold air crosses the open gap into the intake, with room air drawn in all round. The mix is warmer, so cold air never blasts the mushrooms. The gap keeps the fan from sucking on the pre-con room ([why](./automation_system.md#layout-fabric-sock-along-the-ceiling)). Insulate the cold tube with closed-cell foam, or it sweats in the 90% RH room. |
| Exhaust EC fan + backdraft damper (UO01) | From low in the fruiting room to the front wall. Fan and flap outside the fruiting room; 150 mm duct, stepped down to 125 mm only through the brick (B1, ~130 mm core). |
| Fans: 2 × Fantech Jetline EcoWatt 150 (exhaust, supply), 1 × Blauberg Centro EC 200 (recirculation; IP rating to confirm) | Sized for 250 m³/h and the supply filter's pressure; quiet at the 12% baseline (about 25-65 m³/h, depending on how fast the fan really turns at its lowest signal). About $2,500 for the three. See [automation_system.md](./automation_system.md#ec-inline-fans). |
| 4 air-pressure switches (Dwyer ADPS-04-2-N on the fans, ADPS-03-2-N on the filter): one per fan (UI09, UI10, UI11), one across the intake filter (UI05); leak float to UI12 | A failed fan, fallen duct or dirty filter raises the alarm. |
| Split isolator switch | Lockable, at the outdoor unit. The controller does not switch the split. |
| Alarm path | Controller alarm relay (UO08) → Wi-Fi dry-contact input → Home Assistant → phone. Plus Wi-Fi/Zigbee room sensors straight to Home Assistant as a backup. |
| **Arduino Opta RS485** (+ 2 × A0602 + D1608E; C++ program written and tested by an AI agent) | 8 DI, 4 AI, 3 AO, 3 relays, with spares. Replaces the discontinued Omni C20 and the LOGO! 9 plan ([controller options for AI-written code](./controller_ai_options.md), [Opta system](./opta_system.md)). | Rules for every scenario: [control_sequences.md](./control_sequences.md). See [automation_system.md](./automation_system.md). |

No return duct, return fan, return damper, return spore filter or coil setpoint signal.

## Simplifications (Dec 2026)

| Dropped | Replaced by | Why |
|---|---|---|
| Motorised fresh-air damper (UO03) | Gravity backdraft flap | The supply fan runs all the time, so the damper would always be open. A flap does the one job left: shut when the fans stop, so shed air can't drift into the cold room. |
| Supply fan at the shared wall, pulling (16 Dec) | Supply fan on the shed side, pushing | Pulling through the filter left the pre-con room below fruiting-room pressure at higher flows, so spore air could leak back onto the coil. Pushing reverses that, keeps the filter dry and the fan out of the cold. |
| Cooling on/off relay (UO06) | Unit's own thermostat + isolator switch | The setpoint is fixed by variety, so the unit never needs switching by the controller. A pre-con door left open now only raises the alarm. |
| Custom mixing box | An open 100-150 mm gap in front of the recirculation intake | Same mixing, nothing to build. (A sealed Y-junction came in between; it reversed the room pressures at low speed.) |
| Coolroom unit + fault contact | 3.5 kW inverter wall split + CoolBot | Cheaper, any AC installer can fit and service it. Splits have no fault contact; the pre-con probe (UI04) and the CoolBot's own alerts cover it. |
| UPS, 4G dialler, beacon, generator inlet | Owner's solar battery + Home Assistant | The solar battery takes over 30 s after a power cut and everything restarts by itself. The controller's alarm relay (UO08) goes to Home Assistant through a Wi-Fi input. |

**Pre-con room size (review, 16 Dec 2026).** Three independent checks and CoolBot's own guides: keep the volume (about 3.5-6 m³ is fine; the load comes from the fresh air, not the room), but make it **1.2 m deep, not 1.0 m**, so any brand's 3.5 kW indoor unit fits the end wall and the water gear clears the doorway. Now **2.0 × 1.2 × 2.0 m, 4.8 m³**. Fixes from the same review, all applied: supply outlet 250 mm off the split's centreline and louvres level; filter and UV on the back wall; condensate at 1:50 with a trap through its own brick hole (B3, 16 holes in total with the AKIMist (14 without)); filter on the shed side; light 150 mm flaps; split fan on high; probe and CoolBot sensor away from the jet and the pump; lidded tank and splash-rated gear (expect some mist when the split cycles at low load); 100 mm PIR panels (or 150 mm EPS); no floor insulation. The 3.5 kW split runs short above about 150 m³/h of fresh air in the wet season; the control already backs off then, but a full room of lion's mane is borderline.

Result: 12 inputs and 6 outputs, now on an Arduino Opta RS485 with spares (the filter switch on UI05 and one fan-failure input per fan were added after the scenario simulations and their independent review).

## Options not taken

- **Return air to the pre-con room ("mode 2")**: the earlier design. It holds the target by itself across seasons, but it brings humid, spore-carrying room air into the pre-con room, needs a filter, fan, damper and a coil setpoint signal, and pushes the controller to a C40. The model shows that a colder pre-con setpoint does the same job for this room size, so it was dropped.
- **Cooling with extra fresh air**: the most energy-hungry way to cool in Darwin, because about 60% of the coil work is drying the shed air. It is kept only as the backup temperature loop.
- **Running the fans on and off** (timer or CO₂ on/off): no less air per day, but swings in CO₂, temperature and humidity at every cycle. Growers prefer gentle, continuous exchange.
- **A split head inside the fruiting room** (common on small farms): direct, but spores coat the filter, coil and drain pan. That leads to biofilm, blockages and earlier failure, and the electronics sit in 90% humidity. Growers manage it with young harvests, weekly filter washing and monthly coil cleaning, and accept a shorter unit life.
- **Heat recovery** (a water loop from the exhaust to the intake, or a plate/ERV unit): it recovers only temperature, not humidity. At our airflows that is about 50-180 W, roughly 15% of the fresh-air load. An enthalpy ERV would recover more, but its core fouls with spores and condenses at 90% RH. Poor payback; revisit only if the fresh air grows a lot.

## Measuring the bags

Do this once there is a known number of bags in the room:

1. Note the CO₂ reading and the number of bags.
2. Set both fresh-air fans to 0% for 10-15 minutes. Leave the recirculation fan on.
3. Note the CO₂ rise, then switch the fans back to auto.

**Bag CO₂ (L/h) = rise in ppm per hour × 17.6 ÷ 1000. Bag heat (W) = that × 5.4.**

Example: +100 ppm in 10 minutes → 600 ppm/h → 10.6 L/h → about 57 W. Divide by the kg of substrate in the room to get W/kg, and compare it with the 1 W/kg used here.

Repeat for each variety, and early and late in fruiting. Peak respiration around pinning can be about double.

## How these numbers were checked

- **An independent calculation**, done from first principles without seeing this work. It confirmed the 5.4 W per L/h figure and the fog-cooling effect. It gave slightly higher wall gains (9-14 W/K), which are used here.
- **A literature search on bag respiration**: the 0.3-1.6 W/kg range and the CO₂ setpoints. Full texts were blocked, so the figures come from abstracts and tables quoted in reviews.
- **Grower guidance on fresh air**: CO₂ under about 800-1,000 ppm in fruiting, about 4-6 (up to 8) air changes per hour, and gentle continuous exchange rather than bursts.
- **The simulation** reproduces the hand calculations to within about 1 °C.

None of it has been checked against measurements yet. The bag measurement above is the next step.

### Sources

- Meilleur, Bastien & Monfet (2023), *Sustainability* 15:16740 — substrate CO₂ production during incubation and fruiting. https://doi.org/10.3390/su152416740
- *Current Microbiology* (2020) 77:2374 — *P. ostreatus* CO₂ peak at primordia. https://link.springer.com/doi/10.1007/s00284-020-02033-z
- USDA Agriculture Handbook 66 — mushroom respiration and heat. https://postharvest.ucdavis.edu/node/7257
- Fancom mushroom climate control (air path and control scope). https://www.fancom.com/system/mushroom-growing-phase
- Tsarev, fixed-speed fans in growing rooms (recirculation vs fresh air). https://en.agaricus.ru/questions-and-answers/fixed-speed-fans-in-growing-rooms
- Penn State, environmental conditions in small-scale Agaricus rooms. https://pure.psu.edu/en/publications/environmental-conditions-within-small-scale-agaricus-bisporus-mus/
- Thai automated oyster house CO₂. https://ph02.tci-thaijo.org/index.php/featkku/article/download/262178/173175/1009265
- Run-around coil effectiveness (Chalmers). https://research.chalmers.se/publication/526453/file/526453_Fulltext.pdf

- Mercy For Animals, Critical Elements of a Mushroom Fruiting Room. https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/604/2025/03/Critical-Elements-of-a-Mushroom-Fruiting-Room.pdf
- Mercy For Animals, Commercial Mushroom Grow Guide (CO₂ above 800 ppm gives long stems). https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/553/2024/05/FINAL-Commercial-Mushroom-Grow-Guide.pdf
- Zombie Myco, fresh air exchange (continuous vs intermittent). https://zombiemyco.com/pages/fresh-air-exchange-fae

## Open questions

- The real bag heat in W/kg for each variety (measure).
- Split model: confirm it is on CoolBot's compatible list and has auto-restart. Get quotes using the brief.
- Solar battery: check the farm circuits are on the backed-up side and how many hours the battery lasts at about 1.1-1.3 kW average (full room, wet season).
- Fan models for 250 m³/h at the duct pressure, with a quiet baseline at 12%, and an air-pressure switch on each fan for the fan-failure inputs.
