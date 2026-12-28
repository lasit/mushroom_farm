# Services Layout: Cables, Power, Water and Air

*Dec 2026. Where every cable, pipe and duct runs, room by room. It goes with [the wall holes](./wall_holes_for_builder.md) and drawing sheets 1-4 ([farm_drawings.pdf](./drawings/farm_drawings.pdf)). Positions marked * are assumed.*

## The idea: keep the wet rooms almost empty of electrics

Everything that can live outside the cold, wet rooms does:

| Outside the rooms (dry shed or yard) | Why it's there |
|---|---|
| Controller (Arduino Opta, IP66 box) and alarm relay, on the pre-con front wall | Dry and easy to reach. Every cable starts here. |
| Farm sub-board (main switch + RCBOs), on the pre-con front wall left of the door | Fed by the sub-main from the existing board under the stairs. Its cable to the controller box goes up and over the door head (about 1.9 m) in conduit, never across the doorway. |
| Supply fan, filter box and flap, on the shed side of the pre-con far wall | Warm shed, so no condensation on the fan |
| **Exhaust fan and its flap, in the duct near the front brick wall** | Already outside the fruiting room: no exhaust wiring inside |
| Split outdoor unit, on the brick wall 2 m up | Own 240 V circuit and isolator, not from the controller |
| **Fog compressor** (AKIMist option), in a vented box in the yard | Its heat and noise stay outside; own weatherproof outlet |
| Door switches (both rooms), on the outside of the door frames | No hole needed; cable comes from the controller |

Cables leave the controller in two conduits (P8a low voltage, P8b 240 V), and run on the outside of the rooms or in the 20 cm space under the mezzanine joists. They go into a room only where the device has to be inside.

## Fruiting room

Only **three things inside have cables**, and they all come in high through the shared wall:

| Inside the fruiting room | Cable | Comes in through |
|---|---|---|
| Room sensor (CO₂, temperature, RH), in the aisle at bag height | Low voltage (24 V + 4-20 mA) | P3a, 1.9 m |
| Recirculation fan (its intake faces the P1 tube across an open gap), with its air-pressure switch | 240 V + 0-10 V + switch pair | P3b (240 V) and P3a (signals) |
| 2 × IP65 LED battens on the ceiling | 240 V | P3b |

| Not electrical | Goes through |
|---|---|
| Cold supply air from the pre-con room (fixed insulated tube + flap) | P1, 150 mm, 1.75 m |
| Exhaust air out (grille near the floor, riser in the front-right corner) | F1, 150 mm, then the fan outside |
| Fog: the high-pressure line (HP option) or the AKIMist air and water tubes | P2, 25 mm, 0.95 m, then up behind the right-hand rack, **clear of the P1 tube and its gap**: the high-pressure line would go up in the back corner. The AKIMist tubes then follow the ceiling to the fog unit |
| Floor drain | Existing, in the middle of the floor |

How to run it inside:
- **Surface conduit along the ceiling**, from P3a/P3b to each device. Nothing runs at floor level or across the floor.
- **IP65 or better everything**: cable glands on every entry, drip loops below glands, no open junction boxes. The battens are sealed units wired end to end.
- **Seal the inside end of each conduit** with duct-seal putty, so humid room air can't travel along it.
- The fog unit has no wiring: the valve or pump that switches it is planned in the pre-con room. That makes about 4 m of air hose from the valve to the unit: Tecpro must confirm it.

That's the minimum: the sensor and the recirculation fan must be in the room's air, and the room needs light.

## Pre-con room

| Inside the pre-con room | Cable or pipe | Comes in through |
|---|---|---|
| Split indoor unit + CoolBot | Split's own cable and copper pipes from the outdoor unit | P5 (installer) |
| Temperature probe + CoolBot sensor | Low voltage | P8a |
| Tank low float, leak float | Low voltage | P8a |
| Fog pump (HP option) or AKIMist air kit + solenoid valve (AKIMist option), above the tank | 240 V pump, or 230 V AC solenoid valve, through the fog interlock | P8b |
| Water feed pump (AKIMist), above the tank | 240 V outlet, switched by the same fog relay as the valve | P8b |
| UV sterilizer | 240 V | P8b |
| Mains water to the tank float valve | 15-20 mm pipe | P7, low on the back wall |
| Drip-tray drain + tank overflow | 25 mm pipe with trap | P9, low on the far wall |
| Split condensate | Drain with trap | P5, then its own brick hole B3 |
| Fresh air in / cold air out | 150 mm duct | P4 in, P1 out |
| **Compressed air (AKIMist option)** | 10 mm tube | **P10**, high on the front wall |

Water stays low (tank, filter, UV, drains), electrics stay high or on the front wall, and everything is splash-rated: the room can mist when the split cycles.

## Compressed air (AKIMist option)

```
Compressor (40 L silent, oil-free) in a vented box in the yard, own outlet
  → water separator + coalescing filter + regulator (about 3 bar; the air kit's own regulator then sets 2 bar for the nozzles) + ball valve, on the wall above
  → B4 through the front brick wall (25 mm, ~2.25 m, beside the exhaust outlet)
  → along the exhaust duct and the fruiting room's outside wall at ~2.25 m
  → P10 into the pre-con room (20 mm, 1.9 m), along its ceiling
  → AKIMist air kit + solenoid valve above the tank (+ vent valve with gauge **on the compressor side of the valve**, + optional pressure switch to a spare input)
  → with the water tube, through P2 into the fruiting room
  → up behind the right-hand rack, then along the ceiling to the fog unit
    (one unit, 2 nozzles, beside the air sock near the middle of the room)
```

About 11 m of 10 mm nylon or PU tube for the air, and about 4 m of water tube from the feed pump. The compressor keeps its tank charged on its own pressure switch; the controller opens the solenoid and starts the feed pump, through one fog relay. Nozzle position and the water feed are to confirm with Tecpro. Compressor choice: [fog options](./fog_and_filter_options.md).

## Exhaust

```
Grille near the floor (front-right corner, inside)
  → 150 mm riser up the corner → F1 at 1.75 m
  → up to ~2.1 m in the shed → exhaust EC fan → backdraft flap
  → 150 → 125 mm reducer → 125 mm sleeve through B1 (~130-135 mm core)
  → 125 mm cowl, pointing down, bird mesh (outside)
```

**To change:** an [exhaust filter](./exhaust_filter.md) is planned between the fruiting room and the fan. It could move F1 near the floor and put the riser outside the room.

The narrow piece is only as long as the brick is thick. It adds about 20 Pa with the fan flat out and almost nothing at normal flows.

## Holes, at a glance

| Room or wall | Holes |
|---|---|
| Fruiting room (shared wall) | P1 supply air, P2 fog line, P3a signals, P3b 240 V |
| Fruiting room (right wall, front part) | F1 exhaust |
| Pre-con front wall | P8a signals, P8b 240 V, P10 air (AKIMist) |
| Pre-con far end | P4 fresh air, P5 split, P9 drain |
| Pre-con back wall | P7 mains water |
| Brick | B1 exhaust, B2 split pipes, B3 condensate, B4 air (AKIMist) |

16 holes with the AKIMist, 14 without. Sizes and positions: [wall holes](./wall_holes_for_builder.md).
