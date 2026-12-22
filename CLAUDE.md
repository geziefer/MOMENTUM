# MOMENTUM

A sales dashboard for leads and opportunities: which stage they are in, which actions are due on each of them, and when. All data is invented. It is a static single-page app with no backend, published on GitHub Pages. New entries live in memory until the page is reloaded.

## Stack

React, TypeScript (strict), Vite, Vitest with Testing Library, ESLint, Prettier. Node 22 and npm.

## Layout

- `src/domain/`: types and pure business logic, no React and no browser APIs
- `src/data/`: invented sample data
- `src/components/`: React components, one per file
- `src/assets/`: logo images
- `src/App.tsx`: page composition and state
- Tests sit next to the file they test: `pipeline.ts` and `pipeline.test.ts`

## Commands

- `npm run dev`: local server
- `npm run test -- src/domain/pipeline.test.ts`: one test file
- `npm run verify`: format check, lint, typecheck, all tests and build. A change is done only when this passes.

## Conventions

- Put calculations, filtering and sorting in `src/domain/` as pure functions. Components only display results.
- Reuse existing components and CSS variables before adding new ones.
- Money is stored as whole euros and displayed with `formatMoney` from `src/domain/format.ts`.
- Dates are ISO strings (`2026-12-22`). Pass "today" in as a parameter so tests do not depend on the clock.
- Do not add dependencies. Use what is in `package.json`.

## The factory

Features are built unattended by SmartFORGE, a separate repository (`geziefer/SmartFORGE`). `.github/workflows/factory.yml` calls it when an issue gets the label `factory:go`. The issue is the only specification.
