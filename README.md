# Savings Goal Planner (Demo)

Live: https://vytautas-lgtm.github.io/savings-goal-planner/

Static, dependency-free demo that estimates when a savings goal is reached, with a monthly amount or custom daily phases (days/weeks + €/day). 0% return; not financial advice. No data leaves the browser.

## Updating

Edit files in this repo on `main` (index.html, manifest.webmanifest, sw.js, icons). GitHub Pages rebuilds automatically from `main / (root)` in about a minute.

- Bump the `CACHE` version in `sw.js` when changing assets so returning visitors get the new version.
- Keep the DEMO disclaimer visible.

## Tests (Playwright)

```bash
npm ci
npx playwright install chromium
npm test
```

`npm test` serves the site locally on port 4173 and runs `tests/planner.spec.js` in desktop and mobile Chromium. GitHub Actions runs the same suite on every push and pull request to `main`.
