# Scalability Plan  
## Personal Financial Management & Life-Goal Advisory System

**Context:** Desktop-first, local SQLite, optional cloud sync. “Scalability” here means: **data volume** (years of transactions, many accounts/goals), **performance** (UI responsiveness, report generation), and **future growth** (multi-device sync, multi-user).

---

## 1. Data Volume

### 1.1 Targets

| Entity | Comfortable | Stretch | Mitigation |
|--------|-------------|---------|------------|
| Transactions | 100k | 500k+ | Partitioning, aggregation, archival |
| Accounts | 20 | 50+ | Pagination, lazy load |
| Goals | 50 | 200+ | Virtualised lists, indexing |
| Budget periods | 1k | 5k+ | Aggregate tables, prune old |

### 1.2 Database

- **Indexes:** Ensure indexes on `(profile_id, date)`, `account_id`, `category_id`, `source + external_id` (see [02_DATABASE_SCHEMA](./02_DATABASE_SCHEMA.md)).  
- **Aggregations:**  
  - Materialise `account.current_balance` (or view) from transactions; refresh on insert/update/delete.  
  - **`budget_periods`** and **`v_budget_period_summary`** avoid recomputing from raw transactions every time.  
- **Archival:**  
  - Optional “Archive transactions older than N years” → move to `transactions_archive` or separate DB; keep aggregates for reporting.  
- **Partitioning:**  
  - If needed, partition `transactions` by year (e.g. separate tables or SQLite attach); query union only when necessary.

### 1.3 Queries

- **Always scope by `profile_id`** and **date range** where applicable.  
- **Limit** list queries (e.g. last 1k transactions); use “Load more” or virtualised scroll.  
- **Reports:** Pre-aggregate monthly/yearly stats in background; cache report output for same params.

---

## 2. Performance

### 2.1 Frontend

- **Lazy load** routes (Overview, Transactions, Budgets, Goals, Reports, Coach).  
- **Virtualise** long lists (transactions, goals) with `react-window` or `@tanstack/virtual`.  
- **Debounce** search and filters (e.g. 200–300 ms).  
- **Charts:**  
  - Downsample large series (e.g. 1 point per week for >1 year).  
  - Use canvas-based libs (e.g. Lightweight Charts) for 10k+ points if needed.  
- **Memoisation:** Memo expensive derived data (e.g. dashboard KPIs, goal progress); invalidate on data change.

### 2.2 Backend / Core

- **Financial engine:** Pure functions; cache results for same inputs (e.g. forecast for given params).  
- **Report generation:**  
  - Run in worker/thread if heavy (e.g. large PDF); avoid blocking UI.  
- **AI:**  
  - Stream responses where possible.  
  - Queue requests; avoid parallel coach calls that multiply context size.

### 2.3 SQLite

- **WAL mode** for better concurrent read performance.  
- **Batch** inserts (e.g. import) in transactions.  
- **Analyse** and **optimise** periodically (e.g. `ANALYZE`); consider `PRAGMA busy_timeout` for sync writes.

---

## 3. Sync & Multi-Device

### 3.1 Model

- **Source of truth:** Local DB per device.  
- **Sync:** Bidirectional; conflict resolution via **last-write-wins** (LWW) or **timestamp + vector clock** for critical entities.  
- **Entities:** Profile, accounts, categories, transactions, budgets, goals, rules, etc.  
- **Bandwidth:** Sync deltas only (e.g. changes since `last_sync_at`); full refresh only when needed.

### 3.2 Conflict Resolution

- **Transactions:** Prefer **append-only**; match by `(source, external_id)` to avoid duplicates.  
- **Master data** (accounts, categories, goals): LWW by `updated_at`; last edit wins.  
- **Budget periods:** Compute from transactions; sync transactions first, then recompute.

### 3.3 Scaling Sync

- **Pagination:** Sync changes in pages (e.g. 500 records per request).  
- **Prioritise:** Critical entities first (accounts, recent transactions); older history later.  
- **Background:** Sync in background; show “Last synced” in UI; retry with backoff on failure.

---

## 4. Multi-User / Family (Future)

- **Profiles:** Already role-based (personal, business, family).  
- **Family:** Shared profile (e.g. “Household”) with multiple members.  
- **Permissions:**  
  - Owner: full access; Member: view + limited edit (e.g. own transactions only).  
- **Data model:** Add `user_id` to relevant tables; filter by `profile_id` + `user_id` where applicable.  
- **Sync:** Per-user keys or shared family space; auth via OAuth + group membership.

---

## 5. Cloud & Backend (If Introduced)

- **Optional cloud backend:** User opts in; minimal schema (same as local).  
- **Scaling:**  
  - **Storage:** Per-user DB or sharded by `user_id` / `profile_id`.  
  - **Sync API:** Stateless; scale horizontally behind load balancer.  
  - **AI:** Use existing API providers; rate-limit per user.  
- **Cost:** Meter storage and API calls; optional premium tier for heavier usage.

---

## 6. Monitoring & Observability

- **Local:**  
  - Optional anonymous telemetry (e.g. crash reports, feature usage) with user consent.  
  - Local logging (debug level) for troubleshooting; no sensitive data.  
- **Cloud (if any):**  
  - Logs, metrics (request rate, latency, errors); alerts on failure spikes.

---

## 7. Summary

| Dimension | Strategy |
|-----------|----------|
| **Data volume** | Indexes, aggregation tables, archival, partitioning |
| **UI performance** | Lazy load, virtualisation, debounce, chart downsampling |
| **Core performance** | Cache, workers for reports, batch DB writes |
| **Sync** | Delta sync, LWW/vector clock, background, retry |
| **Multi-user** | Profiles + `user_id`, permissions, family group |
| **Cloud** | Optional; sharding, stateless API, rate limits |

---

*End of scalability plan. See [01_SYSTEM_ARCHITECTURE](./01_SYSTEM_ARCHITECTURE.md) for high-level design.*
