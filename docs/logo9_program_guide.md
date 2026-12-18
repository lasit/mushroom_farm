# LOGO! 9 Program Guide: Building the Fruiting Room Program

> **Archived (Dec 2026). Replaced by the [Opta program](./opta_program.md).** The controller is now an **Arduino Opta RS485** ([why](./controller_ai_options.md)); the LOGO! was never ordered. Stages 1-5 were built and tested in the Soft Comfort simulator and Stage 6 was started; the build then stopped. Its commissioning tests now live in `firmware/tests/test_rules.cpp`. Two rules differ on the Opta (the temperature PI loop winds down instead of being reset, and the supply uses the exact curve instead of two straight lines: see [control sequences §11](./control_sequences.md#11-programming-notes-for-the-opta-program)), so the test values in this guide are **not** the current spec. If this guide and [control_sequences.md](./control_sequences.md) disagree, control_sequences.md wins.

*Dec 2026. A step-by-step guide to building the program in **LOGO! Soft Comfort V9** (demo or licensed) and testing it in the simulator. Every rule comes from [control_sequences.md](./control_sequences.md); if this guide and that document disagree, that document wins. Hardware and terminals: [automation_system.md](./automation_system.md#io-configuration).*

**How to use it:**
- Build one stage at a time.
- Run the stage's tests in the simulator and tick them before starting the next. A mistake found in stage 2 is easy to fix; the same mistake found after stage 8 is hard to trace.
- Save after every stage under a new name (`fruiting_v1_stage1.lsc`, `…stage2.lsc`) so you can always go back.

**Words and screens.** This guide uses the names you see on screen in Soft Comfort V9: **Aq, Ax, P1-P4, `V1=B60`**. Section **0.7** explains them. Stages 7-9 were never built, so their dialogs may differ slightly. Soft Comfort's own help (F1 on a selected block) describes each block. **If something doesn't behave as described, stop and tell me what you see** rather than working around it.

---

## 0. Before you start

### 0.1 Project set-up

- [ ] New project → add a **LOGO! 9.0** device (Network Project → Add New Device). Device settings → Hardware type shows just "LOGO! 9.0".
- [ ] **No modules to add.** Soft Comfort has no module list: the program simply uses the DM8's I9-I12 / Q5-Q8 and the AM4s' AI/AQ, and the real LOGO! finds the modules at power-up (order on the rail: base → DM8 → AM4 ×3).
- [ ] Device settings → **I/O settings**:
  - Analog Resolution: **0-1000** (the scaling below uses it).
  - AQ1-AQ16 value range: **0-10V**.
  - **Onboard AI setting: "Enable 0 AIs".** The 12/24RCE could use I7/I8 (and I1/I2) as 0-10 V inputs; we need all eight as on/off inputs. The AM4 inputs then become **AI1-AI4** and their outputs **AQ1-AQ4** (third AM4: AI5-AI6, AQ5-AQ6).
- [ ] Device settings → General: device name (e.g. `Mushroom_Farm_controller`). Leave the IP address until the real LOGO! is connected.
- [ ] **Security wizard** (it opens when you add the LOGO! 9). Only what we use is switched on:

  | Setting | Choice | Why |
  |---|---|---|
  | Program password | **Set one**, and keep it with the program file | Stops anyone changing the program |
  | Allow S7 access | **Off** | Not used (port 102 is unsecured) |
  | Allow LOGO! Communication | **On** (default) | The secure link between LOGO! 9 devices, such as the TDE display |
  | Allow Modbus access | **On** | Home Assistant reads and writes over Modbus TCP (Stage 9). Open port 502 only |
  | Allow Web server access | **Off** | Home Assistant and the TDE cover it. If you want it later: HTTPS only, never HTTP |
  | Allow unauthorized IP setting | **Off** | Set the fixed IP in the project instead |
  | Accept batch clock setting | **Off** | The clock comes from NTP |
  | Dynamic server IP filter | **Only your PC and the Home Assistant box** | Nothing else on the network can talk to it |
  | Certificate settings | **Leave the defaults** (internal certificate) | Only needed for HTTPS web pages |
  | Access control (UMAC) | **On, one user: `admin`, with a strong password** (the "..." button) | Soft Comfort asks for it before reading or changing the LOGO!. Keep it in a password manager with the program password: if it's lost, you may have to factory-reset the LOGO! |

  All of this can be changed later in the project; it only goes to the LOGO! when you download the program.
- [ ] **Analogue input type: nothing to set in Soft Comfort.** The Analog input block only picks the input number (AI1…), and its "I/O setting" button opens the same I/O settings page (outputs only). Current or voltage is chosen on the AM4 itself, by how the sensor is wired (check the AM4 manual when it arrives). The 4-20 mA range is handled by the scaling in 1.1.

### 0.2 Units used everywhere

LOGO! analogue values are whole numbers. To keep one decimal place, the program uses these units:

| Signal | Unit inside the program | Example |
|---|---|---|
| CO₂ | ppm | 850 = 850 ppm |
| Temperatures | tenths of a °C | 215 = 21.5 °C |
| RH | tenths of a % | 905 = 90.5 % |
| Fan speed | tenths of a % | 120 = 12 %, 1000 = 100 % |

A fan speed of 1000 is also exactly what an analogue output needs for 10 V, so fan values go straight to the outputs.

### 0.3 Names

Soft Comfort numbers blocks B001, B002… Give **every block a comment** with the name used in this guide (e.g. `CO2`, `DCO2`, `E`). The names are how the stages refer to each other. They also make the program readable in a year's time.

### 0.4 The blocks used, and how they behave

| Block | What it does | Check in the help |
|---|---|---|
| **Analog amplifier** | Out = In × Gain + Offset | Gain has 2 decimals, range about ±10 |
| **Analog threshold trigger** | Q = 1 when In > **On**; Q = 0 when In ≤ **Off** (with On > Off; the gap is a hysteresis) | That On/Off work this way round |
| **Analog comparator** | Q = 1 when (Ax − Ay) > On; Q = 0 when (Ax − Ay) ≤ Off. Ax and Ay are **input pins** (wire them). In the simulator the yellow box shows Ax − Ay | |
| **Analog multiplexer** | Outputs one of four values (panel rows **P1-P4**), chosen by inputs S1 and S2. **En must be 1** or the output is 0 | Each P row takes a number or a reference (0.7) |
| **Mathematic instruction** (analog math) | P1 op P2 op P3 op P4 (+ − × ÷), each a number or a reference. Operators set in its dialog | |
| **PI controller** | Holds a measured value (PV) at a setpoint (SP); output 0-1000. A/M = 1 automatic, 0 manual (output = Mq). Retentive (Rem=on, greyed out): it keeps its output through a power cut or a simulator restart | Checked in V9: **Direction "Downwards (−)" = cooling** (output rises when PV > SP) |
| **On-delay** | Q turns on T after the input turns on; off at once | |
| **Off-delay** | Q turns on with the input; turns off T after the input turns off | |
| **Asynchronous pulse generator** | While En = 1, repeats: TH on, TL off | |
| **Weekly timer** | On/off at set times, chosen days | |
| **AND, OR, NOT, NOR** | Logic. Where this guide writes "NOT x" as an input, negate that input on the block (click the input pin, if your version allows) or add a NOT block | |

### 0.5 The "switch" pattern

Most of the program is choosing between two values ("use this value unless a condition is true, then use that one"). Always build it the same way, so it works whatever S1/S2 order the multiplexer uses:

> **Analog multiplexer** · En = **hi** · **S1 and S2 both wired to the condition** · **P1 = the value when the condition is 0** · **P4 = the value when the condition is 1** (P2 and P3 don't matter; leave them at 0)

With S1 = S2 = 0 the block outputs P1; with S1 = S2 = 1 it outputs P4. (Wiring only S1 and setting P2 = P3 = P4 to the same value also works: tested in V9.) The text under the block then reads e.g. `V1=B55`, `V4=1000`: Soft Comfort calls the rows **P1-P4** in the panel and **V1-V4** in the text under the block. They are the same thing.

This guide writes a switch like this:

`E2`: switch · S1 + S2 = `PUAND` · **P1** = ref `E1` · **P4** = 400

### 0.7 What you see in Soft Comfort V9

**The panel.** Click the small **+** under a block to open its value panel; **−** closes it (a closed panel can show as a small coloured square). The rows:

| Row | On which blocks | What it is |
|---|---|---|
| **Aq** | Multiplexer, Mathematic instruction, PI | The block's **output value** |
| **Ax** | Amplifier | Also the **output value** (the amplified result, not the raw input) |
| **P1-P4** | Multiplexer, Mathematic instruction | The four values. **P1 = V1, P2 = V2…** (the text under the block says V1-V4) |
| **SP, Mq** | PI | Setpoint and manual value |

**"ref X" = a reference to block X's output value.** Two ways to make one:
1. **Drag:** open both panels. Drag from X's **Aq** row (or **Ax** for an amplifier) onto the target's **P** row. Start the drag on the row or its little black stub, in empty space: if a wire runs over the stub, move the block first.
2. **Dialog (easiest when blocks are far apart):** double-click the target block. Next to the value (V1, V4, SP…) click the small **square reference button**, choose block X from the list, then OK.

Either way the text under the target changes, e.g. from `V1=0` to **`V1=B60`**, and a grey line joins the two panels.

**A reference never comes from an output pin.** Dragging a block's output wire onto a P row doesn't work. Wires (black lines) go into input pins (Ax, Ay, S1, S2, En, Trg, PV…); references (grey lines) go into P rows.

**Where blocks are** (toolbar groups):
- **Co** (constants and connectors): inputs **I**, analog inputs **AI**, analog outputs **AQ**, flags **M**, and **hi**. `hi` is a constant, not a function block, so use as many as you like.
- **GF** (general functions): AND, OR, NOT, NOR…
- **SF** (special functions): amplifier, threshold trigger, comparator, multiplexer, Mathematic instruction, PI, timers.

**Flag M8 (startup flag)** is 1 for the first cycle only, after power-up or when the simulation starts. Place it from **Co** as a flag **M**, double-click it and set the number to **8**. Use its **output** only. Leave its input unconnected: LOGO! sets M8 itself.

**Page size.** The drawing is laid out in print pages (the big grey number is the page number). The page size comes from the Windows printer: **File → Page Setup → Legal, Landscape** gives more room than A4. For A3, make **Microsoft Print to PDF** the default Windows printer first (untested).

### 0.6 Simulator tips

- **Normally-closed inputs start "open" in the simulator.** At the start of every simulation, switch **I2, I3, I5, I6 and I7 ON** (doors closed, fans running). Otherwise the program sees open doors and failed fans.
- **Long timers:** to test a 20-minute or 2-hour timer, temporarily set it to the same number of **seconds**, test, then set it back. Note each one you change.
- **Timer format:** with time base **s** the value is **seconds : hundredths**, so 30 seconds is **30:00 s** (00:30 s is 0.3 s). With base **m** it's minutes : seconds (5 min = 05:00 m); with **h**, hours : minutes.
- **Point = 0 on every analog block.** "Point" is the number of decimal places shown. With Point = 1, typing 400.0 stores **4000**.
- **The AQ1 box** in the simulator bar shows the exhaust fan output with one decimal (472.0 = 472).
- The startup flag **M8** is 1 only for the first cycle, so stop and restart the simulation to test startup behaviour.
- **Line colours:** in the simulator a digital line is **red when it is 1** and **blue when it is 0**. Easiest way to see a flag without opening anything.
- **hi** (Status 1) is a constant, not a function block: place one next to each block that needs it rather than running long wires.
- **PI trend view:** while simulating, the PI block can show a live graph of PV, SP and AQ. It is the easiest way to read the jump and the slope in test 3.4.
- **Reset the PI before a PI test:** it is retentive, so a restart doesn't clear it. Put TR on target (AI2 = 519) and wait until the output reads 0, or trip a guard for a moment (e.g. AI2 = 0 → ROOMFAULT → manual, output 0).

---

## Stage 1: Inputs and scaling (about 4 blocks)

### 1.1 Scale each sensor to real units

Add one **analog amplifier** per sensor. Everything else reads these four blocks, never the raw inputs.

| Name | Input | Sensor | Measuring range | Result |
|---|---|---|---|---|
| `CO2` | AI1 | 4-20 mA | 0 to 2000 | ppm |
| `TR` (room temp) | AI2 | 4-20 mA | 0 to 500 | 0.1 °C |
| `RH` | AI3 | 4-20 mA | 0 to 1000 | 0.1 % |
| `TP` (pre-con temp) | AI4 | 4-20 mA | 0 to 500 | 0.1 °C |

If the amplifier lets you choose the sensor type and a measuring range, enter those and let Soft Comfort work out gain and offset. If it only asks for gain and offset, it depends on what raw value the AM4 gives for 4 mA. Check it in the simulator: set the input to 4 mA and note the raw number.

| Raw value at 4 mA → 20 mA | CO2 gain / offset | TR and TP gain / offset | RH gain / offset |
|---|---|---|---|
| 0 → 1000 | 2.00 / 0 | 0.50 / 0 | 1.00 / 0 |
| 200 → 1000 | 2.50 / −500 | **0.63 / −127** (see below) | 1.25 / −250 |

**TR and TP: type the offset −127 by hand.** With "4 … 20 mA, 0 to 500" Soft Comfort sets gain 0.63 and offset −125, but the exact gain is 0.625 and the box only takes two decimals. That reads about 0.2 °C high at 12-20 °C. Offset **−127** cancels it: the error stays within 0.1 °C from 10 to 30 °C, where both rooms work.

### 1.2 Tests

The simulator's AI box takes the **raw value (0-1000), not mA**: raw = mA × 50 (4 mA = 200, 12 mA = 600, 20 mA = 1000). Raw 0 is a broken wire: `CO2` reads −500, which the sensor-fault check (< 300 ppm) catches.

- [ ] AI1 at 4 mA (raw 200) → `CO2` = 0. At 12 mA (600) → 1000. At 20 mA (1000) → 2000.
- [ ] AI2 at 12 mA (raw 600) → `TR` = 251 (25.1 °C; the −127 offset trades 0.1 °C here for accuracy at 18 °C). Raw 488 → 180 (18.0 °C).
- [ ] AI3 at 18.4 mA (raw 920) → `RH` = 900 (90 %).
- [ ] AI4 at 8.48 mA (raw 424) → `TP` = 140 (14.0 °C).

---

## Stage 2: Settings and fault flags (about 20 blocks)

### 2.1 Settings (one place each)

Make each setting an **Analog multiplexer** with **En = hi** (the Status 1 constant), S1/S2 left unconnected, and all of **P1-P4** set to the same number. Other blocks refer to these. Later, Home Assistant will change them (stage 9).

| Name | Value now | Meaning |
|---|---|---|
| `TGT` | 200 | Fruiting room target, 20.0 °C (oyster; lion's mane 180) |
| `PSP` | 140 | Pre-con setpoint, 14.0 °C (wet season oyster; see control_sequences §2 for the others) |

**Season:** use spare input **I9** for now: **ON = dry season**. It can become a Home Assistant setting later.

### 2.2 Differences used by many rules (analog math)

In Soft Comfort V9 the analog math block is called **Mathematic instruction**. Put the references in **P1** and **P2** (see 0.7), set the operator between them to **−** in the block's dialog (the others stay +, with P3 = P4 = 0), and connect **hi** to En. The text under the block then reads e.g. `V1=B2+`, `V2=B5`, and its formula `((B2-B5)+0)+0`.

| Name | Formula | Meaning |
|---|---|---|
| `DTR` | **P1** = ref TR, **P2** = ref TGT (P1 − P2) | Room above target (0.1 °C) |
| `DPRE` | **P1** = ref TP, **P2** = ref PSP | Pre-con above its setpoint |
| `DRP` | **P1** = ref TR, **P2** = ref TP | Room warmer than the pre-con air |

### 2.3 Fault flags (threshold triggers + logic)

| Name | Block | Settings | Q = 1 means |
|---|---|---|---|
| `CO2OK` | threshold on CO2 | On 300, Off 290 | CO₂ reading plausible |
| `CO2FAULT` | NOT | CO2OK | **CO₂ sensor fault** (< 300 ppm) |
| `TRLO` | threshold on TR | On 20, Off 15 | room probe above 2 °C |
| `TRHI` | threshold on TR | On 480, Off 470 | room probe above 48 °C |
| `ROOMFAULT` | OR | NOT TRLO, TRHI | **Room probe fault** |
| `TPLO` | threshold on TP | On 20, Off 15 | |
| `TPHI` | threshold on TP | On 480, Off 470 | |
| `PREFAULT` | OR | NOT TPLO, TPHI | **Pre-con probe fault** |
| `RHOK` | threshold on RH | On 200, Off 190 | RH reading plausible |
| `RHFAULT` | NOT | RHOK | **RH sensor fault** (< 20 %) |
| `CO2HI` | threshold on CO2 | On 1499, Off 1450 | **CO₂ ≥ 1500 ppm** (fans to 100 %) |
| `CO2OVR` | threshold on CO2 | On 1980, Off 1950 | **CO₂ over range** (top of the 0-2000 range) |
| `SPLITSHORT` | threshold on DPRE | On 10, Off 5 | **Pre-con > setpoint + 1 °C** |

### 2.4 Doors and fans

| Name | Block | Settings / inputs | Meaning |
|---|---|---|---|
| `DOOROPEN` | NOT | I2 | Fruiting door open (NC switch: 0 = open) |
| `DOOR20` | On-delay | Trg DOOROPEN, 20:00 min | Door open more than 20 min |
| `DOORRULE` | AND | DOOROPEN, NOT DOOR20, NOT CO2HI | **Door rule active** (5 % fans, fog off) |
| `FAILSUP` | On-delay 1:00 min | Trg = AND(NOT I5, NOT DOORRULE) | **Supply fan failed** |
| `FAILREC` | On-delay 1:00 min | Trg = AND(NOT I6, NOT DOORRULE) | **Recirculation fan failed** |
| `FAILEXH` | On-delay 1:00 min | Trg = AND(NOT I7, NOT DOORRULE) | **Exhaust fan failed** |
| `FANSE` | OR | FAILSUP, FAILEXH | Supply or exhaust failed |

### 2.5 Tests

- [ ] `DTR` = 15 with TR = 215 and TGT = 200.
- [ ] CO2 at 250 → `CO2FAULT` = 1. At 400 → 0.
- [ ] TR at 10 (1 °C) → `ROOMFAULT` = 1. TR at 490 → 1. TR at 200 → 0.
- [ ] RH at 100 (10 %) → `RHFAULT` = 1.
- [ ] TP at 151 with PSP 140 → `SPLITSHORT` = 1. Back to 145 → 0.
- [ ] I2 off → `DOORRULE` = 1 at once; after 20 min (or 20 s in test) → 0.
- [ ] I2 off and CO2 at 1600 → `DOORRULE` = 0.
- [ ] I5 off → `FAILSUP` = 1 after 1 min. With I2 also off → stays 0 (until DOOR20 runs out, then it counts again).
- [ ] I7 off → `FAILEXH` and `FANSE` = 1 after 1 min. I6 off → `FAILREC` = 1, `FANSE` stays 0.

All passed in the V9 simulator (Dec 2026). **Set DOOR20 back to 20:00 min after testing.**

---

## Stage 3: The three demands (about 12 blocks)

### 3.1 CO₂ demand

| Name | Block | Settings | Result |
|---|---|---|---|
| `DCO2` | Amplifier on CO2 | Gain **1.76**, Offset **−936** | 120 at 600 ppm, 1000 at 1100 ppm (straight line; goes below 120 and above 1000 outside that, which is fixed later) |
| `DCO2F` | switch | S1 + S2 = CO2FAULT · **P1** = ref DCO2 · **P4** = **400** | 40 % when the CO₂ sensor has failed |

### 3.2 Temperature demand (PI)

| Name | Block | Settings |
|---|---|---|
| `GUARD` | OR | FANSE, SPLITSHORT, ROOMFAULT |
| `PI` | PI controller | PV pin = TR. SP = ref TGT (pick B005 TGT in the SP box of the dialog). **A/M = NOT GUARD** (auto when healthy, manual when a guard is on). Mq = 0. KC and TI: see below. Direction: the one that makes the output **rise when the room is warmer than SP** (cooling) |
| `DT` | Amplifier on PI | Gain **0.88**, Offset **120** |

`DT` = 12 % + up to 88 % from the PI. While a guard is active, the PI is in manual at 0, so `DT` = 120 and CO₂ sets the fans. That's the LOGO! version of "frozen and wound down" (control_sequences §3.1).

**Setting KC and TI.** The target behaviour (control_sequences §3.1): **full PI output (1000) at 1.5 °C over target from the P part alone, and about 25 per minute more for each °C over target** from the I part.
- **KC = 66.67** and **TI = 26:40 min** (1,600 s), **Direction Downwards (−)**. **Checked in the V9 simulator (Dec 2026): no adjustment needed.** TR 200 → 205 gave a jump to about 335 (expected 333) and a rise of 12 per minute (expected 12-13); TR 215 jumped to 1000.
- Other PI settings: Data type Integer, Sensor 0…10 V, gain 1, offset 0, measurement range 0-1000, SP = reference to `TGT` (choose B005 TGT in the SP box), Mq = 0.
- If a later change of scaling ever needs a re-tune: scale KC by (333 ÷ the jump you see at TR 205), then set TI = KC ÷ (rise per minute per unit of error).
- **When a guard clears**, the PI goes back to automatic and restarts at the P part (about 333 at 0.5 °C over target), then climbs again. The I part built up before the guard is not kept. That is what we want.

### 3.3 RH demand

| Name | Block | Settings | Result |
|---|---|---|---|
| `DRH0` | Amplifier on RH | Gain **9.33**, Offset **−8837** | 120 at 96 %, 400 at 99 % (negative below about 95 %, which is fine: the MAX ignores it) |
| `RHCAP` | Threshold on DRH0 | On 400, Off 399 | DRH0 above 40 % |
| `DRH` | switch | S1 + S2 = RHCAP · **P1** = ref DRH0 · **P4** = **400** | RH demand capped at 40 % |

### 3.4 Tests

Start from the normal state: AI1 600, AI2 519, AI3 920, AI4 424, I2/I5/I6/I7 on. Raw simulator values in brackets.

- [ ] CO2 600 (AI1 440) → `DCO2` 120. 850 (540) → 560. 1100 (640) → 1000.
- [ ] CO2 250 (AI1 300, fault) → `DCO2F` = 400 (DCO2 alone would give −496).
- [ ] TR = TGT = 200 (AI2 519) → `PI` 0, `DT` = 120 and stays there.
- [ ] TR 215 (AI2 543), just after switching from 200: `PI` jumps to about 1000, so `DT` ≈ 1000.
- [ ] TR 205 (AI2 527), held, starting from PI = 0: the output jumps to about 333, then rises about 12-13 per minute. `DT` = 0.88 × PI + 120 (PI 350 → DT 428).
- [ ] TR 205 and I5 off for 1 min → `GUARD` = 1, `PI` 0, `DT` = 120. I5 back on → PI back to about 333.
- [ ] TR 205 and TP 155 (AI4 448, split short) → `DT` = 120. AI4 back to 424 → PI back to about 333.
- [ ] RH 975 (AI3 980) → `DRH` ≈ 260. RH 995 (AI3 996) → 400. RH 900 (AI3 920) → −440.

All passed in the V9 simulator (Dec 2026).

---

## Stage 4: Exhaust fan: MAX and overrides (about 20 blocks)

### 4.1 The highest of the three demands

| Name | Block | Settings |
|---|---|---|
| `CMP1` | Comparator | Wire DCO2F's output to the **Ax** pin and DT's output to the **Ay** pin. On 0, Off 0 |
| `MAX1` | switch | S1 + S2 = CMP1 · **P1** = ref DT · **P4** = ref DCO2F |
| `CMP2` | Comparator | Wire MAX1 → **Ax**, DRH → **Ay**. On 0, Off 0 |
| `MAX2` | switch | S1 + S2 = CMP2 · **P1** = ref DRH · **P4** = ref MAX1 |
| `CAP` | Threshold on MAX2 | On 1000, Off 999 |
| `E1` | switch | S1 + S2 = CAP · **P1** = ref MAX2 · **P4** = **1000** |

`DT` is never below 120, so the result is never below 12 %. No separate minimum is needed.

### 4.2 Overrides, lowest priority first

Each switch takes the one before it, so a later one always wins (control_sequences §4).

| Name | Block | Settings | Rule |
|---|---|---|---|
| `PU` | Off-delay | Trg = flag **M8** (startup flag, see 0.7), 5:00 min (30 s while testing) | First 5 min after power-up |
| `PU40` | Threshold on E1 | On 400, Off 399 | |
| `PUAND` | AND | PU, PU40 | |
| `E2` | switch | S1 + S2 = PUAND · **P1** = ref E1 · **P4** = **400** | Power-up: at most 40 % |
| `HOT6` | Threshold on **DTR** (not TR: its yellow box must show 0 with the room on target) | On 60, Off 50 | Room > target + 6 °C |
| `COOLAIR` | Threshold on DRP | On 19, Off 15 | Pre-con at least 2 °C cooler than the room |
| `HEALTHY` | NOR | ROOMFAULT, PREFAULT, FANSE | Both probes fine, supply and exhaust running |
| `EMG` | AND | HOT6, COOLAIR, HEALTHY | Emergency rule |
| `E3` | switch | S1 + S2 = EMG · **P1** = ref E2 · **P4** = **1000** | Emergency: 100 % |
| `E4` | switch | S1 + S2 = DOORRULE · **P1** = ref E3 · **P4** = **50** | Door: 5 % |
| `E` | switch | S1 + S2 = CO2HI · **P1** = ref E4 · **P4** = **1000** | CO₂ ≥ 1500 or over range: 100 % |

**Output:** wire `E` to **AQ1** (exhaust fan, UO01).

### 4.3 Tests (CO2 800, TR 200, RH 900, TP 140 unless stated)

Raw simulator values: CO2 800 = AI1 **520** (1100 = 640, 1300 = 720, 1600 = 840, 500 = 400, 250 = 300) · TR 200 = AI2 **519** (265 = 622) · RH 900 = AI3 **920** (975 = 980) · TP 140 = AI4 **424**. I2, I5, I6, I7 on. Until `E` is built, check 4.1 on `E1`.

- [ ] Restart the simulation: `E` = 400 for 5 min (CO2 800 asks 472), then 472.
- [ ] Restart with CO2 1600: `E` = 1000 at once.
- [ ] CO2 800 → `E` = 472. 1100 → 1000. 1300 → 1000 (capped). 500 → 120.
- [ ] RH 975 with CO2 500 → `E` ≈ 260.
- [ ] CO2 250 (fault) → `E` = 400.
- [ ] TR 265, TP 140 → `E` = 1000 (emergency). Then I7 off for 1 min → `E` falls back to 472: no emergency, and the guard stops the temperature loop.
- [ ] I2 off → `E` = 50. With CO2 1600 → 1000.

All passed in the V9 simulator (Dec 2026), with PU at 30 s. **Set PU back to 05:00 m after testing.**

---

## Stage 5: Supply and recirculation fans (about 5 blocks)

The supply runs at a falling share of the exhaust: 0.83 at 12 % down to 0.65 at 100 %. LOGO! whole-number maths would overflow on the exact formula (E × E), so two straight lines are used. They stay within 0.5 % of it.

| Name | Block | Settings |
|---|---|---|
| `SLO` | Amplifier on E | Gain **0.74**, Offset **11** |
| `SHI` | Amplifier on E | Gain **0.54**, Offset **110** |
| `S500` | Threshold on E | On 500, Off 499 |
| `SUP` | switch | S1 + S2 = S500 · **P1** = ref SLO · **P4** = ref SHI |
| `REC` | Multiplexer | En = hi, S1/S2 unconnected, P1-P4 = **500** |

**Outputs:** `SUP` → **AQ2** (supply fan, UO02). `REC` → **AQ3** (recirculation fan, UO09). AQ4 is spare.

Door open: E = 50 gives SUP = 48 (4.8 %), close enough to the 5 % in the spec.

### 5.1 Tests

- [ ] E 120 → SUP ≈ 100. E 472 → ≈ 360. E 750 → ≈ 515. E 1000 → 650.
- [ ] AQ3 always 500 (5 V).

Raw values: E 120 = AI1 400, E 472 = AI1 520, E ≈ 748 = AI1 583, E 1000 = AI1 840, E 50 = AI1 520 with I2 off. All passed in the V9 simulator (Dec 2026). The simulator bar shows AQ1-AQ3 side by side.

---

## Stage 6: Fog (about 15 blocks)

| Name | Block | Settings | Meaning |
|---|---|---|---|
| `RHHI` | Threshold on RH | On **930**, Off **870** | 1 above 93 % until RH falls to 87 % |
| `FOGAUTO` | AND | NOT RHHI, **RHOK** (RHOK is already NOT RHFAULT, so no extra NOT block) | Normal fog demand |
| `PW` | Async pulse generator | En = RHFAULT, TH 1:00 min, TL 9:00 min | Wet-season fault timer |
| `PD` | Async pulse generator | En = RHFAULT, TH 2:00 min, TL 8:00 min | Dry-season fault timer |
| `PWS` | AND | PW, NOT I9 | |
| `PDS` | AND | PD, I9 | |
| `FOGREQ` | OR | FOGAUTO, PWS, PDS | Fog wanted |
| `DOORFOG` | Off-delay | Trg = DOORRULE, 2:00 min | Door rule + 2 min |
| `FOG` | AND | FOGREQ, NOT DOORFOG, I4, I8 | Not with the door, tank low or leak (the floats read **on = OK**) |
| `FOG30` | On-delay | Trg = FOG, 30:00 min | Fog on 30 min non-stop (for the alarm) |

**Output:** `FOG` → **Q1** (UO05).

The floats and the hard-wired 30-min timer also sit in the fog relay's 24 V coil circuit outside the LOGO! (the floats feed I4 and I8 on the way), so the fog stops even if the program is wrong.

### 6.1 Tests

- [ ] RH 860 (AI3 888) → Q1 on. Raise to 920 (936) → stays on. 935 (948) → off. Lower to 880 (904) → stays off. 865 (892) → on.
- [ ] RH 860 and I2 off → Q1 off. I2 back on → Q1 stays off 2 more minutes.
- [ ] Start every fog test with **I4 and I8 on** (water OK, dry). RH 860 and I4 off (tank low) → off. Same with I8 off (leak).
- [ ] RH 100 (fault), I9 off → Q1 on 1 min in every 10. I9 on → 2 min in every 10.

---

## Stage 7: Lights and the alarm relay (about 4 blocks)

| Name | Block | Settings |
|---|---|---|
| `LIGHTS` | Weekly timer | Every day, on 06:00, off 18:00 → **Q2** (UO07) |
| `HB` | Async pulse generator | En = hi, TH **1 s**, TL **59 s** (heartbeat) |
| `ALARM` | OR | All alarms from stage 8 (for now, wire just CO2FAULT so you can test) |
| `ALMREL` | NOR | ALARM, HB → **Q3** (UO08) |

Q3 is **closed when everything is fine**, opens on any alarm, and opens for 1 s every minute as a heartbeat. If the LOGO! loses power or stops, Q3 stays open and Home Assistant raises the alarm.

### 7.1 Tests

- [ ] Clock 05:59 → Q2 off; 06:00 → on; 18:00 → off.
- [ ] No faults → Q3 on, dropping for 1 s each minute.
- [ ] CO2 250 → Q3 off and stays off.

---

## Stage 8: All the alarms (about 45 blocks)

Each alarm is a condition, usually with an on-delay. Then all of them go into `ALARM`. OR blocks take 4 inputs, so use 6 ORs feeding 2 more. Name each alarm block `A01`…`A23`; Home Assistant will read them one by one in stage 9.

| # | Alarm | Condition | Delay (on-delay) |
|---|---|---|---|
| A01 | CO₂ high | CO2HI | 10:00 min |
| A02 | CO₂ over range | CO2OVR | none |
| A03 | CO₂ sensor fault | CO2FAULT | none |
| A04 | Room hot | Threshold on DTR, On 40, Off 30 | 30:00 min |
| A05 | Room warm | Threshold on DTR, On 20, Off 15 | 2:00 h |
| A06 | Room cold | NOT (threshold on DTR, On −55, Off −60) | 60:00 min |
| A07 | Room probe fault | ROOMFAULT | none |
| A08 | RH low | NOT (threshold on RH, On 760, Off 750) | 15:00 min |
| A09 | RH high | Threshold on RH, On 980, Off 970 | 30:00 min |
| A10 | RH sensor fault | RHFAULT | none |
| A11 | Fog ran 30 min | FOG30 | (already delayed) |
| A12 | Pre-con warm | Threshold on DPRE, On 40, Off 30 | 30:00 min |
| A13 | Pre-con cold | NOT (threshold on DPRE, On −25, Off −30) | 10:00 min |
| A14 | Pre-con off setpoint | OR(threshold on DPRE On 15 Off 10, NOT threshold on DPRE On −10 Off −15) | 2:00 h |
| A15 | Pre-con probe fault | PREFAULT | none |
| A16 | Supply fan | FAILSUP | (already 1 min) |
| A17 | Recirculation fan | FAILREC | (already 1 min) |
| A18 | Exhaust fan | FAILEXH | (already 1 min) |
| A19 | Filter dirty | I1 | 1:00 min (stops gusts tripping it) |
| A20 | Tank low | NOT I4 | none |
| A21 | Leak | I4 AND NOT I8 (with the tank low the leak float can't be read; the fog is stopped anyway) | none |
| A22 | Fruiting door open or switch fault | DOOR20 | (already 20 min) |
| A23 | Pre-con door open | NOT I3 | 20:00 min |

A "none" alarm can feed `ALARM` directly. It doesn't need its own block unless you want a separate name for Home Assistant (stage 9).

The temperature alarms are relative to the target (`TGT`), so they move with it. For the oyster target of 20 °C they give warm > 22 °C, hot > 24 °C and cold < 14 °C, as in control_sequences §7.

### 8.1 Tests (use seconds for the long delays, then set them back)

- [ ] Each condition opens Q3 after its delay, and Q3 closes again when it clears.
- [ ] CO2 1600 for 10 min → A01. CO2 2000 → A02 at once.
- [ ] TR 245 (target + 4.5) → A04 after 30 min, A05 after 2 h.
- [ ] TR 135 → A06 after 60 min.
- [ ] TP 185 (SP + 4.5) → A12 after 30 min. TP 105 → A13 after 10 min. TP 160 → A14 after 2 h.
- [ ] RH 740 → A08 after 15 min. RH 990 → A09 after 30 min.
- [ ] RH 860 held with the fog on → A11 after 30 min.
- [ ] I1 on → A19. I4 off → A20. I4 on, I8 off → A21. I3 off → A23 after 20 min.
- [ ] Restart the simulation with TR 245: A04 counts 30 min from the restart (timers start from zero).

---

## Stage 9: Settings and Home Assistant (do this last)

The LOGO! talks to Home Assistant over **Modbus TCP**. In LOGO! 8 this works through its variable memory (VM). You map block values (sensor readings, fan speeds, alarm flags) to VM addresses for Home Assistant to read. Home Assistant writes settings into VM addresses that the program reads through **network inputs**.

What to expose:

| To Home Assistant (read) | From Home Assistant (write) |
|---|---|
| CO2, TR, RH, TP, E, SUP, FOG, LIGHTS, A01-A23, ALARM | TGT (target), PSP (pre-con setpoint), season (replaces I9), a **purge** request |

- **Settings:** replace the numbers in `TGT` and `PSP` with **network analogue inputs**, and I9 with a **network digital input**. Keep sensible defaults in case Home Assistant hasn't written anything yet.
- **Purge** (control_sequences §8): a network digital input → a pulse of 10 min ("interval time-delay relay" / wiping relay) → OR it with CO2HI into the `E` switch. That runs the fans at 100 % for 10 min before you go in.
- **Security:** keep the LOGO! on the home network only and never forward its ports. Modbus access on, port 502, with the IP filter limited to Home Assistant and your PC (see 0.1).

The Modbus screens changed between versions, so set this up with the V9 help open. I can help with the Home Assistant side (the `modbus:` configuration) once you can see the VM mapping screen.

---

## Final checks

- [ ] Run the simulator through the scenarios in [control_sequences.md §10](./control_sequences.md#10-commissioning-tests) that don't need hardware (tests 1, 3-12, 15, 20-23, 25, 26, 30).
- [ ] Put every timer you shortened back to its real value.
- [ ] Note the block count (expected roughly 130-160 of 800).
- [ ] Save the final program, and keep a copy off the laptop (USB stick or cloud).

## Number cheat sheet

| What | Value |
|---|---|
| CO₂ demand | gain 1.76, offset −936 |
| RH demand | gain 9.33, offset −8837, cap 400 |
| Temperature demand | PI (KC ≈ 66.67, TI ≈ 26:40 min to start) → gain 0.88, offset 120 |
| Supply | E ≤ 500: gain 0.74, offset 11. E > 500: gain 0.54, offset 110 |
| Fog | on below 870, off above 930 (RH in 0.1 %) |
| Door | 50 (5 %), 20 min, fog +2 min |
| Power-up | ≤ 400 for 5 min |
| CO₂ high / over range / fault | 1500 / 1980 / 300 ppm |
| Recirculation | 500 |
| Heartbeat | 1 s off every 60 s |
