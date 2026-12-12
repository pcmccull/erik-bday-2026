# AGENTS.md — Erik's Symphony of Destruction

## Architecture Overview
- **Phaser 3 + TypeScript + Vite** single-player 2D arcade fighting game (`1280 × 720` virtual resolution).
- All UI, menus, HUD, and mobile controls are rendered strictly inside the Phaser canvas (no HTML/CSS overlays).
- Pure gameplay logic (`src/combat/`, `src/ai/`, `src/progression/`, `src/data/`) is decoupled from Phaser so it can be unit-tested in Vitest without a browser.

## Key Commands
- `npm run dev` — Start Vite dev server on `http://127.0.0.1:5173`
- `npm run typecheck` — Run TypeScript strict type checking
- `npm test` — Run Vitest unit tests
- `npm run test:e2e` — Run Playwright end-to-end browser tests
- `npm run build` — Typecheck and generate static production bundle in `dist/`
- `npm run assets:process` — Post-process raw generated sprites/backgrounds into `public/assets/`

## Development Test Mode
- `window.__ERIK_TEST_API__` is exposed **only** when `import.meta.env.DEV` is true so Playwright E2E tests can deterministically verify fight completion, defeat retry, and level progression. It is stripped from production builds.
