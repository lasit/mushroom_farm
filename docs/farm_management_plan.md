# Farm Management Plan

*Dec 2026. An independent study: what records and software a one-person farm really needs, what to skip, and in what order. Prices are rough AUD figures to check before buying. Where something is my judgement, or I could not confirm it, it says so. Web pages could only be read through search summaries, so check the linked pages before acting on a price or a rule.*

> **Decision (owner, Dec 2026): position-based tracking for year one.** No label on each bag. Each bag is known by its address: lot code, shelf and position, written `2704-R3 / S2-P5` (week 4 of 2027, rack 3, shelf 2 from the top, position 5 from the left). The lot code goes on each bag with a paint marker at inoculation. Grain bags fill the rack in order, 4 positions each: grain bag A → S1 P1-4, B → S1 P5-8, C → S2 P1-4, and so on (21 bags use 6 grain bags; the last one feeds just 1 bag). Exceptions (a contaminated or trial bag) are logged by that address, with a photo. Labels only if a question later needs them.
>
> **Review notes (Dec 2026).** This study was written independently, to challenge the earlier ideas, and it does: it argues against a QR label on every bag. Points to keep in mind:
> - **Per-bag tracking without labels.** Every bag already has an address: rack, shelf, position (e.g. `2704-R3 / S2-P5`). With the grain-bag layout rule in §2, that address *is* the bag's identity and lineage. So you still get per-bag records (a contaminated bag, a trial bag, where on the rack the weak bags sit) without printing or scanning anything. Labels can be added later if a question needs them.
> - **Its facts come from search summaries.** The page fetches were blocked during the study, so prices, fees and the NT rules must be checked at the linked pages before acting on them. The food-business registration is the one to check first: it has a lead time.
> - **It fits what is already built.** One batch is one rack in the [production model](./production_model.md); the weekday harvest already runs over its hour there; Home Assistant, the Opta's Modbus data and the [logic view](./live_simulator.md#logic-view) cover the room side.

## 1. The short answer

- **Track by rack, not by bag.** On this farm one batch is one rack, and bags never leave their rack. The rack is the record. Each bag already has an address: rack, shelf, position.
- **Log per bag only when something goes wrong** (contamination, with a photo) or for a deliberate trial.
- **Use Home Assistant for reminders, alarms and the room dashboard.** You already run it.
- **Start the records on a paper rack card and one private spreadsheet.** After about 8 weeks, when you know which fields you really use, build a small diary app in a private repo that reads the production model.
- **Skip farmOS and the mushroom software services** for now.
- **Sell through Open Food Network Australia** (weekly order cycle, Saturday pickup). Square Online is the fallback.
- **Register as a food business with NT Health before the first sale.** This was missing from the earlier ideas and it has a lead time.

## 2. Per bag, per rack or per batch?

### What farms do

I found no independent survey of what small farms do. What I found:

| Source | What it says | Weight |
|---|---|---|
| Cornell *Harvest to Market* guide | Records by date and quantity: what was inoculated, when, and weight harvested per date | Extension guide, reliable |
| Cornell shiitake guide | Keeps each stack of 20-25 logs together as one group from inoculation to culling; harvest recorded per group and strain | Extension guide; the closest thing to "a rack" |
| Record-keeping and bookkeeping guides | One batch ID carried through inoculation, contamination, harvest and sales; "per block **or batch**" | Blogs, plausible |
| Software vendors (TurboBatch, Kinoko, MycoQR, GrowOS) | A QR label per bag or block | Marketing: they sell the labels |
| USDA and Penn State mushroom food-safety standards | Traceability and recall by **lot**, not by bag | Authoritative (US) |

**My reading (judgement):** large farms that scan every block have staff, conveyors and buyers who demand it. Food-safety rules ask for lot traceability. For a 21-bag weekly batch that stays on one rack, the lot is the rack.

### Why per-bag identity adds little here

- **Lineage is the same for every bag on the rack.** Same substrate mix, same steam cycle, same day, same liquid culture. Only the grain bag differs (1 grain bag spawns 4 grow bags).
- **A layout rule records the grain bag for free.** Grain bag A always goes to shelf 1, positions 1-4; B to positions 5-8; and so on. A cluster of 4 bad bags then points at one grain bag. No label needed.
- **Harvest weight per bag is expensive and noisy.** You pick clusters into a tub, not bag by bag. Per rack, per flush is what the model compares against.
- **Numbers are small.** At 8 % loss, about 2 bags a week are exceptions. Those are worth a photo and a line each.

### Time cost (my estimates, to be timed)

| Method | 21 bags a week | 32 bags a week |
|---|---|---|
| **Per rack** (rack card + 5 entries a week) | ~5 min | ~5 min |
| **Hybrid** (per rack, plus photo and line per bad bag) | ~8 min | ~10 min |
| Per-bag labels, scanned at each move and flush | ~15-20 min | ~25-30 min |
| Per-bag labels **and** harvest weight per bag | ~45-60 min | ~70-90 min |

Your weekday harvest already runs over its hour ([production model](./production_model.md)). An extra hour a week of scanning is the wrong trade.

### Failure modes

- **Per bag:** labels fall off wet film; scanning gets skipped on a busy day and the data becomes half-true, which is worse than none; the phone and wet gloves don't mix.
- **Per rack:** you can't compare two recipes on one rack. Fix: for a trial, mark the trial bags with coloured tape and note their positions.
- **Any method:** records typed up "later" are lost. Write on the rack card at the rack, and enter it the same day.

### Labels and codes

- **Lot code:** `YYWW-R#`, for example `2704-R3` (week 4 of 2027, rack 3). Write it on each bag with a paint marker at inoculation. This is enough.
- **When to label:** after steaming and cooling, at inoculation, on dry film near the top. Ordinary labels will not survive 18 hours of steam. Autoclave-rated polyester labels exist but are a laboratory product and not needed.
- **Grain bags:** write date, strain and jar number with a marker before the pressure cooker.
- **Printer, if you want one:** a Niimbot B21 is about $79 (JB Hi-Fi). A Brother QL-820NWB is about $250-345. Brother's laminated TZe tape is sold as water-resistant; I could not confirm how either holds on wet bag film at 90 % humidity. **Test five labels on one rack for a full cycle before buying rolls.**
- **QR, barcode or NFC:** QR wins. A phone camera reads it and it can hold a link. Barcodes need a scanner. NFC costs per tag, so it only makes sense for permanent tags.
- **Where a code is worth it: the rack.** One laminated QR (or NFC tag) per rack, 6 in total, made once. Scanning it opens that rack's record. Home Assistant's phone app can scan tags and start an action.

## 3. Software compared

| Option | Fit for this farm | Effort | Phone in the farm | Links to Home Assistant and the model | Cost | Lock-in |
|---|---|---|---|---|---|---|
| **Home Assistant** (to-do lists, calendar, helpers, phone notifications, dashboards) | Good for reminders, alarms, room data, quick buttons. Weak as a database of batches | Low: already running | Good on Wi-Fi | It *is* the link to the Opta | $0 | Low |
| **Spreadsheet** (private) | Good for the first months: batches, harvests, exceptions, cleaning | Very low | Fair (small cells) | Manual; export to CSV for the model | $0 | Low |
| **NocoDB or Baserow** (self-hosted tables with forms) | Good forms on a phone; a real database underneath | Medium: one more service to update and back up | Good on Wi-Fi; no offline mode confirmed | Through its API | $0 | Low to medium |
| **Small custom app** (private repo, home lab, tested like the simulator) | Best: built around rack, flush and the plan; can show plan vs actual from `flow_model.js` | Medium to build, low to run, **if kept small** | As good as it's built | Direct | $0 plus your time | None: your data, your code |
| **farmOS** (self-hosted) | Fair. Assets, logs and quantities fit. The mushroom add-on (`farm_fungi`) looks unmaintained: last update Feb 2024 for version 2, and farmOS is now at version 4. The offline phone app (Field Kit) is still beta | High: a full Drupal site to run | Fair | API only; nothing ready-made | $0 | Medium |
| **Mushroom farm services** (GrowOS, Gros.farm, TurboBatch, Kinoko, MycoQR) | They match the flow, but are young, cloud-based, and aimed at farms with rooms of staff. GrowOS was still a waitlist | Low to start | Good | None found | About US$29 a month where a price is shown | High: data on their servers; export unknown |
| **General farm software** (Farmbrite, farmsoft and others) | Poor: built for fields, livestock or packhouses | Medium | Varies | None | US$29-150 a month | High |

**Verdict (judgement):**
1. Home Assistant for everything that is a reminder, an alarm or a sensor.
2. Paper rack card plus a private spreadsheet from the first inoculation.
3. After about 8 weeks of real use, a small custom diary app. Four tables are enough: batches, harvests, exceptions, jobs done. Keep it in a **private** repo with the raw data, as [controller options §6.3](./controller_ai_options.md#6-the-ai-agent-that-learns-from-the-room) already says.
4. Don't adopt farmOS. It is the right tool for a mixed farm with several people. Here it adds a server to maintain and still needs custom work for mushrooms.

The risk with the custom app is building too much. Rule: no screen is built until the spreadsheet version of it has been used for a month.

## 4. Sales: pre-orders and pickup

| Platform | Cost | Weekly availability and pickup | Notes |
|---|---|---|---|
| **Open Food Network Australia** | Free while sales are under $500 a month. Above that a contribution of about 2-3 % of sales (their pages disagree on the minimum; one table says 1 %). Card fees are extra | Built around **order cycles**: the shop opens and closes on set days, with stock per product and a pickup method. Australian farms use it for pickup-only pre-orders | Non-profit, open source, made for small producers. Customer data stays on their platform, out of this repo |
| **Square Online** | Free plan: about 2.2 % per online sale. Paid plans from about $36 a month | Pickup is included on the free plan. I could not confirm pickup time slots on the free plan | Also gives a card reader for walk-ups |
| Shopify with local pickup | From about $40-60 a month plus card fees | Works | More shop than you need |
| A form and bank transfer | $0 | Manual | Fine for the first 10 customers, messy after |

**Suggested weekly rhythm:** shop opens Sunday evening, closes Thursday evening, pickup Saturday.

**Using the model to set stock.** The model gives an expected harvest and an 80 % range for each week.
- On Sunday, list the **low end of the range** for the kg that will be picked Wednesday to Saturday.
- On Thursday, after weighing what is really in the fridge, release the rest.
- Do this by hand at first. It is two numbers a week. Automate only if it becomes a chore; I did not confirm how easy it is to set stock through the Open Food Network API.

## 5. All the ideas, ranked

Value and effort are my judgement for one person at 16 hours a week.

| # | Idea | Value | Effort | Verdict |
|---|---|---|---|---|
| 1 | **Alarm notifications that say what to do** | Very high | Low | Do first. A dead split in the wet season can cost a room |
| 2 | **Food business registration and food-safety records** (new) | Very high | Low | Required before selling. See §6 |
| 3 | **Rack-level batch records with a lot code** | High | Low | Do from the first inoculation |
| 4 | **Exceptions log** (contamination, photo, position, guess at cause) | High | Low | Same form as #3 |
| 5 | **Harvest weight per rack, per flush, per day** | High | Low | A bench scale and a typed number |
| 6 | **Maintenance reminders** (filters, CO₂ sensor check, UV lamp hours, nozzles, coil) | High | Low | Recurring to-dos in Home Assistant; run hours counted from the Opta's data |
| 7 | **Culture library** (strain, source, generation, where the backups are) (new) | High | Low | One sheet. Losing a culture stops the farm |
| 8 | **Pre-orders and pickup** | High | Low | Open Food Network |
| 9 | **Steaming record per batch** | High | Low now, medium later | A probe reading on the rack card now; the second Opta later |
| 10 | **Cleaning log** (new) | Medium | Low | A tick on the weekly sheet |
| 11 | **Backups of the records and Home Assistant** (new) | High | Low | Home lab, automatic, tested once |
| 12 | **"If I'm away" sheet** (new): what a helper must do and who gets the alarms | High | Low | One page. The farm's biggest risk is its one person |
| 13 | **Room dashboard on real data** | Medium | Low to medium | Start with Home Assistant's own history and the logic view. Add Grafana only when you want long trends |
| 14 | **Plan vs actual**, suggested next batch size | High | Medium | After 8-12 weeks of harvest data |
| 15 | **Weekly AI report** | Medium | Medium | After #14: it needs the data first |
| 16 | **"Today" screen** | Medium | Medium | Later. A printed weekly sheet does this in year one |
| 17 | **Stock reminders** | Medium | Low | The simulator already gives the monthly purchases. Add a reorder level per item in the spreadsheet |
| 18 | **Customer feedback** | Medium | Low | A note field per pickup day. Ask at the gate |
| 19 | **Real cost and margin per kg** | Medium | Medium | Quarterly, from the spreadsheet |
| 20 | **Time tracking** | Low to medium | Medium | Don't track all the time. Time each job once ([open questions §7](./open_questions.md#7-production)), then one sample week a quarter |
| 21 | **Per-bag QR labels** | Low | Medium, every week | Not in year one. Use for trials only |
| 22 | **Scale linked to Home Assistant, weight per bag** | Low | High | Skip |

### Where the earlier ideas were over-built

- **Per-bag QR for every bag.** The lineage it would carry is identical across the rack. The rack code and the layout rule give the same answer.
- **A linked scale and per-bag harvest weights.** Much time, little learning. Per rack per flush feeds the model.
- **A "Today" app before the farm runs.** The first-year week is one fixed rhythm: Friday batch, Saturday inoculation and pickup, daily harvest. A one-page weekly checklist and Home Assistant to-dos cover it. Build the screen once the plan and reality start to differ.
- **Grafana from day one.** Useful later. Home Assistant shows the same sensors today. One thing to set early: keep the raw sensor history long enough (months, not the default days) so the weekly comparison with the model has data.
- **Continuous time tracking and live margin.** Sampling gives the same answer for far less effort.

## 6. Food safety and the law (check with NT Health)

This is a summary of what I found, not legal advice.

- NT Health says a primary producer must register as a food business when **selling to the public** or altering the produce. Farm-gate sales look like selling to the public, so **assume you must register** and confirm with Environmental Health.
- Fees depend on a risk class given by the inspector: about $31 to $130 a year in 2025-26, with one class free. Apply at least 30 days before opening. A home-based food business needs approval before it starts.
- The national standards for berries, leafy vegetables and melons don't list mushrooms.
- Whole fresh produce is generally exempt from most packaged-food labelling. I could not confirm the exact rule for lot codes on pre-packed punnets. Printing the pick date and lot code on the bag or punnet is cheap and covers it.
- The Australian Mushroom Growers Association has a voluntary "Safe Mushroom" program with record sheets, written for farms that don't need a retailer audit. Ask whether it suits exotic mushrooms.

**Records worth keeping from the first sale:** fridge temperature (a sensor in Home Assistant, with an alarm), cleaning done, steaming record per batch, which lot was sold on which Saturday, and any complaint.

## 7. What must be ready, and when

| When | Ready |
|---|---|
| **Before the first inoculation** | Lot code scheme and grain-bag layout rule. Rack card and spreadsheet. Culture library sheet. Steaming record (probe reading). Cleaning tick-sheet |
| **Before the first rack enters the fruiting room** | Home Assistant reading the Opta. Alarm notifications to the phone, each with "what to do". History kept for months. Backups |
| **Before the first sale** | NT Health registration. Fridge temperature sensor and alarm. Shop on Open Food Network with the weekly cycle. Lot code on what is sold. Bench scale. "If I'm away" sheet |
| **After commissioning (8-12 weeks of data)** | Small diary app. Plan vs actual. Maintenance run-hours from real data. Weekly AI report. "Today" screen if the paper sheet is not enough |
| **Later, only if a question needs it** | Per-bag labels for trials. Grafana. Cost per kg each quarter. Second Opta's pasteurisation log feeding the batch record |

## 8. What to buy

| Item | Rough AUD | When |
|---|---|---|
| Paint markers, clipboard and laminated rack cards | $30 | Now |
| 6 laminated QR or NFC tags for the racks | $10-20 | Now |
| Bench scale, 15-30 kg, 5 g steps (my estimate) | $60-150 | Before first harvest |
| Fridge temperature sensor for Home Assistant (my estimate) | $30-60 | Before first sale |
| NT food business registration | $0-130 a year | Before first sale |
| Open Food Network | $0, then about 2-3 % of sales | Before first sale |
| Small label printer for punnets and trials (optional) | $80-300 | After testing labels |
| Software | $0 | |

**Total to start: about $150-400**, plus the sales contribution.

**Then:** run 8-12 weeks, change the spreadsheet freely, and build the diary app from what it became. Once a quarter, drop any record that costs more time than it gives back.

## 9. Data from the real room (added from the earlier discussion)

How the real room's data reaches the models and the weekly review. Nothing here controls the room: the Opta runs on its own.

**The path:**
```
Opta (Modbus TCP, up to 3 readers) ─► Home Assistant: alarms, phone dashboard, buttons
        │                                   │ built-in InfluxDB integration (or Telegraf/Node-RED reading the Opta directly)
        └─► home-lab server: InfluxDB + Grafana (long history), the logic view on real data
                                            │ a daily file of 5-minute values
                                            ▼
                          a PRIVATE repo ─► weekly review: the room model run with the real shed
                                            temperature and bag count, compared with what the sensors saw
```
- **Keep it private.** Room data, the farm diary and anything about customers go in Home Assistant, the home lab or a private repo, never in this public repo. Only summaries come here.
- **Weekly review:** a scheduled Claude session reads the week's file, runs the model, and writes a short report: how the room held, drift (filter, fans, CO₂ sensor), energy against the estimate, what the model got wrong. Any change it suggests comes as a pull request for you to approve, tested like every other change.
- **Live look when needed:** a session started from a computer on your home network can read Home Assistant or the Opta directly with a **read-only** key, to investigate something as it happens.
- **Network:** Modbus has no password. Put the Opta on its own VLAN, or allow port 502 only from Home Assistant and the server ([Opta program §6](./opta_program.md#6-home-assistant-the-modbus-register-map)). Keep sensor history for months, not Home Assistant's default 10 days.

**First-week calibration: replace the model's guesses with your room's numbers.**

| Test | How | What it fixes in the model |
|---|---|---|
| **Bag heat** | The sealed-box test ([SOP](./sop_bag_heat_test.md)) before the room is full; then confirmed in the room from how fast CO₂ rises with the fans held low | The bag heat factor: the biggest unknown, and it decides the CO₂ fan-rule question |
| **Airflow at each fan speed** | With the room empty of bags: raise CO₂ (a few minutes with the door shut and a CO₂ source, or a full rack), then hold the fans at 20, 40, 70, 100 % and time how fast CO₂ falls (a CO₂-decay test) | The fan curve (28 m³/h at 12 %, 250 at 100 % are estimates) |
| **Leaks** | The same decay test with only the exhaust running, and a pressure gauge across the wall | Shed air leaking in (the model assumes none: `infil`, `climate_sim.js`) |
| **Door** | Open the door for 10 min on a still day and watch temperature and CO₂ | The door air exchange (an assumed 250 m³/h) |
| **Heat stores** | One night with the split off and the fans low, sensors logging | How fast the room and bags warm (the model's 150 kJ/K for air and steel, ~1 W/K per bag) |
| **Split** | Its power (a Shelly energy meter) against the cooling the pre-con room needs | The split's efficiency (COP) and the electricity estimate |
| **Pressure switches** | Commissioning test 16: each switch closes at 25 % fan speed and opens with the fan off | The fan-proving rule's margins |

## Sources

- Cornell Small Farms, *Harvest to Market* guide (records): https://smallfarms.cornell.edu/wp-content/uploads/2020/03/Harvest_to_Market_Final_May29_2019.pdf
- Cornell, *Best Management Practices for Log-Based Shiitake Cultivation* (groups of logs kept together): https://www.mushroomcompany.com/resources/shiitake/CornellShiitakeGuide.pdf
- USDA, *Fresh mushroom food safety standards* (traceability, recall): https://www.ams.usda.gov/sites/default/files/media/fresh%20mushroom%20food%20safety%20standards.pdf
- Penn State Extension, mushroom food safety: https://extension.psu.edu/forage-and-food-crops/mushrooms/food-safety
- Record-keeping templates (batch ID through all records): https://mushroomgrowingtips.com/commercial-mushroom-farming/record-keeping-templates
- Grow log and lineage (contamination as a rate): https://hyphaapp.com/blog/mushroom-grow-log
- Specialty mushroom bookkeeping guide (per block or batch): https://beancount.io/blog/2026/05/23/specialty-mushroom-farm-bookkeeping-indoor-cultivators-substrate-spawn-section-263a-farming-exception-flush-yield-fresh-dried-extract-grow-kit-revenue-channels-fruiting-chamber-section-179-csa-wholesale-guide
- Vendors (marketing, not checked independently): https://turbobatchmushrooms.com/ , https://kinoko-app.com/ , https://www.mycoqr.com/qr-tracking , https://growos-landing.pages.dev/ , https://gros.farm/en-us/pricing
- farmOS: assets https://farmos.org/guide/assets/ , logs https://farmos.org/guide/logs/ , Field Kit https://github.com/farmOS/field-kit , version 4 https://farmos.org/blog/2026/farmOS-v4-and-v3.5 , `farm_fungi` https://drupal.org/project/farm_fungi , developer notes https://farmos.discourse.group/t/ongoing-farm-shane-fungi-module-notes-and-development/882
- NocoDB and Baserow compared: https://www.softr.io/blog/baserow-vs-nocodb
- Home Assistant to-do actions: https://www.home-assistant.io/actions/todo.add_item/ and to-do card: https://www.home-assistant.io/dashboards/todo-list/
- Open Food Network Australia: pricing https://about.openfoodnetwork.org.au/software-pricing/ , start selling https://about.openfoodnetwork.org.au/start-selling/ , order cycles https://guide.openfoodnetwork.org/basic-features/shopfront/order-cycle/order-cycles-for-hubs , a pickup-only farm shop https://www.newlifefarm.com.au/buy-from-the-farm
- Square Online Australia: https://squareup.com/au/en/online-store and plans https://square.com/au/en/online-store/plans
- NT Government: primary production standards https://nt.gov.au/industry/hospitality/accommodation-and-food-businesses/food-safety-and-regulations/primary-food-production/primary-production-and-processing-standards , register a food business https://nt.gov.au/industry/hospitality/accommodation-and-food-businesses/register-food-business , fees https://nt.gov.au/industry/hospitality/food-business-registration-fees , home-based listing https://ablis.business.gov.au/service/nt/home-based-food-business/47665
- Food labelling guide (exemptions, lot identification): https://www.sahealth.sa.gov.au/wps/wcm/connect/public+content/sa+health+internet/public+health/food+safety+for+businesses/composition+and+labelling+of+food/food+labelling+guide+for+businesses
- Hort Innovation, mushroom food safety project and the Safe Mushroom program: https://www.horticulture.com.au/Information-Hub/Our-Projects/Project-Reports/MU20000 and https://www.freshplaza.com/article/9493844/safe-mushroom-australian-food-safety-code-of-practice-designed-for-mushroom-farms
- Label printers: Niimbot B21 https://www.jbhifi.com.au/products/niimbot-b21-thermal-label-printer-black , Brother QL-820NWB https://www.computeralliance.com.au/?p=94576 ; autoclave-rated labels https://www.labtag.com/shop/category/thermal-transfer-autoclave-resistant-labels
