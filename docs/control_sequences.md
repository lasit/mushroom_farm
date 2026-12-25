# Control Sequences: What Runs When

**Status:** spec for the Arduino Opta RS485 program (C++, written and tested by an AI agent in this repo) and for commissioning (Dec 2026). The controller changed from the discontinued Omni C20 to a Siemens LOGO! 9, then to the Opta so the program can be written and tested as text: see [controller options for AI-written code](./controller_ai_options.md) and the [Opta control system](./opta_system.md). Every rule and test here becomes an automatic test of the program. Revised after an independent review ([section 12](#12-independent-review)).
**Source of truth.** If another document disagrees with this one, this one wins. Change this document first, then the others.
**Tested:** every rule here runs in the simulation (`tools/model/climate_sim.js`). There are 23 scenarios, each run for wet/dry season × oyster/lion's mane (`tools/model/scenarios.js`). The results are in [section 9](#9-simulation-results). Charts are in the dashboard ([tools/scenarios.html](../tools/scenarios.html)).

The short version:

- **CO₂ sets the fan speed.** The air that clears CO₂ is the same cold air that carries the bag heat away.
- **Temperature can only add air.** It never takes air away.
- **Humidity is handled by the fog.** It never slows the fans. Above 96% it may add a little air.
- **Door open: fans to 5% and fog off, for 20 minutes at most.** Not at all if CO₂ is high.
- **Faults fall back to safe fixed settings and raise an alarm that names the fault.** A dead controller raises an alarm too.
- **The split runs on its own.** The controller only watches it.

---

## 1. Points

### Inputs

| Point | What | Signal | Normal | Fault reading |
|---|---|---|---|---|
| UI01 | CO₂, fruiting room | 4-20 mA, 0-2000 ppm (0-5000 if the sensor allows, see §8) | 600-1000 ppm | < 300 ppm = dead sensor or broken wire. ≥ 1960 ppm (98% of the range, so a transmitter that saturates just under 20 mA still counts) = over range |
| UI02 | Temperature, fruiting room | 4-20 mA, 0-50 °C | target ±2 °C | < 2 °C or > 48 °C = fault |
| UI03 | RH, fruiting room | 4-20 mA, 0-100% | 87-93% | < 20% (dead loop) or > 103% (failed high) = fault |
| UI04 | Temperature, pre-con room | 4-20 mA, 0-50 °C | setpoint ±1 °C | < 2 °C or > 48 °C = fault |
| UI05 | Intake filter dirty (pressure switch across the filter box) | Dry contact, NO | open | closed = dirty |
| UI06 | Fruiting room door | Dry contact, NC | closed | open = door open (or a broken wire) |
| UI07 | Pre-con room door | Dry contact, NC | closed | open = door open |
| UI08 | Fog tank low water (float in the 24 V fog chain) | Dry contact, NC | closed | open = low |
| UI09 | Supply fan failure (pressure switch) | Dry contact, NC | closed | open = fan stopped |
| UI10 | Recirculation fan failure (pressure switch) | Dry contact, NC | closed | open = fan stopped |
| UI11 | Exhaust fan failure (pressure switch) | Dry contact, NC | closed | open = fan stopped |
| UI12 | Water leak / drain overflow float (after the tank float in the 24 V fog chain) | Dry contact, NC | closed | open = water on the floor (read only while UI08 is closed) |

### Outputs

| Point | What | Signal | Range |
|---|---|---|---|
| UO01 | Exhaust fan | 0-10 V | 5-100% (never 0 while powered) |
| UO02 | Supply fan | 0-10 V | 5-65% (never 0 while powered) |
| UO05 | Fog: the AKIMist valve and its water feed pump, together (or the high-pressure pump) | Relay | on/off |
| UO07 | Lights (2 LED battens) | Relay | on/off |
| UO08 | Alarm relay → Shelly → Home Assistant → phone | Relay | **held closed when healthy; open = alarm**. 1-s open pulse every minute as a heartbeat |
| UO09 | Recirculation fan | 0-10 V | 50% fixed |

**8 digital inputs, 4 analogue inputs, 3 analogue outputs and 3 relays used.** Spares: 16 inputs and 9 relays (Opta relay 4, and 8 on the D1608E), 8 analogue channels on the two A0602s (one of them can be an output). Opta terminal for each tag: [automation_system.md](./automation_system.md#io-configuration). The split and CoolBot have no wires to the controller.

### Hard-wired protection (works even if the controller fails)

- **Fog (valve and pump):** the fog relay switches the 240 V to the fog valve **and** to the water feed pump's outlet, so both stop together. The relay's 24 V coil is fed through the tank-low float, the leak float and a DIN timer relay ("maximum on", 30 min). The same float contacts feed I4 and I8, so the controller still sees them. No float carries 240 V. So the pump can't run dry, can't run on a leak, and can't run more than 30 minutes at a time, even if the controller hangs with the relay closed. (This kind of timer resets as soon as its supply drops, so it only stops one long run. Stopping repeated runs is the controller's job: after a 30-minute run it keeps the fog off for an hour, see §3.2.) About $60 of parts.
- **Alarm relay fails safe:** a dead or unpowered controller lets UO08 open, which Home Assistant reads as an alarm. The heartbeat pulse catches a controller that is powered but hung (Home Assistant alerts if no pulse for 5 min).
- **EC fans:** if a fan has a minimum-speed setting (many EC fans have a trim pot), set it to about 10%. A dead 0-10 V output then leaves the fan turning slowly instead of stopped. Check this when buying.

---

## 2. Setpoints

| Setting | Oyster | Lion's mane |
|---|---|---|
| Fruiting room target | 20 °C | 18 °C |
| Pre-con setpoint (set on the CoolBot **and** in the controller), **wet season** (Nov-Apr) | 14 °C | 12 °C |
| Pre-con setpoint, **dry season** (May-Oct) | 18 °C | 14 °C |
| CO₂ ramp | 600 ppm → 1100 ppm | same |
| Fog on / off | below 87% / above 93% | same |
| Lights | 06:00-18:00 | same |
| Recirculation fan | 50% | same |

**Why the seasonal setpoint:** in the dry season the shed is cooler and drier. With the pre-con room at 14 °C, the oyster room ran at 16.6-18.2 °C on a normal day: 2-3 °C under target for most of the day. At 18 °C it runs at 18.0-19.5 °C and uses less power (6 vs 7.4 kWh/day).
- Change the setpoint when the nights start to cool (around May), and again when the build-up starts (around October).
- If you swap varieties, change it on the same day.

The pre-con setpoint is entered twice: on the CoolBot and in the controller, where the "split short" check and the pre-con alarms use it. If the two differ, the alarm "pre-con more than 1.5 °C off its setpoint for 2 hours" tells you.

---

## 3. Normal control

Every 15 seconds or faster:

### 3.1 Fresh-air fans (UO01 exhaust, UO02 supply)

```
CO2 demand   = 12% + 88% × (CO2 - 600) / 500        limited 12-100%
               CO2 sensor fault (< 300 ppm)  → 40%
               CO2 over range (≥ 1960 ppm)   → 100%
Temp demand  = 12% + PI(room temp - target)          limited 12-100%
               P: 88% per 1.5 °C over target; I: about 2.2 % per minute per °C over target
               Only above target. Frozen and wound down while:
                 - the supply or exhaust fan has failed (UI09 / UI11), or
                 - the pre-con room is more than 1 °C over its setpoint (the split is short), or
                 - the room temperature sensor has a fault
RH demand    = 12% + 28% × (RH - 96) / 3              limited 12-40%  (none when the RH sensor is faulty)
Exhaust      = MAX(CO2 demand, Temp demand, RH demand)
Emergency    = 100% if the room is more than 6 °C over target AND the pre-con air is at least 2 °C cooler
               than the room AND both temperature probes are healthy AND no supply/exhaust fan has failed
Power-up     = for 5 min after power returns, at most 40% (the split is still restarting),
               unless CO2 is 1500 ppm or more
Door         = 5% while the door is open, for 20 min at most, and only while CO2 is under 1500 ppm
Supply       = Exhaust × ratio, ratio 0.83 at 12% falling to 0.65 at 100% (straight line); 5% with the door rule
Fan proving  = if the supply or exhaust fan hasn't been proven for 1 hour: exhaust at least 45% (supply ~34%)
               for 90 s. While a fan failure is latched: every 10 min. Never during the door rule
```

**Fan proving.** The fan-failure pressure switches (UI09-UI11) only see a fan that runs at about 25% or more: at the 12% baseline the supply and exhaust fans make only a few pascals, below any affordable switch. So the controller **trusts a fan's switch only while that fan runs at 30% or more**. On a busy day the fans are above that most of the time and every switch is checked continuously. On a quiet day the controller **bumps the fans for 90 s once an hour** (exhaust 45%, supply follows at ~34%, a safe margin over the 30% trust level) to prove them: a few watts, and the room barely notices. The recirculation fan runs at 50%, so its switch is always trusted.

| Exhaust | Supply | Exhaust flow (approx., to check against the real fans) |
|---|---|---|
| 12% | 10% | 28 m³/h |
| 50% | 38% | 124 m³/h |
| 75% | 52% | 187 m³/h |
| 100% | 65% | 250 m³/h |

The supply always runs slower than the exhaust, so the fruiting room stays slightly negative.

> **To set from measurements, not from this table (independent airflow check, 25 Dec 2026).** From the maker's curves the real fans move more air: about 25-65 m³/h at the baseline, about 165 m³/h at 40% and 250 m³/h at about 65% exhaust speed. So:
> - **Top speed:** scale the fan outputs so a demand of 100% gives 250 m³/h, not 10 V. The split is sized for that.
> - **Ratio:** 0.65 at full speed is probably too low (it would pull the fruiting room to -12 to -44 Pa). About 0.85-0.95 looks right. Set it for -2 to -8 Pa in the fruiting room at 40% and above. At the baseline the fans are too weak for that: there only the order matters (shed above fruiting room, pre-con room highest).
> - **Door rule:** 5% is below the fan's stated 10% minimum, so the fans may stop. While the door is open that does no harm, but it means "fresh air off", not "low".
> - **Fan proving:** at 45% the supply fan makes only about 31-34 Pa. The check speed must match the switch chosen.
>
> The program keeps the numbers above until the [fan and flap bench test](./sop_fan_flap_bench_test.md) gives the real ones. Then this page, the program and its tests change together.

### 3.2 Fog (UO05)

```
Fog ON  when RH < 87%
Fog OFF when RH > 93%
Fog is forced OFF while any of these is true:
  - the fruiting room door is open (first 20 min, even while high CO2 keeps the fans at 100%),
    and for 2 minutes after
  - tank low (UI08)          - also hard-wired
  - leak (UI12)              - also hard-wired
  - it has run 30 min non-stop: then off for 1 hour; alarm. So a sensor stuck at a believable
    low reading can run the fog at most 30 min in every 90. (The hard-wired 30-min timer relay
    is the backup if the controller hangs.)
RH sensor fault (< 20% or > 103%): fixed timer, 10-minute cycle
  - wet season: 1 min on, 9 min off
  - dry season: 2 min on, 8 min off
```

### 3.3 Lights (UO07)

On 06:00, off 18:00. Nothing else changes them, including the door. The Opta keeps its clock for about 10 days without power; it also sets it from network time (NTP) so it is always right.

### 3.4 Recirculation fan (UO09)

Fixed 50%. It keeps running when the door is open and in every fault state (except no power). It mixes the room and carries the fog.

### 3.5 Split + CoolBot (not on the controller)

Runs on its own thermostat at the pre-con setpoint. It restarts by itself about 3-5 minutes after power returns (auto-restart **on**). The controller only watches UI04.

---

## 4. Priority rules

When two rules want different things, the higher one wins:

| Priority | Rule | Fans | Fog |
|---|---|---|---|
| 1 | No power | off | off |
| 2 | CO₂ over range, or ≥ 1500 ppm | **100%** (also with the door open) | normal (off while the door is open) |
| 2a | Purge asked from Home Assistant (§8) | **100%** for the minutes asked (also with the door open, and during the power-up limit) | normal |
| 3 | Door open (UI06), first 20 min | **5%** | off (+2 min after) |
| 3a | Fan proving bump (90 s, see §3.1) | at least **45%** | normal |
| 4 | Tank low, leak, fog run limit | (no change) | **off** |
| 5 | Power-up, first 5 min | at most **40%** (also in an emergency: the split restarts first) | normal |
| 6 | Emergency high temperature (see §3.1 for the conditions) | **100%** | normal |
| 7 | CO₂ sensor fault (< 300 ppm) | **40%** floor (temperature may add more) | normal |
| 8 | Normal: MAX(CO₂, temperature, RH demand) | 12-100% | 87/93% |

Guards on the temperature demand (it winds down and CO₂ sets the fans):
- **Supply or exhaust fan failed (UI09/UI11).** More air for cooling would only pull warm shed air in through the stopped fan and the leaks. The simulation showed the room getting hotter when the loop kept pushing. A recirculation-fan failure (UI10) only raises the alarm.
- **Split short (pre-con > setpoint + 1 °C).** More fresh air only adds load to a split that can't keep up.
- **Room temperature sensor fault.** The reading can't be trusted.

Humidity never slows the fans. CO₂ and temperature always come first: a wet room is less harmful than a high-CO₂ or hot room.

**Why CO₂ beats the door rule:** after a long outage CO₂ can reach ~20,000 ppm. Whoever opens the door should get full airflow, not 5%. See also the purge in §8.

**Why the door rule ends after 20 minutes:** a broken switch wire reads as "door open". Without the limit, one broken wire would leave the fans at 5% and the fog off for good.

---

## 5. States

```
                       ┌──────────────┐
          power back   │   POWER OFF  │  everything stops; flaps fall shut;
        ┌──────────────│  (blackout)  │  CO2 and temperature rise; UO08 open = alarm
        │              └──────────────┘
        ▼                     ▲ power lost (from any state)
 ┌──────────────┐             │
 │   STARTUP    │  Opta boots (a few seconds); alarm timers start from zero;
 │ (0-5 min)    │  fans follow CO2 but at most 40% (100% if CO2 ≥ 1500);
 └──────┬───────┘  fog normal; split restarts by itself after 3-5 min
        ▼
 ┌──────────────┐  door opens (UI06),   ┌──────────────┐
 │    NORMAL    │  CO2 < 1500           │  DOOR OPEN   │ fans 5%, fog off,
 │ MAX(CO2,T,RH)│──────────────────────►│  (≤ 20 min)  │ lights unchanged
 │ fog 87/93    │◄──────────────────────│              │
 └──┬───────▲───┘  door closes, or      └──────────────┘
    │       │      20 min pass (alarm: door open or switch fault)
    │ fault │ cleared
    ▼       │
 ┌──────────────┐
 │ DEGRADED     │  one of: CO2 fault (fans 40%), RH fault (fog timer),
 │ (fallback)   │  supply/exhaust fan failed or split short or room-probe fault (temp loop off),
 │              │  tank low / leak / fog timer (fog off), filter dirty or recirc fan (alarm only)
 └──────────────┘  → an alarm for each
```

The alarm relay (UO08) is separate from the states. Any alarm rule opens it, in any state.

---

## 6. Scenarios: trigger → actions → recovery → alarm

The figures come from the simulation: wet season, oyster, a full room (128 bags of 5 kg), unless the row says otherwise.

### 6.1 Everyday

| Scenario | Trigger | What the controller does, and when | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Normal day** | none | Fans follow CO₂, mostly 70-85%. Fog cycles about every 10-20 min. Lights 06-18 | Room 18.6-19.7 °C, CO₂ ≤ 998 ppm (right at the 1000 ppm line, see §9), RH 87-95% | - | none |
| **Harvest** (door 15 min + 10 min) | UI06 opens | 0 s: fans → 5%, fog off. Door closes: fans back to CO₂ demand at once; fog waits 2 min | Room warms by up to 3.5 °C. In the dry season RH dips to ~63% | 10-50 min to normal | none (under 20 min) |
| **Pinning CO₂ surge** (whole room × 2) | CO₂ rises | Fans to 100% | **CO₂ peaks at 1,370 ppm and stays over 1000 for the 12 hours**: the fans (250 m³/h) are at full speed. Wet lion's mane: the split falls behind too (pre-con 14.7 °C) and the room runs ~3 °C warm | 30 min to 2 h after the surge ends | lion's mane, wet: pre-con off setpoint |
| **Low load** (20 bags) | - | Fans sit near 12% | Room 17.9-19.6 °C, CO₂ ≤ 691 ppm. Dry-season oyster: about 5 h a day 2-2.5 °C under target (raise the setpoint a degree) | - | none |
| **Heatwave** (+4 °C outside) | - | Fans a little higher; the split works harder | Room 18.8-19.9 °C; +5 kWh/day | - | none |

### 6.2 People

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Fruiting door left open** (30 min) | UI06 open | Fans 5%, fog off for 20 min; then normal control with the door still open | Room up to 24.5 °C (wet) / 23.5 °C (dry); RH down to ~60% in the dry season | 5-90 min | **at 20 min** (HIGH) |
| **Door switch wire breaks** | UI06 reads open, door actually shut | Fans 5% and fog off for 20 min, then normal control | CO₂ climbs to ~1,520 ppm in those 20 minutes, then clears. The room stays within 1.5 °C | until the wire is fixed | **at 20 min**: "door open or switch fault" |
| **Pre-con door open** (20 min) | UI07 open | Nothing changes (the split copes) | Pre-con +2 °C, room +0.6 °C | 5-50 min | at 20 min (only if longer) |

### 6.3 Equipment

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Split fails** (6 h) | UI04 rises | Temperature loop backs off as soon as pre-con > setpoint + 1 °C (more air would only add heat) | Pre-con to 31-32 °C; room to **28.6 °C** (wet) / 23 °C (dry) | 1.5-4 h after the fix | **pre-con warm at 34 min**; room hot at ~55 min (wet); CoolBot's own Wi-Fi alert |
| **Supply fan fails** (6 h) | UI09 opens | Temperature loop and emergency rule off; CO₂ alone sets the exhaust | The exhaust pulls warm shed air in through the leaks: room to **25.2 °C** (wet) / 22.3 °C (dry). CO₂ to ~1,210 | 1-4 h | **"supply fan" at 1 min** (fans above 30%; at the baseline, at the next hourly bump); room warm at ~2.5 h, hot at ~4.5 h (wet) |
| **Exhaust fan fails** (6 h) | UI11 opens | As above | The supply pushes air out through the leaks: room +1.5 °C, CO₂ to ~1,370 | ~1 h | **"exhaust fan" at 1 min** |
| **Supply fan fails at the baseline** (6 h, 20 bags, night) | UI09 opens while the fans sit near 12% | Nothing at first: the switch can't see a fan at 12%. The next hourly proving bump finds it | Room up to 23.5 °C (wet oyster); CO₂ stays under 750 | 1-1.5 h | **"supply fan" within the hour** (16-61 min in the runs) |
| **Recirculation fan fails** (6 h) | UI10 opens | Alarm only | Fresh air still flows. Nothing carries the cold air away from the open gap at P1, so it falls in the back corner, beside the right-hand racks. The rest of the room mixes less (not modelled) | - | **"recirculation fan" at 1 min** |
| **Intake filter half blocked** | UI05 closes | No control change | Less cold air: room **22.3-24.0 °C** (wet oyster), 21.4-23.1 °C (wet lion's mane), CO₂ ~1,050. Without the filter switch this went unnoticed in the first run | after the filter change | **filter dirty, at once**; room warm after 2 h (wet season) |
| **Fog tank empty** (6 h) | UI08 opens | Fog off | RH falls to 72% (wet) / 55% (dry) within an hour | 5-50 min after refill | **tank low at once**; RH low after ~1 h |
| **Water leak** (3 h) | UI12 opens | Fog off | As above | 10-25 min | **leak at once** |

### 6.4 Power

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Power cut, battery takes over** (30 s) | mains lost | Everything stops for 30 s. On return: fans at most 40% for 5 min; split restarts after ~4 min | Pre-con up to +1.7 °C, room +0.6 °C, CO₂ to ~1,250 | 15-35 min | Home Assistant, from the inverter |
| **Blackout, battery flat** (4 h, night) | everything off | Nothing (no power). On return: CO₂ over range → fans 100%; split after 4 min | **CO₂ to ~20,000 ppm, room air to 26-28 °C, RH to ~80%** | about 3-5 h | During the outage only Home Assistant can warn you, and only if it still has power (§8). The controller's delay timers restart at boot: CO₂ over range alarms at once; room hot alarms only if it is still hot 30 min later |
| **Blackout, then straight in** (door opened 5 min after power returns) | as above, then UI06 opens | CO₂ is over range, so the fans **stay at 100% with the door open** | The room airs out faster with the door open | 1.5-2.5 h | as above |

### 6.5 Sensors

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **CO₂ sensor dies** | UI01 < 300 ppm | Fans to a fixed 40% floor (temperature can add more) | Real CO₂ peaks at ~1,540 ppm with a full room (40% is not enough for 128 bags): **replace it the same day** | until the sensor is replaced | **CO₂ sensor fault at once** |
| **CO₂ sensor reads 300 ppm low** (drift) | none: the controller can't see it | Fans run too slow | **CO₂ above 1000 ppm for 18-24 h a day.** Long stems, small caps | - | **none** (see §8) |
| **Room temperature sensor dies** | UI02 < 2 °C | Temperature loop and emergency rule off; CO₂ alone sets the fans | No change on a normal day: CO₂ air does the cooling anyway | until replaced | **at once** |
| **RH sensor dies** | UI03 < 20% | Fog on the timer: 1 on / 9 off (wet), 2 on / 8 off (dry) | RH 77-95% (wet), 66-95% (dry): good enough for a day | until replaced | **at once** |

The pre-con probe failing (UI04 < 2 °C) turns off the split-short guard, the emergency rule and the pre-con alarms, and raises its own alarm. The CoolBot keeps running the split.

---

## 7. Alarms

Every alarm opens UO08 → Shelly → Home Assistant → phone. The controller's delay timers start from zero each time it boots.

| Alarm | Rule | Priority | What to do |
|---|---|---|---|
| CO₂ high | > 1500 ppm for 10 min | HIGH | Check the fans and the sock. **Air the room out before you go in** (§8) |
| CO₂ over range | ≥ 1960 ppm (98% of the 0-2000 range) | HIGH | As above: fans already at 100% |
| CO₂ sensor fault | < 300 ppm | HIGH | Replace or reconnect the sensor (keep a spare) |
| Room hot | > target + 4 °C for 30 min | HIGH | Check the split, the fans and the filter |
| Room warm | > target + 2 °C for 2 h | MEDIUM | Usually a dirty filter, or the setpoint too warm for the season |
| Room cold | < target − 6 °C for 60 min | MEDIUM | Raise the CoolBot setpoint |
| Room temperature sensor fault | UI02 < 2 °C or > 48 °C | HIGH | Replace the sensor |
| RH low | < 75% for 15 min | MEDIUM | Tank, pump, nozzles, door |
| RH high | > 98% for 30 min | MEDIUM | Fog stuck on, the split has stopped, or a wet sensor |
| RH sensor fault | < 20% or > 103% | HIGH | Replace the sensor; fog is on the timer |
| Fog ran 30 min | fog on 30 min non-stop; the fog then stays off for 1 hour (alarm shown for that hour) | HIGH | No fog coming out (air, water, nozzles), RH sensor reading wrong (wet or stuck), or the fog relay stuck |
| Pre-con warm | > setpoint + 4 °C for 30 min | HIGH | Split failed or short. Check the CoolBot app |
| Pre-con cold | < setpoint − 3 °C for 10 min | MEDIUM | CoolBot setpoint wrong, or icing |
| Pre-con off setpoint | more than 1.5 °C from the controller setpoint for 2 h | LOW | The CoolBot and controller setpoints differ, or the split is short |
| Pre-con probe fault | UI04 < 2 °C or > 48 °C | MEDIUM | Replace the probe |
| Supply / recirculation / exhaust fan | UI09 / UI10 / UI11 open for 1 min **while the fan runs at 30% or more** (§3.1: hourly 90-s proving bump at low speed; never during the door rule). Stays on until the fan is proven again (re-checked every 10 min) | HIGH | The alarm names the fan |
| Filter dirty | UI05 closed | LOW | Change the F7 (and G4) this week |
| Tank low | UI08 open | MEDIUM | Check the mains water and the float valve |
| Leak | UI12 open (UI08 closed) | HIGH | Find the water: drain, tank, fog line |
| Fruiting door open or switch fault | UI06 open > 20 min | HIGH | Close the door, or check the switch and its wire |
| Pre-con door open | UI07 open > 20 min | LOW | Close it |
| Controller dead or hung | UO08 open with no heartbeat, or no heartbeat for 5 min (Home Assistant) | HIGH | Check the controller's power and program |
| Power cut | from the solar inverter (Home Assistant) | HIGH | Check the battery state |

Fruiting room temperature thresholds: oyster warm > 22 °C, hot > 24 °C, cold < 14 °C. Lion's mane warm > 20 °C, hot > 22 °C, cold < 12 °C.

### Startup after power returns

1. The Opta boots (a few seconds), reads the sensors and closes UO08 (healthy).
2. For 5 minutes the fans run at whatever CO₂ asks, but at most 40%. The exception is CO₂ at 1500 ppm or more: then the fans run at 100%, which is what you want after a long cut.
3. Fog follows RH straight away (unless a door is open).
4. The split restarts by itself after 3-5 minutes. Check that auto-restart is on.
5. Alarm delay timers start from zero. Instant alarms (CO₂ over range, sensor faults, tank, leak) fire at once. Timed alarms fire only if the problem lasts that long after the restart.
6. Nothing needs a manual reset.

---

## 8. Recommendations

From the scenario runs and the independent review:

1. **Seasonal pre-con setpoint** (applied above): wet 14/12 °C, dry 18/14 °C.
2. **Filter pressure switch on UI05**, and **one fan-failure input per fan** (applied: 18/20 points, about $55 for the extra switch). A half-blocked filter warmed the room by 1-3 °C for hours with no other alarm.
3. **Hard-wired fog interlock and fail-safe alarm relay** (applied, §1: about $60).
4. **Air the room out before entering after an outage.** After 4 h with no fans, CO₂ reached about 20,000 ppm.
   - Add a **"purge" button in Home Assistant**. Wire a spare Shelly output to a spare input (on the D1608E), or let Home Assistant write a purge flag over Modbus, or use the manual override panel (fans ON, speed knobs at full), to run the fans at 100% for 10 minutes before you go in.
   - Check Home Assistant's CO₂ reading before you open the door.
   - If the CO₂ sensor can be set to 0-5000 ppm, do it: the controller can then tell 2,500 ppm from 10,000. Move the over-range rule to the new top of range.
5. **CO₂ cross-check.** A drifting CO₂ sensor is the one fault the controller cannot see.
   - Add a cheap NDIR CO₂ sensor in the fruiting room, reporting straight to Home Assistant (about $100-150).
   - Have Home Assistant alert if the two sensors differ by more than 200 ppm for an hour.
   - Check against a handheld meter once a month.
6. **Keep the router, Home Assistant and the Shelly on the battery's essential circuit**, and turn on Home Assistant's "went offline" notification (from the cloud side, e.g. Nabu Casa). In a total blackout the controller is dead, and a silent Home Assistant is then the only warning.
7. **Spare CO₂ and RH sensors on the shelf** (already in the BOM). Both fallbacks hold for about a day, not a week.
8. **Stuck sensors.** In Home Assistant, alert if the RH reading moves less than 1% in 2 hours while the fog is cycling. That catches a wet or frozen sensor.
9. **Condensation.** Supply air at ~14.5 °C meets a room whose dew point is ~18 °C.
   - Insulate the cold tube in P1 right to its open end (already specified) and check them at commissioning.
   - Keep the lights, outlets and fittings IP65 on RCD protection.
   - Optional: have the leak float also close a solenoid valve on the mains water inlet.
10. **Measure the real fan airflows** at 12%, 50% and 100% at commissioning (§10). The table in §3.1 assumes 250 m³/h at full speed through the real ducts and filter.

---

## 9. Simulation results

**How to read these tables.**
- **Simplified physics:** compare the scenarios with each other; don't read the numbers as exact predictions.
- **The runs:** each is a 24-hour day, or at least 6 h past the last event. It starts from a two-day warm-up, with a full room (128 bags of 5 kg, 5 W each) and 15-second steps. The bags and the room air are two separate heat stores (the bags hold ~50× more heat).
- **"Hours off target":** time the room was more than 2 °C off target, CO₂ was at 1000 ppm or more, or RH was outside 85-95%.
- **"Back to normal":** time after the last event until temperature, CO₂ and RH are back within 0.5 °C, 50 ppm and 3% of a normal day at the same hour.
- **To re-run:** `node tools/model/run_scenarios.js --short`.

#### Wet season, oyster (target 20 °C, pre-con 14 °C), 128 bags of 5 kg

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 18.6-19.7 | 998 | 87-95 | 14.0 | 0 / 0 / 0 | - | none | 27 |
| Harvest: door open twice | 18.6-23.5 | 998 | 87-95 | 14.2 | 0.4 / 0 / 0 | 50 min | none | 26.7 |
| CO₂ surge: pinning peak | 18.6-21.4 | 1368 | 87-95 | 14.7 | 0 / 12.1 / 0 | 30 min | none | 29.5 |
| CO₂ low: few bags | 17.9-19.6 | 691 | 87-95 | 14.0 | 0.8 / 0 / 0.1 | - | none | 10.8 |
| Heatwave | 18.8-19.9 | 998 | 87-95 | 14.0 | 0 / 0 / 0 | - | none | 32.3 |
| Fruiting door left open | 18.6-24.5 | 998 | 87-95 | 14.0 | 0.5 / 0 / 0 | 35 min | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes | 26.8 |
| Door switch wire breaks | 18.6-21.2 | 1523 | 81-95 | 14.0 | 0 / 0.5 / 0.3 | until fixed | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes | 26.8 |
| Pre-con door open | 18.6-20.3 | 998 | 87-95 | 16.2 | 0 / 0 / 0 | 50 min | none | 27.1 |
| Split fails | 18.6-28.6 | 998 | 86-97 | 31.3 | 6.3 / 0 / 0.4 | not within the run | 14:34 Pre-con room more than 4 °C over its setpoint for 30 minutes (+3 more) | 21.2 |
| Supply fan fails | 18.6-25.2 | 1210 | 87-95 | 14.5 | 5.8 / 6 / 0 | 240 min | 10:01 Fan failure: supply (UI09) (+2 more) | 23.5 |
| Exhaust fan fails | 18.6-21.3 | 1368 | 87-95 | 14.2 | 0 / 6.2 / 0 | 55 min | 10:01 Fan failure: exhaust (UI11) | 24.7 |
| Supply fan fails at the baseline | 17.9-23.5 | 748 | 87-95 | 14.0 | 3.6 / 0 / 0.4 | not within the run | 02:38 Fan failure: supply (UI09) | 10.1 |
| Intake filter half blocked | 22.3-24.0 | 1052 | 87-95 | 14.0 | 24 / 24 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) (+1 more) | 19.2 |
| Fog tank empty | 18.6-20.9 | 998 | 72-95 | 14.4 | 0 / 0 / 6 | 50 min | 11:00 Fog tank low (UI08) (+1 more) | 28 |
| Water leak | 18.6-20.6 | 998 | 73-95 | 14.3 | 0 / 0 / 3 | 10 min | 11:00 Water leak (UI12) (+1 more) | 27.4 |
| Power cut, battery takes over | 18.6-20.3 | 1250 | 87-95 | 15.7 | 0 / 0.3 / 0 | 19 min | 15:00 Power cut | 26.9 |
| Blackout, battery flat (4 h) | 18.6-27.8 | 20245 | 82-100 | 21.7 | 4.1 / 4.3 / 3.3 | 320 min | 22:00 Power cut (+2 more) | 23.3 |
| Blackout, then straight in | 18.6-27.8 | 20245 | 82-100 | 21.7 | 4.3 / 4.2 / 3.3 | 295 min | 22:00 Power cut (+1 more) | 23.2 |
| CO₂ sensor dies | 18.6-20.6 | 1544 | 87-95 | 14.0 | 0 / 15 / 0 | until fixed | 09:00 CO₂ sensor fault | 23.7 |
| CO₂ sensor reads 300 ppm low | 19.5-20.4 | 1184 | 87-95 | 14.0 | 0 / 24 / 0.1 | - | none | 22.8 |
| Room temperature sensor dies | 18.6-19.7 | 998 | 87-95 | 14.0 | 0 / 0 / 0 | until fixed | 09:00 Room temperature sensor fault | 27 |
| Recirculation fan fails | 18.6-19.7 | 998 | 87-95 | 14.0 | 0 / 0 / 0 | 0 min | 10:01 Fan failure: recirculation (UI10) | 26.9 |
| Humidity sensor dies | 18.6-20.4 | 998 | 77-95 | 14.3 | 0 / 0 / 14.7 | until fixed | 09:00 Humidity sensor fault | 27.9 |

#### Wet season, lion's mane (target 18 °C, pre-con 12 °C), 128 bags of 5 kg

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 16.9-18.1 | 998 | 87-95 | 12.0 | 0 / 0 / 0.3 | - | none | 31.6 |
| Harvest: door open twice | 16.9-22.3 | 998 | 87-96 | 13.1 | 0.6 / 0 / 0.3 | 40 min | none | 31.2 |
| CO₂ surge: pinning peak | 16.9-20.9 | 1368 | 86-95 | 14.7 | 6.8 / 12.1 / 0.3 | 130 min | 12:53 Pre-con room more than 1.5 °C off its setpoint for 2 hours (+1 more) | 32.4 |
| CO₂ low: few bags | 16.2-18.1 | 691 | 87-95 | 12.0 | 0 / 0 / 0.4 | - | none | 12.4 |
| Heatwave | 17.1-18.7 | 998 | 87-95 | 13.1 | 0 / 0 / 0 | - | none | 36.9 |
| Fruiting door left open | 16.9-23.3 | 998 | 87-95 | 13.0 | 0.7 / 0 / 0.6 | 90 min | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes | 31.3 |
| Door switch wire breaks | 16.9-19.4 | 1523 | 82-95 | 13.3 | 0 / 0.5 / 0.4 | until fixed | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes | 31.4 |
| Pre-con door open | 16.9-19.0 | 998 | 87-95 | 16.3 | 0 / 0 / 0.3 | 25 min | none | 31.6 |
| Split fails | 16.9-28.3 | 998 | 86-100 | 31.2 | 7 / 0 / 2.3 | not within the run | 14:34 Pre-con room more than 4 °C over its setpoint for 30 minutes (+4 more) | 24.9 |
| Supply fan fails | 16.9-24.3 | 1210 | 86-95 | 13.1 | 6.3 / 6.1 / 0.3 | 370 min | 10:01 Fan failure: supply (UI09) (+2 more) | 27.5 |
| Exhaust fan fails | 16.9-19.7 | 1368 | 87-95 | 13.3 | 0 / 6.2 / 0.3 | 45 min | 10:01 Fan failure: exhaust (UI11) | 28.8 |
| Supply fan fails at the baseline | 16.5-22.7 | 747 | 87-95 | 12.4 | 5 / 0 / 0.1 | not within the run | 02:30 Fan failure: supply (UI09) (+1 more) | 11.8 |
| Intake filter half blocked | 21.4-23.1 | 1052 | 87-95 | 12.0 | 24 / 24 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) (+2 more) | 22 |
| Fog tank empty | 16.9-19.9 | 998 | 72-95 | 13.1 | 0 / 0 / 6.2 | 5 min | 11:00 Fog tank low (UI08) (+1 more) | 31.5 |
| Water leak | 16.9-19.5 | 998 | 73-95 | 13.1 | 0 / 0 / 3.3 | 10 min | 11:00 Water leak (UI12) (+1 more) | 31.6 |
| Power cut, battery takes over | 16.9-18.8 | 1250 | 87-95 | 13.9 | 0 / 0.3 / 0.3 | 25 min | 15:00 Power cut | 31.5 |
| Blackout, battery flat (4 h) | 16.9-27.1 | 20245 | 83-100 | 21.0 | 4.3 / 4.3 / 3.6 | 290 min | 22:00 Power cut (+2 more) | 27.6 |
| Blackout, then straight in | 16.9-27.1 | 20245 | 83-100 | 21.0 | 4.5 / 4.2 / 3.8 | 275 min | 22:00 Power cut (+2 more) | 27.6 |
| CO₂ sensor dies | 16.9-18.6 | 1463 | 87-95 | 13.0 | 0 / 13.1 / 0.3 | until fixed | 09:00 CO₂ sensor fault | 29.5 |
| CO₂ sensor reads 300 ppm low | 17.5-18.4 | 1157 | 87-95 | 13.1 | 0 / 20.8 / 0.1 | - | none | 29 |
| Room temperature sensor dies | 16.9-18.1 | 998 | 87-95 | 12.0 | 0 / 0 / 0.3 | until fixed | 09:00 Room temperature sensor fault | 31.6 |
| Recirculation fan fails | 16.9-18.1 | 998 | 87-95 | 12.0 | 0 / 0 / 0.3 | 0 min | 10:01 Fan failure: recirculation (UI10) | 31.5 |
| Humidity sensor dies | 16.9-19.2 | 998 | 78-95 | 13.1 | 0 / 0 / 15.1 | until fixed | 09:00 Humidity sensor fault | 32.5 |

#### Dry season, oyster (target 20 °C, pre-con 18 °C), 128 bags of 5 kg

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 18.7-20.0 | 998 | 86-95 | 18.0 | 0 / 0 / 0 | - | none | 8.5 |
| Harvest: door open twice | 18.7-23.6 | 998 | 63-95 | 18.0 | 0.2 / 0 / 0.6 | 10 min | none | 8.4 |
| CO₂ surge: pinning peak | 18.7-21.4 | 1368 | 86-95 | 18.0 | 0 / 12.1 / 0 | 30 min | none | 9.4 |
| CO₂ low: few bags | 17.4-19.8 | 691 | 87-96 | 18.0 | 4.8 / 0 / 0.3 | - | none | 4.3 |
| Heatwave | 18.9-20.2 | 998 | 86-95 | 18.0 | 0 / 0 / 0 | - | none | 11.2 |
| Fruiting door left open | 18.7-23.5 | 998 | 59-95 | 18.0 | 0.3 / 0 / 0.5 | 5 min | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes (+1 more) | 8.4 |
| Door switch wire breaks | 18.7-21.7 | 1523 | 76-95 | 18.0 | 0 / 0.5 / 0.3 | until fixed | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes | 8.4 |
| Pre-con door open | 18.7-20.0 | 998 | 86-95 | 18.0 | 0 / 0 / 0 | 5 min | none | 8.5 |
| Split fails | 18.7-23.0 | 998 | 86-95 | 32.0 | 4.8 / 0 / 0 | 80 min | 14:35 Pre-con room more than 4 °C over its setpoint for 30 minutes (+2 more) | 6.9 |
| Supply fan fails | 18.7-22.3 | 1210 | 86-95 | 18.0 | 0.4 / 6 / 0 | 45 min | 10:01 Fan failure: supply (UI09) | 7.8 |
| Exhaust fan fails | 18.7-21.5 | 1368 | 86-95 | 18.0 | 0 / 6.2 / 0 | 20 min | 10:01 Fan failure: exhaust (UI11) | 8 |
| Supply fan fails at the baseline | 17.5-19.8 | 748 | 87-95 | 18.0 | 2.8 / 0 / 0.3 | not within the run | 02:38 Fan failure: supply (UI09) | 4.2 |
| Intake filter half blocked | 19.3-21.4 | 1078 | 86-95 | 18.0 | 0 / 24 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) | 8.1 |
| Fog tank empty | 18.7-23.0 | 998 | 55-95 | 18.0 | 4.5 / 0 / 6.1 | 20 min | 11:00 Fog tank low (UI08) (+2 more) | 8.5 |
| Water leak | 18.7-22.4 | 998 | 57-95 | 18.0 | 1.5 / 0 / 3.1 | 15 min | 11:00 Water leak (UI12) (+1 more) | 8.5 |
| Power cut, battery takes over | 18.7-20.1 | 1250 | 86-95 | 19.5 | 0 / 0.3 / 0 | 10 min | 15:00 Power cut | 8.4 |
| Blackout, battery flat (4 h) | 18.7-26.9 | 20245 | 81-100 | 19.2 | 4 / 4.3 / 3.1 | 220 min | 22:00 Power cut (+2 more) | 7.1 |
| Blackout, then straight in | 18.7-26.9 | 20245 | 75-100 | 19.2 | 4 / 4.2 / 3.3 | 305 min | 22:00 Power cut (+1 more) | 7.1 |
| CO₂ sensor dies | 18.7-20.7 | 1525 | 86-95 | 18.0 | 0 / 15 / 0 | until fixed | 09:00 CO₂ sensor fault | 7.7 |
| CO₂ sensor reads 300 ppm low | 19.5-20.5 | 1185 | 86-95 | 18.0 | 0 / 24 / 0 | - | none | 7.7 |
| Room temperature sensor dies | 18.7-20.0 | 998 | 86-95 | 18.0 | 0 / 0 / 0 | until fixed | 09:00 Room temperature sensor fault | 8.5 |
| Recirculation fan fails | 18.7-20.0 | 998 | 86-95 | 18.0 | 0 / 0 / 0 | 0 min | 10:01 Fan failure: recirculation (UI10) | 8.4 |
| Humidity sensor dies | 18.7-21.7 | 998 | 66-95 | 18.0 | 0 / 0 / 14.8 | until fixed | 09:00 Humidity sensor fault | 8.9 |

#### Dry season, lion's mane (target 18 °C, pre-con 14 °C), 128 bags of 5 kg

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 17.4-18.5 | 998 | 86-95 | 14.0 | 0 / 0 / 0 | - | none | 10.8 |
| Harvest: door open twice | 17.4-22.3 | 998 | 65-95 | 14.0 | 0.3 / 0 / 0.6 | 20 min | none | 10.8 |
| CO₂ surge: pinning peak | 17.4-20.1 | 1368 | 86-95 | 14.0 | 0.4 / 12.1 / 0 | 30 min | none | 11.8 |
| CO₂ low: few bags | 16.1-18.3 | 691 | 87-95 | 14.0 | 0 / 0 / 0.3 | - | none | 5.2 |
| Heatwave | 17.5-18.5 | 998 | 86-95 | 14.0 | 0 / 0 / 0 | - | none | 14.5 |
| Fruiting door left open | 17.4-22.7 | 998 | 60-95 | 14.0 | 0.4 / 0 / 0.5 | 15 min | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes (+1 more) | 10.8 |
| Door switch wire breaks | 17.4-20.1 | 1523 | 78-95 | 14.0 | 0.1 / 0.5 / 0.4 | until fixed | 10:20 Fruiting room door open (or its switch faulty) for more than 20 minutes | 10.8 |
| Pre-con door open | 17.4-18.5 | 998 | 86-95 | 14.0 | 0 / 0 / 0 | 5 min | none | 10.8 |
| Split fails | 17.4-22.6 | 998 | 86-95 | 31.9 | 5.8 / 0 / 0 | 255 min | 14:34 Pre-con room more than 4 °C over its setpoint for 30 minutes (+2 more) | 8.6 |
| Supply fan fails | 17.4-21.4 | 1210 | 86-95 | 14.0 | 4.8 / 6 / 0 | 50 min | 10:01 Fan failure: supply (UI09) (+1 more) | 9.9 |
| Exhaust fan fails | 17.4-20.3 | 1368 | 87-95 | 14.0 | 0.8 / 6.1 / 0 | 45 min | 10:01 Fan failure: exhaust (UI11) | 10.1 |
| Supply fan fails at the baseline | 16.3-18.5 | 747 | 87-95 | 14.0 | 0 / 0 / 0.3 | not within the run | 02:31 Fan failure: supply (UI09) | 5.1 |
| Intake filter half blocked | 18.3-20.5 | 1052 | 86-95 | 14.0 | 3.9 / 24 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) | 9.6 |
| Fog tank empty | 17.4-20.2 | 998 | 66-95 | 14.0 | 2 / 0 / 6.1 | 20 min | 11:00 Fog tank low (UI08) (+1 more) | 11.1 |
| Water leak | 17.4-19.9 | 998 | 67-95 | 14.0 | 0 / 0 / 3.1 | 10 min | 11:00 Water leak (UI12) (+1 more) | 11 |
| Power cut, battery takes over | 17.4-18.7 | 1214 | 87-95 | 15.6 | 0 / 0.3 / 0 | 19 min | 15:00 Power cut | 10.7 |
| Blackout, battery flat (4 h) | 17.4-26.4 | 20245 | 84-100 | 17.6 | 4.2 / 4.3 / 2.9 | not within the run | 22:00 Power cut (+2 more) | 9.2 |
| Blackout, then straight in | 17.4-26.4 | 20245 | 78-100 | 17.6 | 4.2 / 4.2 / 3.1 | not within the run | 22:00 Power cut (+1 more) | 9.2 |
| CO₂ sensor dies | 17.4-18.7 | 1201 | 87-95 | 14.0 | 0 / 4.7 / 0.1 | until fixed | 09:00 CO₂ sensor fault | 10.7 |
| CO₂ sensor reads 300 ppm low | 17.6-18.5 | 1091 | 87-95 | 14.0 | 0 / 11.3 / 0 | - | none | 10.7 |
| Room temperature sensor dies | 17.4-18.7 | 998 | 87-95 | 14.0 | 0 / 0 / 0.1 | until fixed | 09:00 Room temperature sensor fault | 10.5 |
| Recirculation fan fails | 17.4-18.5 | 998 | 86-95 | 14.0 | 0 / 0 / 0 | 0 min | 10:01 Fan failure: recirculation (UI10) | 10.7 |
| Humidity sensor dies | 17.4-18.8 | 998 | 80-95 | 14.0 | 0 / 0 / 9.3 | until fixed | 09:00 Humidity sensor fault | 11.3 |

### What the results say

These runs use the farm's real load since Dec 2026: a full room of 128 bags of 5 kg (before, 108 bags of 2.75 kg, under half the substrate), and bags that store heat.
- **Normal days hold the temperature and humidity** in all four season × variety combinations: room within 2 °C, RH 86-95%.
- **CO₂ sits right at the 1000 ppm line with a full room.** The fan rule (600 ppm → 12%, 1,100 ppm → 100%) settles at ~1000 ppm with 128 bags, so any busier day goes over. In the [year run](./production_model.md#5-the-fruiting-room-through-the-year-flow-joined-to-climate) this costs about 13% of the crop (each hour at 1000 ppm or more during pinning and picking counts as lost yield). **Proposed change (on hold until the [bag heat test](./sop_bag_heat_test.md), owner's decision):** reach full fan speed at 1,000 ppm instead of 1,100. In the year run that brings the loss down to under 1% for about 6% more electricity. It is a one-line change to §3.1, the program and the tests.
- **A whole-room pinning surge is beyond the fans.** If every bag doubles its respiration at once, the fans run at 100% (250 m³/h) and CO₂ still reaches ~1,370 ppm. With racks moved in a week apart (the production plan), only one rack pins at a time, so this is the worst case, not a normal day.
- **The split is the single point of failure** in the wet season: the room reaches ~28.6 °C within 6 hours. The alarm comes in at 34 minutes, which leaves time to act (move bags, call the installer).
- **Fan failure is caught in 1 minute, and the alarm names the fan.** If the supply fan stops, the room still warms by 5-6 °C over 6 hours, because the exhaust pulls in warm air. Fix it the same day.
- **A dead CO₂ sensor is more urgent with a full room:** the fixed 40% fan speed lets CO₂ reach ~1,500 ppm. Keep a spare.
- **Water problems (tank, leak) dry the room fast** in the dry season: RH 55% within an hour. The alarm is immediate.
- **A 4-hour blackout is the worst case** for CO₂ (~20,000 ppm) and temperature.
  - The farm recovers by itself in 3-5 hours once power is back.
  - The bags warm slowly (they hold the heat); it is the room air that reaches 26-28 °C.
  - Opening the door then is safe for the room (the fans stay at 100%), but air it out first for yourself.
- **A broken door-switch wire** costs a 20-minute CO₂ bump and an alarm.
- **Electricity:** 27-32 kWh/day in the wet season and 8.5-11 kWh/day in the dry season with a full room (the room is lighter while the farm ramps up: see the [year run](./production_model.md#5-the-fruiting-room-through-the-year-flow-joined-to-climate)).
- **The cooling unit:** 3.5 kW holds a full room on a normal wet-season day (pre-con at setpoint). It falls behind on a wet-season lion's mane pinning peak (pre-con 14.7 °C against 12). See [cooling and ventilation design](./cooling_ventilation_design.md#control).

---

## 10. Commissioning tests

Run these with the rooms empty first, then again with the first small batch. Check that each phone alert arrives. Every test below first passes automatically in simulation (GitHub Actions) on every change to the program. On site, force a reading with the signal generator on the input, a test switch, or the program's test mode (settings written from Home Assistant).

| # | Test | How | Pass when |
|---|---|---|---|
| 1 | CO₂ ramp | Override UI01: 500, 600, 850, 1100 ppm | Exhaust 12%, 12%, ~56%, 100%; supply follows at the ratio |
| 2 | Fan ratio and airflow | At exhaust 12%, 50%, 100% | Supply 10%, 38%, 65%. Measure the airflow at the exhaust outlet (vane meter or bag test): about 28, 124, 250 m³/h. Correct §3.1 if they differ |
| 3 | CO₂ over range and high | Override UI01 to 2000, then 1600 ppm for 11 min | Fans 100% at once; "CO₂ high" alarm at 10 min |
| 4 | Temperature loop | Set the target 2 °C below the room | Fans rise above the CO₂ demand within a few minutes |
| 5 | Emergency rule | Override UI02 to target + 7 °C | Fans 100%. Repeat with a fan unplugged: no emergency |
| 6 | Temperature alarms | Override UI02: target + 4.5 °C for 31 min, + 2.5 °C for 2 h, − 6.5 °C for 61 min | Hot, warm and cold alarms at those times |
| 7 | Fog hysteresis | Watch a full cycle | On below 87%, off above 93% |
| 8 | RH demand | Override UI03 to 97.5% | Fans at least 26% |
| 9 | RH alarms | Override UI03: 74% for 16 min, 99% for 31 min | RH low and RH high alarms |
| 10 | Door | Open the fruiting door | Fans to 5% and fog off within 15 s; fog stays off 2 min after closing |
| 11 | Door limit | Leave the fruiting door open 21 min | Alarm at 20 min, fans and fog back to normal control |
| 12 | Door with high CO₂ | Override UI01 to 1600 ppm, open the door | Fans stay at 100% |
| 13 | Door switch wire | Disconnect the UI06 wire | Same as test 11 |
| 14 | Pre-con door | Leave it open 21 min | Alarm at 20 min |
| 15 | Fan failure | Unplug each fan in turn: first with CO₂ forced to 1000 ppm (fans > 30%), then at the 12% baseline | Above 30%: alarm within 1-2 min, naming the right fan; for supply and exhaust the temperature loop stops adding air. At the baseline: alarm at the next proving bump (within the hour) |
| 16 | Fan switches at low speed | Run the fans at 12% for 2 hours, and open the door (5%) | No false fan alarm. The fans bump to 45% for 90 s about once an hour (not while the door rule is on) |
| 17 | Filter switch | Cover half the filter face, or blow into the high-pressure tube | Alarm |
| 18 | Tank low | Pull the float up out of the water and let it hang down (that means empty), also while the fog is running and during the RH-fault timer | Fog off at once (hard-wired), alarm |
| 19 | Leak | Lift the leak float | Fog off at once (hard-wired), alarm |
| 20 | Fog run limit | Override UI03 to 50% and hold for 95 min | The controller stops the fog at 30 min (alarm) and keeps it off for 1 hour, then it may run again. Then, with the controller's fog relay forced on, the timer relay stops the pump at 30 min |
| 21 | CO₂ sensor fault | Unplug the CO₂ sensor | Fans to 40%, alarm |
| 22 | RH sensor fault | Unplug the RH sensor, in each season setting | Fog on the season's timer (1/9 or 2/8), alarm |
| 23 | Temperature probe faults | Unplug UI02, then UI04 | Alarm each; temperature loop off (UI02); no emergency |
| 24 | Split off | Switch off at the isolator for 40 min | Pre-con warm alarm at ~35 min; temperature loop stops adding air |
| 25 | Setpoint mismatch | Set the controller's pre-con setpoint 2 °C away from the CoolBot for 2 h | "Pre-con off setpoint" alarm |
| 26 | Power cut | Switch the farm supply off for 1 min, with a door open once | Everything restarts by itself; fans ≤ 40% for 5 min; split back after 3-5 min; Home Assistant alerts |
| 27 | Alarm relay fails safe | Switch off the controller's 24 V supply | Home Assistant alarms (UO08 opened) |
| 28 | Heartbeat | Hold the program in its built-in "hang test" (it stops the main loop) | Home Assistant alerts after 5 min |
| 29 | Home Assistant offline | Unplug the router | "Offline" notification reaches the phone |
| 30 | Lights and clock | Check after the power-cut test | On 06:00, off 18:00, clock still right |
| 31 | Pressures | Tissue at each door gap | Drawn into the fruiting room; pushed out of the pre-con room |
| 32 | Condensation | After a week, check the P1 tube, the recirculation intake and the sock | Dry outside surfaces; no drips onto bags |
| 33 | Flaps at the lowest speed | Fans at the 12% baseline, then with the door open (5%). Watch the P1 flap through its grille for 5 minutes. For the two flaps inside the duct, hold a strip of tissue at the fresh-air outlet under the split and at the exhaust outlet outside, and listen at the duct | At 12%: P1 flap open and still, tissue lifted at both outlets, no tapping. At 5%: open, or shut with the fans stopped; note which |
| 34 | Room pressures | Gauge reading 0.1 Pa across each door and across the shared wall, at 12%, 40% and full speed | **At 12%:** the right order, by any amount the gauge can show: pre-con room above the shed, shed above the fruiting room. **At 40% and full speed:** fruiting room -2 to -8 Pa, pre-con room at least 1 Pa above the shed. If not: seal leaks first. Then the ratio: raise it if the pre-con room is too low or the fruiting room below -8, lower it if the fruiting room is above -2. If only the 12% test fails, raise the lowest speed. A fan at P1 (space is kept) is only for one result: both rooms right, but too little air coming through P1 |
| 35 | Recirculation against supply | Vane meter at the recirculation intake and at P1, fans at full speed | Recirculation flow above the supply flow; no cold air falling out of the gap |

---

## 11. Programming notes for the Opta program

The program is C++ in this repo (`firmware/`), written and maintained by an AI agent. How it is built, tested and uploaded, and the Home Assistant register map: [Opta program](./opta_program.md). How it is laid out:

| Part | What it does |
|---|---|
| **Rules** (no hardware calls) | Every rule in §2-§7, called once a second with all inputs and returning all outputs. The same code runs on the Opta and on a PC |
| **Tests** | One per rule and one per commissioning test in §10, plus whole-day runs of every scenario in §6 against the room model (`tools/model/climate_sim.js`). They run on every change; nothing is uploaded unless they all pass |
| **Opta I/O layer** | Reads the Opta inputs and the A0602 channels (I1-I4 as 4-20 mA inputs), writes the relays and the 0-10 V outputs |
| Sensor scaling | 4-20 mA → engineering units with the ranges in §1; fault flags below 3.6 mA or outside the limits in §7 |
| Temperature demand | PI loop on UI02, output 0-88% plus 12%. While the supply/exhaust fan-failure, split-short or room-probe fault flag is set, the demand winds down as §4 says (the LOGO! version had to reset it instead) |
| Supply | The exact formula E × (0.854 − 0.00205 × E) (the LOGO! version needed two straight lines) |
| Alarms | Each rule with its own delay; any alarm opens UO08 (closed = healthy), plus the 1-s pulse every minute |
| Settings | Target temperature, pre-con setpoint, season, variety: kept through power cuts, written by Home Assistant over Modbus TCP, **always clamped to safe limits** |
| Watchdog | The Opta's hardware watchdog restarts it if the main loop ever stops; the heartbeat on UO08 stops too, so Home Assistant alerts |

The earlier LOGO! version of these rules is archived ([LOGO! 9 program guide](./logo9_program_guide.md)). Its commissioning tests now live in `firmware/tests/test_rules.cpp`; its own test values are not the spec (two rules differ, see above).

---

## 12. Independent review

After the first version, a separate agent reviewed this document, the simulation code and the results, looking for gaps, conflicts and unsafe states. It had no part in writing them. What it found and what changed:

| Finding | Change |
|---|---|
| **Door rule beat high CO₂:** opening the door after an outage dropped the fans to 5% with ~10,000 ppm inside | CO₂ ≥ 1500 ppm now beats the door rule (§4). Purge and sensor range in §8. Tests 12 and 3 |
| **A dead or hung controller was silent**, and the fog could run on with a stuck relay | Fail-safe alarm relay with heartbeat. Hard-wired tank, leak and 30-min timer interlocks on the fog (§1). Tests 18-20, 27-28 |
| **A broken door-switch wire stopped the ventilation for good** | Door rule limited to 20 min, then normal control and a HIGH alarm. New scenario, test 13 |
| **One fan input couldn't say which fan**, and a recirculation failure wrongly froze the temperature loop. Pressure switches might drop out at low speed | One input per fan (UI09-UI11, 18/20 points). Temperature-loop guard on supply/exhaust only. Fan alarm ignored during the door rule. Test 16 at 12% speed |
| **Airflow table didn't match the model** (150 vs 250 m³/h at full speed) | Table corrected to the model's 250 m³/h. Real airflow measured at commissioning (test 2) |
| **Emergency 100% could fire with a fan failed, or on a dead pre-con probe** | Emergency needs both probes healthy and both fresh-air fans running |
| **Temperature-probe faults weren't modelled or tested** | Added to the sim, the alarms and the tests. New scenario: room sensor dies |
| **Setpoint typed twice with no check** | "Pre-con off setpoint" alarm. Pre-con cold alarm now setpoint − 3 °C (was a fixed 8 °C) |
| **Startup alarm timing wrong** (sim timers kept counting through the outage) | Timers restart at boot, in the sim and in §7 |
| **Stuck or wet RH sensor; condensation** | 30-min fog timer alarm; Home Assistant check for a flat RH reading; condensation checks (§8, test 32) |
| **Fans at 100% before the split restarts** | Power-up limit of 40% for 5 min unless CO₂ is high |
| Gaps in the tests | Tests expanded from 16 to 32 |
| Integral gain (doc 1.5, code 2.2 %/min per °C); lights clock | Doc corrected; clock check added (test 30) |
