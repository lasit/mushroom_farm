# Routine Checks and Maintenance

**What this is:** the regular jobs that keep the rooms running, and that find the faults [no alarm will tell you about](./contingency_plan.md#problems-no-alarm-will-tell-you-about).

*Draft, December 2026: written before the room exists. Where the design documents or the makers give an interval, it is used here; the others are first guesses. Adjust them after the first three months.*

**Before going in:** look at the CO₂ reading. Over 1,500 ppm, or any time after the fans have been off: open the door and [air the room first](./contingency_plan.md#before-anything-else).

## Every day

About 5 minutes, with the harvest.

- [ ] Look at the phone or screen: temperature, humidity, CO₂, any alarm.
- [ ] **Compare the fan speed with yesterday.** Same bags and same CO₂, but faster fans, means something is blocking the air.
- [ ] In the fruiting room: lights on, fog working, sock full of air.
- [ ] Look at the mushrooms. Long stems and small caps mean too much CO₂, whatever the sensor says.
- [ ] Any water on the floor, in either room?
- [ ] Both doors shut when you leave.

## Every week

- [ ] Wipe any condensation in the pre-con room, and note where it was.
- [ ] Look in the tank's drip tray: dry, drain clear.
- [ ] Look at the split's coil and its drain outlet: no ice, water running freely.
- [ ] Feel the air at the three outlets: supply, exhaust (outside) and sock.
- [ ] Look at the outside cowl: no insects, leaves or spore mat.
- [ ] Compressor, if fitted: air pressure normal, no water in the bowl.
- [ ] Compare the room's sensor with the second one in Home Assistant.
- [ ] Tick the cleaning log.

## Every month

- [ ] **CO₂ check.** Hold the portable meter beside the room sensor for 15 minutes, and don't breathe on it. More than 200 ppm apart: fit the spare.
- [ ] **Clean the insect mesh** on the intake.
- [ ] **Clean the fog nozzles** and strainers, as the fog supplier says. First switch the fog to OFF, shut the compressor's ball valve, and open the vent valve beside the fog valve until the gauge there reads zero. Let the water pressure off too before opening a strainer.
- [ ] **Clean the split's filters.**
- [ ] **Wash or change the sock,** and wipe the recirculation fan, its open intake and the guard mesh. Unplug the fan first. **Wear a P2 mask** (spores), and wipe damp.
- [ ] Wipe the floor under the open end of the cold-air tube, and check the two right-hand racks still stand 500 mm from the back wall.
- [ ] **UV lamp:** look at its indicator. Never look at the lamp itself.
- [ ] **Test the alarms** (below).
- [ ] **Check the flaps** (below).

## Every 3 to 6 months

- [ ] Change the G4 pre-filter. Sooner if "filter dirty" shows.
- [ ] Change the sediment cartridge.
- [ ] Wash the water tank.
- [ ] **Unplug the exhaust fan** (about 2.1 m up: use a stable stepladder, with somebody nearby). **Wear a P2 mask.** Take the fan out, wipe the spores off with a damp cloth (don't brush them dry), and wipe the duct.

## Twice a year

- [ ] Before each season (about May and October): change the **CoolBot and the controller together**. Wet season 14 °C oyster or 12 °C lion's mane; dry season 18 °C or 14 °C.
- [ ] Open the [spares](./spare_parts.md) box: tick the list, change the silica gel.
- [ ] Swap the humidity probe with the spare, and compare the two.
- [ ] Check that the spare controller has the same program version as the running one.
- [ ] Press the test button on every safety switch in the sub-board, one circuit at a time. Reset each one, and check that everything restarts.
- [ ] Do one [emergency drill](./contingency_plan.md#to-do-before-the-first-full-room), with few bags in the room.

## Every year

- [ ] Change the F7 filter (6-12 months).
- [ ] Change the UV lamp. Unplug the unit first.
- [ ] Split serviced by the technician, before the wet season.
- [ ] Between crops: empty and sanitise the whole fruiting room.
- [ ] Humidity probe sent for calibration (every 1-2 years).

---

## How to do them

### Test the alarms

Do one at a time, and wait for the phone message each time.

1. **Leak:** lift the leak float. The fog valve and the feed pump both stop, and the alarm comes at once.
2. **Tank low:** pull the tank float up out of the water and let it hang down (that means empty). The fog valve and the feed pump both stop, and the alarm comes at once.
3. **Fan switches:** with the fans above 30 %, pull the tube off one pressure switch. The alarm comes after 1 minute. Put the tube back, and wait for it to clear (up to 10 minutes). Repeat for the other two.
4. **The phone link:** if a test works in the room but no message arrives, fix this first. All the other alarms depend on it.

### Check the flaps

1. Set the purge to 5 minutes in Home Assistant, so the fans run fast. Feel strong air at each outlet.
2. Switch the fans off. Each flap should fall shut within a few seconds. Listen for it.
3. Hold a strip of tissue at each outlet. It should hang still.
4. A flap that sticks: **unplug its fan first**, take the flap out, wipe the blade and the hinge, and put it back with the **hinge at the top** and the arrow with the air. Still sticking: fit the spare.
5. **Switch the fans back to AUTO**, and check they are running before you leave.
6. **At the lowest speed** (a quiet night, or an empty room): check that air comes through all three flaps. You can see only one of them, the flap at the shared wall, through its grille: it should hang open and still. The other two are inside the duct, so feel for their air with a strip of tissue. **Intake flap:** hold it just above the fresh-air outlet, under the split: it should lift. **Exhaust flap:** hold it at the outlet on the brick wall (use a stable stepladder, with somebody nearby): it should blow outwards. No movement means a shut flap or a stopped fan. Nothing warns you about a shut flap at low speed, so this is the only check.

### Change the intake filters

1. Switch the fans off. With a full room you have about 4 minutes, so have the new filters unwrapped and ready.
2. Open the box from the shed side. Wear a mask.
3. Take the old filter straight into a bag, and tie it.
4. Wipe the inside of the box and the seal.
5. Fit the new one with its **airflow arrow towards the fan**. Clamp it until the seal is pressed all round.
6. Fans back to AUTO. "Filter dirty" should clear.
7. Write the date on the filter's frame.
8. Changing to a finer filter type? The dirty-filter switch needs a new setting.

### Swap the humidity probe

1. Unscrew the old probe from its cable, and screw in the spare. The transmitter stays on the wall.
2. Don't touch the sensor tip.
3. Wait 30 minutes, then compare with the second sensor in the room.
4. Label the old one with the date, and send it for calibration if it is due.

---

## Growing procedures still to write

These need your own way of working, so they are best written while you do each job the first few times. Film it, then we write it down.

| Procedure | Write it when |
|---|---|
| Mixing and bagging the substrate | First batch |
| Steaming, and what to record | First batch |
| Inoculation and cleaning the lab | First batch |
| Moving bags to the fruiting room | First rack |
| Harvest, weighing, packing | First flush |
| Emptying and cleaning a rack, used bags | End of the first rack |
| Pickup day | Before the first sale |
| "If I'm away" sheet for a helper | Before the first sale |

Already written: [bag heat test](./sop_bag_heat_test.md), and [wall holes method](./sop_wall_holes_method.md) for the builder.
