# AI Logic, Financial Algorithms & Forecasting  
## Personal Financial Management & Life-Goal Advisory System

---

## 1. Financial Intelligence Algorithms

### 1.1 Income & Expense Analyzer

**Inputs:** `transactions[]` (date, amount, category, account), `date_range`.

**Outputs:**  
- Aggregates: total income, total expense, net, by category.  
- Trends: MoM / YoY growth rates.  
- Regularity: coefficient of variation (CV) of monthly income; flag if high variance.  
- Category mix: share of each category in income/expense.

**Algorithm sketch:**
```
income = sum(t where t.amount > 0)
expense = sum(|t| where t.amount < 0)
by_category = group(t by category_id) → sum(amount), count
trend = linear_regression(monthly_totals over time)
income_regularity = 1 - min(1, stddev(monthly_income) / mean(monthly_income))
```

---

### 1.2 Smart Budget Engine

**Inputs:** `budgets[]`, `transactions[]`, `categories[]`, `period`.

**Outputs:**  
- Per-budget: spent, remaining, utilisation %.  
- Rollover: unused amount → next period (if enabled).  
- Alerts: when spent exceeds threshold (e.g. 80%, 100%).

**Allocation logic (optional “smart” suggestions):**
- **50/30/20:** 50% needs, 30% wants, 20% savings (baseline).  
- **Custom:** User-defined % per category group; validate Σ = 100%.  
- **Historical:** Suggest limits from recent 3–6 months (median or p75) by category.

**Algorithm sketch:**
```
for each budget b in period:
  spent = sum(t where t.category in b.categories and t in period)
  remaining = b.amount - spent
  if rollover: next_budgeted += max(0, remaining)
  if spent >= b.amount * alert_threshold: emit alert
```

---

### 1.3 Saving Strategy Generator

**Inputs:** `income`, `expenses`, `goals[]`, `emergency_target`, `risk_tolerance`.

**Outputs:**  
- Recommended save rate (%).  
- Allocation buckets: emergency fund, goal-specific, general investment.  
- Monthly contribution per bucket.

**Logic:**
```
savings_capacity = income - expenses - buffer_for_irregular
emergency_gap = emergency_target - current_emergency_balance
goal_demand = sum(monthly_funding for each active goal)
investible = max(0, savings_capacity - emergency_gap - goal_demand)
recommended_save_rate = (emergency_topup + goal_demand + investible) / income
```

---

### 1.4 Goal-to-Money Mapping Engine

**Inputs:** `goal` (target_amount, target_date, current_amount), `currency`, `inflation_rate`.

**Outputs:**  
- Required monthly (or periodic) contribution.  
- Milestone amounts and dates.  
- “On track” / “behind” / “ahead” status.

**Formulas:**
```
months_left = (target_date - today) / (30.44 * 24 * 60 * 60 * 1000)
future_value_target = target_amount * (1 + inflation)^(months_left/12)
gap = future_value_target - current_amount
required_monthly = PMT(rate, months_left, -current_amount, future_value_target)
```

**PMT** (payment for future value):
```
PMT(r, n, PV, FV) = (FV - PV * (1+r)^n) / ( ((1+r)^n - 1) / r )
```
Use monthly `r = (1 + annual_rate)^(1/12) - 1`.

**Milestones:**  
- Evenly spaced by time or by amount (e.g. 25%, 50%, 75%, 100% of target).

---

### 1.5 Risk Analysis

**Metrics:**

| Risk | Formula / Logic |
|------|------------------|
| **Overspending** | `period_expense > period_budget` or `expense > income` in period |
| **Low saving rate** | `savings / income < threshold` (e.g. 10%) |
| **Debt burden** | `debt_service / income > 0.4` (or user-defined) |
| **Emergency gap** | `emergency_balance < 3 months expenses` (or user target) |
| **Goal delay** | `required_monthly > current_monthly_funding` → projected delay |
| **Income irregularity** | High CV of monthly income → flag |

**Outputs:**  
- Risk score per dimension (e.g. 0–100, 100 = worst).  
- Overall “risk level”: low / medium / high.  
- List of improvement actions (prioritised).

---

### 1.6 Cashflow Forecast

**Inputs:**  
- Current balances per account.  
- Recurring transactions (bills, income, subscriptions).  
- One-off planned transactions (user-entered or from goals).  
- Historical averages for variable expenses.

**Model:**
```
for each future month m:
  balance[m] = balance[m-1] + sum(income in m) - sum(expenses in m) + transfers
```
Use recurrence rules (iCal RRULE) for recurring items; fill gaps with historical averages.

**Outputs:**  
- Projected balance per account, monthly, for next 6–12 months.  
- Confidence band (optional): e.g. ±1 stddev from historical variability.  
- “Lowest balance” date and amount (liquidity risk).

---

### 1.7 Emergency Fund Planner

**Inputs:** `monthly_expenses`, `target_months` (e.g. 3–6), `current_balance`.

**Outputs:**  
- Target amount = `monthly_expenses * target_months`.  
- Gap = target - current.  
- Recommended monthly top-up (e.g. gap / months until target date).  
- Priority vs other goals (suggest emergency first until baseline met).

---

### 1.8 Investment Growth Simulator

**Inputs:** `initial`, `monthly_contribution`, `annual_return`, `inflation`, `years`, `tax_rate` (optional).

**Output:**
```
FV = initial * (1+r)^n + PMT * ( ((1+r)^n - 1) / r )
r = (1 + annual_return)^(1/12) - 1, n = years * 12
```
Real value: `FV_real = FV / (1 + inflation)^years`.

**Outputs:**  
- Nominal and real future value.  
- Sensitivity: vary return ±1%, ±2%; show range.

---

## 2. Life Goals Module Logic

### 2.1 Life Goals Manager

- **CRUD** goals with type, target amount, date, priority.  
- **Templates** per type (Education, Business, House, Car, Marriage, Travel, etc.): default horizons, suggested buckets.  
- **Dependencies:** Optional “Goal B only after Goal A milestone”; used for priority ordering.

### 2.2 Priority Ranking

- **User-defined:** Explicit priority (1 = highest).  
- **Suggested:** Score = `f(urgency, impact, dependency)`.  
  - Urgency: time to target; impact: target amount or user tag.  
  - Optional: shortest-job-first for “quick wins” or deadline-first for dates.

### 2.3 Timeline Planner

- **Target date** per goal and per milestone.  
- **Gantt-style** view: goals as bars; milestones as points.  
- **Conflict detection:** If required monthly across all goals > savings capacity, flag and suggest prioritisation.

### 2.4 Monthly Action Plan Generator

**Inputs:** `goals[]`, `budgets[]`, `current_month`, `forecast`.

**Outputs:**  
- List of actions: e.g. “Save $X to Goal A”, “Pay $Y to debt”, “Keep category Z under $W”.  
- Derived from funding allocations, budget limits, and goal-to-money mapping.  
- Optional: “Focus goal” for the month (e.g. emergency fund first).

---

## 3. AI Financial Coach

### 3.1 Chat-Based Assistant

- **Context:** Profile, active goals, recent transactions, budgets, alerts, current financial KPIs.  
- **Prompt structure:** System prompt (role, rules) + context summary + conversation history + user message.  
- **Output:** Text reply; optional structured actions (e.g. “create_budget”, “add_goal”, “view_report”).

### 3.2 Personalized Advice

- **Triggers:** Low savings, overspend, goal behind, new goal created, milestone reached.  
- **Content:** Template-based tips + LLM-generated personalised follow-up.  
- **Tone:** Supportive, clear, avoid jargon.

### 3.3 Motivation System

- **Celebrations:** Milestone reached, streak of on-budget months, goal completed.  
- **Streaks:** e.g. “3 months in a row under budget”.  
- **Nudges:** Gentle reminders (e.g. “You’re 80% to your emergency goal”).

### 3.4 Warning System

- **Overspend:** Budget exceeded → notify, link to budget and transactions.  
- **Goal delay:** Required monthly > current → notify, suggest increase or date shift.  
- **Bills due:** Calendar events → remind X days before.  
- **Low emergency fund:** Below target → periodic reminder.

### 3.5 Smart Recommendations

- **Rule-based:** “Auto-save X% when income received” (from rules engine).  
- **LLM-assisted:** “Consider cutting subscription X”; “Refinance debt Y”; “Increase allocation to goal Z.”  
- **Feedback loop:** User accepts/dismisses; use to tune prioritisation (future).

---

## 4. Prediction & Forecasting Models

### 4.1 Cashflow Forecast (Detail)

- **Recurring:** Use `recurrence_rule` + `date` for exact future instances.  
- **Variable expenses:** Historical monthly avg per category; optional simple moving average or exponential smoothing.  
- **One-off:** User-added planned transactions.  
- **Uncertainty:** Optional bootstrap or parametric band from historical stddev.

### 4.2 Scenario Simulator

**Scenarios:**  
- “What if I lose my job?” → income = 0 (or UI) for N months; show runway (months until balance = 0).  
- “What if income increases by X%?” → recompute savings, goal timelines, payoff dates.  
- “What if I add goal G?” → recalc required monthly; impact on other goals.

**Implementation:**  
- Same cashflow engine; swap inputs (income, new goal, etc.); run forward; compare baseline vs scenario.

### 4.3 Financial Health Score

**Inputs:**  
- Saving rate, emergency fund ratio, budget adherence, goal progress, debt-to-income, income stability.

**Formula (example):**
```
score = weighted_avg(
  savings_rate_score,      // 0–100 from save rate
  emergency_score,         // 0–100 from months covered
  budget_score,            // 0–100 from % periods on budget
  goal_score,              // 0–100 from % goals on track
  debt_score,              // 0–100 inverse to DTI
  stability_score          // 0–100 inverse to income CV
)
```
Weights configurable; default equal. Output **0–100**; map to “Poor / Fair / Good / Excellent”.

### 4.4 Spending Category Heatmap

- **Grid:** Rows = categories (or category groups), Columns = months (or weeks).  
- **Cell value:** Spend amount or share of total.  
- **Color:** Gradient (e.g. light → dark) by value.  
- **Purpose:** Spot seasonal spikes, category drift.

---

## 5. Rule-Based Automation

**Trigger examples:**  
- `income_received`: transaction with `amount > 0` and `category = salary` (or tagged).  
- `daily` / `weekly` / `monthly`: time-based.  
- `goal_milestone_reached`: event from goal engine.

**Action examples:**  
- `auto_save`: Create transfer or allocation to savings/goal (amount or %).  
- `notify`: Push to notifications.  
- `categorise`: Apply category to matching transactions.

**Execution:**  
- On transaction insert or on scheduler run; evaluate rules in order; execute first matching rule (or all, depending on design).

---

## 6. Monthly Financial Report Generator

**Sections:**  
1. **Summary:** Income, expense, savings rate, net change.  
2. **Budget performance:** Per budget, spent vs limit, rollover.  
3. **Goal progress:** Per goal, current vs target, % and projected date.  
4. **Risk metrics:** Overspend, low savings, emergency gap, etc.  
5. **Cashflow forecast:** Next 3–6 months.  
6. **Top categories:** Income and expense.  
7. **AI summary (optional):** 2–3 paragraph narrative from LLM using above data.

**Output:** Structured data → rendered to PDF or Excel via templates.

---

## 7. Implementation Notes

- **Deterministic logic:** All formulas above are deterministic; implement in TypeScript/Rust in a `financial-engine` module.  
- **LLM usage:** Confine to chat, personalised advice, report narrative; never use LLM for transactional calculations.  
- **Config:** Inflation, target emergency months, risk weights, etc. in `profiles.settings` or app config.  
- **Testing:** Unit tests for PMT, FV, goal mapping, forecast, health score; snapshot tests for report output.

---

*Next: [05_DEVELOPMENT_ROADMAP.md](./05_DEVELOPMENT_ROADMAP.md), [06_SECURITY_MODEL.md](./06_SECURITY_MODEL.md), [07_SCALABILITY_PLAN.md](./07_SCALABILITY_PLAN.md).*
