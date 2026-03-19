# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.

### `artifacts/macro-platform` (`@workspace/macro-platform`)

React + Vite UI prototype for a Macro-Economic Data Product Platform. All data is mocked (no real backend). Uses wouter for routing, zustand for auth/scheduler state, @tanstack/react-query, recharts, framer-motion, react-hook-form, lucide-react.

- Preview path: `/` (root)
- Auth starts pre-authenticated with a mock admin user (Eleanor Sterling)
- "Subscription" means tracking a data product for auto-updating dashboards (NOT paid plans)
- Mock scheduler (`src/lib/scheduler.ts`) simulates data refresh cycles with zustand store
- Pages:
  - `/` — Marketing landing page
  - `/auth/login`, `/auth/register`, `/auth/kyc` — Auth flow with KYC wizard
  - `/app` — Dashboard overview with stats, recent products, tracked dashboards
  - `/app/products` — My data products list
  - `/app/new` — Entry choice page: "Use a Template" or "Build Custom" (two large cards)
  - `/app/new/template` — Template picker with search/filters + 6-step config wizard (regions, indicators, date, sources, output type, review)
  - `/app/new/custom` — Custom builder wizard (regions, indicators, date, sources, output type, review)
  - `/app/create/run/:id` — One-off run detail: charts, provenance, CSV/JSON/download buttons
  - `/app/catalog` — Data product template catalog (also accessible from sidebar)
  - `/app/subscriptions` — Tracked dashboards list with filters, status badges, check/pause actions
  - `/app/subscriptions/:id` — Subscription detail: time series chart, data freshness card, update log timeline, provenance table
  - `/app/create` — Legacy multi-step data product creation wizard
  - `/app/products/:id` — Product detail with metrics and time series
  - `/app/chat` — AI chat interface
  - `/app/dashboards` — Dashboard templates hub
  - `/app/history` — Activity history
  - `/app/feedback` — Feedback submission
  - `/app/requests` — Dataset requests
  - `/app/settings` — Account settings with KYC status, profile, API keys
- Both template and custom flows support two output types: Subscribe (tracked dashboard) or One-off Export
- Event Intelligence feature:
  - `/app/events` — Event Feed with filters (region, type, severity) and event cards
  - `/app/events/library` — Searchable event library with table/grid toggle
  - `/app/events/:id` — Event detail with 4 tabs (Overview, Evidence, Indicator Linkage, Predicted Impacts)
  - `/app/events/agent` — Agent Monitor with status, logs, "Run Now"
  - `/app/events/evidence` — Evidence Vault document list with detail drawer
  - Mock data: `src/lib/eventData.ts` — 8 events, 10 evidence docs, agent status/logs, types (Event, EvidenceDocument, AgentStatus)
  - Wizards (CustomBuilder + TemplatePicker) have 7 steps including "Events" step for event-based analysis config
  - SubscriptionDetail: Event Impact card + chart event markers toggle (ReferenceLine)
  - RunDetail: Event-based Impact Summary section with event cards + impact table
- Feedback on Data Products feature:
  - `src/lib/feedbackStore.ts` — Zustand store with FeedbackItem type, 6 seed entries, CRUD operations (add, updateStatus, addAdminNote)
  - `src/components/feedback/FeedbackDrawer.tsx` — Right-side Sheet with 4 tabs (Overall Rating, Data Issues, Dashboard/UX, Event Summary); star ratings, issue rows, usefulness tags
  - `src/components/feedback/SummaryFeedback.tsx` — Inline "Was this helpful?" Yes/No with follow-up textarea and indicator selection
  - `src/components/feedback/ExportFeedbackCard.tsx` — Post-download card with "Report a data issue" CTA opening drawer on MAPPING tab
  - `/app/admin/feedback` — Admin Feedback Inbox with table, filters (type/status/product), detail drawer, status updates, admin notes; admin-only route (AdminRoute checks role)
  - SubscriptionDetail: "Give Feedback" button + SummaryFeedback inline component at bottom
  - RunDetail: "Give Feedback" button + ExportFeedbackCard after downloads
  - Products: Feedback quick-action icon per product card
  - AppShell: "Admin" section in sidebar with "Feedback Inbox" link (shown only for admin role)
- Key files: `src/App.tsx` (router), `src/hooks/use-auth.ts` (zustand store), `src/hooks/use-api.ts` (mock data hooks), `src/lib/mockData.ts` (mock data + types), `src/lib/scheduler.ts` (mock scheduler with zustand + runs store), `src/lib/eventData.ts` (event intelligence mock data), `src/lib/feedbackStore.ts` (feedback zustand store), `src/components/layout/AppShell.tsx` (sidebar layout)
