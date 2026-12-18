# Controller Options: Innotech Omni C-Zero vs Siemens LOGO!

> **Archived (Dec 2026). Replaced by [Why the Opta](./controller_ai_options.md)** (the farm now uses an Arduino Opta RS485). Kept as the record of the LOGO! decision; nothing on this page is the current plan.

*Dec 2026. Innotech has confirmed the Omni C20 and C40 are no longer available. Their replacement is the **Omni C-Zero (OMC0)** with SKIA Local Expansion Modules (LEMs) for the I/O. Innotech also said the Focus licence for programming it is now limited to Innotech staff and partners, so the owner couldn't program it. This note compares it with a **Siemens LOGO! 8** programmed by the owner, and checks the LOGO! against every rule in [control_sequences.md](./control_sequences.md).*

> **Superseded (Dec 2026):** the farm now uses an **Arduino Opta RS485**, so the program can be written and tested as text by an AI agent: [controller options for AI-written code](./controller_ai_options.md), [Opta control system](./opta_system.md). This page is kept as the record of the LOGO! decision.
>
> **Earlier decision (owner, Dec 2026): Siemens LOGO! 9**, programmed by the owner in Soft Comfort V9. Parts: 12/24RCE base + DM8 12/24R + 3 × AM4 AI/AQ (one spare) + LOGO!Power 24 V: **$1,948** with the software at RS Australia prices, $2,317 with relays, a loop calibrator and wiring accessories ([§5a](#5a-logo-9-parts-list-chosen)). All docs, drawings and models now use it. Where to buy: [ordering plan](./ordering_plan.md). The comparison below was written against the LOGO! 8.4; everything in it holds for the LOGO! 9, which has twice the blocks.

## 1. Side by side

| | **Innotech Omni C-Zero + LEMs** | **Siemens LOGO! 8.4 + expansion modules** |
|---|---|---|
| Who programs it | An Innotech partner only. In the NT: Chiller Services, Howard Springs | **You**, with LOGO!Soft Comfort (~$205 at DigiKey AU, one licence) |
| Changes later (new rule, new season logic) | Call the partner, pay each time | Edit, test in the simulator, download |
| Can you test before buying? | No | **Yes**: LOGO!Soft Comfort simulates the whole program on a PC, with no hardware |
| I/O | SKIA LEMs with 8, 18 or 32 points, universal I/O, up to 5 LEMs | Base: 8 DI + 4 relay outputs. Add-ons: AM2 (2 analogue inputs, 0/4-20 mA or 0-10 V), AM2 AQ (2 analogue outputs, 0-10 V or 0/4-20 mA), DM8 (4 DI + 4 DO). Up to 24 DI, 20 DO, 8 AI, 8 AO in total |
| Processor and program size | 800 MHz ARM, Focus programs: no practical limit for this job | 400 function blocks. This job needs an estimated 150-250 (see §4) |
| Home Assistant link | Modbus TCP, BACnet/IP or **MQTT** (all built in) | **Modbus TCP** (built in; works with HA's Modbus integration). 8.4 also sends MQTT to a cloud or broker |
| Web page | Full embedded web server: live values, trends, graphs, alarms, schedules, log export | Built-in web server, with user pages built in LOGO! Web Editor. Simpler; Home Assistant does the trends |
| Logging | 8 GB microSD | microSD data log; 8.4 reads it from the web page |
| Clock | Battery-backed, NTP | Backed for days without power (no battery), and NTP time sync |
| Alarms by itself | Web alarms, protocols | 8.4: trigger-based emails. Alarm relay as designed |
| Operating temperature | -10 to 50 °C, IP2X (needs the IP65 enclosure) | 0 to 55 °C, IP20 (needs the IP65 enclosure) |
| Power | 24 V AC/DC, 5-10 W | 24 V DC (LOGO! Power supply) |
| Local support | Partner in Howard Springs | Common in Australia: electricians and wholesalers know it; many tutorials |
| Lock-in | High: only partners can change the program | Low: any LOGO! user, and the program file is yours |
| Cost (est.) | Unknown: ask Chiller Services for hardware **plus programming**. The C20 was ~$3,500 before programming | **~$1,800-2,100** for everything (§5) |

## 2. Does the LOGO! do everything we need? Rule by rule

Checked against [control_sequences.md](./control_sequences.md) §1-7.

| Requirement | LOGO! 8 way of doing it | OK? |
|---|---|---|
| **4 analogue inputs**, 4-20 mA: CO₂, room temperature, room RH, pre-con temperature | 2 × AM2 modules, set to 4-20 mA. 10-bit: CO₂ to ~2 ppm, RH to 0.1 % | ✅ |
| **8 digital inputs**: filter, 2 doors, tank low, 3 fan switches, leak (NO and NC contacts) | The base's 8 inputs, 24 V DC. NC or NO is handled in the program | ✅ (no spare: add a DM8 for spares) |
| **3 analogue outputs**, 0-10 V: exhaust, supply, recirculation fans | 2 × AM2 AQ (4 outputs, 1 spare) | ✅ |
| **3 relay outputs**: fog, lights, alarm | The base's 4 relays (1 spare). Fog through an interface relay and the hard-wired interlocks, as now | ✅ |
| Sensor fault checks (< 300 ppm, < 2 °C / > 48 °C, < 20 %) | "Analog threshold trigger" blocks | ✅ |
| CO₂ demand: 600-1100 ppm → 12-100 %, fault → 40 %, over range → 100 % | Analog amplifier (gain and offset) + analog multiplexers for the limits and fault cases | ✅ |
| Temperature PI demand, frozen while a fan has failed, the split is short or the probe has a fault | **PI controller block**. "Frozen and wound down" becomes: switch the PI to manual and reset it while a guard is active, so the temperature demand drops to 12 % and CO₂ takes over | ✅ with a small simplification (reset instead of a slow wind-down; the simulation's guard test still passes in principle; re-check in the LOGO! simulator) |
| RH demand 96-99 % → 12-40 % | Analog amplifier + a threshold/multiplexer cap | ✅ |
| Exhaust = MAX(CO₂, temperature, RH) | Analog comparators feeding an analog multiplexer, two stages | ✅ |
| Emergency 100 %, power-up 40 % for 5 min, door 5 % for ≤ 20 min if CO₂ < 1500, CO₂ ≥ 1500 → 100 % | Priority chain of analog multiplexers. "Startup" flag M8 + off-delay timer for 5 min; on-delay timer for the 20-min door limit | ✅ |
| Supply = exhaust × ratio (0.83 at 12 % → 0.65 at 100 %) | **Analog math** block (up to 4 operands): supply = E × (0.854 − 0.00205 × E) | ✅ |
| Fog: on < 87 %, off > 93 %, blocked by door (+2 min), tank, leak | Analog threshold trigger (on/off levels = hysteresis) + logic + off-delay timer | ✅ |
| RH fault fog timer: 1 or 2 min on in each 10 min, by season | Asynchronous pulse generator, on-time chosen by a season flag | ✅ |
| Lights 06:00-18:00 | Weekly timer | ✅ |
| Alarms: about 23 rules, each with its own delay | Threshold/compare + on-delay timer each, OR into the alarm relay | ✅ (the biggest user of blocks) |
| Alarm relay closed when healthy, 1-s open pulse each minute (heartbeat) | NOT(any alarm) AND NOT(pulse generator 1 s / 60 s) → relay | ✅ |
| Timers restart from zero after power returns | Normal LOGO! behaviour: non-retentive timers by default | ✅ |
| Adjustable values: target temperature, pre-con setpoint, season, variety | Variables changed from the LOGO! display, its web page, or **Home Assistant over Modbus** | ✅ |
| Home Assistant sees every value and alarm, and a "purge" button | Modbus TCP: HA reads the values and writes a purge flag (no spare input needed) | ✅ |
| Hard-wired protection (fog 30-min timer, floats, fail-safe alarm) | Unchanged: wired outside the controller | ✅ |
| Works after a power cut with no manual reset | Program in non-volatile memory; restarts on its own | ✅ |

**Result: the LOGO! 8 can do everything in the control sequences.** There are two small differences, neither of which changes how the room behaves:
1. The temperature loop is **reset** while a guard is active, instead of winding down slowly.
2. Trends and graphs live in **Home Assistant**, not on the controller's web page.

## 3. Things to watch with the LOGO!

- **Block budget (400).** The alarms take the most blocks. Write the whole program in LOGO!Soft Comfort and check the count **before** buying hardware.
- **Network security.** Modbus TCP has no password. Keep the LOGO! on the home LAN (or a separate VLAN) and never open its ports to the internet. Change the default web-server password.
- **No spare digital inputs** on the base. Add a **DM8 24R** (4 inputs + 4 relays) if you want spares, or a hard-wired purge button.
- **Analogue output module part number.** Order the LOGO! 8 version, **AM2 AQ 6ED1055-1MM00-0BA2**. The older 0BA1 is a deleted spare part.
- **Display.** A small built-in text display only. Home Assistant is the day-to-day screen.

## 4. Block estimate

| Part of the program | Blocks (approx.) |
|---|---|
| Scaling and fault checks, 4 sensors | 15-25 |
| CO₂, temperature (PI) and RH demands | 15-25 |
| MAX, overrides and priority chain | 20-30 |
| Supply ratio, fan outputs | 5-10 |
| Fog logic and fault timer | 10-15 |
| Lights, heartbeat, startup | 5-10 |
| Alarms (about 23 × compare + delay + OR) | 60-90 |
| Modbus variables for Home Assistant | 10-30 |
| **Total** | **~150-250 of 400** |

## 5. LOGO! 8.4 parts list (not chosen; for comparison)

| Item | Part | Qty | Est. |
|---|---|---|---|
| LOGO! 8.4 base, 24 V, relay outputs, display, Ethernet | 24RCE (6ED1052-1HB08-0BA2) | 1 | $482 (DigiKey AU) |
| Analogue input module, 2 × 0/4-20 mA | AM2 (6ED1055-1MA00-0BA2) | 2 | ~$450 |
| Analogue output module, 2 × 0-10 V | AM2 AQ (6ED1055-1MM00-0BA2) | 2 | ~$550 |
| 24 V DC power supply, DIN | LOGO! Power 24 V 2.5 A, or similar | 1 | ~$150 |
| Interface relay for the fog pump | DIN relay, 24 V coil | 1 | ~$30 |
| Programming software | LOGO!Soft Comfort V8.4 (6ED1058-0BA08-0YA1) | 1 | $205 (DigiKey AU) |
| Optional spares | DM8 24R (4 DI + 4 relays) | 1 | ~$200 |
| **Total** | | | **~$1,870 (~$2,070 with the DM8)** |

That replaces the controller section of the parts list (C20 $3,500 + RL12 relays $120 + power supply $80 = $3,700), so it saves about **$1,600-1,800**. Module prices are estimates: get a quote from RS Australia, element14, DigiKey or a Darwin electrical wholesaler.

## 5a. LOGO! 9 parts list (chosen)

LOGO! 9 needs LOGO! 9 expansion modules: LOGO! 8 AM2, AM2 AQ and DM8 modules don't work with it. Its analogue module is the **AM4 AI/AQ**: 2 inputs + 2 outputs in one module, each 0-10 V or 0/4-20 mA. Two of them cover the 4 sensors and 3 fans exactly; a third keeps spare analogue inputs.

| Item | Part | Qty | Est. AUD inc GST |
|---|---|---|---|
| LOGO! 9 12/24RCE base: 8 DI (4 usable as 0-10 V), 4 relays, display, Ethernet, 800 blocks | 6ED1052-1MD08-0BA3 | 1 | $387 (RS Australia, stock no. 838-491) |
| DM8 12/24R: 4 DI + 4 relays (spares) | 6ED1055-1MB00-0BA3 | 1 | $194 |
| AM4 AI/AQ: 2 AI + 2 AO (third one spare) | 6ED1055-1MF00-0BA3 | 3 | $1,011 ($336.89 each) |
| LOGO!Power 24 V 2.5 A | 6EP3332-6SB00-0AY0 | 1 | $205 |
| LOGO! Soft Comfort V9 licence | 6ED1058-0BA08-0YA3 (RS 838-503) | 1 | ~$150 (UK £57-62) |
| Lights relay + fog relay (+ a spare) | Finder 38.51.7.024.0050 | 3 | ~$90 |
| Loop calibrator, network cable, fused terminals, DIN accessories | | | ~$280 |
| **Total** | | | **~$2,317** |

Saves about **$1,400** on the old C20 section ($3,700), with more spare I/O. Siemens has said more LOGO! 9 modules (DM16, AM4 with 4 inputs, AM2 RTD) are due in 2027; none are needed here.

## 5b. LOGO! 9 (released April 2026) and bigger options

**LOGO! 9 is now Siemens' current LOGO!** (shown at Light + Building in March 2026, available from April 2026). Compared with LOGO! 8, according to Siemens and third-party reviews:
- The **base modules are the same size**, about 8 inputs + 4 outputs. No LOGO! has more I/O built in: you always grow it with expansion modules.
- It runs **800 function blocks** instead of 400. That removes the only real risk for this job.
- It takes **up to 16 expansion modules**, for up to 64 DI, 60 DO, 16 AI and 16 AO.
- It adds Ethernet with **Modbus TCP and MQTT**, and an optional TDE touchscreen.
- It needs **LOGO! Soft Comfort V9** (6ED1058-0BA08-0YA3, RS 838-503). Siemens offers a **free demo**, so the program can be written and simulated before buying anything.
- The analogue module available now is the **AM4 AI/AQ** (6ED1055-1MF00-0BA3): 2 inputs + 2 outputs (Siemens datasheet).
- **RS Australia stocks it** (added Dec 2026): the 12/24RCE base is $387.41 inc GST, and the DM8, AM4 and power supply are in stock. Mouser Australia also lists LOGO! 9.

**Chosen: LOGO! 9** (§5a).

**One size up: SIMATIC S7-1200 (CPU 1214C).**
- 14 DI, 10 DO and 2 analogue inputs (0-10 V) built in. Our 4-20 mA sensors and 0-10 V fan outputs still need modules (SM 1231 and SM 1232).
- The CPU costs about $1,270-1,570 inc GST in Australia, plus the modules and a TIA Portal licence, so about $3,000+ in total.
- It's programmed in TIA Portal, including structured text, which a software developer may prefer.
- It's more than this room needs. Worth it only if the farm will grow to several rooms on one controller.

## 6. Next steps

1. **Download the Soft Comfort V9 demo** (done). Build the program stage by stage with the [program guide](./logo9_program_guide.md) (archived) and run it in the simulator against the scenarios in [control_sequences.md](./control_sequences.md) §6 and §10, and check the block count.
2. **Ask RS Australia for one quote** for the whole set ([where to buy](./ordering_plan.md)), then buy the licence and the hardware.
3. **Bench-test** the LOGO! with the sensors and fans on arrival ([ordering plan §4](./ordering_plan.md#4-bench-test-on-arrival-one-afternoon)).
4. A call to Chiller Services (Howard Springs) is still worth it as a local contact for sensors and commissioning, even though the OMC0 isn't the choice.
