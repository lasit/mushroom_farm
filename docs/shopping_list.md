# Shopping List

*Dec 2026. Every item in the [parts list](./automation_system.md#bill-of-materials), with where to buy it. Prices are estimates in AUD; check before buying. Tick the box when ordered.*

**Total: $17,446** before contingency. With 15% contingency: **$20,063**.

What to order from interstate, in what order, and what you can buy in Darwin: see the [ordering plan](./ordering_plan.md).

Not on this list: building the pre-con room (builder), the electrician's work (farm sub-board, sub-main, circuits, labour: see the [electrician brief](./electrician_brief.md); get a quote), racks and bags. What to send each contractor: [contractor packs](./contractor_packs.md).

## 1. Controller: Siemens LOGO! 9 ($2,317)

Write and simulate the program in the free LOGO! Soft Comfort V9 demo first, then buy. All the Siemens parts are in stock at RS Australia (Dec 2026 prices below): [where to buy](./ordering_plan.md#siemens-logo-9-where-to-buy). Every LOGO! module must be a LOGO! 9 part (order number ending **-0BA3**). The fog relay is the same 6 A relay whichever fog system is chosen, so this section can be ordered before the fog decision.

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | LOGO! 9 12/24RCE base module, 6ED1052-1MD08-0BA3 | 1 | 8 DI, 4 relays, display, Ethernet | [RS Australia](https://au.rs-online.com/web/p/plcs-programmable-logic-controllers/0838491) (stock no. 838-491, $387.41 inc GST) | $387 |
| ☐ | LOGO! 9 DM8 12/24R, 6ED1055-1MB00-0BA3 | 1 | 4 spare inputs + 4 spare relays | [RS Australia](https://au.rs-online.com/web/p/plc-accessories/0838498) (stock no. 838-498, $193.89) | $194 |
| ☐ | LOGO! 9 AM4 AI/AQ, 6ED1055-1MF00-0BA3 | **3** | Two for the 4 sensors and 3 fans; the third gives 2 spare analogue inputs and 2 spare outputs, so the analogue side isn't at its limit | [RS Australia](https://au.rs-online.com/web/p/plc-accessories/0838499) (stock no. 838-499, $336.89 each) | $1,011 |
| ☐ | LOGO!Power 24 V 2.5 A, 6EP3332-6SB00-0AY0 | 1 | Powers the LOGO!, modules and sensors (about 1 A used) | [RS Australia](https://au.rs-online.com/web/p/din-rail-power-supplies/1365297) (stock no. 136-5297, $205.08) | $205 |
| ☐ | LOGO! Soft Comfort V9 licence, 6ED1058-0BA08-0YA3 (Siemens also sells a download-only version, -0BA10-0YA3) | 1 | Buy after the demo program works | [RS Australia](https://au.rs-online.com/web/p/plc-accessories/0838503) (stock no. 838-503) | $150 |
| ☐ | DIN interface relay, 24 V DC coil, 1 changeover 6 A: Finder 38.51.7.024.0050 | 1 | Lights (Q2) | [RS Australia](https://au.rs-online.com/web/p/interface-relay-modules/3864419) (stock no. 386-4419, ~$41) | $30 |
| ☐ | Fog relay + 1 spare: the same Finder 38.51.7.024.0050 | 2 | Fog (Q1). A 6 A relay is enough either way: it switches the AKIMist's solenoid valve (the compressor runs on its own outlet and pressure switch) or a small high-pressure pump (electrician confirms). The spare covers a relay failure | [RS Australia](https://au.rs-online.com/web/p/interface-relay-modules/3864419) (stock no. 386-4419) | $60 |
| ☐ | Signal generator: DFRobot FIT0778 handheld (0-22 mA, ±10 V) | 1 | Bench-test and commission every analogue input and output without the real sensors | **[Core Electronics](https://core-electronics.com.au/high-precision-handheld-signal-generator.html)** (~$45; also at [Little Bird](https://littlebirdelectronics.com.au/products/high-precision-handheld-signal-generator)) | $100 |
| ☐ | Cat6 cable and RJ45 plugs, or a small DIN Ethernet switch | 1 lot | Network link to the router (the LOGO! has Ethernet, no Wi-Fi). A switch in the box lets you plug the laptop in beside it, and is needed if you add the TDE display | Cable: Bunnings or a wholesaler. Switch: [Brainboxes SW-505, RS 124-0646](https://au.rs-online.com/web/p/network-hubs/1240646) (~$169, 5-30 V DC, DIN rail) | $80 |
| ☐ | Fused terminals for the 24 V sensor supply (4), with 5×20 mm 500 mA slow-blow fuses ([RS 563-633](https://au.rs-online.com/web/p/cartridge-fuses/0563633), pack of 10) | 1 lot | One per sensor feed. A shorted sensor cable blows its own fuse, not the whole controller | [Phoenix Contact PT 4-HESILED 24, RS 708-1699](https://au.rs-online.com/web/p/din-rail-terminal-blocks/7081699) (~$33 each, LED shows a blown fuse), or a wholesaler | $40 |
| ☐ | DIN rail 1 m (cut into two ~35 cm rows), end stops, earth terminals, ferrules + crimper | 1 lot | Neat, reliable wiring | RS: [DIN rail 1 m, 467-416](https://au.rs-online.com/web/p/din-rails/0467416), [end clamps E/UK, 10-pack, 101-2723](https://au.rs-online.com/web/p/din-rail-terminal-accessories/1012723), [earth terminal UT 4-MTD-PE/S, 804-3257](https://au.rs-online.com/web/p/din-rail-terminal-blocks/8043257) (2). **Core Electronics:** [4-point ferrule crimper](https://core-electronics.com.au/4-point-crimping-tool-for-bootlace-ferrules.html) (~$36) + a ferrule assortment 0.5-1.5 mm² | $60 |

**Optional, not in the total:** LOGO! 9 TDE display, 4.3" touch screen, 480×272 (6ED1055-4MH08-**0BA3**), mounted in the enclosure door, to read values and change settings without opening the box. [RS 838-500](https://au.rs-online.com/web/p/hmi-displays/0838500), **$421.73 inc GST** ($383.39 ex). It connects over Ethernet, so it takes a port on the DIN switch. Don't buy the -**0BA1** version: that's the LOGO! 8 TDE. Home Assistant already shows everything, so this is a nice-to-have.

## 2. Sensors ($1,590)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | CO₂ sensor, NDIR, 4-20 mA or 0-10 V, 0-2000 ppm | 1 | **Turn its self-calibration (ABC) off**: the room never sees fresh-air CO₂, so ABC would make it read low. Dwyer CDT series, duct or wall, 0-2000 ppm (cheaper; ABC can be turned off in its menu), or Vaisala GMW90 series, 0-2000 ppm, 4-20 mA (best). **Not the GMP251**: that probe reads 0-20 %, not ppm. | [element14 Australia](https://au.element14.com/) (Dwyer CDT) or [ESIS Australia](https://www.esis.com.au/) (Vaisala, by quote) | $550 |
| ☐ | Temperature/RH transmitter for high humidity, 2 × 4-20 mA: Vaisala HMT120 with HMP110 probe | 1 | Fruiting room (UI02, UI03). Holds accuracy at 85-99 % RH; the probe is interchangeable, so a spare probe swaps in for calibration | [ESIS](https://www.esis.com.au/) (Vaisala, quote) | $650 |
| ☐ | Temperature transmitter, 4-20 mA (Pt100 + transmitter) | 1 | Pre-con room (UI04); temperature only | [Control Store Australia](https://www.controlstore.com.au/), RS Australia or an instrument supplier | $150 |
| ☐ | Magnetic reed door switch, NC | 2 | Fruiting room door, pre-con door | [Wiltronics](https://www.wiltronics.com.au/) or Jaycar | $40 |
| ☐ | Float switch (leak / drain overflow) | 1 | On the pre-con floor near the drain | Jaycar or [RS Australia](https://au.rs-online.com/) | $40 |
| ☐ | Zigbee or Wi-Fi temp/RH sensors for Home Assistant | 4 | Fruiting room, pre-con room, shed, incubation (e.g. Aqara or Sonoff). Zigbee needs a coordinator on your Home Assistant. | JB Hi-Fi, Amazon AU or similar | $160 |

## 3. Fans, ducts and air ($4,607)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | Fantech Jetline EcoWatt 150 (JETLINE-150ECO) | 2 | Exhaust fan, and supply fan (in the shed, pushing into the pre-con room), EC, 0-10 V | [SCHNAP](https://schnap.com.au/fan-in-line-ec-jetline-series-150mm-jetline-150eco.html) or [iSupply Electrical](https://www.isupplyelectrical.com.au/?p=131008); compare prices, they vary | $1,900 |
| ☐ | Blauberg Centro EC 200, IP55 | 1 | Recirculation fan | [Blauberg Australia](https://blaubergventilation.com.au/): ask for the nearest stockist | $600 |
| ☐ | Siemens QBM81-3 air pressure switch, 20-300 Pa | 4 | 3 for fan failure (UI09 supply, UI10 recirculation, UI11 exhaust), 1 across the intake filter box (UI05, dirty filter) | [RS Australia](https://au.rs-online.com/web/p/pressure-calibrator-accessories/2825194), or a controls wholesaler ([Control Store](https://www.controlstore.com.au/)) | $920 |
| ☐ | Resistor 2.2 kΩ 1 W (wetting resistor) | 4 | One from each pressure-switch input (I1, I5, I6, I7) to 0 V: the QBM81-3 contacts need at least 10 mA, more than a LOGO! input draws | Jaycar or Core Electronics | ~$4 (counted in the terminals lot) |
| ☐ | Backdraft flap 150 mm (Fantech RSK150 or SJK150) | 3 | Intake (after the supply fan), supply (at P1), exhaust. Choose the light, low-resistance type (SJK150) | [Rexel](https://www.rexel.com.au/), [CNW](https://shop.cnw.com.au/) or [iSupply](https://www.isupplyelectrical.com.au/) | $150 |
| ☐ | 200 mm Y-junction with 150 mm branch, room-air grille, closed-cell insulation (Armaflex sheet + tape) | 1 set | Mixing point before the recirculation fan | Y and grille: ventilation shop (Pure Ventilation, Universal Fans) or Bunnings. Armaflex: refrigeration wholesaler (e.g. Actrol) | $120 |
| ☐ | Fabric air sock, 150-200 mm, ceiling length (~2.5 m) | 1 | Washable fabric duct, or a DIY perforated lay-flat poly tube | Fabric-duct supplier (ask for a small "fabric duct" or "air sock"), or hydroponics shops | $250 |
| ☐ | Insulated flex duct R0.6, 150 mm, 6 m | 1 | Supply side | Pure Ventilation or Universal Fans | $59 |
| ☐ | Semi-rigid aluminium duct, 150 mm, 3 m | 1 | Exhaust run | Bunnings or Mitre 10 (Deflecto) | $48 |
| ☐ | 150 mm elbows (2) and 1.5 m semi-rigid duct | 1 lot | Intake run on the shed side: filter box → fan → flap → P4 | Bunnings or Mitre 10 | $40 |
| ☐ | 150 mm elbow, 0.6 m insulated flex, small grille | 1 lot | Pre-con side of P4: turns the fresh air up a short insulated riser so it is released high, under the split (condensation fix) | Pure Ventilation, Universal Fans or Bunnings | $45 |
| ☐ | Duct clamps 150 mm, aluminium tape, wall flanges/grilles | 1 lot |  | Bunnings | $75 |
| ☐ | Intake filter box, **HEPA-ready**: one 592 × 287 frame (stood upright), deep slot (~300 mm) for an F7 bag now (F9 or H13 later), separate G4 slot, gasketed seal, pressure taps, 150 mm round outlet | 1 | Shed side of the pre-con far end wall, before the supply fan. See [fog and filter options](./fog_and_filter_options.md#part-2-intake-filter) | [Camfil](https://www.camfil.com/en-au/) (ducted housings), [AES Environmental](https://www.aesenvironmental.com.au/product-showcase/air-filtration/) or [Filter Makers](https://filtermakers.com.au/), by quote | $400 |

## 4. Fog and water ($2,780)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | High-pressure (70 bar) fog kit: pump with bypass, 4-6 fine nozzles, line, relay input | 1 | Small kit for a 9 m² room, about 2-4 L/h at the nozzles. Get 2-3 quotes; the Mistify M-100 price is the budget, but its supplier could not be confirmed online (Dec 2026) | [Tecpro Australia](https://www.tecpro.com.au/) (Fog 70 range), [Coolmist](https://products.coolmist.com.au/ranges/mist-pumps), [Mistafog](https://mistafog.com.au/) | $1,875 |
| ☐ | High-pressure line extension (pump to nozzles) | 1 lot |  | Fog kit supplier, ordered with the kit | $80 |
| ☐ | TDS meter | 1 | Test the mains water first: under ~100 ppm needs nothing; above ~200 ppm add a small RO unit before the tank (no fogger removes dissolved minerals) | Bunnings, hydroponics shop or Amazon AU | $25 |
| ☐ | 5 µm sediment filter | 1 | Before the UV | [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) or Bunnings | $50 |
| ☐ | UV sterilizer, 12 L/min, 240 V | 1 |  | [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) or [Shield Water Filter](https://shieldwaterfilter.com.au/) | $250 |
| ☐ | Water tank 100 L + float valve | 1 | In the pre-con room. Auto-refills from mains (P7) | Bunnings or [Irrigation Warehouse](https://www.irrigationwarehouse.com.au/) | $100 |
| ☐ | Mains feed: isolation valve, pressure-limiting valve (~350 kPa), dual check valve (backflow) | 1 lot | The plumber connects mains to the tank; the float-valve outlet also sits above the overflow (air gap) | Reece or a Darwin plumbing supplier | $120 |
| ☐ | Tank fittings, float valve parts, overflow fitting and drain line | 1 lot |  | Bunnings or Reece | $80 |
| ☐ | Pump mounting bracket + vibration pads | 1 |  | Bunnings | $50 |
| ☐ | Tank stand, 200 mm high, + drip tray about 850 × 600 with a drain spigot | 1 | Tank overflow empties into the tray; filter changes and drips land in it | Bunnings, or a plumbing supplier ("safe tray") | $100 |
| ☐ | 25 mm PVC pipe (~3.5 m) + fittings | 1 lot | Tray drain, low along the back and far end walls to P9 | Bunnings or Reece | $40 |
| ☐ | Small shallow tray for the leak float | 1 | Under the split: trips on a blocked drain, not on a few drops | Bunnings or a kitchen shop | $10 |

## 5. Cooling ($3,642)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | 3.5 kW inverter wall split, supplied and installed | 1 | CoolBot-compatible model, coastal coil, auto-restart on, isolator. See the [installer brief](./cooling_unit_contractor_brief.md). | Local Darwin air-conditioning installer (get 2-3 quotes) | $2,800 |
| ☐ | CoolBot Pro (Australian/NZ version) | 1 | You fit it yourself. Wi-Fi alerts outside the US are email only | [ActiveVista](https://www.activevista.com.au/product/coolbot-pro) ($841.59 inc GST) or [CoolBot Australia](https://coolbot.com.au/) | $842 |

## 6. Electrical ($960)

Most of this the electrician supplies; listed so you can check the quote.

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | Shielded instrument cable (4-20 mA) | 50 m | Sensors | Electrical wholesaler | $150 |
| ☐ | Control cable (0-10 V) | 30 m | Fans | Electrical wholesaler | $60 |
| ☐ | Cable glands and terminals | 1 lot |  | Electrical wholesaler | $100 |
| ☐ | DIN timer relay, "maximum on" function, 30 min | 1 | Hard-wired fog interlock: the fog pump can't run more than 30 min at a time, even if the controller hangs. 24 V model: it sits in the fog relay's 24 V coil circuit with the tank and leak floats, so no float carries 240 V. Simple single-contact floats are enough | Electrical wholesaler | $60 |
| ☐ | IP68 cable glands | 1 pack | Enclosure entries | [RS Australia](https://au.rs-online.com/) | $50 |
| ☐ | IP66 polycarbonate enclosure, about 500 H × 400 W × 200 D, **with mounting plate** | 1 | Holds the LOGO! 9 and modules, power supply, relays, switch; TDE in the door | The electrician, or a Darwin wholesaler (NHP, Rexel, L&H): ~$150-250. Not RS (RS PRO 277-3602 has no plate; the Fibox with plate is $688) | $180 |
| ☐ | IP65 power outlets (Clipsal or similar) | 4 |  | Electrical wholesaler or Bunnings | $160 |
| ☐ | Manual override panel (3 switches) | 1 | Fans, fog, all-off | Electrical wholesaler | $150 |
| ☐ | 240 V run + IP65 outlet in the pre-con room | 1 | Fog pump | Electrician | $50 |

## 7. Lights and alerts ($180)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | LED batten, IP65 (vapour-proof), 1.2 m, ~20 W, daylight 5,000-6,500 K | 2 | On/off only. Mushrooms need ~500 lux, not a grow light. | Electrical wholesaler (Rexel, L&H) or Bunnings | $120 |
| ☐ | Shelly Wi-Fi dry-contact input (e.g. Shelly Plus Uni or i4) | 1 | Reads the LOGO! alarm relay (Q3) for Home Assistant | Shelly online store or electrical wholesalers | $60 |

## 8. Hole fittings and sealants ($270)

See [the hole method](./sop_wall_holes_method.md). The builder may supply some of these.

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | 150 mm galvanised flanged collar (spigot) | 4 | P1 and P4 (one each side), F1 | Ventilation shop or Bunnings | $80 |
| ☐ | Neutral-cure silicone or MS-polymer sealant | 3 tubes | Under every flange, around pipes. Not solvent-based (it melts polystyrene foam). | Bunnings | $45 |
| ☐ | Low-expansion polyurethane gap foam | 2 cans | Fills the gap between sleeve and panel foam | Bunnings | $30 |
| ☐ | Air-conditioning duct-seal putty | 1 | Seals the inside of conduits and the split hole | Refrigeration wholesaler (e.g. Actrol) or Bunnings | $15 |
| ☐ | Rubber grommets, assorted | 1 pack | Fog line, water pipe, overflow | Bunnings or Jaycar | $20 |
| ☐ | Small P-traps or waterless trap valves (20-25 mm) | 2 | On the split condensate drain (at B3) and the tank overflow (P9), so air can't blow through | Bunnings or Reece | $40 |
| ☐ | 150 → 125 mm reducer, 125 mm sleeve (~300 mm) and a 125 mm exterior cowl or louvre with bird mesh | 1 set | Exhaust through the brick (B1, ~130 mm core) | Bunnings or ventilation shop | $40 |

## 9. Spares ($1,100)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | Spare HMP110 humidity probe | 1 | Swap it in each year or two and send the other for calibration | [ESIS](https://www.esis.com.au/) | $350 |
| ☐ | Spare CO₂ sensor | 1 | Same model as the main one | As above | $550 |
| ☐ | Spare door switches | 2 |  | [Wiltronics](https://www.wiltronics.com.au/) | $40 |
| ☐ | Spare UV lamp | 1 |  | UV sterilizer supplier | $80 |
| ☐ | Spare fog nozzles | 1 pack |  | Fog kit supplier | $50 |
| ☐ | Sediment filter cartridges | 3-pack |  | Bunnings or filter supplier | $30 |

## By shop: one trip each

| Shop | What |
|---|---|
| **RS Australia** (online) | LOGO! 9 base, DM8, 3 × AM4, power supply, Soft Comfort V9, TDE display, 3 relays, fused terminals + fuses, earth terminals, end stops, DIN rail, Ethernet switch |
| **Core Electronics** (online) | Signal generator (DFRobot FIT0778), ferrule crimper + ferrules |
| **Electrical wholesaler** (Rexel, L&H or similar) | Cables, glands, enclosure, outlets, override switches, backdraft flaps, LED battens |
| **SCHNAP / iSupply** (online) | 2 × Fantech Jetline EcoWatt 150 |
| **Blauberg stockist** | Centro EC 200 |
| **RS Australia** (online) | 4 × QBM81-3 pressure switches, IP68 glands, float switch |
| **element14 / Control Store / ESIS** (online) | CO₂ sensor, HMT120 + spare probe, pre-con temperature transmitter |
| **Fog kit supplier** (Tecpro, Coolmist or Mistafog, by quote) | Fog kit, line, spare nozzles |
| **Water filter supplier** | Sediment filter, UV sterilizer, spare lamp |
| **Bunnings** | Tank, fittings, semi-rigid duct, clamps, tape, flanges, sealant, gap foam, grommets, traps, cowl, elbows |
| **Ventilation shop** (Pure Ventilation, Universal Fans) | Insulated flex duct, Y-junction, grille, collars |
| **Refrigeration wholesaler** (e.g. Actrol) | Armaflex insulation and tape, duct-seal putty |
| **Filter supplier** (Camfil, AES Environmental, Filter Makers) | Intake filter housing, G4 + F7 filters |
| **JB Hi-Fi / Amazon AU, Shelly store** | Home Assistant sensors, Shelly input |
| **ActiveVista or CoolBot Australia** (online) | CoolBot Pro |
| **Local AC installer** | 3.5 kW split, supplied and installed |
