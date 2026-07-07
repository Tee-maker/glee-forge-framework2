# GeoCrimeIQ

**Integrating Geographic Information Systems and Machine Learning for Crime Pattern Analysis**

A full-stack GIS + ML crime analysis platform built for the Zimbabwe Republic Police (ZRP), Harare Metropolitan Province. Developed in alignment with the dissertation by Tapuwa Munashe Machekera.

---

## Overview

GeoCrimeIQ provides law enforcement officers and analysts with:

- **Tactical Crime Map** — full-viewport Leaflet map of Harare with live incident markers, ML-generated hotspot overlays, layer toggles, and a click-to-log incident form
- **Analytics Dashboard** — command-centre KPIs, monthly trend charts, crime-by-type breakdown, district bar chart, and a real-time alert feed
- **ML Predictions** — 30-day forecast chart, risk zone overlays, and model performance metrics (Accuracy, F1, PAI)
- **Incident Manager** — filterable incident table, incident creation form, and status lifecycle management
- **Patrol Recommender** — ML-driven patrol zone list with priority badges and map overlay
- **Reports** — auto-generated intelligence briefings and CSV/PDF exports
- **Admin & Audit** — user role management and an immutable audit log

---

## Architecture

```
geocrimeiq/
├── artifacts/
│   ├── api-server/          # Express 5 REST API (port 8080, served at /api)
│   └── geocrimeiq/          # React 19 + Vite frontend (served at /)
├── lib/
│   ├── api-spec/            # OpenAPI contract — source of truth
│   ├── api-client-react/    # Auto-generated React Query hooks (Orval)
│   ├── api-zod/             # Auto-generated Zod schemas (Orval)
│   └── db/                  # Drizzle ORM schema + migrations
├── scripts/                 # Utility scripts
└── pnpm-workspace.yaml      # Workspace config
```

### Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 24 |
| Language | TypeScript 5.9 |
| Frontend | React 19, Vite, Wouter routing |
| Maps | Leaflet / react-leaflet v4 |
| Charts | Recharts |
| API | Express 5 |
| Database | PostgreSQL + Drizzle ORM |
| Validation | Zod v4, drizzle-zod |
| API Contract | OpenAPI 3.0 (Orval codegen) |
| Package manager | pnpm workspaces |

---

## Backend — API Server

The API server lives at `artifacts/api-server/`. It is an **OpenAPI-first** Express 5 application — all request/response shapes are defined in `lib/api-spec/openapi.yaml` and code-generated from there.

### Running the API server

```bash
# Install dependencies (from repo root)
pnpm install

# Push the database schema (first time, or after schema changes)
pnpm --filter @workspace/db run push

# Start the API server in development mode
pnpm --filter @workspace/api-server run dev
```

The server starts on **port 8080** and is proxied at `/api`.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string, e.g. `postgres://user:pass@host:5432/dbname` |
| `SESSION_SECRET` | Yes | Secret used to sign session cookies |
| `PORT` | No | Overrides the default port (8080) |

Create a `.env` file in the repo root (never commit it):

```env
DATABASE_URL=postgres://postgres:password@localhost:5432/geocrimeiq
SESSION_SECRET=your-secret-here
```

### Database schema

The core table is `incidents`, backed by three PostgreSQL native enums:

```sql
-- Enums
crime_type:      robbery | theft | burglary | assault
severity:        low | medium | high | critical
incident_status: reported | investigating | resolved | closed

-- incidents table
id           SERIAL PRIMARY KEY
crime_type   crime_type   NOT NULL
description  TEXT
latitude     REAL         NOT NULL
longitude    REAL         NOT NULL
district     TEXT         NOT NULL
location     TEXT
severity     severity     NOT NULL
status       incident_status NOT NULL DEFAULT 'reported'
occurred_at  TIMESTAMP    NOT NULL
created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
updated_at   TIMESTAMP    NOT NULL DEFAULT NOW()
```

> **Note:** The enums are PostgreSQL native enums. Changing their values requires a proper Drizzle migration — do not edit the enum values directly.

#### Applying schema changes

```bash
# Development — push schema directly (no migration file)
pnpm --filter @workspace/db run push

# Generate a migration file (for production deployments)
pnpm --filter @workspace/db run generate
pnpm --filter @workspace/db run migrate
```

---

## API Endpoints

All routes are prefixed with `/api`. The full OpenAPI contract is at `lib/api-spec/openapi.yaml`.

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/api/healthz` | Health check |

### Incidents

| Method | Path | Description |
|---|---|---|
| GET | `/api/incidents` | List incidents — filter by `crimeType`, `severity`, `district`, `status`, `limit`, `offset` |
| POST | `/api/incidents` | Report a new incident |
| GET | `/api/incidents/:id` | Get a single incident |
| PUT | `/api/incidents/:id` | Update an incident |
| DELETE | `/api/incidents/:id` | Delete an incident |

**POST /api/incidents — request body:**
```json
{
  "crimeType": "theft",
  "latitude": -17.8252,
  "longitude": 31.0335,
  "district": "Harare CBD",
  "severity": "medium",
  "occurredAt": "2026-07-07T10:30:00.000Z",
  "location": "Corner Samora / R. Mugabe Rd",
  "description": "Optional free-text notes",
  "status": "reported"
}
```

### Hotspots

| Method | Path | Description |
|---|---|---|
| GET | `/api/hotspots` | ML-generated hotspot clusters (DBSCAN-style spatial clustering) |
| GET | `/api/hotspots/heatmap` | Raw heatmap point data for Leaflet |

### Analytics

| Method | Path | Description |
|---|---|---|
| GET | `/api/analytics/summary` | Dashboard summary KPIs |
| GET | `/api/analytics/trends` | Monthly crime count trends |
| GET | `/api/analytics/by-type` | Breakdown by crime type |
| GET | `/api/analytics/by-district` | Breakdown by district |
| GET | `/api/analytics/recent` | Recent activity feed |
| GET | `/api/analytics/overview` | 24-hour provincial snapshot for command centre |
| GET | `/api/analytics/weekly-trend` | Rolling 7-day trend by crime category |

### ML Predictions

| Method | Path | Description |
|---|---|---|
| GET | `/api/predictions/forecast` | 30-day crime forecast (LSTM-inspired temporal model) |
| GET | `/api/predictions/risk-zones` | High-risk zone predictions (Random Forest-inspired) |
| GET | `/api/predictions/model-metrics` | Model performance — accuracy, F1, PAI |
| GET | `/api/predictions/model-registry` | Model registry with version, status, and metrics |

> **Implementation note:** All ML models are implemented as statistical approximations in Node.js (no Python dependency). Hotspot detection uses a DBSCAN-style spatial clustering algorithm; predictions use K-Means-inspired clustering and Random Forest-inspired risk scoring.

### Patrols

| Method | Path | Description |
|---|---|---|
| GET | `/api/patrols` | ML-driven patrol zone recommendations with priority, district, and coverage radius |

### Reports

| Method | Path | Description |
|---|---|---|
| GET | `/api/reports` | List auto-generated intelligence reports |
| POST | `/api/reports` | Generate a new report — body: `{ "type": "daily_briefing" \| "weekly_summary" \| "hotspot_analysis" \| "patrol_efficiency" }` |

### Admin

| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/users` | List platform users and roles |
| GET | `/api/admin/audit-log` | Immutable audit log entries |

---

## Frontend

```bash
pnpm --filter @workspace/geocrimeiq run dev
```

Starts on **port 25114** and is proxied at `/`.

### Authentication (demo)

The frontend ships with a session-scoped auth context and three demo accounts:

| Officer ID | PIN | Role |
|---|---|---|
| ZRP-ADM-001 | 2601 | Admin |
| ZRP-CMD-042 | 1984 | Commander |
| ZRP-ANL-007 | 4471 | Analyst |

---

## Development Workflow

```bash
# Full typecheck across all packages
pnpm run typecheck

# Build all packages
pnpm run build

# After editing openapi.yaml — regenerate hooks and Zod schemas
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes (dev only — no migration file)
pnpm --filter @workspace/db run push
```

### Golden rules

- **Never edit generated files** in `lib/api-client-react/src/generated/` or `lib/api-zod/src/generated/` — always edit `openapi.yaml` and re-run codegen.
- **Run codegen after every `openapi.yaml` change** before touching routes or frontend code.
- **Never use `console.log` in server code** — use `req.log` in route handlers and the singleton `logger` elsewhere (pino-based).
- The shared proxy routes `/api` to the API server and `/` to the frontend — do not add Vite proxy configs or hard-code ports.

---

## Dissertation Reference

This system was built in direct support of:

> *"Integrating Geographic Information Systems and Machine Learning for Crime Pattern Analysis"*
> Tapuwa Munashe Machekera

The ML components (hotspot detection, risk zone prediction, crime forecasting) implement the algorithmic approaches described in the dissertation as pure Node.js approximations, enabling deployment without a Python runtime.

---

## Licence

Academic project — Zimbabwe Republic Police, Harare Metropolitan Province.
