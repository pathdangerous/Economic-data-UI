# Macro-Economic Data Platform

A comprehensive macro-economic data product platform wireframe/UI prototype built with React, Vite, and Tailwind CSS. All data is mocked — no backend required.

## Prerequisites

- **Node.js** v18, v20, or v22 LTS (avoid v24 — some packages may not yet support it)
- **pnpm** (install with `npm install -g pnpm`)

## Setup

```bash
pnpm install
```

## Run

```bash
pnpm dev
```

The app will be available at **http://localhost:5173**

## Build for Production

```bash
pnpm build
pnpm preview
```

## Features

- **Dashboard Overview** with key metrics and activity feed
- **Data Product Creation** via Template-Based or Custom Builder wizards (7-step flow)
- **Tracked Subscriptions** (auto-updating dashboards) with refresh policies and provenance tracking
- **One-off Exports** with CSV/JSON/Excel download
- **Event Intelligence** — macro-event tracking, impact analysis, agent monitoring, evidence vault
- **Feedback System** — 4-tab feedback drawer, inline feedback components, admin inbox
- **Catalog** with pre-built indicator packs (GDP, Inflation, Labor, External, Fiscal, Financial)
- **KYC Verification** wizard
- **Role-based access** (viewer, analyst, admin)

## Mock Login

The app auto-logs in as **Eleanor Sterling** (admin role). Navigate to `/auth/login` to see the login page.

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 4
- Radix UI (shadcn/ui components)
- Recharts (charts)
- Zustand (state management)
- Wouter (routing)
- TanStack React Query
- Framer Motion (animations)
