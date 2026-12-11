# Performance baseline (before the overhaul)

Measured on 2026-12-10 from commit `main` before any change.

## Build output (`yarn build`, sizes in bytes)

| File | Raw | Gzip -9 |
| --- | ---: | ---: |
| index.html | 659 | 376 |
| assets/index-*.js (app + amplify + everything else) | 1,173,624 | 224,212 |
| assets/mantine-*.js | 535,798 | 110,998 |
| assets/vendor-*.js (react) | 23,808 | 5,679 |
| assets/index-*.css | 265,982 | 35,994 |
| **JS total** | 1,733,230 | 340,889 |

Static assets in `public/`: 6.4 MB (largest: team photos at 0.2 to 2.3 MB each, `landing_image.png` 1.26 MB). `dist/` total: 8.6 MB.

## Lighthouse (mobile emulation, default throttling, `yarn preview`, landing page, headless Chrome)

| Metric | Value |
| --- | ---: |
| Performance | 63 |
| Accessibility | 82 |
| Best practices | 96 |
| SEO | 75 |
| LCP | 9.5 s |
| FCP | 3.0 s |
| TBT | 60 ms |
| CLS | 0.155 |
| Speed index | 3.0 s |

Sizes are produced by `docs/measure-sizes.sh`. Lighthouse command:
`lighthouse http://localhost:4173/ --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo`
(the local API was not running for this measurement, so API calls on the landing page failed fast).
