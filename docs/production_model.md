# Production Model: From Liquid Culture to Kilograms a Week

*Dec 2026. A model of the whole growing flow, from the liquid culture to the customer, joined to the fruiting-room climate model, with every number as a parameter you can change. **Open the [production flow simulator](../tools/flow/index.html)** to change them and see the plan, your hours and the shopping list update. This page explains what the model does, the starting parameters and what they show. Code: `tools/flow/flow_model.js`; tests: `tools/flow/test_flow.js`, run on every change.*

## 1. The flow

```
Liquid culture ─► Grain bags (2 kg, pressure-cooked 4 at a time, 2 h) ─► grain colonises (~2 weeks)
                                                                        │ 1 grain bag spawns 4 grow bags (10 % spawn rate)
Master's Mix grow bags (5 kg) ─► steamed above water, 18 h + 6 h cooling ─► inoculated onto a rack
   ─► incubation room (~2 weeks) ─► the whole rack rolls into the fruiting room
   ─► flush 1 (~1 week) ─► flush 2 (~10 days later) ─► bags out, rack cleaned ─► refilled
Harvest ─► fridge (shelf life) ─► farm pickup days ─► sold, or wasted if it waits too long
```

**One batch is one rack.** You have 6 racks on wheels (8 bags × 4 shelves = 32 bags each). A rack is filled on the day the bags come out of the steamer, incubates, rolls into the fruiting room (it holds 4 racks, 128 bags), stays for both flushes, is emptied and cleaned, and is filled again.

**How the model plans.**
- Each steaming day (Friday by default), it decides whether to start a rack and how many bags to put on it.
- The size comes from the demand expected when that rack will be harvesting, at the expected kg per bag.
- A rack only starts if one is free and the fruiting room will have space when it's due to move.
- From an empty farm, the first batch also has to wait for its liquid culture and grain.

**Randomness.** The plan uses expected values. The model then replays it 200 times with random contamination losses and yields, and shows the range you'd see 80 % of the time.

## 2. Starting parameters

All of them can be changed on the simulator page. Your own figures (Dec 2026):

| | |
|---|---|
| Grain bags | 2 kg, 4 per pressure-cooker cycle, 2 h a cycle |
| Grow bags | 5 kg Master's Mix (50 % hardwood sawdust, 50 % soy hulls) |
| Steaming | Stainless tub, automated boiler, bags above the water: 50 bags, 18 h + 6 h cooling |
| Racks | 6 on wheels, 32 bags each; the fruiting room holds 4 racks |
| Your hours | Friday 6, Saturday 3, Sunday 3, Monday-Thursday 1 = 16 h a week |
| Demand | 10 kg a week at the start, ramping to 50 kg |

**Industry figures used as defaults** (sources below):

| | Oyster | Lion's mane |
|---|---|---|
| Spawn rate (grain ÷ wet substrate) | 10 % | 10 % |
| Grain colonisation | 14 days | 21 days |
| Incubation | 14 days | 21 days |
| Into the room → flush 1 → flush 2 | 7 + 10 days | 12 + 14 days |
| Biological efficiency (both flushes) | 80 % → **1.6 kg per bag** | 60 % → 1.2 kg per bag |
| Contamination losses (grain / grow bags) | 5 % / 8 % | 5 % / 12 % |

Master's Mix is about 60 % water, so a 5 kg bag holds 2 kg of dry substrate. Lion's mane gets a higher loss rate because steaming at about 100 °C is very good but not a true sterilisation. Task times (minutes per bag, per kg, per rack) are rough defaults: time yourself once and enter your own.

## 3. What it shows with these figures (oyster only)

**The first year (the default since Dec 2026): up to ~30 kg a week.** Demand starts at 10 kg and ramps up to 30.

| | First year (30 kg/week) |
|---|---|
| First harvest | **Week 7** from an empty farm |
| Keeps up with demand | From **week 13** |
| Steady output | **31 kg a week** (28-32 in 80 % of runs) |
| Batches | One Friday batch of **21 bags** a week (racks two-thirds full) |
| Your hours | **About 14 h a week** against 16. The weekday harvest still runs over the 1 h on about 3 days a week |
| Materials + energy + packaging | About **$3.30 per kg** (smaller batches spread the fixed steaming energy over fewer bags) |
| The room | CO₂ never reaches 1000 ppm, even if the bags breathe 1.5× the model's estimate: see [§5](#5-the-fruiting-room-through-the-year-flow-joined-to-climate) |

**Later, at full capacity (demand 50 kg/week),** set "Demand after the ramp" to 50 in the simulator:

| | Result |
|---|---|
| Steady output | **47 kg a week** (44-49 in 80 % of runs), against 50 wanted |
| Limit | **The steamer and the racks, both 47 kg a week.** One Friday batch fills one rack of 32 bags. A rack is busy 38 days (steaming day to cleaned) and can only be refilled on a steaming day, so each rack goes round every 6 weeks. With a second steaming day the racks allow about 51 kg. The fruiting room allows 60 kg, the pressure cooker 300+ kg |
| Your hours | **About 19-20 h a week** needed against 16. Harvest and packing alone is about 12 min per kg. On most days the daily harvest takes more than the 1 h you have on weekdays |
| Materials | Per weekly batch: 32 kg of sawdust and 32 kg of soy hulls (2 sacks of each), 32 grow bags, 9 grain bags (32 ÷ 4 = 8, plus 5 % for contamination, rounded up) holding about 9 kg of dry grain, and one liquid culture jar (about 180 ml of its 400 ml is used). Roughly **$128 a week** with energy |
| Materials + energy + packaging | About **$3.20 per kg** in the steady state: the batches harvested in the last 12 weeks, what they used ÷ what they gave (not counting your time, rent or equipment). The month-by-month shopping list costs more than this over the year, because it also buys the safety stock and the batches still growing when the plan ends |

**What-ifs already run (at 50 kg/week):**
- **Steam on Tuesday and Friday:** 50 kg a week, reached by week 10, but about 20 h of your time.
- **30 % lion's mane:** about 36 kg a week. Lion's mane is slower and yields less per bag, and oyster and lion's mane racks then share the fruiting room on most days, so its temperature has to be a compromise.

So the farm can reach 50 kg a week. The things to plan for are **steaming capacity and racks** (a second steaming day gets to about 50 kg with the 6 racks; more than that needs a seventh rack) and **your time**, especially weekday harvesting.

## 4. The fruiting room with 4 full racks (128 bags)

Since Dec 2026 the room climate model uses the farm's real load: a **full room of 128 bags of 5 kg** (before: 108 bags of 2.75 kg, under half the substrate). All the [control sequences](./control_sequences.md#9-simulation-results) scenarios were re-run with it:
- The room holds its temperature band in the wet and dry seasons and in a heatwave, and RH stays at 86-95 %.
- **CO₂ settles at about 1,000 ppm** on a normal day (835 with the old, lighter bags): the fans run at 70-85 %. A whole-room pinning surge (every bag doubling at once) is beyond the fans (CO₂ ~1,370 ppm).
- Energy for a full room: about **27-32 kWh a day** in the wet season and 8.5-11 in the dry season (was 18-21 and 6-7.5).
- The 3.5 kW cooling unit keeps up on a normal day but falls behind on a wet-season lion's mane pinning peak.

How hard the real bags breathe is still the biggest unknown: the [bag heat test](./sop_bag_heat_test.md) settles it.

## 5. The fruiting room through the year (flow joined to climate)

The production model now drives the [room climate model](./control_sequences.md#9-simulation-results), day by day, for the whole plan. It's on the [simulator](../tools/flow/index.html) under "The fruiting room through the year". Code: `tools/flow/farm_link.js`; tests: `tools/flow/test_link.js`.

**Flow → climate.**
- **Load:** the racks in the room set the heat and CO₂. Each rack counts its surviving bags × a respiration factor for its stage. The factors (parameters) are:

  | Stage | Factor |
  |---|---|
  | Just moved in | 1.0 |
  | Pinning, 3 days before each flush | 1.6 |
  | Flush being picked | 1.3 |
  | Resting between flushes | 0.8 |
  | After the second flush | 0.5 |

  "1.0" is the climate model's bag: a 5 kg Master's Mix bag at 1 W per kg (5 W). A separate factor (default 1) scales it, once the real bag heat is measured with the [bag heat test](./sop_bag_heat_test.md).
- **Door:** picking opens it at 07:00 for 1 min per kg (15 min at most, under the 20-min door rule). Rolling a rack in or out opens it for 10 min.
- **Season:** week 0 is in January by default. The wet season (Nov-Apr) and dry season (May-Oct) set the weather and the pre-con setpoint (14/18 °C oyster, 12/14 °C lion's mane).
- **Mixed varieties:** when both are in the room, it runs at the target of the variety with more bags.

**Climate → flow.** While a flush pins and is picked, each hour more than 2 °C over target or with CO₂ at 1000 ppm or more costs 1 % of that flush. Humidity outside 85-95 % costs half that. The cap is 50 %. Cool hours slow a flush but aren't counted as lost. All of these are parameters and assumptions, to be replaced by your own harvest records.

**What it shows (Dec 2026, oyster only, from January, 5 kg bags at 1 W/kg).** The first year (up to 30 kg/week, the default) and, for later, a full room at 50 kg/week:

| | First year, 30 kg/week | Full room, 50 kg/week |
|---|---|---|
| Energy (split, fans, fog, UV, controls) | About **3,500 kWh**: 13.4 kWh a day wet season, 6.0 dry | About 4,100 kWh: 15.5 wet, 7.1 dry |
| Too hot | Never more than 2 °C over target | About 0.1 h a week |
| Too cool | About 3.8 h a week (light load in the dry season: raise the pre-con setpoint a degree) | About 1.2 h a week |
| Humidity outside 85-95 % | About 1.7 h a week | About 1.3 h a week |
| CO₂ | **Never 1000 ppm** (highest about 900) | At 1000 ppm or more **about 8.4 h a week** (highest about 1,000) |
| Yield lost to the climate | **About 1 %** (brief humidity dips) | About **13 %**, almost all from those CO₂ hours |
| Alarms | None | None |

**In the first year the room has room to spare.** Even if the bags breathe 1.5× the model's estimate, CO₂ stays under 1000 ppm (highest ~1,000 ppm, under 1 % lost). Starting in July instead of January: about 4,200 kWh and 13 h a week too cool in the first dry season (raise the setpoint while the room is light).

**Why CO₂ matters at full capacity, and the fix proposed.** With a full room, the fan rule (full speed at 1,100 ppm) settles right at 1,000 ppm, so busy days sit just over the line this model counts as harmful. Reaching full fan speed at **1,000 ppm** instead keeps CO₂ under ~950: the loss drops to **under 1 %** for about **6 % more electricity** (4,340 kWh). It is a change to the control rules ([control sequences §9](./control_sequences.md#what-the-results-say)), on hold until the bag heat test shows how hard the real bags breathe. The 13 % also depends on the loss rule (1 % per hour at 1000 ppm or more), which is an assumption until your own harvest records replace it.

**What-ifs at full capacity, 50 kg/week** (with today's fan rule):
- **If a 5 kg bag gives off half the model's heat (0.5 W/kg):** CO₂ peaks at about 850 ppm, about 3,100 kWh a year, about 1 % lost (mostly brief humidity dips). The room runs cool more often (8 h a week) at light load.
- **At 0.75×:** CO₂ about 930 ppm, 3,600 kWh, under 1 % lost.
- **At 1.5×:** the fans can't keep CO₂ under 1000 for long (70 h a week over), and about **40 %** is lost. The [bag heat test](./sop_bag_heat_test.md) (calculator on the simulator) decides which of these is true.
- **30 % lion's mane:** both varieties share the room almost all year (the room runs at the majority's target); about 14 % lost with today's fan rule.
- **Starting in July (dry season):** the first wet season then comes with a full room: about 5,100 kWh in the first year.

## 6. What the model doesn't do yet

- **It doesn't re-plan after a loss.** A lost grain or grow-bag batch, or a flush hurt by the climate, shows up as a dip; the plan and the sales aren't rebuilt around it. The climate losses change the harvest figure, not the sales.
- **It moves whole racks on fixed days.** It doesn't move jobs to a day with spare time. The calendar marks days that need more time than you have.
- **The room's own program is the room model's reference controller,** which matches the Opta program exactly in every scenario ([Opta program](./opta_program.md)). The real C++ runs in the browser in the [live farm simulator](./live_simulator.md).
- **It doesn't include your real records yet.** Once harvests are logged, the same model compares plan with reality (the farm diary in [controller options §6](./controller_ai_options.md#6-the-ai-agent-that-learns-from-the-room)).

## Sources

- University of Florida IFAS, *Growing oyster mushrooms* (spawn 5-10 %): https://edis.ifas.ufl.edu/publication/SS662/pdf
- Field & Forest, *Oyster mushrooms on straw* (≥ 10 % spawn when starting): https://fieldforest.net/oyster-mushrooms-on-straw
- Out-Grow, *Grey oyster* (10-20 % spawn): https://www.out-grow.com/pages/how-to-grow-grey-oyster-mushrooms-pleurotus-ostreatus
- GroCycle, *What is Master's Mix*: https://grocycle.com/what-is-masters-mix/ and *How to sterilise mushroom substrate*: https://grocycle.com/how-to-sterilize-mushroom-substrate/
- Priorclave, *Developing your mushroom substrate sterilisation procedures* (atmospheric steam): https://www.priorclave.com/en-us/2023/10/09/developing-your-mushroom-substrate-sterilization-procedures/
- Cornell Small Farms, *Seven stages of cultivation*: https://smallfarms.cornell.edu/guide/seven-stages-of-cultivation-4-7/
- Johnny's Seeds, *Lion's mane key growing information*: https://www.johnnyseeds.com/growers-library/vegetables/mushrooms/mushroom-lions-mane-key-growing-information.html
