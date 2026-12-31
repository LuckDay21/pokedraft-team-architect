# AGENTS.md — PokéDraft Project Guide

## Stack & Commands
- **Stack**: React 19 + TypeScript (strict) + Vite 8 + Tailwind CSS 3 + Zustand + Recharts + Vitest.
- **Dev**: `npm run dev`
- **Type-check & Build**: `npm run build` (`tsc --noEmit && vite build`)
- **Lint**: `npm run lint`
- **Tests**: `npm run test:run` (or `npm test` for watch mode)

## Architecture Boundaries
- `src/services/pokemonService.ts` owns all PokeAPI HTTP calls, response normalization, bounded concurrency (max 6), and `localStorage` caching. Never eagerly fetch all 1,025 detail endpoints at once.
- `src/utils/` contains **pure, side-effect-free TypeScript domain logic** (`typeCalculator.ts`, `recommender.ts`, `matchupAnalyzer.ts`, `teamCodec.ts`). Any change to calculations or scoring must be accompanied by Vitest unit tests in `src/utils/__tests__/`.
- `src/store/useTeamStore.ts` manages persisted user squad state (`localStorage` key `pokedraft:team-store:v1`).
- `src/components/` contains presentational & interactive UI components. Modals use the native `<dialog>` element opened with `showModal()` and `closedby="any"` (with Safari pointer fallback).

## Verification Rules
Before claiming any change complete, run and confirm passing:
1. `npm run test:run`
2. `npm run lint`
3. `npm run build`
