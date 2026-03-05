# Development Roadmap  
## Personal Financial Management & Life-Goal Advisory System

**Estimated timeline:** 6–9 months for MVP → v1.0 (single developer); adjust for team size.

---

## Phase 0: Foundation (Weeks 1–3)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Choose stack (Tauri vs Electron, React, SQLite) | Decision log | P0 |
| Repo setup, ESLint, Prettier, TypeScript strict | Monorepo or single app | P0 |
| SQLite + Drizzle schema (core tables only) | Migrations, seed data | P0 |
| App shell: window, sidebar, routing, theme (dark/light) | Runnable desktop app | P0 |
| Profile CRUD, single profile | Settings → Profile | P1 |
| Auth: local PIN unlock (optional hashed store) | Unlock flow | P1 |

**Milestone:** App launches, user can create profile, toggle theme, navigate shell.

---

## Phase 1: Transactions & Accounts (Weeks 4–6)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Accounts CRUD | Accounts list, add/edit/archive | P0 |
| Categories: system defaults + user CRUD | Category manager | P0 |
| Transaction CRUD (manual) | Add/edit/delete transactions | P0 |
| Transaction list with filters, search, sort | Transactions page | P0 |
| Balance computation (account, period) | Correct balances in UI | P0 |
| CSV/OFX import (basic) | Import flow, duplicate detection | P1 |

**Milestone:** User can manage accounts, categories, and transactions; view balances.

---

## Phase 2: Budgets & Basic Intelligence (Weeks 7–9)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Budget CRUD, period handling | Budgets page, create/edit | P0 |
| Budget vs actual (spent) per period | Budget cards, progress bars | P0 |
| Rollover logic | Rollover display, next period | P1 |
| Budget alerts (threshold) | Notifications table + UI | P1 |
| Income & expense analyzer (aggregates, trends) | Used by dashboard | P1 |
| Saving strategy generator (recommended %) | Settings or dashboard widget | P2 |

**Milestone:** User can create budgets, track spend, get alerts; basic analysis available.

---

## Phase 3: Goals & Goal-to-Money (Weeks 10–12)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Life goals CRUD, types, templates | Goals page, create/edit | P0 |
| Goal milestones | Milestone list, add/complete | P0 |
| Goal-to-money mapping (required monthly, status) | Goal detail, “on track” etc. | P0 |
| Funding allocations | Allocations CRUD, link to goals | P1 |
| Priority ranking (manual + optional suggested) | Priority order, UI | P1 |
| Monthly action plan generator | “This month” actions | P1 |
| Goal progress widgets on dashboard | Dashboard | P1 |

**Milestone:** User can define goals, see required contributions, track progress, get action plan.

---

## Phase 4: Dashboard, Reports & Export (Weeks 13–15)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Dashboard KPIs (balance, income, expense, save rate) | Overview KPIs | P0 |
| Charts: income vs expense, savings over time | Overview widgets | P0 |
| Drag-and-drop widget layout | Customisable dashboard | P1 |
| Spending category heatmap | Heatmap widget | P1 |
| Monthly financial report (logic + layout) | Report structure | P1 |
| Export to PDF | Report → PDF | P1 |
| Export to Excel | Transactions/goals → Excel | P1 |
| Financial health score | Score widget + algo | P1 |

**Milestone:** Professional dashboard, report generation, PDF/Excel export.

---

## Phase 5: Forecasting, Scenarios & Risk (Weeks 16–18)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Cashflow forecast engine | 6–12 month projection | P0 |
| Forecast chart on dashboard | Forecast widget | P0 |
| Emergency fund planner | Planner UI + logic | P1 |
| Investment growth simulator | Simulator UI | P1 |
| Scenario simulator (job loss, income up) | Scenario UI + engine | P1 |
| Risk analysis (overspend, low save, etc.) | Risk widget + alerts | P1 |

**Milestone:** User can forecast cashflow, run scenarios, plan emergency fund, assess risk.

---

## Phase 6: AI Coach & Notifications (Weeks 19–22)

| Task | Deliverable | Priority |
|------|-------------|----------|
| AI coach chat UI | Coach page, message list, input | P0 |
| Context builder (goals, budgets, transactions summary) | Context for prompts | P0 |
| Integration: local (Ollama) or API (OpenAI/Anthropic) | Config, env, adapter | P0 |
| Personalized advice triggers | Advice messages | P1 |
| Motivation (milestones, streaks) | Celebrations, nudges | P1 |
| Warning system (overspend, goal delay, bills) | Alerts → notifications | P1 |
| Smart recommendations (rule-based + LLM) | Recommendation flow | P1 |
| Rules engine (triggers + actions) | Rules CRUD, execution | P1 |

**Milestone:** User can chat with AI coach, get advice, receive alerts and recommendations.

---

## Phase 7: Sync, Backup, Security Hardening (Weeks 23–25)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Encrypted backup (create) | Backup to file | P0 |
| Restore from backup | Restore flow | P0 |
| Encryption at rest (DB, backups) | AES-256-GCM | P0 |
| Optional cloud sync (design + minimal MVP) | Sync service, conflict handling | P1 |
| Calendar integration (bills, goal milestones) | Calendar feed or sync | P1 |
| Security audit (auth, secrets, logging) | Checklist, fixes | P1 |
| Role-based profiles (personal, business, family) | Multi-profile, switch | P2 |

**Milestone:** Backup/restore, encryption, optional sync; RBAC if time permits.

---

## Phase 8: Polish & Release (Weeks 26–30)

| Task | Deliverable | Priority |
|------|-------------|----------|
| Keyboard shortcuts | All main actions | P1 |
| Accessibility (focus, ARIA, contrast) | Audit, fixes | P1 |
| Performance (lazy load, virtualise lists) | Metrics, optimisation | P1 |
| Auto-updater | Update check, install | P1 |
| Installers (Windows, macOS, Linux) | Packages | P0 |
| Documentation (user + dev) | README, docs | P1 |
| v1.0 release | Tag, release notes | P0 |

**Milestone:** Production-ready desktop app, installers, updates.

---

## Post–v1.0 (Backlog)

- Bank aggregation (open banking) for auto transaction fetch.  
- Recurrence rule editor (iCal RRULE) for transactions.  
- Multi-currency handling (rates, conversion).  
- Mobile companion (optional; read-only or sync).  
- Plugins / extensions (custom widgets, integrations).

---

## Risk & Mitigation

| Risk | Mitigation |
|------|------------|
| Scope creep | Strict phase gates; MVP first, “nice-to-have” in backlog. |
| AI API cost/latency | Local model default; cap usage; cache frequent prompts. |
| Sync conflicts | Simple “last-write-wins” or manual merge first; improve later. |
| Performance with large transaction history | Indexing, aggregation tables, virtualised lists, date-range queries. |

---

*Next: [06_SECURITY_MODEL.md](./06_SECURITY_MODEL.md), [07_SCALABILITY_PLAN.md](./07_SCALABILITY_PLAN.md).*
