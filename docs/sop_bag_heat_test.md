# Bag Heat Test: How Much Heat and CO₂ a Grow Bag Gives Off

*Dec 2026. A 15-minute test with a sealed box and a CO₂ logger, done at each growth stage. It replaces the biggest unknown in the room design: how much heat and CO₂ a 5 kg Master's Mix bag gives off. The [joined production and climate model](./production_model.md#5-the-fruiting-room-through-the-year-flow-joined-to-climate) shows why it matters. At the assumed value the room is comfortable; at twice that, CO₂ passes 1000 ppm about 10 h a week and about 15 % of the yield is lost. Enter the results in the **bag heat test** calculator on the [production flow simulator](../tools/flow/index.html), and they flow through to the room model.*

## 1. The idea

A bag breathes: it takes in oxygen and gives off CO₂, and the same respiration makes heat, about **5.4 W for every litre of CO₂ per hour**. Shut a bag in a sealed box, and the CO₂ in the box climbs at a rate set by how hard the bag is breathing. Measure that rise, and you have both the CO₂ and the heat.

It's the same method as [production planning, Step 1](./production_planning.md#step-1-measure-the-real-bag-heat-before-accepting-a-cooling-quote), which uses the whole fruiting room. The box version can be done weeks earlier, with your first bags, and at each stage separately.

## 2. What you need

| Item | Notes |
|---|---|
| **CO₂ logger that reads to at least 5,000 ppm** | e.g. **Aranet4 Home** (0-9,999 ppm per its spec, logs every minute to a phone app, ~$290-300). Afterwards it stays in the fruiting room as the independent CO₂ cross-check ([control sequences §8](./control_sequences.md#8-recommendations)); Home Assistant has an Aranet integration. Set its logging interval to 1 minute. Not the room's Dwyer sensor: that stops at 2,000 ppm |
| **A hard esky (cooler box), 50-100 L**, with a good lid seal | Measure its inside: length × width × height in cm ÷ 1000 = litres |
| A small USB fan + power bank | Inside the box, to keep the air mixed. Without it the reading depends on where the logger sits |
| Thermometer | The air temperature in the box during the test |
| Duct tape | To seal the lid edge if it isn't airtight |
| Bags to test | 1-3 grow bags at the same stage |

## 3. The test (about 20 minutes)

1. **Air the box out:** lid open for a few minutes, so it starts near room CO₂ (400-600 ppm).
2. **Load it:** put the bags in (for fruiting bags, with their cut holes as they'd be in the room), plus the logger at bag height and the fan running gently.
3. **Close and seal the lid.** Note the time and the starting CO₂.
4. **Wait 10-15 minutes.** Don't open it. The CO₂ should climb steadily. Stop before it passes about 5,000 ppm (high CO₂ slows the bags down and spoils the reading).
5. **Note the finishing CO₂, the minutes and the box air temperature.** With the Aranet app, use the straight middle part of the curve, not the first minute or two.
6. **Open the box and put the bags back.**
7. **Do it twice for each stage,** on different days if you can.

**Which stages:**

| Stage | When | Calculator setting |
|---|---|---|
| **Colonised** | End of incubation, just before the rack rolls into the fruiting room | Bag heat factor (sets the whole model) |
| **Pinning** | First pins showing | Pinning factor |
| **Flush** | Mushrooms growing, picking due in a day or two | Flush factor |
| **Resting** | A few days after picking flush 1 | Resting factor |
| **Spent** | After flush 2 | Spent factor |

Do oyster first. Repeat for lion's mane when you grow it.

## 4. The sums (the calculator does them)

1. Air in the box (m³) = (box litres − bags × about 8 L per bag) ÷ 1000
2. CO₂ rise (ppm per hour) = (finish − start) ÷ minutes × 60
3. CO₂ made per bag (L/h) = rise × air in the box ÷ 1000 ÷ bags
4. Heat per bag (W) = CO₂ per bag × 5.4
5. **At 20 °C:** bags breathe about twice as hard for every 10 °C warmer. A test at 25 °C reads about 40 % high, so the calculator scales it back to the room's 20 °C: × 2^((20 − box °C) ÷ 10).
6. **Compared with the model:** the room model's bag (a 5 kg bag at 1 W/kg) gives off **5 W** (0.93 L/h of CO₂). The ratio is the **bag heat factor**.

**Worked example:**
- An 80 L esky with one bag: 72 L of air = 0.072 m³.
- CO₂ climbs from 500 to 1,700 ppm in 12 minutes = 6,000 ppm per hour.
- 6,000 × 0.072 ÷ 1000 = **0.43 L/h** of CO₂ = **2.3 W** at 22 °C = **2.0 W at 20 °C**.
- Factor: 2.0 ÷ 5 = **0.41**. This bag gives off well under half what the model assumes, so the room would need less air and cooling than the design shows.

## 5. Putting the results in

On the [simulator](../tools/flow/index.html), open **Bag heat test**, enter the box size, the bags, the readings and the temperature, and pick the stage:
- **Colonised** sets the **bag heat factor**, which scales every stage.
- **Each other stage** sets that stage's factor, relative to the colonised bag.

The room through the year, the CO₂, the energy and the yield losses all update. Save the result as a preset, and send the readings to update the defaults in the repo.

**Record sheet** (copy into the farm diary):

| Date | Variety | Stage | Bags | Box L | Start ppm | End ppm | Minutes | Box °C | W per bag at 20 °C | Factor |
|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | |

## 6. What the results decide

- **Factor about 1 or less:** the room design holds as it is. Carry on.
- **Factor 1.5-2 or more:** more heat and CO₂ than designed for. The options, in order:
  1. A colder pre-con setpoint in the wet season.
  2. Fewer bags per rack, or fewer racks in the room at once (the simulator shows the cost in kg).
  3. Return air through the pre-con cooler ([production planning, Step 2, option B](./production_planning.md#step-2-choose-a-fix-if-the-heat-is-more-than-200w)).
- **Later, the room check:** once the fruiting room is running full, do the whole-room version ([production planning, Step 1](./production_planning.md#step-1-measure-the-real-bag-heat-before-accepting-a-cooling-quote)) to confirm the box results.
