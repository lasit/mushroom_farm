# Ordering Plan: What to Order from Interstate, and When

*Dec 2026. What has to come from interstate, who sells it, what to ask, and in what order. Prices and part numbers are in the [shopping list](./shopping_list.md). Supplier details were checked online in Dec 2026; stock and prices change, so confirm each one before you pay.*

## The short version

1. **Ask for quotes now.** The controller and the fog unit need a conversation, not an online cart.
2. **Wait for the supplier's answer on the flap** (does the SJK150 open at low airflow?). Then **first buy one fan, one flap, the signal generator and a pressure gauge** and do the [bench test](./sop_fan_flap_bench_test.md). The other fans, the other flaps and the pressure switches wait for it.
3. **Then order the other "interstate" items in one go**, about 6-8 weeks before the pre-con room is finished. Most arrive in 1-3 weeks. **The AKIMist fog unit takes about 10 weeks**: order it on its own, as soon as Tecpro's answers settle it. The controller is an online order once the program passes all its tests in simulation.
4. **Bench-test it all at home** when it arrives: power up the Opta, upload the program, plug in the sensors and run each fan. A dead part found then costs a week. Found after the build, it costs a crop.
5. **Buy the plumbing, duct, sealant and fixings in Darwin** as each build phase starts.

## 1. From interstate (order early)

| What | Who sells it | How to order | Lead time (est.) | Notes |
|---|---|---|---|---|
| **Arduino Opta RS485** set: Opta RS485 (AFX00001), 2 × A0602 (AFX00007), D1608E (AFX00005), Finder 78 series 24 V supply | [Core Electronics](https://core-electronics.com.au/) (NSW): $1,355 for the Opta and modules, in stock (Dec 2026). Power supply from element14 AU. See [where to buy](#arduino-opta-where-to-buy) | Online | Days | The program and its tests are written and pass in simulation **before** ordering. Buy the **RS485** model, not the Lite or the WiFi. |
| **CO₂ transmitter**, 0-2000 ppm, 4-20 mA, ABC self-calibration can be turned off (×2 with the spare) | [element14 Australia](https://au.element14.com/) (Dwyer CDT series), or [ESIS](https://www.esis.com.au/) for Vaisala GMW90 (quote) | Online (element14) or quote (ESIS) | 1-4 weeks | Make sure it is **0-2000 ppm**. The Vaisala GMP251 is a 0-20 % probe, so don't order that one. Confirm the automatic baseline calibration (ABC) can be switched off (the Dwyer CDT can). |
| **Temp/RH transmitter for the fruiting room**: Vaisala HMT120 with HMP110 probe, 4-20 mA, + 1 spare HMP110 probe. **Pre-con temperature transmitter**, 4-20 mA (Pt100) | [ESIS](https://www.esis.com.au/) (Vaisala, quote); temperature transmitter from [Control Store](https://www.controlstore.com.au/), RS or an instrument supplier | Quote / online | 1-4 weeks | Tell them the room sits at **85-95 % RH and 18-24 °C** with fog. The interchangeable probe lets you swap in the spare and send the old one for calibration. |
| **Fantech Jetline EcoWatt 150** (JETLINE-150ECO) ×2 | [SCHNAP](https://schnap.com.au/fan-in-line-ec-jetline-series-150mm-jetline-150eco.html) or [iSupply Electrical](https://www.isupplyelectrical.com.au/?p=131008) (in stock Dec 2026) | Online | 3-10 days | **Buy one first**, once the seller has answered in writing, with one SJK150 flap, for the [bench test](./sop_fan_flap_bench_test.md). Prices vary a lot between shops: compare them. Ask for the freight cost to your postcode before paying. |
| **Fantech SJK150 light flap** ×3 | [iSupply Electrical](https://www.isupplyelectrical.com.au/), [Rexel](https://www.rexel.com.au/) or [CNW](https://shop.cnw.com.au/) | Online or quote, with the fan | 3-10 days | **None yet:** wait for the supplier to confirm that it opens at low airflow. Then **one first**, for the bench test; the other two and the spare when it passes. Not the spring type (RSK150). |
| **Pressure gauge** reading 0.1 Pa, and a **vane air meter** | An instrument shop or a hire firm | Buy or hire | Days | The gauge is needed for the bench test, both at start-up. Check the resolution before you pay: most cheap gauges read 1 Pa or coarser. |
| **Signal generator** (DFRobot FIT0778) | [Core Electronics](https://core-electronics.com.au/) | Online | Days | It drives the fan in the bench test, so buy it before the Opta set. |
| **Blauberg Centro EC 200** (recirculation) | Blauberg Australasia (Wetherill Park, NSW; contact page on blaubergventilation.com.au): asked 22 Dec 2026 for a price, the nearest stockist and lead time, part code BLACENTROEC200 | Phone or email | 1-3 weeks | No online Australian price was found. If it is slow or expensive, a third Jetline (200 mm) or another 200 mm EC in-line fan with 0-10 V control will do the same job. **Ask for its IP rating in writing:** Blauberg's own pages disagree (motor IP55 or IP44). |
| **Dwyer pressure switches**: 1 × ADPS-03-2-N (filter), 3 × ADPS-04-2-N (fans) | [Dwyer Omega Australia](https://au.omega.com/pptst/ADPS-SERIES.html) (AUD 32.63 and 37.29 each) | Online | ~2 weeks (made to order) | **Wait:** the ranges may be too high for our fans and filter ([note](./automation_system.md#ec-inline-fans)). Then order the plain **-N** versions: the -C kit versions and the ADPS-08 were 22 weeks (Dec 2026). Tubing and taps from a hardware or hydroponics shop ([how](./shopping_list.md#pressure-switch-tubes-how-to-make-them)). Not sold by RS Australia. |
| **Intake filter box**, HEPA-ready (592 × 287 face, deep slot), G4 + F7 bag, 150 mm round outlet, plus spare filters | [Camfil](https://www.camfil.com/en-au/), [AES Environmental](https://www.aesenvironmental.com.au/product-showcase/air-filtration/) or [Filter Makers](https://filtermakers.com.au/) | Quote | 1-3 weeks | Order 2 spare sets of filters with it. Filters are bulky to freight one at a time. Camfil quoted the filters, the F9 and H13 upgrades and holding frames (Dec 2026), but not the box: get the box from Air Diffusion Agencies, AES or Filter Makers, or build a sealed plenum. See [Camfil's offer](./fog_and_filter_options.md#camfils-offer-dec-2026). |
| **AKIMist dry fog**, one unit with 2 nozzles, solenoid valve kit and air-filtration kit (**the current plan**) | [Tecpro Australia](https://www.tecpro.com.au/) | Quote received | **About 10 weeks** | Wait for Tecpro's answers first (spray distance in a 3 m room, water feed, water purity): [open questions](./open_questions.md#1-waiting-for-replies). Not included: the **compressor** and the **water feed pump**, both bought in Darwin ([shopping list, section 4](./shopping_list.md)). |
| Fallback only: **high-pressure fog kit** (70 bar, 4-6 fine nozzles, line, relay input) | [Tecpro Australia](https://www.tecpro.com.au/) (Fog 70 range, NSW), [Coolmist](https://products.coolmist.com.au/ranges/mist-pumps), [Mistafog](https://mistafog.com.au/) | Quote | 1-4 weeks | The Mistify website in the earlier plan couldn't be confirmed, so get quotes. **Ask for:** a kit for a 9 m² room at ~2-4 L/h, stainless nozzles, an anti-drip valve, a 240 V relay or volt-free start input, and spare nozzles. |
| **CoolBot Pro** (Australian/NZ version) | [ActiveVista](https://www.activevista.com.au/product/coolbot-pro) ($841.59 inc GST) or [CoolBot Australia](https://coolbot.com.au/) | Online | 1-2 weeks | Order it **after** the installer names the split model, and check that model is CoolBot-compatible. CoolBot Australia recommends LG, Fujitsu, Mitsubishi and Samsung. Outside the US, the Pro's alerts are email only; Home Assistant covers the rest. |
| **UV sterilizer** 12 L/min + spare lamp | [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) or [Shield Water Filter](https://shieldwaterfilter.com.au/) | Online | 1-2 weeks | |
| **Fabric air sock** 200 mm, ~2.5 m | A fabric-duct maker (ask for a small "air sock") or a hydroponics shop | Quote or online | 1-4 weeks | Some make it to length. A DIY perforated lay-flat tube is the fallback. |
| **Shelly input**, Home Assistant sensors | Shelly store, Amazon AU, JB Hi-Fi | Online, or JB Hi-Fi in Darwin | Days | Can be bought locally. |

**Freight to Darwin:** budget **$30-80 per parcel** for the small items, and more for the filter box and fans. Allow **5-10 business days** from the east coast by road. Before paying, ask each seller for the freight cost to your postcode and whether they ship to the NT. Some online carts add a "remote" surcharge only at checkout. After the bench test, ordering the rest in one week keeps it simple.

### Arduino Opta: where to buy

**The parts:**

| Part | Code | Qty | Est. AUD inc GST (Dec 2026) |
|---|---|---|---|
| Arduino Opta RS485 (Finder "Opta Plus"): Ethernet, RS485, 8 inputs, 4 relays | AFX00001 | 1 | $294.95 (Core Electronics) |
| Opta Analog Expansion A0602 | AFX00007 | 2 | $394.95 each (Core Electronics) |
| Opta Digital Expansion D1608E (16 inputs, 8 relays) | AFX00005 | 1 | $269.95 (Core Electronics) |
| Finder 78 series 24 V DC 2.5 A DIN supply (or any DIN 24 V DC ≥ 2.5 A) | 78.60.1.230.2402 | 1 | $154.33 (element14 AU) |
| Lights relay, fog relay and a spare (24 V DC coil, 6 A) | Finder 38.51.7.024.0050 | 3 | [RS 386-4419](https://au.rs-online.com/web/p/interface-relay-modules/3864419), ~$41 each |
| Optional: spare Opta RS485 + A0602 (test rig and ready spare) | AFX00001 + AFX00007 | 0-1 each | ~$690 |
| Optional: 7" Modbus TCP door panel (Weintek cMT-X or MT8000iP) | | 0-1 | ~$900-1,100, quote from a Weintek distributor |

**Check the model:** Finder sells the same Opta under its own codes and names: Lite, **Plus** (= Arduino RS485) and Advanced (= Arduino WiFi). Either brand's Plus/RS485 is right. The expansions are also sold by Finder as 8A.26 (D1608E), 8A.58 (D1608S) and 8A.88 (A0602).

**In Australia:**

| Who | Notes |
|---|---|
| **Core Electronics** ([core-electronics.com.au](https://core-electronics.com.au/)) | Arduino Pro distributor (NSW). Opta RS485, WiFi, A0602, D1608E and D1608S listed with AU prices (Dec 2026). Start here: one order for the Opta, the modules, the signal generator and the crimper |
| **element14 Australia** ([au.element14.com](https://au.element14.com/)) | Opta family and Finder 78 power supplies |
| **DigiKey Australia** ([digikey.com.au](https://www.digikey.com.au/)) | Opta family, ships from the US (free shipping over a threshold) |
| **RS Australia** ([au.rs-online.com](https://au.rs-online.com/)) | Finder relays, terminals, DIN rail; also lists Opta parts |

No quote needed: it is an online cart. Check stock of all four Opta parts before paying, so they arrive together. Avoid eBay and marketplace listings (grey imports, no warranty).

## 2. Buy in Darwin (as each phase starts)

| What | Where in Darwin (check stock first) |
|---|---|
| Tank, float valve, fittings, PVC pipe, P-traps, drip tray, stand | Bunnings, Reece or a plumbing supplier |
| Mains valves: isolation, pressure-limiting, dual check | Reece or a plumbing supplier (or the plumber supplies them) |
| Semi-rigid duct, elbows, rubber-sleeve clamps, tape, flanges, wall tubes, collars, cowl, strut for the filter box stand and the fan support | Bunnings; a ventilation or air-conditioning supplier |
| Sealant, gap foam, grommets, duct-seal putty | Bunnings; a refrigeration wholesaler for putty and Armaflex |
| Cable, glands, DIN timer relay, 24 V power supply, IP65 enclosure, outlets, LED battens | Electrical wholesaler (the electrician often supplies these on the quote) |
| Door reed switches, float switches | Jaycar (Darwin), or RS Australia online |
| 3.5 kW split, supplied and installed | Local installer (2-3 quotes with the [brief](./cooling_unit_contractor_brief.md)) |

## 3. Order of events

| When | Do |
|---|---|
| Now | The program and its tests are written and pass in simulation (done: [Opta program](./opta_program.md)). Check Opta stock at Core Electronics. Get Tecpro's last answers on the fog unit, then order it (about 10 weeks). Ask for filter-box quotes. Send the installer brief. |
| Fan seller has answered in writing (with the maker's confirmation): **the flap opens at low airflow**, and the fan's 0-10 V input is isolated from the mains | Buy **one** Jetline fan, **one** SJK150 flap and the signal generator, get the gauge, have the electrician prepare the fan, and do the [bench test](./sop_fan_flap_bench_test.md). |
| Room builder booked, and the bench test passed | Order the other interstate items in section 1: the Opta set (once the program passes its tests), the other fans, the pressure switches (models chosen from the bench test), sensors, filter box, UV. |
| Installer picks the split model | Order the CoolBot Pro. |
| Parts arrive | Bench test: power up the Opta, upload the program, read each sensor, run each fan on 0-10 V (only once its maker has confirmed in writing that the input is isolated from the mains; the electrician prepares the fan), trip each pressure switch by hand. Return anything faulty now. |
| Before the pre-con holes are cut | Have the filter box, its stand, the fan support, the supply fan, flap, three 150 mm smooth elbows, straight duct and clamps on hand: they set the exact place of hole P4. If not, cut P4 later. |
| Each build phase | Buy the local items for that phase (see the [build checklist](./build_order_checklist.md)). |

## 4. Bench test on arrival (one afternoon)

**The electrician wires everything that carries 230 V for this test** (24 V supply input, fog relay contact, valve, pump, fans). You connect only the low-voltage side.

- [ ] Opta and modules power up on the 24 V supply; the program uploads over USB-C and finds both A0602s and the D1608E; Home Assistant (or a laptop) reads it over Modbus TCP.
- [ ] Each A0602 input reads a 4-20 mA sensor correctly (externally powered loop); each A0602 output gives 0-10 V to a fan. Check with the signal generator at 4, 12 and 20 mA.
- [ ] Each Opta relay and each D1608E relay clicks when the program's test mode switches it.
- [ ] CO₂ reads ~400-500 ppm outside and rises when you breathe near it.
- [ ] Each temp/RH sensor reads within 2 °C and 5 % RH of a reference (a Home Assistant sensor beside it).
- [ ] Each fan runs and changes speed from 0-10 V.
- [ ] Each pressure switch switches when you blow gently into the + port.
- [ ] Fog unit: with air at about 2 bar and water at about 1 bar, the fog relay opens the valve and starts the feed pump, both nozzles spray, and both stop cleanly (wear eye protection; shut the air off and vent the hose to zero before undoing it).
- [ ] CoolBot powers up and joins Wi-Fi.
