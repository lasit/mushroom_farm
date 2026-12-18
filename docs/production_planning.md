# Mushroom Production Planning

Production planning documentation for calculating bag quantities, cycle timing, and financials.

> **The production numbers on this page are superseded by the [Production Model](./production_model.md)** (and its [production flow simulator](../tools/flow/index.html)). This page used 70-75 % water and 100 % biological efficiency and came to about $5 a kg; the model uses Master's Mix at about 60 % water and 80 % BE for oyster, with its own costs, so the $5.04/kg below does not hold. For moisture, BE, yield per bag, bags per week and cost per kg, use the model. What is still useful here: the varieties, the growing cycle and the substrate basics. The room's climate design is in [cooling and ventilation design](./cooling_ventilation_design.md).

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

For a 3m × 3m room (9 sqm) with 4 racks on wheels, 4 shelves each:

| Parameter | Value |
|-----------|-------|
| Floor space | 9 sqm |
| Bags per rack | 32 (4 shelves × 8) |
| **Max capacity** | 128 bags = 4 racks × 32 (5 kg Master's Mix bags; see the [production model](./production_model.md)) |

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

Space check: 75 bags in fruiting ÷ 128 capacity = **59% utilization** ✓

## Climate Control & Pre-Conditioning Room

The climate design that used to be here is out of date and has been removed. The current design:

- **The rooms, air path, cooling and sizing:** [cooling and ventilation design](./cooling_ventilation_design.md).
- **What the fans, fog and lights do, and when:** [control sequences](./control_sequences.md).
- **Controller, sensors, wiring and parts:** [automation system](./automation_system.md).

### Bag heat: the whole-room check

<a id="step-1-measure-the-real-bag-heat-before-accepting-a-cooling-quote" name="step-1-measure-the-real-bag-heat-before-accepting-a-cooling-quote"></a>

**Step 1: measure the bag heat in the full room.** Do the [bag heat test](./sop_bag_heat_test.md) (a sealed box) first. Once the room is running full, confirm it like this:

1. Close the room and stop all ventilation for 20-30 minutes.
2. Log CO₂ every minute with a logging CO₂ meter.
3. CO₂ made (L/h) = CO₂ rise (ppm/h) × room volume (about 17.5 m³: 3 × 3 × 1.95 m) ÷ 1000.
4. Bag heat (W) ≈ CO₂ made (L/h) × 5.4.
5. Repeat on a few days and at different crop stages.

<a id="step-2-choose-a-fix-if-the-heat-is-more-than-200w" name="step-2-choose-a-fix-if-the-heat-is-more-than-200w"></a>

**Step 2: if the room runs warm.** Enter the result in the simulator and see what it does to the room. The fixes, in order: a colder pre-con setpoint; fewer bags in the room; and, as a last resort, return room air through the pre-con cooler (the old "option B", dropped from the design for spores and humidity: see [cooling and ventilation design](./cooling_ventilation_design.md)).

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

- `tools/mushroom_calculator.xlsx` - the old spreadsheet with these sums (archived). Use the [production flow simulator](../tools/flow/index.html) instead.
