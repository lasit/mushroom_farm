# Project Status: Waypoint (29 Dec 2026)

*Where the project stands, and how to carry on from here in **one** Claude session (on any Claude account). Up to this point the work ran in two parallel Claude sessions: a main one and a side one for the controller. From now on, use one. Read this page first, then [open questions](./open_questions.md), which is the live to-do list.*

## 1. Where we are, in one paragraph

The design is finished and documented, except the new [exhaust filter](./exhaust_filter.md). The fruiting room (3 × 3 m) is cooled by a **pre-con room** (2.0 × 1.2 × 2.0 m, built by a contractor) holding a **split system + CoolBot**. Three EC fans (exhaust, supply, recirculation) move the air, a fog system humidifies, and one controller runs it all. **The controller is an Arduino Opta RS485** with 2 × A0602 analogue modules and a D1608E digital module. Its program is **C++ in this repo** (`firmware/`), written by Claude from [control_sequences.md](./control_sequences.md). It is tested automatically on every change: 54 rule tests and 92 room simulations, plus a build for the real Opta. The LOGO! 9 was dropped in Dec 2026; its guide is archived. **The fruiting room is built. Nothing else is built or installed, and no equipment has been ordered.** The next real-world steps are: the suppliers' answers (flap, fog unit, filters), quotes from the trades, then the orders.

## 2. Decisions already made (don't reopen without a reason)

| Decision | Where it's written |
|---|---|
| One-mode cooling: split + CoolBot in a pre-con room, 2.0 × 1.2 × 2.0 m | [Cooling & ventilation design](./cooling_ventilation_design.md) |
| Fans: Fantech Jetline EcoWatt 150 (exhaust, supply) and Blauberg Centro EC 200 (recirculation), 0-10 V | [Automation system](./automation_system.md) |
| Controller: **Arduino Opta RS485**, AI-written C++ in the repo | [Why the Opta](./controller_ai_options.md), [Opta system](./opta_system.md) |
| Fog interlocks hard-wired at 24 V (tank float, leak float, 30-min timer), independent of the program | [Electrician brief](./electrician_brief.md) |
| Fan-failure switches: one per fan. Fan proving: trust them above 30 %, plus an hourly bump. **Reopened 25 Dec 2026:** the Dwyer ADPS models and the check speed may not suit these fans, so both wait for the [bench test](./sop_fan_flap_bench_test.md) | [Control sequences](./control_sequences.md) |
| The two right-hand racks stand 500 mm from the back wall, clear of the cold-air gap (owner, 26 Dec 2026) | [Automation system](./automation_system.md#layout-fabric-sock-along-the-ceiling) |
| Fog: plan on one AKIMist unit with 1 or 2 nozzles, not 4 (owner, 26 Dec 2026). Order it only after Tecpro's answers | [Fog options](./fog_and_filter_options.md) |
| **Exhaust air gets a filter** (owner, 29 Dec 2026), in the shed, before the exhaust fan. The exact design is still open: **don't cut hole F1 yet** | [Exhaust filter](./exhaust_filter.md) |
| Bag tracking by position (rack/shelf), no per-bag labels in year one | [Farm management plan](./farm_management_plan.md) |
| First year up to ~30 kg/week; 50 kg later | [Production model](./production_model.md) |
| Fans to full at 1000 ppm CO₂? **Waits for the bag heat test**, not needed below ~30 kg/week | [Open questions §7](./open_questions.md#7-production) |
| Repo and website public; no personal details in any file | CLAUDE.md |

## 3. What's done

- All design docs, briefs for the builder, split installer, electrician and plumber, the contractor packs, drawings (PDF), the 3D model and the 2D animation.
- The shopping list and ordering plan (Opta version; **remove the LOGO! parts** from the RS basket you built earlier).
- The Opta program, rule tests, closed-loop simulation, and the Opta build in GitHub Actions.
- The **live farm simulator**: the real program running in the browser, with a logic view.
- The production flow model and simulator, joined to the room climate model.
- The bag heat test procedure. The farm management plan (records, software, sales, NT Health).
- An independent review of the controller work by six reviewers; all fixes are merged.
- An independent check of the airflow (25 Dec 2026): the design works, with an open gap at hole P1 instead of a sealed Y-junction. The real fan speeds and pressure switches wait for the [fan and flap bench test](./sop_fan_flap_bench_test.md). Farm drawing sheets 1 to 4 were redrawn the same day, with the building sizes from the owner's 2022 plan. The exhaust hole B1 waits for a pillar to be measured.
- The fresh-air intake redesign (published 26 Dec 2026): filter box low along the wall, fan and flap level above it, a fixed sealed tube through the wall at P4. Every part comes out by its clamps. With it came the [contingency plan](./contingency_plan.md), the [spare parts list](./spare_parts.md) and the [routine checks](./sop_routine_checks.md).
- The website: https://lasit.github.io/mushroom_farm/, rebuilt automatically from `main`.

## 4. What's next, in order

**Waiting for replies (checked 29 Dec 2026: only AES Environmental has answered, and we have replied).** The questions below have been sent: don't send them again. Other quotes on the way are in [open questions §1](./open_questions.md#1-waiting-for-replies).

| Who | What they were asked | What their answer decides |
|---|---|---|
| Fan and flap supplier | Does the flap open at low airflow? How do the fans behave at very low speed? Is their 0-10 V input isolated from the mains (in writing)? | Buying one fan and one flap for the [bench test](./sop_fan_flap_bench_test.md) |
| Tecpro (closed until January) | Does one two-nozzle AKIMist unit suit a room 1.95 m high? Is 4 m of hose from the valve to the unit OK? | The fog unit order |
| Camfil (closed until January) | Outside size of the AC-1 HEPA frame, clamps on. Also coming: the stainless frame price and the formal quote | The filter box, then the filters |
| Arctic Insulated Panels | Quote for the pre-con room, with the door sizes they can supply | The pre-con room order, and the door size on every plan |
| AES Environmental | Prices for an intake filter box and a rough price for an exhaust one, and whether they would do either differently (sent 29 Dec 2026, with [drawings](./drawings/filter_boxes_overview.pdf)) | The [exhaust filter](./exhaust_filter.md) design. For the intake box, compare them with Air Diffusion + Camfil |
| Air Diffusion | Price for the filter box and the wall louvre. They were told **not to make anything yet** | After Camfil's answer, send them **one** email: the HEPA frame size, access panels on the right, and the latest [drawing](./drawings/filter_box_and_exhaust.pdf) |


1. **Fog.** The plan is the AKIMist. Wait for **Tecpro**'s answers, then order it. High-pressure fog (Coolmist / Mistafog) is only the fallback ([open questions §1-2](./open_questions.md#1-waiting-for-replies)).
2. **Supplier questions before buying:** Fantech and Blauberg (0-10 V mode, isolated 0 V), CO₂ sensor version, HMT120, pre-con Pt100 transmitter, floats, the CoolBot compatible list ([§3](./open_questions.md#3-ask-before-buying)).
3. **Quotes:** builder, 2-3 split installers, electrician (and the solar installer's inverter questions), plumber ([build order, phase 0](./build_order_checklist.md)).
4. **Orders:** nothing yet for the flap: the supplier must first confirm that it opens at low airflow. Then one fan and one flap for the [bench test](./sop_fan_flap_bench_test.md); the other fans, flaps and the pressure switches wait for it. Then the Opta set (Core Electronics), the RS cart, the interstate items first ([ordering plan](./ordering_plan.md)).
5. **When the Opta arrives:** the one-afternoon bench test ([ordering plan §4](./ordering_plan.md#4-bench-test-on-arrival-one-afternoon), [Opta program §8](./opta_program.md#8-still-to-do)).
6. **Build**, following the [build order checklist](./build_order_checklist.md).
7. **Before the first rack goes in:** Home Assistant reads the Opta (the register map is in [Opta program §6](./opta_program.md#6-home-assistant-the-modbus-register-map)), with phone alarms and backups.
8. **Before the first sale:** NT Health registration (apply ≥ 30 days ahead), lot codes, records ([farm management plan §7](./farm_management_plan.md#7-what-must-be-ready-and-when)).
9. **With the first bags:** the [bag heat test](./sop_bag_heat_test.md). Then decide the CO₂ fan change.

## 5. Carrying on from a new Claude account

**Nothing in this repo or on the website depends on a Claude account.** What does **not** move to a new account: the chat history of both sessions, and any Claude artifacts (none are in use: the website replaced them). This page and the repo are the memory. On the owner's own computer, newer private hand-off notes are in `.claude/sessions/` (never published): if that folder exists, read the newest one too.

**Set-up once on the new account:**
0. Connect Gmail, with the address the supplier emails were sent from. Check it is the right account before drafting or sending anything.
1. Connect GitHub to Claude, with the GitHub account that owns `lasit/mushroom_farm`.
2. Make sure the **Claude GitHub App** is installed on `lasit/mushroom_farm`, so Claude can push and merge.
3. Start **one** Claude Code session on the repo `lasit/mushroom_farm` (on claude.ai/code or in the Claude app).
4. The website needs no set-up: GitHub Pages and its workflow belong to the repo.

**First message to paste into the new session:**

> Read CLAUDE.md and docs/project_status.md, then docs/open_questions.md. This is the only session working on the repo from now on. Summarise where the project stands in five lines, then wait for my next request.

## 6. Rules for Claude working on this repo

These are also in CLAUDE.md:

- **Finish = merge into `main`** (standing permission), then check that the website run and the firmware run went green.
- **Change the spec first** ([control_sequences.md](./control_sequences.md)), then the program and its test, and the room model's reference controller in `tools/model/climate_sim.js` ([how a change is made](./opta_program.md#4-how-a-change-is-made)).
- **After any change to `firmware/lib/FarmLogic`, run `firmware/wasm/build.sh`**, or CI's fingerprint check fails. It needs clang and lld. The live simulator runs that compiled copy.
- A new doc shows in the website menu only if it's listed in the README tables.
- **Public repo:** no address, phone or email of the owner, or anyone else's, in any file.
- Plain, short language: the owner is learning as the project goes.

## 7. Loose ends and traps (from the controller session)

**Loose ends:**
- **Privacy in old git history.** The owner's full name (old `mushroom_calculator.xlsx` metadata) and a Windows username (old paths in `tools/scripts`) were removed from the files in Dec 2026 (PR #84), but they are still in the **git history** of this public repo. Rewriting the history is the owner's decision: not decided yet.
- **Bench test, two extra checks** (compile-tested only so far): the Opta serving **3 Modbus clients at once** (5-min idle drop; a 4th connection replaces the idlest), and the new **input registers 17-24** (fan and fog reason codes, timers).
- **Farm management plan facts** (NT food registration rules and fees, Open Food Network fees, label durability) came from search summaries only. Check them at the source before acting.

**Traps when changing the program:**
- Change the FarmLogic C++ **and** the room model's reference controller (`tools/model/climate_sim.js`) together: `closed_loop.js` and `test_program.js` compare every 5-min sample and every alarm **exactly**.
- Then run `firmware/wasm/build.sh` and **commit `tools/live/farm_program.js`**. CI rebuilds it with pinned clang 18 (ubuntu-24.04) and fails on any byte difference.
- Adding or renaming a fan/fog reason, alarm or parameter breaks `tools/live/test_logic_view.js`: update FAN, FOG, LADDER, ALARM_GROUPS and ALARM_RULE in `tools/live/logic_view.js`, and the reason-code lists for registers 17/18 in [opta_program.md](./opta_program.md). Numbers in the logic view come from `params()` automatically.
- The flow model's default demand is **30 kg/week** (first year); `test_flow` and `test_link` pin 50 for the full-capacity checks.
- The website deploy (`site.yml`) runs quick tests first: **a red test blocks publishing.**
