# FreeCAD drawings

`build_drawings.py` reads `tools/model/layout.json` (the same file as the 3D model) and writes:

- `docs/drawings/farm_model.FCStd`: the 3D solids, which you can open in FreeCAD (made with 26.3)
- `docs/drawings/sheet_1..4.svg` and `drawings.html`: four A3 sheets
- `docs/drawings/farm_drawings.pdf`: the same sheets as a PDF, made by `make_pdf.js`

The four sheets:

1. Site plan at 1:50.
2. Pre-con room at 1:20: plan, elevations, section and penetration schedule.
3. Fruiting room at 1:20: plan and section.
4. Services and the cooling-unit wall at 1:50.

Items marked `*` are assumed positions: check them on site before building.

## Regenerate

FreeCAD is not in apt, so install it from conda-forge:

```bash
micromamba create -y -p ./fc -c conda-forge freecad=1.0
```

```bash
LC_ALL=C.UTF-8 PYTHONUTF8=1 ./fc/bin/freecadcmd tools/freecad/build_drawings.py
```

```bash
node tools/freecad/make_pdf.js
```

The last command needs Playwright. This Linux route was used with FreeCAD 1.0 and has not been tried since; the current sheets were made on Windows with 26.3.

On Windows, install FreeCAD from its [release page](https://github.com/FreeCAD/FreeCAD/releases), then run these from the project folder (Edge makes the PDF, so Playwright is not needed):

```powershell
& "$env:LOCALAPPDATA/Programs/FreeCAD 26.3/bin/freecadcmd.exe" tools/freecad/build_drawings.py
```

```powershell
& "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --no-pdf-header-footer --print-to-pdf="$PWD/docs/drawings/farm_drawings.pdf" "$PWD/docs/drawings/drawings.html"
```

Change `layout.json` first. The 3D model and the drawings both follow it.
