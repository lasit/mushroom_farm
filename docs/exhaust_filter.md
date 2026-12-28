# Exhaust Filter

*29 Dec 2026. The owner wants a filter on the exhaust air. **The exact design is not decided:** it waits for a filter supplier's advice and a measurement on site. Until then the other plans still show the exhaust without a filter.*

Drawings: [filter boxes overview (PDF)](./drawings/filter_boxes_overview.pdf), sheet 1 (where it sits) and sheet 4 (the exhaust box).

> **Don't cut the exhaust hole F1 in the fruiting room wall yet.** This design would move it from 1750 mm high to near the floor.

## Why

The exhaust blows out near an outdoor area that people use. Until now the only thing at the outlet was a bird mesh, which stops no spores. Oyster spores irritate the lungs.

Harvesting early is still the best protection. With early harvests the spore load should be light most of the time. A late harvest or a missed cluster can release a lot, so the filter is a safety net for those days.

## The idea

```
Fruiting room, near the floor (coarse washable screen)
  → through the wall, low, into the side of the filter box
  → filter box in the shed: washable G4, then F7
  → 150 mm riser, outside the room → about 2.1 m high
  → exhaust EC fan → backdraft flap → B1 → outside
```

| Choice | Why |
|---|---|
| In the shed, not inside the fruiting room | At 90 % humidity all day, a filter can go mouldy. The warm shed heats a bare metal box, which dries the air a little: an estimated 65-85 % at the usual 30-60 m³/h. It does not help when the shed is cool, and helps little at full airflow |
| Before the fan | The box is under suction: a leak pulls shed air in and lets no spores out. The fan, flap and duct stay cleaner |
| Not at the outside wall | High up, in the rain, and the fan and duct would already be dirty |
| G4, then F7 | A washable filter alone lets too many spores through. F7 catches most of them ([filter grades](./fog_and_filter_options.md#filter-grades)), not all |
| On the floor, against the fruiting room's right-hand outside wall, near the front corner | The best place found so far. There is not enough height under the joists for a box beside the fan |

**The fan:** the exhaust fan has pressure to spare on paper (about 85 Pa needed at 250 m³/h without a filter). Calculate it again when the filters are chosen.

## What to watch

- **A blocked filter** cuts the exhaust. The room gets warmer, CO₂ rises, and the room can lose its slight negative pressure. The box needs pressure test points and a dirty-filter gauge.
- **Water.** Air and fog can leave water in the box: it may need a drain, a droplet catcher and a material that doesn't rust. In the wet season, at full airflow, the box may also sweat on the outside.
- **Insulation.** The plan insulates the exhaust duct because it carries cool, wet air. The box is the exception in this idea, because the shed's heat is what dries the air.
- **Changing it:** wear a P2 mask, and bag the old filter straight away.

## To settle

| ☐ | What | Who |
|---|---|---|
| ☐ | Is this the right way, or is there a better one? Do G4 and F7 cope with the humidity? Drain, insulation, droplet catcher? Smallest box for 250 m³/h? Could it be the same box and filters as the intake? | AES Environmental, asked 29 Dec 2026 |
| ☐ | Free space on the floor between the steel prop and the fruiting room's front corner (about 1 m on the plan), keeping the way past it clear for the racks | On site |
| ☐ | How far the outdoor area is from the exhaust outlet B1, and on which side. B1 isn't cored yet, so it can still move | Owner |
| ☐ | How to see that the filter is dirty: a simple gauge, or an alarm in the controller. For an alarm, change the [control sequences](./control_sequences.md) first | After the filter is chosen |

## When it is decided, update

The [holes to cut](./wall_holes_for_builder.md) (F1) and the wall diagram, the [services layout](./services_layout.md), the [automation system](./automation_system.md) (fan pressure, budget), `tools/model/layout.json` and the farm drawings, the [build order](./build_order_checklist.md), the [shopping list](./shopping_list.md), the [spare parts](./spare_parts.md) and the [routine checks](./sop_routine_checks.md).
