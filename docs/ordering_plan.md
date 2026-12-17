# Ordering Plan: What to Order from Interstate, and When

*Dec 2026. What has to come from interstate, who sells it, what to ask, and in what order. Prices and part numbers are in the [shopping list](./shopping_list.md). Supplier details were checked online in Dec 2026; stock and prices change, so confirm each one before you pay.*

## The short version

1. **Ask for quotes now.** The controller and the fog kit need a conversation, not an online cart.
2. **Order the "interstate" items in one go**, about 6-8 weeks before the pre-con room is finished. Most arrive in 1-3 weeks. The controller is an online order once the program has been simulated.
3. **Bench-test it all at home** when it arrives: power up the LOGO!, plug in the sensors and run each fan. A dead part found then costs a week. Found after the build, it costs a crop.
4. **Buy the plumbing, duct, sealant and fixings in Darwin** as each build phase starts.

## 1. From interstate (order early)

| What | Who sells it | How to order | Lead time (est.) | Notes |
|---|---|---|---|---|
| **Siemens LOGO! 9** set: 12/24RCE base, DM8 12/24R, 3 × AM4 AI/AQ, LOGO!Power 24 V, Soft Comfort V9 | [RS Australia](https://au.rs-online.com/): all in stock (Dec 2026), $1,798 for the hardware. Also Mouser Australia. See [where to buy](#siemens-logo-9-where-to-buy) | Online, or ask RS for a quote for the full list | Days if in stock; 2-4 weeks if not | Write and simulate the program in the free Soft Comfort demo **before** ordering. LOGO! 9 needs LOGO! 9 modules (order numbers ending -0BA3). |
| **CO₂ transmitter**, 0-2000 ppm, 4-20 mA, ABC self-calibration can be turned off (×2 with the spare) | [element14 Australia](https://au.element14.com/) (Dwyer CDT series), or [ESIS](https://www.esis.com.au/) for Vaisala GMW90 (quote) | Online (element14) or quote (ESIS) | 1-4 weeks | Make sure it is **0-2000 ppm**. The Vaisala GMP251 is a 0-20 % probe, so don't order that one. Confirm the automatic baseline calibration (ABC) can be switched off (the Dwyer CDT can). |
| **Temp/RH transmitter for the fruiting room**: Vaisala HMT120 with HMP110 probe, 4-20 mA, + 1 spare HMP110 probe. **Pre-con temperature transmitter**, 4-20 mA (Pt100) | [ESIS](https://www.esis.com.au/) (Vaisala, quote); temperature transmitter from [Control Store](https://www.controlstore.com.au/), RS or an instrument supplier | Quote / online | 1-4 weeks | Tell them the room sits at **85-95 % RH and 18-24 °C** with fog. The interchangeable probe lets you swap in the spare and send the old one for calibration. |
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

### Siemens LOGO! 9: where to buy

**The parts (order numbers):**

| Part | Order number | Qty | Est. AUD inc GST |
|---|---|---|---|
| LOGO! 9 12/24RCE base (display, Ethernet, 8 DI, 4 relays) | 6ED1052-1MD08-0BA3 | 1 | $387.41 ([RS 838-491](https://au.rs-online.com/web/p/plcs-programmable-logic-controllers/0838491)) |
| LOGO! 9 DM8 12/24R (4 DI, 4 relays) | 6ED1055-1MB00-0BA3 | 1 | $193.89 ([RS 838-498](https://au.rs-online.com/web/p/plc-accessories/0838498)) |
| LOGO! 9 AM4 AI/AQ (2 AI + 2 AO, 0-10 V or 0/4-20 mA) | 6ED1055-1MF00-0BA3 | 3 | $336.89 each ([RS 838-499](https://au.rs-online.com/web/p/plc-accessories/0838499)) |
| LOGO!Power 24 V 2.5 A (or any DIN 24 V DC ≥ 2.5 A) | 6EP3332-6SB00-0AY0 | 1 | $205.08 ([RS 136-5297](https://au.rs-online.com/web/p/din-rail-power-supplies/1365297)) |
| LOGO! Soft Comfort V9 licence | 6ED1058-0BA08-0YA3 | 1 | [RS 838-503](https://au.rs-online.com/web/p/plc-accessories/0838503), ~$150 |
| Lights relay, fog relay and a spare (24 V DC coil, 6 A) | Finder 38.51.7.024.0050 | 3 | [RS 386-4419](https://au.rs-online.com/web/p/interface-relay-modules/3864419), ~$41 each |
| Optional: LOGO! TDE door display, **LOGO! 9 version** | 6ED1055-4MH08-0BA3 | 0-1 | [RS 838-500](https://au.rs-online.com/web/p/hmi-displays/0838500), $421.73 inc GST. 4.3" touch, Ethernet. Not the -0BA1 (LOGO! 8) |

**Don't mix generations.** LOGO! 8 modules (order numbers ending -0BA2) don't work with a LOGO! 9 base. Check every line of a quote ends in **-0BA3** (the power supply and software excepted).

**In Australia (start here):**

| Who | What was found (Dec 2026) | How to ask |
|---|---|---|
| **RS Australia** ([au.rs-online.com](https://au.rs-online.com/)) | Authorised; added LOGO! 9 in Dec 2026. 12/24RCE is RS stock no. 838-491 at $315.49 ex GST ($347.04 inc). RS UK lists the AM4 as 838-499 (likely the same number in Australia). | Search each order number online. Or email RS sales the parts table above and ask for one quote with stock, lead time and freight to your postcode. A free trade account gets quotes and invoices. |
| **Mouser Australia** ([au.mouser.com](https://au.mouser.com/)) | Authorised Siemens distributor; announced LOGO! 9 stock in 2026. Ships from the US. | Search each order number; check stock, GST and freight at checkout. |
| **DigiKey Australia** ([digikey.com.au](https://www.digikey.com.au/)) | Lists LOGO! 8 parts; LOGO! 9 not found in a search. | Search each order number; may appear later. |
| **Siemens Australia** ([siemens.com/au](https://www.siemens.com/au/en.html)) | Sells through distributors, but can name the authorised distributor or partner nearest to Darwin. | Use the contact form: "LOGO! 9 for a small farm project in Darwin: who can supply?" |
| **Darwin electrical wholesalers** | Not confirmed to stock LOGO! 9, but many can order Siemens through their supplier, and you'd pick it up locally. | Phone 2-3 with the parts table and ask for a price and lead time. |

Ready-to-send quote request: [emails/logo9_quote_request.html](./emails/logo9_quote_request.html).

**From overseas (only if Australia is out of stock or much dearer):**

| Who | Country | Prices found (Dec 2026) | Notes |
|---|---|---|---|
| [Automation24](https://www.automation24.com/) | Germany | AM4 €147.68 inc VAT (RRP €173.68); 12/24RCE listed | Large Siemens reseller with LOGO! 9 in stock. Ask whether they ship to Australia and the freight cost. |
| [Parmley Graham](https://www.parmley-graham.co.uk/) | UK | AM4 £124; Soft Comfort V9 £62 | Siemens distributor. |
| [RS UK](https://uk.rs-online.com/) | UK | 12/24RCE £128.33 ex VAT; AM4 £115.83 ex VAT (was out of stock) | Same company as RS Australia: easier to ask RS Australia to source it. |
| [Bürklin](https://www.buerklin.com/) | Germany | AM4 ~€150 inc VAT | |

What changes when you import:
- **Prices:** EU and UK prices include 19-21 % VAT; an export order should be charged the ex-VAT price. Roughly, the base, DM8, 3 × AM4 and software cost about A$1,250-1,350 delivered from the UK or Europe, against $1,742 from RS Australia. That would save about $400, but the order is over A$1,000, so it needs an import declaration (below).
- **GST and duty:** for orders up to A$1,000, the overseas seller should charge Australian GST at checkout. Above A$1,000, the parcel needs an import declaration, with GST, possibly duty, and often a courier clearance fee. Keep an overseas order under A$1,000, or buy in Australia.
- **Warranty and returns** are harder from overseas: a dead module goes back to Europe.
- **Avoid eBay and AliExpress** listings: they may be grey imports, used, or fakes, with no Siemens warranty.
- **The software is a download licence**, so it can be bought from any of the shops above and arrives by email.

**Recommendation:** ask RS Australia for one quote for the whole set. If a module isn't in stock in Australia, check Mouser Australia, then Automation24 or Parmley Graham for that module only.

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
| Now | Download the Soft Comfort V9 demo and start the program. Ask RS Australia for a LOGO! 9 quote (stock and lead time). Ask for fog-kit quotes. Ask for filter-box quotes. Send the installer brief. |
| Room builder booked | Order the interstate items in section 1: the LOGO! set (once the program fits and simulates), fans, pressure switches, sensors, filter box, fog kit, UV. |
| Installer picks the split model | Order the CoolBot Pro. |
| Parts arrive | Bench test: power up the LOGO!, read each sensor, run each fan on 0-10 V, trip each pressure switch by hand. Return anything faulty now. |
| Each build phase | Buy the local items for that phase (see the [build checklist](./build_order_checklist.md)). |

## 4. Bench test on arrival (one afternoon)

- [ ] LOGO! and modules power up on the 24 V supply; Soft Comfort connects over Ethernet and sees the DM8 and both AM4s.
- [ ] Each AM4 input reads a 4-20 mA sensor correctly; each AM4 output gives 0-10 V to a fan.
- [ ] CO₂ reads ~400-500 ppm outside and rises when you breathe near it.
- [ ] Each temp/RH sensor reads within 2 °C and 5 % RH of a reference (a Home Assistant sensor beside it).
- [ ] Each fan runs and changes speed from 0-10 V.
- [ ] Each QBM81-3 switches when you blow gently into the + port.
- [ ] Fog pump runs on its relay with one nozzle on a short line in a bucket (wear eye protection: 70 bar).
- [ ] CoolBot powers up and joins Wi-Fi.
