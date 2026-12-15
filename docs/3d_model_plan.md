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

- Rooms are freestanding inside a building; neither touches a brick wall. The pre-con room shares one wall with the fruiting room.
- Pre-con room is 2.0 m high.
- Cooling outdoor unit on a brick wall about 3 m from the pre-con room.
- Pre-con door is smaller than the fruiting room door; both swing outwards.
- 5 racks on wheels, 4 shelves each, about 1.6 m high, 1.8 m long, 0.4 m deep.
- Exhaust leaves near the fruiting room door and runs about 2 m to an outside brick wall.
- Controller inside the pre-con room or on its outside wall.

## Still needed (owner will provide drawings)

1. Plan drawing with both rooms, the surrounding brick walls and their distances.
2. Which side of each room the doors are on.
3. Which way the 2.95 m and 3.15 m sides of the fruiting room run, and which of the pre-con room's 2 m sides is the shared wall.
4. Rack arrangement and aisle widths.
5. Where fresh air will be taken in from outside.
6. Photos of the fruiting room and the site of the pre-con room.

Anything not confirmed stays flagged `"assumed": true` in `layout.json` and can be shown highlighted in the model.
