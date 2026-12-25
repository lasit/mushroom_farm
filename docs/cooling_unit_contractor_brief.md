# Cooling Brief: for the Air-Conditioning Installer and the Pre-Con Room Builder

*Dec 2026, one-mode design. Cooling decision: a **3.5 kW inverter wall split with a CoolBot**. Hand this to whoever quotes the split. Background: [cooling_ventilation_design.md](./cooling_ventilation_design.md). Controller points: [automation_system.md](./automation_system.md). Drawings: [drawings/farm_drawings.pdf](./drawings/farm_drawings.pdf) (sheet 2 is the pre-con room).*

## 1. What we are building, in one paragraph

A small insulated **pre-conditioning room** (2.0 m long × 1.2 m deep × 2.0 m high inside, 100 mm PIR panels) sits next to a 3 × 3 m mushroom **fruiting room** (18-20 °C, 90% RH, 24/7, Darwin). Our supply fan pushes filtered shed air into the pre-con room, just under the indoor unit. An **ordinary inverter wall split, with a CoolBot, holds the pre-con room at a fixed temperature (12-14 °C)**, which cools and dries that air. The same fan's pressure pushes it on into the fruiting room through a short duct in the shared wall. **No air comes back from the fruiting room**, so the pre-con room stays clean and spore-free. It is in effect a small coolroom with fresh air flowing through it.

```
shed air (28-250 m³/h, 31 °C, dew point 25 °C)
   → intake grille + G4/F7 filter box + supply fan + light backdraft flap (all on the shed side)
   → PRE-CON ROOM held at 12-14 °C by the split + CoolBot (indoor unit inside, outdoor unit on the brick wall)
   → short duct + flap through the shared wall → fruiting room → exhaust fan → outside
```

## 2. What to supply and install

| Item | Value |
|---|---|
| Unit | **Inverter wall split, about 3.5 kW nominal**, single phase 240 V. Cool-only or reverse cycle. |
| Brand / model | **Must work with a CoolBot.** We will check the exact model against Store It Cold's compatible list before ordering: please suggest 2-3 models you can supply. The end wall is 1.2 m wide inside, so any brand's 3.5 kW indoor unit fits. |
| Room temperature it will hold | 14 °C (oyster) or 12 °C (lion's mane) with the CoolBot; never below 10 °C |
| What the load is | Mostly drying air: 28-250 m³/h of shed air at 31 °C with a 25 °C dew point (about 175-210 m³/h with a full room). Our estimate: 1.1-2.4 kW in the wet season, about 55-60% latent. Expect about 1 L/h of condensate. |
| Indoor unit | High on the pre-con far end wall (1.2 m wide), centred, blowing down the room's 2 m length (drawing sheet 2). **Fan speed: high** (not auto or low). Louvres set level. |
| Outdoor unit | On a bracket 2 m up on the brick wall, about 5 m of pipe (3.3 m across to the wall, plus the rise and the bends). Darwin: 38-40 °C in shade, very humid, coastal. **Coastal / anti-corrosion coil treatment please.** |
| Condensate | Leaves the room with the pipes (P5, about 1.5 m high), then falls **at least 1:50** along the back of the rooms (about 3 m) and goes out through **its own lower brick hole (B3, about 1350 mm, 32 mm core)** beside the pipe hole, with a **trap**. It can't rise to the pipe hole at 2.2 m. Runs all year, about 1 L/h. |
| Electrical | Its own circuit with a lockable isolator at the outdoor unit, from our new **farm sub-board** (fed from the battery-backed side of our solar system). Our electrician runs the circuit and isolator ([electrician brief](./electrician_brief.md)); please tell us the breaker size and cable your model needs. No relay from our controller. |
| Restart after power loss | **Auto-restart must be on.** Our solar battery takes over about 30 s after a power cut; the split must start again by itself. |
| Duty | 24/7, all year. A crop is lost in hours if cooling stops. |

**The CoolBot.** We buy and fit the CoolBot (Pro, with Wi-Fi) ourselves, following its guide, or you can fit it if you're happy to. It clips a small heater onto the split's room sensor so the split keeps cooling below its normal 16-18 °C minimum, and a probe on the coil fins pauses cooling to defrost if ice forms. Please leave access to the indoor unit's sensor and fins.

**Not needed.** No coolroom condensing unit, no refrigeration controller, no duct into the coil, and no fault contact or control wiring to our controller. Our controller (an Arduino Opta) only measures the pre-con temperature with its own probe and alarms if the room warms up.

## 3. What the pre-con room builder needs to know

- **Indoor unit.** High on the far end wall: see drawing sheet 2. Leave a clear 0.6 m in front so the filters and coil can be cleaned. The CoolBot sits beside it; its room sensor and our probe go side by side on the **back** wall, about 0.6 m from the far end wall and 1.1 m high: out of the cold air stream and about 1 m from the fresh-air outlet.
- **Don't cut any hole yet:** every hole waits until our fan and flap bench test has passed. We will tell you when.
- **Holes:** all of them (16, or 14 without the AKIMist) are listed, wall by wall, in [wall_holes_for_builder.md](./wall_holes_for_builder.md). For the split:
  - P5: one 70 mm hole in the far end wall for the copper pipes, interconnect cable and condensate drain, about 1500 mm high below the indoor unit, near the back. **The split installer marks it** once the model is chosen.
  - B2: 70 mm core through the brick wall at the outdoor unit, about 2.2 m high, for the pipes and cable.
  - B3: 32 mm core beside B2, lower (about 1350 mm), for the condensate drain, with a trap.
  - The condensate drain falls at least 1:50 all the way to outside.
- **Shed side of the far end wall:** our filter box, supply fan and flap stand against this wall, from about 140 mm to 1330 mm high. Fresh air enters the room through a 160 mm hole at about 1200 mm, 980 mm from the inside face of the back wall (1080 mm from the outside back corner), and is released upwards at about 1370 mm, below the front end of the indoor unit. Our gear stands up to 400 mm off the wall. Keep the pipes and drain above 1350 mm. **Please confirm you are happy with humid fresh air released there**, about 150-200 mm below the unit.
  - Seal every hole airtight, with vapour-sealed insulation on cold pipes. The wet-season dew point is 25 °C, so any gap drips.
- **No penetration or duct for return air.** The shared wall has only the supply duct, the fog line and cables.
- **Floor and door.** The room runs at 12-14 °C in humid air, so treat it like a coolroom: sealed panel joints, a coolroom-style door seal, a door switch (UI07), and a leak float in a small catch tray under the indoor unit (UI12). No floor drain and no floor insulation needed at 12-14 °C, but **seal the floor**: epoxy or welded vinyl, coved about 100 mm up the walls, with a 15-20 mm lip at the door (stray condensation then can't creep under the panels).
- **Electrical:** a circuit for the split from the farm sub-board (battery-backed), with a lockable isolator at the outdoor unit, by our electrician; control cables to the controller enclosure: low voltage through P8a, 240 V through P8b.

## 4. Questions to ask every installer

1. Which 3.5 kW inverter models can you supply, and are they on CoolBot's compatible list?
2. What does the model deliver at a 12-14 °C room with 40 °C outdoors? (Expect less than the nameplate, around 80%.)
3. Is auto-restart after power loss standard on that model, or a setting you need to turn on?
4. Is a coastal / blue-fin outdoor coil available?
5. What warranty applies when the unit runs 24/7 below its normal setpoint with a CoolBot?
6. Who services it in Darwin, and how fast are parts?
7. Are you happy with humid fresh air released about 150-200 mm below the indoor unit (section 3)?
8. Total installed price, and what is excluded (electrical circuit, penetrations, condensate line, bracket)?

## 5. References

- CoolBot (Store It Cold): check the current compatible air-conditioner list and installation guide on the maker's site before buying the split. Their walk-in cooler guides (small farm, brewery, cheese cave) advise: mount the A/C high on a short wall so it blows down the room's length; fan on high; seal around the unit with closed-cell pipe insulation; every drain airtight with a trap or cover.
- Mushroom-room practice (pre-con plenum outside the fruiting room, negative pressure, CO₂-driven fresh air): Mercy For Animals, [Critical Elements of a Mushroom Fruiting Room](https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/604/2025/03/Critical-Elements-of-a-Mushroom-Fruiting-Room.pdf) and [16×16 building conversion plans](https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/450/2023/06/16x16-Building-Conversion-Plans.pdf)
