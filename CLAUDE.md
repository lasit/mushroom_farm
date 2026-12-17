# Mushroom Farm - Claude Project Context

## Project Summary

Small-scale gourmet mushroom farm in Darwin, Australia. Owner-operated, direct-to-consumer sales model, 20-50kg/week target capacity.

## Key Context

- **Location**: Darwin, NT, Australia (tropical climate - hot, humid)
- **Scale**: Small Giants philosophy - intentionally small, not growth-obsessed
- **Operator**: Solo operation, designed for one-person workflow
- **Sales**: Farm pickup only, no markets/restaurants/wholesale

## Infrastructure

- 3m x 3m climate-controlled fruiting room (temp, humidity, CO2)
- Full lab setup for spawn/substrate work
- Sterilization and pasteurization equipment

## Primary Varieties

- Oyster mushrooms (heat tolerant)
- Pink oyster (excellent for Darwin climate)
- Lion's mane (requires cooling - higher operational cost)

## Working Style

- Owner is learning/building iteratively
- Uses Claude for SOPs, documentation, planning
- Video documentation of processes for training (human or future automation)

## Related Projects

Owner also building a **reloading app** for long-range shooting community - separate project, but same person. Barbell strategy: digital + physical ventures.

## Git Workflow

- **Always merge into `main` when a change is finished.** The owner has given standing permission: after committing and pushing the working branch, open a pull request and merge it into `main` without asking each time.

## Farm Hub (everything in one place)

- The owner reads the project through one artifact: **"Mushroom farm: everything in one place"**, slug `8253e44e-4300-4a58-afd7-e3360c94d7d6` (https://claude.ai/artifact/H6RGRahzUnuDgWSwgagzi1).
- **After any change to `docs/`, `docs/drawings/`, `docs/emails/`, `tools/model/`, `tools/scenarios.html`, `tools/climate_system_animation.html` or `README.md`**: rebuild with `cd tools/site && npm install && node build_site.js`, then update the hub artifact with every changed file from `build/site/` (or all of them). Do this without asking, as part of finishing the change, alongside the merge into `main`.
- A new doc appears in the hub only if it is listed in the README tables (otherwise it lands under "Other notes").
- Don't create separate single-page artifacts for docs; link into the hub instead (e.g. `...H6RGRahzUnuDgWSwgagzi1#electrician-brief`).
- See `tools/site/README.md`.
