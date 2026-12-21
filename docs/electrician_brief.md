# Electrician Brief: Farm Sub-Board, Circuits and Controls Wiring

*Dec 2026. For the electrician quoting the farm's power and control wiring. Hand this over with drawing sheets 1 and 2 ([farm_drawings.pdf](./drawings/farm_drawings.pdf)) and the [services layout](./services_layout.md). Positions marked * are assumed: we mark them on site together.*

## 1. What we are building, in one paragraph

Two small insulated rooms inside a shed in Darwin: a 3 × 3 m mushroom **fruiting room** (18-20 °C, 90% RH, 24/7) and a 2.0 × 1.2 m **pre-con room** beside it, cooled by a 3.5 kW wall split. Three EC fans move filtered shed air through the pre-con room into the fruiting room and out through the front brick wall. An **Arduino Opta** controller in a wall box runs the fans, fog and lights from sensor readings. Both rooms are wet (90% RH, misting), so **as few electrics as possible go inside them**. A crop is lost in hours if the power or cooling stops, so the farm runs off the **battery-backed side** of our solar system.

## 2. The supply: a farm sub-board

The existing board is **under the stairs** and has **no free spaces** (maybe one, which could take the split). So:

1. **One sub-main** from the **battery-backed (essential loads) side** of the existing board to a new **farm sub-board**. About 7 m*, run high (about 2.25 m) under the mezzanine joists. Size it for the circuits below; we expect about 32 A.
2. **Farm sub-board** on the **pre-con room's front wall, left of the pre-con door**, about 1.2-1.7 m high*. The controller box is on the right of the same door, so all the farm's power and controls are in one place. The cable between them (farm controls circuit, about 2 m) goes **up and over the door head** (about 1.9 m) in conduit or trunking, then down into the top of the controller box. Nothing crosses the doorway.
   - **Main switch, labelled "FARM: ALL OFF".**
   - One RCBO (30 mA) per circuit. Room for 2 more later.

| Circuit | Feeds | Our estimate (you size it) |
|---|---|---|
| **Split** | Outdoor unit on the brick wall, 2 m up, through a **lockable weatherproof isolator** beside it. The split installer runs the indoor unit's cable. | 16-20 A, as the split's manual says. About 1.5 kW max. |
| **Farm controls** | The controller box (see section 3): 24 V supply, 3 EC fans, 2 LED battens, UV sterilizer, fog pump or fog valve | 10-16 A. Under 700 W in total. |
| **Compressor** (only if we choose the AKIMist fog) | A **weatherproof 10 A outlet outside**, on the front brick wall in the yard, by the compressor box | 16 A, own circuit. 2 HP compressor, 8-10 A running, plus its start-up |
| **Spare** | A general 10 A outlet by the bench, for cleaning gear and tools | 10 A |

If the board turns out to have room for the split, it can stay there. Your call; tell us in the quote.

**Please check with us (or the solar installer): the inverter's continuous and surge rating.** The split, fans and controls need about 1.5-2 kW. The compressor adds up to 1.5 kW plus its start-up. If the inverter can't carry it, put the compressor circuit on the **non-backed side**: in a blackout we'd lose fog but keep cooling and air.

## 3. The controller box

**IP66 polycarbonate wall box, about 500 high × 400 wide × 200 deep, with a mounting plate**, on the pre-con front wall, right of the door, base at about 1.2 m*. Please supply it (it's cheaper through you than through RS). No door cut-out for now: a 7" touch panel may be added later, and its opening cut then.

On the mounting plate, two DIN rails about 35 cm long:

| Part | Who supplies |
|---|---|
| Isolator or switch for the box, and small breakers: 24 V supply, fans, lights/UV/fog | **You** |
| Arduino Opta RS485 + 2 × A0602 + D1608E (DIN rail, joined by their side connectors; each module also needs its own 24 V and 0 V), Finder 24 V 2.5 A supply | **We do** |
| 3 × Finder 38.51 relays (24 V DC coil): lights, fog, spare | **We do** |
| 4 × fused terminals (5×20 fuses) for the 24 V sensor feeds; earth terminals; end stops | **We do** |
| Brainboxes SW-505 Ethernet switch (24 V DC) | **We do** |
| DIN timer relay, "maximum on" 30 min (fog interlock) | You, or we buy it |
| 240 V terminals, wiring duct, glands (IP68, about 10 × M20 + 4 × M25) | **You** |
| Shelly dry-contact input (alarm to Home Assistant) | **We do** |

The I/O list and wiring diagram: [automation_system.md](./automation_system.md#wiring-diagram). We program the controller ourselves.

**Fog interlock (hard-wired, please don't skip), all at 24 V:** 24 V → **tank-low float** (closed = water OK) → Opta I4 and on to → **leak float** (closed = dry) → Opta I8 and on to → **Opta relay 1** → **30-min "maximum on" timer** (24 V DIN) → **fog relay coil**. Only the fog relay's contact switches the 240 V fog load. So the fog stops on low water or a leak even if the controller hangs, and no float carries mains. Diagram: [automation_system.md](./automation_system.md#opta-compatibility-check-dec-2026).

**Pressure switches (I1, I5, I6, I7):** fit a **2.2 kΩ 1 W resistor** from each of these inputs to 0 V. The pressure-switch contacts need at least 10 mA at 24 V, more than an Opta input draws (~2.7 mA). We supply the resistors.

**Manual overrides** beside the box (or in its door): fans OFF/AUTO/ON and fog OFF/AUTO/ON, wired so AUTO goes through the controller and ON bypasses it. The sub-board main switch is the all-off.

## 4. What to wire, device by device

Everything starts at the controller box. Holes and conduits are already in the walls (sizes and positions: [wall holes](./wall_holes_for_builder.md)): **P8a** (low voltage) and **P8b** (240 V) into the pre-con room behind the box, and **P3a** (low voltage) and **P3b** (240 V) through the shared wall into the fruiting room, all 25 mm, 240 V and low voltage kept apart.

| Device | Where | 240 V | Low voltage |
|---|---|---|---|
| Supply EC fan + its air-pressure switch + filter pressure switch | Shed side of the pre-con far wall, low | Yes | 0-10 V + 2 switch pairs |
| Exhaust EC fan + air-pressure switch | Shed, in the duct near the front brick wall, ~2.2 m | Yes | 0-10 V + switch pair |
| Recirculation EC fan + air-pressure switch | **Inside the fruiting room**, high on the shared wall | Yes (via P3b) | 0-10 V + switch pair (via P3a) |
| 2 × IP65 LED battens | **Inside the fruiting room**, ceiling | Yes (via P3b), switched by the lights relay | — |
| CO₂ + temperature/RH sensors | **Inside the fruiting room**, hung in the aisle | — | 24 V + 4-20 mA, shielded (via P3a) |
| Pre-con temperature transmitter, tank-low float, leak float | Inside the pre-con room | — | Via P8a |
| UV sterilizer | Inside the pre-con room, back wall | IP65 outlet, high | — |
| Fog pump (high-pressure option) **or** AKIMist solenoid valve (dry-fog option) | Inside the pre-con room, above the tank | Pump: IP65 outlet at least 300 mm off the floor, through the fog interlock. Valve: 230 V AC coil (Tecpro's 3-way valve unit), through the fog interlock. The maker wants it right at the nozzle, which may put it inside the fruiting room: position to be confirmed | — |
| Door switches, both rooms | Outside the door frames | — | Switch pairs |
| Network | Cat6 from the house router to the switch in the box | — | — |

**Inside the fruiting room: only the sensor, the recirculation fan and the lights.** Surface conduit along the ceiling, IP65 everything, sealed glands with drip loops, no open junction boxes. **Seal the inside end of every conduit into the cold rooms with duct-seal putty**, otherwise humid air travels along the conduit and condenses.

## 5. Two visits

1. **First fix**, before the equipment arrives: sub-main and sub-board, circuits, split isolator, controller box with breakers and DIN rails, conduits through the holes, cables pulled to every device with tails left, outdoor compressor outlet (if needed), Cat6 run.
2. **Final fix**, once the fans, sensors and fog gear are mounted: connect everything, overrides, the fog interlock, and test with us: each fan by its override, the lights relay, the fog chain (lift each float, check the fog stops), RCD tests, labels, certificate of compliance.

## 6. Standards and site conditions

- AS/NZS 3000. **30 mA RCD on every circuit.** Wet areas: IP65 outlets and fittings, at least 1.2 m up where possible.
- Darwin shed: 35-40 °C in summer, very humid. Keep the boxes out of direct sun.
- Label every circuit at the sub-board and the existing board.

## 7. Please quote

1. Sub-main and sub-board with the circuits above (and say whether the split can stay on the existing board).
2. Split circuit and isolator.
3. Controller box: supply, mount (no display cut-out for now), breakers, DIN rails, terminals, glands.
4. All the cabling in section 4, conduits and sealing.
5. Outdoor compressor outlet and circuit, **as a separate price** (depends on our fog choice).
6. Override switches and the fog interlock wiring.
7. Both visits, testing and the certificate. What's excluded?
8. Questions: Is the battery-backed side able to take the sub-main? What does the inverter allow?

## Related documents

- [Services layout](./services_layout.md): what runs where, room by room.
- [Wall holes](./wall_holes_for_builder.md): holes P3a, P3b, P8a, P8b already cut by the builder.
- [Automation system](./automation_system.md): I/O list, wiring diagram, safety requirements.
- [Build order checklist](./build_order_checklist.md): when each visit happens.
