# Mushroom Farm

Small-scale gourmet mushroom operation in Darwin, Australia.

- **Scale**: 20-50kg/week (starting at about 10kg/week, up to ~30 in the first year, 50 later)
- **Varieties**: Oyster, Pink Oyster, Lion's Mane
- **Model**: Direct-to-consumer, farm pickup only
- **Philosophy**: Small Giants - intentionally small, excellence over growth

## Documentation

**Everything in one place:** the [farm hub website](https://lasit.github.io/mushroom_farm/) puts every page below, the drawings, the emails and the 3D model behind one link, with search. It rebuilds itself on every change to `main` ([how](./tools/site/README.md)).

### Start here
| Document | Description |
|----------|-------------|
| [Project Status](./docs/project_status.md) | **Waypoint, 18 Dec 2026:** where the project stands, decisions made, what's next, and how to carry on in one Claude session from any account |
| [Project Overview](./docs/PROJECT_OVERVIEW.md) | Vision, strategy, infrastructure status, and business plan |
| [Build Order Checklist](./docs/build_order_checklist.md) | The whole build in order, from quotes to the first crop, with who does each step |
| [Open Questions](./docs/open_questions.md) | **Everything still to ask, decide or measure**: supplier questions, decisions, site checks |

### Growing and production
| Document | Description |
|----------|-------------|
| [Farm Management Plan](./docs/farm_management_plan.md) | Records and software for a one-person farm: track by rack (each bag by its position), what to keep from the first inoculation, Home Assistant for reminders and alarms, Open Food Network for pre-orders, NT food registration, what to buy and when |
| [Production Model](./docs/production_model.md) | The whole flow, liquid culture to kg a week, joined to the room climate: what limits you, your hours, materials to buy, the room through the year; every number a parameter |
| [Production Flow Simulator](./tools/flow/index.html) | Change any parameter (bags, racks, steaming, hours, yields, prices) and see kg per week, the bottleneck, your hours, a week calendar and the monthly shopping list |
| [Bag Heat Test](./docs/sop_bag_heat_test.md) | 15-minute sealed-box test of a grow bag's CO₂ and heat at each stage, and how the result goes into the simulator |
| [Production Planning](./docs/production_planning.md) | Varieties, grow schedules and substrate recipes (production numbers: see the Production Model) |

### Running the farm
| Document | Description |
|----------|-------------|
| [Contingency Plan](./docs/contingency_plan.md) | **If this happens, do this:** cooling, fans, fog, power, water, sensors or controller failed; how long you have, and what to do first |
| [Spare Parts](./docs/spare_parts.md) | What to keep on the shelf, how many, what each part covers, and what it costs |
| [Fan and Flap Bench Test](./docs/sop_fan_flap_bench_test.md) | Before ordering the rest or cutting a hole: test one real fan and one real flap |
| [Routine Checks and Maintenance](./docs/sop_routine_checks.md) | Daily, weekly, monthly and yearly jobs, with how to do them, and the growing procedures still to write |

### The rooms
| Document | Description |
|----------|-------------|
| [Cooling & Ventilation Design](./docs/cooling_ventilation_design.md) | One mode, fresh air only: CO₂ sets the airflow, the pre-con room is held at 12-14 °C, fan plan, bag heat, sizing |
| [Fog and Filter Options](./docs/fog_and_filter_options.md) | Fog types, quotes received, the compressor, and the HEPA-ready intake filter |
| [Exhaust Filter](./docs/exhaust_filter.md) | Keeping spores away from the outdoor area: the idea, why it sits in the shed, and what is still to settle |
| [Automation System](./docs/automation_system.md) | Arduino Opta RS485 controller (I/O map), sensors, wiring, power distribution, humidity/climate control, and BOM |
| [Services Layout](./docs/services_layout.md) | All trades: where every cable, pipe and duct runs, room by room |
| [Farm Drawings (PDF)](./docs/drawings/farm_drawings.pdf) | All trades: site plan, pre-con room, fruiting room, services (A3). [How to regenerate](./tools/freecad/README.md) |
| [Filter Box and Exhaust Drawings (PDF)](./docs/drawings/filter_box_and_exhaust.pdf) | Sheet-metal supplier: 2D and 3D of the intake filter box and the exhaust louvre (A3, draft for pricing). Made by `tools/filter_box_drawings.py` |
| [Filter Boxes Overview (PDF)](./docs/drawings/filter_boxes_overview.pdf) | Filter suppliers: how the air moves, the space for the intake box, and the exhaust filter idea (A3). Made by `tools/filter_boxes_overview.py` |
| [3D Climate System Model](./tools/model/index.html) | Interactive 3D model of both rooms in the garage, with live simulation |
| [Climate System Animation](./tools/climate_system_animation.html) | Interactive 2D animation of the pre-con and fruiting room airflow, cooling, fog and CO2 control (open in a browser) |
| [3D Layout Data](./tools/model/layout.json) | Room and component positions in metres, air paths and I/O mapping for the 3D model |

### The controller
| Document | Description |
|----------|-------------|
| [Control Sequences](./docs/control_sequences.md) | What every fan, the fog and the lights do, and when: setpoints, priorities, scenarios, alarms, commissioning tests. The source of truth for the rules |
| [Opta Program](./docs/opta_program.md) | The fruiting-room program: where the code is, how it is tested (rule tests, 92-run closed-loop simulation: 23 scenarios × wet/dry × oyster/lion's mane, Opta build), uploading, and the Home Assistant register map |
| [Live Farm Simulator](./tools/live/index.html) | Play the room with the real program in charge: open doors, kill fans, cut the power, break sensors; record a run and export it as a test |
| [Live Farm Simulator: How It Works](./docs/live_simulator.md) | The real Opta program (C++ compiled to WebAssembly) running the room in your browser: switches for every fault, live curves, what the Opta sees, a live logic view of every rule (which one is in charge, and why), scenarios that become tests |
| [Scenario Simulations](./tools/scenarios.html) | Dashboard: pick a scenario (door left open, split fails, blackout, sensor faults...), season and variety, and see temperature, CO₂, RH, fans and power over the day |
| [Opta Control System](./docs/opta_system.md) | Both Opta controllers (fruiting room now, pasteurisation later): every expansion module, screens, more I/O, extras, simulation and testing |
| [Why the Opta](./docs/controller_ai_options.md) | About 20 controllers compared for a program an AI writes and tests as text, testing, and a learning AI agent |

### Contractors
| Document | Who it's for |
|----------|--------------|
| [Contractor Packs](./docs/contractor_packs.md) | **Who gets what**: which brief and drawings to send each trade, and when |
| [Holes to Cut](./docs/wall_holes_for_builder.md) | Builder and core driller: all 16 holes (14 without the AKIMist), size, position, who cuts |
| [Wall Holes: Method](./docs/sop_wall_holes_method.md) | Builder: how to mark, cut, fix, seal, insulate and test every hole, with a sign-off sheet |
| [Cooling Unit Contractor Brief](./docs/cooling_unit_contractor_brief.md) | Split installer: 3.5 kW inverter split + CoolBot, questions to answer |
| [Electrician Brief](./docs/electrician_brief.md) | Electrician: farm sub-board, circuits, controller box, cabling, overrides |
| [Plumber Brief](./docs/plumber_brief.md) | Plumber (or owner): mains feed to the tank, tray drain |

### Buying
| Document | Description |
|----------|-------------|
| [Shopping List](./docs/shopping_list.md) | Every item with where to buy it, prices, and a by-shop summary |
| [Ordering Plan](./docs/ordering_plan.md) | What to order from interstate, who sells it, what to ask, lead times, and the bench test on arrival |
| [Emails](./docs/emails/) | Quote requests and replies (copy-ready HTML) |

### Archive (old plans, for reference)
| Document | Description |
|----------|-------------|
| [LOGO! 9 Program Guide](./docs/logo9_program_guide.md) | Archived. The rules as first built in the LOGO! simulator. Replaced by the [Opta program](./docs/opta_program.md) |
| [Controller Options (LOGO!/Innotech)](./docs/controller_options.md) | Archived. The earlier LOGO! 9 vs Innotech Omni C-Zero comparison. Replaced by [Why the Opta](./docs/controller_ai_options.md) |
| [3D Model Plan](./docs/3d_model_plan.md) | Archived. The plan for building the 3D model, now built |
| [Innotech Enquiry (email)](./docs/emails/innotech_enquiry.html) | Archived. The first controller enquiry, before the Opta |
| [Mushroom Calculator](./tools/mushroom_calculator.xlsx) | Archived. The old production and yield spreadsheet. Replaced by the [production flow simulator](./tools/flow/index.html) |
| [Scripts](./tools/scripts/) | Archived. Python helpers for the old spreadsheet |

## Structure

```
mushroom_farm/
├── docs/               # Every page of the farm hub (designs, briefs, SOPs, buying)
│   ├── drawings/       # Contractor drawings (SVG sheets and the A3 PDF)
│   └── emails/         # Quote requests and replies (HTML)
├── firmware/           # The Opta program (C++), its rule tests and the closed-loop simulation
├── tools/              # Simulators, 3D model, drawing scripts and the hub builder
│   ├── model/          # 3D model and climate simulation
│   ├── flow/           # Production flow simulator
│   ├── live/           # Live farm simulator (the real program in the browser)
│   ├── freecad/        # Drawing generator
│   └── site/           # Builds the farm hub website
├── sops/               # Empty for now: the SOPs live in docs/ (e.g. sop_bag_heat_test.md)
└── media/              # Site photos and sketches
```
