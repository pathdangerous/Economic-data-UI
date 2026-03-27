# Macro-Economic Data Platform — REST API Documentation

**Base URL:** `https://api.macroplatform.io/v1`

**Content-Type:** `application/json`

**Authentication:** All endpoints except Registration and Login require a Bearer token in the `Authorization` header:
```
Authorization: Bearer <access_token>
```

---

## Table of Contents

1. [Authentication & Registration](#1-authentication--registration)
2. [Users & Profile](#2-users--profile)
3. [KYC Verification](#3-kyc-verification)
4. [Reference Data](#4-reference-data)
5. [Catalog & Templates](#5-catalog--templates)
6. [Data Products](#6-data-products)
7. [Tracked Subscriptions](#7-tracked-subscriptions)
8. [One-off Runs (Exports)](#8-one-off-runs-exports)
9. [Event Intelligence](#9-event-intelligence)
10. [Evidence Vault](#10-evidence-vault)
11. [Event Agent](#11-event-agent)
12. [Feedback](#12-feedback)
13. [Admin — Feedback Inbox](#13-admin--feedback-inbox)
14. [AI Chat](#14-ai-chat)
15. [Error Responses](#15-error-responses)

---

## 1. Authentication & Registration

### POST /auth/register

Create a new user account.

**Request Body:**
```json
{
  "name": "Eleanor Sterling",
  "email": "eleanor@sterlingmacro.co",
  "password": "SecureP@ss123",
  "org": "Sterling Macro Strategies",
  "primaryRole": "analyst"
}
```

**Validation Rules:**
- `name` — Required, 2–100 characters
- `email` — Required, valid email format, must be unique
- `password` — Required, minimum 8 characters, must contain uppercase, lowercase, number, and special character
- `org` — Required, 2–200 characters
- `primaryRole` — Required, one of: `viewer`, `analyst`, `admin`

**Primary Role Descriptions:**

| Role | Description |
|---|---|
| `viewer` | Read-only access — can view dashboards and export data |
| `analyst` | Full access — can create products, manage subscriptions, and submit feedback |
| `admin` | All analyst permissions plus admin feedback inbox and user management |

**Response — 201 Created:**
```json
{
  "success": true,
  "message": "Account created. Please check your email to verify your address.",
  "data": {
    "userId": "usr_abc123",
    "email": "eleanor@sterlingmacro.co",
    "emailVerified": false
  }
}
```

**Error — 409 Conflict:**
```json
{
  "success": false,
  "error": "EMAIL_EXISTS",
  "message": "An account with this email already exists."
}
```

---

### POST /auth/verify-email

Verify user's email address using the token sent via email.

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUz..."
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "Email verified successfully."
}
```

**Error — 400 Bad Request:**
```json
{
  "success": false,
  "error": "TOKEN_EXPIRED",
  "message": "Verification link has expired. Request a new one."
}
```

---

### POST /auth/resend-verification

Resend the verification email.

**Request Body:**
```json
{
  "email": "eleanor@sterlingmacro.co"
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "Verification email sent."
}
```

---

### POST /auth/login

Authenticate and receive access/refresh tokens.

**Request Body:**
```json
{
  "email": "eleanor@sterlingmacro.co",
  "password": "SecureP@ss123"
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUz...",
    "refreshToken": "dGhpcyBpcyBhIH...",
    "expiresIn": 3600,
    "user": {
      "id": "usr_123",
      "name": "Eleanor Sterling",
      "email": "eleanor@sterlingmacro.co",
      "role": "admin",
      "org": "Sterling Macro Strategies",
      "kycStatus": "approved"
    }
  }
}
```

**Error — 401 Unauthorized:**
```json
{
  "success": false,
  "error": "INVALID_CREDENTIALS",
  "message": "Invalid email or password."
}
```

**Error — 403 Forbidden:**
```json
{
  "success": false,
  "error": "EMAIL_NOT_VERIFIED",
  "message": "Please verify your email before logging in."
}
```

**Error — 429 Too Many Requests:**
```json
{
  "success": false,
  "error": "TOO_MANY_ATTEMPTS",
  "message": "Account temporarily locked. Try again in 15 minutes.",
  "retryAfter": 900
}
```

---

### POST /auth/refresh

Refresh an expired access token.

**Request Body:**
```json
{
  "refreshToken": "dGhpcyBpcyBhIH..."
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUz...",
    "expiresIn": 3600
  }
}
```

---

### POST /auth/logout

Invalidate the current session.

**Headers:** `Authorization: Bearer <access_token>`

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

### POST /auth/forgot-password

Request a password reset email.

**Request Body:**
```json
{
  "email": "eleanor@sterlingmacro.co"
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "If an account exists with this email, a reset link has been sent."
}
```

---

### POST /auth/reset-password

Reset password using the token from the email.

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUz...",
  "newPassword": "NewSecureP@ss456"
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "Password updated successfully."
}
```

---

## 2. Users & Profile

### GET /users/me

Get the current authenticated user's profile.

**Response — 200 OK:**
```json
{
  "id": "usr_123",
  "name": "Eleanor Sterling",
  "email": "eleanor@sterlingmacro.co",
  "role": "admin",
  "org": "Sterling Macro Strategies",
  "kycStatus": "approved",
  "lastLoginAt": "2025-03-10T09:00:00Z",
  "createdAt": "2025-01-05T10:00:00Z"
}
```

### PATCH /users/me

Update the current user's profile.

**Request Body (partial):**
```json
{
  "name": "Eleanor M. Sterling",
  "org": "Sterling Macro Capital"
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "data": {
    "id": "usr_123",
    "name": "Eleanor M. Sterling",
    "org": "Sterling Macro Capital"
  }
}
```

### PATCH /users/me/password

Change password for the authenticated user.

**Request Body:**
```json
{
  "currentPassword": "SecureP@ss123",
  "newPassword": "NewSecureP@ss456"
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "Password updated."
}
```

---

## 3. KYC Verification

### POST /kyc/submit

Submit KYC verification application.

**Request Body:**
```json
{
  "identity": {
    "nationality": "United States",
    "countryOfResidence": "United States",
    "linkedIn": "https://linkedin.com/in/eleanor-sterling"
  },
  "organization": {
    "legalEntityName": "Sterling Macro Strategies LLC",
    "entityType": "investment_advisor",
    "aumSize": "500M-1B"
  },
  "compliance": {
    "amlAttestation": true,
    "internalUseOnly": true,
    "termsAgreed": true
  }
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "data": {
    "kycStatus": "pending",
    "submittedAt": "2025-03-10T09:00:00Z",
    "message": "Your KYC application is under review."
  }
}
```

### GET /kyc/status

Get the current KYC verification status.

**Response — 200 OK:**
```json
{
  "kycStatus": "approved",
  "submittedAt": "2025-03-10T09:00:00Z",
  "reviewedAt": "2025-03-11T14:00:00Z"
}
```

---

## 4. Reference Data

### GET /metadata

Get all reference data (regions, indicators, sources) in a single call.

**Response — 200 OK:**
```json
{
  "regions": [
    { "id": "g7", "name": "G7 Nations", "type": "group" },
    { "id": "us", "name": "United States", "type": "country" }
  ],
  "indicators": [
    { "id": "gdp_real", "name": "Real GDP Growth", "category": "GDP", "unit": "%" },
    { "id": "cpi_core", "name": "Core CPI Inflation", "category": "Inflation", "unit": "%" }
  ],
  "sources": [
    { "id": "fred", "name": "FRED (St. Louis Fed)", "reliability": "Very High", "coverage": 100 },
    { "id": "imf", "name": "IMF", "reliability": "High", "coverage": 95 }
  ]
}
```

### GET /regions

**Response — 200 OK:** Array of region objects.

### GET /indicators

**Query Parameters:**
- `category` (optional) — Filter by category: `GDP`, `Inflation`, `Labor`, `External`, `Fiscal`, `Financial`

**Response — 200 OK:** Array of indicator objects.

### GET /sources

**Response — 200 OK:** Array of source objects.

---

## 5. Catalog & Templates

### GET /catalog

List all available data product templates.

**Query Parameters:**
- `category` (optional) — Filter by category

**Response — 200 OK:**
```json
[
  {
    "id": "tpl_gdp",
    "name": "GDP Pack",
    "description": "Comprehensive GDP metrics including real growth, nominal output, and per-capita figures.",
    "category": "GDP",
    "indicatorIds": ["gdp_real", "gdp_nominal", "gdp_per_cap"],
    "supportedSources": ["wb", "imf", "fred"],
    "typicalFrequency": "quarterly",
    "coverageNotes": "Full coverage for G7 + BRICS. Quarterly releases with ~2 month lag.",
    "icon": "globe"
  }
]
```

### GET /catalog/:id

Get a specific template by ID.

**Response — 200 OK:** Single template object.

---

## 6. Data Products

### GET /products

List all data products for the authenticated user.

**Query Parameters:**
- `status` (optional) — `active`, `building`, `archived`

**Response — 200 OK:**
```json
[
  {
    "id": "prod_1",
    "name": "G7 Inflation Core Matrix",
    "description": "Aggregated core inflation metrics across G7 nations.",
    "createdAt": "2025-01-15T10:00:00Z",
    "status": "active",
    "indicators": ["cpi_core", "ppi_headline"],
    "regions": ["g7"],
    "metrics": {
      "momentum": 0.8,
      "volatility": 0.4,
      "regime": "Disinflation",
      "surpriseScore": -0.2
    }
  }
]
```

### GET /products/:id

Get a specific product by ID.

**Response — 200 OK:** Single product object with full metrics.

### POST /products

Create a new data product.

**Request Body:**
```json
{
  "name": "Eurozone Labor Trends",
  "description": "High-frequency labor market indicators for Eurozone economies.",
  "indicators": ["unemp_rate", "wage_growth", "participation"],
  "regions": ["eu"],
  "sources": ["imf", "wb"],
  "templateId": null
}
```

**Response — 201 Created:**
```json
{
  "success": true,
  "data": {
    "id": "prod_xyz789",
    "name": "Eurozone Labor Trends",
    "status": "active",
    "createdAt": "2025-03-10T09:00:00Z",
    "metrics": {
      "momentum": 0.45,
      "volatility": 0.62,
      "regime": "Transition",
      "surpriseScore": 0.15
    }
  }
}
```

### DELETE /products/:id

Archive/delete a data product.

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "Product archived."
}
```

---

## 7. Tracked Subscriptions

### GET /subscriptions

List all tracked subscriptions for the authenticated user.

**Query Parameters:**
- `status` (optional) — `fresh`, `updating`, `stale`

**Response — 200 OK:**
```json
[
  {
    "id": "sub_1",
    "templateId": "tpl_gdp",
    "name": "G7 GDP Tracker",
    "regions": ["g7"],
    "indicatorIds": ["gdp_real", "gdp_nominal", "gdp_per_cap"],
    "sources": ["imf", "wb"],
    "sourcePreference": "auto",
    "datePolicy": { "type": "rolling", "window": "5Y" },
    "refreshPolicy": { "cadence": "daily", "onRelease": true },
    "alerts": { "inApp": true, "email": false },
    "autoRefreshEnabled": true,
    "status": "fresh",
    "createdAt": "2025-01-10T08:00:00Z",
    "lastCheckedAt": "2025-03-10T07:00:00Z",
    "lastUpdatedAt": "2025-03-10T03:00:00Z",
    "nextCheckAt": "2025-03-10T13:00:00Z"
  }
]
```

### GET /subscriptions/:id

Get full subscription detail including update log, provenance, and chart data.

**Response — 200 OK:**
```json
{
  "id": "sub_1",
  "name": "G7 GDP Tracker",
  "status": "fresh",
  "updateLog": [
    {
      "id": "log_abc",
      "timestamp": "2025-03-10T03:00:00Z",
      "source": "IMF",
      "indicatorsUpdated": 2,
      "type": "NEW_DATA",
      "message": "Q4 2024 GDP figures released for G7 nations."
    }
  ],
  "provenance": [
    {
      "indicatorId": "gdp_real",
      "indicatorName": "Real GDP Growth",
      "chosenSource": "IMF",
      "fallbackSource": "World Bank",
      "confidence": 0.95,
      "lastUpdated": "2025-03-10T03:00:00Z"
    }
  ],
  "chartData": [
    { "date": "2023-01-01", "gdp_real": 2.1, "gdp_nominal": 25.4, "gdp_per_cap": 65200 }
  ]
}
```

### POST /subscriptions

Create a new tracked subscription.

**Request Body:**
```json
{
  "templateId": "tpl_gdp",
  "name": "G7 GDP Tracker",
  "regions": ["g7"],
  "indicatorIds": ["gdp_real", "gdp_nominal", "gdp_per_cap"],
  "sources": ["imf", "wb"],
  "sourcePreference": "auto",
  "datePolicy": { "type": "rolling", "window": "5Y" },
  "refreshPolicy": { "cadence": "daily", "onRelease": true },
  "alerts": { "inApp": true, "email": false },
  "autoRefreshEnabled": true,
  "eventConfig": {
    "enabled": true,
    "eventTypes": ["policy_regulation", "financial_crisis"],
    "regions": ["g7"]
  }
}
```

**Response — 201 Created:**
```json
{
  "success": true,
  "data": {
    "id": "sub_new123",
    "name": "G7 GDP Tracker",
    "status": "fresh",
    "createdAt": "2025-03-10T09:00:00Z",
    "nextCheckAt": "2025-03-10T15:00:00Z"
  }
}
```

### PATCH /subscriptions/:id

Update subscription configuration.

**Request Body (partial):**
```json
{
  "refreshPolicy": { "cadence": "every 6h", "onRelease": true },
  "alerts": { "inApp": true, "email": true }
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "data": { "id": "sub_1", "refreshPolicy": { "cadence": "every 6h", "onRelease": true } }
}
```

### POST /subscriptions/:id/check

Trigger an immediate data check for a subscription.

**Response — 200 OK:**
```json
{
  "success": true,
  "data": {
    "status": "fresh",
    "updated": true,
    "newLogEntry": {
      "id": "log_xyz",
      "timestamp": "2025-03-10T09:05:00Z",
      "source": "IMF",
      "indicatorsUpdated": 2,
      "type": "NEW_DATA",
      "message": "New monthly data point added for all tracked indicators."
    }
  }
}
```

### POST /subscriptions/:id/toggle-refresh

Toggle auto-refresh on/off.

**Response — 200 OK:**
```json
{
  "success": true,
  "data": {
    "id": "sub_1",
    "autoRefreshEnabled": false,
    "status": "stale"
  }
}
```

### POST /subscriptions/:id/pause

Pause a subscription (disable auto-refresh and set status to stale).

**Response — 200 OK:**
```json
{
  "success": true,
  "data": { "id": "sub_1", "autoRefreshEnabled": false, "status": "stale" }
}
```

### DELETE /subscriptions/:id

Remove a tracked subscription.

**Response — 200 OK:**
```json
{
  "success": true,
  "message": "Subscription removed."
}
```

---

## 8. One-off Runs (Exports)

### GET /runs

List all one-off export runs.

**Query Parameters:**
- `status` (optional) — `completed`, `processing`, `failed`

**Response — 200 OK:**
```json
[
  {
    "id": "run_1",
    "name": "G7 GDP Snapshot — Q4 2024",
    "regions": ["g7"],
    "indicatorIds": ["gdp_real", "gdp_nominal"],
    "sources": ["imf", "wb"],
    "dateRange": { "start": "2020-01-01", "end": "2025-03-01" },
    "frequency": "quarterly",
    "status": "completed",
    "createdAt": "2025-03-08T12:00:00Z"
  }
]
```

### GET /runs/:id

Get full run detail including chart data and provenance.

**Response — 200 OK:** Run object with `chartData` and `provenance` arrays (same structure as subscription detail).

### POST /runs

Create a new one-off data export.

**Request Body:**
```json
{
  "name": "BRICS Inflation Snapshot",
  "regions": ["brics"],
  "indicatorIds": ["cpi_core", "cpi_headline"],
  "sources": ["imf", "wb"],
  "dateRange": { "start": "2022-01-01", "end": "2025-03-01" },
  "frequency": "monthly"
}
```

**Response — 201 Created:**
```json
{
  "success": true,
  "data": {
    "id": "run_xyz789",
    "name": "BRICS Inflation Snapshot",
    "status": "processing",
    "createdAt": "2025-03-10T09:00:00Z"
  }
}
```

### GET /runs/:id/export

Download the run data as a file.

**Query Parameters:**
- `format` (required) — `csv`, `json`, `xlsx`

**Response — 200 OK:**
- Content-Type: `text/csv`, `application/json`, or `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- Content-Disposition: `attachment; filename="run_xyz789.csv"`
- Body: File content

---

## 9. Event Intelligence

### GET /events

List all macro events.

**Query Parameters:**
- `type` (optional) — `war_conflict`, `natural_calamity`, `policy_regulation`, `financial_crisis`, `pandemic_health`, `commodity_shock`
- `severity` (optional) — `1` to `5`
- `region` (optional) — Region ID
- `sort` (optional) — `startDate` (default), `severity`
- `order` (optional) — `asc`, `desc` (default)

**Response — 200 OK:**
```json
[
  {
    "id": "evt_1",
    "title": "Red Sea Shipping Disruption",
    "type": "war_conflict",
    "severity": 4,
    "regions": ["g7", "eu"],
    "startDate": "2024-12-15",
    "endDate": null,
    "summary": "Houthi attacks on commercial shipping in the Red Sea...",
    "tags": ["shipping", "trade", "energy"],
    "linkedIndicators": [
      { "indicatorName": "Trade Balance", "indicatorId": "trade_bal", "linkConfidence": 0.92 }
    ],
    "predictedImpacts": [
      {
        "indicatorGroup": "External",
        "direction": "down",
        "magnitude": "high",
        "confidence": 0.88,
        "rationale": "Shipping costs increase, trade volumes decline."
      }
    ]
  }
]
```

### GET /events/:id

Get full event detail with all linked indicators and predicted impacts.

**Response — 200 OK:** Single event object with complete `linkedIndicators` and `predictedImpacts` arrays.

### GET /events/top

Get top events affecting a specific product.

**Query Parameters:**
- `productId` (required) — Product or subscription ID
- `limit` (optional) — Default 5

**Response — 200 OK:** Array of event objects relevant to the product's indicators and regions.

---

## 10. Evidence Vault

### GET /evidence

List evidence documents collected by the agent.

**Query Parameters:**
- `source` (optional) — `NSO`, `UN_Bulletin`, `Central_Bank`, `News`, `Disaster_DB`
- `eventId` (optional) — Filter documents linked to a specific event
- `sort` (optional) — `publishedAt` (default)
- `order` (optional) — `desc` (default)

**Response — 200 OK:**
```json
[
  {
    "id": "evi_1",
    "source": "Central_Bank",
    "title": "ECB Monetary Policy Decision — March 2025",
    "publishedAt": "2025-03-06",
    "url": "https://ecb.europa.eu/...",
    "snippet": "The Governing Council decided to lower the key rate by 25bps...",
    "extractedEntities": ["ECB", "interest rate", "inflation"],
    "linkedEventIds": ["evt_3"],
    "linkedIndicatorNames": ["Central Bank Policy Rate", "Core CPI Inflation"]
  }
]
```

### GET /evidence/:id

Get a specific evidence document.

**Response — 200 OK:** Single evidence document object.

---

## 11. Event Agent

### GET /agent/status

Get the current state of the Event Intelligence agent.

**Response — 200 OK:**
```json
{
  "state": "IDLE",
  "lastRunAt": "2025-03-10T06:00:00Z",
  "lastError": null,
  "stats": {
    "docsIngested": 1247,
    "eventsUpdated": 8,
    "indicatorsLinked": 34
  }
}
```

### GET /agent/logs

Get agent activity logs.

**Query Parameters:**
- `level` (optional) — `info`, `warn`, `error`
- `limit` (optional) — Default 50

**Response — 200 OK:**
```json
[
  {
    "timestamp": "2025-03-10T06:00:12Z",
    "level": "info",
    "message": "Cycle complete. Ingested 12 documents, updated 2 events."
  }
]
```

---

## 12. Feedback

### POST /feedback

Submit feedback on a data product or run.

**Request Body:**
```json
{
  "productId": "sub_1",
  "productName": "G7 GDP Tracker",
  "productRunId": null,
  "type": "OVERALL",
  "rating": 4,
  "tags": ["Accurate", "Timely"],
  "comment": "Very useful for our quarterly review process.",
  "issues": [],
  "uxRatings": null,
  "eventHelpful": null,
  "eventConfidence": null
}
```

**Feedback Types & Expected Fields:**

| Type | Required Fields |
|---|---|
| `OVERALL` | `rating` (1–5), `tags` (string[]), `comment` |
| `MAPPING` | `issues` (array of issue objects) |
| `UX` | `uxRatings` (`{ filters, charts, performance, layout }` — each 1–5) |
| `SUMMARY` | `comment`, `eventHelpful` (boolean), `eventConfidence` (1–5) |
| `EVENT` | `eventHelpful` (boolean), `eventConfidence` (1–5), `comment` |

**Issue Object (for MAPPING type):**
```json
{
  "indicator": "gdp_real",
  "issueType": "Wrong source",
  "expectedSource": "Eurostat",
  "expectedCode": "NAIDA_10_GDP",
  "severity": "HIGH",
  "notes": "Eurozone GDP should come from Eurostat, not IMF WEO estimates."
}
```

**Issue Types:** `Wrong mapping`, `Wrong source`, `Missing coverage`, `Wrong units`, `Frequency mismatch`

**Severity Levels:** `LOW`, `MED`, `HIGH`

**Response — 201 Created:**
```json
{
  "success": true,
  "data": {
    "id": "fb_xyz789",
    "timestamp": "2025-03-10T09:00:00Z",
    "status": "RECEIVED",
    "type": "OVERALL"
  }
}
```

### GET /feedback

List feedback submitted by the authenticated user.

**Query Parameters:**
- `productId` (optional) — Filter by product/subscription
- `type` (optional) — `OVERALL`, `MAPPING`, `UX`, `SUMMARY`, `EVENT`

**Response — 200 OK:** Array of feedback objects.

---

## 13. Admin — Feedback Inbox

**All endpoints in this section require `role: admin`.**

### GET /admin/feedback

List all feedback across all users and products.

**Query Parameters:**
- `type` (optional) — `OVERALL`, `MAPPING`, `UX`, `SUMMARY`, `EVENT`
- `status` (optional) — `RECEIVED`, `IN_REVIEW`, `RESOLVED`
- `productId` (optional) — Filter by product
- `page` (optional) — Default 1
- `limit` (optional) — Default 25

**Response — 200 OK:**
```json
{
  "data": [
    {
      "id": "fb_seed_01",
      "timestamp": "2025-03-10T09:30:00Z",
      "productId": "sub_g7_gdp",
      "productName": "G7 GDP Tracker",
      "productRunId": null,
      "userId": "usr_456",
      "userName": "James Chen",
      "userEmail": "jchen@globalfund.com",
      "type": "OVERALL",
      "rating": 4,
      "tags": ["Accurate", "Timely"],
      "comment": "Very useful for our quarterly review process.",
      "issues": [],
      "uxRatings": null,
      "eventHelpful": null,
      "eventConfidence": null,
      "status": "RECEIVED",
      "adminNote": null
    }
  ],
  "total": 6,
  "page": 1,
  "limit": 25
}
```

### GET /admin/feedback/summary

Get feedback summary counts.

**Response — 200 OK:**
```json
{
  "total": 6,
  "received": 4,
  "inReview": 1,
  "resolved": 1
}
```

### GET /admin/feedback/:id

Get full detail of a single feedback item.

**Response — 200 OK:** Complete feedback object including issues, UX ratings, and admin note.

### PATCH /admin/feedback/:id/status

Update the status of a feedback item.

**Request Body:**
```json
{
  "status": "IN_REVIEW"
}
```

**Valid Transitions:**
- `RECEIVED` → `IN_REVIEW` or `RESOLVED`
- `IN_REVIEW` → `RESOLVED` or `RECEIVED`
- `RESOLVED` → `IN_REVIEW`

**Response — 200 OK:**
```json
{
  "success": true,
  "data": { "id": "fb_seed_01", "status": "IN_REVIEW" }
}
```

### PUT /admin/feedback/:id/note

Add or update an admin note on a feedback item.

**Request Body:**
```json
{
  "note": "Escalated to data engineering team for source review."
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "data": { "id": "fb_seed_02", "adminNote": "Escalated to data engineering team for source review." }
}
```

---

## 14. AI Chat

### GET /chat/sessions

List previous chat sessions.

**Response — 200 OK:**
```json
[
  { "id": "chat_1", "title": "US Inflation Trends vs EU", "date": "2025-02-20" },
  { "id": "chat_2", "title": "Impact of rate cuts on EM FX", "date": "2025-02-18" }
]
```

### POST /chat/sessions

Create a new chat session.

**Request Body:**
```json
{
  "title": "Japan yield curve analysis"
}
```

**Response — 201 Created:**
```json
{
  "success": true,
  "data": { "id": "chat_xyz", "title": "Japan yield curve analysis", "date": "2025-03-10" }
}
```

### POST /chat/sessions/:id/messages

Send a message and receive an AI response.

**Request Body:**
```json
{
  "message": "Compare US and EU inflation trends over the last 2 years."
}
```

**Response — 200 OK:**
```json
{
  "success": true,
  "data": {
    "userMessage": { "role": "user", "content": "Compare US and EU inflation trends..." },
    "assistantMessage": {
      "role": "assistant",
      "content": "Based on the data from your tracked subscriptions...",
      "citations": ["sub_2"],
      "chartSuggestion": {
        "indicatorIds": ["cpi_core", "cpi_headline"],
        "regions": ["us", "eu"],
        "dateRange": { "start": "2023-03-01", "end": "2025-03-01" }
      }
    }
  }
}
```

---

## 15. Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error description."
}
```

### Standard HTTP Status Codes

| Status | Meaning | When Used |
|---|---|---|
| 200 | OK | Successful read or update |
| 201 | Created | Successful resource creation |
| 400 | Bad Request | Validation errors, malformed input |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient role (e.g., non-admin accessing admin endpoints) |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Duplicate resource (e.g., email already exists) |
| 422 | Unprocessable Entity | Valid format but business logic prevents action |
| 429 | Too Many Requests | Rate limit exceeded (login attempts, API calls) |
| 500 | Internal Server Error | Unexpected server failure |

### Common Error Codes

| Code | Description |
|---|---|
| `INVALID_CREDENTIALS` | Wrong email or password |
| `EMAIL_EXISTS` | Registration with an existing email |
| `EMAIL_NOT_VERIFIED` | Login attempt before email verification |
| `TOKEN_EXPIRED` | Verification or reset token has expired |
| `TOKEN_INVALID` | Token is malformed or already used |
| `TOO_MANY_ATTEMPTS` | Too many failed login attempts |
| `KYC_REQUIRED` | Action requires approved KYC status |
| `ADMIN_REQUIRED` | Endpoint requires admin role |
| `RESOURCE_NOT_FOUND` | Requested ID does not exist |
| `VALIDATION_ERROR` | One or more fields failed validation |

### Validation Error Detail

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "Request validation failed.",
  "details": [
    { "field": "email", "message": "Invalid email format." },
    { "field": "password", "message": "Must be at least 8 characters." }
  ]
}
```

---

## Rate Limits

| Endpoint Group | Limit |
|---|---|
| Authentication (login, register) | 10 requests per minute per IP |
| General API | 100 requests per minute per user |
| Data exports | 10 requests per hour per user |
| AI Chat | 30 messages per hour per user |

Rate limit headers included in every response:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1710064800
```
