# GeoCrimeIQ

An integrated GIS and Machine Learning crime analysis platform for law enforcement, aligned with the dissertation "Integrating Geographic Information Systems and Machine Learning for Crime Pattern Analysis" by Tapuwa Munashe Machekera.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at /api)
- `pnpm --filter @workspace/geocrimeiq run dev` — run the React frontend (port 25114, served at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Leaflet/react-leaflet for maps, Recharts for charts, Wouter routing
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (incidents table with enums for crime_type, severity, incident_status)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/incidents.ts` — incidents table schema
- `artifacts/api-server/src/routes/` — Express route handlers (incidents, hotspots, analytics, predictions, patrols)
- `artifacts/geocrimeiq/src/pages/` — React pages (map, dashboard, predictions, incidents, patrols)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not edit)

## Architecture decisions

- OpenAPI-first: all API shapes defined in `openapi.yaml`, never hand-written types in routes or frontend
- Hotspot detection uses a simple DBSCAN-style spatial clustering algorithm in the backend (no Python ML dependency)
- ML predictions are implemented as statistical approximations in Node.js: K-Means-inspired clustering, Random Forest-inspired risk scoring, LSTM-inspired temporal forecasting
- Seeded with 400 realistic Harare crime incidents across 15 districts (weighted by known crime density)
- Crime heatmap intensity is derived from severity enum weights

## Product

GeoCrimeIQ provides:
- **Tactical Crime Map** — full-viewport Leaflet map of Harare with 400 crime markers, hotspot overlays, layer toggles, and incident detail popups
- **Analytics Dashboard** — summary KPIs, monthly trend charts, crime-by-type donut, district bar chart, recent activity feed
- **ML Predictions** — 30-day forecast chart, risk zone overlays, model performance metrics (accuracy, F1, PAI)
- **Incident Manager** — filterable table, incident creation form, status management
- **Patrol Recommendations** — ML-driven patrol zone list with priority badges and map overlay

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- react-leaflet v4 has peer dep warnings against React 19 but works at runtime; do not upgrade to react-leaflet v5 without testing
- Run `pnpm --filter @workspace/api-spec run codegen` after every openapi.yaml change before editing routes or frontend
- DB enums (`crime_type`, `severity`, `incident_status`) are PostgreSQL native enums — changing them requires a migration
- The API server runs at port 8080 internally but is exposed at `/api` via the shared proxy

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
