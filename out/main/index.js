"use strict";
const electron = require("electron");
const path = require("node:path");
const node_url = require("node:url");
const crypto = require("node:crypto");
const Database = require("better-sqlite3");
const betterSqlite3 = require("drizzle-orm/better-sqlite3");
const sqliteCore = require("drizzle-orm/sqlite-core");
const migrator = require("drizzle-orm/better-sqlite3/migrator");
const drizzleOrm = require("drizzle-orm");
const users = sqliteCore.sqliteTable("users", {
  id: sqliteCore.text("id").primaryKey(),
  name: sqliteCore.text("name").notNull(),
  username: sqliteCore.text("username").notNull().unique(),
  email: sqliteCore.text("email").notNull().unique(),
  mobileNumber: sqliteCore.text("mobile_number"),
  balance: sqliteCore.real("balance").notNull().default(0),
  passwordHash: sqliteCore.text("password_hash").notNull(),
  role: sqliteCore.text("role").notNull().default("student"),
  // student | freelancer | vendor | household | admin
  incomeType: sqliteCore.text("income_type").notNull().default("allowance"),
  // allowance | gig | business | remittance
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull()
});
const accounts = sqliteCore.sqliteTable("accounts", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  name: sqliteCore.text("name").notNull(),
  type: sqliteCore.text("type").notNull(),
  // checking | savings | credit | investment | cash | other
  currency: sqliteCore.text("currency").notNull(),
  initialBalance: sqliteCore.real("initial_balance").notNull().default(0),
  currentBalance: sqliteCore.real("current_balance").notNull().default(0),
  isDefault: sqliteCore.integer("is_default", { mode: "boolean" }).default(false),
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  metadata: sqliteCore.text("metadata", { mode: "json" })
});
const categories = sqliteCore.sqliteTable("categories", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  name: sqliteCore.text("name").notNull(),
  type: sqliteCore.text("type").notNull(),
  // income | expense | transfer
  parentId: sqliteCore.text("parent_id"),
  icon: sqliteCore.text("icon"),
  color: sqliteCore.text("color"),
  isSystem: sqliteCore.integer("is_system", { mode: "boolean" }).default(false),
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull()
});
const transactions = sqliteCore.sqliteTable("transactions", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  accountId: sqliteCore.text("account_id").notNull().references(() => accounts.id),
  counterpartyAccountId: sqliteCore.text("counterparty_account_id").references(() => accounts.id),
  categoryGroup: sqliteCore.text("category_group").notNull().default("Essential"),
  // Essential | Luxury | Business
  amount: sqliteCore.real("amount").notNull(),
  fee: sqliteCore.real("fee").notNull().default(0),
  // Transaction fees (M-Pesa/Tigo Pesa)
  isMobileMoney: sqliteCore.integer("is_mobile_money", { mode: "boolean" }).default(false),
  currency: sqliteCore.text("currency").notNull(),
  date: sqliteCore.integer("date", { mode: "timestamp_ms" }).notNull(),
  memo: sqliteCore.text("memo"),
  isRecurring: sqliteCore.integer("is_recurring", { mode: "boolean" }).default(false),
  recurrenceRule: sqliteCore.text("recurrence_rule"),
  source: sqliteCore.text("source").notNull(),
  // manual | import | bank_sync
  externalId: sqliteCore.text("external_id"),
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  metadata: sqliteCore.text("metadata", { mode: "json" })
});
const budgets = sqliteCore.sqliteTable("budgets", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  name: sqliteCore.text("name").notNull(),
  categoryId: sqliteCore.text("category_id").references(() => categories.id),
  amount: sqliteCore.real("amount").notNull(),
  period: sqliteCore.text("period").notNull(),
  // weekly | monthly | yearly
  rollover: sqliteCore.integer("rollover", { mode: "boolean" }).default(false),
  alertThresholdPct: sqliteCore.real("alert_threshold_pct"),
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull()
});
const lifeGoals = sqliteCore.sqliteTable("life_goals", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  name: sqliteCore.text("name").notNull(),
  type: sqliteCore.text("type").notNull(),
  // short_term | mid_term | long_term
  targetAmount: sqliteCore.real("target_amount").notNull(),
  currency: sqliteCore.text("currency").notNull(),
  targetDate: sqliteCore.integer("target_date", { mode: "timestamp_ms" }),
  priority: sqliteCore.text("priority").notNull().default("medium"),
  // high | medium | low
  currentAmount: sqliteCore.real("current_amount").notNull().default(0),
  status: sqliteCore.text("status").notNull().default("active"),
  // active | paused | completed | cancelled
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  metadata: sqliteCore.text("metadata", { mode: "json" })
});
const loans = sqliteCore.sqliteTable("loans", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  type: sqliteCore.text("type").notNull(),
  // taken | given
  counterparty: sqliteCore.text("counterparty").notNull(),
  // lender name or borrower name
  amount: sqliteCore.real("amount").notNull(),
  currency: sqliteCore.text("currency").notNull().default("TZS"),
  startDate: sqliteCore.integer("start_date", { mode: "timestamp_ms" }).notNull(),
  dueDate: sqliteCore.integer("due_date", { mode: "timestamp_ms" }).notNull(),
  interestRate: sqliteCore.real("interest_rate").notNull().default(0),
  status: sqliteCore.text("status").notNull().default("unpaid"),
  // unpaid | partially_paid | paid
  notes: sqliteCore.text("notes"),
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  metadata: sqliteCore.text("metadata", { mode: "json" })
});
const internetBundles = sqliteCore.sqliteTable("internet_bundles", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  name: sqliteCore.text("name").notNull(),
  operator: sqliteCore.text("operator").notNull(),
  initialMb: sqliteCore.real("initial_mb").notNull(),
  mbRemaining: sqliteCore.real("mb_remaining").notNull(),
  cost: sqliteCore.real("cost").notNull(),
  purchaseDate: sqliteCore.integer("purchase_date", { mode: "timestamp_ms" }).notNull(),
  expiryDate: sqliteCore.integer("expiry_date", { mode: "timestamp_ms" }).notNull(),
  status: sqliteCore.text("status").notNull().default("active"),
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull()
});
const systemAlerts = sqliteCore.sqliteTable("system_alerts", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  alertType: sqliteCore.text("alert_type").notNull(),
  // CRITICAL | WARNING | ADVICE
  message: sqliteCore.text("message").notNull(),
  triggeredAt: sqliteCore.integer("triggered_at", { mode: "timestamp_ms" }).notNull(),
  isRead: sqliteCore.integer("is_read", { mode: "boolean" }).default(false)
});
const incomeStreams = sqliteCore.sqliteTable("income_streams", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  name: sqliteCore.text("name").notNull(),
  amount: sqliteCore.real("amount").notNull(),
  frequency: sqliteCore.text("frequency").notNull(),
  // irregular | weekly | monthly
  source: sqliteCore.text("source").notNull(),
  // mobile_money | bank | cash
  lastReceivedAt: sqliteCore.integer("last_received_at", { mode: "timestamp_ms" }),
  createdAt: sqliteCore.integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull()
});
const survivalCosts = sqliteCore.sqliteTable("survival_costs", {
  id: sqliteCore.text("id").primaryKey(),
  userId: sqliteCore.text("user_id").notNull().references(() => users.id),
  foodDaily: sqliteCore.real("food_daily").notNull().default(0),
  dataDaily: sqliteCore.real("data_daily").notNull().default(0),
  transportDaily: sqliteCore.real("transport_daily").notNull().default(0),
  housingDaily: sqliteCore.real("housing_daily").notNull().default(0),
  otherDaily: sqliteCore.real("other_daily").notNull().default(0),
  updatedAt: sqliteCore.integer("updated_at", { mode: "timestamp_ms" }).notNull()
});
const schema = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  accounts,
  budgets,
  categories,
  incomeStreams,
  internetBundles,
  lifeGoals,
  loans,
  survivalCosts,
  systemAlerts,
  transactions,
  users
}, Symbol.toStringTag, { value: "Module" }));
const __dirname$2 = path.dirname(node_url.fileURLToPath(require("url").pathToFileURL(__filename).href));
const isDev$1 = process.env.NODE_ENV === "development" || !electron.app.isPackaged;
const dbPath = isDev$1 ? "sqlite.db" : path.join(electron.app.getPath("userData"), "personal-finance.db");
const sqlite = new Database(dbPath);
const db = betterSqlite3.drizzle(sqlite, { schema });
function runMigrations() {
  const migrationsFolder = isDev$1 ? path.join(__dirname$2, "../../migrations") : path.join(process.resourcesPath, "migrations");
  try {
    migrator.migrate(db, { migrationsFolder });
    console.log("Migrations completed");
  } catch (err) {
    console.error("Migration failed", err);
  }
}
function calculateDailySpendAvg(transactions2, windowDays = 14) {
  if (transactions2.length === 0) return 0;
  const now = /* @__PURE__ */ new Date();
  const startTime = now.getTime() - windowDays * 24 * 60 * 60 * 1e3;
  const recentTx = transactions2.filter((t) => t.date.getTime() >= startTime);
  if (recentTx.length === 0) return 0;
  let totalWeightedSpend = 0;
  let totalWeight = 0;
  recentTx.forEach((tx) => {
    const daysAgo = (now.getTime() - tx.date.getTime()) / (24 * 60 * 60 * 1e3);
    const weight = 1 / (Math.max(0.1, daysAgo) + 1);
    const amountWithFee = tx.amount + (tx.fee || 0);
    totalWeightedSpend += amountWithFee * weight;
    totalWeight += weight;
  });
  return totalWeightedSpend / (totalWeight || 1) * (recentTx.length / windowDays);
}
function calculateBalanceRunway(currentBalance, dailySpendAvg) {
  if (dailySpendAvg <= 0) return Infinity;
  return Math.max(0, currentBalance / dailySpendAvg);
}
function calculateUniversalRunway(balance, weightedSpend, incomeStreams2) {
  if (weightedSpend <= 0) return Infinity;
  let probableInflow = 0;
  const now = /* @__PURE__ */ new Date();
  incomeStreams2.forEach((stream) => {
    if (!stream.lastReceivedAt) {
      probableInflow += stream.amount * 0.2;
      return;
    }
    const msSinceLast = now.getTime() - stream.lastReceivedAt.getTime();
    const daysSinceLast = msSinceLast / (24 * 60 * 60 * 1e3);
    if (stream.frequency === "irregular") {
      const confidence = 1 / (daysSinceLast / 30 + 1);
      probableInflow += stream.amount * confidence;
    } else if (stream.frequency === "monthly" && daysSinceLast < 35) {
      probableInflow += stream.amount;
    } else if (stream.frequency === "weekly" && daysSinceLast < 10) {
      probableInflow += stream.amount;
    }
  });
  return (balance + probableInflow) / weightedSpend;
}
function calculateBundleRunway(bundle) {
  const now = /* @__PURE__ */ new Date();
  const dataUsed = bundle.initialMb - bundle.mbRemaining;
  const msElapsed = now.getTime() - bundle.purchaseDate.getTime();
  const daysElapsed = Math.max(0.1, msElapsed / (24 * 60 * 60 * 1e3));
  const dailyUsage = dataUsed / daysElapsed;
  if (dailyUsage <= 0) {
    const msToExpiry2 = bundle.expiryDate.getTime() - now.getTime();
    return Math.max(0, msToExpiry2 / (24 * 60 * 60 * 1e3));
  }
  const daysLeftData = bundle.mbRemaining / dailyUsage;
  const msToExpiry = bundle.expiryDate.getTime() - now.getTime();
  const daysLeftExpiry = Math.max(0, msToExpiry / (24 * 60 * 60 * 1e3));
  return Math.min(daysLeftData, daysLeftExpiry);
}
function getSurvivalAdvice(stats, role = "student") {
  const alerts = [];
  const runway = stats.balanceRunwayDays;
  if (runway < 3) {
    let advice = "Switch to extreme survival mode.";
    if (role === "vendor") advice = "Aggressively cut business overhead. Defer all stock orders.";
    else if (role === "freelancer") advice = "Gig drought alert! No discretionary spending. Check for outstanding invoices.";
    else if (role === "household") advice = "Food security protocol engaged. Switch to bulk staples only.";
    else advice = "Switch to survival diet (Ugali/Mchicha), avoid all non-essential transport.";
    alerts.push({
      type: "survival",
      severity: "critical",
      message: `Survival risk! Only ${runway.toFixed(1)} days remains.`,
      advice
    });
  } else if (runway < 7) {
    let advice = "Cut luxury spending immediately.";
    if (role === "vendor") advice = "Watch your margins. Bulk withdraw M-Pesa to save fees.";
    else if (role === "student") advice = "Avoid cafeteria snacks. Stick to your budget.";
    alerts.push({
      type: "survival",
      severity: "warning",
      message: `Tight budget: ${runway.toFixed(1)} days remaining.`,
      advice
    });
  }
  const monthSpend = stats.dailySpendAvg * 30;
  const feeRatio = stats.totalMobileMoneyFees / Math.max(1, monthSpend);
  if (feeRatio > 0.05) {
    alerts.push({
      type: "fee",
      severity: "warning",
      message: "M-Pesa Tax Alert!",
      advice: "Your mobile money fees are bleeding your balance. Plan bulk withdrawals instead of many small sends."
    });
  }
  if (stats.bundleRunwayDays < 1) {
    alerts.push({
      type: "bundle",
      severity: "critical",
      message: "Data Blackout Imminent!",
      advice: role === "freelancer" ? "Business critical: Enable battery saver and cut social media. Prioritize client delivery." : "Turn off background data and avoid video content."
    });
  }
  return alerts;
}
function generateSurvivalGoals(stats, role = "student", incomeStreams2) {
  const goals = [];
  const totalProbableIncome = incomeStreams2.reduce((sum, s) => sum + s.amount, 0);
  const incomeBufferDays = totalProbableIncome / Math.max(1, stats.dailySpendAvg);
  const bufferTargetDays = role === "vendor" ? 30 : role === "freelancer" ? 14 : 7;
  const totalPotentialRunway = stats.balanceRunwayDays + incomeBufferDays;
  const bufferStatus = stats.balanceRunwayDays >= bufferTargetDays ? "on_track" : totalPotentialRunway > bufferTargetDays ? "at_risk" : "failed";
  goals.push({
    id: "emergency-buffer",
    name: "Emergency Buffer",
    targetValue: bufferTargetDays,
    currentValue: stats.balanceRunwayDays === Infinity ? bufferTargetDays : stats.balanceRunwayDays,
    unit: "Days",
    status: bufferStatus,
    actionRequired: bufferStatus === "on_track" ? "Maintain current savings." : "Cut all luxury spending immediately."
  });
  const bundleStatus = stats.bundleRunwayDays >= 3 ? "on_track" : stats.bundleRunwayDays > 1 ? "at_risk" : "failed";
  goals.push({
    id: "bundle-survival",
    name: "Data Bundle Survival",
    targetValue: 3,
    // Target 3 days safety
    currentValue: stats.bundleRunwayDays,
    unit: "Days",
    status: bundleStatus,
    actionRequired: bundleStatus === "on_track" ? "Standard usage permitted." : "Switch to low-data mode (WhatsApp only)."
  });
  const monthSpend = stats.dailySpendAvg * 30;
  const feePct = stats.totalMobileMoneyFees / Math.max(1, monthSpend) * 100;
  const feeStatus = feePct < 2 ? "on_track" : feePct < 5 ? "at_risk" : "failed";
  goals.push({
    id: "fee-reduction",
    name: "Fee Leakage Limit",
    targetValue: 2,
    currentValue: feePct,
    unit: "%",
    status: feeStatus,
    actionRequired: feeStatus === "on_track" ? "Optimal withdrawal pattern." : "Stop small sends; use bulk withdrawals."
  });
  return goals;
}
function getMentorVerdict(stats, role = "student") {
  const runway = stats.balanceRunwayDays;
  const monthSpend = stats.dailySpendAvg * 30;
  const feePct = stats.totalMobileMoneyFees / Math.max(1, monthSpend) * 100;
  let riskLevel = "GREEN";
  if (runway < 3 || stats.bundleRunwayDays < 1) riskLevel = "RED";
  else if (runway < 7 || feePct > 5) riskLevel = "AMBER";
  let verdict = "";
  if (riskLevel === "RED") {
    if (runway < 3) verdict = `You will hit zero cash in ${runway.toFixed(1)} days. ${role === "vendor" ? "Inventory replacement is impossible." : "Food security is compromised."}`;
    else verdict = "Your bundle will expire before payday. Switch to WhatsApp-only pack now.";
  } else if (riskLevel === "AMBER") {
    if (feePct > 5) verdict = `M-Pesa fees consumed ${feePct.toFixed(1)}% of your turnover. This is unsustainable bleeding.`;
    else verdict = `Warning: Runway narrowing to ${runway.toFixed(1)} days. Limit transport spending.`;
  } else {
    verdict = `Your position is stable with ${runway.toFixed(1)} days of runway. Focus on high-confidence income streams.`;
  }
  return { riskLevel, verdict };
}
function generateSurvivalReport(transactions2, stats) {
  const burnRateTrend = [];
  const feeLeakage = [];
  const now = /* @__PURE__ */ new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dayEnd = new Date(d);
    dayEnd.setHours(23, 59, 59, 999);
    const dayTx = transactions2.filter((t) => t.date.getTime() >= d.getTime() && t.date.getTime() <= dayEnd.getTime());
    const dayBurn = dayTx.reduce((sum, t) => sum + t.amount + (t.fee || 0), 0);
    const dayFees = dayTx.reduce((sum, t) => sum + (t.fee || 0), 0);
    const dayTurnover = dayTx.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
    burnRateTrend.push({ date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), burn: dayBurn });
    if (dayTurnover > 0 || dayFees > 0) {
      feeLeakage.push({
        date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
        turnover: dayTurnover,
        fees: dayFees,
        pct: dayFees / Math.max(1, dayTurnover) * 100
      });
    }
  }
  return {
    burnRateTrend,
    feeLeakage,
    dataSurvival: [
      { date: now.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), remaining: stats.bundleRunwayDays, dailyAvg: stats.dailyDataAvgMb }
    ]
  };
}
const TANZANIAN_PRICE_INTEL = {
  FOOD: 3e3,
  TRANSPORT: 2e3,
  DATA: 1e3,
  MIN_DAILY_FLOOR: 6500
};
function calculateSurvivalFloor(costs) {
  const food = Math.max(costs.foodDaily || 0, TANZANIAN_PRICE_INTEL.FOOD);
  const data = Math.max(costs.dataDaily || 0, TANZANIAN_PRICE_INTEL.DATA);
  const transport = Math.max(costs.transportDaily || 0, TANZANIAN_PRICE_INTEL.TRANSPORT);
  const housing = costs.housingDaily || 0;
  const other = costs.otherDaily || 0;
  return food + data + transport + housing + other;
}
function calculateSmartBudget(currentBalance, expectedInflow, daysToNextIncome, survivalCosts2, goals, weightedSpend) {
  const survivalFloorManual = calculateSurvivalFloor(survivalCosts2);
  const dailySurvivalCost = Math.max(survivalFloorManual, weightedSpend, TANZANIAN_PRICE_INTEL.MIN_DAILY_FLOOR);
  const days = Math.max(1, daysToNextIncome);
  const safeSavingCapacity = Math.max(0, (currentBalance + expectedInflow) / days - dailySurvivalCost);
  if ((currentBalance + expectedInflow) / days < dailySurvivalCost) {
    return {
      dailySurvivalFloor: dailySurvivalCost,
      dailyAvailable: (currentBalance + expectedInflow) / days,
      dailySpendingLimit: (currentBalance + expectedInflow) / days,
      dailyGoalSaving: 0,
      status: "survival_only",
      message: "NO CAPACITY FOR GOALS — SURVIVAL ONLY MODE ACTIVE",
      safeSavingCapacity: 0
    };
  }
  let totalDailyGoalSaving = 0;
  const priorityMap = { high: 3, medium: 2, low: 1 };
  const sortedGoals = [...goals].sort((a, b) => priorityMap[b.priority] - priorityMap[a.priority]);
  sortedGoals.forEach((goal) => {
    if (!goal.targetDate) return;
    const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
    const msLeft = goal.targetDate.getTime() - (/* @__PURE__ */ new Date()).getTime();
    const daysLeft = Math.max(1, msLeft / (24 * 60 * 60 * 1e3));
    totalDailyGoalSaving += remaining / daysLeft;
  });
  if (totalDailyGoalSaving > safeSavingCapacity) {
    return {
      dailySurvivalFloor: dailySurvivalCost,
      dailyAvailable: (currentBalance + expectedInflow) / days,
      dailySpendingLimit: dailySurvivalCost,
      // Forced survival
      dailyGoalSaving: safeSavingCapacity,
      status: "limited",
      message: `LIMITED MODE: Save up to TSh ${safeSavingCapacity.toLocaleString()}/day`,
      safeSavingCapacity
    };
  }
  return {
    dailySurvivalFloor: dailySurvivalCost,
    dailyAvailable: (currentBalance + expectedInflow) / days,
    dailySpendingLimit: (currentBalance + expectedInflow) / days - totalDailyGoalSaving,
    dailyGoalSaving: totalDailyGoalSaving,
    status: "stable",
    message: `STABLE MODE: Goal saving active. Safe capacity: TSh ${safeSavingCapacity.toLocaleString()}/day.`,
    safeSavingCapacity
  };
}
function checkGoalFeasibility(targetAmount, days, currentSafeCapacity) {
  const requiredDaily = targetAmount / Math.max(1, days);
  if (requiredDaily > currentSafeCapacity) {
    return {
      feasible: false,
      reason: `GOAL REJECTED: This target will cause financial collapse before next inflow. Maximum safe saving is TSh ${currentSafeCapacity.toLocaleString()}/day.`
    };
  }
  return { feasible: true };
}
const __dirname$1 = path.dirname(node_url.fileURLToPath(require("url").pathToFileURL(__filename).href));
let mainWindow = null;
const isDev = process.env.NODE_ENV === "development" || !electron.app.isPackaged;
function createWindow() {
  const preloadPath = path.join(__dirname$1, "../preload/index.js");
  mainWindow = new electron.BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    },
    titleBarStyle: "default",
    show: false
  });
  mainWindow.on("ready-to-show", () => {
    mainWindow?.show();
    if (isDev) {
      mainWindow?.webContents.openDevTools();
    }
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    electron.shell.openExternal(url);
    return { action: "deny" };
  });
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname$1, "../renderer/index.html"));
  }
}
function setupHandlers() {
  electron.ipcMain.handle("auth:register", async (_, data) => {
    try {
      const { name, username, email, mobileNumber, password, role, incomeType } = data;
      const id = crypto.randomUUID();
      const passwordHash = crypto.createHash("sha256").update(password).digest("hex");
      db.insert(users).values({
        id,
        name,
        username,
        email,
        mobileNumber,
        balance: 0,
        passwordHash,
        role: role || "student",
        incomeType: incomeType || "allowance",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).run();
      const accountId = crypto.randomUUID();
      db.insert(accounts).values({
        id: accountId,
        userId: id,
        name: "Main Checking",
        type: "checking",
        currency: "TZS",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).run();
      return { success: true, user: { id, name, username, email } };
    } catch (e) {
      console.error("Registration error:", e);
      return { success: false, error: e.message || String(e) };
    }
  });
  electron.ipcMain.handle("auth:login", async (_, { username, password }) => {
    try {
      const passwordHash = crypto.createHash("sha256").update(password).digest("hex");
      const user = db.select().from(users).where(
        drizzleOrm.and(drizzleOrm.eq(users.username, username), drizzleOrm.eq(users.passwordHash, passwordHash))
      ).get();
      if (!user) return { success: false, error: "Invalid username or password" };
      return {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          currency: "TZS"
        }
      };
    } catch (e) {
      console.error("Login error:", e);
      return { success: false, error: e.message || String(e) };
    }
  });
  electron.ipcMain.handle("db:get-transactions", async (_, userId) => {
    try {
      if (!userId) return [];
      return db.select().from(transactions).where(drizzleOrm.eq(transactions.userId, userId)).orderBy(drizzleOrm.desc(transactions.date)).limit(50).all();
    } catch (e) {
      console.error(e);
      return [];
    }
  });
  electron.ipcMain.handle("db:add-transaction", async (_, data) => {
    try {
      const { userId, accountId, amount, fee, isMobileMoney, categoryGroup } = data;
      if (!userId) throw new Error("User ID required");
      const id = crypto.randomUUID();
      const txAmount = Number(amount);
      const txFee = Number(fee || 0);
      const now = /* @__PURE__ */ new Date();
      return await db.transaction(async (tx) => {
        tx.insert(transactions).values({
          id,
          userId,
          accountId: accountId || "",
          categoryGroup: categoryGroup || "Essential",
          amount: txAmount,
          fee: txFee,
          isMobileMoney: !!isMobileMoney,
          currency: "TZS",
          date: now,
          source: "manual",
          createdAt: now,
          updatedAt: now
        }).run();
        tx.update(users).set({ balance: drizzleOrm.sql`balance + ${txAmount}` }).where(drizzleOrm.eq(users.id, userId)).run();
      });
      return { success: true, id };
    } catch (e) {
      console.error(e);
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:get-loans", async (_, userId) => {
    try {
      if (!userId) return [];
      return db.select().from(loans).where(drizzleOrm.eq(loans.userId, userId)).orderBy(drizzleOrm.desc(loans.startDate)).all();
    } catch (e) {
      console.error(e);
      return [];
    }
  });
  electron.ipcMain.handle("db:add-loan", async (_, data) => {
    try {
      const id = crypto.randomUUID();
      db.insert(loans).values({
        id,
        ...data,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).run();
      return { success: true, id };
    } catch (e) {
      console.error(e);
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:get-bundles", async (_, userId) => {
    try {
      if (!userId) return [];
      return db.select().from(internetBundles).where(drizzleOrm.eq(internetBundles.userId, userId)).orderBy(drizzleOrm.desc(internetBundles.purchaseDate)).all();
    } catch (e) {
      console.error(e);
      return [];
    }
  });
  electron.ipcMain.handle("db:add-bundle", async (_, data) => {
    try {
      const id = crypto.randomUUID();
      db.insert(internetBundles).values({
        id,
        ...data,
        purchaseDate: new Date(data.purchaseDate),
        expiryDate: new Date(data.expiryDate),
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).run();
      return { success: true, id };
    } catch (e) {
      console.error(e);
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:get-alerts", async (_, userId) => {
    try {
      if (!userId) return [];
      return db.select().from(systemAlerts).where(drizzleOrm.eq(systemAlerts.userId, userId)).orderBy(drizzleOrm.desc(systemAlerts.triggeredAt)).all();
    } catch (e) {
      console.error(e);
      return [];
    }
  });
  electron.ipcMain.handle("db:mark-alert-read", async (_, alertId) => {
    try {
      db.update(systemAlerts).set({ isRead: true }).where(drizzleOrm.eq(systemAlerts.id, alertId)).run();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:get-income-streams", async (_, userId) => {
    try {
      if (!userId) return [];
      return db.select().from(incomeStreams).where(drizzleOrm.eq(incomeStreams.userId, userId)).orderBy(drizzleOrm.desc(incomeStreams.createdAt)).all();
    } catch (e) {
      console.error(e);
      return [];
    }
  });
  electron.ipcMain.handle("db:add-income-stream", async (_, data) => {
    try {
      const id = crypto.randomUUID();
      db.insert(incomeStreams).values({
        id,
        ...data,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).run();
      return { success: true, id };
    } catch (e) {
      console.error(e);
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:seed-survival", async (_, { userId, role }) => {
    try {
      if (!userId) throw new Error("User ID required");
      const now = /* @__PURE__ */ new Date();
      db.transaction((tx) => {
        tx.update(users).set({ role: role || "student", incomeType: role === "freelancer" ? "gig" : role === "vendor" ? "business" : "allowance" }).where(drizzleOrm.eq(users.id, userId)).run();
        tx.delete(transactions).where(drizzleOrm.eq(transactions.userId, userId)).run();
        tx.delete(internetBundles).where(drizzleOrm.eq(internetBundles.userId, userId)).run();
        tx.delete(loans).where(drizzleOrm.eq(loans.userId, userId)).run();
        tx.delete(systemAlerts).where(drizzleOrm.eq(systemAlerts.userId, userId)).run();
        tx.delete(incomeStreams).where(drizzleOrm.eq(incomeStreams.userId, userId)).run();
        if (role === "freelancer") {
          tx.insert(incomeStreams).values({
            id: crypto.randomUUID(),
            userId,
            name: "Upwork Project Oasis",
            amount: 12e5,
            frequency: "irregular",
            source: "bank",
            lastReceivedAt: new Date(now.getTime() - 2 * 24 * 36e5),
            createdAt: now,
            updatedAt: now
          }).run();
        }
        if (role === "vendor") {
          for (let i = 0; i < 50; i++) {
            tx.insert(transactions).values({
              id: crypto.randomUUID(),
              userId,
              accountId: "mobile",
              categoryGroup: "Business",
              amount: -2e3,
              fee: 300,
              isMobileMoney: true,
              currency: "TZS",
              date: new Date(now.getTime() - i * 4 * 36e5),
              memo: "Small Sale Transfer",
              source: "manual",
              createdAt: now,
              updatedAt: now
            }).run();
          }
        }
        if (role === "household") {
          tx.insert(transactions).values({
            id: crypto.randomUUID(),
            userId,
            accountId: "main",
            categoryGroup: "Essential",
            amount: -2e5,
            fee: 0,
            isMobileMoney: false,
            currency: "TZS",
            date: new Date(now.getTime() - 12 * 36e5),
            memo: "Unexpected Hospital Bill",
            source: "manual",
            createdAt: now,
            updatedAt: now
          }).run();
        }
        if (role === "freelancer") {
          tx.insert(internetBundles).values({
            id: crypto.randomUUID(),
            userId,
            name: "Business Critical Pack",
            operator: "Vodacom",
            initialMb: 1e4,
            mbRemaining: 500,
            cost: 15e3,
            purchaseDate: new Date(now.getTime() - 10 * 24 * 36e5),
            expiryDate: new Date(now.getTime() + 1 * 24 * 36e5),
            status: "active",
            createdAt: now,
            updatedAt: now
          }).run();
        }
        for (let i = 0; i < 5; i++) {
          tx.insert(transactions).values({
            id: crypto.randomUUID(),
            userId,
            accountId: "mobile",
            categoryGroup: "Luxury",
            amount: -1e4,
            fee: 2500,
            isMobileMoney: true,
            currency: "TZS",
            date: new Date(now.getTime() - i * 24 * 36e5),
            memo: "Quick Cash Out",
            source: "manual",
            createdAt: now,
            updatedAt: now
          }).run();
        }
        const balanceRes = tx.select({ total: drizzleOrm.sql`sum(amount)` }).from(transactions).where(drizzleOrm.eq(transactions.userId, userId)).get();
        tx.update(users).set({ balance: balanceRes.total || 0 }).where(drizzleOrm.eq(users.id, userId)).run();
      });
      return { success: true };
    } catch (e) {
      console.error(e);
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:get-stats", async (_, userId) => {
    try {
      if (!userId) return { balance: 0, income: 0, expenses: 0, txCount: 0, loansTaken: 0, loansGiven: 0, upcoming: [], balanceRunway: 0, bundleRunway: 0, universalRunway: 0 };
      const user = db.select().from(users).where(drizzleOrm.eq(users.id, userId)).get();
      if (!user) throw new Error("User not found");
      const allTransactions = db.select().from(transactions).where(drizzleOrm.eq(transactions.userId, userId)).all();
      const txCount = allTransactions.length;
      const currentBalance = user.balance || 0;
      const streams = db.select().from(incomeStreams).where(drizzleOrm.eq(incomeStreams.userId, userId)).all();
      const dailySpendAvg = calculateDailySpendAvg(allTransactions.map((t) => ({
        amount: t.amount,
        fee: t.fee,
        date: new Date(t.date)
      })));
      const balanceRunway = calculateBalanceRunway(currentBalance, dailySpendAvg);
      const universalRunway = calculateUniversalRunway(
        currentBalance,
        dailySpendAvg,
        streams.map((s) => ({
          amount: s.amount,
          frequency: s.frequency,
          lastReceivedAt: s.lastReceivedAt ? new Date(s.lastReceivedAt) : void 0
        }))
      );
      const activeBundles = db.select().from(internetBundles).where(drizzleOrm.and(drizzleOrm.eq(internetBundles.userId, userId), drizzleOrm.eq(internetBundles.status, "active"))).all();
      let bundleRunway = 0;
      if (activeBundles.length > 0) {
        const runways = activeBundles.map((b) => calculateBundleRunway({
          mbRemaining: b.mbRemaining,
          initialMb: b.initialMb,
          expiryDate: new Date(b.expiryDate),
          purchaseDate: new Date(b.purchaseDate)
        }));
        bundleRunway = Math.min(...runways);
      }
      const adviceAlerts = getSurvivalAdvice({
        balanceRunwayDays: balanceRunway,
        universalRunwayDays: universalRunway,
        bundleRunwayDays: bundleRunway,
        dailySpendAvg,
        dailyDataAvgMb: 0,
        // Placeholder
        totalMobileMoneyFees: 0
        // Placeholder, calculated below
      }, user.role);
      adviceAlerts.forEach((alert) => {
        const existing = db.select().from(systemAlerts).where(drizzleOrm.and(
          drizzleOrm.eq(systemAlerts.userId, userId),
          drizzleOrm.eq(systemAlerts.message, alert.message)
        )).all();
        if (existing.length === 0) {
          db.insert(systemAlerts).values({
            id: crypto.randomUUID(),
            userId,
            alertType: alert.severity.toUpperCase(),
            message: alert.message + " Advice: " + alert.advice,
            triggeredAt: /* @__PURE__ */ new Date(),
            isRead: false
          }).run();
        }
      });
      const now = /* @__PURE__ */ new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const totalMobileMoneyFees = allTransactions.filter((t) => t.isMobileMoney && t.date && new Date(t.date).getTime() >= startOfMonth.getTime()).reduce((sum, t) => sum + (t.fee || 0), 0);
      const feeTrend = [];
      for (let i = 6; i >= 0; i--) {
        const d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const dayEnd = new Date(d);
        dayEnd.setHours(23, 59, 59, 999);
        const totalFees = allTransactions.filter((t) => t.date && new Date(t.date).getTime() >= d.getTime() && new Date(t.date).getTime() <= dayEnd.getTime()).reduce((sum, t) => sum + (t.fee || 0), 0);
        feeTrend.push({ date: d.toLocaleDateString("en-US", { weekday: "short" }), fees: totalFees });
      }
      const bundleStatus = activeBundles.map((b) => ({
        name: b.name,
        remaining: b.mbRemaining,
        used: b.initialMb - b.mbRemaining
      }));
      const historicalData = [];
      for (let i = 13; i >= 0; i--) {
        const d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() - i);
        d.setHours(23, 59, 59, 999);
        const balanceAtDate = allTransactions.filter((t) => t.date && new Date(t.date).getTime() <= d.getTime()).reduce((sum, t) => sum + (t.amount || 0), 0);
        historicalData.push({
          date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
          balance: balanceAtDate
        });
      }
      const userLoans = db.select().from(loans).where(drizzleOrm.eq(loans.userId, userId)).all();
      const loansTaken = userLoans.filter((l) => l.type === "taken" && l.status !== "paid").reduce((sum, l) => sum + l.amount, 0);
      const loansGiven = userLoans.filter((l) => l.type === "given" && l.status !== "paid").reduce((sum, l) => sum + l.amount, 0);
      const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1e3);
      const upcoming = userLoans.filter((l) => l.status !== "paid" && l.dueDate && new Date(l.dueDate).getTime() >= now.getTime() && new Date(l.dueDate).getTime() <= in7Days.getTime());
      const survivalStats = {
        balanceRunwayDays: balanceRunway,
        universalRunwayDays: universalRunway,
        bundleRunwayDays: bundleRunway,
        dailySpendAvg,
        dailyDataAvgMb: 0,
        // Simplified for now
        totalMobileMoneyFees
      };
      const goals = generateSurvivalGoals(survivalStats, user.role, streams.map((s) => ({
        amount: s.amount,
        frequency: s.frequency,
        lastReceivedAt: s.lastReceivedAt ? new Date(s.lastReceivedAt) : void 0
      })));
      const mentorVerdict = getMentorVerdict(survivalStats, user.role);
      const reportData = generateSurvivalReport(allTransactions.map((t) => ({
        amount: t.amount,
        fee: t.fee,
        date: new Date(t.date),
        isMobileMoney: !!t.isMobileMoney
      })), survivalStats);
      const manualGoals = db.select().from(lifeGoals).where(drizzleOrm.eq(lifeGoals.userId, userId)).all();
      const costs = db.select().from(survivalCosts).where(drizzleOrm.eq(survivalCosts.userId, userId)).get() || {
        foodDaily: 0,
        dataDaily: 0,
        transportDaily: 0,
        housingDaily: 0,
        otherDaily: 0
      };
      const smartBudget = calculateSmartBudget(
        currentBalance,
        universalRunway > 0 ? dailySpendAvg * universalRunway - currentBalance : 0,
        // Simplified expected inflow
        universalRunway > 0 ? Math.ceil(universalRunway) : 30,
        // Days to next income
        costs,
        manualGoals.map((g) => ({
          id: g.id,
          name: g.name,
          targetAmount: g.targetAmount,
          currentAmount: g.currentAmount,
          targetDate: g.targetDate ? new Date(g.targetDate) : void 0,
          priority: g.priority
        })),
        dailySpendAvg
        // Pass dailySpendAvg here
      );
      return {
        balance: currentBalance,
        txCount,
        loansTaken,
        loansGiven,
        upcoming,
        balanceRunway,
        bundleRunway,
        universalRunway,
        totalMobileMoneyFees,
        historicalData,
        feeTrend,
        bundleStatus,
        goals,
        mentorVerdict,
        reportData,
        smartBudget,
        manualGoals,
        survivalCosts: costs,
        role: user.role,
        incomeType: user.incomeType
      };
    } catch (e) {
      console.error("Main Process: db:get-stats error:", e);
      return {
        balance: 0,
        txCount: 0,
        loansTaken: 0,
        loansGiven: 0,
        upcoming: [],
        balanceRunway: 0,
        bundleRunway: 0,
        universalRunway: 0,
        totalMobileMoneyFees: 0,
        historicalData: [],
        feeTrend: [],
        bundleStatus: [],
        role: "student"
      };
    }
  });
  electron.ipcMain.handle("db:update-survival-costs", async (_, { userId, foodDaily, dataDaily, transportDaily, housingDaily, otherDaily }) => {
    try {
      const existing = db.select().from(survivalCosts).where(drizzleOrm.eq(survivalCosts.userId, userId)).get();
      const now = /* @__PURE__ */ new Date();
      if (existing) {
        db.update(survivalCosts).set({
          foodDaily,
          dataDaily,
          transportDaily,
          housingDaily,
          otherDaily,
          updatedAt: now
        }).where(drizzleOrm.eq(survivalCosts.userId, userId)).run();
      } else {
        db.insert(survivalCosts).values({
          id: crypto.randomUUID(),
          userId,
          foodDaily,
          dataDaily,
          transportDaily,
          housingDaily,
          otherDaily,
          updatedAt: now
        }).run();
      }
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:add-goal", async (_, { userId, name, type, targetAmount, targetDate, priority }) => {
    try {
      const user = db.select().from(users).where(drizzleOrm.eq(users.id, userId)).get();
      if (!user) throw new Error("User not found");
      const allTx = db.select().from(transactions).where(drizzleOrm.eq(transactions.userId, userId)).all();
      const dailySpendAvg = calculateDailySpendAvg(allTx.map((t) => ({
        amount: t.amount,
        fee: t.fee,
        date: new Date(t.date),
        isMobileMoney: !!t.isMobileMoney
      })));
      const curBalance = user.balance || 0;
      const costs = db.select().from(survivalCosts).where(drizzleOrm.eq(survivalCosts.userId, userId)).get() || {
        foodDaily: 0,
        dataDaily: 0,
        transportDaily: 0,
        housingDaily: 0,
        otherDaily: 0
      };
      const survivalFloor = calculateSurvivalFloor(costs);
      const dailySurvivalCost = Math.max(survivalFloor, dailySpendAvg);
      const safeCapacity = Math.max(0, curBalance / 30 - dailySurvivalCost);
      const targetDateObj = targetDate ? new Date(targetDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1e3);
      const daysLeft = Math.max(1, (targetDateObj.getTime() - Date.now()) / (24 * 60 * 60 * 1e3));
      const check = checkGoalFeasibility(Number(targetAmount), daysLeft, safeCapacity);
      if (!check.feasible) {
        return { success: false, error: check.reason };
      }
      db.insert(lifeGoals).values({
        id: crypto.randomUUID(),
        userId,
        name: name || "Unnamed Goal",
        type: type || "short_term",
        targetAmount: Number(targetAmount),
        currency: "TZS",
        targetDate: targetDateObj,
        priority: priority || "medium",
        currentAmount: 0,
        status: "active",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).run();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
  electron.ipcMain.handle("db:delete-goal", async (_, { goalId }) => {
    try {
      db.delete(lifeGoals).where(drizzleOrm.eq(lifeGoals.id, goalId)).run();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  });
}
async function bootstrapDatabase() {
  console.log("Main Process: Starting database bootstrap...");
  try {
    const client = db.session.client;
    client.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        mobile_number TEXT,
        balance REAL NOT NULL DEFAULT 0,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        income_type TEXT NOT NULL DEFAULT 'allowance',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);
    client.exec(`
      CREATE TABLE IF NOT EXISTS internet_bundles (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        operator TEXT NOT NULL,
        initial_mb REAL NOT NULL,
        mb_remaining REAL NOT NULL,
        cost REAL NOT NULL,
        purchase_date INTEGER NOT NULL,
        expiry_date INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);
    client.exec(`
      CREATE TABLE IF NOT EXISTS system_alerts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        alert_type TEXT NOT NULL,
        message TEXT NOT NULL,
        triggered_at INTEGER NOT NULL,
        is_read INTEGER DEFAULT 0
      );
    `);
    client.exec(`
      CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      account_id TEXT NOT NULL,
      category_group TEXT NOT NULL DEFAULT 'Essential',
      amount REAL NOT NULL,
      fee REAL NOT NULL DEFAULT 0,
      is_mobile_money INTEGER DEFAULT 0,
      currency TEXT NOT NULL,
      date INTEGER NOT NULL,
      memo TEXT,
      source TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    `);
    client.exec(`
      CREATE TABLE IF NOT EXISTS income_streams (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      frequency TEXT NOT NULL,
      source TEXT NOT NULL,
      last_received_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    `);
    client.exec(`
      CREATE TABLE IF NOT EXISTS life_goals (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        target_amount REAL NOT NULL,
        currency TEXT NOT NULL,
        target_date INTEGER,
        priority INTEGER NOT NULL DEFAULT 1,
        current_amount REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);
    client.exec(`
      CREATE TABLE IF NOT EXISTS survival_costs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        food_daily REAL NOT NULL DEFAULT 0,
        data_daily REAL NOT NULL DEFAULT 0,
        transport_daily REAL NOT NULL DEFAULT 0,
        housing_daily REAL NOT NULL DEFAULT 0,
        other_daily REAL NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      );
    `);
    console.log("Main Process: Database bootstrap finished successfully");
  } catch (err) {
    console.error("Main Process: Database bootstrap failed:", err);
  }
}
if (electron.app) {
  electron.app.whenReady().then(async () => {
    await bootstrapDatabase();
    try {
      runMigrations();
    } catch (e) {
    }
    setupHandlers();
    createWindow();
  });
}
