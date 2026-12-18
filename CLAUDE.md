# Mushroom Farm - Claude Project Context

## Start here (new session or new account)

- **Read [docs/project_status.md](docs/project_status.md) first**: where the project stands, the decisions made, what's next, and the rules below. Then [docs/open_questions.md](docs/open_questions.md), the live to-do list.
- Work in **one session at a time** on this repo. Since Dec 2026 the work is no longer split between parallel sessions.
- Before changing the controller program, read the traps in docs/project_status.md §7.
- **Controller program:** after any change to `firmware/lib/FarmLogic`, run `firmware/wasm/build.sh` (needs clang and lld), or CI's fingerprint check fails. Change `docs/control_sequences.md` first, then the program, its test and `tools/model/climate_sim.js`.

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

- The owner reads the project through one website: **https://lasit.github.io/mushroom_farm/** (GitHub Pages).
- It is rebuilt and deployed **automatically** by `.github/workflows/site.yml` on every push to `main` (it runs `tools/site/build_site.js`). Nothing to do by hand: finishing a change = merge into `main`.
- After a merge, check the run went green: `gh api "repos/lasit/mushroom_farm/actions/runs?branch=main&per_page=3" --jq '.workflow_runs[] | {name, status, conclusion}'`.
- A new doc appears in the site's menu only if it is listed in the README tables (otherwise it lands under "Other notes").
- The repo and the site are **public**: no personal details (owner's address, phone, email) in any file.
- Don't create Claude artifacts for docs; link into the site instead (e.g. `https://lasit.github.io/mushroom_farm/#electrician-brief`).
- See `tools/site/README.md`.
