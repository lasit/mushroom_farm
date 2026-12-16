# Control Sequences: What Runs When

**Status:** spec for programming the Omni C20 and for commissioning (Dec 2026).
**Source of truth.** If another document disagrees with this one, this one wins. Change this document first, then the others.
**Tested:** every rule here runs in the simulation (`tools/model/climate_sim.js`). There are 18 scenarios, each run for wet/dry season × oyster/lion's mane (`tools/model/scenarios.js`). The results are in [section 9](#9-simulation-results). Charts are in the dashboard ([tools/scenarios.html](../tools/scenarios.html)).

The short version:

- **CO₂ sets the fan speed.** The air that clears CO₂ is the same cold air that carries the bag heat away.
- **Temperature can only add air.** It never takes air away.
- **Humidity is handled by the fog.** It never slows the fans. Above 96% it may add a little air.
- **A door open means fans at 5% and fog off.**
- **Faults fall back to safe fixed settings and raise an alarm.**
- **The split runs on its own.** The C20 only watches it.

---

## 1. Points

### Inputs

| Point | What | Signal | Normal | Fault reading |
|---|---|---|---|---|
| UI01 | CO₂, fruiting room | 4-20 mA, 0-2000 ppm | 600-1000 ppm | < 300 ppm = dead sensor or broken wire. ≥ 2000 = over range |
| UI02 | Temperature, fruiting room | 4-20 mA, 0-50 °C | target ±2 °C | < 2 °C or > 48 °C = fault |
| UI03 | RH, fruiting room | 4-20 mA, 0-100% | 87-93% | < 20% = fault |
| UI04 | Temperature, pre-con room | 4-20 mA, 0-50 °C | setpoint ±1 °C | < 2 °C or > 48 °C = fault |
| UI05 | Intake filter dirty (pressure switch across the filter box) | Dry contact, NO | open | closed = dirty |
| UI06 | Fruiting room door | Dry contact, NC | closed | open = door open |
| UI07 | Pre-con room door | Dry contact, NC | closed | open = door open |
| UI08 | Fog tank low water | Dry contact, NO | open | closed = low |
| UI11 | Fan failure: 3 pressure switches in series (exhaust, supply, recirculation) | Dry contact, NC | closed | open = a fan has stopped |
| UI12 | Water leak / drain overflow float | Dry contact, NO | open | closed = water on the floor |

### Outputs

| Point | What | Signal | Range |
|---|---|---|---|
| UO01 | Exhaust fan | 0-10 V | 5-100% (never 0 while powered) |
| UO02 | Supply fan | 0-10 V | 5-65% (never 0 while powered) |
| UO05 | Fog pump | Relay | on/off |
| UO07 | Lights (2 LED battens) | Relay | on/off |
| UO08 | Alarm relay → Shelly → Home Assistant → phone | Relay | closed = alarm |
| UO09 | Recirculation fan | 0-10 V | 50% fixed |

**16 of 20 points used.** The split and CoolBot have no wires to the C20.

---

## 2. Setpoints

| Setting | Oyster | Lion's mane |
|---|---|---|
| Fruiting room target | 20 °C | 18 °C |
| Pre-con setpoint (set on the CoolBot), **wet season** (Nov-Apr) | 14 °C | 12 °C |
| Pre-con setpoint (set on the CoolBot), **dry season** (May-Oct) | 18 °C | 14 °C |
| CO₂ ramp | 600 ppm → 1100 ppm | same |
| Fog on / off | below 87% / above 93% | same |
| Lights | 06:00-18:00 | same |
| Recirculation fan | 50% | same |

**Why the seasonal setpoint:** in the dry season the shed is cooler and drier. With the pre-con room at 14 °C, the oyster room ran at 16.6-18.2 °C on a normal day, 2-3 °C under target for most of the day. At 18 °C it runs at 18.0-19.5 °C and uses less power (6 vs 7.4 kWh/day). Change the setpoint when the nights start to cool (around May) and again when the build-up starts (around October). If you swap varieties, change it on the same day.

The C20 needs to know the pre-con setpoint for two rules (the "split short" check and the pre-con alarm). Keep it as one adjustable value in Focus and change it with the CoolBot.

---

## 3. Normal control

Every 15 seconds or faster:

### 3.1 Fresh-air fans (UO01 exhaust, UO02 supply)

```
CO2 demand   = 12% + 88% × (CO2 - 600) / 500        limited 12-100%
               CO2 sensor fault (< 300 ppm)  → 40%
               CO2 over range (≥ 2000 ppm)   → 100%
Temp demand  = 12% + PI(room temp - target)          limited 12-100%
               P: 88% per 1.5 °C over target; I: about 1.5 %/min per °C
               Only above target. Frozen and wound down while:
                 - a fan has failed (UI11), or
                 - the pre-con room is more than 1 °C over its setpoint (the split is short)
RH demand    = 12% + 28% × (RH - 96) / 3              limited 12-40%  (0 when the RH sensor is faulty)
Exhaust      = MAX(CO2 demand, Temp demand, RH demand)
Emergency    = 100% if the room is more than 6 °C over target AND the pre-con air is at least 2 °C cooler than the room
Supply       = Exhaust × ratio, ratio 0.83 at 12% falling to 0.65 at 100% (straight line)
```

| Exhaust | Supply | Exhaust flow (approx.) |
|---|---|---|
| 12% | 10% | 28 m³/h |
| 50% | 38% | 80 m³/h |
| 75% | 52% | 115 m³/h |
| 100% | 65% | 150 m³/h |

The supply always runs slower than the exhaust, so the fruiting room stays slightly negative.

### 3.2 Fog (UO05)

```
Fog ON  when RH < 87%
Fog OFF when RH > 93%
Fog is forced OFF while any of these is true:
  - fruiting room door open (UI06), and for 2 minutes after it closes
  - tank low (UI08)
  - leak (UI12)
RH sensor fault (< 20%): fixed timer, 10-minute cycle
  - wet season: 1 min on, 9 min off
  - dry season: 2 min on, 8 min off
```

### 3.3 Lights (UO07)

On 06:00, off 18:00. Nothing else changes them, including the door.

### 3.4 Recirculation fan (UO09)

Fixed 50%. It keeps running when the door is open and in every fault state (except no power). It mixes the room and carries the fog.

### 3.5 Split + CoolBot (not on the C20)

Runs on its own thermostat at the pre-con setpoint. It restarts by itself about 3-5 minutes after power returns (auto-restart **on**). The C20 only watches UI04.

---

## 4. Priority rules

When two rules want different things, the higher one wins:

| Priority | Rule | Fans | Fog |
|---|---|---|---|
| 1 | No power | off | off |
| 2 | Door open (UI06) | **5%** | off (+2 min after) |
| 3 | Leak (UI12) or tank low (UI08) | (no change) | **off** |
| 4 | Emergency high temperature (room > target + 6 °C, pre-con air ≥ 2 °C cooler) | **100%** | normal |
| 5 | CO₂ over range (≥ 2000 ppm) | **100%** | normal |
| 6 | CO₂ sensor fault (< 300 ppm) | **40%** floor (temperature may add more) | normal |
| 7 | Normal: MAX(CO₂, temperature, RH demand) | 12-100% | 87/93% |

Two guards on the temperature demand:
- **A fan has failed (UI11):** more air for cooling would only pull in warm shed air through the stopped fan and the leaks. The simulation showed the room getting hotter when the loop kept pushing. So the temperature demand winds down and CO₂ sets the fans.
- **Split short (pre-con > setpoint + 1 °C):** more fresh air only adds load to a split that can't keep up. The same thing applies.

Humidity never slows the fans. CO₂ and temperature always come first, because a wet room is less harmful than a high-CO₂ or hot room.

---

## 5. States

```
                       ┌──────────────┐
          power back   │   POWER OFF  │  everything stops; flaps fall shut;
        ┌──────────────│  (blackout)  │  CO2 and temperature rise
        │              └──────────────┘
        ▼                     ▲ power lost (from any state)
 ┌──────────────┐             │
 │   STARTUP    │  C20 boots (~1 min): fans follow CO2 (often 100% after a long cut),
 │ (0-5 min)    │  fog normal, split restarts by itself after 3-5 min
 └──────┬───────┘
        ▼
 ┌──────────────┐  door opens (UI06)   ┌──────────────┐
 │    NORMAL    │─────────────────────►│  DOOR OPEN   │ fans 5%, fog off,
 │ MAX(CO2,T,RH)│◄─────────────────────│              │ lights unchanged
 │ fog 87/93    │  door closes         └──────┬───────┘
 └──┬───────▲───┘  (fog waits 2 min)          │ > 20 min
    │       │                                 ▼
    │ fault │ cleared                    ALARM (door left open)
    ▼       │
 ┌──────────────┐
 │ DEGRADED     │  one of: CO2 fault (fans 40%), RH fault (fog timer),
 │ (fallback)   │  fan failed (temp loop off), tank low / leak (fog off),
 │              │  split short (temp loop off), filter dirty (no change)
 └──────────────┘  → alarm on UO08 for each
```

The alarm relay (UO08) is separate from the states. Any alarm rule closes it, in any state, while the C20 has power.

---

## 6. Scenarios: trigger → actions → recovery → alarm

Times are from the simulation (wet season, oyster, 108 bags, unless noted).

### 6.1 Everyday

| Scenario | Trigger | What the C20 does, and when | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Normal day** | none | Fans follow CO₂, mostly 40-60%. Fog cycles about every 10-20 min. Lights 06-18 | Room 18.1-19.3 °C, CO₂ ≤ 835 ppm, RH 87-94% | - | none |
| **Harvest** (door 15 min + 10 min) | UI06 opens | 0 s: fans → 5%, fog off. Door closes: fans back to CO₂ demand at once; fog waits 2 min | Room warms by up to 2 °C; RH briefly hits 100% when warm air meets the cold air (wet season). In the dry season RH dips to ~70% | 30-70 min to normal | none (under 20 min) |
| **Pinning CO₂ surge** (bags × 2) | CO₂ rises | Fans ramp with CO₂, up to ~85% | CO₂ peaks at 980 ppm, under 1000 | 5 min - 3.5 h after the surge ends | none |
| **Low load** (20 bags) | - | Fans sit near 12% | Room 18.3-20.2 °C, CO₂ ≤ 641 ppm. Dry season oyster: up to 4 h a day 2-2.5 °C under target: raise the setpoint a degree | - | none |
| **Heatwave** (+4 °C outside) | - | Fans a little higher; the split works harder | Room 18.4-19.5 °C; +3.5 kWh/day | - | none |

### 6.2 People

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Fruiting door left open** (30 min) | UI06 open | Fans 5%, fog off for the whole time | Room up to 24.3 °C (wet) / 23.1 °C (dry); dry season RH down to 56% | about 2 h | **at 20 min** |
| **Pre-con door open** (20 min) | UI07 open | Nothing changes (the split copes) | Pre-con +0-1 °C | 5-10 min | at 20 min (only if longer) |

### 6.3 Equipment

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Split fails** (6 h) | UI04 rises | Temperature loop backs off as soon as pre-con > setpoint + 1 °C (more air would only add heat) | Pre-con to 32 °C; room to **30 °C** (wet) / 23 °C (dry) | ~2 h after the fix | **pre-con warm at 35 min**; room hot at ~75 min; CoolBot's own Wi-Fi alert |
| **Supply fan fails** (6 h) | UI11 opens | Temperature loop winds down; CO₂ alone sets the exhaust | Exhaust pulls warm shed air through leaks: room to **25.7 °C** (wet) / 21.9 °C (dry). CO₂ stays under 940 | 1-1.5 h | **fan failure at 1 min**; room hot ~2.5 h |
| **Exhaust fan fails** (6 h) | UI11 opens | As above | Supply pushes air out through leaks; room +1 °C, CO₂ to 980 | ~1 h | **fan failure at 1 min** |
| **Intake filter half blocked** | UI05 closes | No control change | Less cold air: room **20.7-22.5 °C** (wet oyster), 19.7-21.6 °C (wet lion's mane). Without the filter switch this went unnoticed in the first run | after the filter change | **filter dirty, at once**; room warm (lion's mane) after 2 h |
| **Fog tank empty** (6 h) | UI08 closes | Fog off | RH falls to 72% (wet) / 54% (dry) within an hour | 15-45 min after refill | **tank low at once**; RH low after ~1 h |
| **Water leak** (3 h) | UI12 closes | Fog off | As above | 10-50 min | **leak at once** |

### 6.4 Power

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **Power cut, battery takes over** (30 s) | mains lost | Everything stops 30 s, restarts by itself; split restarts after ~4 min | Pre-con +2 °C, room +0.3 °C | 5-45 min | Home Assistant (from the inverter) |
| **Blackout, battery flat** (4 h, night) | everything off | Nothing (no power). On return: CO₂ over range → fans 100%; split after 4 min | **CO₂ to ~9,700 ppm, room to 29 °C, RH to ~70%** | about 2-3 h | The C20 is dead, so its alarms only fire when power returns. **Only Home Assistant can warn you during the outage**, and only if it still has power (see [section 8](#8-recommendations)) |

### 6.5 Sensors

| Scenario | Trigger | Actions | What happens | Recovery | Alarm |
|---|---|---|---|---|---|
| **CO₂ sensor dies** | UI01 < 300 ppm | Fans to a fixed 40% floor (temperature can add more) | Real CO₂ peaks at 978 ppm: OK for a day or two, not for a pinning surge | until the sensor is replaced | **CO₂ sensor fault at once** |
| **CO₂ sensor reads 300 ppm low** (drift) | none: the C20 can't see it | Fans run too slow | **CO₂ above 1000 ppm for 6-16 h a day.** Long stems, small caps | - | **none**: see [section 8](#8-recommendations) |
| **RH sensor dies** | UI03 < 20% | Fog on the timer: 1 on / 9 off (wet), 2 on / 8 off (dry) | RH 82-94% (wet), 73-96% (dry): good enough for a day | until replaced | **RH sensor fault at once** |

---

## 7. Alarms

Every alarm closes UO08 → Shelly → Home Assistant → phone.

| Alarm | Rule | Priority | What to do |
|---|---|---|---|
| CO₂ high | > 1500 ppm for 10 min | HIGH | Check the fans and the sock. **Ventilate before you go in** if it is over 2000 |
| CO₂ over range | ≥ 2000 ppm | HIGH | As above: fans already at 100% |
| CO₂ sensor fault | < 300 ppm | HIGH | Replace or reconnect the sensor (keep a spare) |
| Room hot | > target + 4 °C for 30 min | HIGH | Check the split, the fans and the filter |
| Room warm | > target + 2 °C for 2 h | MEDIUM | Usually a dirty filter or the setpoint too warm for the season |
| Room cold | < target − 6 °C for 60 min | MEDIUM | Raise the CoolBot setpoint |
| RH low | < 75% for 15 min | MEDIUM | Tank, pump, nozzles, door |
| RH high | > 98% for 30 min | MEDIUM | Fog stuck on, or the split has stopped |
| RH sensor fault | < 20% | HIGH | Replace the sensor; fog is on the timer |
| Room temperature sensor fault | UI02 < 2 °C or > 48 °C | HIGH | Temperature loop off (CO₂ alone sets the fans); emergency rule off. Replace the sensor |
| Pre-con probe fault | UI04 < 2 °C or > 48 °C | MEDIUM | Split-short guard and pre-con alarms off; the CoolBot still runs the split. Replace the probe |
| Pre-con warm | > setpoint + 4 °C for 30 min | HIGH | Split failed or short. Check the CoolBot app |
| Pre-con cold | < 8 °C for 10 min | MEDIUM | CoolBot setpoint wrong, or a fault: icing risk |
| Fan failure | UI11 open for 1 min | HIGH | Find which fan (feel the airflow at each one) |
| Filter dirty | UI05 closed | LOW | Change the F7 (and G4) this week |
| Tank low | UI08 closed | MEDIUM | Check the mains water and the float valve |
| Leak | UI12 closed | HIGH | Find the water: drain, tank, fog line |
| Door left open | fruiting or pre-con door open > 20 min | LOW | Close it |
| Power cut | from the solar inverter (Home Assistant) | HIGH | Check the battery state |

Fruiting room temperature thresholds: oyster warm > 22 °C, hot > 24 °C, cold < 14 °C. Lion's mane warm > 20 °C, hot > 22 °C, cold < 12 °C.

### Startup after power returns

1. The C20 boots (about a minute) and reads the sensors.
2. Fans go to whatever CO₂ asks. After a long cut that is 100%, which is right.
3. Fog follows RH straight away (unless a door is open).
4. The split restarts by itself after 3-5 minutes. Check that auto-restart is on.
5. Alarms that built up during the cut (CO₂, temperature) fire once the C20 is running. Expect a burst of alerts after a long cut.
6. Nothing needs a manual reset.

---

## 8. Recommendations

From the scenario runs:

1. **Seasonal pre-con setpoint** (applied above): wet 14/12 °C, dry 18/14 °C.
2. **Filter pressure switch on UI05** (applied: 16/20 points, about $230). A half-blocked filter warmed the room by 1-3 °C for hours with no other alarm.
3. **CO₂ cross-check.** A drifting CO₂ sensor is the one fault the C20 cannot see. Add a cheap NDIR CO₂ sensor in the fruiting room straight to Home Assistant (about $100-150). Have Home Assistant alert if the two differ by more than 200 ppm for an hour. Also check against a handheld meter once a month.
4. **Keep the router, Home Assistant and the Shelly on the battery's essential circuit**, and turn on Home Assistant's "went offline" notification (from the cloud side, e.g. Nabu Casa). In a total blackout the C20 is dead and cannot alarm. A silent Home Assistant is then the only warning.
5. **Ventilate before entering after a long outage.** After 4 h with no fans, CO₂ reached about 10,000 ppm. Open the door, let the fans run at 100% for 5-10 minutes, then go in.
6. **Spare CO₂ and RH sensors on the shelf** (already in the BOM). Both fallbacks hold for about a day, not a week.

---

## 9. Simulation results

Simplified physics: compare the scenarios with each other; don't read the numbers as exact predictions. Each run is a 24-hour day (longer if an event runs late). It starts from a two-day warm-up, with 108 bags and 15-second steps. "Hours off target" counts time the room was more than 2 °C off target, CO₂ ≥ 1000 ppm, or RH outside 85-95%. "Back to normal" is the time after the last event until temperature, CO₂ and RH are back within 0.5 °C, 50 ppm and 3% of a normal day at the same hour. Re-run with `node tools/model/run_scenarios.js --short`.

#### Wet season, oyster (target 20 °C, pre-con 14 °C), 108 bags

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 18.1-19.3 | 835 | 87-94 | 14.0 | 0 / 0 / 0 | - | none | 18.1 |
| Harvest: door open twice | 18.1-21.4 | 835 | 87-100 | 14.3 | 0 / 0 / 0.4 | 60 min | none | 18.1 |
| CO₂ surge: pinning peak | 18.1-19.6 | 980 | 87-95 | 14.0 | 0 / 0 / 0 | 220 min | none | 21.9 |
| CO₂ low: few bags | 18.3-20.2 | 641 | 87-95 | 14.0 | 0 / 0 / 0 | - | none | 8.3 |
| Heatwave | 18.4-19.5 | 835 | 87-95 | 14.0 | 0 / 0 / 0 | - | none | 21.6 |
| Fruiting door left open | 18.1-24.3 | 835 | 87-99 | 14.1 | 0.5 / 0 / 0.4 | 140 min | 10:20 Fruiting room door open for more than 20 minutes | 18.1 |
| Pre-con door open | 18.1-19.3 | 835 | 87-94 | 14.0 | 0 / 0 / 0 | 5 min | none | 18.3 |
| Split fails | 18.1-30.2 | 835 | 87-100 | 32.4 | 6.1 / 0 / 0.8 | 125 min | 14:35 Pre-con room more than 4 °C over its setpoint for 30 minutes (+3 more) | 14.4 |
| Supply fan fails | 18.1-25.7 | 937 | 87-95 | 14.8 | 5.6 / 0 / 0 | 95 min | 10:01 Fan failure (UI11) (+2 more) | 16.1 |
| Exhaust fan fails | 18.1-20.4 | 980 | 87-95 | 14.0 | 0 / 0 / 0 | 75 min | 10:01 Fan failure (UI11) | 17.2 |
| Intake filter half blocked | 20.7-22.5 | 713 | 87-95 | 14.0 | 6.8 / 0 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) | 18.7 |
| Fog tank empty | 18.1-20.6 | 835 | 72-95 | 14.0 | 0 / 0 / 5.8 | 15 min | 11:00 Fog tank low (UI08) (+1 more) | 19.9 |
| Water leak | 18.1-20.6 | 835 | 72-95 | 14.0 | 0 / 0 / 2.8 | 10 min | 11:00 Water leak (UI12) (+1 more) | 18.8 |
| Power cut, battery takes over | 18.1-19.6 | 841 | 87-98 | 16.3 | 0 / 0 / 0.1 | 15 min | 15:00 Power cut | 18.1 |
| Blackout, battery flat (4 h) | 18.1-29.2 | 9694 | 71-94 | 21.7 | 3.3 / 4.2 / 3.1 | 135 min | 22:00 Power cut (+6 more) | 15.7 |
| CO₂ sensor dies | 18.1-20.3 | 978 | 87-95 | 14.0 | 0 / 0 / 0 | until fixed | 09:00 CO₂ sensor fault | 15.6 |
| CO₂ sensor reads 300 ppm low | 19.4-20.3 | 1038 | 87-94 | 14.0 | 0 / 15.7 / 0 | - | none | 13.9 |
| Humidity sensor dies | 18.1-19.9 | 835 | 82-94 | 14.0 | 0 / 0 / 7.6 | until fixed | 09:00 Humidity sensor fault | 18 |

#### Wet season, lion's mane (target 18 °C, pre-con 12 °C), 108 bags

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 16.4-17.6 | 835 | 87-95 | 12.0 | 0 / 0 / 0 | - | none | 21.1 |
| Harvest: door open twice | 16.4-20.3 | 835 | 87-100 | 13.1 | 0.3 / 0 / 0.4 | 70 min | none | 21.3 |
| CO₂ surge: pinning peak | 16.4-17.9 | 980 | 87-95 | 12.0 | 0 / 0 / 0 | 5 min | none | 25.6 |
| CO₂ low: few bags | 16.8-18.2 | 641 | 87-95 | 12.0 | 0 / 0 / 0.1 | - | none | 9.9 |
| Heatwave | 16.7-17.9 | 835 | 87-95 | 12.0 | 0 / 0 / 0 | - | none | 25 |
| Fruiting door left open | 16.4-23.2 | 835 | 87-100 | 13.1 | 0.8 / 0 / 0.5 | 110 min | 10:20 Fruiting room door open for more than 20 minutes | 21.2 |
| Pre-con door open | 16.4-17.6 | 835 | 87-95 | 12.9 | 0 / 0 / 0 | 10 min | none | 21.3 |
| Split fails | 16.4-30.1 | 835 | 87-100 | 32.3 | 6.4 / 0 / 0.9 | 120 min | 14:34 Humidity above 98% for 30 minutes (+3 more) | 16.7 |
| Supply fan fails | 16.4-24.5 | 937 | 87-95 | 13.1 | 6.1 / 0 / 0 | 100 min | 10:01 Fan failure (UI11) (+2 more) | 19.1 |
| Exhaust fan fails | 16.4-18.8 | 980 | 87-95 | 12.0 | 0 / 0 / 0 | 75 min | 10:01 Fan failure (UI11) | 20 |
| Intake filter half blocked | 19.7-21.6 | 713 | 87-95 | 12.0 | 21.3 / 0 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) (+1 more) | 21.5 |
| Fog tank empty | 16.4-18.6 | 835 | 72-95 | 12.1 | 0 / 0 / 5.9 | 35 min | 11:00 Fog tank low (UI08) (+1 more) | 23.8 |
| Water leak | 16.4-18.6 | 835 | 72-94 | 12.1 | 0 / 0 / 2.9 | 15 min | 11:00 Water leak (UI12) (+1 more) | 22.3 |
| Power cut, battery takes over | 16.4-18.0 | 841 | 87-98 | 14.5 | 0 / 0 / 0.1 | 45 min | 15:00 Power cut | 21.1 |
| Blackout, battery flat (4 h) | 16.4-28.3 | 9694 | 69-95 | 21.0 | 3.8 / 4.2 / 3.5 | 165 min | 22:00 Power cut (+6 more) | 18.4 |
| CO₂ sensor dies | 16.4-18.3 | 978 | 87-95 | 12.0 | 0 / 0 / 0 | until fixed | 09:00 CO₂ sensor fault | 18.7 |
| CO₂ sensor reads 300 ppm low | 17.7-18.3 | 1037 | 87-95 | 12.0 | 0 / 7.8 / 0 | - | none | 17.2 |
| Humidity sensor dies | 16.4-18.3 | 835 | 81-94 | 12.0 | 0 / 0 / 7.8 | until fixed | 09:00 Humidity sensor fault | 21.1 |

#### Dry season, oyster (target 20 °C, pre-con 18 °C), 108 bags

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 18.0-19.5 | 835 | 87-95 | 18.0 | 0.5 / 0 / 0 | - | none | 6 |
| Harvest: door open twice | 18.0-21.4 | 835 | 71-94 | 18.0 | 0.5 / 0 / 0.6 | 30 min | none | 5.9 |
| CO₂ surge: pinning peak | 18.0-19.9 | 980 | 87-94 | 18.0 | 0.5 / 0 / 0 | 5 min | none | 7.1 |
| CO₂ low: few bags | 17.5-20.2 | 641 | 87-95 | 18.0 | 4.2 / 0 / 0 | - | none | 3.8 |
| Heatwave | 18.3-19.8 | 835 | 87-95 | 18.0 | 0 / 0 / 0 | - | none | 7.8 |
| Fruiting door left open | 18.0-23.1 | 835 | 56-94 | 18.0 | 0.8 / 0 / 0.7 | 40 min | 10:20 Fruiting room door open for more than 20 minutes (+1 more) | 5.9 |
| Pre-con door open | 18.0-19.5 | 835 | 87-95 | 18.0 | 0.5 / 0 / 0 | 5 min | none | 6 |
| Split fails | 18.0-23.4 | 835 | 87-94 | 32.3 | 5.2 / 0 / 0 | 125 min | 14:38 Pre-con room more than 4 °C over its setpoint for 30 minutes (+1 more) | 5 |
| Supply fan fails | 18.0-21.9 | 937 | 87-95 | 18.0 | 0.5 / 0 / 0 | 50 min | 10:01 Fan failure (UI11) | 5.6 |
| Exhaust fan fails | 18.0-20.6 | 980 | 87-94 | 18.0 | 0.5 / 0 / 0 | 25 min | 10:01 Fan failure (UI11) | 5.8 |
| Intake filter half blocked | 18.3-20.5 | 889 | 86-95 | 18.0 | 0 / 0 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) | 5.9 |
| Fog tank empty | 18.0-22.5 | 835 | 54-94 | 18.0 | 4.8 / 0 / 6.1 | 15 min | 11:00 Fog tank low (UI08) (+2 more) | 6.8 |
| Water leak | 18.0-22.4 | 835 | 54-94 | 18.0 | 1.8 / 0 / 3.1 | 50 min | 11:00 Water leak (UI12) (+1 more) | 6.3 |
| Power cut, battery takes over | 18.0-19.6 | 841 | 87-94 | 19.6 | 0.5 / 0 / 0 | 4 min | 15:00 Power cut | 6 |
| Blackout, battery flat (4 h) | 18.0-27.1 | 9694 | 73-95 | 19.2 | 3.6 / 4.2 / 3.7 | 170 min | 22:00 Power cut (+5 more) | 5 |
| CO₂ sensor dies | 18.0-20.3 | 978 | 87-94 | 18.0 | 0.5 / 0 / 0 | until fixed | 09:00 CO₂ sensor fault | 5.4 |
| CO₂ sensor reads 300 ppm low | 19.1-20.3 | 1038 | 87-95 | 18.0 | 0 / 15.4 / 0 | - | none | 5.2 |
| Humidity sensor dies | 18.0-20.4 | 835 | 73-96 | 18.0 | 0.5 / 0 / 9.5 | until fixed | 09:00 Humidity sensor fault | 6.1 |

#### Dry season, lion's mane (target 18 °C, pre-con 14 °C), 108 bags

| Scenario | Room °C (min-max) | CO₂ ppm max | RH % (min-max) | Pre-con °C max | Hours off target (°C / CO₂ / RH) | Back to normal | Alarms | kWh/day |
|---|---|---|---|---|---|---|---|---|
| Normal day | 16.6-18.2 | 835 | 87-95 | 14.0 | 0 / 0 / 0 | - | none | 7.4 |
| Harvest: door open twice | 16.6-20.6 | 835 | 70-95 | 14.0 | 0.1 / 0 / 0.4 | 40 min | none | 7.4 |
| CO₂ surge: pinning peak | 16.6-18.4 | 980 | 87-95 | 14.0 | 0 / 0 / 0 | 5 min | none | 9 |
| CO₂ low: few bags | 16.3-18.2 | 641 | 87-95 | 14.0 | 0 / 0 / 0 | - | none | 4.6 |
| Heatwave | 16.9-18.3 | 835 | 87-95 | 14.0 | 0 / 0 / 0 | - | none | 9.8 |
| Fruiting door left open | 16.6-22.3 | 835 | 57-95 | 14.0 | 0.4 / 0 / 0.7 | 40 min | 10:20 Fruiting room door open for more than 20 minutes (+1 more) | 7.4 |
| Pre-con door open | 16.6-18.2 | 835 | 87-95 | 14.0 | 0 / 0 / 0 | 5 min | none | 7.4 |
| Split fails | 16.6-23.5 | 835 | 86-95 | 32.2 | 5.5 / 0 / 0 | 85 min | 14:36 Pre-con room more than 4 °C over its setpoint for 30 minutes (+2 more) | 6.1 |
| Supply fan fails | 16.6-21.2 | 937 | 87-95 | 14.0 | 4.3 / 0 / 0 | 60 min | 10:01 Fan failure (UI11) (+1 more) | 6.9 |
| Exhaust fan fails | 16.6-19.4 | 980 | 87-95 | 14.0 | 0 / 0 / 0 | 45 min | 10:01 Fan failure (UI11) | 7.2 |
| Intake filter half blocked | 17.4-18.9 | 889 | 87-95 | 14.0 | 0 / 0 / 0 | - | 00:00 Intake filter dirty (filter pressure switch, UI05) | 8.1 |
| Fog tank empty | 16.6-18.9 | 835 | 67-95 | 14.0 | 0 / 0 / 6 | 45 min | 11:00 Fog tank low (UI08) (+1 more) | 8.7 |
| Water leak | 16.6-18.9 | 835 | 68-95 | 14.0 | 0 / 0 / 3 | 10 min | 11:00 Water leak (UI12) (+1 more) | 8 |
| Power cut, battery takes over | 16.6-18.3 | 841 | 87-95 | 16.4 | 0 / 0 / 0 | 4 min | 15:00 Power cut | 7.4 |
| Blackout, battery flat (4 h) | 16.6-26.0 | 9694 | 75-95 | 17.6 | 3.4 / 4.2 / 2.8 | 105 min | 22:00 Power cut (+4 more) | 6.2 |
| CO₂ sensor dies | 16.6-18.4 | 977 | 87-95 | 14.0 | 0 / 0 / 0 | until fixed | 09:00 CO₂ sensor fault | 7.1 |
| CO₂ sensor reads 300 ppm low | 17.7-18.3 | 1037 | 87-95 | 14.0 | 0 / 6 / 0 | - | none | 6.9 |
| Humidity sensor dies | 15.0-17.7 | 835 | 87-98 | 14.0 | 3.3 / 0 / 8.8 | until fixed | 09:00 Humidity sensor fault | 7.6 |

### What the results say

- **Normal days hold every target** in all four season × variety combinations. CO₂ ≤ 835 ppm, room within 2 °C, RH 87-95%. The one exception is the dry-season oyster room, which is about 0.5 h a day just over 2 °C under target in the coolest hour.
- **The split is the single point of failure** in the wet season: the room reaches 30 °C within 6 hours. The alarm comes in at 35 minutes, which leaves time to act (move bags, call the installer).
- **Fan failure is caught in 1 minute.** The room still warms by 4-6 °C over 6 hours if the supply fan stops, because the exhaust pulls in warm air. Fix it the same day.
- **Water problems (tank, leak) dry the room fast** in the dry season: RH 54% within an hour. The alarm is immediate.
- **A 4-hour blackout is the worst case** for CO₂ and temperature. The farm recovers by itself in 2-3 hours once power is back. The bags would survive one night; a repeat would hurt the crop.
- **Electricity:** 18-21 kWh/day in the wet season, 6-7.5 kWh/day in the dry season, close to the estimate in [automation_system.md](./automation_system.md#electricity-use).

---

## 10. Commissioning tests

Run these with the rooms empty first, then again with the first small batch. Check each phone alert arrives.

| # | Test | How | Pass when |
|---|---|---|---|
| 1 | CO₂ ramp | Breathe near the sensor, or use a CO₂ source | Exhaust rises from 12% at 600 ppm to 100% at 1100 ppm; supply follows at the ratio |
| 2 | Temperature loop | Raise the target 2 °C below the room (or warm the probe) | Fans rise above the CO₂ demand within a few minutes |
| 3 | Fog hysteresis | Watch a full cycle | On below 87%, off above 93% |
| 4 | Door | Open the fruiting door | Fans to 5% and fog off within 15 s; fog stays off 2 min after closing |
| 5 | Door alarm | Leave each door open 21 min | Alarm at 20 min |
| 6 | Fan failure | Unplug each fan in turn | Alarm within 1-2 min, every fan |
| 7 | Filter switch | Cover half the filter face, or blow into the high-pressure tube | Alarm |
| 8 | Tank low | Lift the float | Fog off at once, alarm |
| 9 | Leak | Lift the leak float | Fog off at once, alarm |
| 10 | CO₂ sensor fault | Unplug the CO₂ sensor | Fans to 40%, alarm |
| 11 | RH sensor fault | Unplug the RH sensor | Fog on the season's timer, alarm |
| 12 | Split off | Switch off at the isolator for 40 min | Pre-con warm alarm at about 35 min; the temperature loop stops adding air |
| 13 | Power cut | Switch the farm supply off for 1 min | Everything restarts by itself; split restarts after 3-5 min; Home Assistant alerts |
| 14 | Home Assistant offline | Unplug the router | "Offline" notification reaches the phone |
| 15 | Lights | Check the clock | On 06:00, off 18:00 |
| 16 | Pressures | Tissue at each door gap | Drawn into the fruiting room; pushed out of the pre-con room |

---

## 11. Programming notes for Omni Focus

The block names below are the usual ones; use the nearest equivalent in your Focus version.

| Function | Blocks |
|---|---|
| Sensor scaling | Universal input curve (4-20 mA → engineering units), with a range check for the fault flags |
| CO₂ demand | Linear scale 600-1100 ppm → 12-100%, then a select: fault → 40%, over range → 100% |
| Temperature demand | PI loop on UI02, output 0-88% plus 12%. Hold the integral, and ramp it down, while the fan-failure or split-short flag is set |
| RH demand | Linear scale 96-99% → 12-40% |
| Exhaust | Max of the three, then the emergency override, then the door override (5%) |
| Supply | Exhaust × ratio (linear scale 12→100% gives a ratio of 0.83→0.65), door override 5% |
| Fog | Hysteresis 87/93 AND NOT(door OR door-off-delay 2 min OR tank low OR leak); RH fault → 10-minute pulse timer |
| Lights | Time schedule 06:00-18:00 |
| Alarms | Each rule: compare → delay-on timer → OR of all → UO08 |
| Adjustable values | Target temperature, pre-con setpoint, season (wet/dry) for the RH fault timer |
