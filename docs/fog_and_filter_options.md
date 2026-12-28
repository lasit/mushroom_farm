# Fog and Intake Filter: Options and Choice

*Dec 2026. The fog options and the G4 + F7 intake filter: what was considered, quotes so far, and how to upgrade the filter later. **The plan, the budget and the drawings use the AKIMist: one unit with two nozzles, one if that is enough** (owner, 26 Dec 2026: 1 or 2 nozzles at most). It is not ordered yet: high-pressure fog stays the fallback until Tecpro answers about a small room ([open questions §2](./open_questions.md#2-decisions)); the filter is chosen. Related: [automation and parts](./automation_system.md), [shopping list](./shopping_list.md), [ordering plan](./ordering_plan.md).*

## Part 1: Humidifier

### What the room needs

| Need | Value |
|---|---|
| Humidity | 85-95 % RH. The controller (Arduino Opta) switches the fog on below 87 % and off above 93 % |
| Water to add | About 5-15 L/day on average, and up to ~2-4 L/h at peak (after watering, or a door opening, or in the dry season) |
| Room | 9 m², 1.95 m high (17.6 m³). Bags on shelves, so the mist must not settle on caps as drops |
| Climate | Darwin: the fog's evaporative cooling (~1.3 kW while running) helps, and any added heat hurts |
| Control | On/off from one Opta relay (UO05 = relay 1), with the hard-wired 30-min interlock |

### The five types

| Type | How it works | Droplet | Good | Bad | Cost (est.) |
|---|---|---|---|---|---|
| **High-pressure fog** (now the fallback) | A 70 bar pump forces water through tiny nozzles | ~5-15 µm | No heat, and cools the room. Pump outside the fruiting room; nothing wet or stagnant in the room. 10+ year pump. Easy to add nozzles. On/off by relay. | Highest price. Nozzles can block (needs the 5 µm filter). Pump noise (it's in the pre-con room). Can drip on start or stop without anti-drip nozzles. | $1,900-2,300 with filter and UV |
| **Ultrasonic** | A vibrating disc turns water into mist in a reservoir, and a fan blows it out | ~1-5 µm (finest) | Cheapest, quiet, very fine. The most common choice for small and hobby mushroom growers. | A reservoir of water at room temperature inside or near the room: it needs cleaning (biofilm). Discs wear out (1-2 years). Fine "white dust" from minerals unless the water is RO or demineralised. Small units give 0.3-0.5 L/h each. | $150-600 DIY or small units; $1,000-3,000 commercial (e.g. Humidifirst Mist-Pac), plus RO $300-600 |
| **Centrifugal / spinning disc** | A spinning disc flings water against a grid | ~5-30 µm (coarser) | Cheap, simple, tolerant of water quality | Wetter mist, can wet bags and caps. Noisy. Motor wear. | $200-800 |
| **Steam** | Boils water | Vapour | Cleanest (sterile) | **Adds heat**: the wrong direction in Darwin. High power (kW). | $2,000+ |
| **Evaporative pad** | Fan through a wet pad | Vapour | Can't over-wet | Can't reliably reach 90 %+; the pad is a mould risk | $300-800 |
| **Dry fog (two-fluid, e.g. AKIMist)** (current plan) | Compressed air and mains-pressure water meet in a nozzle | ~7.5 µm mean | Non-wetting, as fine as high-pressure fog. No high-pressure pump; wider nozzle passages clog less. Modular: 2.4-9.6 L/h per kit. Recommended for mushrooms by Tecpro, the Australian distributor. | Needs an air compressor: power, noise, upkeep, and the air must be clean and dry (it goes into the room). Running cost depends on the compressor | Quote requested (Dec 2026) |

*Dec 2026: Tecpro replied that for mushrooms they usually offer the AKIMist dry fog system. A quote for it and for high-pressure fog was requested, to compare before deciding.*

*Notes on Tecpro's AKIMist description:*
- *"One kit covers up to 800 m²": far bigger than this 9 m² room. Ask for the smallest setup, probably one nozzle (about 2.4 L/h).*
- *The kit has its own control unit. Keep our controller in charge (it holds the door, tank, leak and 30-minute interlocks): it should switch the AKIMist through a relay input.*
- *"Running cost one fifth of steam": steam is the costliest way to humidify. For ~3 L/h, steam uses ~2 kW, so a fifth is roughly 0.4-0.5 kW while running. That's two to three times the 180 W fog pump, but at 2-6 h a day it's only about 1-3 kWh a day.*
- *"Droplets don't burst on contact": treat this as the maker's claim. Near 95 % RH any fog evaporates slowly, so place the nozzles away from the bags.*
- *"No plumber needed": a permanent mains connection still needs backflow protection.*

### Why high-pressure fog fits this farm

1. **Cooling, not heating.** In Darwin, every watt matters. Fog cools the fruiting room while it runs. Steam heats it, and ultrasonic is neutral.
2. **No water stored in the fruiting room.** The tank sits in the cool pre-con room (below 20 °C, which slows Legionella and biofilm) with a UV lamp. Ultrasonic and centrifugal units keep a reservoir at room temperature right where you breathe.
3. **Relay control and headroom.** One pump output covers the peak, and you can add a nozzle later if needed.
4. **Long life and low upkeep.** The pump and stainless nozzles last years. Upkeep is a nozzle check each month and a filter and UV lamp change each year.

### Corrections to the earlier comparison

- **Minerals:** high-pressure fog does **not** stop mineral dust. Every atomiser leaves the water's dissolved minerals in the air. The 5 µm filter stops grit, not dissolved salts. **Test the mains water with a TDS meter (~$25).**
  - Under ~100 ppm: no treatment needed.
  - 100-200 ppm: expect a faint film on surfaces over time; consider an RO unit.
  - Above ~200 ppm: fit a small RO unit before the tank.
  - Darwin's supply is mostly from the Darwin River Dam. Power and Water publishes hardness each year in its [drinking water quality reports](https://www.powerwater.com.au/about/what-we-do/water-supply/drinking-water-quality); a TDS reading at the tap is quicker.
- **Bacteria:** any atomiser spreads whatever is in the water. The risk depends on how the water is kept (cool, moving, UV), not on the fogger type. That's the reason for the cool tank, the UV and the float set to half.

### When ultrasonic would be the better choice

- The budget is tight. A good ultrasonic setup with an RO unit costs about half as much.
- You want silence and accept a weekly reservoir clean.
- **Backup: the owner already has an ultrasonic humidifier.** Keep it with the spares. If the fog pump fails, plug it in on a timer (or a smart plug from Home Assistant) so the crop survives until the part arrives. Clean its reservoir before use, and keep it dry in storage.

**Earlier decision, replaced by the AKIMist plan:** high-pressure fog. If we fall back to it, ask for:
- anti-drip stainless nozzles, about 0.2 mm;
- 4-6 nozzles, giving about 2-4 L/h in total;
- a pump with a bypass, so it can run short cycles;
- a relay or volt-free start input.

### Quotes received (Dec 2026)

**Tecpro Australia** (Patrick):

| | AKIMist dry fog | High-pressure fog (Idrobase Fog Extra 2.0 range) |
|---|---|---|
| What | 1 nozzle unit (2.4 L/h), or 2 nozzles (4.8 L/h). Nozzle, solenoid valve kit and air-filtration kit, switched by our controller | Pump, nozzles, tubing, filter and humidity probe. The pump has its own panel with a humidistat, an Aux input for remote start, Modbus, and a UV lamp and water inlet kit included |
| Power | A compressor giving **58 L/min at 0.3 MPa (3 bar)**: roughly 0.6-1 kW while fogging (estimate) | Smallest pump (Fog Extra 2.0-05): 125 W, 60 bar, 0.5 L/min, up to 10 nozzles |
| How water gets to the nozzle | A small float-valve reservoir in the nozzle body, fed with water at **0.05-0.2 MPa (0.5-2 bar)**, from which the air jet draws. No high-pressure water line, but not gravity-fed either (see the formal quote below) | 60-70 bar line from the pump to the nozzles |

**What this means**
- **Both are well above the old $1,875 budget**, which came from a supplier that couldn't be confirmed. Real quotes for a commercial-grade unit are well above that.
- **AKIMist is the cheaper of the two**, and it's the one Tecpro recommends for mushrooms. One nozzle (2.4 L/h) covers the modelled peak of about 2 L/h.
- **AKIMist plus a compressor:** we allow about $4,500 in total (our own rounded figure). The compressor must be:
  - oil-free;
  - rated for long runs, giving at least 58 L/min of free air at 3 bar with margin;
  - outside under cover, where its noise and heat don't matter (see below).

**Where to put the compressor: outside, not in the pre-con room**

The pre-con room looks tempting (quiet, cool, filtered air), but it's the wrong place:
- **Its heat lands on the split.** A compressor turns almost all of its 0.4-1 kW into heat. The split only delivers about 1.2 kW of cooling in normal running, so the compressor would add roughly 40-60% to its load every time it fogs. More power use, a higher chance of the "split short" alarm, and more strain on the one part with no backup.
- **The air isn't dry.** It's cold, but close to saturated (that's the point of the pre-con coil). There's less water per kg of air than outside, which is a small plus for the compressed air, but a water separator is needed either way.
- **No room and a wet space.** The room already holds the tank, filter, UV, pump, split head, fresh-air elbow and drip tray. A motor and pressure switch in a misty room is not good for the electrics.

Setup outside (decided Dec 2026):
- a **quiet oil-free compressor** (about 60 dB or less, many are sold as "silent") **with a tank** of 40 L or more so it cycles instead of running flat out (sizes below);
- in a vented, roofed box or lean-to, in shade, with airflow around it and the intake away from dust and fumes;
- **water separator, coalescing filter and auto-drain** on the outlet (Tecpro's air-filtration kit covers some of this), then a regulator set to 2 bar to start, 3 bar at most;
- an air line (8-10 mm hose) from the compressor into the pre-con room with the other services, then through P2, the 25 mm fog-line hole, to the nozzle, with a ball valve to isolate it.

Ask Tecpro which compressor they pair with the AKIMist and its noise rating.

**What size of compressor (estimate, until Tecpro answers)**

- **Air needed:** 58 L/min of free air at 3 bar while the nozzle sprays. Our program switches the fog on and off by the room's humidity. In the simulation, with a full room in the dry season at 2 bar, it is on about 28% of the time with two nozzles, and 56% with one.
- **Look for at least ~80-100 L/min of real air delivery (FAD)**, not the "displacement" figure on the box: FAD is usually 60-70% of displacement. A 2 HP "silent" unit (displacement ~130-150 L/min) fits. A 24 L / 1.5 HP unit is the bare minimum.
- **Tank 40 L or more.** The compressor then runs at most roughly 20% of the day. That's within the 50% duty rating of ordinary oil-free "silent" units; no industrial continuous-duty machine needed.
- **Oil-free and "silent" (twin-motor, low rpm):** about 60-65 dB(A) at 1 m, like a normal conversation. A cheap single-motor oil-free unit is 85-95 dB(A); avoid those.

| Option | Example | Size | Noise | Price (approx.) |
|---|---|---|---|---|
| Budget trade "silent" 40 L, 2 HP, oil-free | Vyking Force VFAC240L, Unimac ACM-400s | ~730 × 300 × 700 mm, ~30 kg | ~62-64 dB(A) | **$380-700** |
| Industrial oil-free, made for long runs | Atlas Copco LFx 0.7 or 1.0 (0.55-0.75 kW, Class 0 oil-free), 20 L trolley | ~520 × 440 × 824 mm, ~44 kg | 62-64 dB(A) | **~$3,000-4,500 (estimate, quote needed)** |

Plus, either way:

| Item | Approx. |
|---|---|
| Water separator + coalescing filter + regulator (FRL), and an auto-drain on the tank | $200-350 |
| 10 mm nylon/PU air hose, push-fit fittings, ball valve | $60-100 |
| Pressure switch on the air line to a spare controller input (on the D1608E), for a "no air" fog alarm | ~$50 |
| Vented, roofed box or lean-to on a paver base (DIY), and a weatherproof 10 A outlet (electrician) | $200-400 |

**Where to buy the budget unit (Dec 2026, check stock before going):**
- [ToolPRO Air 40 L 2.5 HP silenced oil-free](https://www.supercheapauto.com.au/p/toolpro-air-toolpro-air-40l-2.5hp-silenced-oil-free-air-compressor/723468.html), Supercheap Auto (Darwin stores, click and collect). 150 L/min free air, 2-year warranty. First choice: buy and return locally.
- [Vyking Force VFAC240LU 40 L 2 HP quiet oil-free, upright](https://autopro.com.au/ab/Autopro-Category/Brands/Vyking-Force/Vyking-Force-1500W-Oil-Free-Quiet-Upright-Air-Compressor-2HP-40L---VFAC240LU/p/141820), Autopro, about $349. 130 L/min, ~64 dB(A). The upright version takes less floor space in the box.
- Not suitable: the Ozito 40 L at Bunnings (oil-free but not silenced, loud) and the AEG 30 L "silenced" (still up to 85 dB).

**Other Darwin options (checked online 21 Dec 2026; phone before going).** Need: oil-free, ~40-50 L, at least 80-100 L/min real air delivery, ideally ~65 dB or less. None of the cheaper units publish a dB figure: listen to one run, or read the box, before buying.

| Store | Model | Air delivery | Noise | Approx. price | Note |
|---|---|---|---|---|---|
| Supercheap Auto (Belle Place, Darwin; Holtze) | ToolPRO Air 40 L 2.5 HP silenced, oil-free | 150 L/min | "Silenced", no dB | $339-429 | **First choice** (above) |
| Total Tools (Darwin) | AeroPro 50 L 2 HP oil-free, TTD1050OF | 120 L/min | "Silent pump", no dB | $399 | Fits on air; noise unknown |
| Total Tools (Darwin) | COLT 2 HP 50 L Low Noise, COLT282LN | 145 L/min | "Low noise", no dB | $883-1,019 | Likely the quietest; over the $700 budget |
| Sydney Tools (Stuart Hwy, Winnellie) | Lincoln LCS50, 50 L 2 HP oil-free "silent" | not published | not published | $399 | Ask for the spec sheet |
| Sydney Tools (Stuart Hwy, Winnellie) | Chicago Air HUSH50, 50 L aluminium, twin motor | 241 L/min (NZ reseller) | 69 dB (NZ reseller) | no AU price found | A true twin-motor silenced unit; ask the price |

**How it runs:** the compressor keeps its own tank charged on its built-in pressure switch: it starts when the tank pressure falls to its cut-in point and stops at its cut-out (about 8 bar on these units). Our controller never switches the compressor. It only opens the AKIMist's solenoid valve, through the fog relay and the hard-wired interlocks. There are two regulators: ours at the compressor and the one in Tecpro's air kit. **The air kit's sets the nozzle pressure** (2 bar to start); set ours about 1 bar higher. The regulator brings the tank's 6-8 bar down to the ~2-3 bar the nozzle needs. So the compressor's outlet stays on all the time, and an air-line pressure switch can be wired to a spare controller input. The program doesn't read it yet: until that is added, a loss of air shows as low humidity or "fog ran 30 min". Fit an **auto-drain** on the tank: in Darwin's humid air it fills with water quickly.

**Totals:** budget unit about **$900-1,600**; industrial unit about **$3,500-5,400**.

**Recommendation:** start with a good budget-trade 40 L silent unit. The duty is light, and the ultrasonic backup covers a failure. Buy the industrial unit only if Tecpro says the AKIMist needs long continuous runs. The compressor keeps its tank charged on its own pressure switch; the controller only opens the AKIMist solenoid. The box must breathe: Darwin heat (35 °C plus the motor's own heat) is what kills cheap compressors, so give it louvres top and bottom, keep the sun off it, and keep 150 mm clear around it.
- **Running cost:** the compressor uses more power than the high-pressure pump. At 2-6 h of fog a day that's about 1.5-6 kWh a day (~$0.50-2/day), much of it in daylight on solar.
- **Fits our controls:** one controller relay switches the AKIMist solenoid valve and the water feed pump. The tank-low and leak floats and the 30-minute timer stay in series with it, as designed.
- **Fewer parts than the high-pressure design:** no 70 bar pump or line through the wall, just an air line and a low-pressure water feed. But the feed must be at 0.5-2 bar, so the 100 L tank on the pre-con floor can't feed the unit by gravity: see below.
- **Still waiting for:** quotes from Coolmist and Mistafog (high-pressure), and Tecpro's answers to the second round of questions (below).

### Tecpro's formal quote and the AKIMist manual (21 Dec 2026)

Tecpro sent a formal quote, answers to our first questions (from Patrick), the AKIMist "E" brochure and its instruction manual. These stay out of the repo, because the quote is confidential. Prices stay out of this public page.

**What they quoted:** the **AE-2** (two 03C nozzles, 4.8 L/h), a wall mounting kit, a 3-way solenoid valve unit (220 V AC) and an air kit (water separator, coalescing filter, oil filter, regulator). **Not included:** the compressor (Tecpro doesn't usually supply one; Patrick is asking a partner manufacturer for a recommendation and price). Lead time **about 10 weeks** (the valve kit is made in Japan), paid up front, **12-month warranty**.

**Tecpro's answers, checked against the manual:**

| Topic | Tecpro (Patrick) | Manual and brochure | What it means for us |
|---|---|---|---|
| Nozzles | Two nozzles, with the unit **in the centre of the room**, give the best spread; the price difference is small | One 03C nozzle serves ~100 m³ (our room is 17.6 m³; we first told Tecpro ~22). Output per nozzle: 1.3 L/h at 0.2 MPa, 2.4 at 0.3, 3.1 at 0.4, 3.6 at 0.5 | AE-2 in the centre, pointing two ways. Air pressure sets the output |
| Placement | Centre of the room | Mount upright. **No wall or pillar within 4 m in front of the nozzles**, nothing underneath | **Conflict:** from the centre, each nozzle is ~1.5 m from the wall and the bags. **Asked** whether that works in practice (lower pressure, aim up or along the diagonals) |
| Water feed | **Gravity from the 100 L tank is fine**, through the filter and UV. A float valve refills the nozzle's reservoir; with clean water and frequent use it needs no flushing | **0.05-0.2 MPa** at the unit (0.1 recommended); above 0.2 it leaks | **Conflict:** 0.05 MPa is ~5 m of water. Our tank sits on the pre-con floor and the unit hangs high in the fruiting room, so gravity can't lift the water. Likely a small pump, pressure tank and regulator, or the tank mounted above the unit. **Asked** |
| Water purity | Tap water through the 5 µm filter and UV is fine | Operating conditions: **0.07-10 µS/cm** (about 5-7 on a TDS meter, near deionised) | **Asked** Patrick to confirm in writing that filtered tap water is OK for the nozzles and the warranty. TDS reading to send |
| Air dryness | Air kit covers it; a dryer is probably not needed | Dew point 10 °C; free of oil and dust; 0.2-0.5 MPa (0.3 rated) | Air compressed in a 30-38 °C shed, then piped through the 12-14 °C pre-con room, will condense in the line. Proposed: put the air kit in the pre-con room, after the cold section, and drain it into the drip tray. **Asked** |
| Air use and compressor | 58 L/min at 0.3 MPa for the two-nozzle unit. Compressor recommendation to follow | 29 NL/min per nozzle; compressor motor **0.75 kW for two nozzles** | Matches our estimate. A 40 L "silent" unit (130-150 L/min) is ample |
| Solenoid valve | 220 V, 10 A; **no drips** when it shuts off | Fit it immediately before the unit; otherwise the spray turns coarse or drips when it stops (or add an air-relief valve) | **Asked** if 1-2 m of hose with the 3-way valve in the pre-con room is OK. The unit has moved to the middle of the room since, so it is now **about 4 m: asked again 26 Dec 2026**. If not OK, a 230 V valve sits in the wet room (IP-rated, through the fog interlock) |
| Upkeep | | Clean the nozzles and the air and water strainers monthly; check the air pressure and that the solenoid switches. Nozzle parts and the filter, regulator and valve wear parts last about 2-5 years | A monthly job, like the high-pressure nozzle check |

**Effect on the comparison:** the AKIMist is still the cheaper system up front. Three points are still open: the spray distance in a 3 m room, how the water reaches the unit (likely a small pump), and keeping the air line dry. The decision waits for Tecpro's second round of answers.

## Part 2: Intake filter

*A filter on the air going out is a separate page: [exhaust filter](./exhaust_filter.md).*

### What it does

Shed air → insect mesh → **G4 pre-filter** → **F7 fine filter** → supply fan → backdraft flap → pre-con room → fruiting room. Everything that enters the fruiting room as fresh air passes through it. The recirculated room air is the room's own air.

### Filter grades

| Grade | Old name (EN 779) / US | Catches | Use |
|---|---|---|---|
| G4 | ISO Coarse ~60-80 % / MERV 7-8 | Dust, insects, hair, large spores | Pre-filter: protects the fine filter |
| **F7** | ISO ePM1 ~50-65 % / MERV 13 | Most mould spores (most are about 2-10 µm). Catches a large share of 1 µm particles | Common choice for growing rooms: the best value point |
| F9 | ISO ePM1 ~80 %+ / MERV 15-16 | Nearly all spores, most fine dust | The upgrade step |
| H13 HEPA | ISO 29463 / EN 1822: ≥99.95 % at the hardest size | Practically everything | Labs, spawn and sterile work. For a fruiting room, only if contamination becomes a problem |

Industry guidance for growing rooms is a pre-filter plus a MERV 13 final filter, which is about F7, "or HEPA where possible". Above MERV 13, cost and pressure drop rise faster than the benefit ([NAFA](https://nafahq.org/assets/pdf/2023+NAFA+Indoor+Cannabis+Growing+Secured)). The fruiting room also has its own mushroom spores in the air, so HEPA on the intake doesn't make the room sterile. What it does do is keep **outside competitor moulds** (e.g. green mould) out. F7 already does most of that.

### Make the upgrade easy: buy the box for HEPA from day one

The filter is cheap to change. The **box** decides what you can fit later. Ask for:

1. **A large face: one standard 592 × 287 mm frame** (a "half-size" frame, stood upright so it fits beside the wall). At our 28-250 m³/h, air moves through it at only 0.05-0.4 m/s. Even an F9 or an H13 then adds little resistance, and the supply fan copes. A full 592 × 592 frame is lower again, but it sticks out about 0.6 m from the wall.
2. **A deep slot** that takes an F7 bag today and an F9 bag or a compact H13 box filter later. Same slot, no rebuild. Camfil's F9 bag is 520 mm deep, so allow **about 550 mm** ([Camfil's offer](#camfils-offer-dec-2026)).
3. **A separate front slot for the G4 panel.**
4. **A gasketed, clamped filter seal.** A HEPA filter only works if no air sneaks round its edges.
5. **Round 150 mm outlet, and pressure taps** before and after the filters, for the dirty-filter switch (UI05).

### What changes when you upgrade

| Step | Fit | Also do |
|---|---|---|
| Now | G4 + F7 bag | UI05 set about 30 Pa, or 1.5 × the clean-filter reading at full fan ([why so low](./automation_system.md#ec-inline-fans)) |
| Upgrade 1 | G4 + F9 bag | Reset UI05 (1.5 × the new clean reading). Check the minimum airflow at 12 % fan speed |
| Upgrade 2 | G4 + H13 compact | As above. Check the Jetline 150 curve has the pressure; it should, with a 592 × 287 face. Seal-test the housing (smoke pencil) |

**Seal the joints after the filter.** The duct between the filter box and the supply fan is under suction, so any leak there pulls unfiltered shed air past the filter. Join them with clamps and rubber sleeves (no tape), so they seal and still come apart. After the fan, leaks only blow out.

### Cost

A HEPA-ready 592 × 287 housing costs more than a small 300 × 300 box: budget **~$400 instead of $200**, by quote from Camfil, AES Environmental or Filter Makers. Later, an F9 bag is ~$80-150 and an H13 compact ~$300-500. These are estimates: get quotes.

### Camfil's offer (Dec 2026)

Camfil Australia replied with the filters and a holding frame, but **not a housing**. For the ductwork and the outside louvre they point to **Air Diffusion Agencies**. Prices stay off this public page. Freight to Darwin is extra.

| Part | Camfil part | Size (W × H × D, mm) | Fits our plan? |
|---|---|---|---|
| Holding frame, with P-clips and gasket, one per filter | Universal Holding Frame, galvanised (HFGI12242) or 304 stainless (HFSS12242) | 610 × 305 × 50 | Yes: a flat frame that takes a half-size (592 × 287) filter. **Choose stainless**: shed air in Darwin is humid |
| G4 pre-filter | 30/30 2", 049880006 | 289 × 594 × 44 | Yes |
| F7 bag | "S-Flo" bag, 36x7005CN01 | 287 × 592 × 380, 3 pockets | Yes: confirmed by the S-Flo datasheet Camfil sent on 22 Dec 2026 |
| F9 bag (upgrade 1) | Hi-Flo II, 3155018 | 287 × 592 × **520** | Yes, if the box allows **~550 mm** behind the frame (not ~300 mm as first planned) |
| H13 HEPA (upgrade 2) | Absolute VEXL V-bank, ABV3321131000 | **610 × 305** × 292 | Yes, but it has a different face from the bags and needs its own mounting frame (AC-1). The clamps are sold separately. **Asked 26 Dec 2026, waiting for the answer:** the frame's outside size, to check it fits the box |

**What the datasheets say at our airflow (28-250 m³/h):**
- **The filters are big for the job.** Their rated flows are 1,700 m³/h for the half-size bags and 1,800 m³/h for the H13, so we run at 15 % of that or less. Their resistance is small at our flow: roughly 15 Pa for the F7 and 35 Pa for the H13 at full fan, scaled from the datasheet figures (95 and 240 Pa at rated flow). The supply fan copes even with HEPA.
- **The dirty-filter switch (UI05):** set it at 1.5 × the clean reading taken at full fan, about 30 Pa, not from the datasheets' "final pressure drop" figures, which assume full rated flow.

**What changes in the plan:**
- **The box is still to source.** Camfil's frames are flat 50 mm frames, not the sealed, deep-slot box we specified. Options: Air Diffusion Agencies (Camfil's suggestion), AES Environmental or Filter Makers, or a simple sealed plenum (sheet metal or sealed ply) with Camfil's frame across it, an access door and the two pressure taps.
- **The box must be deep enough for the F9 bag** (520 mm, plus ~30 mm clearance), and take the HEPA's 610 × 305 frame later in the same section.
- **Two frames, one behind the other:** G4 panel in the first, bag in the second, so the G4 can be changed without touching the bag.
