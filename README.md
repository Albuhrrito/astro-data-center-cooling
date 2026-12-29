# ASTRO data center cooling

A small site made from ASTRO's Data Center Cooling Catalog 2027 and its list of OCP documents. Plain HTML, CSS and JavaScript, served by GitHub Pages straight from `main`.

- `index.html` opens with five problems, each with its own page. `parts.html` has every part and spec, `why-astro.html` has the space diagram
- `tools/build.py` writes all eight pages, so change words and numbers there, then run `python tools/build.py`. Nothing to install
- `tools/figs.py` holds the drawings, and `tools/specs.json` the OCP requirements
- `tools/make_specs.py` remakes the section PDFs in `specs/` when the spreadsheet or catalog changes
- `css/site.css` is the look. Light and dark colours are at the top
- `js/site.js` is the behaviour, `js/stage.js` the two 3D models (Three.js, MIT licence, in `js/vendor/`)
- `fonts/`: Archivo, under the SIL Open Font License (`OFL.txt`)

To make the site searchable, remove the `robots` line in `tools/build.py` and rebuild.
