# Farm hub website (everything in one place)

Live at **https://lasit.github.io/mushroom_farm/**.

`build_site.js` turns the repo into one static website in `build/site/`:

- every `docs/*.md` page, with links between them kept working;
- the drawings (SVG sheets, wall-holes drawing, and the PDF to download);
- the emails;
- the 3D model, scenario dashboard and 2D animation;
- a search box over all of it.

The menu and the home page come from the tables in the top-level `README.md`, so a page added there appears on the next build. `hero.jpg` is a screenshot of the 3D model's overview.

## Updating

Automatic: `.github/workflows/site.yml` builds and deploys the site on every push to `main` (GitHub Pages, source "GitHub Actions"). It can also be run by hand from the repo's Actions tab ("Run workflow").

To preview locally:

```bash
cd tools/site && npm install && node build_site.js && npx serve ../../build/site
```
