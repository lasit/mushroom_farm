# Cooling Unit Brief: for the Refrigeration / AC Contractor and the Pre-Con Room Builder

*Dec 2026, one-mode design. Hand this to whoever quotes the cooling. Background: [cooling_ventilation_design.md](./cooling_ventilation_design.md). Controller points: [automation_system.md](./automation_system.md). Drawings: [drawings/farm_drawings.pdf](./drawings/farm_drawings.pdf) (sheet 2 is the pre-con room).*

## 1. What we are building, in one paragraph

A small insulated **pre-conditioning room** (2.0 × 1.0 × 2.0 m inside, 100 mm panels) sits next to a 3 × 3 m mushroom **fruiting room** (18-20 °C, 90% RH, 24/7, Darwin). Fresh air from the shed comes into the pre-con room through a filter. A **cooling unit holds the pre-con room at a fixed temperature (12-14 °C)**, which cools and dries that air. Our supply fan then pushes it into the fruiting room. **No air comes back from the fruiting room**, so the pre-con room stays clean and spore-free. It is in effect a small coolroom with fresh air flowing through it.

```
shed air (28-250 m³/h, 31 °C, dew point 25 °C)
   → intake grille + G4/F7 filter + gravity backdraft flap (no motor)
   → PRE-CON ROOM held at 12-14 °C by the cooling unit (evaporator inside, condensing unit outside)
   → supply fan → fruiting room → exhaust fan → outside
```

## 2. Duty: please size and quote against this

| Item | Value |
|---|---|
| Room temperature to hold | **14 °C (oyster) or 12 °C (lion's mane)**, changed a few times a year; never below 10 °C |
| Cooling capacity | **About 2.5 kW, or 3.5 kW for margin** (our estimate of the load is 1.1-2.4 kW in the wet season) |
| What the load is | Mostly drying air: 28-250 m³/h of shed air at 31 °C with a 25 °C dew point (usually 50-150 m³/h). About 55-60% of the load is latent. Expect about 1 L/h of condensate. |
| Room | 4 m³, 100 mm panels; fog pump (180 W) and a 100 L water tank inside |
| Outdoor conditions | Darwin: up to 38-40 °C in shade, very humid, coastal. Outdoor unit 2 m up on a brick wall, about 3 m pipe run |
| Duty | 24/7, all year. A crop is lost in hours if cooling stops |
| Evaporator position | High on the pre-con far end wall, blowing towards the shared wall (drawing sheet 2, "Evaporator") |
| Power | Single phase 240 V |

## 3. Two ways to do it: please quote either (or both)

### Option 1: small coolroom unit *(classic, and what coolroom builders do every day)*

A condensing unit outside and a coolroom evaporator inside the pre-con room, run by its own refrigeration controller (Carel IR33 / Dixell XR series or similar). It handles defrost, minimum on/off times and pressure safeties.

- Size it for a 12-14 °C room with a high fresh-air moisture load, not a sealed 2-4 °C coolroom.
- Examples: a Kirby condensing unit with a matched evaporator, or a Danfoss Optyma Slim Pack (single phase, sold through Airefrig). The Kirby BA9 (about 0.9 kW) is too small.
- Ask for an inverter or capacity-modulated unit if one is available at this size. A fixed-speed unit cycles more at night.

### Option 2: inverter wall split + CoolBot *(the small-farm way)*

An ordinary inverter wall split (about 3.5 kW) with its head inside the pre-con room. On its own, a wall split won't go below 16-18 °C. A **CoolBot** fools its temperature sensor so it holds 12-14 °C, and manages frost. Many small farms and flower growers cool their rooms this way.

- Check the split model is on CoolBot's compatible list before buying.
- Any Darwin AC tech can install and service it, and parts are easy to get.
- CoolBot Pro has Wi-Fi alerts. Ask whether it, or the split, gives a volt-free fault contact for our controller.

### Not needed any more

There is no duct into the coil, no AHU kit and no coil setpoint signal. The earlier "contractor-built DX duct coil" brief is replaced by this one.

## 4. What our controller (Omni C20) needs from the cooling

| C20 point | Signal | Purpose |
|---|---|---|
| UI09 | Volt-free fault contact | Unit fault / alarm |
| UI04 | Our own temperature probe in the pre-con room | Alarm if the room is more than 4 °C above setpoint for 30 minutes |
| UI12 | Our own float switch | Drain pan overflow / leak |

The C20 does **not** switch the unit on or off and does not set its temperature. The unit runs all the time on its own controller at a fixed setpoint (14 °C oyster, 12 °C lion's mane), which we change by hand when we change variety. The C20 only watches it and raises alarms.

## 5. What the pre-con room builder needs to know

- **Evaporator.** High on the far end wall: see drawing sheet 2. Leave a clear 0.6 m in front so the coil, drain pan and filters can be cleaned.
- **Penetrations** (sheet 2 schedule):
  - P4: fresh-air intake grille + filter + gravity backdraft flap, 300 × 300, low
  - P5: refrigerant pipes, 2 × 20 mm at 1.8 m
  - P6: condensate drain, 20 mm at 1.55 m, falling at least 1:100 to outside
  - P1: supply duct into the fruiting room at 1.75 m
  - Seal every one airtight, with vapour-sealed insulation on cold pipes. The wet-season dew point is 25 °C, so any gap drips.
- **No penetration or duct for return air.** The shared wall has only the supply duct, the fog line and cables.
- **Floor and door.** The room runs at 12-14 °C in humid air, so treat it like a coolroom: sealed panel joints, a coolroom-style door seal, a door switch (UI07), and a leak float on the floor near the drain (UI12).
- **Electrical:**
  - a 240 V supply for the outdoor unit (circuit size per the chosen unit), with a lockable isolator at the unit; no relay from our controller in that circuit
  - control cable to the C20 enclosure through P8
- **Mounting the outdoor unit.** It goes 2 m up on the brick wall. Leave service access and airflow clearance, and use a coastal-grade (anti-corrosion) coil.

## 6. Questions to ask every quote

1. What capacity, total and latent, does it give at a 12 °C and a 14 °C room, with 40 °C outdoors?
2. How does it handle a constant stream of humid fresh air (25 °C dew point)? Frost and defrost at 12 °C?
3. What is the lowest output (kW)? How often will it start and stop at night or in the dry season?
4. Can our controller switch it on/off and read a volt-free fault contact? Which terminals?
5. Is a coastal / blue-fin outdoor coil available? What are the drain pan material and access?
6. Who services it in Darwin, how fast are parts, and what warranty applies for 24/7 commercial duty?
7. Total installed price, and what is excluded (electrical, penetrations, insulation, commissioning)?

## 7. References

- Danfoss Optyma Slim Pack: [product page](https://danfoss.com/en-gb/products/dcs/condensing-units/condensing-units/optyma-slim-pack), [Australian catalogue](https://assets.danfoss.com/documents/281751/AF388314175239en-AU0201.pdf)
- Carel MPXpro / IR33 manuals: [MPXpro on ManualsLib](https://www.manualslib.com/manual/763973/Carel-Mpxpro.html)
- Mushroom-room practice (pre-con plenum outside the fruiting room, negative pressure, CO₂-driven fresh air): Mercy For Animals, [Critical Elements of a Mushroom Fruiting Room](https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/604/2025/03/Critical-Elements-of-a-Mushroom-Fruiting-Room.pdf) and [16×16 building conversion plans](https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/450/2023/06/16x16-Building-Conversion-Plans.pdf)
