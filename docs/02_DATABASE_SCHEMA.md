# Database Schema  
## Personal Financial Management & Life-Goal Advisory System

**Store:** SQLite (local primary); cloud replica for sync optional.  
**Migrations:** Drizzle Kit or custom SQL migration runner.

---

## 1. Entity-Relationship Overview

```
Profiles (1) ──┬── (N) Accounts
               ├── (N) Categories
               ├── (N) Budgets
               ├── (N) LifeGoals
               ├── (N) Transactions
               └── (N) SyncMetadata

Transactions (N) ──► (1) Accounts, (1) Categories
Budgets (1) ──► (1) Categories (optional)
LifeGoals (1) ──► (N) GoalMilestones, (N) GoalFundingAllocations
Rules (N) ──► (1) Profiles (automation, alerts)
Reports, Exports, Backups → derived or file references
```

---

## 2. Core Tables

### 2.1 `profiles`

Role-based profiles: personal, business, family.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Profile ID |
| `name` | TEXT | NOT NULL | e.g. "Personal", "Business" |
| `role` | TEXT | NOT NULL | `personal` \| `business` \| `family` |
| `currency` | TEXT | NOT NULL, default `USD` | Base currency |
| `timezone` | TEXT | NOT NULL | IANA timezone |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |
| `settings` | TEXT | JSON | Theme, shortcuts, dashboard layout, etc. |

---

### 2.2 `accounts`

Bank accounts, cash, credit cards, investment accounts.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Account ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `name` | TEXT | NOT NULL | e.g. "Checking", "Savings" |
| `type` | TEXT | NOT NULL | `checking` \| `savings` \| `credit` \| `investment` \| `cash` \| `other` |
| `currency` | TEXT | NOT NULL | Account currency |
| `initial_balance` | REAL | NOT NULL, default 0 | Starting balance |
| `current_balance` | REAL | NOT NULL | Cached; derived from transactions |
| `is_default` | INTEGER | 0/1 | Default for new transactions |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |
| `metadata` | TEXT | JSON | Institution, last4, etc. |

**Indexes:** `profile_id`, `(profile_id, type)`.

---

### 2.3 `categories`

Income and expense categories; user-defined + system defaults.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Category ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `name` | TEXT | NOT NULL | e.g. "Groceries", "Salary" |
| `type` | TEXT | NOT NULL | `income` \| `expense` \| `transfer` |
| `parent_id` | TEXT | FK → categories, nullable | Subcategories |
| `icon` | TEXT | | Icon identifier |
| `color` | TEXT | | Hex color |
| `is_system` | INTEGER | 0/1 | System default vs user-created |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**Indexes:** `profile_id`, `(profile_id, type)`, `parent_id`.

---

### 2.4 `transactions`

All income, expense, and transfer entries.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Transaction ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `account_id` | TEXT | FK → accounts | Source account |
| `counterparty_account_id` | TEXT | FK → accounts, nullable | For transfers |
| `category_id` | TEXT | FK → categories | Category |
| `amount` | REAL | NOT NULL | Positive = income, negative = expense |
| `currency` | TEXT | NOT NULL | Transaction currency |
| `date` | INTEGER | NOT NULL | Transaction date (Unix ms) |
| `memo` | TEXT | | Description / notes |
| `is_recurring` | INTEGER | 0/1 | Recurring flag |
| `recurrence_rule` | TEXT | | iCal RRULE or custom |
| `source` | TEXT | NOT NULL | `manual` \| `import` \| `bank_sync` |
| `external_id` | TEXT | | Id from bank/import; unique per source |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |
| `metadata` | TEXT | JSON | Attachments, tags, etc. |

**Indexes:** `profile_id`, `account_id`, `category_id`, `date`, `(profile_id, date)`, `(source, external_id)`.

---

### 2.5 `budgets`

Budget definitions (period-based, e.g. monthly).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Budget ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `name` | TEXT | NOT NULL | e.g. "Monthly Essentials" |
| `category_id` | TEXT | FK → categories, nullable | Category-specific or null = total |
| `amount` | REAL | NOT NULL | Budget amount per period |
| `period` | TEXT | NOT NULL | `weekly` \| `monthly` \| `yearly` |
| `rollover` | INTEGER | 0/1 | Allow rollover of unused |
| `alert_threshold_pct` | REAL | | Alert when spent % exceeds |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**Indexes:** `profile_id`, `category_id`.

---

### 2.6 `budget_periods`

Track actual vs budget per period (denormalized for fast reads).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Period ID |
| `budget_id` | TEXT | FK → budgets | Budget |
| `period_start` | INTEGER | NOT NULL | Period start (Unix ms) |
| `period_end` | INTEGER | NOT NULL | Period end (Unix ms) |
| `budgeted` | REAL | NOT NULL | Budgeted amount |
| `spent` | REAL | NOT NULL | Actual spent |
| `rolled_over` | REAL | NOT NULL | From previous period |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**Unique:** `(budget_id, period_start)`. **Indexes:** `budget_id`, `period_start`.

---

### 2.7 `life_goals`

Life goals (Education, Business, House, Car, Marriage, Travel, etc.).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Goal ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `name` | TEXT | NOT NULL | Goal name |
| `type` | TEXT | NOT NULL | `education` \| `business` \| `house` \| `car` \| `marriage` \| `travel` \| `emergency` \| `retirement` \| `other` |
| `target_amount` | REAL | NOT NULL | Target in profile currency |
| `currency` | TEXT | NOT NULL | Goal currency |
| `target_date` | INTEGER | | Target date (Unix ms) |
| `priority` | INTEGER | NOT NULL | 1 = highest |
| `current_amount` | REAL | NOT NULL | Current saved |
| `status` | TEXT | NOT NULL | `active` \| `paused` \| `completed` \| `cancelled` |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |
| `metadata` | TEXT | JSON | Notes, links |

**Indexes:** `profile_id`, `(profile_id, status)`, `priority`, `target_date`.

---

### 2.8 `goal_milestones`

Milestones within a life goal.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Milestone ID |
| `goal_id` | TEXT | FK → life_goals | Parent goal |
| `name` | TEXT | NOT NULL | Milestone name |
| `target_amount` | REAL | NOT NULL | Amount at milestone |
| `target_date` | INTEGER | | Target date (Unix ms) |
| `completed_at` | INTEGER | | When achieved |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**Indexes:** `goal_id`, `target_date`.

---

### 2.9 `goal_funding_allocations`

Link goals to periodic funding (e.g. monthly contribution).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Allocation ID |
| `goal_id` | TEXT | FK → life_goals | Goal |
| `amount` | REAL | NOT NULL | Amount per period |
| `period` | TEXT | NOT NULL | `weekly` \| `monthly` \| `yearly` |
| `account_id` | TEXT | FK → accounts, nullable | Source account |
| `start_date` | INTEGER | NOT NULL | Start (Unix ms) |
| `end_date` | INTEGER | | End (optional) |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**Indexes:** `goal_id`, `account_id`.

---

### 2.10 `rules`

Rule-based automation and alerts.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Rule ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `name` | TEXT | NOT NULL | Rule name |
| `type` | TEXT | NOT NULL | `automation` \| `alert` |
| `trigger` | TEXT | NOT NULL | JSON: e.g. `{"on": "income_received", "account_id": "..."}` |
| `action` | TEXT | NOT NULL | JSON: e.g. `{"type": "auto_save", "pct": 20, "goal_id": "..."}` |
| `is_enabled` | INTEGER | 0/1 | Enabled flag |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**Indexes:** `profile_id`, `(profile_id, is_enabled)`.

---

### 2.11 `notifications`

User-facing notifications (alerts, AI tips, system).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Notification ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `type` | TEXT | NOT NULL | `overspend` \| `goal_delay` \| `bill_due` \| `ai_tip` \| `milestone` \| `system` |
| `title` | TEXT | NOT NULL | Short title |
| `body` | TEXT | | Longer description |
| `action_url` | TEXT | | Deep link or action |
| `read_at` | INTEGER | | When read (Unix ms) |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `metadata` | TEXT | JSON | Related entity IDs, etc. |

**Indexes:** `profile_id`, `(profile_id, read_at)`, `created_at`.

---

### 2.12 `ai_coach_conversations` & `ai_coach_messages`

Chat history for AI coach.

**ai_coach_conversations**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Conversation ID |
| `profile_id` | TEXT | FK → profiles | Owner profile |
| `title` | TEXT | | Optional title |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**ai_coach_messages**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Message ID |
| `conversation_id` | TEXT | FK → ai_coach_conversations | Conversation |
| `role` | TEXT | NOT NULL | `user` \| `assistant` \| `system` |
| `content` | TEXT | NOT NULL | Message body |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `metadata` | TEXT | JSON | Model, tokens, cited entities |

**Indexes:** `conversation_id`, `created_at`.

---

### 2.13 `sync_metadata`

For cloud sync: last-known version, conflict hints.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK | e.g. `profiles` or entity type |
| `entity_id` | TEXT | | Specific row ID |
| `last_modified_local` | INTEGER | NOT NULL | Unix ms |
| `last_modified_remote` | INTEGER | | Unix ms |
| `hash` | TEXT | | Content hash for conflict detection |
| `updated_at` | INTEGER | NOT NULL | Unix ms |

**Indexes:** `(id, entity_id)`.

---

### 2.14 `backups`

References to local backup files (paths or blobs).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Backup ID |
| `profile_id` | TEXT | FK → profiles | Profile |
| `path` | TEXT | NOT NULL | File path or stored blob ref |
| `size_bytes` | INTEGER | | File size |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `metadata` | TEXT | JSON | App version, checksum |

**Indexes:** `profile_id`, `created_at`.

---

### 2.15 `exports`

Export history (PDF, Excel).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Export ID |
| `profile_id` | TEXT | FK → profiles | Profile |
| `type` | TEXT | NOT NULL | `pdf` \| `excel` |
| `report_type` | TEXT | | e.g. `monthly_report`, `transactions`, `goals` |
| `path` | TEXT | NOT NULL | Output path |
| `params` | TEXT | JSON | Date range, filters |
| `created_at` | INTEGER | NOT NULL | Unix ms |

**Indexes:** `profile_id`, `created_at`.

---

### 2.16 `calendar_events`

Bills, goal milestones, custom events (for calendar integration).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PK, UUID | Event ID |
| `profile_id` | TEXT | FK → profiles | Profile |
| `title` | TEXT | NOT NULL | Event title |
| `type` | TEXT | NOT NULL | `bill` \| `goal_milestone` \| `custom` |
| `due_date` | INTEGER | NOT NULL | Unix ms |
| `amount` | REAL | | For bills |
| `entity_type` | TEXT | | `transaction` \| `goal` \| etc. |
| `entity_id` | TEXT | | Related entity |
| `recurrence_rule` | TEXT | | iCal RRULE |
| `created_at` | INTEGER | NOT NULL | Unix ms |
| `updated_at` | INTEGER | NOT NULL | Unix ms |
| `metadata` | TEXT | JSON | External calendar IDs |

**Indexes:** `profile_id`, `due_date`, `(profile_id, due_date)`.

---

## 3. Views (Optional, for Performance)

- **`v_account_balance`**: `account_id`, `balance` (sum of transactions).
- **`v_budget_period_summary`**: `budget_id`, `period_start`, `period_end`, `budgeted`, `spent`, `remaining`.
- **`v_goal_progress`**: `goal_id`, `current_amount`, `target_amount`, `pct`, `months_remaining`, `recommended_monthly`.

---

## 4. Migration Strategy

1. Create migrations in `./migrations/` (e.g. `001_init.sql`, `002_goals.sql`).
2. Run migrations on app startup or via CLI; track applied migrations in `schema_migrations` table.
3. Support backup-before-migrate for major changes.

---

*Next: [03_UI_UX_SPECIFICATION.md](./03_UI_UX_SPECIFICATION.md) — Wireframes, UX flow, and design system.*
