# Cooling and Ventilation Design: Stage 1 and Stage 2

*December 2026. This note replaces the fan and temperature logic in [automation_system.md](./automation_system.md) where they differ. The simulation in `tools/model/climate_sim.js` (used by the [2D animation](../tools/climate_system_animation.html) and the [3D model](../tools/model/index.html)) follows this note.*

## Summary

- **The fresh air is the fruiting room's only cooling** in the design as first built (stage 1). Heat and CO₂ come from the same bags, so when the fans follow CO₂ the fresh air grows with the bag heat. With a pre-con room at about **14 °C for oyster** and **12 °C for lion's mane**, the room holds its target across the realistic range of bag loads.
- **The fans still run all the time**, at a low baseline, and CO₂ speeds them up. But a reasonably full room needs **50-150 m³/h most of the time**, not the 25-30 m³/h baseline. Size the fans for **250 m³/h**.
- **The cooling unit**: a full room at a typical bag heat needs about 2.0-2.2 kW, and a heavy room about 2.6 kW. A 2.5 kW unit is enough for the first year (40-75 bags). For a full room, choose about **3.5 kW**.
- **Stage 2** is how commercial growing rooms run. Filtered room air goes back through the coil, mixed with the fresh air. Then **CO₂ sets the fresh air and the room temperature sets the coil**. The coil stays at 15-18 °C (no icing), and the controls stop fighting each other. It costs about the same energy.
- **Do now, while the pre-con room is not built**: leave a sealed, capped 150 mm hole high in the shared wall (above the pre-con door height), and room for a filter box and fan along the pre-con ceiling. That keeps stage 2 a one-day job later.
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

## Stage 1: fresh air is the only cooling

```
Shed air → G4/F7 filter → pre-con coil (fixed setpoint) → supply fan → mixing box → sock → room → exhaust (low)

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

What stage 1 means in practice:

- **It holds the target**, but with a fixed pre-con setpoint the room runs a little below target at most loads, and 1-2 °C below at night and in the dry season. There is no heating. You would adjust the setpoint by season, or let the C20 shift it (see stage 2, coil setpoint).
- **Lower pre-con temperatures bring you close to coil icing.** The page warns below 10 °C. Lion's mane at 12 °C is fine for the coil; colder is not recommended.
- **If the pre-con setpoint is too warm** (16-17 °C) with a full room, the temperature loop pushes the fans to full. The unit then runs out of capacity (about 2.9 kW needed at 250 m³/h), and the room sits at about 21 °C. That is the situation the old page showed. It is the reason for the guard above, and the reason not to cool with fresh air.
- **Heavy bags (1.6 W/kg) at a full room**: the 2.5 kW unit runs at 100% and only just holds the target. A 3.5 kW unit has margin.

## Stage 2: room air through the coil

```
Shed air (fresh, CO₂-driven) ─┐
                              ├─→ pre-con coil (setpoint from room temperature) → supply fan → sock → room
Room air (200 m³/h, constant) ┘        ↑
   high grille on the shared wall → G4 + F7 spore filter → return EC fan

Fresh-air fans  = CO₂ demand only
Coil setpoint   = 17 °C − (2 × room error + integral), limited to 11-22 °C
Return-air fan  = constant, about 200 m³/h (UO10)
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
- **Energy is about the same as stage 1**, within 5-12%. The heat to remove is the same; the coil also strips some moisture from the room air.

Your concerns:

- **Spores.** The return air passes a G4 pre-filter and an F7 filter (ISO ePM1 50-65%) before the coil. That catches most spores (a few µm) and protects the coil. HEPA is not needed for the coil. Expect frequent filter changes with oyster; check them weekly at first.
- **Humidity going back to the pre-con room.** It is ducted straight to the back of the evaporator, so it never wets the pre-con room. The coil condenses the extra moisture and drains it: about 0.1-0.15 L/h more condensate. The fog does not have to work noticeably harder, because stage 1's very cold supply air needs re-humidifying just as much.
- **Cleaning.** Coil, drain pan and trap grow biofilm. Clean them monthly, the same routine as the fog system.

### How the C20 sets the coil temperature

The coolroom controller (Carel / Dixell) keeps control of the compressor, the defrost and the safety cut-outs. Ways for the C20 to move its setpoint, to agree with the refrigeration tech:

1. **Two-step setpoint**: most Dixell / Carel controllers have a digital input that shifts to a second setpoint. Normal is 17 °C; the C20 shifts it to 13 °C when the room is warm. Simple, and needs one more relay output.
2. **C20 cycles the unit**: the coolroom controller's own setpoint is set to the lowest allowed (about 11 °C, protecting the coil). The C20 switches the unit on and off through UO06 from the room temperature, respecting the minimum on/off times. No new output, but the control is coarser.
3. **A controller with a 0-10 V setpoint input**: smoothest, needs one more analogue output.

**I/O.** The C20 has 1 spare point today (19 of 20 used). The return-air fan (UO10) uses it. Options 1 and 3 need one more output, which means a U10 expansion module.

### What to do now, while the pre-con room is being built

- A **150 mm hole high in the shared wall**, above the pre-con door height (the door is 1.7 m; the hole is at about 1.85 m), above the right-hand racks. Seal and cap both sides.
- **Space along the pre-con ceiling** (about 0.3 m × 0.25 m × 1.6 m) for the filter box and return fan, running towards the back of the evaporator.
- A **power point and a spare cable** in the tray for the return fan.
- Choose a **coolroom controller with a second-setpoint input**, or a 0-10 V setpoint input.

## Options not taken (for now)

- **Cooling with more fresh air** (old "temperature demand" to full speed): the most energy-hungry way to cool in Darwin, because about 60% of the coil work is condensing water out of the shed air. It fights the CO₂ control. It is kept only as a backup in stage 1.
- **A split head inside the fruiting room**: direct, but spores coat the coil inside the room and the head dries the air locally.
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

- **An independent calculation**, done from first principles without seeing this work. It confirmed the 5.4 W per L/h figure and the fog-cooling effect. It gave slightly higher wall gains (9-14 W/K), which are used here. It also showed that stage 2 uses about the same energy as stage 1, not less.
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
- How the C20 moves the coil setpoint in stage 2 (options 1-3 above), with the refrigeration tech.
- Fan models for 250 m³/h at the duct pressure, with a quiet baseline at 12%.
