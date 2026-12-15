# Cooling and Ventilation Design: One Build, Two Modes

*December 2026. This note replaces the fan and temperature logic in [automation_system.md](./automation_system.md) where they differ. The simulation in `tools/model/climate_sim.js` (used by the [2D animation](../tools/climate_system_animation.html) and the [3D model](../tools/model/index.html)) follows this note. Both pages have a **Cooling mode** switch.*

## Summary

**Decision (owner, Dec 2026):** build the return-air hardware from the start, and run the room in either of two modes. Switching between them is a setting in the C40, not a building job. The other way round, adding a return duct to a finished, running cold room, would mean cutting panels, downtime and mould risk.

| | Mode 1: fresh-air cooling | Mode 2: return-air cooling |
|---|---|---|
| Return damper / fan | Closed / off | Open / about 200 m³/h |
| What cools the room | Cooled fresh air only | Cooled room air + cooled fresh air |
| Fresh air follows | CO₂, plus a temperature loop | CO₂ only |
| Coil setpoint | Fixed: 14 °C oyster, 12 °C lion's mane | Set by the C40 from room temperature, 11-22 °C (usually 15-18 °C) |
| Holds target across seasons | Only with manual setpoint changes | Yes, by itself |
| Coil icing risk | Close at 12 °C and below | None |
| Spore filter | Not in use | In use (change about monthly) |
| Energy | Baseline | About the same (+5-12%) |

- **Heat and CO₂ come from the same bags.** In mode 1 the fresh air grows with the bag heat, so the room holds its target across the realistic range of loads.
- **The fans run all the time**, at a low baseline, and CO₂ speeds them up. A reasonably full room needs **50-150 m³/h most of the time**. Size the fans for **250 m³/h**.
- **Cooling unit**: about 2.0-2.2 kW at a full room with typical bag heat, about 2.6 kW with heavy bags. 2.5 kW is enough for 40-75 bags; choose about **3.5 kW** for a full room.
- **Mode 2 is how commercial rooms run** (fresh and return air mixed before the coil). Small farms usually do the same thing with a split AC inside the room, which gets fouled by spores. Here the coil sits outside the room, behind a spore filter.
- **Measure the real bag heat** before buying the bigger unit (see [Measuring the bags](#measuring-the-bags)).

## Why the old simulation showed 21-22 °C

The earlier 2D and 3D pages held the pre-con room at 16 °C and the fruiting room still sat at 21-22 °C, even at 12 °C. Three faults caused that, not the room:

1. **The temperature control was proportional only.** As the room got close to 20 °C the fans slowed down again, so the room settled 1-2 °C above target. The fans never reached full speed. A real controller uses a PI loop, which keeps pushing until the target is reached.
2. **It left out fog cooling.** The air leaving the coil is cold and dry. When the fog and the bags bring it back to 90% humidity, evaporating that water takes heat out of the room: about 70-200 W.
3. **It used outside air at 33 °C.** The intake is shed air. The shed has an insulated roof, so it is about 2 °C cooler than outside, with the same moisture.

## Numbers and where they come from

| Item | Value used | Source and confidence |
|---|---|---|
| Wall heat gain, fruiting room | 9 W/K (about 100 W in the wet season) | 150 mm PIR panels (k ≈ 0.023 W/m·K), about 46 m² including ceiling and floor, plus 30% for joints, door and floor. EPS panels would be about 14 W/K. The walls are a small load. |
| Wall heat gain, pre-con room | 4 W/K | 100 mm panels, about 16 m². |
| Fans, lights and sensors in the room | 50 W | Estimate. |
| Bag heat while fruiting | **1 W per kg of substrate** (published range 0.3-1.6) | Measured CO₂ output of oyster-type and shiitake substrate during fruiting: Jung & Son 2021, tabulated in Meilleur et al. 2023, *Sustainability* 15:16740. No published data for pink oyster or lion's mane. **This is the biggest unknown.** |
| Heat per CO₂ | 5.4 W per L/h of CO₂ | Glucose respiration, about 467 kJ per mol of CO₂. Checked independently, and it matches USDA Handbook 66. |
| Share of bag heat that leaves as water from the bags | 30% | Estimate. It goes into humidity, not temperature. |
| Bag | 2.75 kg wet; 40 bags fruiting at 20 kg/week; 108 bags at full room capacity | [production_planning.md](./production_planning.md) |
| CO₂ target | about 800 ppm (oyster below 800-1000 ppm; lion's mane below 1000 ppm) | Grower guides; a Thai oyster house held 700-1000 ppm. No peer-reviewed setpoint for lion's mane. |
| Shed air | Outside temperature minus 2 °C, same dew point | Owner: insulated roof. |
| Seasons (outside) | Wet afternoon 33 °C, dew point 25 °C; wet night 27 °C, dew point 24 °C; dry afternoon 32 °C, dew point 12 °C | Darwin typical. |
| Fog | 2 L/h while the pump runs, all evaporating in the room | Estimate. |

### Bag heat and the CO₂ it implies

| Bags fruiting | Heat at 1 W/kg | CO₂ | Fresh air for 800 ppm |
|---|---|---|---|
| 20 | 55 W | 10 L/h | ~27 m³/h |
| 40 (20 kg/week) | 110 W | 20 L/h | ~54 m³/h |
| 75 (oyster + lion's mane plan) | 206 W | 38 L/h | ~100 m³/h |
| 108 (full room) | 297 W | 55 L/h | ~145 m³/h |

At the high end of the published range (1.6 W/kg), multiply both heat and airflow by 1.6.

## The fan plan

Unchanged in principle: **the exhaust and supply fans run all the time**. There is a low baseline (12%), and CO₂ speeds them up. What changed:

- **CO₂ band**: 600 ppm → 12%, 1,100 ppm → 100%. The room settles around 650-850 ppm.
- **Fan size**: 100% = **250 m³/h** (was 150 m³/h). 12% stays about 28 m³/h.
- **The baseline only suits a light room.** At 40 bags the fans settle around 30% (about 75 m³/h). At a full room they settle around 50-60% (about 130-150 m³/h).
- **Supply runs slightly slower than exhaust** (ratio 0.83 → 0.65) to keep the room under slight negative pressure. Unchanged.
- **Door open**: both fans drop to 5%. Unchanged.
- **The recirculation fan** (fabric sock) runs at a constant speed and only stirs the room. Unchanged.

## Mode 1: fresh-air cooling

```
Shed air → G4/F7 filter → pre-con coil (fixed setpoint) → supply fan → mixing box → sock → room → exhaust (low)
Coil return damper closed (spring), coil return fan off

Fresh-air fans  = MAX(CO₂ demand, temperature demand)
CO₂ demand      = 12% at 600 ppm → 100% at 1,100 ppm
Temp demand     = PI loop on room temperature (only ever adds air above target)
Guard           = if the pre-con room is more than 1 °C above its setpoint (the unit can't keep up),
                  the temperature loop backs off, because more hot shed air only makes it worse
Pre-con setpoint = 14 °C oyster, 12 °C lion's mane (set on the coolroom controller)
```

**Simulated results** (wet-season afternoon, shed at 31 °C, 2.5 kW unit):

| | 20 bags | 40 bags | 75 bags | 108 bags |
|---|---|---|---|---|
| Oyster, pre-con 14 °C: room / fresh air / unit | 19.9 °C / 47 m³/h / 0.8 kW | 19.2 °C / 73 / 1.1 kW | 19.0 °C / 107 / 1.6 kW | 19.0 °C / 132 / 2.0 kW |
| Lion's mane, pre-con 12 °C | 18.0 °C / 53 / 1.0 kW | 17.6 °C / 73 / 1.3 kW | 17.3 °C / 107 / 1.8 kW | 17.3 °C / 132 / 2.2 kW |

What mode 1 means in practice:

- **It holds the target**, but with a fixed pre-con setpoint the room runs a little below target at most loads, and 1-2 °C below at night and in the dry season. There is no heating. You would adjust the setpoint by season, or let the C40 shift it (see mode 2, coil setpoint).
- **Lower pre-con temperatures bring you close to coil icing.** The page warns below 10 °C. Lion's mane at 12 °C is fine for the coil; colder is not recommended. Mode 2 avoids this.
- **If the pre-con setpoint is too warm** (16-17 °C) with a full room, the temperature loop pushes the fans to full. The unit then runs out of capacity (about 2.9 kW needed at 250 m³/h), and the room sits at about 21 °C. That is the situation the old page showed. It is the reason for the guard above, and the reason not to cool with fresh air.
- **Heavy bags (1.6 W/kg) at a full room**: the 2.5 kW unit runs at 100% and only just holds the target. A 3.5 kW unit has margin.

## Mode 2: return-air cooling

```
Shed air (fresh, CO₂-driven) ─┐
                              ├─→ pre-con coil (setpoint from room temperature) → supply fan → sock → room
Room air (200 m³/h, constant) ┘        ↑
   high grille on the shared wall → spring-closed damper → G4 + F7 spore filter → coil return EC fan

Fresh-air fans  = CO₂ demand only
Coil setpoint   = 17 °C − (2 × room error + integral), limited to 11-22 °C
Return damper   = open (UO11); coil return fan = constant, about 200 m³/h (UO10)
```

**Simulated results** (wet-season afternoon, 2.5 kW unit): the room holds exactly 20.0 °C (oyster) or 18.0 °C (lion's mane) at every load from 20 to 108 bags.

| | 20 bags | 40 bags | 75 bags | 108 bags |
|---|---|---|---|---|
| Oyster: coil setpoint / unit | 17.8 °C / 0.8 kW | 17.7 °C / 1.1 kW | 17.6 °C / 1.5 kW | 17.4 °C / 1.8 kW |
| Lion's mane | 15.8 °C / 0.9 kW | 15.7 °C / 1.2 kW | 15.4 °C / 1.7 kW | 15.2 °C / 2.1 kW |

Why it is better:

- **Two separate jobs, two separate controls**: CO₂ sets the fresh air, and the room temperature sets the coil. This is standard in commercial (Agaricus) growing rooms: the fresh/return mix is set by CO₂, and the coil valve by room temperature.
- **The coil runs at 15-18 °C**, with no icing and a gentler supply air.
- **It holds the target in every season**, because the coil setpoint follows the room.
- **Energy is about the same as mode 1**, within 5-12%. The heat to remove is the same; the coil also strips some moisture from the room air.

Spores and humidity:

- **Spores.** The return air passes a G4 pre-filter and an F7 filter (ISO ePM1 50-65%) before the coil. That catches most spores (a few µm) and protects the coil. HEPA is not needed for the coil. Expect frequent filter changes with oyster; check them weekly at first.
- **Humidity going back to the pre-con room.** It is ducted straight to the back of the evaporator, so it never wets the pre-con room. The coil condenses the extra moisture and drains it: about 0.1-0.15 L/h more condensate. The fog does not have to work noticeably harder, because mode 1's very cold supply air needs re-humidifying just as much.
- **Cleaning.** Coil, drain pan and trap grow biofilm. Clean them monthly, the same routine as the fog system.

### How the C40 sets the coil temperature

The coolroom controller (Carel / Dixell) keeps control of the compressor, the defrost and the safety cut-outs. Ways for the C40 to move its setpoint, to agree with the refrigeration tech:

1. **Two-step setpoint**: most Dixell / Carel controllers have a digital input that shifts to a second setpoint. Normal is 17 °C; the C40 shifts it to 13 °C when the room is warm. Simple, coarse.
2. **C40 cycles the unit**: the coolroom controller's own setpoint is set to the lowest allowed (about 11 °C, protecting the coil). The C40 switches the unit on and off through UO06 from the room temperature, respecting the minimum on/off times. No new output, but the control is coarser.
3. **A controller with a 0-10 V setpoint input**: smoothest. **Preferred**: choose the coolroom controller with this in mind.

In mode 1 the same output simply holds the fixed setpoint.

### What to build from the start

| Item | Notes |
|---|---|
| **Cooling unit with a ducted inlet** | The return air must go straight into the back of the coil. An ordinary wall split head would dump it into the pre-con room. See "Choosing the cooling unit" below; choose before ordering. |
| Penetration **P10**: 150 mm, high in the shared wall | At about 1.85 m, above the pre-con door (1.7 m) and above the right-hand racks. Sealed airtight like the others. |
| Coil return grille | Fruiting room side of P10. |
| **Coil return damper, spring-return closed** (UO11) | Closes the duct in mode 1 and on power failure. Without it, the pressure difference between the rooms moves air and spores through the duct even with the fan off. |
| G4 + F7 filter box with a **pressure switch** (UI11) | Along the pre-con ceiling. The switch warns when the filter is clogged. |
| Coil return EC fan, about 200 m³/h (UO10) | Inline, after the filter. |
| 150 mm duct, about 1.6 m, insulated | From P10 along the pre-con ceiling to the evaporator inlet. Room for it: about 0.3 × 0.25 × 1.6 m. |
| Coil setpoint signal (UO12) | 0-10 V (preferred) or a second-setpoint relay to the coolroom controller. |
| **Omni C40 controller** (was C20) | The core design needs 23 points (11 inputs, 12 outputs), more than the C20's 20. The C40 holds those plus 13 monitoring points (36 of 40). See automation_system.md. |
| Fresh-air fans sized for 250 m³/h | Exhaust and supply, EC, quiet at the 12% baseline. |

### Choosing the cooling unit (research, Dec 2026)

**A standard wall-mounted split is out.** Its indoor head draws air from the room around it, so the return duct cannot feed it, and it controls on that air at a 16-19 °C minimum setpoint. The coil must sit in a duct. Three families do that and are sold in Australia:

| Option | Controls off-coil 11-18 °C? | Fit | Rough cost (estimate) |
|---|---|---|---|
| **1. Contractor-built DX duct coil** + inverter condensing unit (e.g. Danfoss Optyma Plus INVERTER, via Airefrig) + Carel / Dixell controller with Modbus or 0-10 V setpoint | **Yes**, this is what the design assumes | Best fit: true coil-temperature control, deep dehumidification, made for 24/7 duty, coil and EC fan sized to our 150-450 m³/h. One-off build: support depends on the contractor. | ~$6-15k installed |
| **2. Inverter ducted split** ("slim ducted" / bulkhead, ~3.5 kW: Mitsubishi Heavy Industries, Mitsubishi Electric PEAD, Daikin, Fujitsu) + Intesis Modbus gateway to the C40 | No: lowest setpoint 16-19 °C, controls on its return-air or a remote sensor | Workable if its sensor reads the **fruiting room** and the setpoint is the room target (18-20 °C); the off-coil air then floats at 10-14 °C. Risks: our airflow is at or below its lowest fan speed (frost trips), its fan runs in series with ours, it removes less moisture than we need (comfort units are built for ~20-30% latent, we need 55-60%). Mode 1 (low fresh air only) is a poor match. Best service network in Darwin. | ~$5-9k installed |
| **3. Chilled water**: small Australian process chiller (e.g. Thermex TC05-07, MTA TAEevo Tech Mini, rated to 45 °C ambient) at 6/12 °C + 150-200 L buffer tank + pump + custom coil + 0-10 V valve driven by the C40 | **Yes**, the smoothest (±0.5 °C) | Premium. Buffer gives ~25 min ride-through; a second room or a heat-recovery coil is just more pipe. But ~1.5-2× the cost, 10-20% less efficient, every cold pipe must be vapour-sealed at a 25 °C dew point, small chillers are niche in Darwin. | ~$15-30k installed |

Not suitable: coolroom unit coolers as sold (propeller fans, no static pressure for a duct); wine-cellar ducted splits (about 1 kW, built to dehumidify little); in-room splits (spores).

**Recommendation:** option 1, a contractor-built DX coil in a duct box, controlled by the C40. Follow-up research found two ways to build it:

- **Route A (price first)**: a mainstream inverter outdoor unit with the brand's AHU kit (Mitsubishi Electric PAC-IF013B-E, Fujitsu UTY-XDZX or Daikin EKEACB + EKEXV), which takes a 0-10 V capacity demand from the C40.
- **Route B**: a refrigeration condensing unit (e.g. Danfoss Optyma Slim Pack; the Optyma Plus INVERTER starts around 6 kW, too big) with a Carel or Dixell controller.

Get a ducted split (option 2) quoted as a fallback. Size for about 3.5 kW. The brief to hand to contractors is [cooling_unit_contractor_brief.md](./cooling_unit_contractor_brief.md).

**Questions for suppliers:**

- At 150, 300 and 450 m³/h of 31 °C air with a 25 °C dew point: total and latent capacity, and off-coil temperature?
- Minimum airflow before frost protection trips; can the fan run at a fixed speed?
- Setpoint range; can the C40 write the setpoint (0-10 V, Modbus, BACnet) and read faults?
- Capacity at 40-46 °C outdoor; anti-corrosion ("blue fin") coil?
- Inverter minimum output (kW), so it does not cycle at night or in the dry season?
- Drain pan material and access for cleaning; inlet plenum or duct collar?
- Who services it in Darwin; warranty for 24/7 commercial duty?

### Controller points added

| Point | Type | Description |
|---|---|---|
| UI11 | DI | Spore filter clogged (differential pressure switch) |
| UO10 | AO 0-10 V | Coil return fan speed |
| UO11 | DO → relay | Coil return damper (spring-return actuator: powered = open) |
| UO12 | AO 0-10 V (or DO) | Coil setpoint to the coolroom controller |

The C40 also takes 13 monitoring inputs (UI12-UI24: coil leaving-air temperature, shed temperature and humidity, four fan-failure contacts, intake filter, water leak, energy meter, incubation room temperature / humidity / CO₂). Full list in automation_system.md.

### Switching modes

The C40 has a mode setting. Going to mode 2: open the damper, start the return fan, and hand the coil setpoint to the room-temperature loop. Going to mode 1: stop the fan, close the damper, and return to the fixed setpoint. A sensible start: commission in mode 1, do the bag measurement, then switch to mode 2 and compare a week of each.

## Options not taken (for now)

- **Cooling with more fresh air**: the most energy-hungry way to cool in Darwin, because about 60% of the coil work is condensing water out of the shed air. It fights the CO₂ control. It is kept only as a backup in mode 1.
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

- **An independent calculation**, done from first principles without seeing this work. It confirmed the 5.4 W per L/h figure and the fog-cooling effect. It gave slightly higher wall gains (9-14 W/K), which are used here. It also showed that mode 2 uses about the same energy as mode 1, not less.
- **A literature search on bag respiration**: the 0.3-1.6 W/kg range and the CO₂ setpoints. Full texts were blocked, so the figures come from abstracts and tables quoted in reviews.
- **A search on commercial practice**: mixed fresh and return air before the coil, the fresh/return mix by CO₂ and the coil by temperature, spore filtration, heat recovery and coil icing.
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

## Open questions

- The real bag heat in W/kg for each variety (measure).
- Cooling unit: 2.5 kW inverter split vs 3.5 kW coolroom unit. The quote comparison is still open.
- How the C40 moves the coil setpoint in mode 2 (options 1-3 above), with the refrigeration tech; and the cooling unit (see "Choosing the cooling unit": quotes for a contractor-built DX duct coil, and a ducted split as fallback).
- Fan models for 250 m³/h at the duct pressure, with a quiet baseline at 12%.
