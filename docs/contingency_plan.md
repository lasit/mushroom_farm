# Contingency Plan: If This Happens, Do This

**What this is:** what to do when something fails, in order, written to be followed under pressure. Print it and keep it by the controller box.

*Draft, December 2026: written before the room exists. The times and temperatures come from the [simulation](./control_sequences.md#6-scenarios-trigger--actions--recovery--alarm), for a full room (128 bags) in the wet season. Correct them after commissioning and after every real event.*

## Before anything else

1. **Air first, then you.** After the fans have been off, CO₂ in the room can be dangerous (up to about 20,000 ppm after a 4-hour blackout). The room sensor stops at 2,000 ppm, so it can't tell you how bad it is. **Open the door, stay out, and wait** until a portable meter held at the door reads under 5,000 ppm (the usual workplace limit for a full day). No meter: leave the door open 15 minutes with a pedestal fan blowing in. Headache, short breath or dizziness: get out.
2. **Water near electrics: switch off first.** Use the main switch "FARM: ALL OFF" if you can reach it with dry feet. If the split was left on the house board, that switch does not stop it: also use the split's own isolator.
3. **240 V is the electrician's.** You can use switches, breakers and plugs. The one box you may open is the controller box, and only with "Farm controls" switched off at the sub-board **and** fixed covers over its 240 V parts. Everything else is read through its clear door, with the door shut. No clear door or no covers yet: the electrician opens it.
4. **Write down the time** and what you saw. It helps the repair, and it improves this page.

## How long do you have?

| What stopped | How fast it hurts | Go to |
|---|---|---|
| All fans, full room | CO₂ over 1,000 ppm in **about 4 minutes** | [Controller dead](#controller-dead) or [Power cut](#power-cut) |
| Fog | Humidity down to 72 % (wet season) or 55 % (dry) **within an hour** | [Fog has failed](#fog-has-failed) |
| Split (cooling) | First alarm at about 35 minutes; room at 28.6 °C **after 6 hours** | [Cooling has failed](#cooling-has-failed) |
| Supply or exhaust fan | Room at 25 °C, or CO₂ about 1,370 ppm, **within 6 hours** | [A fan has failed](#a-fan-has-failed) |
| CO₂ sensor | CO₂ to about 1,540 ppm: **same day** | [A sensor has failed](#a-sensor-has-failed) |
| Humidity sensor | Fog on a timer: good for **about a day** | [A sensor has failed](#a-sensor-has-failed) |
| Recirculation fan | Cold air falls in the back corner by the shared wall: **shield the nearest bags the same day**. The rest of the room: a few days | [A fan has failed](#a-fan-has-failed) |

## Which alarm sends you where

| Alarm on the phone | Go to |
|---|---|
| Pre-con warm, or room hot | [Cooling has failed](#cooling-has-failed) |
| Supply, exhaust or recirculation fan | [A fan has failed](#a-fan-has-failed) |
| CO₂ high, or over range | [The air is bad](#the-air-is-bad) |
| Tank low, humidity low, or fog ran 30 min | [Fog has failed](#fog-has-failed) |
| Leak | [Water on the floor](#water-on-the-floor) |
| Any sensor fault | [A sensor has failed](#a-sensor-has-failed) |
| No news from the controller | [Controller dead](#controller-dead) |
| Power cut, or Home Assistant offline | [Power cut](#power-cut) |
| Filter dirty | Change it this week: [routine checks](./sop_routine_checks.md#change-the-intake-filters) |
| Door open | Close it. If it is closed, the switch or its wire is broken: fit a spare |

---

## Cooling has failed

**Signs:** "pre-con warm" alarm, an email from the CoolBot, warm air from the split.

**What the controller does:** it stops asking for extra air to cool the room, because more shed air would only add heat. CO₂ still sets the fans. Leave it in automatic.

**First 10 minutes**

1. Keep both doors closed.
2. Look at the split. Any lights on? Is the outdoor fan turning? Any ice on the indoor coil?
3. Check the split's breaker and its isolator outside. Reset a tripped breaker **once**. If it trips again, leave it off and call the technician.
4. **Ice on the coil:** switch the split off and let it thaw (it can take a few hours). Then check its filters and the CoolBot setting.
5. Read the CoolBot's screen for an error.

**If it is not running after 30 minutes**

6. Call the air conditioning technician. Say it is a cold room with live stock in it.
7. Put the **portable air conditioner in the pre-con room**, not the fruiting room. There it cools clean air, and spores and fog stay out of it.
8. Run its hot-air hose **out of the room**. If the hose ends inside, the room heats up. Its water needs a bucket or a drain too.
9. Pick everything that is ready or nearly ready. Fewer bags means less heat and less CO₂.
10. Move no new bags into the room until the split is back.

**What to expect:** many portable units stop at 16-18 °C, and the pre-con room needs 12-14 °C. So it slows the warming; don't count on it to hold the target. Lion's mane suffers first, pink oyster last.

**A single-hose unit has one more problem.** It blows room air out through its hose, and warm shed air leaks in to replace it. It can also pull against the supply fan. **Try it before the first crop:** a full day, doors closed, and note the lowest temperature it reaches. Decide in the same test where the hose goes. This is not solved yet.

**Back to normal:** 1.5-4 hours after the repair.

---

## A fan has failed

**Signs:** the alarm names the fan. At low speed it can take up to an hour to appear.

1. Go to the fan. Is it turning? Do you feel air at the outlet?
2. **It turns, with good air:** the pressure switch or its tube is the problem, not the fan. Check that the tube is on and has no water in it. Fit the spare switch if needed.
3. **It turns, with little air:** something is blocked. Check the flap, the filter (supply), the outside cowl (exhaust) or the sock (recirculation). Unplug the fan before you take a flap out. Put it back with the hinge at the top and the arrow with the air.
4. **It doesn't turn:** check its plug, and the "Farm controls" breaker on the sub-board. Reset once. The fans' small breaker is inside the controller box: look through the clear door. If it has tripped, call the electrician.
5. **Still dead:** swap it.

**Swap the fan (supply or exhaust: the same spare fits both)**

1. The exhaust fan is about 2.1 m up: use a stable stepladder, with somebody nearby. Take a photo of the fan, its wires and the airflow arrow.
2. Switch the fan's 240 V off. **Unplug it.** (All three fans are planned with plugs. If a fan is wired in, or the spare has no plug yet, the electrician does the swap.)
3. Unplug the speed cable, and take the pressure tube off.
4. Undo the two clamps, and lift the fan out.
5. Fit the spare with the **arrow the same way**. Tighten the clamps, then connect the tube, the speed cable and the power.
6. Check that air comes out at the right end, and that the alarm clears.
7. Order a new spare the same day.

**While you wait**

- **Supply fan dead:** the exhaust still pulls air, but it is warm shed air through the leaks. Watch the temperature.
- **Exhaust fan dead:** CO₂ rises to about 1,370 ppm. Pick what is ready.
- **Recirculation fan dead:** nothing carries the cold air away from the open gap by the shared wall any more, so it falls in the back corner, in front of the racks' back ends. Roll the two right-hand racks further forward, or hang a sheet of plastic between them and the tube. Do that the same day. The rest can wait a few days.

---

## The air is bad

**Signs:** "CO₂ high" (over 1,500 ppm for 10 minutes) or "over range".

The controller already runs the fans at 100 %, also with the door open.

1. **Don't go in.** Open the door, and follow "Air first, then you" at the top.
2. Are both fans running? If not: [a fan has failed](#a-fan-has-failed).
3. Fans running, CO₂ still high? Then the air isn't moving. Check the flaps, the filter, the outside cowl and the sock.
4. All good? Compare the room sensor with the portable meter. More than 200 ppm apart: [a sensor has failed](#a-sensor-has-failed).
5. A whole room pinning at the same time can beat the fans. It passes in about half a day.

---

## Fog has failed

**Signs:** "tank low", "humidity low", or "fog ran 30 min".

1. **Tank low:** is the mains water on? Is the float valve stuck? Fill the tank by hand if you must. Fog restarts by itself.
2. **Humidity low, tank full:** is fog coming out at all?
   - Look at the door, the nozzles, the sediment filter and the UV unit.
   - Is the water feed pump running? Is its plug in? Does the fog valve click? If neither works, suspect the fog relay (a spare is on the shelf; the electrician swaps it).
   - Check the air pressure at the compressor. **Before undoing a hose or nozzle: switch the fog to OFF, shut the ball valve at the compressor, and open the vent valve beside the fog valve until the gauge there reads zero.** A loss of air has no alarm of its own: it shows as low humidity, or as "fog ran 30 min".
3. **"Fog ran 30 min":** fog is locked off for one hour on purpose. Two usual causes. **The room really is dry** (the Home Assistant sensor in the room agrees): no fog is coming out, so check the air pressure, the water and the nozzles as above. **The room is wet:** the humidity sensor is wet or stuck.
4. **Not fixed within the hour:** run the **ultrasonic fogger** on a timer, starting with 2 minutes on, 8 off. Fill it with clean water. Adjust until the room sits at 87-93 %.
5. No fogger? Wet the floor by hand every hour. Not the mushrooms, and **not the walls near a fan, plug, outlet or light**.

---

## Water on the floor

**Signs:** "leak" alarm. Fog is off already.

1. **Dry feet and hands. Is any outlet, plug or box wet?** If yes, switch "FARM: ALL OFF" before stepping in the water. Then read [power cut](#power-cut): the fans are off too.
2. Shut the **mains water valve** to the tank.
3. Find where it comes from, most likely first: the split's drain, the tank overflow, the filter housing, the fog line.
4. Blocked split drain: clear it with a wet vacuum at the outside end.
5. Dry the floor and the float's tray. The alarm clears by itself.

The tank's drip tray has no float of its own, so the tank can overflow without an alarm if the tray's drain is blocked.

---

## A sensor has failed

| Sensor | What the controller does | What you do |
|---|---|---|
| **CO₂** | Fans at least 40 % | Fit the spare **today**. A full room needs more than 40 % |
| **Humidity or temperature (fruiting room)** | Fog on a timer; no extra cooling air | Fit the spare probe within a day |
| **Pre-con temperature** | No pre-con alarms. The CoolBot still cools | Fit the spare this week. Check the room by hand twice a day |

**How:**

1. Check the plug and the cable first.
2. Check that sensor's **fuse** in the controller box. Switch off "Farm controls" at the sub-board first (see the 240 V rule at the top). The fans stop too, so be quick.
3. Swap the sensor, or just the probe tip for the HMP110.
4. **New CO₂ sensor: turn its self-calibration (ABC) off,** or it slowly starts reading low.
5. Compare with the portable meter after 30 minutes.

---

## Controller dead

**Signs:** no news from the controller for 5 minutes, or no lights in the box. The fans, fog and lights may all have stopped. **This is the most urgent failure with a full room.**

**First 5 minutes: get air moving**

1. Open the fruiting room door. Stand the pedestal fan in the doorway, blowing in.
2. Try the fans' override switch: set it to **ON**.

   > **Not solved yet.** ON gives the fans power, but these fans also need a speed signal, and that comes from the controller. As drawn today, ON may do nothing. Three manual speed knobs are asked for in the [electrician brief](./electrician_brief.md). Until they are fitted and tested, count on the open door and the pedestal fan.

3. Is there power at the sub-board? Is the "Farm controls" breaker on? Reset it once.

**Find what died**

4. Switch "Farm controls" off, wait 10 seconds, and switch it on. Wait one minute.
5. Through the clear door, look at the 24 V supply's light:
   - **No light, breaker on:** the 24 V supply is dead. **Its input is 240 V, so the electrician swaps it.** The spare is on the shelf.
   - **Light on, controller dark or frozen:** swap the controller.

**Swap the controller**

1. Switch "Farm controls" off at the sub-board. Check that the 24 V light is out. Then open the box.
2. **Only go on if the 240 V terminals in the box are covered.** If they aren't, call the electrician.
3. Take a photo. Unplug the network cable, then the wires, one plug at a time.
4. Take the dead controller off the rail, and separate it from its modules.
5. Clip the spare in, join the modules, and put the wires back following the photo.
6. Plug the network in. Switch on.
7. **Enter the settings again** in Home Assistant: variety, season, room target, pre-con setpoint. The spare doesn't know them.
8. Check each fan, the fog, the lights and the four sensor readings. Fans stay under 40 % for the first 5 minutes; that is normal, unless CO₂ is over 1,500 ppm.

**While you wait for a part**

- Door open and pedestal fan on for air. The split keeps cooling by itself, but the room will be warm.
- Ultrasonic fogger on its timer.
- Lights don't matter for a few days.
- Check every 2-3 hours, and pick early.

---

## Power cut

**What should happen by itself:** the solar battery takes over in about 30 seconds. The fans restart gently, and the split comes back after 3-5 minutes. Nothing to do.

**Battery running down**

1. Switch off the compressor's breaker, if there is one.
2. Then the split's breaker. It uses far more than the fans, and air matters more than cold.
3. Keep "Farm controls" (the fans) on to the end.
4. Still going down? Open the fruiting room door before the power stops.

**Everything is off**

1. Open the fruiting room door and leave it open.
2. Don't go in. CO₂ keeps rising for as long as the fans are off.
3. When power returns, the fans run at 100 % by themselves while CO₂ is over 1,500 ppm. Leave the door open until it drops below that, then **close it**: with the door open and CO₂ lower, the controller slows the fans to 5 %.
4. **Check the split restarted.** If it didn't, switch it on by hand.
5. Expect 3-5 hours to get back to normal. Check the bags the next day for drying or odd growth.

**If Home Assistant goes silent, treat it as a power cut** and go and look.

---

## Problems no alarm will tell you about

These are found only by looking. Each one has a line in [routine checks](./sop_routine_checks.md).

| What | How it shows |
|---|---|
| Flap, cowl or sock blocked | Fans run faster than usual for the same CO₂. Little air at the outlet |
| CO₂ sensor slowly reading low | Long stems and small caps while the reading looks fine |
| Flap stays shut at low speed | Nothing while CO₂ is low: at night, or in a nearly empty room, no fresh air comes in. Check it at the lowest speed ([how](./sop_routine_checks.md#check-the-flaps)) |
| Flap stuck open | Nothing in normal running. Warm, humid room air reaches the pre-con room when the fans stop |
| Pressure switch stuck closed | Nothing, until that fan stops with no alarm |
| UV lamp dead | Nothing you can see in the room |
| Lights dead | You see it when you go in |
| Drip tray drain blocked | Water in the tray |

## Who to call

Keep this list on paper next to the box. **Names and numbers don't go on this website, because it is public.**

- Air conditioning technician, and a second one
- Electrician
- Plumber
- Solar and battery installer
- Fog system supplier
- One person who can check the room when you are away

## To do before the first full room

- [ ] Spares on the shelf: [spare parts](./spare_parts.md), section 2
- [ ] Portable air conditioner tried for a day, hose route decided
- [ ] Ultrasonic fogger tried for a day
- [ ] Manual fan speed knobs fitted and tested
- [ ] **Look and confirm:** controller box has a clear door, and fixed covers over all its 240 V parts, all three fans on plugs, and the spare fan prepared the same way ([brief](./electrician_brief.md))
- [ ] Portable CO₂ meter kept **outside** the fruiting room door
- [ ] Pedestal fan kept in the shed
- [ ] Settings sheet and phone list printed
- [ ] One drill: switch off "Farm controls" with the room empty, and follow the page
