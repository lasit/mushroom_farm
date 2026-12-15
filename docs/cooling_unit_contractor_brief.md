# Cooling Unit Brief: for the Refrigeration / AC Contractor and the Pre-Con Room Builder

*Dec 2026. Hand this to whoever quotes the cooling. Background: [cooling_ventilation_design.md](./cooling_ventilation_design.md). Controller points: [automation_system.md](./automation_system.md). Drawings: [drawings/farm_drawings.pdf](./drawings/farm_drawings.pdf) (sheet 2 is the pre-con room).*

## 1. What we are building, in one paragraph

A small insulated **pre-conditioning room** (2.0 × 1.0 × 2.0 m inside) sits next to a 3 × 3 m mushroom **fruiting room** (18-20 °C, 90% RH, 24/7, Darwin). All the cooling equipment lives in the pre-con room, so nothing cold, wet or electrical sits in the spore-laden fruiting room. We need a **cooling coil in a duct** (not a wall split head) inside the pre-con room. Air is pulled through that coil, then our own supply fan pushes it to a fabric sock in the fruiting room.

```
 shed air (fresh, 28-250 m³/h) ──►┐
                                  ├──► [ COIL in duct box ] ──► supply fan ──► fruiting room
 fruiting room air (mode 2,       │      drain pan, EEV
 ~200 m³/h, through F7 filter) ──►┘      leaving air 11-18 °C
```

A building controller (**Innotech Omni C40**) runs the farm. It must be able to tell the cooling **how cold** to make the coil and to read its faults.

## 2. Duty: please size and quote against this

| Item | Value |
|---|---|
| Cooling capacity | **About 3.5 kW** total at the conditions below (2.5 kW is enough most of the time) |
| Moisture load | High: about **55-60% of the load is latent** in the wet season |
| Air onto the coil | Mix of shed air (31 °C, dew point 25 °C) and room air (18-20 °C, 90% RH). Mixed: roughly 22-26 °C, near saturated |
| Airflow through the coil | **150-450 m³/h** (low for 3.5 kW: please check frost and minimum airflow) |
| Air leaving the coil | **Adjustable 11-18 °C**, set by the C40 |
| Outdoor conditions | Darwin: up to 38-40 °C in shade, very humid, coastal. Outdoor unit 2 m up on a brick wall, about 3 m pipe run to the pre-con room |
| Duty | 24/7, all year. A crop is lost in hours if cooling stops |
| Space for the coil | Pre-con far end wall, near the ceiling. Allow about 0.8 × 0.35 × 0.35 m for the coil box (see drawing sheet 2, "Evaporator") |
| Power | Single phase 240 V preferred |

## 3. Two ways to build it: please quote either (or both)

### Route A: AC brand outdoor unit + "AHU kit" + a coil in a duct box *(our first choice to price)*

The big AC brands sell an **AHU (air handling unit) kit**. It is an expansion valve plus a control box that lets their normal inverter outdoor unit drive a coil the contractor supplies. The kit takes a **0-10 V capacity signal** (or Modbus) from a building controller. Here that is the C40, which runs its own loop on the coil leaving-air temperature.

Why we like it:
- a mainstream inverter outdoor unit that any Darwin AC tech can service and get parts for
- smooth inverter capacity
- direct control from the C40

| Brand | Kit | What we found (please confirm the Australian part numbers) |
|---|---|---|
| Mitsubishi Electric (Mr Slim) | **PAC-IF013B-E** AHU controller | Works with PUZ-ZM outdoor units, and the UK data lists the 3.5 kW PUZ-ZM35. It takes a 0-10 V / 1-5 V / contact capacity demand, or Modbus (on/off, mode, setpoint). It comes with 4 thermistors. Mitsubishi warns that the coil must match the outdoor unit's capacity, or it won't hold setpoint and will cycle. |
| Fujitsu | **UTY-XDZX** DX kit for single-split outdoor units | Listed for 3.5-22 kW outdoor units, with an analogue 0-10 V capacity-demand input. Check which Australian outdoor units are on its list. |
| Daikin | **EKEACB control box + EKEXV valve** | "X" and "W" control are 0-10 V capacity control from a DDC controller, which can control on suction or leaving air. The smallest valve sizes seem to start around 5 kW, so check whether one can be paired with a small outdoor unit. |

The contractor supplies:
- **the coil**: a DX coil sized to the outdoor unit, 4-6 rows for strong dehumidification, coated fins for the corrosive humid air
- **the box**: an insulated duct box with a sloped **stainless drain pan**, a trap and an inlet collar for our ducts
- the refrigerant pipework, the pressure test and the commissioning

### Route B: refrigeration condensing unit + coil + refrigeration controller *(the classic coolroom way)*

This is a refrigeration condensing unit, an electronic expansion valve and a refrigeration controller (Carel or Dixell) on a contractor-built duct coil.

- **Condensing unit options.** The Danfoss Optyma range is sold through Airefrig in Australia.
  - The **Optyma Plus INVERTER** starts around 6 kW medium-temperature, which is too big for us.
  - The fixed-speed **Optyma Slim Pack** (about 0.7-10 kW, single-phase models) is the right size.
  - Kirby and others have equivalents.
- **Controller.** A Carel MPXpro or a Dixell XR/XM series controller drives the expansion valve, defrost and safeties.
  - The C40 would write the setpoint over **Modbus** (MPXpro supports Modbus supervision).
  - Alternatively it would switch a second setpoint through a digital input.
  - Please confirm which model accepts a remote setpoint.

Pros:
- refrigeration controllers are built for cold coils, defrost and 24/7 duty
- Darwin refrigeration techs know them well

Cons:
- a fixed-speed compressor cycles more at our low night-time loads
- the setpoint link to the C40 needs more care

### Not suitable (please don't quote)
- **Wall-mounted split head.** It can't take a return duct, its lowest setpoint is 16-19 °C, and it dries the air too little.
- **Standard coolroom evaporator as sold.** Propeller fans can't push air through a duct.
- **Wine-cellar ducted split.** About 1 kW, and it is built *not* to dehumidify.

## 4. What the C40 needs from the cooling (signals)

| C40 point | Signal | Purpose |
|---|---|---|
| UO06 | Relay, 240 V enable | Cooling on/off (also the safety shutdown when the pre-con door is left open) |
| UO12 | **0-10 V** (preferred) or Modbus | Route A: capacity demand. Route B: setpoint |
| UI09 | Volt-free fault contact | Unit fault or alarm |
| UI12 | Our own probe just after the coil | Coil leaving-air temperature (we supply it) |
| UI20 | Our own float switch | Drain pan overflow or leak (we supply it) |

## 5. What the pre-con room builder needs to know

- **Coil box location.** Far end wall, high: see drawing sheet 2. Leave a clear 0.6 m in front of it so the filters, drain pan and coil can be cleaned monthly.
- **Penetrations** (sheet 2 schedule):
  - P5: refrigerant pipes, 2 × 20 mm at 1.8 m
  - P6: condensate drain, 20 mm at 1.55 m, falling at least 1:100 to outside
  - P10: coil return duct, 150 mm at 1.85 m
  - Seal every one airtight, with vapour-sealed insulation on cold pipes. The wet-season dew point is 25 °C, so any gap drips.
- **Ducts into the coil box.** Two inlets feed the coil box:
  - the fresh-air duct from the intake filter (low, P4)
  - the return duct from P10 along the ceiling, carrying the damper, F7 filter and fan
  
  Our supply fan takes air from the box outlet.
- **Electrical.** Each item needs:
  - a 240 V supply for the outdoor unit (circuit size per the chosen unit), with an isolator at the unit
  - the C40 enable relay in that circuit, as designed
  - control cable from the coil box to the C40 enclosure through P8
- **Mounting the outdoor unit.** It goes 2 m up on the brick wall. Leave service access and airflow clearance, and use a coastal-grade (anti-corrosion) coil.

## 6. Questions to ask every quote

1. At 150, 300 and 450 m³/h of air at 24 °C / 95% RH onto the coil, what are the total and latent capacities, and the leaving-air temperature?
2. What is the minimum airflow before the frost protection trips? Can the coil run at 11 °C leaving air without icing?
3. How does the C40 set it (0-10 V demand, 0-10 V setpoint, Modbus)? Which terminals or registers? What fault signal can we read?
4. What is the inverter's lowest output in kW? How often will it start and stop at night or in the dry season?
5. What capacity does it have at 40-46 °C outdoor? Is a coastal / blue-fin coil available?
6. What are the drain pan material and slope? How is the coil cleaned (spores and biofilm)?
7. Who services it in Darwin, how fast are parts, and what warranty applies for 24/7 commercial duty?
8. Total installed price, and what is excluded (electrical, ducting, insulation, commissioning)?

## 7. References and reading (for the contractor)

Manufacturer documents (the most reliable source):
- Mitsubishi Electric PAC-IF013B-E: [UK document library](https://library.mitsubishielectric.co.uk/pdf/directory/air_conditioning/technical_documents/current/mr_slim/indoor_units/air_handling_unit_controller/pac-if013b-e_%26_pac-sif013b-e), [AHU design guideline](https://manuals.plus/m/569859b14d644ffa9d270430583bca723f6d8336c4b91ed2d8475a9cb095ff4a), [product page](https://les.mitsubishielectric.co.uk/products/air-conditioning/mr-slim/air-handling-unit-controller)
- Fujitsu DX kit for single split: [EU product page](https://fujitsu-general.com/eu/products/ventilation/dx-kit/split/index.html), [UTY-XDZX installation manual](https://manualslib.com/manual/2177557/Fujitsu-Uty-Xdzx.html), [design manual](https://manuals.plus/m/b159fc9197d5dcab28d2932e518a586dee6bd4c7dd6dc12341a90eefd268d024)
- Daikin EKEACB / EKEXV: [installation manual](https://www.daikin.eu/content/dam/document-library/installation-manuals/opt-and-acc/ekeacb/EKEACB.EKEXVA_Installation.Operation%20manual_4PEN724517-1_English.pdf), [X-control factsheet (Dutch)](https://www.daikin.nl/content/dam/internet-danl/factsheets---instructiebladen/factsheets-split,-sky-air-en-vrv/FS_LBK_X%20control%20(step%20Te-TC)_v1.0%20JJ%2027022025.pdf)
- Danfoss Optyma: [Australian catalogue](https://assets.danfoss.com/documents/281751/AF388314175239en-AU0201.pdf), [Optyma Plus INVERTER](https://www.danfoss.com/en/products/dcs/condensing-units/optyma-condensing-units/optyma-condensing-units/optyma-plus-inverter), [Optyma Slim Pack](https://danfoss.com/en-gb/products/dcs/condensing-units/condensing-units/optyma-slim-pack)
- Carel MPXpro manual: [ManualsLib](https://www.manualslib.com/manual/763973/Carel-Mpxpro.html)

Mushroom-room practice (pre-con plenum, negative pressure, cooling outside the fruiting room):
- Mercy For Animals, [Critical Elements of a Mushroom Fruiting Room](https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/604/2025/03/Critical-Elements-of-a-Mushroom-Fruiting-Room.pdf) and [16×16 building conversion plans](https://file-cdn.mercyforanimals.org/mercy4animals.wpengine.com/sites/450/2023/06/16x16-Building-Conversion-Plans.pdf). The plans link a video, https://www.youtube.com/watch?v=LEPMHdS5Wws (not checked).
- Trane, [grow-room DX split systems](https://www.trane.com/commercial/north-america/us/en/products-systems/precision-cooling/grow-room-split-system.html): commercial grow-room DX practice (larger scale).

**About videos.** We found no good YouTube video of a *small* mushroom room built this way, or of these AHU kits being installed. Search the kit name on YouTube, "PAC-IF013B" or "Fujitsu DX kit", for installer videos. The manufacturer manuals above are the reliable reference.
