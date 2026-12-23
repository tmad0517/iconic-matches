# ICONIC FC

The ICONIC Football Collective site. Photographs belong to the credited photographers and may not be reused without permission.

`node build.js` builds every page from `src/` and `matches/`. Do not edit the built pages (`index.html`, `moments/`, `collective/` and so on) by hand.

To add a match: run `python3 photos.py <folder of originals> <slug>` (writes to `photos/<slug>/`), add `matches/<slug>.json` in the shape of the existing one, then run `node build.js`. The newest match takes over the homepage board and first film strip. `goals` is a list of minute, "Scorer, how", running score.

`assets/squarespace.js` draws the same site at the iconicmagazine.net addresses when Squarespace loads it.
