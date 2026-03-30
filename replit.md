# Macro-Economic Data Platform

## Overview

Single flat React + Vite project (no monorepo). All data is mocked — no real backend or database.

## Stack

- **Runtime**: Node.js 24
- **Package manager**: npm
- **Framework**: React 19 + Vite 7
- **Language**: TypeScript 5.9
- **Styling**: Tailwind CSS 4 + shadcn/ui (New York style)
- **Routing**: wouter
- **State**: zustand, @tanstack/react-query
- **Charts**: recharts
- **Animation**: framer-motion
- **Forms**: react-hook-form + zod

## Structure

```text
macro-platform/
├── src/                  # Application source
│   ├── App.tsx           # Router and route definitions
│   ├── main.tsx          # Entry point
│   ├── index.css         # Tailwind + theme variables
│   ├── components/       # UI components (layout/, ui/, feedback/, etc.)
│   ├── hooks/            # Custom hooks (use-auth, use-api, etc.)
│   ├── lib/              # Utilities, mock data, stores
│   └── pages/            # Page components
├── public/               # Static assets (favicon, images)
├── docs/                 # API docs, database schemas, flowcharts
├── index.html            # HTML entry
├── vite.config.ts        # Vite config (works on Replit and locally)
├── tsconfig.json         # TypeScript config
├── components.json       # shadcn/ui config
└── package.json          # Dependencies and scripts
```

## Scripts

- `npm run dev` — Start dev server (port from PORT env var, fallback 5173)
- `npm run build` — Production build to `dist/`
- `npm run preview` — Preview production build
- `npm run typecheck` — Run TypeScript type checking

## Running Locally

```bash
npm install
npm run dev
```

The app opens at http://localhost:5173.

## Running on Replit

The workflow runs `npm run dev`. Vite reads the `PORT` environment variable and includes Replit-specific plugins (runtime error overlay, cartographer, dev banner) when `REPL_ID` is set.

## Key Features

- Auth starts pre-authenticated with a mock admin user (Eleanor Sterling)
- "Subscription" means tracking a data product for auto-updating dashboards (NOT paid plans)
- Mock scheduler simulates data refresh cycles with zustand store
- Pages:
  - `/` — Marketing landing page
  - `/auth/login`, `/auth/register`, `/auth/kyc` — Auth flow with KYC wizard
  - `/app` — Dashboard overview with stats, recent products, tracked dashboards
  - `/app/products` — My data products list
  - `/app/new` — Entry choice: "Use a Template" or "Build Custom"
  - `/app/new/template` — Template picker with 6-step config wizard
  - `/app/new/custom` — Custom builder wizard
  - `/app/create/run/:id` — One-off run detail with charts and downloads
  - `/app/catalog` — Data product template catalog
  - `/app/subscriptions` — Tracked dashboards list
  - `/app/subscriptions/:id` — Subscription detail with charts and timeline
  - `/app/events` — Event Feed with filters
  - `/app/events/library` — Event library with table/grid toggle
  - `/app/events/:id` — Event detail with 4 tabs
  - `/app/events/agent` — Agent Monitor
  - `/app/events/evidence` — Evidence Vault
  - `/app/chat` — AI chat interface
  - `/app/dashboards` — Dashboard templates hub
  - `/app/history` — Activity history
  - `/app/feedback` — Feedback submission
  - `/app/requests` — Dataset requests
  - `/app/settings` — Account settings
  - `/app/admin/feedback` — Admin Feedback Inbox
- Key source files:
  - `src/App.tsx` — Router
  - `src/hooks/use-auth.ts` — Auth zustand store
  - `src/hooks/use-api.ts` — Mock data hooks
  - `src/lib/mockData.ts` — Mock data and types
  - `src/lib/scheduler.ts` — Mock scheduler with zustand
  - `src/lib/eventData.ts` — Event intelligence mock data
  - `src/lib/feedbackStore.ts` — Feedback zustand store
  - `src/components/layout/AppShell.tsx` — Sidebar layout
