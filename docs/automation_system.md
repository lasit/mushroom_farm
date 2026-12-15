# Mushroom Farm Automation System

Comprehensive automation design for the fruiting room climate control using the Innotech Omni BEMS controller.

## System Overview

### Controller Selection

**Innotech Omni C20 BEMS Controller** *(back to the C20 with the one-mode design, Dec 2026)*

| Specification | Value |
|---------------|-------|
| Model | OMC20 |
| Programmable Points | 20 UI/O |
| Expandable to | 70 UI/O (with up to 5 U10 modules) |
| Communication | Dual Ethernet, BACnet, Modbus |
| Programming | Focus Logic Software |
| Power | 24VAC/DC |
| Estimated Cost | ~$3,000-4,000 AUD (estimate, get a quote) |

Manufacturer page: https://innotech.com/Products/Digital/Omni-BEMS-Platform.aspx

### Why the C20 is enough

The one-mode design (no return air to the pre-con room, see [cooling_ventilation_design.md](./cooling_ventilation_design.md)) removed the return fan, return damper, return filter switch and coil setpoint signal. Two later simplifications (Dec 2026) freed two more points:

- **17 of 20 points used**: 11 inputs and 6 outputs (see I/O Configuration). 3 spare.
- **No motorised fresh-air damper (old UO03).** A gravity backdraft flap on the intake does the job: the supply fan's airflow pushes it open and it falls shut when the fan stops. The supply fan runs all the time anyway (CO₂ needs constant fresh air), so there is nothing for a motor to do.
- **No cooling on/off relay (old UO06).** The cooling unit runs on its own thermostat at a fixed setpoint (14 °C oyster, 12 °C lion's mane), so the C20 never needs to switch it. The C20 only watches it: fault contact (UI09) and pre-con temperature (UI04). A lockable isolator switch next to the unit is for servicing.
- **The three fan fault relays share one input (UI11)**, wired in series: any fan failing raises the alarm, and you look to see which one.
- **Lights are on/off only (UO07).** Dimming (the old UO04) is not needed for mushrooms.
- **The pre-con temperature probe (UI04) does the work of the old supply-duct probe (UI05).**
- **Nice-to-have monitoring stays off the controller**: shed temperature, incubation room, energy use and filter checks use cheap standalone Wi-Fi sensors, a plug-in energy meter and a weekly look. They are not needed to run the room.

If you later want those on the controller, or a second room, add a U10 module (10 more points).

- Australian company (Mass Electronics, Brisbane); used by other mushroom farms (Sno-Valley Mushrooms, Open Support NZ).
- Software PID loops, web monitoring, runs on its own once programmed.

### Future Expansion Strategy

**Option 1: Add a U10 Remote Expansion Module (REM)**

| Spec | Detail |
|------|--------|
| Model | OMU10 |
| Points per module | 10 programmable UI/O |
| Max modules per C20 | 5 (adds 50 points → 70 total) |
| Power | 8W max per module |
| Mounting | DIN rail |
| Programming | Via Focus software (same as controller) |
| Estimated cost | ~$800-1,500 AUD per module |

**Note:** A feature licence may be required to enable REM support - confirm with Innotech when purchasing.

**Option 2: Add a Second C20**

For a completely separate room (e.g. a second fruiting room), connected by BACnet IP. Each runs on its own and they can share data.

**Expansion Scenarios**

| Scenario | Solution | Additional Cost |
|----------|----------|-----------------|
| Monitoring on the controller (shed, incubation room, energy, separate fan faults) | 1x U10 REM | ~$1,000-1,500 |
| Second fruiting room | 2nd C20 | ~$3,500 |
| Second fruiting room + sensors | 2nd C20 + U10 | ~$4,500-5,000 |

### Room Specifications

| Room | Dimensions | Volume | Insulation |
|------|------------|--------|------------|
| **Fruiting Room** (built) | ~3.0m × 3.0m × 1.95m | ~17.6 m³ | 150mm |
| **Pre-Conditioning Room** | 2.0m × 2.0m × 1.0m | 4.0 m³ | 100mm |

**Site Layout (confirmed Dec 2026):**
- Both rooms are **freestanding insulated panel rooms inside a building**. Neither touches a brick (outside) wall. The pre-con room shares one wall with the fruiting room.
- Pre-con room: 2.0 m high, 4 m³. Its door is smaller than the fruiting room door; both doors swing outwards.
- Cooling outdoor unit: on a brick wall about **3 m** from the pre-con room. Copper pipes, condensate line and cooling controller cable run ~3 m between them.
- Exhaust: captured **low, near the floor**, inside the fruiting room on its right wall near the front. The duct **rises inside the room**, leaves it high and runs at about 2.2 m to the front brick wall, so nothing is at floor level where you walk. Air goes top to bottom: sock at the ceiling, exhaust at the floor.
- Stairs to the mezzanine start beside the fruiting room's right wall near the front and climb towards the brick wall with the cooling unit.
- Cooling outdoor unit: on a bracket **2 m off the ground** (shorter pipe run, since the pipes travel at about 2.2 m).
- Brick walls: at the back of the lab/incubation room and in front of it (opposite each other); lab split AC on the lab brick wall, right-hand side.
- Fresh-air intake: draws from **inside the shed** (clean, low dust; owner getting an EV) through a low grille, filter and gravity backdraft flap on the pre-con room's far end wall. No outside hood or long duct.
- The pre-con room goes in the car bay where the grey cabinets are now (they must be moved). Keep its door swing clear of the steel mezzanine prop and the parked car.
- About **20 cm** between the room tops and the mezzanine joists: enough for the copper pipes, cables and the uninsulated 150 mm fresh-air duct. An insulated 150 mm duct (~200 mm outside) will not fit, so keep insulated ducts short and inside.
- Behind the rooms: a ~30 cm gap, then the neighbour. Nothing vents or drains to the back.
- Lab and incubation are one room, split by a curtain, with a split AC on the lab side. Incubation needs no climate control.
- Photos: `media/site_photos_2026-12/`.
- Plan sketch: `media/site_plan_sketch_2026-12.jpg`. Lab and incubation room on the left, fruiting room in the middle, pre-con room to its right along the back, with its 1 m end as the shared wall and its 2 m length running towards the AC wall. Both doors face the front roller door.
- Fruiting room: start with 4 racks on wheels (2 left, 2 right, running front to back, centre aisle), 4 shelves each, ~1.6 m high × 1.8 m long × 0.4 m deep. The air sock and fog nozzles run above the centre aisle.
- Controller: on the pre-con room's outside wall (recommended), or inside the pre-con room.
- Coordinates for every component: `tools/model/layout.json`. The ASCII diagrams in this document are schematic.

**What changes because the rooms are freestanding:**

| Item | Change |
|------|--------|
| Copper pipes | ~3 m run instead of through one wall; check the cooling unit's minimum and maximum pipe lengths with the installer |
| Condensate | ~3 m run to the brick wall: needs a continuous fall of at least 1:100 (≥30 mm over 3 m) without sags, or a mini condensate pump |
| Tank overflow | Tank sits on the floor, so its overflow cannot reach a high condensate line by gravity: separate low-level line out, or into the condensate pump |
| Fresh air | Drawn from inside the shed through a grille on the pre-con room: no intake duct |
| Exhaust | ~2 m duct; exhaust fan inline near the brick wall end, backdraft damper at the outlet |
| Air leaking in | Air leaking into the fruiting room comes from the building, not straight from outside, so it is somewhat cooler and cleaner |


### Fan Placement Strategy

Fans are positioned to keep them out of the high-humidity, spore-laden fruiting room environment.

| Fan | Location | Action | Environment | Why |
|-----|----------|--------|-------------|-----|
| **Supply** | In-duct (150mm supply duct, shared wall) | Pushing | Cool, dry (15°C) | Out of fruiting room, compact design |
| **Exhaust** | Outside fruiting room (in exhaust duct) | Pulling | Ambient | Avoids 90% RH + spores |

**Supply Fan (in-duct, pushing):**
- 150mm in-duct EC fan sits in the supply duct between pre-con room and fruiting room
- Lives in cool, dry air from coolroom evaporator
- Pushes conditioned air through 150mm insulated duct into fruiting room
- Moved to in-duct position because pre-con room is a compact 4 m³ plenum

**Exhaust Fan (outside fruiting room, pulling):**
- Mounted in exhaust duct after it exits fruiting room wall
- Pulls humid, CO2-rich air out of fruiting room
- Fan stays in ambient environment, not 90% RH
- Spores pass through but don't accumulate on motor (exhaust direction)

```
[OUTSIDE]          [PRE-CON ROOM]              [FRUITING ROOM]
                   2.0m × 2.0m × 1.0m
                   ┌──────────────────┐        ┌──────────────────────────┐
  Condensing       │                  │        │                          │
  unit      ○──────┤  EVAPORATOR      │ 150mm  │  Fog nozzles (ceiling)   │
  (Kirby BA9)copper│  (brick wall)    │ insul. │                          │
             pipe  │  blows ═══►      ├─duct──►│  Racks + bags            │
                   │                  │in-duct │                          │
  Fresh air ═══►   │    ═══► ═══►     │EC fan  │                       ┌──────────┐
  (G4/F7 filter)   │                  │(push)  │                       │ EXHAUST  │
                   └──────────────────┘        │                  ───►│   FAN    │──► Out
                                               │  Air exits high      │  (pull)  │
                   BRICK WALL    SHARED WALL    │  (opposite wall)     └──────────┘
                                               └──────────────────────────┘
```

**Duct Lengths (adjacent rooms):**

| Duct | Length | Type | Notes |
|------|--------|------|-------|
| Supply | 0.5-1m | 150mm insulated flex | Through shared wall |
| Exhaust | 1-2m | 150mm standard | To external wall + fan |

### Demand-Based Ventilation

> **Updated Dec 2026:** see [cooling_ventilation_design.md](./cooling_ventilation_design.md). A reasonably full room needs 50-150 m³/h most of the time (CO₂ from the bags), so the fans are sized for 250 m³/h. The temperature control is a PI loop with a guard. There is no return air to the pre-con room: CO₂ sets the fresh air, and that same cold air carries the bag heat away (one mode).

**Key insight:** Fans don't run at full speed continuously. CO2-based demand ventilation operates as follows:

| Operating Mode | Fan Speed | Airflow | Time % |
|----------------|-----------|---------|--------|
| **Baseline** | 12% | ~25-30 m³/hr | 60-70% |
| **Moderate CO2** | 30-50% | ~50-80 m³/hr | 20-25% |
| **High CO2 spike** | 70-100% | 100-150 m³/hr | 5-15% |

**Weighted average airflow: ~40-55 m³/hr** (not 150 m³/hr continuously)

This approach provides:
- 73-80% energy savings vs continuous ventilation
- Near-silent operation at baseline (fans barely audible)
- Longer fan life (most hours at low speed)
- ~$1,200/year savings in electricity

### Training Requirement

Innotech requires 2-day training before purchase. This covers:
- Focus Logic programming software
- I/O configuration
- PID loop tuning
- Monitoring and troubleshooting

Contact for training and purchase:
- **Innotech**: +61 7 3421 9100, sales@innotech.com
- **Cortrols (Melbourne)**: 03 9890 8544, info@cortrols.com.au

---

## I/O Configuration

### Input Summary

| Point | Type | Description | Signal | Range |
|-------|------|-------------|--------|-------|
| UI01 | AI | CO2 sensor - fruiting room | 4-20mA | 0-2000 ppm |
| UI02 | AI | Temperature - fruiting room | 4-20mA | 0-50°C |
| UI03 | AI | Humidity - fruiting room | 4-20mA | 0-100% RH |
| UI04 | AI | Temperature - pre-con room (air leaving the cooling unit) | 4-20mA | 0-50°C |
| UI06 | DI | Door switch - fruiting room | Dry contact | NC |
| UI07 | DI | Door switch - pre-con room | Dry contact | NC |
| UI08 | DI | Humidifier low water alarm | Dry contact | NO |
| UI09 | DI | Cooling unit alarm (high/low pressure, sensor fault) | Dry contact | NO |
| UI10 | DI | UPS on battery (mains power fail) | Dry contact | NO |
| UI11 | DI | Fan failure: exhaust, supply or recirculation (EC fan fault relays wired in series) | Dry contact | NC |
| UI12 | DI | Water leak / condensate drain overflow (float on the pre-con floor) | Dry contact | NO |
| | | **Total Inputs: 11** | | |

UI05 (supply duct temperature) is no longer used: the pre-con probe UI04 reads the same air. Fan failure uses the fault relay built into most EC fans (check the chosen models have one); otherwise fit an air pressure switch across the fan.

### Output Summary

| Point | Type | Description | Signal | Load |
|-------|------|-------------|--------|------|
| UO01 | AO | Exhaust fan speed | 0-10V | EC fan |
| UO02 | AO | Supply fan speed | 0-10V | EC fan |
| UO05 | DO | Humidifier control | 12VDC → RL12 relay → 240V | Mistify M-100 fog pump |
| UO07 | DO | Lights on/off | 12VDC → RL12 relay → 240V | LED lights |
| UO08 | DO | Alarm output | 12VDC → RL12 relay → 24V | Beacon/buzzer + 4G dialler |
| UO09 | AO | Recirculation fan speed | 0-10V | EC fan (fruiting room) |
| | | **Total Outputs: 6** | | |

**Note:** The Omni digital outputs are 12VDC (max 45mA). They cannot switch 240V directly. Each DO output drives an [Innotech Omni RL12](https://innotech.com/Products/ProductDetails.aspx?prodid=420) relay module (15.4mA coil, 3A @ 230VAC switching capacity) mounted on DIN rail in the controller enclosure. The cooling unit is not switched by the C20: it has its own 240V circuit with a lockable isolator switch beside it.

### Point Utilization

```
Used:      17 of 20 on the C20 (11 inputs + 6 outputs)
Spare:      3 (add a U10 module for 10 more)
Not used:  UI05 (duct temp), UO03 (was fresh-air damper), UO04 (light dimming),
           UO06 (was cooling on/off)
```

---

## Control Logic

### 1. CO2-Based Ventilation

Primary control loop for fresh air exchange.

```
SENSOR: CO2 (4-20mA) → Universal Curve (4mA=0ppm, 20mA=2000ppm)
                              ↓
                        Linear Scale
                              ↓
         ┌────────────────────┴────────────────────┐
         ↓                                         ↓
   Exhaust Fan                              Duty Reducer
   (0-10V output)                                 ↓
                                           Supply Fan
                                           (0-10V output)
```

#### Setpoints

| CO2 Level | Exhaust Fan | Supply Fan | Notes |
|-----------|-------------|------------|-------|
| < 500 ppm | 12% | 10% | Minimum (fans need airflow) |
| 500-800 ppm | 12-40% | 10-30% | Normal operation |
| 800-1200 ppm | 40-70% | 30-50% | Elevated - ramp up |
| 1200-1500 ppm | 70-90% | 50-65% | High - aggressive venting |
| > 1500 ppm | 100% | 70% | Emergency - max exhaust |

#### Negative Pressure Ratio

Supply fan always runs slower than exhaust to maintain negative pressure:

| Exhaust % | Supply % | Ratio |
|-----------|----------|-------|
| 12% | 10% | 0.83 |
| 50% | 38% | 0.76 |
| 75% | 52% | 0.69 |
| 100% | 65% | 0.65 |

### 2. Temperature Control

**Dual-controller architecture:** The coolroom's dedicated controller (Carel IR33 or Dixell XR06CX) manages the compressor directly with proper refrigeration safety logic. The Omni C20 only watches it (temperature and fault contact) and raises alarms; it does not switch it on or off. The unit holds a fixed setpoint that you change by hand when you change variety.

```
COOLROOM CONTROLLER (independent):
  Own temp probe → Compressor on/off (with min on/off times, anti-short-cycle)
                → Defrost cycles
                → High/low pressure safety cutouts
                → Evaporator fan delay

OMNI C20 (supervisor):
  SENSOR: Temperature UI04 (pre-con room) → MONITOR + ALARM
  SENSOR: Temperature UI02 (fruiting room) → MONITOR + ALARM
  INPUT:  UI09 → Coolroom alarm relay (fault detection)
```

**Why two controllers:** The Omni C20 is a building automation controller, not a refrigeration controller. It does not manage compressor minimum on/off times, defrost scheduling, or pressure safety — the coolroom controller handles all of this natively. This prevents compressor damage from improper cycling and provides an independent safety layer.

#### Coolroom Controller Settings (set by refrigeration technician)

| Parameter | Value |
|-----------|-------|
| Setpoint | 14°C oyster / 12°C lion's mane |
| Differential | 1.5°C (e.g. compressor ON at 15.5°C, OFF at 14°C) |
| Minimum off time | 5 minutes |
| Minimum on time | 3 minutes |
| Defrost interval | 6-8 hours |
| Defrost type | Electric or hot gas |
| Fan delay after stop | 2-3 minutes |
| High pressure cutout | Auto-reset |
| Low pressure cutout | Manual-reset (requires investigation) |

#### Omni C20 Monitoring Setpoints

| Parameter | Oyster | Lion's Mane |
|-----------|--------|-------------|
| Target fruiting room temp | 20°C | 18°C |
| Pre-con room target | 14°C | 12°C |
| Deadband | ±1°C | ±1°C |
| Emergency high (fruiting) | > 26°C | > 24°C |
| Emergency low (fruiting) | < 15°C | < 14°C |
| Emergency low (pre-con) | < 8°C | < 8°C |

#### Omni C20 Logic

```
DEFAULT STATE:
  - Coolroom runs independently on its own thermostat (the C20 has no output to it)

IF pre-con temp (UI04) > 20°C for > 10 minutes:
  - ALARM (coolroom not keeping up or has faulted)
  - Check UI09 (coolroom alarm input)

IF pre-con temp (UI04) < 8°C:
  - ALARM (unit controller faulty or setpoint wrong: check it; switch off at the isolator if needed)

IF fruiting room temp (UI02) > Emergency High:
  - ALARM
  - Max ventilation (fans to 100%)

IF coolroom alarm (UI09) triggered:
  - ALARM beacon ON (UO08)
  - Log event

IF pre-con door (UI07) OPEN > 5 minutes:
  - ALARM (warm shed air is getting in; close the door)
```

**Key advantage:** If the Omni C20 crashes or loses power, the coolroom controller keeps running independently — refrigeration continues without building automation. This eliminates a single point of failure for temperature control.

### 3. Humidity Control

PID control loop for humidity.

```
SENSOR: Humidity (4-20mA) → PID Controller → Humidifier (Relay)
                                   ↓
                            Exhaust Fan (adjustment)
```

#### Setpoints

| Parameter | Value |
|-----------|-------|
| Target RH | 90% |
| Deadband | ±3% |
| Humidifier ON | < 87% |
| Humidifier OFF | > 93% |
| Emergency high | > 98% |
| Emergency low | < 75% |

#### Logic

```
IF RH < 87%:
  - Humidifier ON
  - Reduce exhaust fan slightly (retain moisture)

IF RH > 93%:
  - Humidifier OFF

IF RH > 98%:
  - Humidifier OFF
  - Increase exhaust (remove excess moisture)
  - ALARM (check for water leak)

IF RH < 75%:
  - ALARM (humidifier fault?)
  - Check humidifier water level
```

### 4. Lighting Control

Schedule-based, on/off through UO07 (dimming not used, to keep within the C20's 20 points).

```
SCHEDULE → Light Relay (on/off, UO07)
```

#### Schedule

| Time | Lights | Intensity | Notes |
|------|--------|-----------|-------|
| 06:00 | ON | 50% | Dawn ramp |
| 07:00 | ON | 100% | Full light |
| 18:00 | ON | 50% | Dusk ramp |
| 19:00 | OFF | 0% | Night |

Total photoperiod: 12-13 hours (typical for fruiting)

### 5. Door Interlock

Safety logic to pause systems when door opens.

```
SENSOR: Door Switch (NC) → Logic Block
                              ↓
         ┌────────────────────┼────────────────────┐
         ↓                    ↓                    ↓
   Exhaust Fan 5%     Humidifier OFF    Supply Fan 5%
   (not OFF - backflow             (not OFF - backflow
    prevention)                     prevention)
```

#### Logic

```
IF Door Switch OPEN:
  - Exhaust fan → 5% (NOT OFF - prevents backflow)
  - Supply fan → 5% (NOT OFF - prevents backflow)
  - Humidifier → OFF
  - Lights → unchanged (for visibility)
  - Coolroom → unchanged (prevent temp spike; disable if door open > 5 min)
  - Start 30-second timer
  - Backdraft dampers provide additional protection

IF Door CLOSED:
  - Resume normal operation (fans return to CO2-based control)

IF Door OPEN > 5 minutes:
  - ALARM (door left open)
```

### 6. Alarm Conditions

| Condition | Priority | Action |
|-----------|----------|--------|
| CO2 > 2000 ppm | HIGH | Max ventilation, alarm beacon |
| Temp > 26°C | HIGH | Max cooling, alarm |
| Temp < 14°C | HIGH | Heating, alarm |
| RH > 98% | MEDIUM | Stop humidifier, increase exhaust |
| RH < 75% | MEDIUM | Check humidifier, alarm |
| Door open > 5 min | LOW | Alarm only |
| Humidifier low water | LOW | Alarm, stop humidifier |
| Sensor fault | HIGH | Alarm, safe mode |
| Any fan failed (UI11) | HIGH | Alarm; check which fan |
| Water leak / drain overflow (UI12) | HIGH | Stop fog pump, alarm |
| Pre-con room > setpoint + 4°C for 30 min (UI04) | MEDIUM | Alarm: cooling unit short of capacity or faulty |

### 7. Backflow Prevention

Preventing humid, spore-laden air from flowing back into the pre-conditioning room.

#### The Problem

When fans stop or slow down, natural convection can push hot humid air from the fruiting room back into the pre-conditioning room:

```
FANS RUNNING (Normal):
[Pre-con Room]  →→→  [Fruiting Room]  →→→  [Outside]
   Cold/Dry         Slight Negative         Exhaust
   Positive         Pressure

FANS OFF (Problem):
[Pre-con Room]  ←←←  [Fruiting Room]      [Outside]
   Gets humid!       Hot/Humid/Spores      No exhaust
                     can backflow
```

**Consequences of backflow:**
- Condensation on coolroom evaporator coils
- Spore buildup in pre-con room (oyster spores are aggressive)
- Coolroom efficiency drops
- Mold risk in ductwork

#### Solution: Continuous Operation + Backdraft Dampers

**Two-layer protection:**

1. **Fans never fully stop** - Minimum 10-12% speed maintains airflow and pressure
2. **Backdraft dampers** - Physical barriers that close when airflow stops

```
                   INTAKE (shed → pre-con room)
[Shed] → [Grille + G4/F7 filter] → [Backdraft flap] → [Pre-con Room]
          (no motor: pushed open by the supply fan's suction, falls shut if it stops)

                   SUPPLY PATH
[Pre-con Room] → [Backdraft Damper] → [In-duct EC Fan] → [Fruiting Room]
     Coolroom       Spring-loaded        min 12%
     evaporator     closes when          always on
     creates        fan stops
     cold dry air

                   EXHAUST PATH
[Fruiting Room] → [Exhaust EC Fan] → [Backdraft Damper] → [Outside]
   humid air          min 12%          Spring-loaded
   + CO2              always on        prevents outdoor
   + spores                            air entering
```

#### Fan Minimum Speed Configuration

In the Omni Focus software Linear Scale block:

```
CO2 Input:     500 ppm (minimum) → 2000 ppm (maximum)
Fan Output:    12% (minimum)     → 100% (maximum)
                ↑
         NEVER goes to 0%
```

**Why 12% minimum?**
- EC fans need minimum airflow to cool motor
- Maintains slight negative pressure at all times
- Power consumption at 12% is negligible (~5-10W per fan)
- Barely audible at night

#### Door Interlock Exception

When door opens, fans can reduce to 5% (not 0%) to prevent backflow while minimizing humidity loss:

```
IF Door OPEN:
  - Exhaust fan → 5% (not OFF)
  - Supply fan → 5% (not OFF)
  - Backdraft dampers provide additional protection
```

---

### 8. Air Circulation (Recirculation Breeze)

The fruiting room needs a **gentle, even breeze** across the bags: **0.1-0.3 m/s** (barely felt on skin). Strong airflow dries and cracks caps. Circulation is separate from fresh-air exchange.

#### Two Airflows, Two Jobs

| Airflow | Path | Rate | Job | Controlled by |
|---------|------|------|-----|---------------|
| **Fresh air** | Outside → filter → pre-con (cooled) → supply fan → fruiting room → exhaust fan → outside | 25-150 m³/hr, varies | Removes CO2, brings cooling | CO2 sensor (+ temperature, see below) |
| **Recirculation** | Fruiting room → recirc fan → fabric sock → back into fruiting room | ~150-200 m³/hr (8-11 air changes/hr), constant | Even temperature, humidity and CO2; gentle breeze; spreads fog | Fixed speed (Omni UO09) |

Recirculation **does not remove CO2**. It only stirs the room so there are no stale pockets around the bags and the CO2 sensor reads the room average. CO2 removal is still done only by the fresh-air path.

#### Layout: Fabric Sock Along the Ceiling

```
 PRE-CON ROOM                FRUITING ROOM
 (15-17°C)
             supply EC fan
   ═════════[backdraft]══►┐  (insulated 150 mm duct, through shared wall)
                          ▼
                    ┌───────────┐    ┌──────────────────────────────────────────────┐
 room air ──►grille►│ Y-JUNCTION│───►│ RECIRC EC FAN ├─► FABRIC SOCK (ceiling) ● ● ● ●│
 (open branch       │ 200 mm,   │    └──────────────────────────────────────────────┘
  of the Y)         │ insulated │                    ↓ ↓ ↓ ↓  holes along one side,
                    └───────────┘                    ↓ ↓ ↓ ↓  angled toward the racks
                                                [RACKS + BAGS]  0.1-0.3 m/s
                                                     CO2 sensor at bag height, mid-room
                                       exhaust grille ──► exhaust EC fan ──► outside
```

**Why mix the fresh air into the recirculation:**
- Cold supply air (15-17°C) mixes with a larger stream of room air (~20°C) before it leaves the sock. Example: 50 m³/hr at 16°C + 150 m³/hr at 20°C → ~19°C. No cold jet onto the bags, and no cold spot where condensation forms.
- One set of holes distributes both the fresh air and the breeze evenly.

**Why a Y-junction, and why on the fan's suction side:**
- An off-the-shelf 200 mm Y-piece with a 150 mm branch does the mixing: cold supply on the 150 mm branch, room air through a grille on the open branch, recirculation fan on the outlet. No custom box to build. Insulate the cold supply duct and the Y with closed-cell foam: at 12-14 °C they would otherwise sweat in the 90% RH room.
- The Y-junction is always slightly below room pressure, so the supply duct always flows *toward* the fruiting room. Air can never be pushed back into the pre-con room, even when the supply fan is at minimum speed.
- Joining after the fan (into the pressurised sock) would risk recirculated, spore-laden air backing into the pre-con room when the supply fan runs slowly.
- Side effect: the recirc fan's suction draws a little extra fresh air. The fruiting room is sealed, so fresh air in ≈ air out through the exhaust; the exhaust fan still sets the overall exchange rate. Tune at commissioning by watching CO2 response.

#### Fresh-Air Control (CO2 + Temperature)

> **Updated Dec 2026:** the temperature demand is now a PI loop that backs off if the cooling unit can't keep up. With the pre-con room at about 14 °C (oyster) or 12 °C (lion's mane), CO₂ air alone holds the room in the model; the temperature loop is a backup. If it runs often, lower the pre-con setpoint by 1-2 °C. See [cooling_ventilation_design.md](./cooling_ventilation_design.md).

The fruiting room's only cooling is the cool fresh air. When CO2 is low (e.g. early pinning, light load), fresh-air flow drops, and on a hot day the room can drift warm. So the fan speed is set by **whichever demand is higher**:

```
CO2 demand   = scale(CO2 500→1500 ppm  →  12%→100%)
Temp demand  = scale(Fruiting temp target→target+3°C  →  12%→100%)
Exhaust fan  = MAX(CO2 demand, Temp demand)
Supply fan   = Exhaust × ratio (keeps negative pressure, see section 1)
Recirc fan   = constant (e.g. 40-60%), never off
```

- Recirc fan keeps running when the door is open (it doesn't affect pressure balance).
- Fog nozzles are placed so the sock's airflow carries fog across the room; fog should evaporate before reaching surfaces.
- Return grille and CO2 sensor are kept away from the sock outlets so they read mixed room air.

#### Recirculation Fan Selection (90%+ RH, fog, spores)

| Option | Notes |
|--------|-------|
| **Recommended: refrigeration-grade EC fan, IP55 + humidity class H2** (e.g. ebm-papst evaporator/AxiBlade range) | Built for coolroom evaporators: wet, condensing air. Stocked by Australian refrigeration wholesalers. |
| Inline EC duct fan, IP65+ (e.g. AC Infinity Cloudline H-series, Sigilventus IP68) | Marketed for mushroom rooms; check rated humidity (H4 lists up to 95% RH — borderline). |
| ❌ Grow-tent clip fans (IP44/IP54, e.g. Cloudray) | Rated to ~85% RH — below fruiting room conditions. |
| ❌ Bathroom exhaust fans | Not rated for continuous 90%+ RH. |

- 150mm EC fan, 0-10V speed control, runs at low speed continuously.
- Mount at the ceiling near the shared wall, accessible for cleaning. Oyster spores coat everything: add fan + sock cleaning to the maintenance schedule.
- **Fabric sock:** washable fabric duct or cheap replaceable perforated poly tube, 150-200mm diameter, running the length of the room. Size holes so the sock stays gently inflated.

---

## Equipment Specifications

### Sensors

#### CO2 Sensor

| Specification | Requirement |
|---------------|-------------|
| Type | NDIR (non-dispersive infrared) |
| Range | 0-2000 ppm (minimum) |
| Output | 4-20mA or 0-10V |
| Accuracy | ±50 ppm or ±3% |
| Response time | < 60 seconds |
| Power | 24VDC |
| Environment | High humidity rated (IP65+) |

**Recommended Products (Australia):**

| Product | Supplier | Output | Price (est) |
|---------|----------|--------|-------------|
| CDT-2N40 | Regulator Automation | 0-10V | ~$300-400 |
| Vaisala GMP251 | ESIS Australia | 4-20mA | ~$600-800 |
| Sensaphone CO2 | Sensaphone AU | 4-20mA | ~$400-500 |

**Australian Suppliers:**
- [Regulator Automation](https://regulatorautomation.com.au/) - CDT-2N40 CO2 sensor
- [ESIS Australia](https://www.esis.com.au/) - Vaisala products

#### Temperature & Humidity Sensor

| Specification | Requirement |
|---------------|-------------|
| Humidity range | 0-100% RH |
| Humidity accuracy | ±2% RH |
| Temperature range | -10 to 60°C |
| Temperature accuracy | ±0.3°C |
| Output | 4-20mA (2 channels) |
| Power | 24VDC |
| Mounting | Wall or duct |

**Recommended Products (Australia):**

| Product | Supplier | Outputs | Price (est) |
|---------|----------|---------|-------------|
| BAPI BA/H200 | Control Store AU | 2× 4-20mA | ~$250-350 |
| Vaisala HMD60 | ESIS Australia | 2× 4-20mA | ~$400-600 |
| Vaisala HMT120 | ESIS Australia | 2× 4-20mA | ~$600 |

**Australian Suppliers:**
- [ESIS Australia](https://www.esis.com.au/) - Vaisala HMD/HMT series
- [Control Store Australia](https://www.controlstore.com.au/) - BAPI sensors

#### Door Switch

| Specification | Requirement |
|---------------|-------------|
| Type | Magnetic reed switch |
| Contact | NC (normally closed) |
| Voltage rating | 24VDC |
| Gap distance | 15-25mm |
| Mounting | Surface mount |

**Recommended Products (Australia):**

| Product | Supplier | Price (est) |
|---------|----------|-------------|
| Magnetic Reed Switch NO/NC | Wiltronics | ~$10-20 |

**Australian Supplier:**
- [Wiltronics](https://www.wiltronics.com.au/) - Door reed switches

### Actuators

#### EC Inline Fans

| Specification | Requirement |
|---------------|-------------|
| Size | 150mm (6") |
| Type | EC motor (electronically commutated) |
| Control | 0-10V speed input |
| Airflow | 400-600 m³/hr (adjustable) |
| Power | 240V |
| Noise | < 40 dB(A) at 50% speed |

**Recommended Products (Australia):**

| Product | Supplier | Airflow | Price (est) |
|---------|----------|---------|-------------|
| Jetline Eco 150mm EC | Sherriff Electrical | 530 m³/hr | ~$300-400 |
| Sigilventus EC 150mm | Happy Hydroponics | 520 m³/hr | ~$250-350 |
| Fantech PowerLine EC | Fantech Australia | Various | ~$350-500 |
| Airvent EC 150mm | Airvent | 350 m³/hr | ~$200-300 |

**Australian Suppliers:**
- [Sherriff Electrical](https://shop.sherriff.com.au/) - Jetline EC fans
- [Happy Hydroponics](https://happyhydroponics.com.au/) - Sigilventus fans
- [Fantech Australia](https://www.fantech.com.au/) - PowerLine EC series
- [Airvent](https://airvent.com.au/) - EC inline fans

#### Damper Actuator (not used)

> **Dropped Dec 2026.** The fresh-air intake now uses a gravity backdraft flap (~$50): the supply fan runs all the time, so a motorised damper has nothing to do. Kept below for reference only.

| Specification | Requirement |
|---------------|-------------|
| Torque | 2-5 Nm (for 150mm damper) |
| Control | 0-10V proportional |
| Voltage | 24VAC/DC |
| Rotation | 90° |
| Failsafe | Spring return (optional) |

**Recommended Products (Australia):**

| Product | Supplier | Torque | Price (est) |
|---------|----------|--------|-------------|
| Belimo LM24A-SR | Controls Traders | 5 Nm | ~$200-300 |
| Belimo TF24-SR | Control Store | 2 Nm | ~$150-200 |
| Siemens GDB... | Control Store | Various | ~$150-250 |

**Australian Suppliers:**
- [Controls Traders](https://www.controlstraders.com/) - Belimo actuators
- [Control Store Australia](https://www.controlstore.com.au/) - Belimo, Siemens

#### Humidification System (High-Pressure Fogging)

**Why High-Pressure Fogging over Ultrasonic?**

| Factor | Ultrasonic | High-Pressure Fog |
|--------|------------|-------------------|
| Droplet size | 1-5 microns | 5-15 microns |
| Wets surfaces? | Slightly | No (evaporates mid-air) |
| Mineral dust | Bad (white film on everything) | Minimal |
| Water quality needs | RO/distilled required | Filtered + UV |
| Maintenance | High (weekly tank cleaning) | Low (monthly nozzle check) |
| Bacteria risk | High (atomizes biofilm) | Low (UV sterilization) |
| Lifespan | 1-2 years | 10+ years |

High-pressure fog creates 5-15 micron droplets that evaporate before hitting surfaces - no wet walls, no contamination vectors.

| Specification | Requirement |
|---------------|-------------|
| Type | High-pressure fog (40-70 bar / 600-1000 PSI) |
| Droplet size | 5-15 microns |
| Flow rate | 0.5-1 L/min |
| Nozzles | 4-6 anti-drip stainless steel |
| Control | On/off (relay to pump) |
| Power | 240V |
| Water treatment | 5μm filter + UV sterilization |

**Recommended System: Mistify M-100**

| Specification | Value |
|---------------|-------|
| Model | M-100 |
| Price | $1,875 AUD |
| Nozzles included | 20 (use 4-6 for 9m² room) |
| Pressure | 40-70 bar |
| Flow rate | 1 L/min |
| Power | 180W |
| Control | Phone app + relay trigger |
| Noise | 55 dB |

**Alternative Options (Australia):**

| System | Supplier | Price | Notes |
|--------|----------|-------|-------|
| Mistify M-050 | Mistify | $1,495 | 14 nozzles, 0.5 L/min - minimum viable |
| Mistify M-100 | Mistify | $1,875 | 20 nozzles, recommended |
| MistKing Advanced | Aquatic Supplies AU | ~$700 | Mid-pressure (125 PSI), smaller droplets |
| Custom build | Various | ~$1,500 | DIY with AR pump + Irribiz nozzles |

**Australian Suppliers:**
- [Mistify](https://mistify.com.au/) - Complete high-pressure fog systems
- [Mistafog](https://mistafog.com.au/) - Custom commercial systems, mushroom farm experience
- [CoolMist Systems](https://www.coolmist.com.au/) - Greenhouse fog systems
- [Aquatic Supplies Australia](https://www.aquaticsupplies.com.au/) - MistKing systems

**Water Treatment (Required):**

| Component | Supplier | Price (est) |
|-----------|----------|-------------|
| 5μm Sediment Filter | Clarence Water Filters | ~$50 |
| UV Sterilizer (12LPM, 240V) | Shield Water Filter | ~$250 |
| Float valve + tank fittings | Bunnings/plumbing | ~$50 |

**Australian Water Treatment Suppliers:**
- [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) - Filters and UV
- [Shield Water Filter](https://shieldwaterfilter.com.au/) - UV sterilizers
- [Water Filtration Solutions](https://waterfiltrationsolutions.com.au/) - Complete systems

**Installation Notes:**
- Mount nozzles on ceiling pointing down or at 45° angle toward walls
- Space nozzles 1-1.5m apart for even coverage
- Install UV sterilizer inline before pump inlet
- Use 5μm filter before UV (sediment blocks UV rays)
- Anti-drip nozzles prevent dripping when pump stops
- Connect pump power to Omni C20 output UO05 via RL12 relay (12VDC output drives RL12 coil, RL12 switches 240V to pump)

**Integration with Omni C20:**
```
Humidity Sensor (UI03) → PID Controller → Relay Output (UO05) → Fog Pump Power
                                ↓
                         Setpoint: 90% RH
                         Deadband: ±3%
                         On < 87%, Off > 93%
```

#### LED Grow Lights

| Specification | Requirement |
|---------------|-------------|
| Type | Full spectrum LED |
| Dimming | 0-10V input |
| Coverage | 9 m² room |
| Power | 150-300W total |
| Spectrum | 380-780nm (ePAR) |

**Recommended Products (Australia):**

| Product | Supplier | Power | Price (est) |
|---------|----------|-------|-------------|
| LUMii Switch Blade 150W | Hydro Experts | 150W | ~$200-300 |
| Mars Hydro SP Series | Mars Hydro AU | 150W | ~$200-250 |
| HLG 300L | Quick Bloom Lights | 300W | ~$500-700 |

**Note:** Not all LED grow lights have 0-10V dimming. Check specifications or use relay for on/off only.

**Australian Suppliers:**
- [Quick Bloom Lights](https://www.quickbloomlights.com.au/) - HLG lights
- [Mars Hydro AU](https://marshydroau.com/) - Mars Hydro lights
- [Hydro Experts](https://www.hydroexperts.com.au/) - Various brands

#### Backdraft Dampers

Three needed: fresh-air intake, supply and exhaust (the intake one replaced the motorised damper in Dec 2026).

| Specification | Requirement |
|---------------|-------------|
| Size | 150mm (6") |
| Type | Spring-loaded butterfly |
| Material | Galvanized steel body, aluminum flaps |
| Mounting | Inline duct insertion |
| Orientation | Horizontal or vertical |

**Recommended Products (Australia):**

| Product | Supplier | Type | Price (est) |
|---------|----------|------|-------------|
| Fantech RSK150 | Rexel, CNW | Spring-loaded | ~$40-60 |
| Fantech SJK150 | Isupply Electrical | Gravity (low resistance) | ~$50-70 |
| AC Infinity 150mm | Quick Bloom Lights | Spring-loaded | ~$30-50 |
| Pacific Air 150mm | Pacific Air | Spring-loaded | ~$40-50 |

**Australian Suppliers:**
- [Rexel Australia](https://www.rexel.com.au/) - Fantech RSK150
- [CNW Electrical](https://shop.cnw.com.au/) - Fantech dampers
- [Quick Bloom Lights](https://www.quickbloomlights.com.au/) - AC Infinity dampers
- [Pacific Air](https://www.pacificair.com.au/) - Backdraft dampers
- [Hydro Experts](https://www.hydroexperts.com.au/) - Inline dampers

**Installation Notes:**
- Install with arrow pointing in direction of airflow
- Supply duct: arrow pointing toward fruiting room
- Exhaust duct: arrow pointing toward outside
- Ensure airtight seal with foil tape or mastic
- Position after fan (exhaust) or before fan (supply) for best effect

#### Coolroom Refrigeration System

> **Updated Dec 2026 (one-mode design):** the cooling unit holds the pre-con room at about 14 °C (oyster) or 12 °C (lion's mane). In the wet season that takes about 1.1-2.0 kW for oyster and 1.3-2.4 kW for a full room of lion's mane, mostly drying the incoming air. The Kirby BA9 (~0.7-1.0 kW) below is too small: size for **about 2.5 kW (oyster) to 3.5 kW (margin for lion's mane)**, either a coolroom unit or a wall split with a CoolBot. See [cooling_unit_contractor_brief.md](./cooling_unit_contractor_brief.md).

Dedicated coolroom split system for temperature control in the pre-conditioning room. The condensing unit mounts on an outside brick wall about 3 m from the pre-con room; the evaporator mounts inside the pre-con room. A standalone coolroom controller (Carel/Dixell) manages the refrigeration cycle independently.

| Specification | Requirement |
|---------------|-------------|
| Type | Split coolroom system (condensing unit + evaporator) |
| Capacity | 0.5-1.0 kW cooling at 15°C room / 35°C ambient |
| Max ambient rating | 45°C minimum (critical for Darwin) |
| Refrigerant | R134a |
| Designed for | 24/7 continuous operation |
| Control | Standalone coolroom controller at a fixed setpoint; Omni monitors only (UI04, UI09) |
| Compressor type | Hermetic reciprocating (fixed speed) |

**Recommended System: Kirby BA9MHYB1 Condensing Unit + Matched Evaporator**

| Specification | Value |
|---------------|-------|
| Model | Kirby BA9MHYB1 (condensing unit) |
| Compressor | 1/4 HP hermetic reciprocating |
| Refrigerant | R134a |
| Max ambient | 45°C |
| Cooling capacity | ~700-1,000W at 15°C room / 35°C ambient |
| Power draw | 410W |
| Current | 2.6A (standard 10A circuit) |
| Outdoor noise | 38.5 dB LpA (quieter than a household fridge) |
| Condensing unit dimensions | 330W × 470D × 276H mm |
| Condensing unit weight | 18 kg |
| Connections | 3/8" suction, 1/4" liquid |
| Matched evaporator | Kirby KMA021 or KMT021 (selected by refrigeration tech) |
| Coolroom controller | Carel IR33 or Dixell XR06CX (~$80-150 AUD) |
| Price (condensing unit) | ~$940 AUD |
| Price (evaporator) | ~$400-600 AUD |
| Installation (by licensed tech) | ~$800-1,500 AUD |
| **Total installed** | **~$2,400-3,400 AUD** |

**Why Coolroom Refrigeration (Not Residential Split AC)?**
- Designed for 24/7 continuous operation (residential ACs are not)
- 15°C is trivially easy for a unit designed for 0-4°C
- Low temperature differential (TD) evaporator strips less humidity from air
- Built-in defrost cycles and compressor protection
- 10-15+ year lifespan at this light duty cycle
- Residential split ACs struggle below 16°C and risk evaporator icing
- 38.5 dB outdoor noise is quieter than a residential split (46-48 dB)

**Why Kirby?**
- Australian-made (Heatcraft Australia, part of Lennox International)
- Every refrigeration tech in Australia knows Kirby
- Parts stocked at Actrol Darwin (108 Reichardt Road, Winnellie)
- 45°C ambient rated — designed for Australian tropics
- Proven reliability — thousands running in Darwin right now

**Alternative Option: Zanotti MSP121T Split System**

| Specification | Value |
|---------------|-------|
| Type | Pre-packaged split coolroom system |
| Compressor | L'Unite Hermetique, 5/8 HP |
| Capacity | ~1,230W at 32°C ambient / +5°C room |
| Max ambient | 45°C |
| Pre-charged piping | 2.5m quick-connect (included) |
| Price (installed) | ~$3,100-4,500 AUD |
| Distributor | Bromic Refrigeration (Australia) |

The Zanotti is a higher-quality pre-packaged system but less common in Darwin. Parts come from Bromic (Melbourne/Sydney), not local Actrol stock.

**Noise Reference:**
- 38.5 dB = quiet whisper / rural background
- 46-48 dB = quiet library / light rain (residential split AC)
- 55-65 dB = normal conversation / standard coolroom unit

**Installation Notes:**
- Outdoor (condensing) unit mounts on the outside of a brick wall about 3 m from the pre-con room, on anti-vibration pads
- Evaporator mounts inside the pre-con room on its outer wall (opposite the shared wall)
- Copper pipes run ~3 m from the evaporator to the outdoor unit, through the pre-con panel and a core-drilled hole in the brick wall
- Seal penetrations to prevent insect/humidity ingress
- Condensate drain from evaporator to outside — the water forms on the evaporator coil **inside** the pre-con room (up to ~1.6 L/hr at peak ventilation, ~13 L/day typical in the wet season). The outdoor unit stays dry in cooling mode.
  - **Decision (Dec 2026):** no floor drain in the pre-con room, and the fruiting room floor drain is **not** used. The condensate line runs ~3 m alongside the copper pipes and out through the brick wall, with a continuous fall of at least 1:100 and access for flushing. If that fall isn't possible, fit a mini condensate pump.
- Coolroom controller mounts inside pre-con room or in controller enclosure
- Installation requires licensed refrigeration technician (ARCtick RHL for R134a)

**Darwin Refrigeration Technicians:**
- [CTM Refrigeration](https://www.ctmdarwin.com.au/) - Coolroom specialists since 1980
- [SJS Refrigeration](https://www.sjsrefrigeration.com) - 15 years commercial experience
- [Pro Cool NT](https://www.procoolnt.com.au/) - Commercial refrigeration
- [Baldwin Group NT](https://www.baldwingroupnt.com.au/) - Full refrigeration services

**Parts Supply:**
- [Actrol Darwin](https://www.actrol.com.au/) - 108 Reichardt Road, Winnellie NT — (08) 8935 2110
- Stocks Kirby condensing units, evaporators, Carel/Dixell controllers, copper, R134a

**Integration with Omni C20:**
```
COOLROOM CONTROLLER (independent):
  Own temp probe (pre-con room) → Compressor on/off
                                → Defrost management
                                → Safety cutouts (high/low pressure)
  Setpoint: 15°C, Differential: 2°C

OMNI C20 (supervisor):
  UI04 (pre-con temp) → Monitor + Alarm
  UI09 (coolroom alarm relay) → Fault detection → Alarm beacon (UO08)
  No output to the unit: it runs on its own thermostat.
  Alarm if: pre-con temp out of range, unit fault, pre-con door open > 5 min.
  Isolator switch beside the unit for servicing.
```

#### Fog Pump Location (Inside the Pre-Con Room)

**Decision (Dec 2026):** the Mistify fog pump, 100L tank, sediment filter and UV sterilizer sit **inside the pre-conditioning room**. The 4.0 m³ room has space for them (the earlier 2.0 m³ design did not). A high-pressure line runs from the pump through the shared wall to the fog nozzles in the fruiting room ceiling.

**Why inside the pre-con room?**

| Factor | Rationale |
|--------|-----------|
| Room size | 4.0 m³ leaves floor space beside the air path for the tank, filter, UV and pump |
| Short HP line | Pump is one wall away from the fruiting room: short high-pressure run, easy to inspect |
| Clean, cool water | Tank sits in a 15-17°C filtered room: cooler water, less biofilm growth than a warm under-house tank |
| Protection | Inside an insulated, filtered room: no dust, insects or weather |
| Noise | 55 dB pump is enclosed by 100mm insulated panels |

**Trade-offs to manage:**
- **Pump heat:** 180W while running, at ~10-20% duty ≈ 20-40W average added to the pre-con cooling load (small next to the ~0.4-2 kW fresh-air load).
- **Keep the air path clear:** tank and pump go against the walls, away from the intake filter → evaporator → supply duct path.
- **Water and electrics together:** IP65 outlet mounted high, drip loop on the pump cable, RCD-protected circuit.
- **Overflow:** the tank is on the floor, so its overflow can't reach the high condensate line by gravity. Run a separate low-level overflow line outside, or into a condensate pump (no floor drain in the pre-con room).
- **Access:** opening the pre-con door for tank and filter checks lets warm air in briefly; the door interlock alarm (> 5 min) covers longer visits.

**Fog System Layout:**

```
  PRE-CONDITIONING ROOM (4 m³, 15-17°C)                      FRUITING ROOM

  Mains water in (piped from the building supply)
       │
  [Isolation Valve]
       │
  [Float Valve] ──► [100L Tank] ── overflow ──► condensate line ──► outside
                          │
                     [5μm Filter]
                          │
                     [UV Sterilizer]
                          │
                     [Fog Pump] (wall-mounted, 180W)
                          │
                     HP line ── up the wall ── through shared wall ──► ceiling nozzles
                                                                       (4-6 anti-drip stainless)
```

**Control:** Humidity sensor (UI03, fruiting room) → Omni C20 → UO05 → RL12 relay → 240V to fog pump. On below 87% RH, off above 93% RH.

**Installation Notes:**
- Wall-mount pump above tank for gravity drain-back
- Vibration pads under pump recommended (~$20)
- HP line runs up the pre-con wall and through the shared wall at ceiling height
- Keep pump, filter and UV lamp reachable from the pre-con door
- Connect pump power to Omni relay output (UO05) via RL12 relay

#### Ducting Materials

**Critical:** Galvanized steel corrodes within 2 years in high-humidity exhaust applications. Use corrosion-resistant materials.

| Duct | Type | Material | Why |
|------|------|----------|-----|
| **Supply** | Insulated flexible (R0.6-R1.0) | Foil + glass wool insulation | Prevents condensation, easy routing |
| **Exhaust** | Semi-rigid aluminium | 0.89mm aluminium | Corrosion resistant, smooth interior, cleanable |

**Duct Type Comparison:**

| Type | Airflow | Humidity Resistance | Cleanability | Price (150mm) |
|------|---------|---------------------|--------------|---------------|
| Semi-rigid aluminium | Good (smooth) | Excellent | Good | ~$48/3m |
| Insulated flexible | Moderate | Good | Poor (ribbed) | ~$59-89/6m |
| Galvanized spiral | Excellent | **Poor (corrodes)** | Excellent | ~$50-80/3m |
| PVC rigid | Good | Excellent | Good | ~$30-50/3m |

**Supply Duct - Insulated Flexible (R0.6 minimum):**

| Specification | Value |
|---------------|-------|
| Diameter | 150mm internal |
| Insulation | R0.6 to R1.0 |
| Temperature range | -10°C to +80°C |
| Length needed | 0.5-1m (through shared wall) |

Why insulated: Cold air (15°C) passing through warmer environment causes condensation on uninsulated duct. R0.6 is sufficient for short runs.

**Exhaust Duct - Semi-Rigid Aluminium:**

| Specification | Value |
|---------------|-------|
| Diameter | 150mm |
| Material thickness | 0.89mm aluminium |
| Temperature range | -70°C to +220°C |
| Standards | AS1668.1, AS1530.3 (4-Zero fire rated) |
| Length needed | 1-2m (to external wall) |

Why aluminium:
- Won't corrode in 85-95% RH exhaust air
- Smooth interior minimizes spore buildup
- Easy to wipe clean during maintenance
- Self-supporting with minimal sag

**Australian Suppliers:**

| Product | Supplier | Price | Notes |
|---------|----------|-------|-------|
| Insulated duct R0.6 (6m) | Pure Ventilation | $59 | Cut to length |
| Insulated duct R1.0 (6m) | Universal Fans | $69 | Higher R-value |
| Semi-rigid aluminium (3m) | Mitre 10 (Deflecto) | $48 | AS1668.1 compliant |
| Semi-rigid aluminium (3m) | Bunnings | ~$45 | In-store |

**Installation Notes:**
- Pull insulated flex tight to minimize turbulence
- Secure with metal clamps (not cable ties)
- Seal joints with aluminium tape (not duct tape)
- Slope exhaust duct slightly toward exit (drainage)
- Support semi-rigid duct every 1m to prevent sag

#### Fresh Air Intake Filtration

Prevents contamination from outside air entering the pre-conditioning room.

| Specification | Requirement |
|---------------|-------------|
| Filter stages | 3-stage (mesh + G4 + F7) |
| Insect mesh | Stainless steel, removable |
| Pre-filter | G4 pleated panel (>10um) |
| Fine filter | F7 pocket/bag (>1um, 80-90% mold spores) |
| Housing | Galvanized or plastic, accessible for changes |

**Filter Path:**
```
Outside Air -> [Insect Mesh] -> [G4 Pre-filter] -> [F7 Fine Filter] -> Pre-con Room
                  Clean            Replace            Replace
                  monthly          3-6 months         6-12 months
```

**Why F7 not HEPA?**
- HEPA creates excessive pressure drop for EC fans
- F7 captures 80-90% of mold spores (sufficient for mushroom cultivation)
- Lower cost, easier to source replacements

**Australian Suppliers:**
- [Camfil Australia](https://www.camfil.com/en-au/) - Commercial air filters
- [FilterFab](https://www.filterfab.com.au/) - Filter housings and media
- [Air Filter Factory](https://www.airfilterfactory.com.au/) - G4/F7 filters

#### Water Supply System

Auto-fill reservoir for the high-pressure fog system.

**Water Path:**
```
Mains -> [Isolation Valve] -> [Float Valve] -> [100L Tank] -> [5um Filter] -> [UV] -> Fog Pump
               |                    |               |
          Manual shutoff       Auto-fill      Food-grade
                               maintains      polyethylene
                               level
```

| Component | Specification |
|-----------|---------------|
| Tank | 100L food-grade polyethylene |
| Float valve | 1/2" brass, adjustable |
| Isolation valve | 1/2" ball valve |
| Overflow | 25mm fitting to floor drain |
| Level indicator | Visual sight tube or clear tank |

**Why a tank (not direct from mains)?**
- Buffers pressure fluctuations
- UV sterilizer needs consistent flow rate
- Visual confirmation of water level
- Easy to add treatment chemicals if needed

**Australian Suppliers:**
- [Bunnings](https://www.bunnings.com.au/) - Tanks, valves, fittings
- [Irrigation Warehouse](https://www.irrigationwarehouse.com.au/) - Float valves
- [Reece Plumbing](https://www.reece.com.au/) - Commercial fittings

#### Emergency Manual Overrides

Backup controls if the Omni controller fails.

| Override | Type | Function |
|----------|------|----------|
| Fan override | 3-position switch (OFF/AUTO/ON) | Force ventilation |
| Fog override | 3-position switch (OFF/AUTO/ON) | Emergency humidity |
| Coolroom override | 3-position switch (OFF/AUTO/ON) | Prevent overheating |
| Main isolator | Emergency stop (red mushroom) | Kill all systems |

**Wiring Concept:**
```
Omni Relay ----+
               |----[3-pos Switch]---- Load (Fan/Pump/AC)
Manual 240V ---+    OFF/AUTO/ON
```

**Location:** Mount override panel near door entry, outside high-humidity zone, at eye level.

#### Electrical Safety

Requirements for high-humidity environment (AS/NZS 3000 compliance).

| Requirement | Specification |
|-------------|---------------|
| RCD protection | 30mA on all circuits |
| Outlets/switches | IP65 minimum (dust-tight, water jet resistant) |
| Controller enclosure | IP65 with ventilation, mounted high |
| Junction boxes | IP65, sealed cable glands |
| Cable glands | IP68 rated |
| GPO height | Minimum 1.2m from floor |
| Labeling | All circuits clearly labeled |

**Australian Standards:**
- AS/NZS 3000 (Wiring Rules) - RCD protection required in wet areas
- AS/NZS 3012 - Electrical installations on construction sites

**Australian Suppliers:**
- [Clipsal](https://www.clipsal.com/) - IP65 outlets and switches
- [NHP](https://www.nhp.com.au/) - Industrial enclosures
- [RS Components](https://au.rs-online.com/) - IP68 cable glands

#### Remote Alerts and Power Backup

A flashing beacon only helps if someone is standing next to it. As a solo operator, alarms must reach the phone, and the system must survive Darwin storm and cyclone-season power cuts.

**1. Independent 4G alarm dialler (recommended)**

A small battery-backed 4G alarm unit that sends SMS or calls, working even if the C20, the internet or mains power fails.

| Input to the dialler | Purpose |
|----------------------|---------|
| C20 alarm output (UO08, wired in parallel with the beacon) | Every C20 alarm reaches the phone |
| Mains power-fail (built into most units) | Power cut alert |
| Its own temperature probe in the fruiting room | Backup alarm if the C20 itself has failed |

- Cost: ~$300-600 AUD plus a prepaid SIM.
- Test monthly by tripping one alarm.

**2. C20 network alerts (confirm with Innotech)**

The Omni C20 has Ethernet and a web interface. Ask at the Innotech training whether it can send email or push alerts directly, and how to view it remotely (VPN-capable router or vendor remote access). Treat this as a second channel, not a replacement for the independent dialler.

**3. UPS for the controls**

| Item | Detail |
|------|--------|
| What it powers | C20, 24V supply, sensors, router/modem, 4G dialler |
| Load | ~30-60W → several hours on a 1000VA line-interactive UPS |
| Not on the UPS | Fans, cooling unit, fog pump (too much power) |
| Power-fail signal | UPS "on battery" dry contact → **UI10** on the C20 → alarm and logged outage times |

**4. Generator inlet for long outages**

- Electrician fits a generator inlet and changeover switch for the farm circuits.
- A 2-3 kVA inverter generator runs the cooling unit (~1 kW), fans and fog pump.

**What happens in a power cut**

| Time without power | What happens | Action |
|--------------------|--------------|--------|
| 0-30 min | Fans stop; CO2 rises ~1,000-2,000 ppm/hr at medium load | Nothing: the UPS keeps monitoring and alerts arrive |
| 30-60 min | CO2 passes 1,500-2,000 ppm; caps start to deform | Open the fruiting room and pre-con doors for passive air, or start the generator |
| Several hours | Room warms slowly towards outside temperature (high thermal mass of bags) | Generator. Pink and grey oyster tolerate warmth; lion's mane may abort |

#### Spore Management

Oyster mushroom spores are respiratory irritants and colonize damp surfaces aggressively.

| Area | Management Strategy |
|------|---------------------|
| Exhaust duct | Smooth galvanized or PVC (easy to wipe clean) |
| Exhaust termination | Point downward, away from intake (min 3m separation) |
| Wall/ceiling surfaces | Wipe monthly with diluted bleach or H2O2 |
| Between batches | Full sanitization (fog with H2O2 or Virkon) |
| Personal protection | P2/N95 mask during heavy harvests |
| Work clothes | Dedicated clothing, wash separately |

**Sanitization Products:**
- Hydrogen peroxide 3-6% (food-safe)
- Virkon S (broad spectrum disinfectant)
- Sodium hypochlorite (bleach) diluted 1:10

#### Workflow Considerations

Optimized for stainless steel racks on castors.

| Consideration | Recommendation |
|---------------|----------------|
| Floor surface | Sealed, smooth concrete (no catching wheels) |
| Door threshold | Flush or ramped entry (no lip) |
| Turning space | Minimum 1.5m clear for rack rotation |
| Rack spacing | 300-400mm between racks for airflow |
| Parking positions | Mark floor with tape for consistent placement |
| Wheel locks | Engage during fruiting cycle |
| Cleaning access | Racks fully removable for room sanitization |

**Rack Specifications:**

| Spec | Requirement |
|------|-------------|
| Material | 304 stainless steel |
| Shelves | 4-5 tiers, ventilated/mesh |
| Load capacity | 150kg+ total |
| Castors | 100mm, 2 locking |
| Width | To fit door with 50mm clearance each side |

**Australian Suppliers:**
- [Mantova](https://www.mantova.com.au/) - Commercial kitchen racks
- [StoreSafe](https://www.storesafe.com.au/) - Industrial shelving
- [Vogue Australia](https://www.vogueaustralia.com.au/) - Stainless steel racks

---

## Wiring Diagram

### Controller Connections

```
                    ┌─────────────────────────────────────────┐
                    │         INNOTECH OMNI C20               │
                    │                                         │
   SENSORS          │  INPUTS                    OUTPUTS      │        ACTUATORS
                    │                                         │
┌─────────────┐     │                                         │     ┌─────────────┐
│ CO2 Sensor  │────►│ UI01 (4-20mA)     UO01 (0-10V) │────►│ Exhaust Fan │
│ 4-20mA      │     │                                         │     │ EC 0-10V    │
└─────────────┘     │                                         │     └─────────────┘
                    │                                         │
┌─────────────┐     │                                         │     ┌─────────────┐
│ Temp/RH     │────►│ UI02 (4-20mA)     UO02 (0-10V) │────►│ Supply Fan  │
│ Sensor      │────►│ UI03 (4-20mA)                           │     │ EC 0-10V    │
└─────────────┘     │                                         │     │ (in-duct)   │
                    │                                         │     └─────────────┘
                    │                                         │
┌─────────────┐     │                                         │     ┌─────────────┐
│ Pre-con     │────►│ UI04 (4-20mA)                           │
│ Temp        │     │                                         │
└─────────────┘     │                                         │
                    │                                         │
┌─────────────┐     │                                         │     ┌─────────────┐
│ Leak Float  │────►│ UI12 (DI)                               │
└─────────────┘     │                                         │     └─────────────┘
                    │                                         │
┌─────────────┐     │                                         │     ┌─────────────────────┐
│ Door Switch │────►│ UI06 (DI)         UO05 (12V) │──►[RL12]──►│ Fog Pump (240V)  │
│ NC Contact  │     │                                         │     └─────────────────────┘
└─────────────┘     │                                         │
                    │                                         │
┌─────────────┐     │                                         │
│ Pre-con     │────►│ UI07 (DI)                               │
│ Door Switch │     │                                         │
└─────────────┘     │                                         │
                    │                                         │
┌─────────────┐     │                                         │     ┌─────────────────────┐
│ Humidifier  │────►│ UI08 (DI)         UO07 (12V) │──►[RL12]──►│ Lights (240V)    │
│ Low Water   │     │                                         │     └─────────────────────┘
└─────────────┘     │                                         │
                    │                                         │     ┌─────────────────────┐
┌─────────────┐     │                                         │     │ Alarm Beacon         │
│ Coolroom    │────►│ UI09 (DI)         UO08 (12V) │──►[RL12]──►│ (24V)            │
│ Alarm Relay │     │                                         │     └─────────────────────┘
└─────────────┘     │                                         │
                    │                                         │
                    │  Not shown: UI10 UPS, UI11 fan faults,  │
                    │  UO07 lights, UO09 recirculation fan    │
                    │  [RL12] = Innotech Omni RL12 relay      │
                    │          (DIN rail, 3A @ 230VAC)         │
                    │                                         │
                    │  ETHERNET ◄────────────────────────────►│ PC/Monitoring
                    │                                         │
                    │  POWER: 24VAC/DC                        │
                    └─────────────────────────────────────────┘

COOLROOM CONTROLLER (Carel IR33 / Dixell XR06CX) — independent system:
  ┌───────────────────────────────────────────────────┐
  │  Power: own 240V circuit + lockable isolator      │
  │  Temp probe: NTC in pre-con room                   │
  │  Output 1: Compressor contactor (240V)             │
  │  Output 2: Evaporator fan                          │
  │  Output 3: Defrost heater (if electric defrost)    │
  │  Alarm relay: → Omni UI09 (fault notification)     │
  │  Inputs: High pressure switch, Low pressure switch │
  └───────────────────────────────────────────────────┘
```

### Power Distribution

```
┌─────────────────────────────────────────────────────────────────┐
│                    MAIN DISTRIBUTION BOARD                       │
│                                                                  │
│  240V 10A ──► Exhaust Fan (EC)                                  │
│  240V 10A ──► Supply Fan (EC)                                   │
│  240V 10A ──► Coolroom Controller → Compressor + Evap Fan        │
│  240V 10A ──► Humidifier                                        │
│  240V 10A ──► LED Lights                                        │
│  240V 10A ──► 24V Power Supply (for controller & sensors)       │
│                    │                                             │
│                    ▼                                             │
│              ┌──────────┐                                        │
│              │ 24VDC PSU│                                        │
│              │ 5A       │                                        │
│              └────┬─────┘                                        │
│                   │                                              │
│                   ├──► Omni C20 Controller                       │
│                   ├──► CO2 Sensor                                │
│                   ├──► Temp/RH Sensors                           │
│                   └──► Door Switches                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Bill of Materials

### Controller & Infrastructure

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Innotech Omni C20 | 1 | $3,500 | $3,500 |
| Focus Software License | 1 | Incl. training | - |
| Training (2 days) | 1 | Incl. with purchase | - |
| 24V Power Supply 5A | 1 | $80 | $80 |
| DIN Rail Enclosure | 1 | $150 | $150 |
| **Subtotal** | | | **$3,730** |

### Sensors

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| CO2 Sensor (NDIR, 4-20mA) | 1 | $400 | $400 |
| Temp/RH Sensor (BAPI) | 2 | $300 | $600 |
| Door Switch (NC) | 2 | $20 | $40 |
| Leak / drain overflow float switch (UI12) | 1 | $40 | $40 |
| Wi-Fi temp/RH sensors (shed, incubation room; standalone) | 2 | $80 | $160 |
| **Subtotal** | | | **$1,240** |

### Actuators

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| EC Fan 150mm (Exhaust) | 1 | $350 | $350 |
| EC Fan 150mm (Supply) | 1 | $350 | $350 |
| Backdraft flap 150mm (intake, supply, exhaust) | 3 | $50 | $150 |
| LED Grow Light | 1 | $300 | $300 |
| EC Fan 150mm (Recirculation, IP55/H2) | 1 | $350 | $350 |
| Fabric air sock 150-200mm (ceiling length) | 1 | $250 | $250 |
| 200mm Y-junction (150mm branch) + room-air grille + closed-cell insulation | 1 | $120 | $120 |
| **Subtotal** | | | **$1,870** |

### Humidification System

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Mistify M-100 Fog System | 1 | $1,875 | $1,875 |
| 5μm Sediment Filter | 1 | $50 | $50 |
| UV Sterilizer (12LPM, 240V) | 1 | $250 | $250 |
| Float valve + tank fittings | 1 | $50 | $50 |
| **Subtotal** | | | **$2,225** |

### Wiring & Accessories

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Shielded cable (4-20mA) | 50m | $3/m | $150 |
| Control cable (0-10V) | 30m | $2/m | $60 |
| Innotech Omni RL12 relay (DIN rail, 250VAC/3A) | 4 | $40 | $160 |
| Cable glands, terminals | 1 lot | $100 | $100 |
| **Subtotal** | | | **$470** |

### Ducting

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Insulated flex duct R0.6 150mm (6m) | 1 | $59 | $59 |
| Semi-rigid aluminium 150mm (3m) | 1 | $48 | $48 |
| Metal clamps 150mm | 4 | $5 | $20 |
| Aluminium tape | 1 | $15 | $15 |
| Wall flanges/grilles | 2 | $20 | $40 |
| **Subtotal** | | | **$182** |

### Infrastructure & Safety

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Intake filter housing + G4/F7 | 1 | $200 | $200 |
| Water tank 100L + float valve | 1 | $100 | $100 |
| Overflow fitting + drain line | 1 | $30 | $30 |
| Manual override panel (3x switches) | 1 | $150 | $150 |
| IP65 controller enclosure | 1 | $180 | $180 |
| IP65 outlets (x4) | 4 | $40 | $160 |
| IP68 cable glands (pack) | 1 | $50 | $50 |
| **Subtotal** | | | **$870** |

### Coolroom Refrigeration System

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Kirby BA9MHYB1 condensing unit (1/4 HP, R134a) | 1 | $940 | $940 |
| Kirby matched evaporator (KMA021 or KMT021) | 1 | $500 | $500 |
| Coolroom controller (Carel IR33 or Dixell XR06CX) | 1 | $120 | $120 |
| NTC temperature probe (for coolroom controller) | 1 | $30 | $30 |
| Copper piping, fittings, refrigerant (R134a) | 1 lot | $250 | $250 |
| Installation by licensed refrigeration tech | 1 | $1,200 | $1,200 |
| Anti-vibration pads (condensing unit) | 1 | $40 | $40 |
| **Subtotal** | | | **$3,080** |

### Fog Pump Installation (Pre-Con Room)

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Vibration isolation pads | 1 | $20 | $20 |
| Wall mounting bracket | 1 | $30 | $30 |
| HP line extension (pump to fruiting room nozzles) | 1 lot | $80 | $80 |
| 240V power run + IP65 outlet (pre-con room) | 1 | $50 | $50 |
| **Subtotal** | | | **$180** |

*Note: Fog pump, tank, filter and UV sterilizer are inside the 4 m³ pre-con room. Tank overflow needs its own low-level line out, or a condensate pump.*

### Alerts & Power Backup

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| 4G alarm dialler with battery + own temp probe | 1 | $400 | $400 |
| UPS 1000VA line-interactive (with dry-contact output) | 1 | $350 | $350 |
| Generator inlet + changeover switch (installed by electrician) | 1 | $700 | $700 |
| **Subtotal** | | | **$1,450** |

*Generator itself (2-3 kVA inverter) not included.*

### Backup Sensors & Spares

| Item | Qty | Unit Price (AUD) | Total (AUD) |
|------|-----|------------------|-------------|
| Temp/RH Sensor (spare) | 1 | $300 | $300 |
| CO2 Sensor (spare) | 1 | $400 | $400 |
| Door Switch (spare) | 2 | $20 | $40 |
| UV Lamp (spare) | 1 | $80 | $80 |
| Fog nozzles (spare pack) | 1 | $50 | $50 |
| Sediment filter cartridges (3-pack) | 1 | $30 | $30 |
| **Subtotal** | | | **$900** |

### Total Estimated Cost

| Category | Cost (AUD) |
|----------|------------|
| Controller & Infrastructure | $3,730 |
| Sensors | $1,240 |
| Actuators (fans, backdraft flaps, lights, recirculation) | $1,870 |
| Humidification System | $2,225 |
| Wiring & Accessories | $470 |
| Ducting | $182 |
| Infrastructure & Safety | $870 |
| Coolroom Refrigeration System | $3,080 |
| Fog Pump Installation | $180 |
| Backup Sensors & Spares | $900 |
| Alerts & Power Backup | $1,450 |
| **TOTAL** | **$16,197** |
| Contingency (15%) | $2,430 |
| **GRAND TOTAL** | **$18,627** |

*Cooling line still shows the Kirby BA9 — to be updated once the coolroom quote vs split AC decision is made.*

---

## Implementation Steps

### Phase 1: Planning & Procurement (2-4 weeks)

1. Contact Innotech for training schedule and controller purchase
2. Order all sensors and actuators from Australian suppliers
3. Design final wiring layout
4. Prepare mounting locations in fruiting room

### Phase 2: Training (2 days)

1. Complete Innotech Focus software training
2. Obtain software license
3. Practice with example configurations

### Phase 3: Installation (1-2 weeks)

1. Install DIN rail enclosure and controller
2. Run cables to sensor locations
3. Mount sensors (CO2, Temp/RH)
4. Install EC fans with 0-10V control cables
5. Install the backdraft flaps (intake, supply, exhaust)
6. Install door switches
7. Connect humidifier relay
8. Connect the coolroom alarm input (UI09); fit a lockable isolator beside the unit

### Phase 4: Programming (1 week)

1. Configure I/O points in Focus software
2. Build control logic (CO2 → fans, etc.)
3. Set up PID loops for temperature and humidity
4. Create lighting schedule
5. Program door interlock logic
6. Configure alarms

### Phase 5: Commissioning (1 week)

1. Upload configuration to controller
2. Verify all sensors read correctly
3. Test each output individually
4. Tune PID loops (temperature, humidity)
5. Test door interlock
6. Test alarm conditions
7. Monitor for 48-72 hours under load

### Phase 6: Documentation & Handover

1. Document final configuration
2. Back up Focus project file
3. Create operator guide
4. Establish maintenance schedule

---

## Maintenance Schedule

| Task | Frequency |
|------|-----------|
| Check sensor readings vs portable meter | Weekly |
| Check fog nozzles for clogs | Weekly |
| Check water tank level and float valve | Weekly |
| Check fog pump operation | Weekly |
| Clean insect mesh on intake | Monthly |
| Clean CO2 sensor | Monthly |
| Check door switch operation | Monthly |
| Backup controller configuration | Monthly |
| Test 4G alarm dialler (trip one alarm) and UPS battery | Monthly |
| Wipe walls/ceiling (spore management) | Monthly |
| Clean recirculation fan blades + return grille | Monthly |
| Wash or replace fabric air sock | Every 1-3 months (or between crops) |
| Inspect exhaust duct interior (spores) | Monthly |
| Clean coolroom evaporator coils | Monthly |
| Replace G4 pre-filter | 3-6 months |
| Check fan bearings/clean | 6 months |
| Coolroom professional service (condenser clean, refrigerant check) | 6-12 months |
| Replace F7 fine filter | 6-12 months |
| Replace UV lamp | 12 months |
| Calibrate CO2 sensor | Annually |
| Full room sanitization | Between batches |
| Replace humidity sensor element | 2-3 years |

---

## Troubleshooting

| Symptom | Possible Cause | Solution |
|---------|---------------|----------|
| CO2 reading stuck at 0 | Sensor fault, wiring | Check 4-20mA loop, power |
| Fans not responding | 0-10V cable, EC board | Check voltage at fan, wiring |
| Humidity won't reach setpoint | Humidifier fault, airflow too high | Check water level, reduce exhaust |
| Temperature swings | Coolroom controller differential too wide, defrost cycle | Adjust coolroom controller differential, check defrost settings |
| Door interlock not working | Switch gap, wiring | Adjust magnet distance, check NC contact |

---

## References

- [Innotech Omni BEMS Platform](https://innotech.com/Products/Digital/Omni-BEMS-Platform.aspx)
- [Sno-Valley Mushrooms FungusBot](https://www.snovalleymushrooms.com/general-6) - Omni controller for mushroom farms
- [Open Support NZ](https://www.youtube.com/watch?v=-zPPu4fNCPM) - Video walkthrough of Omni in mushroom farm
- [ESIS Australia - Vaisala Sensors](https://www.esis.com.au/)
- [Fantech Australia - EC Fans](https://www.fantech.com.au/)
- [Control Store Australia - Actuators](https://www.controlstore.com.au/)
