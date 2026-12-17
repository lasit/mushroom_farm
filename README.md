# Mushroom Farm

Small-scale gourmet mushroom operation in Darwin, Australia.

- **Scale**: 20-50kg/week (starting at 5kg/week)
- **Varieties**: Oyster, Pink Oyster, Lion's Mane
- **Model**: Direct-to-consumer, farm pickup only
- **Philosophy**: Small Giants - intentionally small, excellence over growth

## Documentation

| Document | Description |
|----------|-------------|
| [Project Overview](./docs/PROJECT_OVERVIEW.md) | Vision, strategy, infrastructure status, and business plan |
| [Production Planning](./docs/production_planning.md) | Varieties, grow schedules, yields, and substrate recipes |
| [Automation System](./docs/automation_system.md) | Siemens LOGO! 9 controller (I/O map), sensors, wiring, humidity/climate control, and BOM |
| [Control Sequences](./docs/control_sequences.md) | What every fan, the fog and the lights do, and when: setpoints, priorities, every scenario, alarms, simulation results and commissioning tests. The LOGO! 9 programming spec ([open online](https://claude.ai/artifact/TXciDb3jCuFxeZu5H7r9va)) |
| [3D Climate System Model](./tools/model/index.html) | Interactive 3D model of both rooms in the garage, with live simulation ([open online](https://claude.ai/artifact/4jusGtUka5Hrqz9vWXPjuf)) |
| [3D Model Plan](./docs/3d_model_plan.md) | Plan, open questions and layout data for the interactive 3D model |
| [Cooling & Ventilation Design](./docs/cooling_ventilation_design.md) | One mode, fresh air only: CO₂ sets the airflow, the pre-con room is held at 12-14 °C, fan plan, bag heat, sizing, and how the numbers were checked |
| [Cooling Unit Contractor Brief](./docs/cooling_unit_contractor_brief.md) | What to quote: 3.5 kW inverter split + CoolBot holding the pre-con room at 12-14 °C, builder notes, questions for installers |
| [Build Order Checklist](./docs/build_order_checklist.md) | The whole build in order, from quotes to the first crop, with who does each step |
| [Holes to Cut](./docs/wall_holes_for_builder.md) | All 14 holes in the pre-con room, fruiting room and brick walls: size, position, who cuts, sealing |
| [Wall Holes: Method](./docs/sop_wall_holes_method.md) | How to mark, cut, fix, seal, insulate and test every hole, with a sign-off sheet |
| [Shopping List](./docs/shopping_list.md) | Every item with where to buy it, prices, and a by-shop summary |
| [Ordering Plan](./docs/ordering_plan.md) | What to order from interstate, who sells it, what to ask, lead times, and the bench test on arrival |
| [Fog and Filter Options](./docs/fog_and_filter_options.md) | Why high-pressure fog (vs ultrasonic, centrifugal, steam), and the HEPA-ready intake filter upgrade path |
| [Controller Options](./docs/controller_options.md) | Why the LOGO! 9 (vs Innotech's partner-programmed Omni C-Zero): rule-by-rule check, parts and cost |
| [LOGO! 9 Program Guide](./docs/logo9_program_guide.md) | Step-by-step build of the controller program in Soft Comfort V9: every block, gain, offset and threshold, with simulator tests for each stage |
| [Services Layout](./docs/services_layout.md) | Where every cable, pipe and duct runs, room by room; compressed air and exhaust routes |
| [Farm Drawings (PDF)](./docs/drawings/farm_drawings.pdf) | FreeCAD drawings: site plan, pre-con room, fruiting room, services (A3). [How to regenerate](./tools/freecad/README.md) |

## Tools

| File | Description |
|------|-------------|
| [Mushroom Calculator](./tools/mushroom_calculator.xlsx) | Production and yield calculator spreadsheet |
| [Climate System Animation](./tools/climate_system_animation.html) | Interactive 2D animation of the pre-con and fruiting room airflow, cooling, fog and CO2 control (open in a browser) |
| [Scenario Simulations](./tools/scenarios.html) | Dashboard: pick a scenario (door left open, split fails, blackout, sensor faults...), season and variety, and see temperature, CO₂, RH, fans and power over the day ([open online](https://claude.ai/artifact/4DWQreKqJ6vDNRfiRmhAUb)) |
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
