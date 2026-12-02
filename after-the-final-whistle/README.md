# After the Final Whistle

Interactive English-language data story about men’s FIFA World Cup host investments, international tourism changes, and a detailed Croatian case study. This repository is a **structural extraction of the supplied HTML**, preserving the article, figures, interactions, map and source citations.

## Project structure

```text
index.html                     Original article markup and visible report tables
style.css                      Article styling
app.js                         Interactions for tabs, charts, rankings and map
assets/css/leaflet.css         Bundled Leaflet stylesheet from original page
assets/js/init.js              Enables JS-only interface styling
assets/js/vendor/d3.min.js     Bundled D3 library from original page
assets/js/vendor/leaflet.js    Bundled Leaflet library from original page
data/article-data.json         Structured article data (canonical JSON)
data/article-data.js           Browser-loadable copy (generated from JSON)
data/world-outlines.geojson    GeoJSON outlines (canonical geography)
data/world-outlines.js         Browser-loadable copy (generated from GeoJSON)
data/source-links.json         Extracted citation URLs and labels
docs/research-notes.md         Research scope, methods and verification checklist
```

## Opening and editing

Open `index.html` in a browser, or run a local server from the project root for a closer match to the deployed environment:

```bash
python3 -m http.server 8000
```

Visit `http://localhost:8000`. The map and charts use included local JavaScript libraries and browser-loadable data files; no npm/build tools are required.

## Deploying to GitHub Pages

Create a new public GitHub repository, upload **the contents of this folder** into the repository root, commit, then in **Settings → Pages** select **Deploy from a branch**, **main**, and **/(root)**. `index.html` is the site entry point. The relative asset paths also work from a project repository hosted at `username.github.io/repository/`.

To embed in WordPress, publish the story on GitHub Pages first and use its URL in an iframe or embed block if your WordPress configuration permits it.

## Data maintenance

`app.js` uses `window.STORY_DATA` and `window.WORLD_GEOJSON` loaded from `data/*.js`. These browser-ready JS files mirror the two canonical JSON files. If you update the JSON/GeoJSON, regenerate the JS mirrors to avoid mismatches:

```bash
python3 scripts/sync-data.py
```

Host-budget amounts, source citations, all 67 grant entries, financial tables and the narrative remain directly in `index.html`. They have **not** been reconstructed or independently verified. See `docs/research-notes.md` before reporting the figures as audited or fully comparable.

## Status

- Extracted inline CSS, JavaScript, JSON data and GeoJSON into separate files.
- Bundled the two original mapping/chart libraries, avoiding external CDN dependencies.
- Preserved original interactive code rather than redesigning the article.
- Syntax and structural checks are included in the packaging process; full visual browser QA and external source validation remain to be done.
