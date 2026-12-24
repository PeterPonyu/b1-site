# Confidence of protein–ligand cofolding models

Cofolding models predict a protein together with its ligand and report a confidence. The study compares the confidence with the accuracy of the pose on the public benchmark Runs N' Poses.

Page of the study: https://peterponyu.github.io/b1-site/. Archive: https://doi.org/10.5281/zenodo.22712138 (CC BY 4.0).

## Files

The page is plain HTML, CSS and JavaScript in `docs/`. There is nothing to build.

- `index.html`, `style.css`: the page
- `pocket.js`: the illustration: a schematic pocket with biotin in two poses; the RMSD is computed from the displayed coordinates
- `theme.js`: light and dark
- `fonts/`: small subsets of open fonts, licence in `fonts/OFL.txt`
- `results/`, `methods/`, `evidence/`, `claims/`: old addresses that lead to a section of the page
- `404.html`, `icon.svg`, `og.png` (preview picture)

## Look, check, publish

```bash
node pages-gateway-tests/serve.mjs   # http://127.0.0.1:4173/b1-site/
node scripts/check.mjs               # files, links and numbers
cd pages-gateway-tests && npm ci && npx playwright install chromium && npm test
```

A push to `main` runs the check and publishes `docs/`. `scripts/site.mjs` lists the links and numbers that the page may contain; a new one has to be added there.

The address of the site is written in the heads of the pages, in `docs/404.html` (`<base>`) and in `scripts/site.mjs`.
