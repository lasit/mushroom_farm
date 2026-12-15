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

1. Fresh-air intake: with no outside wall behind the pre-con room, assumed ducted about 3 m beside the copper pipes to a hood on the right-hand brick wall, at least 1 m from the outdoor unit's hot-air outlet.
2. Clearance between the room tops and the mezzanine joists (decides whether ducts and cables can run over the rooms or must run along the walls).
3. Exact positions of the steel prop beside the fruiting room's right wall and of the parked car, so the pre-con door can swing clear.
4. What is behind the fruiting room's back wall.

Anything not confirmed stays flagged `"assumed": true` in `layout.json` and can be shown highlighted in the model.
