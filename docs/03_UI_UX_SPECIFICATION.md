# UI/UX Specification  
## Desktop-First Personal Finance & Life-Goal Advisory System

**Design principle:** Bank/fintech-grade, clean, minimal, fast. Desktop-first with keyboard power-user support.

---

## 1. Design System

### 1.1 Visual Language

- **Typography:**  
  - Headings: **DM Sans** or **Plus Jakarta Sans** (modern, readable).  
  - Body / Data: **Inter** or **IBM Plex Sans**.  
  - Monospace (numbers, codes): **JetBrains Mono** or **IBM Plex Mono**.
- **Colors (Light):**
  - Background: `#FAFBFC` (main), `#FFFFFF` (cards, modals).  
  - Surface elevated: `#FFFFFF`, subtle border `#E5E7EB`.  
  - Primary: `#0F766E` (teal) or `#0369A1` (blue)—trust, finance.  
  - Success: `#059669`, Warning: `#D97706`, Error: `#DC2626`.  
  - Text: `#111827` (primary), `#6B7280` (secondary), `#9CA3AF` (muted).
- **Colors (Dark):**
  - Background: `#0F172A`, `#1E293B` (surface).  
  - Elevated: `#334155`, border `#475569`.  
  - Primary: `#2DD4BF` (teal) or `#38BDF8` (blue).  
  - Success: `#34D399`, Warning: `#FBBF24`, Error: `#F87171`.  
  - Text: `#F1F5F9`, `#94A3B8`, `#64748B`.
- **Spacing:** 4px base; use 4, 8, 12, 16, 24, 32, 48, 64.  
- **Radius:** 8px (cards, inputs), 12px (modals), 9999px (pills, avatars).  
- **Shadows:** Subtle; elevation levels 1–3. Dark mode: prefer border differentiation over heavy shadow.

### 1.2 Components

- Buttons: Primary, secondary, ghost, danger; clear hover/active states.  
- Inputs: Bordered, focus ring; error state.  
- Tables: Sortable, filterable; row hover; optional row selection.  
- Cards: Rounded, subtle shadow/border; optional header actions.  
- Charts: Consistent palette; tooltips; accessible labels.

---

## 2. Layout & Shell

### 2.1 App Shell (Wireframe Description)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  [Logo]  Personal Finance Pro                    [Profile] [Theme] [Sync] ⚙  │
├──────────┬──────────────────────────────────────────────────────────────────┤
│          │                                                                   │
│  SIDEBAR │  MAIN CONTENT                                                     │
│          │  • Breadcrumb (optional)                                          │
│  • Over- │  • Page title + actions                                           │
│    view  │  • Content area (dashboard widgets / table / form / chart)        │
│  • Trans-│                                                                   │
│    actions   │                                                                   │
│  • Budgets   │                                                                   │
│  • Goals     │                                                                   │
│  • Reports   │                                                                   │
│  • AI Coach  │                                                                   │
│  • Settings  │                                                                   │
│          │                                                                   │
│  ─────── │  ─────────────────────────────────────────────────────────────   │
│  [+ New] │  Footer: Last sync, app version                                   │
└──────────┴──────────────────────────────────────────────────────────────────┘
```

- **Top bar:** App name, global search (transactions, goals), profile switcher, theme toggle, sync status, settings.
- **Sidebar:** Collapsible; icons + labels. Active route highlighted. Keyboard: `Ctrl+1`…`Ctrl+6` for main sections.
- **Main content:** Scrollable; max-width ~1400px centered for readability on large screens.

### 2.2 Sidebar Navigation Structure

| Item | Route | Shortcut |
|------|-------|----------|
| Overview | `/` | `Ctrl+1` |
| Transactions | `/transactions` | `Ctrl+2` |
| Budgets | `/budgets` | `Ctrl+3` |
| Goals | `/goals` | `Ctrl+4` |
| Reports | `/reports` | `Ctrl+5` |
| AI Coach | `/coach` | `Ctrl+6` |
| Settings | `/settings` | `Ctrl+,` |
| New transaction | — | `Ctrl+N` |
| New goal | — | `Ctrl+G` |

---

## 3. Key Screens (Wireframes)

### 3.1 Overview / Dashboard

- **Header:** “Overview” + date range selector (e.g. This month, Last 3 months, YTD).  
- **KPI strip:**  
  - Total balance (across accounts).  
  - Income (period).  
  - Expenses (period).  
  - Savings rate %.  
  - Financial health score (e.g. 0–100).
- **Widget grid (drag-and-drop):**  
  - Income vs Expenses (bar or line chart).  
  - Savings over time (line).  
  - Goal progress (horizontal bars or list).  
  - Cashflow forecast (next 3–6 months).  
  - Spending category heatmap (matrix or treemap).  
  - Recent transactions (table, top 5–10).  
  - Alerts / notifications (list).  
- **Widget settings:** Add/remove widgets, resize, reorder; persist per profile.

### 3.2 Transactions

- **Toolbar:** Filters (date, account, category, type), search, “Add transaction”, “Import” (CSV/OFX).  
- **Table:** Date, Description, Category, Account, Amount, Balance (optional), Actions.  
- **Bulk actions:** Categorize, delete, tag.  
- **Detail drawer/modal:** Full transaction fields, edit, split, link to goal.

### 3.3 Budgets

- **Summary:** Total budgeted vs spent; remaining; rollover display.  
- **List/Cards:** Per budget (name, category, amount, spent %, bar).  
- **Detail:** Period history, chart, edit limits, set alerts.  
- **“Create budget”:** Category, amount, period, rollover, alert threshold.

### 3.4 Goals

- **Summary:** Active goals count; total target; overall progress.  
- **Goal list:** Cards or table—name, type, target, current, % progress, target date, priority.  
- **Detail:** Timeline, milestones, funding allocations, monthly action plan, link to AI Coach.  
- **“Create goal”:** Type (template), name, target amount, date, priority, initial funding.

### 3.5 Reports

- **Tabs or sections:**  
  - Monthly financial report (generated).  
  - Income vs expense trends.  
  - Category breakdown.  
  - Net worth over time.  
  - Export (PDF, Excel).
- **Date range + profile filters.**  
- **Charts + tables;** export per section or full report.

### 3.6 AI Coach

- **Layout:** Chat panel (right or bottom) + context panel (left/top): active goals, key numbers, recent alerts.  
- **Chat:** Message list (user / assistant); input with send; optional “Suggest question” shortcuts.  
- **Assistant messages:** May include inline actions (e.g. “Create budget”, “Add goal”, “View report”).

### 3.7 Settings

- **Sections:** Profile management, categories, accounts, rules, calendar link, backup/restore, export, security (PIN, encryption), theme, keyboard shortcuts, about.

---

## 4. UX Flows

### 4.1 First-Time User

1. Welcome / onboarding: Create profile (name, currency, timezone).  
2. Add first account(s).  
3. (Optional) Import transactions or add manually.  
4. (Optional) Set up a goal or budget.  
5. Land on Overview; highlight key widgets and AI Coach.

### 4.2 Daily Use

1. Open app → Overview.  
2. Check KPIs, alerts, goal progress.  
3. Add transactions (quick add or import).  
4. Optional: Ask AI Coach a question or follow monthly action plan.

### 4.3 Goal Planning

1. Goals → Create goal (type, amount, date).  
2. Set milestones.  
3. Add funding allocation (e.g. monthly from checking).  
4. View “Monthly action plan” (generated).  
5. Optional: Discuss with AI Coach; adjust plan.

### 4.4 Budget & Alerts

1. Budgets → Create budget (category, amount, period).  
2. Set alert threshold; enable rollover if desired.  
3. When overspent: notification → link to budget detail and transactions.

### 4.5 Export & Backup

1. Settings → Backup: Create encrypted backup → choose location.  
2. Reports → Select report → Export → PDF or Excel.  
3. Restore: Settings → Restore from backup → select file.

---

## 5. Responsive Behavior (Desktop-First)

- **Minimum window:** ~1024×768; sidebar can collapse to icons-only.  
- **Large screens:** Content max-width; optional multi-column dashboard.  
- **Window resize:** Widgets reflow; tables horizontal scroll if needed.

---

## 6. Accessibility & Shortcuts

- **Keyboard:** All main navigation and actions reachable via keyboard.  
- **Focus:** Visible focus ring; logical tab order.  
- **Screen readers:** ARIA labels for charts, buttons, tables.  
- **Shortcuts:** Document in Settings; override where possible.

---

## 7. Performance

- **Lazy load:** Reports, AI Coach, heavy charts.  
- **Virtualize:** Long transaction and goal lists.  
- **Debounce:** Search, filters.  
- **Target:** Dashboard visible < 2s; interactions < 100ms feel instant.

---

*Next: [04_AI_ALGORITHMS.md](./04_AI_ALGORITHMS.md) — AI logic, financial algorithms, goal engine, forecasting.*
