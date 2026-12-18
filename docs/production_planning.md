# Mushroom Production Planning

Production planning documentation for calculating bag quantities, cycle timing, and financials.

> **Dec 2026:** the full flow (liquid culture, grain, steaming, racks, incubation, fruiting, harvest, sales, hours and materials) is now modelled day by day, with every figure a parameter: [production model](./production_model.md) and the [production flow simulator](../tools/flow/index.html). The figures below are the earlier steady-state sums.

## Growing Cycle Overview

The production cycle starts when grain spawn is added to a pasteurized substrate bag and ends when the bag is disposed of after harvesting.

```
[Inoculation] → [Incubation] → [Fruiting Room] → [Harvest Flush 1] → [Harvest Flush 2] → [Dispose]
```

### Cycle Stages

| Stage | Oyster | Lion's Mane | Description |
|-------|--------|-------------|-------------|
| Incubation | 2-3 weeks | 3-4 weeks | Bag colonizes in dark, warm conditions |
| Fruiting | 2-3 weeks | 3-4 weeks | Bag in fruiting room, 2 flushes harvested |
| **Total Cycle** | ~5 weeks | ~7 weeks | From inoculation to disposal |

### Flush Distribution

- **First flush**: ~60-70% of total yield
- **Second flush**: ~30-40% of total yield
- Third flush possible but often not worth the space/time

## Key Variables

### Biological Efficiency (BE)

Yield as a percentage of dry substrate weight.

| Variety | Conservative | Good | Excellent |
|---------|-------------|------|-----------|
| Oyster | 100% | 125% | 150%+ |
| Pink Oyster | 100% | 125% | 150%+ |
| Lion's Mane | 75% | 90% | 100%+ |

**Example**: 1kg dry substrate × 100% BE = 1kg fresh mushrooms

### Substrate Composition

For a typical 5kg hydrated bag:

| Component | Percentage | Weight |
|-----------|------------|--------|
| Water | 70-75% | 3.5-3.75kg |
| Dry substrate | 25-30% | 1.25-1.5kg |

**Dry substrate per bag** = Bag weight × Dry substrate %

Using 25% dry content: 5kg × 0.25 = **1.25kg dry substrate**

## Production Calculations

### Yield Per Bag

```
Yield per bag = Dry substrate weight × Biological Efficiency
```

**Example (Oyster)**:
- Dry substrate: 1.25kg
- BE: 100%
- Yield: 1.25kg × 1.0 = **1.25kg fresh mushrooms**

### Bags Needed Per Week

```
Bags per week = Target weekly output ÷ Yield per bag
```

**Example**: 20kg/week ÷ 1.25kg/bag = **16 bags/week**

### Total Bags in Rotation

```
Bags in rotation = Bags per week × Total cycle length (weeks)
```

**Example**: 16 bags/week × 5 weeks = **80 bags in rotation**

This is the total number of bags in your system at any time (incubation + fruiting combined).

### Bags in Fruiting Room

Not all bags are in the fruiting room at once. The proportion depends on cycle timing:

```
Bags in fruiting = Bags in rotation × (Fruiting weeks ÷ Total cycle weeks)
```

**Example (equal incubation/fruiting)**:
- 80 bags in rotation
- 2.5 weeks fruiting ÷ 5 weeks total = 50%
- Bags in fruiting: 80 × 0.5 = **40 bags**

**Example (longer fruiting)**:
- 80 bags in rotation
- 3 weeks fruiting ÷ 5 weeks total = 60%
- Bags in fruiting: 80 × 0.6 = **48 bags**

## Financial Calculations

### Cost Per Bag

| Cost Item | Oyster | Lion's Mane | Notes |
|-----------|--------|-------------|-------|
| Substrate | $2.50 | $3.00 | Straw/sawdust/supplements |
| Spawn | $1.50 | $2.00 | Grain spawn allocation |
| Bag & filter | $0.80 | $0.80 | Autoclavable grow bag |
| Labor | $1.00 | $1.50 | Time value |
| Utilities | $0.50 | $1.00 | Power, water, cooling |
| **Total** | **$6.30** | **$8.30** | Per bag |

Note: Lion's Mane has higher utility costs in Darwin due to cooling requirements (prefers 18-22°C).

### Cost Per Kilogram

```
Cost per kg = Total cost per bag ÷ Yield per bag
```

**Oyster**: $6.30 ÷ 1.25kg = **$5.04/kg**
**Lion's Mane**: $8.30 ÷ 1.0kg = **$8.30/kg**

This is your breakeven price.

### Revenue and Profit

```
Weekly revenue = Target kg × Sale price per kg
Weekly costs = Bags per week × Cost per bag
Weekly profit = Revenue - Costs
Profit margin = Profit ÷ Revenue
```

**Example (Oyster, 20kg/week @ $25/kg)**:
- Revenue: 20 × $25 = $500/week
- Costs: 16 bags × $6.30 = $100.80/week
- Profit: $500 - $100.80 = **$399.20/week**
- Margin: 399.20 ÷ 500 = **79.8%**

### Profit Per Bag

```
Profit per bag = (Sale price × Yield per bag) - Cost per bag
```

**Oyster**: ($25 × 1.25) - $6.30 = **$24.95/bag**

## Space Planning

### Fruiting Room Capacity

For a 3m × 3m room (9 sqm) with 4-tier shelving:

| Parameter | Value |
|-----------|-------|
| Floor space | 9 sqm |
| Bags per sqm (4-tier) | 10-12 bags |
| **Max capacity** | 90-108 bags |

### Space Check

```
Space utilization = Bags in fruiting ÷ Room capacity
```

If utilization exceeds 100%, you need to either:
- Reduce production targets
- Add more shelving tiers
- Expand room size
- Stagger production (not all varieties at full capacity)

## Combined Operation Example

Running both Oyster (20kg/week) and Lion's Mane (10kg/week):

| Metric | Oyster | Lion's Mane | Total |
|--------|--------|-------------|-------|
| Target kg/week | 20 | 10 | 30 |
| Bags/week | 16 | 10 | 26 |
| Bags in rotation | 80 | 70 | 150 |
| Bags in fruiting | 40 | 35 | 75 |
| Weekly profit | $399 | $267 | $666 |
| Monthly profit | $1,729 | $1,156 | $2,885 |

Space check: 75 bags in fruiting ÷ 108 capacity = **69% utilization** ✓

## Climate Control & Pre-Conditioning Room

> **Current design (Dec 2026):** this section is the earlier planning. Where it differs, follow [cooling_ventilation_design.md](./cooling_ventilation_design.md) and [automation_system.md](./automation_system.md): one mode (fresh air only, no return to the pre-con room), a **3.5 kW inverter wall split with a CoolBot** holding the pre-con room at 14 °C (oyster) or 12 °C (lion's mane), gravity backdraft flaps instead of motorised dampers, an insulated Y-junction feeding the recirculation fan and sock, and alarms through Home Assistant.

### Fruiting Room Specifications

| Parameter | Value |
|-----------|-------|
| Dimensions | ~3.0m × 3.0m × 1.95m |
| Volume | 17.6 m³ |
| Floor area | ~9 m² |

### Environmental Requirements

| Parameter | Oyster | Lion's Mane |
|-----------|--------|-------------|
| Temperature | 18-24°C | 18-22°C |
| Humidity | 85-95% | 85-95% |
| CO2 (max) | <1000 ppm | <800 ppm |
| Air velocity | 0.1-0.3 m/s | 0.1-0.3 m/s |

### Airflow Calculation

Airflow is calculated based on **substrate load**, not room volume.

| Method | Airflow Required |
|--------|------------------|
| Single-zone (all blocks fruit together) | 250-300 m³/hr per ton of substrate |
| Mixed-age blocks | 180-220 m³/hr per ton of substrate |

**For this operation:**
- ~75 bags in fruiting at 5kg/bag = 375kg substrate
- Peak airflow needed: 375kg × 0.3 m³/hr/kg = **~110 m³/hr** (65 CFM)

Cross-check with air changes per hour:
- Minimum (6 ACH): 17.6 m³ × 6 = 106 m³/hr
- Maximum (10 ACH): 17.6 m³ × 10 = 176 m³/hr

**Design capacity: 150 m³/hr** (sized for peak demand with headroom)

### Demand-Based Ventilation (Actual Operation)

**Key insight:** Fans don't run at full speed continuously. CO2-based demand ventilation means:
- Fans run at **12% minimum** most of the time (backflow prevention)
- Only ramp up when CO2 exceeds setpoint (~1000 ppm)
- Peak ventilation is brief, not continuous

#### Actual Operating Profile

| Operating Mode | Fan Speed | Airflow | Time % | Trigger |
|----------------|-----------|---------|--------|---------|
| **Baseline** | 12% | ~25-30 m³/hr | 60-70% | Constant (backflow prevention) |
| **Moderate CO2** | 30-50% | ~50-80 m³/hr | 20-25% | CO2 800-1000 ppm |
| **High CO2 spike** | 70-100% | 100-150 m³/hr | 5-15% | CO2 >1000 ppm |

**Weighted average airflow: ~40-55 m³/hr** (not 150 m³/hr continuously)

#### Why This Works

Mushroom CO2 production varies throughout the day and growth cycle:
- **Pin formation:** Low respiration, minimal CO2
- **Active growth:** Moderate respiration, periodic flushing needed
- **Mature fruiting bodies:** Higher respiration, more frequent ventilation
- **Post-harvest:** CO2 drops quickly, fans return to minimum

The controller monitors CO2 continuously and responds proportionally, using only the ventilation actually needed.

### Pre-Conditioning Room Design

The pre-conditioning room provides cold, dry air to the fruiting room. The fruiting room then adds humidity (up to 95%) and exhausts CO2.

#### Sizing Guidelines

Pre-conditioning space is sized based on airflow. With demand-based ventilation, typical airflow is much lower than design maximum.

| Scenario | Airflow | Sizing Approach | Result |
|----------|---------|-----------------|--------|
| **Old assumption** (continuous) | 150 m³/hr | 2-3× per minute | 5-7.5 m³ |
| **Demand-based typical** | 40-55 m³/hr | 2-3× per minute | 1.3-2.8 m³ |
| **With equipment space** | - | AC + filter + clearance | +2 m³ |

#### Pre-Conditioning Room Specification

**Planned dimensions: 2.0m long × 1.2m deep × 2.0m high = 4.8 m³** (not yet built; revised Dec 2026 from 2.0 m³, then from 1.0 m to 1.2 m deep so any 3.5 kW split indoor unit fits the end wall)

| Parameter | Value |
|-----------|-------|
| Dimensions | 2.0m long × 1.2m deep × 2.0m high |
| Volume | 4.8 m³ |
| Insulation | 100mm panels (minimum) |
| Layout | Freestanding inside a building; shares one wall with the fruiting room. Outdoor unit on a brick wall ~3 m away |
| Cooling | **3.5 kW inverter wall split + CoolBot** (decided Dec 2026). Indoor unit inside, outdoor unit on the brick wall |

This room functions as a pure air conditioning plenum. 

**Equipment inside pre-con room:**
- Evaporator (wall-mounted on the outer wall, opposite the shared wall)
- G4/F7 intake filter
- Fog system: 100L tank, 5μm filter, UV sterilizer, fog pump (along the walls, clear of the air path)
- CoolBot room and fin probes
- Temperature probe (controller monitoring)

**Equipment relocated outside pre-con room:**
- Cooling outdoor unit: on a brick wall ~3 m away (copper pipes and condensate line run ~3 m)
- Supply fan — now an in-duct EC fan in the 150mm supply duct (shared wall)

**Why a small plenum works:**
- Low-TD evaporator (5.5°C vs 19°C for residential AC) requires less mixing volume
- Air is conditioned effectively in a single pass across the evaporator
- No bulky equipment inside the room — it's a pure air plenum
- 100mm insulation reduces heat gain (critical for 15°C target with 30°C+ ambient)
- At baseline ventilation (25-30 m³/hr), air dwell time is ~4 minutes — adequate for mixing

#### Energy Savings from Demand-Based Ventilation

| Component | Continuous (old) | Demand-Based | Savings |
|-----------|-----------------|--------------|---------|
| Fan energy | ~25W continuous | ~5W typical | 80% |
| AC load (ventilation) | 1.5kW average | 0.4kW average | 73% |
| Daily fan cost | ~$0.15 | ~$0.03 | $0.12/day |
| Daily AC cost (vent) | ~$4.30 | ~$1.15 | $3.15/day |
| **Annual savings** | - | - | **~$1,200/year** |

#### System Layout

```
[Outside Air 30-35°C]
       ↓
[G4/F7 Filter] ─── Removes dust, mold spores
       ↓
┌─────────────────────────────────────┐
│  PRE-CONDITIONING ROOM (4.8 m³)     │
│  2.0m × 1.2m × 2.0m                 │
│                                     │
│  ┌──────────────┐                   │
│  │  EVAPORATOR  │ ← Kirby BA9      │
│  │  (brick wall)│   coolroom unit   │
│  │  blows ═══►  │   (condenser     │
│  └──────┬───────┘    outside wall)  │
│         │ copper pipe through wall  │
│         │                           │
│    Cold air mixes ═══►              │
│              ═══► ═══►              │
│                       ↓             │
│         [150mm insulated duct] ─────┼──► To fruiting room
│         [In-duct EC supply fan]     │    (shared wall)
└─────────────────────────────────────┘

                         [HP Fog Line] ─── From fog pump (pre-con room)
                              ↓
┌─────────────────────────────────────┐
│     FRUITING ROOM (17.6 m³)        │
│     ~3.0m × 3.0m × 1.95m           │
│                                     │
│  Fog nozzles → 85-95% RH            │
│  CO2 sensor → Triggers fan ramp-up  │
│  Circulation → Even distribution    │
│                                     │
│  [Exhaust EC Fan] ─── 12% baseline  │
│         ↓              +10% offset  │
└─────────┼───────────────────────────┘
          ↓
   [150mm Standard Duct]
          ↓
   [Backdraft Damper]
          ↓
   [Exhaust to Outside]
```

**Airflow path through pre-con room:**
The evaporator mounts on the pre-con room's outer wall, blowing cold air across the full width of the room. The supply duct is on the opposite wall (shared with fruiting room). This forces air to travel the full room width before exiting, ensuring proper mixing and preventing cold discharge air from entering the fruiting room unmixed.

### Fresh Air vs Recirculation

Mixing fresh air with recirculated room air reduces cooling load.

| Growth Phase | Fresh Air % | Recirculated % |
|--------------|-------------|----------------|
| First flush | 60-80% | 20-40% |
| Second flush | 40-50% | 50-60% |

Recirculated air is already at target temperature and humidity, reducing energy costs.

### Equipment Specifications

#### Pre-Conditioning Room

| Component | Specification | Purpose |
|-----------|---------------|---------|
| Split indoor unit | 3.5 kW inverter wall split (inside pre-con room, high on its far end wall) | Cool and dry shed air to 12-14°C |
| Split outdoor unit | On a bracket 2 m up on the brick wall, ~3 m pipe run, coastal coil | Reject heat outside |
| CoolBot Pro | On the split's room sensor + coil fins | Lets the split hold 12-14°C; defrost; Wi-Fi alerts |
| Pre-filter | G4 + F7 (3-stage with insect mesh) | Remove dust, mold spores from intake |
| Supply fan | 150mm in-duct EC fan, 0-10V control | Deliver air to fruiting room |
| Supply duct | 150mm insulated flex | Prevent condensation |
| Backdraft flap | Gravity, 150mm, at the intake | Shuts when the fans stop (the supply fan sets the fresh-air rate) |

#### Fruiting Room

| Component | Specification | Purpose |
|-----------|---------------|---------|
| Humidifier | Ultrasonic or high-pressure fog | Maintain 85-95% RH |
| Exhaust fan | 160 m³/hr (90% of supply) | Remove CO2, maintain slight negative pressure |
| CO2 sensor | 0-5000ppm range | Trigger ventilation |
| Circulation fans | Low velocity | Even air distribution |

### Coolroom Sizing for Darwin Climate

> **Superseded (Dec 2026):** the Kirby BA9 below is far too small for the fresh-air load (1.1-2.4 kW in the wet season). The chosen unit is a 3.5 kW inverter split with a CoolBot; see [automation_system.md](./automation_system.md#cooling-inverter-wall-split--coolbot).

**Unit: Kirby BA9MHYB1 condensing unit + matched evaporator**

| Specification | Value |
|---------------|-------|
| Compressor | 1/4 HP hermetic reciprocating |
| Refrigerant | R134a |
| Max ambient | 45°C (designed for Australian tropics) |
| Cooling capacity | ~700-1,000W at 15°C room / 35°C ambient |
| Power draw | 410W |
| Current | 2.6A (standard 10A plug) |
| Outdoor noise | 38.5 dB (quieter than a fridge) |
| Condensing unit dimensions | 330W × 470D × 276H mm |

Heat load for the 4.8 m³ pre-con room (100mm insulation), wet season design (outside ~33°C, dew point ~25°C, air leaving at 15°C saturated):

```
Transmission (walls/ceiling, ~16 m², ΔT 18°C):  ~60-100W
Equipment (fan motors):                         ~20-50W
Fresh air (sensible + latent, Δh ≈ 42 kJ/kg):
   30 m³/hr (baseline)        ~0.4 kW   (~0.3 L/hr condensate)
   50 m³/hr (typical average) ~0.7 kW   (~0.5 L/hr, ~13 L/day)
  100 m³/hr                   ~1.3 kW   (~1.1 L/hr)
  150 m³/hr (peak CO2 vent)   ~2.0 kW   (~1.6 L/hr)
```

**Fresh air is ~90% of the load**, and about two thirds of it is moisture removal. The earlier calculation (100-400W) left it out. Design target: **~2 kW at 35°C ambient**.

- The Kirby BA9 (~0.7-1.0 kW) covers baseline and typical ventilation but falls behind during high-CO2 venting. The pre-con temp would rise during peaks.
- Any coolroom quote must be sized for the fresh-air load, not just a closed room.
- Condensate forms on the evaporator **inside** the pre-con room. It needs a gravity drain to outside (or a condensate pump). The outdoor unit makes no water in cooling mode.
- Since outside air in the wet season is above its dew point at 15°C, it will be dried whichever unit is used. The "low-TD coolroom evaporator keeps humidity" argument does not apply to this design. The fog system re-humidifies in the fruiting room regardless.

**Alternative under review: inverter split AC (2.5-3.5 kW) ± CoolBot**
- Capacity matches the ~2 kW peak, and the inverter modulates with the variable fresh-air load.
- Many units set down to 16°C; a room at ~16-17°C is acceptable. A CoolBot (fakes the AC's temp sensor, with a fin probe to prevent icing) allows lower setpoints.
- Cheaper, serviced by any AC installer, parts everywhere.
- Check: AC warranty with CoolBot / non-residential use, CoolBot compatibility for the specific model, availability in Australia, and a dry-contact on/off input for the controller.

**CoolBot — reports from experienced users (Dec 2026 research):**
- Track record since ~2008; used and recommended by Cornell Small Farms, UC Davis and MOFGA. Users report 2-5+ years trouble-free, including a mushroom grower ("still going strong 2 years in").
- Common problems: evaporator icing at first (fixed by placing the fin probe as the manual says); not every AC model is compatible; messy wiring (some users replaced it with a cheap Inkbird-style controller); "expensive for what it does".
- **Corrosion:** one coastal user's outdoor unit failed after a season or two from rust. For Darwin, specify an outdoor unit with anti-corrosion coated coils ("blue fin" / coastal protection) whichever system is chosen.
- A mushroom cultivation guide notes most ACs can be set to ~16°C and recommends a CoolBot only if you need **below** that. At a 16-17°C target, **a CoolBot is probably not needed** — start with a good inverter split at its lowest setpoint and add a CoolBot only if it can't hold temperature.
- Growers warn that pushing pre-cooled air continuously into the grow room uses a lot of electricity for limited cooling — consistent with the fresh-air load above; keep ventilation demand-based.

**Original arguments for a coolroom unit (Feb 2026) — being re-evaluated:**
- Designed for 24/7 continuous operation (residential ACs are not)
- 15°C is trivially easy (designed for 0-4°C)
- Low temperature differential (TD) evaporator strips less humidity from the air
- Built-in defrost cycles and compressor protection
- 10-15+ year lifespan at this light duty cycle
- Residential split ACs struggle below 16°C and risk evaporator icing in Darwin's heat

### Fruiting Room Cooling Capacity (Open Issue, Dec 2026)

**The problem:** the cool fresh air from the pre-con room is the fruiting room's *only* cooling. The bags give off heat as well as CO2, and on current estimates that heat is more than 16°C fresh air can carry away in the wet season. The interactive animation (`tools/climate_system_animation.html`) shows the room drifting above target with the fans at 100%.

**Where the bag heat estimate comes from:** CO2 and heat come from the same respiration, about **5.4 W of heat per litre of CO2 per hour**. The ventilation design assumes peaks of ~150 m³/hr holding CO2 near 1000 ppm, which means the bags produce ~87 L/hr of CO2, or **~470W of heat** at peak.

**Heat coming in (wet season afternoon, room at 20°C):**

| Source | Light load | Medium load | Design peak |
|--------|-----------|-------------|-------------|
| Bags (CO2 output) | ~110W (20 L/hr) | ~215W (40 L/hr) | ~470W (87 L/hr) |
| Walls (150mm panels, 33°C outside) | ~80W | ~80W | ~80W |
| Lights | ~40W | ~40W | ~40W |
| **Total** | **~230W** | **~335W** | **~590W** |

**Heat removed by fresh air at 150 m³/hr (fans at 100%), room at 20°C:**

| Supply air temperature | Heat removed |
|------------------------|--------------|
| 16.5°C (pre-con at 16°C) | ~175W |
| 14.5°C (pre-con at 14°C) | ~275W |
| 12.5°C (pre-con at 12°C) | ~375W |
| 10.5°C (pre-con at 10°C) | ~475W |

At a 16°C pre-con setpoint, the room only holds 20°C at very light bag loads. **This must be settled before choosing the cooling unit.**

#### Step 1: Measure the real bag heat (before accepting a cooling quote)

> **Do the box test first (Dec 2026):** a sealed esky with 1-3 bags and a CO₂ logger gives the same answer weeks earlier, with your first bags, at each growth stage: [bag heat test](./sop_bag_heat_test.md). The whole-room method below then confirms it once the room is running full.

Use the built fruiting room with a full load of bags at peak fruiting:

1. Close the room and stop all ventilation for 20-30 minutes.
2. Log CO2 every minute with a handheld or logging CO2 meter.
3. CO2 production (L/hr) = CO2 rise rate (ppm/hr) × 18 m³ ÷ 1000.
   *Example: a rise of 600 ppm in 30 min = 1,200 ppm/hr → 21.6 L/hr → ~115W of heat.*
4. Bag heat (W) ≈ CO2 production (L/hr) × 5.4.
5. Repeat on a few days and at different crop stages. Also log room temperature over a few days.

#### Step 2: Choose a fix if the heat is more than ~200W

| Option | How it works | Pros | Cons |
|--------|--------------|------|------|
| **A. Colder supply air** | Pre-con setpoint 10-12°C | No extra ducts; mixing box already softens the cold air | Needs a coolroom unit or a split with CoolBot; drier air means more fogging; insulate supply duct and mixing box to avoid condensation |
| **B. Recirculate room air through the pre-con cooler** (standard in commercial rooms) | Return duct from fruiting room back to the pre-con room; coil cools a mix of room air and fresh air | Most cooling capacity; room air at 20°C is far easier to cool than 33°C humid outside air | Extra duct through the shared wall; spores reach the evaporator (needs a G4 filter on the return and coil cleaning) |
| **C. Separate cooling in the fruiting room** | Small cooling head inside the fruiting room | Independent control | Spores and fog on the coil; it dries the room and fights the fog; not recommended |

**Leaning towards:** B if the measured heat is high, A if it is moderate. Either way, the cooling quote must cover the fresh-air load (~2 kW at peak) **plus** the room heat (up to ~0.6 kW), so roughly **2.5-3 kW** of cooling capacity in total.

### Spore Protection

**Critical for oyster mushrooms:** Oyster mushrooms produce massive spore loads that:
- Clog evaporator fins
- Seize fan motors
- Require respirators for personnel

**Solutions:**
- Keep coolroom evaporator in separate pre-conditioning room (not in fruiting room)
- Install G4/F7 filters on fresh air intake
- Use positive pressure in pre-con room to prevent spore backflow
- Clean/replace filters regularly
- Condensing unit is outside the building — never exposed to spores

### Room Pressure: Negative for Fruiting

The fruiting room should maintain **slight negative pressure** to contain spores.

| Pressure Type | How It Works | Best For |
|---------------|--------------|----------|
| **Positive** | Intake > Exhaust, air pushes OUT through gaps | Labs, inoculation rooms (keeps contaminants OUT) |
| **Negative** | Exhaust > Intake, air is PULLED IN through gaps | Fruiting rooms (keeps spores CONTAINED) |

#### Why Negative Pressure for Fruiting?

Oyster mushrooms produce massive spore loads. Negative pressure ensures:
- Spores stay contained in the fruiting room
- Any air leaks draw filtered air IN (not spore-laden air OUT)
- Pre-conditioning room and rest of building stay spore-free
- No respirator needed outside the fruiting room

#### Pressure Zones

```
[OUTSIDE]           [PRE-CON ROOM]         [FRUITING ROOM]
 Ambient      →     Slight Positive    →    Slight Negative
                    (keeps spores out)      (contains spores)
```

### Intake vs Exhaust Fan Sizing

To achieve slight negative pressure with demand-based ventilation:

| Component | Design Capacity | Baseline (12%) | Moderate (50%) | Peak (100%) |
|-----------|----------------|----------------|----------------|-------------|
| Intake fan | 150 m³/hr | ~18 m³/hr | ~75 m³/hr | 150 m³/hr |
| Exhaust fan | 165 m³/hr | ~20 m³/hr | ~82 m³/hr | 165 m³/hr |

**EC Fan Speed Relationship:**

| Exhaust Speed | Intake Speed | Notes |
|---------------|--------------|-------|
| 12% (minimum) | 10% | Baseline backflow prevention |
| 50% | 45% | Moderate CO2 response |
| 100% | 90% | Peak ventilation burst |

The exhaust runs 10-15% faster at all speed levels, maintaining consistent negative pressure throughout the operating range.

**Practical setup:** Use same size EC fans, set exhaust to run 10-15% faster via controller offset.

### Duct Sizing

Air duct diameter based on maintaining 4-5 m/s airspeed at design capacity.

#### Formula

```
Duct Area = Airflow (m³/s) ÷ Velocity (m/s)
Diameter = √(4 × Area ÷ π)
```

#### Calculation Comparison

| Flow Scenario | Airflow | 100mm Velocity | 150mm Velocity |
|---------------|---------|----------------|----------------|
| **Peak (burst)** | 150 m³/hr | 5.3 m/s | 2.4 m/s |
| **Moderate** | 80 m³/hr | 2.8 m/s | 1.3 m/s |
| **Baseline (12%)** | 30 m³/hr | 1.1 m/s | 0.5 m/s |

#### Duct Size Options

| Size | Pros | Cons |
|------|------|------|
| **100mm** | Cheaper, easier to install | Noisier at peak, higher pressure drop |
| **125mm** | Good compromise | Non-standard, harder to source fittings |
| **150mm** | Quiet at all speeds, low pressure drop, future capacity | Larger, more expensive |

#### Recommendation: Keep 150mm Ducts

With demand-based ventilation, fans run at low speed most of the time. **150mm ducts provide:**

1. **Near-silent operation** - 0.5 m/s at baseline vs 1.1 m/s with 100mm
2. **Lower fan energy** - Less pressure drop = EC fans work less hard
3. **Peak capacity** - Still handles burst ventilation at comfortable 2.4 m/s
4. **Noise matters** - You're living upstairs; quiet operation is worth the cost

| Duct | Size | Type | Reasoning |
|------|------|------|-----------|
| **Intake** | 150mm | Insulated flex | Prevents condensation, quiet operation |
| **Exhaust** | 150mm | Standard flex | Same size, fan speed controls pressure |

Using same duct size simplifies construction. Control pressure with fan speed, not duct size.

#### Why Insulate Intake Duct?

Cold air (18-20°C) passing through duct in hot Darwin ambient (35°C+) causes condensation on duct exterior. Insulated duct prevents dripping.

Exhaust duct doesn't need insulation - hot humid air won't condense going outside.

### Complete Ventilation Layout

```
[OUTSIDE]                [PRE-CON ROOM 4.8 m³]        [FRUITING ROOM 17.6 m³]

  Condensing unit         ┌──────────────────┐        ┌──────────────────────────┐
  (Kirby BA9)             │                  │        │                          │
  outside brick    ○──────┤  EVAPORATOR      │        │  Cold dry air enters     │
  wall             copper │  blows ═══►      │ 150mm  │  high on wall            │
                   pipe   │                  │ insul. │         ↓                │
  Fresh air ═══►          │    ═══► ═══►   ──┼─duct──►│  Fog nozzles add RH      │
  (filtered)       G4/F7  │                  │ in-duct│         ↓                │
                   filter │                  │  EC    │  Air flows across shelves │
                          └──────────────────┘  fan   │         ↓                │
                                                      │  CO2/moisture accumulates │
                   BRICK WALL      SHARED WALL        │         ↓                │
                                                      │  Exhaust removes stale   │
                                                      └──────────┼───────────────┘
                                                                 │
                                                           150mm standard duct
                                                                 │
                                                           Exhaust EC fan (pulling)
                                                                 │
                                                     [TO OUTSIDE - spore-laden air]
```

### Fan Placement

**Key principle:** Keep fans OUT of the high-humidity, spore-laden fruiting room.

| Fan | Location | Action | Environment |
|-----|----------|--------|-------------|
| **Supply** | In-duct (150mm duct between pre-con and fruiting room) | Pushing | Cool, dry (15°C) |
| **Exhaust** | Outside fruiting room (in exhaust duct) | Pulling | Ambient |

**Why this matters:**
- Fruiting room is 85-95% RH with heavy spore load
- Fans in this environment fail quickly (moisture in bearings, spores clog motor)
- Placing fans outside the fruiting room extends lifespan significantly
- Supply fan now on the shed side of the intake, pushing into the pre-con room so it stays slightly positive (Dec 2026)

**Air entry/exit points (inside fruiting room):**

| Point | Position | Reasoning |
|-------|----------|-----------|
| Supply inlet | High on wall | Cold air falls, distribute from top |
| Exhaust outlet | **Low, near the floor**, on the right wall by the door (decided Dec 2026) | CO2 is heavier than air; with the sock pushing air down from the ceiling, a low exhaust pulls it down through the racks and out |
| Distance apart | ~3 m (room dimensions) | Cross-flow pattern |

**Room arrangement:**
- Both rooms are freestanding inside a building; the pre-con room shares one wall with the fruiting room
- Evaporator on the pre-con room's outer wall, supply duct on the shared wall
- Outdoor unit on a brick wall ~3 m away
- Supply duct: through shared wall (in-duct fan in this duct)
- Exhaust duct: ~2 m from near the fruiting room door to an outside brick wall, exhaust fan inline near the wall
- 4 racks on wheels to start (1.6 m high, 1.8 m long, 0.4 m deep, 4 shelves): 2 on the left, 2 on the right, with a centre aisle; the sock and fog nozzles run above the aisle
- Fresh-air intake ducted ~3 m to the right-hand brick wall (no outside wall behind the pre-con room)

### Ventilation Control Options

#### Option A: Demand-Based EC Fans (Recommended)

**This is the approach for this project.**

- Both fans EC type with 0-10V speed control
- Controller modulates speed based on CO2 levels
- Baseline: 12% speed (backflow prevention only)
- Ramps up proportionally as CO2 rises
- 100% only during CO2 spikes

| Benefit | Impact |
|---------|--------|
| Energy savings | 73-80% reduction vs continuous |
| Noise reduction | Near-silent at baseline |
| Precise control | Proportional response to actual need |
| Longer fan life | Most hours at low speed |

#### Option B: Fixed Speed with Dampers

- Fixed speed fans
- Damper on intake restricts flow
- Exhaust runs unrestricted
- Simpler but wastes energy, can't respond to CO2

#### Option C: Passive Intake

- No intake fan - just filtered opening
- Exhaust fan creates negative pressure
- Air pulled through passive intake
- Can't pre-condition air, temperature swings

### Duct Resistance Adjustments

Add to fan CFM requirements:
- +5% per metre of ducting
- +30% for each 90° bend
- +15% for each 45° bend
- +25% if using carbon filter

**Example:** 150 m³/hr + 3m duct (+15%) + one 90° bend (+30%) = 150 × 1.45 = **218 m³/hr fan capacity needed**

## Scaling Considerations

### To increase output:

1. **Increase bags per week** - More pasteurization batches
2. **Improve BE** - Better substrate recipes, environmental control
3. **Reduce cycle time** - Optimize incubation conditions
4. **Add third flush** - Diminishing returns but possible

### Constraints to watch:

- **Fruiting room space** - Physical limit on bags
- **Pasteurization capacity** - How many bags can you prep per batch?
- **Labor time** - Solo operation limits
- **Spawn production** - Do you have enough grain spawn ready?

## Files

- `mushroom_calculator.xlsx` - Interactive spreadsheet with all formulas
  - **Oyster** sheet - Full calculator for oyster varieties
  - **Lions Mane** sheet - Full calculator for lion's mane
  - **Summary** sheet - Combined view and space check
  - **Scenario Planner** sheet - What-if analysis at different production levels
