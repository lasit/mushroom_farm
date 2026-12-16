# Ordering Plan: What to Order from Interstate, and When

*Dec 2026. What has to come from interstate, who sells it, what to ask, and in what order. Prices and part numbers are in the [shopping list](./shopping_list.md). Supplier details were checked online in Dec 2026; stock and prices change, so confirm each one before you pay.*

## The short version

1. **Ask for quotes now.** The controller and the fog kit need a conversation, not an online cart.
2. **Order the "interstate" items in one go**, about 6-8 weeks before the pre-con room is finished. Most arrive in 1-3 weeks. The controller can take longer because of the training.
3. **Bench-test it all at home** when it arrives: power up the C20, plug in the sensors and run each fan. A dead part found then costs a week. Found after the build, it costs a crop.
4. **Buy the plumbing, duct, sealant and fixings in Darwin** as each build phase starts.

## 1. From interstate (order early)

| What | Who sells it | How to order | Lead time (est.) | Notes |
|---|---|---|---|---|
| **Innotech Omni C20** + 3 RL12 relays, Focus software, training | Innotech, Brisbane (+61 7 3421 9100, sales@innotech.com). Innotech's site also lists NT representatives: Chiller Services (Howard Springs) and Alto Water and Environmental (Berrimah). Ask whether they can supply, or at least support you locally. | Phone or email for a quote | 2-6 weeks, plus a training date | Innotech is an Australian company (Brisbane, part of Mass Electronics). **Ask 3 things:** (1) Is the C20 still current? One older document marks it "EOL". If it is ending, the C40 is the same size and wiring, ~$3,300-3,500. (2) Can the training be done online or in Darwin? (3) Do they have a Focus example for fans, humidity and CO₂? |
| **CO₂ transmitter**, 0-2000 ppm, 4-20 mA (×2 with the spare) | [element14 Australia](https://au.element14.com/) (Dwyer CDT series), or [ESIS](https://www.esis.com.au/) for Vaisala GMW90 (quote) | Online (element14) or quote (ESIS) | 1-4 weeks | Make sure it is **0-2000 ppm**. The Vaisala GMP251 is a 0-20 % probe, so don't order that one. |
| **Temp/RH transmitters**, 4-20 mA, high-humidity rated (×3 with the spare) | [Control Store](https://www.controlstore.com.au/) or BAPI's Australian rep ([bapihvac.com/au-nz](https://bapihvac.com/au-nz)); Vaisala HMW90 series via ESIS | Online or quote | 1-4 weeks | Tell them the room sits at **85-95 % RH and 18-24 °C**. Ask for a model that survives that, with a replaceable sensor tip. |
| **Fantech Jetline EcoWatt 150** (JETLINE-150ECO) ×2 | [SCHNAP](https://schnap.com.au/fan-in-line-ec-jetline-series-150mm-jetline-150eco.html) (~$780-930 each) or [iSupply Electrical](https://www.isupplyelectrical.com.au/?p=131008) ($1,111 inc GST, showed 20 in stock) | Online | 3-10 days | Prices vary by $300 between shops: compare them. Ask for the freight cost to your postcode before paying. |
| **Blauberg Centro EC 200** (recirculation) | Blauberg Ventilation Australia (Eastern Creek, NSW): ask for the nearest stockist, part code BLACENTROEC200 | Phone or email | 1-3 weeks | No online Australian price was found. If it is slow or expensive, a third Jetline (200 mm) or another 200 mm EC in-line fan with 0-10 V control will do the same job. |
| **Siemens QBM81-3 pressure switch** ×4 | [RS Australia](https://au.rs-online.com/web/p/pressure-calibrator-accessories/2825194) ($249.68 inc GST each) | Online | ~10 working days (ships from overseas stock) | Order early: it is the slowest small item. |
| **Intake filter box**, HEPA-ready (592 × 287 face, deep slot), G4 + F7 bag, 150 mm round outlet, plus spare filters | [Camfil](https://www.camfil.com/en-au/), [AES Environmental](https://www.aesenvironmental.com.au/product-showcase/air-filtration/) or [Filter Makers](https://filtermakers.com.au/) | Quote | 1-3 weeks | Order 2 spare sets of filters with it. Filters are bulky to freight one at a time. Ask the price of an F9 bag and an H13 compact for the same slot. See [fog and filter options](./fog_and_filter_options.md). |
| **High-pressure fog kit** (70 bar, 4-6 fine nozzles, line, relay input) | [Tecpro Australia](https://www.tecpro.com.au/) (Fog 70 range, NSW), [Coolmist](https://products.coolmist.com.au/ranges/mist-pumps), [Mistafog](https://mistafog.com.au/) | Quote | 1-4 weeks | The Mistify website in the earlier plan couldn't be confirmed, so get quotes. **Ask for:** a kit for a 9 m² room at ~2-4 L/h, stainless nozzles, an anti-drip valve, a 240 V relay or volt-free start input, and spare nozzles. |
| **CoolBot Pro** (Australian/NZ version) | [ActiveVista](https://www.activevista.com.au/product/coolbot-pro) ($841.59 inc GST) or [CoolBot Australia](https://coolbot.com.au/) | Online | 1-2 weeks | Order it **after** the installer names the split model, and check that model is CoolBot-compatible. CoolBot Australia recommends LG, Fujitsu, Mitsubishi and Samsung. Outside the US, the Pro's alerts are email only; Home Assistant covers the rest. |
| **UV sterilizer** 12 L/min + spare lamp | [Clarence Water Filters](https://www.clarencewaterfilters.com.au/) or [Shield Water Filter](https://shieldwaterfilter.com.au/) | Online | 1-2 weeks | |
| **Fabric air sock** 200 mm, ~2.5 m | A fabric-duct maker (ask for a small "air sock") or a hydroponics shop | Quote or online | 1-4 weeks | Some make it to length. A DIY perforated lay-flat tube is the fallback. |
| **Shelly input**, Home Assistant sensors | Shelly store, Amazon AU, JB Hi-Fi | Online, or JB Hi-Fi in Darwin | Days | Can be bought locally. |

**Freight to Darwin:** budget **$30-80 per parcel** for the small items, and more for the filter box and fans. Allow **5-10 business days** from the east coast by road. Before paying, ask each seller for the freight cost to your postcode and whether they ship to the NT. Some online carts add a "remote" surcharge only at checkout. Ordering everything in one week keeps it simple.

## 2. Buy in Darwin (as each phase starts)

| What | Where in Darwin (check stock first) |
|---|---|
| Tank, float valve, fittings, PVC pipe, P-traps, drip tray, stand | Bunnings, Reece or a plumbing supplier |
| Mains valves: isolation, pressure-limiting, dual check | Reece or a plumbing supplier (or the plumber supplies them) |
| Semi-rigid duct, elbows, clamps, tape, flanges, collars, cowl | Bunnings; a ventilation or air-conditioning supplier for insulated flex |
| Sealant, gap foam, grommets, duct-seal putty | Bunnings; a refrigeration wholesaler for putty and Armaflex |
| Cable, glands, DIN timer relay, 24 V power supply, IP65 enclosure, outlets, LED battens, backdraft flaps | Electrical wholesaler (the electrician often supplies these on the quote) |
| Door reed switches, float switches | Jaycar (Darwin), or RS Australia online |
| 3.5 kW split, supplied and installed | Local installer (2-3 quotes with the [brief](./cooling_unit_contractor_brief.md)) |

## 3. Order of events

| When | Do |
|---|---|
| Now | Phone Innotech (C20 status, training, price) and its NT representative. Ask for fog-kit quotes. Ask for filter-box quotes. Send the installer brief. |
| Room builder booked | Order the interstate items in section 1: fans, pressure switches, sensors, filter box, fog kit, UV. |
| Installer picks the split model | Order the CoolBot Pro. |
| Parts arrive | Bench test: power up the C20, read each sensor, run each fan on 0-10 V, trip each pressure switch by hand. Return anything faulty now. |
| Each build phase | Buy the local items for that phase (see the [build checklist](./build_order_checklist.md)). |

## 4. Bench test on arrival (one afternoon)

- [ ] C20 powers up on the 24 V supply; Focus connects.
- [ ] CO₂ reads ~400-500 ppm outside and rises when you breathe near it.
- [ ] Each temp/RH sensor reads within 2 °C and 5 % RH of a reference (a Home Assistant sensor beside it).
- [ ] Each fan runs and changes speed from 0-10 V.
- [ ] Each QBM81-3 switches when you blow gently into the + port.
- [ ] Fog pump runs on its relay with one nozzle on a short line in a bucket (wear eye protection: 70 bar).
- [ ] CoolBot powers up and joins Wi-Fi.
