# Performance: before and after

Same method both times: `yarn build`, `sh docs/measure-sizes.sh`, then Lighthouse (mobile emulation, default throttling, headless Chrome) against `yarn preview` on the landing page. Baseline is in `perf-baseline.md`; "after" was measured on 2026-12-11 on branch `portfolio/overhaul`. One run each, so treat small differences as noise.

## Build output (bytes)

| | Before raw | Before gzip | After raw | After gzip |
| --- | ---: | ---: | ---: | ---: |
| JS, all files | 1,733,230 | 340,889 | 811,909 | 257,618 |
| Largest JS file (before: app bundle; after: react chunk) | 1,173,624 | 224,212 | 276,393 (mantine) | 83,425 |
| CSS, main stylesheet (before: single file; after: mantine) | 265,982 | 35,994 | 201,009 | 28,705 |
| index.html | 659 | 376 | 2,279 | 757 |
| `public/` | 6.4 MB | | 404 KB | |
| `dist/` | 8.6 MB | | 1.7 MB | |

The landing page no longer loads everything: pages are code-split, and the initial JS is the react, mantine, auth and entry chunks plus the landing chunk (about 207 KB gzip, down from about 341 KB). Images were converted to WebP at display size (the 1.26 MB hero PNG became about 90 KB).

## Lighthouse, landing page, mobile

| Metric | Before | After |
| --- | ---: | ---: |
| Performance | 63 | 91 |
| Accessibility | 82 | 100 |
| Best practices | 96 | 96 |
| SEO | 75 | 92 |
| Largest contentful paint | 9.5 s | 3.2 s |
| First contentful paint | 3.0 s | 2.2 s |
| Total blocking time | 60 ms | 40 ms |
| Cumulative layout shift | 0.155 | 0 |
| Speed index | 3.0 s | 2.2 s |
