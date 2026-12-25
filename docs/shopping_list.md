# Shopping List

*Dec 2026. Every item in the [parts list](./automation_system.md#bill-of-materials), with where to buy it. Prices are estimates in AUD; check before buying. Tick the box when ordered.*

**Total: $20,141** before contingency. With 15% contingency: **$23,162**. The fog is budgeted on the **AKIMist dry fog** (our own rounded allowance, compressor and water feed pump added, Dec 2026). The fog choice is still open; the old high-pressure kit was $1,875 but real quotes came in well above that ([fog options](./fog_and_filter_options.md#quotes-received-dec-2026)). The future pasteurisation controller (section 10, ~$1,494) is not in this total.

What to order from interstate, in what order, and what you can buy in Darwin: see the [ordering plan](./ordering_plan.md).

Not on this list: building the pre-con room (builder), the electrician's work (farm sub-board, sub-main, circuits, labour: see the [electrician brief](./electrician_brief.md); get a quote), racks and bags. What to send each contractor: [contractor packs](./contractor_packs.md).

## 1. Controller: Arduino Opta RS485 ($1,857)

The program is written and tested first (by the AI agent, in this repo, against the room model), then the parts are bought: [Opta control system](./opta_system.md). The Opta and its modules are in stock at Core Electronics (Dec 2026 prices below); element14, DigiKey AU and RS also sell them: [where to buy](./ordering_plan.md#arduino-opta-where-to-buy). Buy the **RS485** model (Finder calls it "Opta Plus"), not the Lite (no RS485) or the WiFi (Wi-Fi not needed). The fog relay is the same 6 A relay whichever fog system is chosen, so this section can be ordered before the fog decision.

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | Arduino Opta RS485 ("Opta Plus"), AFX00001 | 1 | 8 inputs, 4 relays (10 A), Ethernet, RS485, clock | [Core Electronics](https://core-electronics.com.au/) ($294.95 inc GST), element14 AU, DigiKey AU | $295 |
| ☐ | Opta Analog Expansion A0602, AFX00007 | **2** | #1: the 4 sensors (4-20 mA) and the exhaust and supply fans (0-10 V). #2: the recirculation fan, plus 6 spare channels. At most 2 outputs per module, so 3 fans need two | [Core Electronics](https://core-electronics.com.au/arduino-pro-opta-ext-a0602.html) ($394.95 each) | $790 |
| ☐ | Opta Digital Expansion D1608E, AFX00005 | 1 | 16 spare inputs + 8 spare relays (purge button, second leak float, AKIMist air switch, a heater) | [Core Electronics](https://core-electronics.com.au/) ($269.95) | $270 |
| ☐ | Finder 78 series 24 V DC 2.5 A DIN power supply, 78.60.1.230.2402 | 1 | Powers the Opta, modules and sensors (about 1.25 A used) | [element14 AU](https://au.element14.com/) ($154.33 inc GST), or any DIN 24 V DC supply ≥ 2.5 A | $154 |
| ☐ | DIN interface relay, 24 V DC coil, 1 changeover 6 A: Finder 38.51.7.024.0050 | 1 | Lights (relay 2) | [RS Australia](https://au.rs-online.com/web/p/interface-relay-modules/3864419) (stock no. 386-4419, ~$41) | $41 |
| ☐ | Fog relay + 1 spare: the same Finder 38.51.7.024.0050 | 2 | Fog (relay 1). It switches the AKIMist's solenoid valve **and the water feed pump** (the compressor runs on its own outlet and pressure switch), or a small high-pressure pump. The electrician checks the pump's starting current against the relay's 6 A, and adds a contactor if it is too much. The spare covers a relay failure | [RS Australia](https://au.rs-online.com/web/p/interface-relay-modules/3864419) (stock no. 386-4419, ~$41 each) | $82 |
| ☐ | Signal generator: DFRobot FIT0778 handheld (0-22 mA, ±10 V) | 1 | Bench-test and commission every analogue input and output without the real sensors | **[Core Electronics](https://core-electronics.com.au/high-precision-handheld-signal-generator.html)** (~$45; also at [Little Bird](https://littlebirdelectronics.com.au/products/high-precision-handheld-signal-generator)) | $45 |
| ☐ | Cat6 cable and RJ45 plugs, or a small DIN Ethernet switch | 1 lot | Network link to the router (the Opta RS485 has Ethernet, no Wi-Fi). A switch in the box lets you plug the laptop in beside it, and is needed if you add a door panel | Cable: Bunnings or a wholesaler. Switch: [Brainboxes SW-505, RS 124-0646](https://au.rs-online.com/web/p/network-hubs/1240646) (~$169, 5-30 V DC, DIN rail) | $80 |
| ☐ | Fused terminals for the 24 V sensor supply (4), with 5×20 mm 500 mA slow-blow fuses ([RS 563-633](https://au.rs-online.com/web/p/cartridge-fuses/0563633), pack of 10) | 1 lot | One per sensor feed. A shorted sensor cable blows its own fuse, not the whole controller | [Phoenix Contact PT 4-HESILED 24, RS 708-1699](https://au.rs-online.com/web/p/din-rail-terminal-blocks/7081699) (~$33 each, LED shows a blown fuse), or a wholesaler | $40 |
| ☐ | DIN rail 1 m (cut into two ~35 cm rows), end stops, earth terminals, ferrules + crimper | 1 lot | Neat, reliable wiring | RS: [DIN rail 1 m, 467-416](https://au.rs-online.com/web/p/din-rails/0467416), [end clamps E/UK, 10-pack, 101-2723](https://au.rs-online.com/web/p/din-rail-terminal-accessories/1012723), [earth terminal UT 4-MTD-PE/S, 804-3257](https://au.rs-online.com/web/p/din-rail-terminal-blocks/8043257) (2). **Core Electronics:** [4-point ferrule crimper](https://core-electronics.com.au/4-point-crimping-tool-for-bootlace-ferrules.html) (~$36) + a ferrule assortment 0.5-1.5 mm², **only if you wire the box yourself** (the electrician has one) | $60 |

No software to buy: the program is built with free tools (arduino-cli), and uploaded with a USB-C cable (any data cable, ~$15).

**Optional, not in the total:**
- **7" touch panel in the enclosure door** (Weintek cMT-X or MT8000iP, Modbus TCP over the Ethernet switch, IP65 front), to read values and change settings without opening the box. ~$900-1,100 by quote from a Weintek distributor; a Kinco GL070E is a ~$300 budget option. Home Assistant already shows everything, so this is a nice-to-have. See [screens](./opta_system.md#5-screens).
- **Spare Opta RS485 + one A0602** (~$690): a bench test rig that plays the room for the controller, and a ready spare if a controller fails. See [testing](./opta_system.md#8-simulation-and-testing-what-is-and-isnt-possible).
- **Finder 7M energy meter, Modbus RTU** (~$150-200 each) on the RS485 port, to measure the split or the fog separately.

## 2. Sensors ($1,925)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | CO₂ sensor, NDIR, 4-20 mA or 0-10 V, 0-2000 ppm | 1 | **Turn its self-calibration (ABC) off**: the room never sees fresh-air CO₂, so ABC would make it read low. Dwyer CDT series, duct or wall, 0-2000 ppm (cheaper; ABC can be turned off in its menu), or Vaisala GMW90 series, 0-2000 ppm, 4-20 mA (best). **Not the GMP251**: that probe reads 0-20 %, not ppm. | [element14 Australia](https://au.element14.com/) (Dwyer CDT) or [ESIS Australia](https://www.esis.com.au/) (Vaisala, by quote) | $550 |
| ☐ | Temperature/RH transmitter for high humidity, 2 × 4-20 mA: Vaisala HMT120 with HMP110 probe | 1 | Fruiting room (UI02, UI03). Holds accuracy at 85-99 % RH; the probe is interchangeable, so a spare probe swaps in for calibration | [ESIS](https://www.esis.com.au/) (Vaisala, quote) | $650 |
| ☐ | Temperature transmitter, 4-20 mA (Pt100 + transmitter) | 1 | Pre-con room (UI04); temperature only | [Control Store Australia](https://www.controlstore.com.au/), RS Australia or an instrument supplier | $150 |
| ☐ | Magnetic reed door switch, NC | 2 | Fruiting room door, pre-con door | [Wiltronics](https://www.wiltronics.com.au/) or Jaycar | $40 |
| ☐ | Float switch, single contact, all the same model | 2 | One in the water tank (tank low, UI08), one in the small tray under the split (leak, UI12). Both are part of the fog safety chain. Spares: see [spare parts](./spare_parts.md) | Jaycar or [RS Australia](https://au.rs-online.com/) | $80 |
| ☐ | Zigbee or Wi-Fi temp/RH sensors for Home Assistant | 4 | Fruiting room, pre-con room, shed, incubation (e.g. Aqara or Sonoff). Zigbee needs a coordinator on your Home Assistant. | JB Hi-Fi, Amazon AU or similar | $160 |
| ☐ | CO₂ logger, 0-9,999 ppm, logs every minute: **Aranet4 Home** | 1 | First the [bag heat test](./sop_bag_heat_test.md) (with an esky and a small USB fan you may already have), then it stays in the fruiting room as the independent CO₂ cross-check for Home Assistant ([control sequences §8](./control_sequences.md#8-recommendations)) | Aranet's Australian distributor or Amazon AU (~$290-300) | $295 |

## 3. Fans, ducts and air ($3,897)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | Fantech Jetline EcoWatt 150 (JETLINE-150ECO) | 2 | **Buy one first**, once the seller has answered in writing, with one flap, for the [bench test](./sop_fan_flap_bench_test.md). Exhaust fan, and supply fan (in the shed, pushing into the pre-con room), EC, 0-10 V | [SCHNAP](https://schnap.com.au/fan-in-line-ec-jetline-series-150mm-jetline-150eco.html) or [iSupply Electrical](https://www.isupplyelectrical.com.au/?p=131008); compare prices, they vary | $1,900 |
| ☐ | Blauberg Centro EC 200 | 1 | Recirculation fan. **Confirm its IP rating before buying** ([why](./automation_system.md#ec-inline-fans)) | [Blauberg Australia](https://blaubergventilation.com.au/): ask for the nearest stockist | $600 |
| ☐ | Air pressure switch, **Dwyer ADPS-03-2-N** (50-500 Pa) | 1 | Intake filter box (UI05, dirty filter). **Don't order yet:** our clean filter makes about 20 Pa and a dirty one 30-70, below this switch's range ([note](./automation_system.md#ec-inline-fans)) | [Dwyer Omega Australia](https://au.omega.com/pptst/ADPS-SERIES.html) (AUD 32.63, made to order, ~2 weeks) | $36 |
| ☐ | Air pressure switch, **Dwyer ADPS-04-2-N** (30-400 Pa) | 3 | **Don't order yet:** the range may be too high for the supply fan ([note](./automation_system.md#ec-inline-fans)). Fan failure: UI09 supply, UI10 recirculation, UI11 exhaust. The supply and exhaust fans make too little pressure at their 12 % baseline for any switch, so the program checks them above 30 % and bumps them for 90 s once an hour ([fan proving](./control_sequences.md#31-fresh-air-fans-uo01-exhaust-uo02-supply)). The "-C" kit versions and the lower-range ADPS-08 were 22 weeks; the plain "-N" switches are the same, without tubing (next line) | [Dwyer Omega Australia](https://au.omega.com/pptst/ADPS-SERIES.html) (AUD 37.29 each, ~2 weeks) | $126 |
| ☐ | Tubing and pressure taps for the 4 switches: ~10 m of **6 mm inside-diameter** silicone or PVC tube, 8 straight barbed connectors for 6 mm tube | 1 lot | What the "-C" kit would have had. How to make them: [below](#pressure-switch-tubes-how-to-make-them) | Bunnings, Supercheap Auto (fuel/vacuum line), a hydroponics or aquarium shop | $28 |
| ☐ | Resistor 2.2 kΩ 1 W (wetting resistor) | 4 | One from each pressure-switch input (I1, I5, I6, I7) to 0 V: the switch contacts need at least 10 mA, more than an Opta input draws (~2.7 mA) | Jaycar or Core Electronics | ~$4 (counted in the terminals lot) |
| ☐ | Backdraft flap 150 mm, light gravity type (Fantech SJK150) | 3 | **Not confirmed yet (26 Dec 2026):** we are waiting for the supplier to say that this flap opens at low airflow. Don't order any flap until then. Intake (after the supply fan), supply (at P1), exhaust. All the same model. **Not the spring type (RSK150):** it needs more pressure than the supply fan makes at low speed. **Buy one first**, with one fan, and do the [bench test](./sop_fan_flap_bench_test.md). Order the others when it passes | [Rexel](https://www.rexel.com.au/), [CNW](https://shop.cnw.com.au/) or [iSupply](https://www.isupplyelectrical.com.au/) | $150 |
| ☐ | Recirculation intake: short 200 mm duct, flared mouth (reducer or bell mouth), guard mesh. Plus a 150 mm grille for the P1 flap, and closed-cell insulation (Armaflex sheet + tape) | 1 set | Faces the P1 tube across a 100-150 mm open gap; never joined to it | Duct and grille: ventilation shop (Pure Ventilation, Universal Fans) or Bunnings. Armaflex: refrigeration wholesaler (e.g. Actrol) | $120 |
| ☐ | Fabric air sock, 150-200 mm, ceiling length (~2.5 m) | 1 | Washable fabric duct, or a DIY perforated lay-flat poly tube | Fabric-duct supplier (ask for a small "fabric duct" or "air sock"), or hydroponics shops | $250 |
| ☐ | 200 mm duct, about 0.9 m | 1 | From the recirculation fan to the sock (our own allowance, not a price found) | Ventilation shop | $59 |
| ☐ | Pressure gauge (differential manometer) reading **0.1 Pa**, and a vane air meter | 1 each | The gauge is needed for the [bench test](./sop_fan_flap_bench_test.md), both for the start-up measurements. Buy or hire | Instrument shop or hire firm | To price (from the contingency) |
| ☐ | Semi-rigid aluminium duct, 150 mm, 3 m | 1 | Exhaust run. **Not enough for the run as drawn** (about 4 m, with bends): set the quantity and the elbows once the exhaust hole is placed, so the cost here will go up | Bunnings or Mitre 10 (Deflecto) | $48 |
| ☐ | 150 mm **smooth** elbows (3), bend radius about 150 mm, and 1 m smooth rigid duct (box to first elbow about 250 mm, riser about 400 mm, short pieces). **Measure an elbow before buying:** from its centre line to its end, no more than 165 mm, or the run doesn't fit | 1 lot | Intake run on the shed side: filter box → elbow up → riser → elbow → fan (level) → flap (level) → elbow → P4. Not ribbed flexible bends: they lose several times more pressure | Bunnings, Mitre 10 or a ventilation shop | $60 |
| ☐ | Stand for the filter box (underside about 140 mm off the floor) and a support that holds the supply fan and flap level, about 1200 mm high | 1 lot | Intake, shed side. Keep the back legs clear of the tray drain pipe along the wall | Bunnings (angle or strut) | To price (from the contingency) |
| ☐ | 150 mm elbow, closed-cell insulation, small grille | 1 lot | Pre-con side of P4: turns the fresh air up so it is released high, under the split (condensation fix) | Pure Ventilation, Universal Fans or Bunnings | $45 |
| ☐ | Duct clamps 150 mm, aluminium tape, wall flanges/grilles | 1 lot |  | Bunnings | $75 |
| ☐ | Duct clamps **with rubber sleeve**: 12 × 150 mm, 2 × 200 mm | 14 | 150 mm: every joint of the intake run (10) and the flap and grille at P1 (2). 200 mm: the recirculation fan. So each fan and flap lifts out with a screwdriver | Ventilation shop | To price (from the contingency) |
| ☐ | Intake filter box, **HEPA-ready**: one 592 × 287 frame (stood upright), deep slot (~550 mm, for a 520 mm F9 bag later) for an F7 bag now (F9 or H13 later), separate G4 slot, gasketed seal, pressure taps, 150 mm round outlet | 1 | Shed side of the pre-con far end wall, before the supply fan. See [fog and filter options](./fog_and_filter_options.md#part-2-intake-filter) | Filters and two stainless holding frames: [Camfil](https://www.camfil.com/en-au/) (quoted Dec 2026, [offer](./fog_and_filter_options.md#camfils-offer-dec-2026)). Box: Air Diffusion Agencies, [AES Environmental](https://www.aesenvironmental.com.au/product-showcase/air-filtration/) or [Filter Makers](https://filtermakers.com.au/) by quote, or a sealed DIY plenum | $400 |

### Pressure-switch tubes: how to make them

Each switch has two barbed ports, **+** (high pressure) and **−** (low pressure), and needs one tube to each side of what it watches. 4 switches = 8 tubes and 8 taps.

**Buy** (hardware, auto-parts, hydroponics or aquarium shop):
- About 10 m of **6 mm inside-diameter** tube. Silicone stays soft in the heat; clear PVC is fine. Push it onto a switch port in the shop, or bring the switch: it should grip firmly. Not the "1/4 inch" micro-irrigation tube: that is only 4 mm inside.
- 8 **straight barbed connectors** for 6 mm tube (nylon or brass). These become the pressure taps.
- Neutral-cure silicone (already in section 8) and a few cable ties or P-clips.

**Make and fit:**
1. **Mount each switch** on the wall or a bracket beside its fan, not on the fan casing (vibration). Fit it the way the leaflet in the box shows (ports pointing down).
2. **Taps:** drill a hole just big enough for the connector's barb (about 6 mm) through the duct or the filter-box wall. Where possible, keep it about 150 mm from a bend or the fan's mouth, where the air is calmer. Push a connector in until one barb is inside, then seal around it outside with silicone and let it cure.
3. **Which side goes where:**
   | Switch | **+** tube to | **−** tube to |
   |---|---|---|
   | Fans (UI09 supply, UI10 recirculation, UI11 exhaust) | the fan's **outlet** side | the fan's **inlet** side |
   | Filter (UI05) | **before** the filter (shed side) | **after** the filter (between the filter and the supply fan) |
4. **Tubes:** as short as practical, no kinks. Run them **downhill from the switch to the taps**, with no low loops, so any condensation drains back into the duct instead of sitting in the tube.
5. **Check and set:**
   - **Fans:** with the fan off, the contact is open. At 25 % it should close; watch the Opta input light or use a multimeter. If it won't close at 25 % even with the dial at its lowest, the switch's range is too high for that fan.
   - **Filter:** set about 30 Pa, or 1.5 times the reading across a clean filter at full fan.
   - Commissioning tests 15-17 then prove all four ([control sequences §10](./control_sequences.md#10-commissioning-tests)).

## 4. Fog and water ($6,310)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | AKIMist E dry fog unit (Ikeuchi), 2 nozzles, with solenoid valve kit and air-filtration kit | 1 | Hangs high in the fruiting room; our fog relay opens its solenoid valve and starts the water feed pump. Run at about 0.2 MPa, one nozzle plugged if it wets. **This is the plan; order it only after Tecpro's answers.** High-pressure fog is the fallback. See [fog options](./fog_and_filter_options.md#tecpros-formal-quote-and-the-akimist-manual-21-dec-2026) | [Tecpro Australia](https://www.tecpro.com.au/) (our own rounded allowance, compressor not included) | $4,000 |
| ☐ | Air compressor, oil-free, "silent", 40-50 L tank, at least 80-100 L/min real air delivery | 1 | Outside, under cover. Starts and stops on its own pressure switch; the controller never switches it. See [Darwin options](./fog_and_filter_options.md#part-1-humidifier) | Supercheap Auto Darwin (ToolPRO Air 40 L 2.5 HP, first choice), Total Tools or Sydney Tools Winnellie | $430 |
| ☐ | Air treatment: water separator, coalescing filter, regulator (FRL), auto-drain on the tank | 1 lot | Regulator set to about 3 bar; the AKIMist air kit's own regulator then sets 2 bar for the nozzles | Compressor or pneumatics shop | $275 |
| ☐ | 10 mm nylon/PU air hose, push-fit fittings, ball valve, and a small vent valve with a gauge | 1 lot | The vent valve and gauge go beside the fog valve, **on its compressor side**, to empty the hose before any work on it. About 11 m for the air (compressor to the pre-con room, then through P2 to the unit) and about 4 m of water tube from the feed pump to the unit | Pneumatics shop or Supercheap Auto | $80 |
| ☐ | Pressure switch on the air line | 1 | For a "no air" alarm, to a spare D1608E input. The program doesn't read it yet | Pneumatics shop or RS | $50 |
| ☐ | Vented, roofed compressor box on a paver base, and a weatherproof 10 A outlet | 1 | Louvres top and bottom, out of the sun, 150 mm clear all round. Outlet by the electrician, always on | DIY (Bunnings); electrician | $300 |
| ☐ | Water feed pump with small pressure tank and regulator (0.5-2 bar) | 1 | The unit hangs high and needs 0.05-0.2 MPa at its water inlet; the floor tank can't feed it by gravity. **Being confirmed with Tecpro** | Pump or irrigation shop, Bunnings, or the plumber | $350 |
| ☐ | Water purification (RO, maybe with a deioniser) | 1 | **Not in the total.** The AKIMist wants 0.07-10 µS/cm water, much purer than most tap water. Size it once the TDS reading and Tecpro's answer are in | Water filter supplier | ~$300-600 |
| ☐ | TDS meter | 1 | Test the mains water first, and send the reading to Tecpro: it decides the water purification line above (no fogger removes dissolved minerals) | Bunnings, hydroponics shop or Amazon AU | $25 |
| ☐ | 5 µm sediment filter | 1 | Before the UV | [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) or Bunnings | $50 |
| ☐ | UV sterilizer, 12 L/min, 240 V | 1 |  | [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) or [Shield Water Filter](https://shieldwaterfilter.com.au/) | $250 |
| ☐ | Water tank 100 L + float valve | 1 | In the pre-con room. Auto-refills from mains (P7) | Bunnings or [Irrigation Warehouse](https://www.irrigationwarehouse.com.au/) | $100 |
| ☐ | Mains feed: isolation valve, pressure-limiting valve (~350 kPa), dual check valve (backflow) | 1 lot | The plumber connects mains to the tank; the float-valve outlet also sits above the overflow (air gap) | Reece or a Darwin plumbing supplier | $120 |
| ☐ | Tank fittings, float valve parts, overflow fitting and drain line | 1 lot |  | Bunnings or Reece | $80 |
| ☐ | Water feed pump mounting bracket + vibration pads | 1 |  | Bunnings | $50 |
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
| ☐ | DIN timer relay, "maximum on" function, 30 min | 1 | Hard-wired fog interlock: the fog valve and the feed pump can't run more than 30 min at a time, even if the controller hangs. 24 V model: it sits in the fog relay's 24 V coil circuit with the tank and leak floats, so no float carries 240 V. Simple single-contact floats are enough | Electrical wholesaler | $60 |
| ☐ | IP68 cable glands | 1 pack | Enclosure entries | [RS Australia](https://au.rs-online.com/) | $50 |
| ☐ | IP66 polycarbonate enclosure, about 500 H × 400 W × 200 D, **with mounting plate** | 1 | Holds the Opta and modules, power supply, relays, switch; room for a 7" panel in the door later | The electrician, or a Darwin wholesaler (NHP, Rexel, L&H): ~$150-250. Not RS (RS PRO 277-3602 has no plate; the Fibox with plate is $688) | $180 |
| ☐ | IP65 power outlets (Clipsal or similar) | 4 |  | Electrical wholesaler or Bunnings | $160 |
| ☐ | Manual override panel | 1 | Two OFF/AUTO/ON switches: fans and fog. **The fans also need three manual 0-10 V speed knobs with their own small 24 V supply**, or ON does nothing when the controller is dead: the electrician proposes them, to price (from the contingency). The all-off is the sub-board's main switch "FARM: ALL OFF" (see the [electrician brief](./electrician_brief.md)) | Electrical wholesaler | $150 |
| ☐ | 240 V run + IP65 outlet in the pre-con room | 1 | Water feed pump, switched by the fog relay together with the valve | Electrician | $50 |

## 7. Lights and alerts ($180)

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | LED batten, IP65 (vapour-proof), 1.2 m, ~20 W, daylight 5,000-6,500 K | 2 | On/off only. Mushrooms need ~500 lux, not a grow light. | Electrical wholesaler (Rexel, L&H) or Bunnings | $120 |
| ☐ | Shelly Wi-Fi dry-contact input (Shelly Plus Uni, or the **DC** version of the i4; not the mains one, whose inputs carry 240 V) | 1 | Reads the Opta alarm relay (relay 3) for Home Assistant | Shelly online store or electrical wholesalers | $60 |

## 8. Hole fittings and sealants ($270)

See [the hole method](./sop_wall_holes_method.md). The builder may supply some of these.

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | Fixed 150 mm smooth galvanised tube, 2, **each as long as its wall is thick + 100 mm**, each with 2 loose flange rings. And 150 mm flanged collar (spigot), 2 | 1 lot | Tubes: P1 and P4 (50 mm proud each side, for the clamps). Measure both walls first: 200 mm for a 100 mm wall, 250 mm for a 150 mm one. Collars: F1 | Ventilation shop or Bunnings | $80 |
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
| ☐ | Spare fog nozzle parts | 1 pack | Ask Tecpro what wears on the AKIMist nozzle | Fog supplier | $50 |
| ☐ | Sediment filter cartridges | 3-pack |  | Bunnings or filter supplier | $30 |

## By shop: one trip each

| Shop | What |
|---|---|
| **Core Electronics** (online) | Opta RS485, 2 × A0602, D1608E, signal generator (DFRobot FIT0778; needed first, for the fan bench test), ferrule crimper + ferrules |
| **element14 AU** (online) | Finder 78 series 24 V power supply |
| **Dwyer Omega Australia** (online) | 1 × ADPS-03-2-N, 3 × ADPS-04-2-N pressure switches. **Not yet:** the models are chosen after the bench test |
| **RS Australia** (online, one cart) | 3 Finder relays, fused terminals + fuses, earth terminals, end stops, DIN rail, Ethernet switch, IP68 glands, float switch. **Remove the old LOGO! parts** from the cart: 12/24RCE base, DM8, 3 × AM4, Soft Comfort licence, TDE display. The LOGO!Power 24 V supply can stay if you prefer it to the Finder one (it works with the Opta; $205 vs $154) |
| **Electrical wholesaler** (Rexel, L&H or similar) | Cables, glands, enclosure, outlets, override switches, LED battens |
| **SCHNAP / iSupply** (online) | Fantech Jetline EcoWatt 150 and SJK150 flap: **no flap until the supplier confirms it opens at low airflow, then one of each first**, the second fan and the other flaps after the bench test (Rexel and CNW sell the flap too) |
| **Instrument shop or hire firm** | Pressure gauge (0.1 Pa) and vane air meter |
| **Blauberg stockist** | Centro EC 200 |
| **element14 / Control Store / ESIS** (online) | CO₂ sensor, HMT120 + spare probe, pre-con temperature transmitter |
| **Fog supplier** (Tecpro for the AKIMist; Coolmist or Mistafog still quoting) | Fog unit, solenoid and air-filtration kits, spare nozzle parts |
| **Supercheap Auto Darwin** (or Total Tools, Sydney Tools) | Air compressor, air hose and fittings |
| **Water filter supplier** | Sediment filter, UV sterilizer, spare lamp |
| **Bunnings** | Tank, fittings, semi-rigid duct, clamps, tape, flanges, sealant, gap foam, grommets, traps, cowl, elbows |
| **Ventilation shop** (Pure Ventilation, Universal Fans) | 200 mm duct, recirculation intake, grille, smooth elbows, wall tubes, collars, rubber-sleeve clamps |
| **Refrigeration wholesaler** (e.g. Actrol) | Armaflex insulation and tape, duct-seal putty |
| **Filter supplier** (Camfil, quoted) and **box maker** (Air Diffusion Agencies, AES Environmental, Filter Makers) | G4 + F7 filters and holding frames (Camfil); intake filter housing (box maker) |
| **JB Hi-Fi / Amazon AU, Shelly store** | Home Assistant sensors, Shelly input |
| **ActiveVista or CoolBot Australia** (online) | CoolBot Pro |
| **Local AC installer** | 3.5 kW split, supplied and installed |

## 10. Later: pasteurisation controller ($1,494)

**Not in the total above.** A second Opta RS485 beside the steam tub, bought when that work starts. The boiler controls itself; this Opta watches the bag-core temperature, times each batch, logs it and raises an alarm, and can optionally start and stop the boiler. Plan and safety rules: [Opta system §9](./opta_system.md#9-the-pasteurisation-controller-later).

| ☐ | Item | Qty | Notes | Where to buy | Est. (AUD) |
|---|---|---|---|---|---|
| ☐ | Arduino Opta RS485 ("Opta Plus"), AFX00001 | 1 | Inputs: boiler running, boiler fault, start-batch button. Relays: boiler enable (optional), alarm beacon, spare | [Core Electronics](https://core-electronics.com.au/) | $295 |
| ☐ | Opta Analog Expansion A0602, AFX00007 | 1 | 2 × 3-wire PT100 (I1, I2) for the bag cores, the tub probe on a 4-20 mA input, spares | [Core Electronics](https://core-electronics.com.au/arduino-pro-opta-ext-a0602.html) | $395 |
| ☐ | PT100 spike probe, 3-wire, stainless, rated 150 °C+ | 2 | Pushed into the core of 2 bags (middle of the stack, coldest corner). Check each against a reference thermometer in boiling water | Instrument supplier (e.g. [Control Store](https://www.controlstore.com.au/)) or RS | $180 |
| ☐ | PT100 with a 4-20 mA head transmitter, stainless | 1 | Steam space in the tub | Instrument supplier or RS | $120 |
| ☐ | DIN interface relay, 24 V DC coil (Finder 38 series) | 2 | Only if the boiler's running and fault signals are 240 V: they give the Opta clean contacts | RS or a wholesaler | $60 |
| ☐ | 24 V alarm beacon or buzzer | 1 | Batch finished, or a fault | Electrical wholesaler or Jaycar | $50 |
| ☐ | Finder 78 series 24 V DC 2.5 A supply | 1 | | [element14 AU](https://au.element14.com/) | $154 |
| ☐ | IP66 enclosure with mounting plate (~400 × 300 × 200) | 1 | Beside the steam tub, out of the steam | Electrical wholesaler | $180 |
| ☐ | DIN rail, terminals, fuses, ferrules | 1 lot | | RS or a wholesaler | $60 |

**Add when needed:** Opta D1608E for more inputs and relays ($270); a Modbus RTU thermocouple module (Advantech ADAM-4118, ~$380) for more probes or temperatures above the PT100 range; a Finder 7M energy meter (~$150-200). The boiler's own safety devices (relief valve, low-water cut-out, over-temperature limit) come with the boiler and are never replaced by the Opta.

