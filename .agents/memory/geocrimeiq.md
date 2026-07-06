---
name: GeoCrimeIQ project decisions
description: Key non-obvious decisions and quirks for the GeoCrimeIQ crime analysis platform.
---

## react-leaflet peer dependency

react-leaflet v4 declares `react@^18` as a peer but works at runtime against React 19. Peer warnings appear during pnpm install but can be ignored. Do not attempt to "fix" by downgrading React.

**Why:** react-leaflet v5 with proper React 19 support did not exist at build time; v4 is functionally compatible.

**How to apply:** If install shows react-leaflet peer warnings, ignore them and verify at runtime instead.

## ML algorithms are pure Node.js

No Python process, no scikit-learn, no PyTorch. ML features (hotspot clustering, risk scoring, forecasting) are statistical approximations implemented in Express route handlers:
- Hotspots: DBSCAN-style epsilon-distance clustering on incident coordinates
- Risk zones: count-based scoring normalized to 0–100
- Forecasts: historical monthly averages with weekday/weekend weighting

**Why:** The dissertation specifies the architecture but this is a web prototype; Python backend would add deployment complexity for zero user-visible benefit in a demo context.

**How to apply:** Keep ML logic in `artifacts/api-server/src/routes/predictions.ts` and `hotspots.ts`. If real ML is needed later, add a Python sidecar and proxy through the Express routes.

## Seed data

400 incidents seeded via `executeSql` bulk INSERT with district-weighted random generation. Districts: Harare CBD, Mbare, Chitungwiza, Highfield, Glen Norah, Budiriro (highest weights), plus 9 others. Crime types weighted: theft (35%), burglary (25%), robbery (20%), assault (20%).

## DB enums

Three PostgreSQL native enums: `crime_type`, `severity`, `incident_status`. Adding new values requires Drizzle migration (alter enum), not just schema push.

## Orval-generated hook call signatures

All no-param hooks (no path/query params) take a single optional `options?` arg:
`useGetProvinceOverview()` not `useGetProvinceOverview({}, { query: ... })`.
Hooks with params take `(params?, options?)`. Passing `{ enabled: true }` as the query option causes TS2741 because `queryKey` is required in TanStack Query v5 — just omit `{ query: { enabled: true } }` entirely (enabled:true is the default).

**Why:** Orval generates different signatures based on whether the OpenAPI endpoint has parameters. The generated type for `query` is `UseQueryOptions` which in TanStack Query v5 makes `queryKey` required.

**How to apply:** After codegen, always call hooks with no extra args unless you need `enabled: false` or custom `queryKey`.
