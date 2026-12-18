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

| | Result |
|---|---|
| First harvest | **Week 7** from an empty farm |
| Keeps up with demand | From **week 13**, while the demand ramps up |
| Steady output | **47 kg a week** (44-49 in 80 % of runs), against 50 wanted |
| Limit | **The steamer and the racks, both 47 kg a week.** One Friday batch fills one rack of 32 bags. A rack is busy 38 days (steaming day to cleaned) and can only be refilled on a steaming day, so each rack goes round every 6 weeks. With a second steaming day the racks allow about 51 kg. The fruiting room allows 60 kg, the pressure cooker 300+ kg |
| Your hours | **About 19-20 h a week** needed against 16. Harvest and packing alone is about 12 min per kg. On most days the daily harvest takes more than the 1 h you have on weekdays |
| Materials | Per weekly batch: 32 kg of sawdust and 32 kg of soy hulls (2 sacks of each), 32 grow bags, 9 grain bags (32 ÷ 4 = 8, plus 5 % for contamination, rounded up) holding about 9 kg of dry grain, and one liquid culture jar (about 180 ml of its 400 ml is used). Roughly **$128 a week** with energy |
| Materials + energy + packaging | About **$3.20 per kg** in the steady state: the batches harvested in the last 12 weeks, what they used ÷ what they gave (not counting your time, rent or equipment). The month-by-month shopping list costs more than this over the year, because it also buys the safety stock and the batches still growing when the plan ends |

**What-ifs already run:**
- **Steam on Tuesday and Friday:** 50 kg a week, reached by week 10, but about 20 h of your time.
- **30 % lion's mane:** about 36 kg a week. Lion's mane is slower and yields less per bag, and oyster and lion's mane racks then share the fruiting room on most days, so its temperature has to be a compromise.

So the farm can reach 50 kg a week. The things to plan for are **steaming capacity and racks** (a second steaming day gets to about 50 kg with the 6 racks; more than that needs a seventh rack) and **your time**, especially weekday harvesting.

## 4. The fruiting room with 4 full racks (128 bags)

The climate design and its scenarios were run for 108 bags. With 4 racks of 32 the room can hold 128. A check in the room model (Dec 2026):
- The room still holds its temperature band in the wet and dry seasons and in a heatwave.
- CO₂ peaks at 866 ppm on a normal day (835 with 108 bags), and briefly at about 1,020 ppm during a pinning surge (980).
- The split uses about 10 % more energy.
- No new alarms.

The [control sequences](./control_sequences.md) scenario tables still show 108 bags. Re-running them at 128 is a follow-up. The joined model below already uses the real number of bags in the room each day, up to 128.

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

  "1.0" is the bag the climate model was built with. A separate factor (default 1) scales a 5 kg Master's Mix bag against it, until the real bag heat is measured.
- **Door:** picking opens it at 07:00 for 1 min per kg (15 min at most, under the 20-min door rule). Rolling a rack in or out opens it for 10 min.
- **Season:** week 0 is in January by default. The wet season (Nov-Apr) and dry season (May-Oct) set the weather and the pre-con setpoint (14/18 °C oyster, 12/14 °C lion's mane).
- **Mixed varieties:** when both are in the room, it runs at the target of the variety with more bags.

**Climate → flow.** While a flush pins and is picked, each hour more than 2 °C over target or with CO₂ at 1000 ppm or more costs 1 % of that flush. Humidity outside 85-95 % costs half that. The cap is 50 %. Cool hours slow a flush but aren't counted as lost. All of these are parameters and assumptions, to be replaced by your own harvest records.

**What it shows (Dec 2026, oyster only, from January):**

| | Result |
|---|---|
| Energy (split, fans, fog, UV, controls) | About **3,200 kWh a year**: 12 kWh a day in the wet season, 5.6 in the dry |
| Too hot | Never more than 2 °C over target |
| CO₂ | Never reaches 1000 ppm (highest about 870) |
| Too cool | About **6.6 h a week** more than 2 °C under target, mostly in the dry season while the farm ramps up and the room is lightly loaded: the 18 °C dry-season pre-con setpoint is too cold for a light load. Raise it a degree or two then |
| Yield lost to the climate | About **0.5 %** (brief humidity dips) |
| Alarms | None |

**What-ifs:**
- **If a Master's Mix bag gives off 1.5× the climate model's bag:** CO₂ peaks at about 950 ppm and energy rises to 3,800 kWh a year. Still no losses.
- **At 2×:** CO₂ is at 1000 ppm or more for about 10 h a week, and about **15 % of the yield** is lost. Measuring the real bag heat with the [bag heat test](./sop_bag_heat_test.md) (calculator on the simulator) decides which of these is true.
- **30 % lion's mane:** both varieties share the room almost all year (the room runs at the majority's target).
- **Starting in July (dry season):** about 15 h a week too cool during the ramp-up.

## 6. What the model doesn't do yet

- **It doesn't re-plan after a loss.** A lost grain or grow-bag batch, or a flush hurt by the climate, shows up as a dip; the plan and the sales aren't rebuilt around it. The climate losses change the harvest figure, not the sales.
- **It moves whole racks on fixed days.** It doesn't move jobs to a day with spare time. The calendar marks days that need more time than you have.
- **The room's own program is the room model's reference controller,** which matches the Opta program exactly ([Opta program](./opta_program.md)). It isn't the C++ itself running in the browser yet: that's the next step of the farm simulator.
- **It doesn't include your real records yet.** Once harvests are logged, the same model compares plan with reality (the farm diary in [controller options §6](./controller_ai_options.md#6-the-ai-agent-that-learns-from-the-room)).

## Sources

- University of Florida IFAS, *Growing oyster mushrooms* (spawn 5-10 %): https://edis.ifas.ufl.edu/publication/SS662/pdf
- Field & Forest, *Oyster mushrooms on straw* (≥ 10 % spawn when starting): https://fieldforest.net/oyster-mushrooms-on-straw
- Out-Grow, *Grey oyster* (10-20 % spawn): https://www.out-grow.com/pages/how-to-grow-grey-oyster-mushrooms-pleurotus-ostreatus
- GroCycle, *What is Master's Mix*: https://grocycle.com/what-is-masters-mix/ and *How to sterilise mushroom substrate*: https://grocycle.com/how-to-sterilize-mushroom-substrate/
- Priorclave, *Developing your mushroom substrate sterilisation procedures* (atmospheric steam): https://www.priorclave.com/en-us/2023/10/09/developing-your-mushroom-substrate-sterilization-procedures/
- Cornell Small Farms, *Seven stages of cultivation*: https://smallfarms.cornell.edu/guide/seven-stages-of-cultivation-4-7/
- Johnny's Seeds, *Lion's mane key growing information*: https://www.johnnyseeds.com/growers-library/vegetables/mushrooms/mushroom-lions-mane-key-growing-information.html
