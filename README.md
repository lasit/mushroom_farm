# Mushroom Farm

Small-scale gourmet mushroom operation in Darwin, Australia.

- **Scale**: 20-50kg/week (starting at 5kg/week)
- **Varieties**: Oyster, Pink Oyster, Lion's Mane
- **Model**: Direct-to-consumer, farm pickup only
- **Philosophy**: Small Giants - intentionally small, excellence over growth

## Documentation

**Everything in one place:** the [farm hub website](https://lasit.github.io/mushroom_farm/) puts every page below, the drawings, the emails and the 3D model behind one link, with search. It rebuilds itself on every change to `main` ([how](./tools/site/README.md)).

### Start here
| Document | Description |
|----------|-------------|
| [Project Overview](./docs/PROJECT_OVERVIEW.md) | Vision, strategy, infrastructure status, and business plan |
| [Build Order Checklist](./docs/build_order_checklist.md) | The whole build in order, from quotes to the first crop, with who does each step |
| [Open Questions](./docs/open_questions.md) | **Everything still to ask, decide or measure**: supplier questions, decisions, site checks |
| [Contractor Packs](./docs/contractor_packs.md) | **Who gets what**: which brief and drawings to send each trade, and when |

### For contractors
| Document | Who it's for |
|----------|--------------|
| [Holes to Cut](./docs/wall_holes_for_builder.md) | Builder and core driller: all 16 holes (14 without the AKIMist), size, position, who cuts |
| [Wall Holes: Method](./docs/sop_wall_holes_method.md) | Builder: how to mark, cut, fix, seal, insulate and test every hole, with a sign-off sheet |
| [Cooling Unit Contractor Brief](./docs/cooling_unit_contractor_brief.md) | Split installer: 3.5 kW inverter split + CoolBot, questions to answer |
| [Electrician Brief](./docs/electrician_brief.md) | Electrician: farm sub-board, circuits, controller box, cabling, overrides |
| [Plumber Brief](./docs/plumber_brief.md) | Plumber (or owner): mains feed to the tank, tray drain |
| [Services Layout](./docs/services_layout.md) | All trades: where every cable, pipe and duct runs, room by room |
| [Farm Drawings (PDF)](./docs/drawings/farm_drawings.pdf) | All trades: site plan, pre-con room, fruiting room, services (A3). [How to regenerate](./tools/freecad/README.md) |

### Design
| Document | Description |
|----------|-------------|
| [Cooling & Ventilation Design](./docs/cooling_ventilation_design.md) | One mode, fresh air only: CO₂ sets the airflow, the pre-con room is held at 12-14 °C, fan plan, bag heat, sizing |
| [Automation System](./docs/automation_system.md) | Arduino Opta RS485 controller (I/O map), sensors, wiring, power distribution, humidity/climate control, and BOM |
| [Fog and Filter Options](./docs/fog_and_filter_options.md) | Fog types, quotes received, the compressor, and the HEPA-ready intake filter |
| [Controller Options (earlier)](./docs/controller_options.md) | The earlier LOGO! 9 decision (vs Innotech's Omni C-Zero): rule-by-rule check, parts and cost. Superseded by the Opta |
| [Controller Options for AI-Written Code](./docs/controller_ai_options.md) | Why the Arduino Opta: about 20 controllers compared for a program an AI writes and tests as text, testing, and a learning AI agent |
| [3D Climate System Model](./tools/model/index.html) | Interactive 3D model of both rooms in the garage, with live simulation |
| [3D Model Plan](./docs/3d_model_plan.md) | Plan, open questions and layout data for the 3D model |

### Controller program
| Document | Description |
|----------|-------------|
| [Opta Control System](./docs/opta_system.md) | Both Opta controllers (fruiting room now, pasteurisation later): every expansion module, screens, more I/O, extras, simulation and testing |
| [Live Farm Simulator](./docs/live_simulator.md) | The real Opta program (C++ compiled to WebAssembly) running the room in your browser: switches for every fault, live curves, what the Opta sees, scenarios that become tests |
| [Opta Program](./docs/opta_program.md) | The fruiting-room program: where the code is, how it is tested (rule tests, 88-run closed-loop simulation, Opta build), uploading, and the Home Assistant register map |
| [Control Sequences](./docs/control_sequences.md) | What every fan, the fog and the lights do, and when: setpoints, priorities, scenarios, alarms, commissioning tests |
| [LOGO! 9 Program Guide](./docs/logo9_program_guide.md) | Reference only: the rules as built and tested stage by stage in the LOGO! simulator (stages 1-6), before the move to the Opta |

### Buying
| Document | Description |
|----------|-------------|
| [Shopping List](./docs/shopping_list.md) | Every item with where to buy it, prices, and a by-shop summary |
| [Ordering Plan](./docs/ordering_plan.md) | What to order from interstate, who sells it, what to ask, lead times, and the bench test on arrival |
| [Emails](./docs/emails/) | Quote requests and replies (copy-ready HTML) |

### Growing
| Document | Description |
|----------|-------------|
| [Production Model](./docs/production_model.md) | The whole flow, liquid culture to kg a week, joined to the room climate: what limits you, your hours, materials to buy, the room through the year; every number a parameter |
| [Bag Heat Test](./docs/sop_bag_heat_test.md) | 15-minute sealed-box test of a grow bag's CO₂ and heat at each stage, and how the result goes into the simulator |
| [Production Planning](./docs/production_planning.md) | Varieties, grow schedules, yields, and substrate recipes |

## Tools

| File | Description |
|------|-------------|
| [Mushroom Calculator](./tools/mushroom_calculator.xlsx) | Production and yield calculator spreadsheet |
| [Climate System Animation](./tools/climate_system_animation.html) | Interactive 2D animation of the pre-con and fruiting room airflow, cooling, fog and CO2 control (open in a browser) |
| [Live Farm Simulator](./tools/live/index.html) | Play the room with the real program in charge: open doors, kill fans, cut the power, break sensors; record a run and export it as a test |
| [Production Flow Simulator](./tools/flow/index.html) | Change any parameter (bags, racks, steaming, hours, yields, prices) and see kg per week, the bottleneck, your hours, a week calendar and the monthly shopping list |
| [Scenario Simulations](./tools/scenarios.html) | Dashboard: pick a scenario (door left open, split fails, blackout, sensor faults...), season and variety, and see temperature, CO₂, RH, fans and power over the day |
| [3D Layout Data](./tools/model/layout.json) | Room and component positions in metres, air paths and I/O mapping for the 3D model |
| [Scripts](./tools/scripts/) | Python helper scripts for calculations and scenarios |

## Structure

```
mushroom_farm/
├── docs/               # All project documentation
│   ├── PROJECT_OVERVIEW.md
│   ├── production_planning.md
│   └── automation_system.md
├── tools/              # Calculators and helper scripts
│   ├── mushroom_calculator.xlsx
│   └── scripts/
├── sops/               # Standard Operating Procedures (coming soon)
└── media/              # Photos and videos (coming soon)
```
