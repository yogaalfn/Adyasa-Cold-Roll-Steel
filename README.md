# PT Adyasa Cold Roll Steel — academic plant design website

Static website for **PT Adyasa Cold Roll Steel**, a *conceptual* cold-rolling and
quenching-and-partitioning (Q&P) plant for QP980 automotive sheet. It was designed by
students of the Department of Materials and Metallurgical Engineering, Institut
Teknologi Sepuluh Nopember (ITS), for the Industrial Process Design course
(Desain Proses Industri).

> **This is not an operating company.** No product has been made or tested and no plant
> measurements exist. Every figure on the site is labelled as a design target, design
> basis, design assumption, scenario assumption, model estimate, benchmark, planned
> test method or pending decision, and each one names its source sheet and cell.

- Phase: 3 & 4 (website build). Dataset version `2026-12-14.phase1`.
- Stack: HTML5, CSS3, vanilla JavaScript, inline SVG, Chart.js 4 (vendored). No
  backend, no build step and no CDN. The site works offline and when opened straight
  from disk (`file://`).

## 0a. December 2026 update (2): thermal video and visual polish

- **Thermal simulation video**: `assets/video/qpl-thermal-simulation.mp4` (Ansys transient thermal run of the QPL, 55 s, no audio, H.264 with fast start). Shown on Home (`#thermal`, plays muted while on screen) and on Process (`pages/process.html#thermal-sim`) with chapter buttons for F-401, F-402, Q-401, IH-401, F-403 and Q-402. Poster and chapter thumbnails: `assets/images/qpl-thermal-poster.webp`, `qpl-th-*.webp`.
- **Polish v2** (end of `assets/css/main.css`, behaviour in `assets/js/site.js`): glass header with scroll progress bar, back-to-top button, reveal-on-scroll and KPI count-up (both off with reduced motion), CTA band above the footer (in `tools/build_pages.py`), refined buttons, tables and cards.
- `pages/team.html` is still hand-maintained: the CTA band was pasted in by hand after the build.

## 0. December 2026 update

- **3D plant simulation.** `virtual-plant/simulasi-3d.html` is an animated 360° tour (12 stages, PFD equipment tags, auto/manual, drag to orbit, pinch or scroll to zoom). It is embedded on the Virtual Plant page and linked from Home. Three.js r128 is vendored at `assets/vendor/three.min.js` (MIT, licence alongside), with a CDN fallback.
- **Latest PFD.** `assets/images/pfd-adyasa.webp` (full size) and `pfd-adyasa-preview.webp` are shown on the Process page (`#pfd`). Student and staff ID numbers in the title block are covered in the web image. `data/equipment.json` (+ `.js`) v1.1 now lists every item of the PFD legend (REP Tabel 4.4): 111 entries.
- **Location map.** Home and About embed Google Maps for KEK JIIPE, Manyar, Gresik (needs an internet connection; everything else still works offline).
- **Look.** Dark industrial heroes, floating KPI card, card shadows and a 3D-tour band, added at the end of `assets/css/main.css`.
- `pages/team.html` is edited by hand and is newer than `tools/templates/team.html`. After running `build_pages.py`, restore it with `git checkout pages/team.html`.

## 1. Site structure

| # | Page | File |
|---|------|------|
| 1 | Home | `index.html` |
| 2 | About Us | `pages/about.html` |
| 3 | Our Product (QP980) | `pages/product.html` |
| 4 | Manufacturing Process | `pages/process.html` |
| 5 | Plant Design | `pages/plant-design.html` |
| 6 | Virtual Plant (3D simulation + 2D route) | `virtual-plant/index.html`, `virtual-plant/simulasi-3d.html` |
| 7 | Engineering Dashboard | `pages/engineering.html` |
| 8 | Sustainability | `pages/sustainability.html` |
| 9 | Economics | `pages/economics.html` |
| 10 | Our Team | `pages/team.html` |

```
.
├── index.html, pages/, virtual-plant/   generated HTML pages (commit these)
├── assets/
│   ├── css/main.css                      design system (colours, layout, components)
│   ├── css/fonts.css                     DM Sans + IBM Plex Mono, embedded (works on file://)
│   ├── fonts/                            woff2 originals + SIL OFL licences
│   ├── js/site.js                        navigation, helpers (window.AD), chart defaults
│   ├── js/<page>.js                      one script per interactive page
│   ├── images/                           logo, favicon, original SVG illustrations
│   └── vendor/chart.umd.min.js           Chart.js 4.6.3 (MIT) + licence
├── data/
│   ├── site-data.js / .json              public-safe engineering dataset (window.ADYASA_DATA)
│   ├── process.js                        7 process stages (window.ADYASA_PROCESS)
│   ├── equipment.js / .json              54 equipment items, 8 areas (window.ADYASA_EQUIPMENT)
│   └── tour-stops.js / .json             10 virtual-tour stops (window.ADYASA_TOUR)
├── models/                               empty slot for future GLB exports (see models/README.md)
├── docs/INTEGRATION-3D.md                SketchUp + Three.js integration guide
├── tools/                                generators (Python 3, standard library only)
└── .nojekyll                             tells GitHub Pages to serve files as-is
```

Data is shipped as `.js` files that set `window.ADYASA_*`, so pages also work over
`file://` where browsers block `fetch()` of local JSON. The `.json` files hold the same
content for tooling and the future 3D viewer.

## 2. Run locally

**Option A, no tools needed.** Unzip, then double-click `index.html`. Every page, chart
and font works offline.

**Option B, local web server** (closest to GitHub Pages):

```bash
cd adyasa-website
python3 -m http.server 8000      # Windows: py -m http.server 8000
# open http://localhost:8000/
```

## 3. Deploy to GitHub Pages

1. Create a repository, for example `adyasa-website`. It can be public, or private if
   your GitHub plan allows Pages on private repositories.
2. Put the **contents** of this folder at the repository root. `index.html` and
   `.nojekyll` must sit at the top level. Do not commit the internal master dataset (see §5).
   ```bash
   git init && git add . && git commit -m "Adyasa website phase 3-4"
   git branch -M main
   git remote add origin https://github.com/<user>/adyasa-website.git
   git push -u origin main
   ```
3. On GitHub open **Settings → Pages**. Under *Build and deployment* choose
   **Deploy from a branch**, then **main** and **/ (root)**, and save.
4. Wait for the *pages build and deployment* action to finish. The site appears at
   `https://<user>.github.io/adyasa-website/`.
5. Every link is relative, so the site works under the repository sub-path with no
   configuration. A custom domain is optional: add it in the same settings page.

The ZIP includes `tools/` and `tools/templates/`. They are safe to publish because they
contain no raw data. If you prefer, keep them in a separate private repository.

## 4. Editing and regenerating

The HTML pages are generated from `tools/templates/*.html` with numbers pre-rendered
from `data/site-data.json`. **Edit the templates, not the generated pages**, then run:

```bash
python3 tools/build_pages.py                    # rebuilds the 10 pages
```

To refresh the public dataset after the team updates its workbooks, run from a
private working copy that holds the internal master JSON:

```bash
python3 tools/extract_public_data.py /path/to/Adyasa_Engineering_Master.json
python3 tools/build_process_data.py  /path/to/Adyasa_Engineering_Master.json
python3 tools/build_pages.py
```

The extractor checks the key closures and stops if any fails:

- Coil mass balance closes at 23,000 kg.
- Line power totals 17,292.54 kW.
- Liquid destinations total 12,298.76 kg/h.
- Base-case NPV is USD 48.27 M and re-discounting matches it.
- The Scope 2 formula matches.
- The held-property list matches the expected count.

Template tokens: `{{v:path|decimals}}` inserts a value, `{{pct:path}}` a percentage,
`{{chip:class}}` a data-status chip, `{{src:path}}` a source reference and `{{R}}` the
relative root.

## 5. Data integrity rules (keep in force)

- Engineering numbers come only from the master dataset. Do not edit them by hand in
  templates or scripts.
- Keep design targets, design assumptions, scenario assumptions, model estimates,
  benchmarks and (future) measurements visibly distinct. The chip vocabulary lives in
  `data/site-data.json → meta.data_classes`.
- Yield strength, total elongation, retained-austenite fraction and the other
  conflicting properties are **held** and shown without values until the team approves
  one datasheet.
- Sensitivity uses only the **nine precomputed scenarios** from the master. There is no
  free slider or new formula. Add one only after the workbook equations are reproduced
  and tested.
- NPV and IRR are presented as an **optimistic reference case**, not as proof of
  feasibility.
- CCOP, TCOP, project cash OPEX and annualised capital charges stay separate.
- Every chart shows its unit, calculation basis, source and data status, plus a
  *Show data table* alternative.
- The repository holds only the **public-safe extract**. Never commit the full internal
  master JSON, the HTML catalogue, the spreadsheets, the PFD or the report.

## 6. Working features

- **Global**:
  - Academic status bar on every page.
  - Sticky header with desktop dropdowns (Company / Manufacturing / Engineering). The
    dropdowns work by keyboard: arrow keys, Escape, and focus returns to the trigger.
  - Mobile menu that opens full-height below the header.
  - Skip link, visible focus states, breadcrumbs, a footer sitemap and a dataset version.
- **Home**:
  - Hero, KPI strip and a 7-stage process chain that links to each stage on the
    Process page.
  - Highlights of engineering, sustainability and economics.
- **Process**:
  - Stage selector with deep links (`process.html#qp`).
  - Each stage shows its transformation, key parameters with sources and status, and
    inputs/outputs with a kg/coil ↔ kg/h toggle.
  - Equipment for the selected stage and its energy figures.
  - Q&P thermal-cycle chart with a zone-load panel.
- **Engineering Dashboard** has six tabs with deep links: basis, mass, energy,
  utilities, equipment and sources.
  - Mass: waterfall with a unit toggle, and thickness by stage.
  - Energy: bars by line with a quantity switch.
  - Utilities: utility charts.
  - Equipment: searchable register.
  - Sources: reconciliation table.
- **Product**:
  - UTS design target.
  - Dimensions and target chemistry tables.
  - Held-property notice, which lists the properties and gives no values.
  - Microstructure schematic, a qualitative comparison and the validation plan.
- **Sustainability**:
  - Solid by-products chart and a liquid-destination Sankey (SVG).
  - Liquid and gas tables, Scope 1 / Scope 2 text and the mitigation table.
- **Economics**:
  - KPI tiles and the price basis.
  - CAPEX waterfall and ISBL by line.
  - COP per tonne against the selling price.
  - OPEX stats.
  - Cash flow with cash and discounted payback.
  - NPV discount curve.
  - Nine-scenario sensitivity chart with a detail panel and an assumptions table.
- **Plant Design**: clickable, keyboard-accessible conceptual zoning diagram (not to
  scale), the fixed-vs-pending layout table and the 3D model slot.
- **Virtual Plant**:
  - 10-stop 2D guided tour with Prev / Play / Next, arrow keys and fullscreen.
  - Pauses when the tab is hidden and respects reduced-motion settings.
  - WebGL capability check and the tour manifest table.
- **Accessibility and performance**:
  - Every chart has a text data table.
  - Status chips combine a symbol, text and colour.
  - Animations are off by default.
  - Local fonts, so there are no external requests.

## 7. Placeholders and limitations

| Item | Status |
|------|--------|
| Team roles, photos, consent and preferred names | Placeholder; awaiting each member |
| Academic supervisor name and title | Pending decision |
| Vision and mission wording | Proposed draft, pending team approval |
| Yield strength, total elongation, retained-austenite fraction, phase fractions and quench rate | Held, with no values shown, until one datasheet is approved |
| Scaled plant layout, north arrow, site boundary and equipment coordinates | Not yet available; the zoning diagram is conceptual |
| Locator map | Schematic only, not a survey map |
| SketchUp model (`models/plant-overview.glb`) and plan poster (`assets/images/plant-plan.webp`) | Slots ready; files not yet produced |
| Renders (`render-aerial/hall/qp.webp`) | Slots ready; files not yet produced |
| Virtual Plant 3D / Three.js | Not built in this phase; the 2D tour is active |
| Logo | Raster crop of the supplied image; a vector version has been requested |
| Economic results | Preliminary, optimistic reference case; not an investment recommendation |
| Product comparison chart | Qualitative table only; a numeric chart needs a named reference grade and test basis |
| Browser support | Tested in Chromium (desktop 1280 px, mobile 390 px). Safari and Firefox not yet tested |

## 8. Credits and licences

- Logo: PT Adyasa design team.
- Illustrations: original SVG drawings made for this site.
- Fonts: DM Sans and IBM Plex Mono (SIL Open Font License 1.1, see `assets/fonts/`).
- Charts: Chart.js 4.6.3 (MIT, see `assets/vendor/`).

© 2026 PT Adyasa design team, ITS Surabaya. Academic use.
