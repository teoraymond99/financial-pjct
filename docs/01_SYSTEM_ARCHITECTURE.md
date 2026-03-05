# Personal Financial Management & Life-Goal Advisory System  
## Full System Architecture

**Version:** 1.0  
**Target:** Desktop-first, professional-grade personal finance platform  
**Quality bar:** Banking / fintech / investment software level

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           DESKTOP CLIENT (Electron / Tauri)                       │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│  │   React UI   │ │  State Mgmt  │ │   IPC Layer  │ │  Local APIs  │             │
│  │  (Dashboard, │ │  (Zustand /  │ │  (main ↔     │ │  (charts,    │             │
│  │   widgets)   │ │   Jotai)     │ │   renderer)  │ │   export)    │             │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘             │
└─────────────────────────────────────────────────────────────────────────────────┘
                                          │
                    ┌─────────────────────┼─────────────────────┐
                    ▼                     ▼                     ▼
┌─────────────────────────┐ ┌─────────────────────────┐ ┌─────────────────────────┐
│   LOCAL STORAGE LAYER   │ │   AI & INTELLIGENCE     │ │   SYNC & CLOUD          │
│   • SQLite (primary)    │ │   • Financial Engine    │ │   • Encrypted sync       │
│   • Encrypted at rest   │ │   • Goal Planner        │ │   • Conflict resolution  │
│   • Backup / Restore    │ │   • Forecast Engine     │ │   • Optional cloud DB    │
└─────────────────────────┘ └─────────────────────────┘ └─────────────────────────┘
                    │                     │                     │
                    └─────────────────────┼─────────────────────┘
                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        CORE SERVICES (Node / Rust backend)                        │
│  • Transaction Service  • Budget Service  • Goal Service  • Report Service        │
│  • AI Coach Service     • Sync Service    • Auth Service   • Notification Service │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack Recommendation

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Desktop shell** | **Tauri 2.x** (Rust) or **Electron** | Tauri: smaller binary, lower memory; Electron: larger ecosystem, easier hiring. |
| **Frontend** | React 18+ / TypeScript | Component ecosystem, charts (Recharts, Visx), forms (React Hook Form). |
| **State** | Zustand or Jotai | Lightweight, works well with offline-first. |
| **Local DB** | SQLite via **better-sqlite3** (Node) or **rusqlite** (Tauri) | Single-file, ACID, backup-friendly, no server. |
| **ORM / Access** | Drizzle ORM or raw SQL | Type-safe, migrations, works with SQLite. |
| **Charts** | Recharts, Visx, or Lightweight Charts | Professional dashboards, income vs expense, savings, goal progress. |
| **AI / LLM** | Local: Ollama / llamafile; Cloud: OpenAI / Anthropic API | Chat coach, advice, reports—configurable. |
| **Sync** | Custom sync service + **CRDT** or **timestamp-based merge** | Offline-first, conflict resolution. |
| **Auth** | Local PIN + optional cloud auth (OAuth2/OIDC) | Desktop-first: local primary; cloud for sync. |
| **Encryption** | AES-256-GCM (data at rest), TLS (in transit) | Bank-grade guidance. |

**Recommendation:** **Tauri 2 + React + SQLite + Drizzle** for performance and modern DX, with optional Electron fallback if you prefer Node-native tooling.

---

## 3. Core Modules & Responsibilities

### 3.1 Financial Intelligence Module

| Component | Responsibility |
|-----------|----------------|
| **Income & Expense Analyzer** | Categorize, aggregate, trend analysis; support manual + import (CSV, OFX, QFX). |
| **Smart Budget Engine** | Rule-based + ML-informed allocation; rollover, alerts, category limits. |
| **Saving Strategy Generator** | Recommend save rate, bucket allocation (emergency, goals, investment). |
| **Goal-to-Money Mapping** | Map life goals → required cashflows, timelines, milestones. |
| **Risk Analysis** | Overspend flags, low savings rate, debt-to-income, irregular income risk. |
| **Cashflow Forecast** | Projected balances, recurring vs one-off, confidence intervals. |
| **Emergency Fund Planner** | Target (e.g. 3–6 months), current vs target, monthly top-up plan. |
| **Investment Growth Simulator** | Compound growth, inflation, tax assumptions; scenario comparison. |

### 3.2 Life Goals Module

| Component | Responsibility |
|-----------|----------------|
| **Life Goals Manager** | CRUD goals (Education, Business, House, Car, Marriage, Travel, etc.); templates. |
| **Priority Ranking** | User-defined + suggested ranking (urgency, impact, dependencies). |
| **Timeline Planner** | Target dates, milestones, dependency graph. |
| **Monthly Action Plan** | Concrete tasks (save X, pay Y, adjust budget Z) per goal. |
| **AI Coach Integration** | “What to do this month” guidance linked to goals and finances. |

### 3.3 AI Financial Coach

| Component | Responsibility |
|-----------|----------------|
| **Chat Assistant** | Conversational UI; context = profile, goals, transactions, budgets. |
| **Personalized Advice** | Recommendations based on financial state, goals, risk tolerance. |
| **Motivation System** | Celebrations, streaks, progress nudges. |
| **Warning System** | Overspend, goal delay, low emergency fund, bill due alerts. |
| **Smart Recommendations** | “Increase savings,” “refinance,” “reduce subscription,” etc. |

### 3.4 Dashboard & UX

| Component | Responsibility |
|-----------|----------------|
| **Professional Dashboard** | Bank-style layout; KPIs, charts, widgets. |
| **Dark / Light Mode** | Theme toggle, system preference detection. |
| **Charts** | Income vs expense, savings over time, goal progress, category mix. |
| **Drag-and-Drop Widgets** | Customizable layout; persist per profile. |
| **Sidebar Navigation** | Sections: Overview, Transactions, Budgets, Goals, Reports, AI Coach, Settings. |
| **Keyboard Shortcuts** | Power-user shortcuts (e.g. `Ctrl+1` Overview, `Ctrl+N` New transaction). |

---

## 4. Data Flow (Simplified)

1. **Ingest:** Manual entry, CSV/OFX import, (future) bank aggregation API → **Transaction Service** → **SQLite**.
2. **Analyze:** Transaction Service + **Financial Intelligence** → aggregates, trends, risks, forecasts.
3. **Goals:** User defines goals → **Goal Service** → **Goal-to-Money Mapping** → monthly action plan.
4. **Budget:** User sets rules → **Budget Engine** → allocation, alerts, rollover.
5. **AI Coach:** User message + context (goals, transactions, budgets) → **AI Service** (local or API) → response + optional actions.
6. **Sync:** Local SQLite ↔ **Sync Service** ↔ encrypted cloud storage; conflict resolution → merge.

---

## 5. Deployment & Runtime

- **Desktop:** Single executable (Tauri) or packaged app (Electron); portable installers (Windows, macOS, Linux).
- **Offline-first:** All core features work offline; sync when online.
- **Updates:** Auto-update (e.g. Tauri updater / Electron Builder) with signatures.

---

## 6. Integration Points

| Integration | Purpose |
|-------------|---------|
| **Calendar (e.g. iCal / Google)** | Bills, goal milestones, recurring events. |
| **Export** | PDF reports, Excel exports. |
| **Bank aggregation (future)** | Read-only connection for automatic transaction fetch (open banking). |
| **LLM APIs (optional)** | Cloud-based AI coach when local model not used. |

---

## 7. Non-Functional Requirements

- **Performance:** Dashboard loads < 2s; charts render < 500ms; AI first token < 3s (local model).
- **Security:** Encryption at rest, secure auth, no sensitive data in logs.
- **Reliability:** Graceful degradation if sync/AI unavailable; local data never lost.
- **Accessibility:** Keyboard navigation, screen reader support, sufficient contrast (WCAG 2.1 AA target).

---

*Next: [02_DATABASE_SCHEMA.md](./02_DATABASE_SCHEMA.md) — Database schema and entity relationships.*
