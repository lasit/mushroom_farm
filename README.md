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
| [Automation System](./docs/automation_system.md) | Omni C20 controller, sensors, wiring, humidity/climate control, and BOM |

## Tools

| File | Description |
|------|-------------|
| [Mushroom Calculator](./tools/mushroom_calculator.xlsx) | Production and yield calculator spreadsheet |
| [Climate System Animation](./tools/climate_system_animation.html) | Interactive 2D animation of the pre-con and fruiting room airflow, cooling, fog and CO2 control (open in a browser) |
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
