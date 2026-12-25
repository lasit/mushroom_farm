# Fan and Flap Bench Test

*Do this with **one real fan and one real flap**, before ordering the rest and before anyone cuts a hole. About two hours.*

**Why.** The airflow was checked by calculation, and it works on paper. Two things are in no datasheet: how fast the fan really turns at its lowest signal, and how much pressure the flap needs to open. If the flap stays shut at low speed, the bags get no fresh air at quiet times, and no alarm says so.

## Before you start

First, the supplier must confirm that the flap opens at low airflow: **don't order the flap before that.**

Two more answers must be in writing from the fan's maker (ask through the seller), for this fan:

1. **Is the 0 V of its 0-10 V input isolated from the mains?** If not, or if nobody can say, **stop**: the signal wires, the supply and the meter could be live.
2. **How is it set to the external 0-10 V signal** instead of its own speed knob?

Then **the electrician** opens the fan's terminal box, sets it to the external signal, fits a lead with a plug, and brings the 0-10 V pair out to a low-voltage connector. You connect only to that connector. Never open the terminal box yourself.

## What you need

- One Fantech JETLINE-150ECO fan, prepared by the electrician as above, and one Fantech SJK150 flap.
- About 1 m of straight 150 mm duct, and two rubber-sleeve clamps.
- A 0-10 V signal: the handheld signal generator from the [shopping list](./shopping_list.md) (DFRobot FIT0778). Buy it with the first fan. And a multimeter to read it.
- A pressure gauge (differential manometer) that reads **0.1 Pa**, with about 1 m of its soft tube and one barbed tap. Buy or hire one before the test.
- A drill with a 6 mm bit, a ruler, a spirit level, and clamps or straps to hold the fan to the bench.
- Coarse wire mesh, fixed over the fan's inlet.
- A 240 L bin liner, a stopwatch, a strip of tissue, and a stiff piece of card larger than the fan's inlet.

**Safety.** The fan runs on 240 V. Plug it into an outlet with a safety switch (RCD). Clamp the fan to the bench, level. Clear away everything loose before you run it fast, and take the bin liner and the card away. Keep fingers, hair and loose clothing away from both ends, and hold the card by its edge. **Unplug the fan before you drill, or change the duct or the flap.**

**The signal.** Check + and − with the multimeter before you connect. Never go above 10 V.

**The flap.** Its **hinge is always at the top**, and its arrow points with the air. Check the maker's mark each time you clamp it.

## The test

| ☐ | Step | Pass |
|---|---|---|
| ☐ | **1. Does it run slowly?** Fan and duct only. Raise the signal slowly from 0 V and note where the fan starts. Lower it and note where it stops. Set 1.0 V, then switch the power off and on | It runs steadily at 1.0 V, and restarts by itself. If not, stop the test here |
| ☐ | **2. How much air?** At 1.0 V, flatten the bin liner over the end of the duct and time how long it takes to fill. Do it three times. Airflow in m³/h = 864 ÷ seconds. Repeat at 1.2 V | No pass mark. Note it: about 7 s means the faster of our two estimates, about 11 s the slower. Anything longer than 7 s counts as the slower |
| ☐ | **3. Does the flap open?** Unplug. Clamp the flap, **level, hinge at the top**, on the end of the duct, arrow with the air. Plug in and run at 1.0 V | Open by 10 mm or more at its free edge, and still for 5 minutes, with no tapping |
| ☐ | **4. How much pressure does it need?** Unplug. Take the flap and duct off the fan. Wearing safety glasses, drill a 6 mm hole in the duct 150 mm before the flap, shake all the metal bits out, fit the tap and put everything back. Zero the gauge with both ports open. Tube from the duct to its **+** port, the other port left open. At 1.0 V, slide the card across the fan's inlet until the flap just closes, then back until it just opens. Read both | Opens at **2 Pa or less**. 2 to 4 Pa: only if step 2 took 7 s or less. More than 4 Pa: fail. It should close at nearly the same pressure: if it needs about twice as much to open as it closes at, it sticks, and that is a fail too |
| ☐ | **5. Does it rattle?** Clear the bench. Run at 3.4 V, then 10 V | No rattle or tapping |
| ☐ | **6. Does it shut?** Switch the fan off. Hold the tissue at the outlet. Tilt the duct about 3 degrees each way and repeat | Shut within 2 seconds, every time, and the tissue hangs still |
| ☐ | **7. The same with no duct.** Unplug. Take the duct out and clamp the flap straight onto the fan: that is how it sits above the filter box. Run at 1.0 V, 3.4 V, then 10 V, and switch off | Open at 1.0 V, no rattle or tapping, and shut within 2 seconds |

## Write down

| | Result |
|---|---|
| Fan starts at / stops at | ____ V / ____ V |
| Airflow at 1.0 V / 1.2 V | ____ / ____ m³/h |
| Flap opens at / closes at | ____ Pa / ____ Pa |
| Anything odd (noise, tapping, sticking) | |
| Date | |

## What happens next

- **All pass:** order the second fan and the other flaps. Give Claude the results: they set the lowest speed, the pressure switches and the door rule.
- **The flap fails:** don't order more. We look for a lighter flap, or a motorised one, and nothing has been cut.
- **The fan won't run steadily at 1.0 V, or won't restart there:** stop the test. The lowest speed has to go up in the program first, then we test again at the new speed.
- **It fails only in step 7, with no duct:** the flap needs a straight piece between it and the fan. There is room for only about 80 mm above the filter box, so **tell Claude before you order anything**: the layout may have to change.
