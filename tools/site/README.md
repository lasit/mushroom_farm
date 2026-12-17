# Farm hub (everything in one place)

`build_site.js` turns the repo into one multi-file web page in `build/site/`:

- every `docs/*.md` page, with links between them kept working;
- the drawings (SVG sheets) and wall-holes drawing;
- the emails;
- the 3D model, scenario dashboard and 2D animation;
- a search box over all of it.

The menu and the home page come from the tables in the top-level `README.md`, so a page added there appears in the hub on the next build. `hero.jpg` is a screenshot of the 3D model's overview.

```bash
cd tools/site && npm install && node build_site.js
```

Then upload every file in `build/site/` to the hub artifact (Claude does this after each change).
The hub artifact is slug `8253e44e-4300-4a58-afd7-e3360c94d7d6` ([open](https://claude.ai/artifact/H6RGRahzUnuDgWSwgagzi1)).
