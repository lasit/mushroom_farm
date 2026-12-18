# 3D Model Plan

> **Archived (Dec 2026). The model is built: open the [3D model](../tools/model/index.html).** Its layout data is in `tools/model/layout.json`. The one item still to confirm (the steel prop) is now in [open questions](./open_questions.md#6-on-site). This page is kept as the record of how the model was planned.

Plan for an interactive 3D artifact of the pre-conditioning room and fruiting room, building on the 2D animation (`tools/climate_system_animation.html`).

## Goal

A model you can orbit around, zoom into and cut open, showing every component in its real position, with the same moving air, water and controller behaviour as the 2D version. Uses:
- Checking physical layout before the pre-con room is built (what fits where, door swing, access to the tank and filters)
- Explaining the system to the builder, refrigeration tech and electrician
- Training material alongside the video SOPs

## What's ready

| Item | File | Status |
|------|------|--------|
| Layout: room sizes, component positions and sizes, ducts, pipes, cables, I/O mapping, colours | `tools/model/layout.json` | Done, many positions **assumed** (flagged in the file) |
| Simulation model (CO2, temperature, humidity, fans, cooling, fog, doors, faults) | `tools/model/climate_sim.js` | Done; extracted from the 2D page (the 2D page still has its own copy) |
| 3D model page | `tools/model/index.html` + `scene.js` | **Built (Dec 2026, v1)**. Viewable in the farm hub: https://lasit.github.io/mushroom_farm/#model-3d |
| Control logic and I/O | `docs/automation_system.md` | Done |

**Coordinates** (metres): origin at the fruiting room's inside back-left floor corner. x runs left to right (lab → fruiting room → pre-con room → right-hand brick wall), y is up, z runs back to front.

## Approach

- **Library:** three.js, pinned to an exact version and loaded from jsDelivr (allowed in artifacts). OrbitControls for rotate, zoom and pan, with touch support for phones.
- **One file per job:**
  - `index.html`: page, controls, readouts (same controller view as the 2D page)
  - `climate_sim.js`: the simulation, extracted from the 2D page so both versions share it
  - `layout.json`: geometry, read at load
  - `scene.js`: builds the 3D scene from `layout.json`
- **Geometry from data:** each component type (box, cylinder, fan, damper, tube, rack set, nozzle set, sensor) has one builder function. Moving a component means editing `layout.json`, not code.
- **Cutaway walls:** walls facing the camera fade to transparent automatically, plus buttons to hide the ceiling and the front walls.
- **Air:** instanced particles following the `air_paths` through the 3D duct centrelines, coloured by temperature as in 2D.
- **Water:** droplets along the fog line and condensate line, fog puffs at the nozzles.
- **Labels:** HTML labels pinned to components, shown on hover or tap, with the I/O point (for example "UO05 · fog pump · on").
- **Views:** presets for Overview, Pre-con room, Fruiting room, Outside wall, and Controller wiring (shows the cable tray and lights up the wire for each point).
- **Performance:** must run on a phone. Low-poly shapes, a single instanced mesh for particles, no shadows by default.

## Status (v1, Dec 2026)

Built: rooms, walls and doors (animated), brick walls with roller door openings, mezzanine beams and steel prop, lab and incubation outline, every component and line from `layout.json`, racks with bags, air particles coloured by temperature, fog mist, water in the fog and condensate lines, spinning fans, dampers, evaporator coil glow, alarm beacon, controller wiring with signal pulses, camera views, tap-to-identify, labels, assumed-position outlines, and the same controls and readouts as the 2D page.

To run it locally, serve `tools/model/` with any static web server (for example `python3 -m http.server` in that folder) and open `index.html`: it loads `layout.json` with fetch, which browsers block from `file://`.

Next ideas: switch the 2D page to `climate_sim.js`; lights (UO04/UO07); measure and correct the remaining positions in `layout.json`.

## Build steps (original plan)

1. Extract the simulation from the 2D page into `climate_sim.js`, and switch the 2D page to use it (one model, two views).
2. Build static geometry from `layout.json`: rooms, walls, doors, ducts, components. Check proportions against photos.
3. Add camera views, cutaway and labels.
4. Add particles, water, fans spinning and damper movement, driven by the simulation.
5. Add the controller panel and the same controls as the 2D page.
6. Publish as a multi-file artifact.

## Confirmed so far (Dec 2026)

- Plan sketch: `media/site_plan_sketch_2026-12.jpg` (not to scale). Site photos: `media/site_photos_2026-12/`. Coordinates in `layout.json` v4 follow both.
- Rooms are freestanding inside a brick building (a garage under a steel mezzanine) with roller doors in the front and right-hand walls. Pasteurisation outside at the front.
- Lab and incubation are one room on the left, separated by a curtain. Split AC on the lab side; incubation needs no climate control.
- Fruiting room (built): modelled as 3.0 × 3.0 m, 1.95 m inside. Door on the front face, slightly left of centre, hinged on its right and swinging out to the right. Floor drain near the centre. The top of the room sits just under the mezzanine steel joists.
- Pre-con room (not built): to the right of the fruiting room along the back. Its 1 m end is the shared wall; it is 2 m long and 2 m high. It goes in the car bay where the grey cabinets stand now, so they must be moved. Evaporator on its far end wall.
- No brick wall behind the pre-con room. The line along the back in the sketch is the copper pipe run to the outdoor unit on the right-hand brick wall, about 3 m away.
- Both doors face the front and swing outwards; the pre-con door is the smaller one.
- Exhaust low near the floor on the fruiting room's right wall near the front, ducted about 2 m to the front brick wall.
- Racks: start with 4 on wheels, 2 on the left and 2 on the right, running front to back, with a centre aisle. 4 shelves each, about 1.6 m high, 1.8 m long, 0.4 m deep.
- Air sock above the centre aisle, blowing across the racks on both sides.
- Controller on the pre-con room's outside wall.

## Still to confirm

Moved to [open questions §6](./open_questions.md#6-on-site): the exact position of the steel prop (the adjustable pole holding up the mezzanine beam) beside the fruiting room's right wall.

Also confirmed: fresh-air intake on the right-hand brick wall; about 20 cm between the room tops and the mezzanine joists; about 30 cm gap behind the rooms, then the neighbour.

Anything not confirmed stays flagged `"assumed": true` in `layout.json` and can be shown highlighted in the model.
