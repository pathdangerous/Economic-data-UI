# Macro-Economic Data Platform — Database Schema Reference

This document describes the recommended PostgreSQL database schemas for the Macro-Economic Data Platform. The schemas are organized into 10 logical groups covering all application features.

---

## Table of Contents

1. [Users & Authentication](#1-users--authentication)
2. [Reference Data (Lookups)](#2-reference-data-lookups)
3. [Catalog & Templates](#3-catalog--templates)
4. [Data Products](#4-data-products)
5. [Tracked Subscriptions](#5-tracked-subscriptions)
6. [One-off Runs (Export Jobs)](#6-one-off-runs-export-jobs)
7. [Time Series Data](#7-time-series-data)
8. [Event Intelligence](#8-event-intelligence)
9. [Feedback System](#9-feedback-system)
10. [Miscellaneous](#10-miscellaneous)

---

## 1. Users, Authentication & Registration

### `users`

Core user accounts with role-based access and KYC verification status.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `usr_123` |
| name | text | NOT NULL | Full display name |
| email | text | NOT NULL, UNIQUE | Login identifier |
| password_hash | text | NOT NULL | Bcrypt/argon2 hashed password (never store plaintext) |
| role | text | NOT NULL, DEFAULT `'viewer'` | One of: `viewer`, `analyst`, `admin` |
| org | text | NOT NULL | Organization name |
| kyc_status | text | NOT NULL, DEFAULT `'none'` | One of: `pending`, `approved`, `rejected`, `none` |
| email_verified | boolean | NOT NULL, DEFAULT false | Set to true after email verification |
| is_active | boolean | NOT NULL, DEFAULT true | Soft-disable account without deleting |
| last_login_at | timestamp | | Updated on each successful login |
| created_at | timestamp | NOT NULL, DEFAULT now() | |
| updated_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `UNIQUE(email)`

**Role definitions:**
- `viewer` — Read-only access to dashboards and exports
- `analyst` — Can create and manage data products, subscriptions, and runs
- `admin` — Full access including the Feedback Inbox and system configuration

### `email_verification_tokens`

Tokens sent via email to verify a user's email address during registration.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| user_id | text | NOT NULL, FK → `users(id)` ON DELETE CASCADE | |
| token | text | NOT NULL, UNIQUE | Cryptographically random token |
| expires_at | timestamp | NOT NULL | Typically 24 hours after creation |
| used_at | timestamp | | Set when the user clicks the link |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `UNIQUE(token)`, `INDEX(user_id)`

**Flow:** Registration creates a user with `email_verified = false`, generates a token, and sends an email. Clicking the link marks the token as used and sets `email_verified = true`.

### `password_reset_tokens`

Tokens for the "Forgot Password" flow.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| user_id | text | NOT NULL, FK → `users(id)` ON DELETE CASCADE | |
| token | text | NOT NULL, UNIQUE | Cryptographically random token |
| expires_at | timestamp | NOT NULL | Typically 1 hour after creation |
| used_at | timestamp | | Set when the user resets their password |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `UNIQUE(token)`, `INDEX(user_id)`

**Flow:** User requests a password reset → token is generated and emailed → user clicks link and enters new password → `password_hash` is updated and token marked as used.

### `sessions`

Server-side session tracking for authenticated users.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | Session ID (stored in HTTP-only cookie) |
| user_id | text | NOT NULL, FK → `users(id)` ON DELETE CASCADE | |
| ip_address | text | | IP at time of login |
| user_agent | text | | Browser/client identifier |
| expires_at | timestamp | NOT NULL | Session expiry (e.g. 7 days from login) |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `INDEX(user_id)`, `INDEX(expires_at)`

**Notes:**
- A periodic cleanup job should delete rows where `expires_at < now()`.
- Logging out deletes the session row (immediate invalidation).
- Admins can view/revoke active sessions for any user.

### `login_attempts`

Rate-limiting and audit trail for login activity.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| email | text | NOT NULL | Email used in the attempt (may not match a real user) |
| ip_address | text | NOT NULL | |
| success | boolean | NOT NULL | Whether login succeeded |
| failure_reason | text | | e.g. `invalid_password`, `account_disabled`, `email_not_verified` |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `INDEX(email, created_at DESC)`, `INDEX(ip_address, created_at DESC)`

**Usage:**
- Query recent failed attempts by email or IP to enforce lockout policies (e.g. 5 failed attempts in 15 minutes → temporary lockout).
- Provides an audit log for security reviews.

### `invitations`

Organization-level user invitations (admin invites a colleague).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| email | text | NOT NULL | Invitee's email |
| org | text | NOT NULL | Organization they're being invited to |
| role | text | NOT NULL, DEFAULT `'viewer'` | Pre-assigned role |
| invited_by | text | NOT NULL, FK → `users(id)` | Admin who sent the invite |
| token | text | NOT NULL, UNIQUE | Invitation link token |
| status | text | NOT NULL, DEFAULT `'pending'` | `pending`, `accepted`, `expired`, `revoked` |
| expires_at | timestamp | NOT NULL | Typically 7 days |
| accepted_at | timestamp | | When the invitee registered |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `UNIQUE(token)`, `INDEX(email)`, `INDEX(org)`

**Flow:** Admin sends invitation → invitee receives email with link → clicking it pre-fills registration with org and role → on registration, invitation status changes to `accepted`.

---

## 2. Reference Data (Lookups)

### `regions`

Geographic regions and country groups used to scope indicator data.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `g7`, `us`, `brics` |
| name | text | NOT NULL | e.g. "G7 Nations", "United States" |
| type | text | NOT NULL | `group` or `country` |

### `indicators`

Macroeconomic indicator definitions.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `gdp_real`, `cpi_core` |
| name | text | NOT NULL | e.g. "Real GDP Growth" |
| category | text | NOT NULL | e.g. `GDP`, `Inflation`, `Labor`, `External`, `Fiscal`, `Financial` |
| unit | text | NOT NULL | e.g. `%`, `USD Trillions`, `bps` |

### `sources`

External data provider definitions.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `fred`, `imf`, `wb` |
| name | text | NOT NULL | e.g. "FRED (St. Louis Fed)" |
| reliability | text | NOT NULL | e.g. `High`, `Very High` |
| coverage | integer | NOT NULL | Percentage 0–100 |

---

## 3. Catalog & Templates

### `catalog_templates`

Pre-built data product templates available in the catalog.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `tpl_gdp` |
| name | text | NOT NULL | e.g. "GDP Pack" |
| description | text | NOT NULL | |
| category | text | NOT NULL | e.g. `GDP`, `Inflation` |
| typical_frequency | text | NOT NULL | `daily`, `monthly`, or `quarterly` |
| coverage_notes | text | | |
| icon | text | | Icon identifier for UI |

### `catalog_template_indicators`

Junction table: which indicators each template includes.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| template_id | text | NOT NULL, FK → `catalog_templates(id)` ON DELETE CASCADE | |
| indicator_id | text | NOT NULL, FK → `indicators(id)` ON DELETE CASCADE | |

**Primary Key:** `(template_id, indicator_id)`

### `catalog_template_sources`

Junction table: which data sources each template supports.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| template_id | text | NOT NULL, FK → `catalog_templates(id)` ON DELETE CASCADE | |
| source_id | text | NOT NULL, FK → `sources(id)` ON DELETE CASCADE | |

**Primary Key:** `(template_id, source_id)`

---

## 4. Data Products

### `products`

User-created data products (custom-built or template-based).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `prod_1` |
| user_id | text | NOT NULL, FK → `users(id)` | Creator |
| name | text | NOT NULL | |
| description | text | | |
| status | text | NOT NULL, DEFAULT `'building'` | `active`, `building`, `archived` |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `INDEX(user_id)`, `INDEX(status)`

### `product_indicators`

Junction table: product ↔ indicators.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| product_id | text | NOT NULL, FK → `products(id)` ON DELETE CASCADE | |
| indicator_id | text | NOT NULL, FK → `indicators(id)` ON DELETE CASCADE | |

**Primary Key:** `(product_id, indicator_id)`

### `product_regions`

Junction table: product ↔ regions.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| product_id | text | NOT NULL, FK → `products(id)` ON DELETE CASCADE | |
| region_id | text | NOT NULL, FK → `regions(id)` ON DELETE CASCADE | |

**Primary Key:** `(product_id, region_id)`

### `product_metrics`

Computed/cached analytics per product (refreshed periodically).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| product_id | text | PRIMARY KEY, FK → `products(id)` ON DELETE CASCADE | One row per product |
| momentum | real | | Trend strength score |
| volatility | real | | Variability score |
| regime | text | | e.g. "Disinflation", "Stagflation Risk", "Fiscal Expansion" |
| surprise_score | real | | Deviation from consensus |
| updated_at | timestamp | NOT NULL, DEFAULT now() | Last recalculation time |

---

## 5. Tracked Subscriptions

A "Subscription" in this platform means **tracking a dashboard for automatic updates** — it is not related to billing or paid tiers.

### `subscriptions`

Tracked dashboard configurations with refresh policies.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `sub_1` |
| user_id | text | NOT NULL, FK → `users(id)` | |
| template_id | text | FK → `catalog_templates(id)`, nullable | null if custom-built |
| name | text | NOT NULL | e.g. "G7 GDP Tracker" |
| source_preference | text | NOT NULL, DEFAULT `'auto'` | `auto` (system picks best) or `locked` (user-chosen) |
| date_policy_type | text | NOT NULL | `rolling` or `fixed` |
| date_policy_window | text | | e.g. "5Y", "3Y" — used when type = `rolling` |
| date_policy_start | date | | Used when type = `fixed` |
| date_policy_end | date | | Used when type = `fixed` |
| refresh_cadence | text | NOT NULL | e.g. "daily", "every 6h", "weekly" |
| refresh_on_release | boolean | NOT NULL, DEFAULT false | Trigger refresh when source publishes |
| alert_in_app | boolean | NOT NULL, DEFAULT true | |
| alert_email | boolean | NOT NULL, DEFAULT false | |
| auto_refresh_enabled | boolean | NOT NULL, DEFAULT true | |
| status | text | NOT NULL, DEFAULT `'fresh'` | `fresh`, `updating`, `stale` |
| created_at | timestamp | NOT NULL, DEFAULT now() | |
| last_checked_at | timestamp | | |
| last_updated_at | timestamp | | |
| next_check_at | timestamp | | |

**Indexes:** `INDEX(user_id)`, `INDEX(status)`

### `subscription_regions`

| Column | Type | Constraints |
|---|---|---|
| subscription_id | text | NOT NULL, FK → `subscriptions(id)` ON DELETE CASCADE |
| region_id | text | NOT NULL, FK → `regions(id)` ON DELETE CASCADE |

**Primary Key:** `(subscription_id, region_id)`

### `subscription_indicators`

| Column | Type | Constraints |
|---|---|---|
| subscription_id | text | NOT NULL, FK → `subscriptions(id)` ON DELETE CASCADE |
| indicator_id | text | NOT NULL, FK → `indicators(id)` ON DELETE CASCADE |

**Primary Key:** `(subscription_id, indicator_id)`

### `subscription_sources`

| Column | Type | Constraints |
|---|---|---|
| subscription_id | text | NOT NULL, FK → `subscriptions(id)` ON DELETE CASCADE |
| source_id | text | NOT NULL, FK → `sources(id)` ON DELETE CASCADE |

**Primary Key:** `(subscription_id, source_id)`

### `subscription_update_log`

History of data refresh events for each subscription.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | |
| subscription_id | text | NOT NULL, FK → `subscriptions(id)` ON DELETE CASCADE | |
| timestamp | timestamp | NOT NULL | When the update occurred |
| source | text | NOT NULL | Which provider delivered data |
| indicators_updated | integer | NOT NULL | Count of indicators refreshed |
| type | text | NOT NULL | `NEW_DATA`, `REVISION`, `CONFIG_UPDATED`, `SOURCE_SWITCH` |
| message | text | | Human-readable description |

**Indexes:** `INDEX(subscription_id, timestamp DESC)`

### `subscription_provenance`

Current data lineage — tracks which source is used per indicator and confidence level.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| subscription_id | text | NOT NULL, FK → `subscriptions(id)` ON DELETE CASCADE | |
| indicator_id | text | NOT NULL, FK → `indicators(id)` | |
| chosen_source | text | NOT NULL | Currently active source |
| fallback_source | text | | Backup source if primary fails |
| confidence | real | NOT NULL | 0.0–1.0 |
| last_updated | timestamp | NOT NULL | |

**Unique:** `(subscription_id, indicator_id)`

---

## 6. One-off Runs (Export Jobs)

### `runs`

One-time data export jobs (as opposed to recurring subscriptions).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `run_1` |
| user_id | text | NOT NULL, FK → `users(id)` | |
| name | text | NOT NULL | e.g. "G7 GDP Snapshot — Q4 2024" |
| frequency | text | NOT NULL | Data granularity requested |
| date_start | date | NOT NULL | |
| date_end | date | NOT NULL | |
| status | text | NOT NULL, DEFAULT `'processing'` | `completed`, `processing`, `failed` |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `INDEX(user_id)`, `INDEX(status)`

### `run_regions` / `run_indicators` / `run_sources`

Junction tables with the same structure as the subscription junction tables, but with FK → `runs(id)`.

### `run_provenance`

Same structure as `subscription_provenance`, but with FK → `runs(id)`.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| run_id | text | NOT NULL, FK → `runs(id)` ON DELETE CASCADE | |
| indicator_id | text | NOT NULL, FK → `indicators(id)` | |
| chosen_source | text | NOT NULL | |
| fallback_source | text | | |
| confidence | real | NOT NULL | 0.0–1.0 |
| last_updated | timestamp | NOT NULL | |

**Unique:** `(run_id, indicator_id)`

---

## 7. Time Series Data

### `time_series_data`

Stores actual indicator values for both subscriptions and runs.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| context_type | text | NOT NULL | `subscription` or `run` |
| context_id | text | NOT NULL | FK to either `subscriptions(id)` or `runs(id)` |
| indicator_id | text | NOT NULL, FK → `indicators(id)` | |
| date | date | NOT NULL | Observation date |
| value | real | NOT NULL | |

**Indexes:** `INDEX(context_type, context_id)`, `INDEX(indicator_id, date)`

**Unique:** `(context_type, context_id, indicator_id, date)`

**Performance note:** This is the highest-volume table. Consider partitioning by date range or using TimescaleDB for efficient time-series queries at scale.

---

## 8. Event Intelligence

### `events`

Tracked macro-economic events (wars, crises, policy changes, disasters, etc.).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | e.g. `evt_1` |
| title | text | NOT NULL | |
| type | text | NOT NULL | One of: `war_conflict`, `natural_calamity`, `policy_regulation`, `financial_crisis`, `pandemic_health`, `commodity_shock` |
| severity | integer | NOT NULL | 1–5 scale |
| start_date | date | NOT NULL | |
| end_date | date | | null = ongoing event |
| summary | text | NOT NULL | |
| tags | text[] | | PostgreSQL array of tag strings |

**Indexes:** `INDEX(type)`, `INDEX(start_date)`

### `event_regions`

Junction table: which regions an event affects.

| Column | Type | Constraints |
|---|---|---|
| event_id | text | NOT NULL, FK → `events(id)` ON DELETE CASCADE |
| region_id | text | NOT NULL, FK → `regions(id)` ON DELETE CASCADE |

**Primary Key:** `(event_id, region_id)`

### `event_indicator_links`

Which indicators an event is linked to, with confidence scoring.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| event_id | text | NOT NULL, FK → `events(id)` ON DELETE CASCADE | |
| indicator_id | text | NOT NULL, FK → `indicators(id)` | |
| indicator_name | text | NOT NULL | Denormalized for display convenience |
| link_confidence | real | NOT NULL | 0.0–1.0 |

**Unique:** `(event_id, indicator_id)`

### `event_predicted_impacts`

Model-generated predictions of how an event will affect indicator groups.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| event_id | text | NOT NULL, FK → `events(id)` ON DELETE CASCADE | |
| indicator_group | text | NOT NULL | e.g. "Inflation", "GDP", "Labor" |
| direction | text | NOT NULL | `up`, `down`, or `neutral` |
| magnitude | text | NOT NULL | `low`, `medium`, or `high` |
| confidence | real | NOT NULL | 0.0–1.0 |
| rationale | text | NOT NULL | Explanation of the prediction |

### `evidence_documents`

Source documents collected and processed by the Event Intelligence agent.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | |
| source | text | NOT NULL | `NSO`, `UN_Bulletin`, `Central_Bank`, `News`, `Disaster_DB` |
| title | text | NOT NULL | |
| published_at | date | NOT NULL | |
| url | text | NOT NULL | |
| snippet | text | | Extracted text excerpt |
| extracted_entities | text[] | | Named entities found in doc |

**Indexes:** `INDEX(source)`, `INDEX(published_at DESC)`

### `evidence_event_links`

Junction table: which evidence documents are linked to which events.

| Column | Type | Constraints |
|---|---|---|
| document_id | text | NOT NULL, FK → `evidence_documents(id)` ON DELETE CASCADE |
| event_id | text | NOT NULL, FK → `events(id)` ON DELETE CASCADE |

**Primary Key:** `(document_id, event_id)`

### `evidence_indicator_links`

Junction table: which indicators an evidence document references.

| Column | Type | Constraints |
|---|---|---|
| document_id | text | NOT NULL, FK → `evidence_documents(id)` ON DELETE CASCADE |
| indicator_name | text | NOT NULL |

**Primary Key:** `(document_id, indicator_name)`

### `agent_runs`

Execution history for the Event Intelligence agent.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| state | text | NOT NULL | `IDLE`, `RUNNING`, `ERROR` |
| started_at | timestamp | NOT NULL | |
| completed_at | timestamp | | null if still running |
| last_error | text | | Error message if state = `ERROR` |
| docs_ingested | integer | NOT NULL, DEFAULT 0 | |
| events_updated | integer | NOT NULL, DEFAULT 0 | |
| indicators_linked | integer | NOT NULL, DEFAULT 0 | |

### `agent_logs`

Detailed log entries from agent execution.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| agent_run_id | integer | FK → `agent_runs(id)`, nullable | |
| timestamp | timestamp | NOT NULL | |
| level | text | NOT NULL | `info`, `warn`, `error` |
| message | text | NOT NULL | |

**Indexes:** `INDEX(agent_run_id)`, `INDEX(timestamp DESC)`

---

## 9. Feedback System

### `feedback`

User feedback submissions across all feedback types.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | |
| product_id | text | NOT NULL | References a subscription or product ID |
| product_name | text | NOT NULL | Denormalized for listing/search |
| product_run_id | text | | Specific run ID if feedback is about a run |
| user_id | text | NOT NULL, FK → `users(id)` | |
| type | text | NOT NULL | `OVERALL`, `MAPPING`, `UX`, `SUMMARY`, `EVENT` |
| rating | integer | | 1–5 star rating (used for OVERALL type) |
| tags | text[] | | e.g. `['Accurate', 'Timely', 'Clear']` |
| comment | text | | Free-text comment |
| ux_filters | integer | | 1–5 (UX type) |
| ux_charts | integer | | 1–5 (UX type) |
| ux_performance | integer | | 1–5 (UX type) |
| ux_layout | integer | | 1–5 (UX type) |
| event_helpful | boolean | | EVENT type |
| event_confidence | integer | | 1–5 (EVENT type) |
| status | text | NOT NULL, DEFAULT `'RECEIVED'` | `RECEIVED`, `IN_REVIEW`, `RESOLVED` |
| admin_note | text | | Internal admin notes |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `INDEX(product_id)`, `INDEX(user_id)`, `INDEX(type)`, `INDEX(status)`

### `feedback_mapping_issues`

Individual data issue rows reported within a MAPPING-type feedback.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | serial | PRIMARY KEY | |
| feedback_id | text | NOT NULL, FK → `feedback(id)` ON DELETE CASCADE | |
| indicator_id | text | NOT NULL | Affected indicator |
| issue_type | text | NOT NULL | `Wrong mapping`, `Wrong source`, `Missing coverage`, `Wrong units`, `Frequency mismatch` |
| expected_source | text | | What the user expected |
| expected_code | text | | Expected source code/identifier |
| severity | text | NOT NULL | `LOW`, `MED`, `HIGH` |
| notes | text | | Additional detail |

**Indexes:** `INDEX(feedback_id)`

---

## 10. Miscellaneous

### `chat_sessions`

AI Chat history metadata.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | text | PRIMARY KEY | |
| user_id | text | NOT NULL, FK → `users(id)` | |
| title | text | NOT NULL | Auto-generated or user-defined |
| created_at | timestamp | NOT NULL, DEFAULT now() | |

**Indexes:** `INDEX(user_id, created_at DESC)`

---

## Summary

| Group | Tables | Purpose |
|---|---|---|
| Users & Auth | 6 | Accounts, password hashing, email verification, password reset, sessions, login attempts, invitations |
| Reference Data | 3 | Regions, indicators, data sources |
| Catalog | 3 | Pre-built templates with indicator/source mappings |
| Products | 4 | User-created data products with metrics |
| Subscriptions | 7 | Auto-updating dashboards with refresh policies, update logs, provenance |
| Runs | 4 | One-off export jobs |
| Time Series | 1 | Actual indicator values (highest volume) |
| Events | 8 | Event intelligence, predictions, evidence, agent monitoring |
| Feedback | 2 | User feedback and data issue reporting |
| Misc | 1 | AI chat session metadata |
| **Total** | **~39** | |

---

## Entity Relationship Overview

```
users ──┬── email_verification_tokens
        ├── password_reset_tokens
        ├── sessions
        ├── login_attempts (by email)
        ├── invitations (invited_by)
        │
        ├── products ──── product_indicators ──── indicators
        │                 product_regions ──────── regions
        │                 product_metrics
        │
        ├── subscriptions ── subscription_indicators ── indicators
        │                    subscription_regions ────── regions
        │                    subscription_sources ────── sources
        │                    subscription_update_log
        │                    subscription_provenance
        │
        ├── runs ── run_indicators ── indicators
        │           run_regions ────── regions
        │           run_sources ────── sources
        │           run_provenance
        │
        ├── feedback ── feedback_mapping_issues
        │
        └── chat_sessions

catalog_templates ── catalog_template_indicators ── indicators
                     catalog_template_sources ────── sources

events ── event_regions ──────────── regions
           event_indicator_links ─── indicators
           event_predicted_impacts
           evidence_event_links ──── evidence_documents
                                      evidence_indicator_links

agent_runs ── agent_logs

time_series_data ── (polymorphic FK to subscriptions or runs)
                    indicators
```
