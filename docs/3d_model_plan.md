# 3D Model Plan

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
| Simulation model (CO2, temperature, humidity, fans, cooling, fog, doors, faults) | `tools/climate_system_animation.html` | Done in the 2D page; to be extracted into a shared module |
| Control logic and I/O | `docs/automation_system.md` | Done |

**Coordinates** (metres): origin at the pre-con room's inside floor corner, at its outer wall (opposite the shared wall) and its front wall. x runs left to right as in the 2D section, y is up, z runs front to back.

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

## Build steps

1. Extract the simulation from the 2D page into `climate_sim.js`, and switch the 2D page to use it (one model, two views).
2. Build static geometry from `layout.json`: rooms, walls, doors, ducts, components. Check proportions against photos.
3. Add camera views, cutaway and labels.
4. Add particles, water, fans spinning and damper movement, driven by the simulation.
5. Add the controller panel and the same controls as the 2D page.
6. Publish as a multi-file artifact.

## Confirmed so far (Dec 2026)

- Plan sketch: `media/site_plan_sketch_2026-12.jpg` (not to scale). Coordinates in `layout.json` v3 follow it.
- Rooms are freestanding inside a brick building with roller doors in the front and right-hand walls. Lab and incubation room on the left; pasteurisation outside at the front.
- Fruiting room in the middle; pre-con room to its right along the back. The pre-con room's 1 m end is the shared wall; it is 2 m long and 2 m high.
- AC outdoor unit on the right-hand brick wall, about 3 m from the pre-con room; pipes run along the back wall.
- Both doors face the front and swing outwards; the pre-con door is the smaller one.
- Exhaust low near the floor on the fruiting room's right wall by the door, ducted about 2 m to the front brick wall.
- 5 racks on wheels, 4 shelves each, about 1.6 m high, 1.8 m long, 0.4 m deep.
- Controller on the pre-con room's outside wall.

## Still to confirm

1. What the small squares in the sketch are: the one in the middle of the fruiting room (assumed floor drain) and the one at the far end of the pre-con room (assumed evaporator).
2. How far the back brick wall is from the rooms, and whether fresh air can come in through it behind the pre-con room.
3. Rack arrangement and aisle widths (assumed rows front-to-back with the door zone clear).
4. Which way the 2.95 m and 3.15 m sides of the fruiting room run (assumed 2.95 m across, 3.15 m front to back).
5. Photos of the fruiting room and the site of the pre-con room.

Anything not confirmed stays flagged `"assumed": true` in `layout.json` and can be shown highlighted in the model.
