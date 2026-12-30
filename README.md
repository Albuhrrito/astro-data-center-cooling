# ASTRO data center cooling

A small site made from ASTRO's Data Center Cooling Catalog 2027 and its list of OCP documents. Plain HTML, CSS and JavaScript. Live at https://astrocoolinglab.com, served by Cloudflare from ASTRO's account (`wrangler.jsonc`) and republished on every push to `main`. The older copy on GitHub Pages still works.

- `index.html` is the catalog and `why-astro.html` tells who ASTRO is. Both are written by `tools/build.py`. Change words and numbers there, then run `python tools/build.py`. Nothing to install. Run it after changing any CSS or JavaScript too: it stamps each file's address so browsers fetch the new one
- `tools/figs.py` holds the line drawings, and `tools/specs.json` the OCP requirements
- `tools/make_specs.py` remakes the OCP PDFs in `specs/` when the spreadsheet changes
- `css/site.css` is the look. Light and dark colours are at the top
- `js/site.js` is the behaviour. `js/stage.js` is the 3D stage and water, `js/models.js` the five models (Three.js, MIT licence, in `js/vendor/`)
- `js/analytics.js` counts visits in PostHog, without cookies and only on astrocoolinglab.com. Nothing typed in the form is sent
- `_headers` holds the security headers. `tools/build.py` remakes it, so run the build after changing any inline script
- `.assetsignore` lists the files Cloudflare must not publish
- `fonts/`: Archivo, under the SIL Open Font License (`OFL.txt`)

To make the site searchable, remove the `robots` line in `tools/build.py` and rebuild.
