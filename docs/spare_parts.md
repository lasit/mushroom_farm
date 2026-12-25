# Spare Parts to Keep on the Shelf

**What this is:** the parts to have in a box at the farm, because a full room can't wait for a delivery to Darwin. What to do when something breaks is in the [contingency plan](./contingency_plan.md). The checks that find a worn part early are in [routine checks](./sop_routine_checks.md).

*Draft, December 2026. Prices are this project's budget figures, not quotes. Update the list when the final models are bought.*

## 1. How the list was chosen

A part earns a place on the shelf when all three are true:

1. Without it, the crop is at risk within a day or two.
2. It can't be bought in Darwin the same day.
3. You can fit it yourself, or the electrician can fit it in one short visit.

Three rules follow:

- **Buy the same model as the one installed.** A different model means new settings, new wiring, or a new hole.
- **Choose parts that serve in two places.** One spare fan covers the supply and the exhaust. One spare analogue module covers either of the two in the box.
- **Have the electrician prepare the spare fan now, not on the day.** Same plug, same plug-in 0-10 V connector, set to the external signal ([brief](./electrician_brief.md)). Then you can swap it yourself, with plugs only.

## 2. Must have: before the first full room

| Part | Keep | Covers | Without it | Budget |
|---|---|---|---|---|
| **Fan, Fantech JETLINE-150ECO** | 1 | Supply **and** exhaust | Room up to 25 °C (supply) or CO₂ about 1,370 ppm (exhaust), wet season | $950 |
| **Controller, Arduino Opta RS485 (AFX00001)**, program already loaded | 1 | Controller | No fan speed control, no fog, no lights, no alarms | $295 |
| **Analogue module, Opta A0602 (AFX00007)** | 1 | Either of the two | Module 1: all four sensors, supply and exhaust fans. Module 2: recirculation fan | $395 |
| **24 V supply, Finder 78.60.1.230.2402** | 1 | The whole controller box | Everything the controller runs stops | $154 |
| **CO₂ sensor**, same model as the main one | 1 | Fruiting room | Fans held at 40 %: not enough for a full room | $550 |
| **Humidity and temperature probe, HMP110** | 1 | Fruiting room | Fog runs on a timer: fine for a day, not a week | $350 |
| **Backdraft flap, 150 mm** | 1 | All three flaps | Air goes backwards when a fan stops, or a stuck flap blocks the air | $50 |
| **Float switch** | 2 | Tank-low and leak | Fog stays off | $80 |
| **Fog relay, Finder 38.51.7.024.0050** | 1 | Fog **and** lights | No fog, or no lights | On the main list |
| **Fog timer relay, 30 min "maximum on"** | 1 | Fog safety cut-out | No fog | $60 |
| **Sensor fuses, 5×20 mm, 500 mA slow-blow** | Rest of the pack of 10 | The four sensor feeds | One sensor dead | On the main list |

**Buy four identical float switches** (two to fit, two spare) and the same flap in all three places, so one spare fits anywhere.

**Flap type:** the light gravity flap (SJK150) is the one to plan on, but the supplier has **not yet confirmed** that it opens at low airflow. The spring type (RSK150) needs more pressure than the supply fan makes at low speed. We test one on the bench first ([bench test](./sop_fan_flap_bench_test.md)), so **buy the spare flap together with the final ones**, not before.

## 3. Should have: wears out, or cheap to keep

| Part | Keep | Why | Budget |
|---|---|---|---|
| G4 pre-filter | 2 | Changed every 3-6 months | Ask the supplier |
| F7 bag filter | 1 | Changed every 6-12 months; a blocked one warms the room by 1-3 °C or more | Ask the supplier |
| 5 µm sediment cartridges | 3 | Fog water | $30 |
| UV lamp | 1 | Changed once a year; nothing warns you when it is dead | $80 |
| Fog nozzle parts | 1 set | Ask the fog supplier what wears | $50 |
| Air pressure switch, Dwyer ADPS-04-2-N | 1 | Any of the three fan switches. **Don't order yet** ([why](./automation_system.md#ec-inline-fans)) | $42 |
| Air pressure switch, Dwyer ADPS-03-2-N | 1 | Dirty-filter switch. **Don't order yet** ([why](./automation_system.md#ec-inline-fans)) | $36 |
| 6 mm tube and barbed connectors | 2 m, 4 | Pressure switch lines | Left over from the build |
| Pre-con temperature transmitter | 1 | Without it the pre-con alarms and the emergency cooling rule are off | $150 |
| Door switch | 2 | A broken one slows the fans to 5 % for 20 minutes | $40 |
| Duct clamps with rubber sleeve, 150 mm | 4 | For any fan or flap swap | Ventilation shop |
| 2.2 kΩ 1 W resistors | 4 | One per pressure switch input | Jaycar |
| Float valve for the tank | 1 | A stuck one floods the tray or empties the tank | Bunnings |

## 4. Backup machines, not spares

You already have both of these.

| Machine | Stands in for | Test before the first crop |
|---|---|---|
| **Portable air conditioner** | The split, until it is repaired | How cold it gets the pre-con room, and where the hot-air hose goes. See [the cooling page](./contingency_plan.md#cooling-has-failed) |
| **Ultrasonic fogger** | The fog system | Run it a full day on a timer. Clean the water tank first, store it dry |

Add **one ordinary pedestal fan**. It airs a room out when the controller or the fans are dead.

## 5. Nice to have, later

| Part | Why it can wait | Budget |
|---|---|---|
| Recirculation fan (Blauberg Centro EC 200) | Fresh air still flows without it. The room mixes less, and the cold air falls in the back corner: move or shield the nearest bags | $600 |
| Fog water pump, compressor parts | Depends on the final fog choice, which is still open. The ultrasonic fogger covers the gap | After the choice |
| LED batten | Two are fitted; one is enough for a few days | $60 |
| Digital module (D1608E) | It only carries spare inputs today | $270 |

## 6. What it costs

| | Budget |
|---|---|
| Already in the main shopping list: CO₂ sensor, probe, door switches, UV lamp, nozzle parts, cartridges | $1,100 |
| **New: fan, controller, analogue module, 24 V supply, flap, 2 floats, timer relay, 2 pressure switches, temperature transmitter** | **$2,212** |
| **Total** | **about $3,300, plus filters and small parts** |

If money is tight, buy in this order: 24 V supply, controller and analogue module, fan, then the rest. One dead 24 V supply stops everything in the box.

## 7. The spare controller

It is a **shelf spare: not connected, not powered**. Two controllers are never wired to the same fans, because their two speed signals would fight each other.

Keep it ready:

1. Load the **same program version** as the running one ([how to upload](./opta_program.md#5-uploading-to-the-opta)). Load it again each time the running one is updated.
2. Test it once on the bench with the signal generator.
3. Label it with the program version and the date.
4. Keep a printed sheet with it: variety, season, room target, pre-con setpoint, and a photo of every wire in the box. **The settings live inside the running controller, so a swap loses them.**
5. Both use the same network address. Never plug both into the network at once.

The swap itself: [contingency plan, controller dead](./contingency_plan.md#controller-dead).

## 8. Storage

- A lidded plastic box **indoors, in air conditioning**, with silica gel. The shed is too hot and too humid for electronics and sensors.
- Fan and filters in their own packaging, off the floor, sealed against dust and insects.
- Label each part: what it is, where it fits, date bought.
- **Used one? Order the next one the same day.**
- Twice a year: open the box, tick the list, change the silica gel, and swap the humidity probe with the one in the room ([routine checks](./sop_routine_checks.md#twice-a-year)).
