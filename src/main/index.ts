import { app, BrowserWindow, shell, ipcMain } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null = null
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

function createWindow() {
  const preloadPath = path.join(__dirname, '../preload/index.js');

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    titleBarStyle: 'default',
    show: false,
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
    if (isDev) {
      mainWindow?.webContents.openDevTools()
    }
  })
  mainWindow.on('closed', () => { mainWindow = null })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

import { db } from './db'
import { transactions, users, accounts, loans, internetBundles, systemAlerts, incomeStreams, lifeGoals, survivalCosts } from '../db/schema'
import { desc, sql, eq, and } from 'drizzle-orm'
import {
  calculateDailySpendAvg,
  calculateBalanceRunway,
  calculateBundleRunway,
  calculateUniversalRunway,
  getSurvivalAdvice,
  generateSurvivalGoals,
  getMentorVerdict,
  generateSurvivalReport,
  calculateSmartBudget,
  checkGoalFeasibility,
  calculateSurvivalFloor
} from '../shared/survival-engine'

function setupHandlers() {
  // Auth Handlers
  ipcMain.handle('auth:register', async (_, data) => {
    try {
      const { name, username, email, mobileNumber, password, role, incomeType } = data
      const id = crypto.randomUUID()
      const passwordHash = crypto.createHash('sha256').update(password).digest('hex')

      db.insert(users).values({
        id,
        name,
        username,
        email,
        mobileNumber,
        balance: 0,
        passwordHash,
        role: role || 'student',
        incomeType: incomeType || 'allowance',
        createdAt: new Date(),
        updatedAt: new Date(),
      }).run()

      const accountId = crypto.randomUUID()
      db.insert(accounts).values({
        id: accountId,
        userId: id,
        name: 'Main Checking',
        type: 'checking',
        currency: 'TZS',
        createdAt: new Date(),
        updatedAt: new Date(),
      }).run()

      return { success: true, user: { id, name, username, email } }
    } catch (e: any) {
      console.error('Registration error:', e)
      return { success: false, error: e.message || String(e) }
    }
  })

  ipcMain.handle('auth:login', async (_, { username, password }) => {
    try {
      const passwordHash = crypto.createHash('sha256').update(password).digest('hex')
      const user = db.select().from(users).where(
        and(eq(users.username, username), eq(users.passwordHash, passwordHash))
      ).get()

      if (!user) return { success: false, error: 'Invalid username or password' }

      return {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          currency: 'TZS'
        }
      }
    } catch (e: any) {
      console.error('Login error:', e)
      return { success: false, error: e.message || String(e) }
    }
  })

  // Transaction Handlers
  ipcMain.handle('db:get-transactions', async (_, userId) => {
    try {
      if (!userId) return []
      return db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.date)).limit(50).all()
    } catch (e) {
      console.error(e)
      return []
    }
  })

  ipcMain.handle('db:add-transaction', async (_, data) => {
    try {
      const { userId, accountId, amount, fee, isMobileMoney, categoryGroup } = data
      if (!userId) throw new Error('User ID required')

      const id = crypto.randomUUID()
      const txAmount = Number(amount)
      const txFee = Number(fee || 0)
      const now = new Date()

      return await db.transaction(async (tx) => {
        tx.insert(transactions).values({
          id,
          userId,
          accountId: accountId || '',
          categoryGroup: categoryGroup || 'Essential',
          amount: txAmount,
          fee: txFee,
          isMobileMoney: !!isMobileMoney,
          currency: 'TZS',
          date: now,
          source: 'manual',
          createdAt: now,
          updatedAt: now
        }).run()

        // Update cached balance in users table for ruthless performance
        tx.update(users)
          .set({ balance: sql`balance + ${txAmount}` })
          .where(eq(users.id, userId))
          .run()
      })

      return { success: true, id }
    } catch (e: any) {
      console.error(e)
      return { success: false, error: e.message }
    }
  })

  // Loan Handlers ... (rest of old handlers)
  ipcMain.handle('db:get-loans', async (_, userId) => {
    try {
      if (!userId) return []
      return db.select().from(loans).where(eq(loans.userId, userId)).orderBy(desc(loans.startDate)).all()
    } catch (e) {
      console.error(e)
      return []
    }
  })

  ipcMain.handle('db:add-loan', async (_, data) => {
    try {
      const id = crypto.randomUUID()
      db.insert(loans).values({
        id,
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).run()
      return { success: true, id }
    } catch (e: any) {
      console.error(e)
      return { success: false, error: e.message }
    }
  })

  // Internet Bundle Handlers
  ipcMain.handle('db:get-bundles', async (_, userId) => {
    try {
      if (!userId) return []
      return db.select().from(internetBundles).where(eq(internetBundles.userId, userId)).orderBy(desc(internetBundles.purchaseDate)).all()
    } catch (e) {
      console.error(e)
      return []
    }
  })

  ipcMain.handle('db:add-bundle', async (_, data) => {
    try {
      const id = crypto.randomUUID()
      db.insert(internetBundles).values({
        id,
        ...data,
        purchaseDate: new Date(data.purchaseDate),
        expiryDate: new Date(data.expiryDate),
        createdAt: new Date(),
        updatedAt: new Date(),
      }).run()
      return { success: true, id }
    } catch (e: any) {
      console.error(e)
      return { success: false, error: e.message }
    }
  })

  // Alert Handlers
  ipcMain.handle('db:get-alerts', async (_, userId) => {
    try {
      if (!userId) return []
      return db.select().from(systemAlerts).where(eq(systemAlerts.userId, userId)).orderBy(desc(systemAlerts.triggeredAt)).all()
    } catch (e) {
      console.error(e)
      return []
    }
  })

  ipcMain.handle('db:mark-alert-read', async (_, alertId) => {
    try {
      db.update(systemAlerts).set({ isRead: true }).where(eq(systemAlerts.id, alertId)).run()
      return { success: true }
    } catch (e: any) {
      return { success: false, error: e.message }
    }
  })

  // Income Stream Handlers
  ipcMain.handle('db:get-income-streams', async (_, userId) => {
    try {
      if (!userId) return []
      return db.select().from(incomeStreams).where(eq(incomeStreams.userId, userId)).orderBy(desc(incomeStreams.createdAt)).all()
    } catch (e) {
      console.error(e)
      return []
    }
  })

  ipcMain.handle('db:add-income-stream', async (_, data) => {
    try {
      const id = crypto.randomUUID()
      db.insert(incomeStreams).values({
        id,
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).run()
      return { success: true, id }
    } catch (e: any) {
      console.error(e)
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('db:seed-survival', async (_, { userId, role }) => {
    try {
      if (!userId) throw new Error('User ID required')
      const now = new Date()

      db.transaction((tx) => {
        // Update user role
        tx.update(users).set({ role: role || 'student', incomeType: role === 'freelancer' ? 'gig' : role === 'vendor' ? 'business' : 'allowance' }).where(eq(users.id, userId)).run()

        // Reset demo state
        tx.delete(transactions).where(eq(transactions.userId, userId)).run()
        tx.delete(internetBundles).where(eq(internetBundles.userId, userId)).run()
        tx.delete(loans).where(eq(loans.userId, userId)).run()
        tx.delete(systemAlerts).where(eq(systemAlerts.userId, userId)).run()
        tx.delete(incomeStreams).where(eq(incomeStreams.userId, userId)).run()

        // 1. Gig Oasis (Freelancer) - Strategic Income Inflow
        if (role === 'freelancer') {
          tx.insert(incomeStreams).values({
            id: crypto.randomUUID(), userId, name: 'Upwork Project Oasis', amount: 1200000,
            frequency: 'irregular', source: 'bank', lastReceivedAt: new Date(now.getTime() - 2 * 24 * 3600000),
            createdAt: now, updatedAt: now
          }).run()
        }

        // 2. Micro-Leakage (Vendor) - High turnover with heavy fee drain
        if (role === 'vendor') {
          for (let i = 0; i < 50; i++) {
            tx.insert(transactions).values({
              id: crypto.randomUUID(), userId, accountId: 'mobile', categoryGroup: 'Business',
              amount: -2000, fee: 300, isMobileMoney: true, currency: 'TZS', date: new Date(now.getTime() - i * 4 * 3600000),
              memo: 'Small Sale Transfer', source: 'manual', createdAt: now, updatedAt: now
            }).run()
          }
        }

        // 3. School Fee Prep (Household) - Buffer Breached
        if (role === 'household') {
          tx.insert(transactions).values({
            id: crypto.randomUUID(), userId, accountId: 'main', categoryGroup: 'Essential',
            amount: -200000, fee: 0, isMobileMoney: false, currency: 'TZS', date: new Date(now.getTime() - 12 * 3600000),
            memo: 'Unexpected Hospital Bill', source: 'manual', createdAt: now, updatedAt: now
          }).run()
        }

        // 4. Data Blackout (Freelancer) - Urgent business risk
        if (role === 'freelancer') {
          tx.insert(internetBundles).values({
            id: crypto.randomUUID(), userId, name: 'Business Critical Pack',
            operator: 'Vodacom', initialMb: 10000, mbRemaining: 500, cost: 15000,
            purchaseDate: new Date(now.getTime() - 10 * 24 * 3600000),
            expiryDate: new Date(now.getTime() + 1 * 24 * 3600000),
            status: 'active', createdAt: now, updatedAt: now
          }).run()
        }

        // 5. General Fee Leak (Universal)
        for (let i = 0; i < 5; i++) {
          tx.insert(transactions).values({
            id: crypto.randomUUID(), userId, accountId: 'mobile', categoryGroup: 'Luxury',
            amount: -10000, fee: 2500, isMobileMoney: true, currency: 'TZS', date: new Date(now.getTime() - i * 24 * 3600000),
            memo: 'Quick Cash Out', source: 'manual', createdAt: now, updatedAt: now
          }).run()
        }

        // Sync Balance
        const balanceRes = tx.select({ total: sql`sum(amount)` }).from(transactions).where(eq(transactions.userId, userId)).get() as { total: number }
        tx.update(users).set({ balance: balanceRes.total || 0 }).where(eq(users.id, userId)).run()
      })

      return { success: true }
    } catch (e: any) {
      console.error(e)
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('db:get-stats', async (_, userId) => {
    try {
      if (!userId) return { balance: 0, income: 0, expenses: 0, txCount: 0, loansTaken: 0, loansGiven: 0, upcoming: [], balanceRunway: 0, bundleRunway: 0, universalRunway: 0 }

      const user = db.select().from(users).where(eq(users.id, userId)).get()
      if (!user) throw new Error('User not found')

      const allTransactions = db.select().from(transactions).where(eq(transactions.userId, userId)).all()
      const txCount = allTransactions.length

      const currentBalance = user.balance || 0

      // Income Streams
      const streams = db.select().from(incomeStreams).where(eq(incomeStreams.userId, userId)).all()

      // Survival Logic
      const dailySpendAvg = calculateDailySpendAvg(allTransactions.map(t => ({
        amount: t.amount,
        fee: t.fee,
        date: new Date(t.date)
      })))

      const balanceRunway = calculateBalanceRunway(currentBalance, dailySpendAvg)
      const universalRunway = calculateUniversalRunway(
        currentBalance,
        dailySpendAvg,
        streams.map(s => ({
          amount: s.amount,
          frequency: s.frequency as any,
          lastReceivedAt: s.lastReceivedAt ? new Date(s.lastReceivedAt) : undefined
        }))
      )

      // Bundles
      const activeBundles = db.select().from(internetBundles).where(and(eq(internetBundles.userId, userId), eq(internetBundles.status, 'active'))).all()
      let bundleRunway = 0
      if (activeBundles.length > 0) {
        const runways = activeBundles.map(b => calculateBundleRunway({
          mbRemaining: b.mbRemaining,
          initialMb: b.initialMb,
          expiryDate: new Date(b.expiryDate),
          purchaseDate: new Date(b.purchaseDate)
        }))
        bundleRunway = Math.min(...runways)
      }

      // Role-Aware Advice & Alerts
      const adviceAlerts = getSurvivalAdvice({
        balanceRunwayDays: balanceRunway,
        universalRunwayDays: universalRunway,
        bundleRunwayDays: bundleRunway,
        dailySpendAvg,
        dailyDataAvgMb: 0, // Placeholder
        totalMobileMoneyFees: 0 // Placeholder, calculated below
      }, user.role)

      // Sync Advice to System Alerts Table
      adviceAlerts.forEach(alert => {
        const existing = db.select().from(systemAlerts)
          .where(and(
            eq(systemAlerts.userId, userId),
            eq(systemAlerts.message, alert.message)
          )).all()

        if (existing.length === 0) {
          db.insert(systemAlerts).values({
            id: crypto.randomUUID(),
            userId,
            alertType: alert.severity.toUpperCase(),
            message: alert.message + ' Advice: ' + alert.advice,
            triggeredAt: new Date(),
            isRead: false
          }).run()
        }
      })

      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const totalMobileMoneyFees = allTransactions
        .filter(t => t.isMobileMoney && t.date && new Date(t.date).getTime() >= startOfMonth.getTime())
        .reduce((sum, t) => sum + (t.fee || 0), 0)

      // Fee Trend (last 7 days)
      const feeTrend = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        d.setHours(0, 0, 0, 0)
        const dayEnd = new Date(d)
        dayEnd.setHours(23, 59, 59, 999)

        const totalFees = allTransactions
          .filter(t => t.date && new Date(t.date).getTime() >= d.getTime() && new Date(t.date).getTime() <= dayEnd.getTime())
          .reduce((sum, t) => sum + (t.fee || 0), 0)

        feeTrend.push({ date: d.toLocaleDateString('en-US', { weekday: 'short' }), fees: totalFees })
      }

      // Bundle Status for PieChart
      const bundleStatus = activeBundles.map(b => ({
        name: b.name,
        remaining: b.mbRemaining,
        used: b.initialMb - b.mbRemaining
      }))

      // Historical data for Recharts (last 14 days balance)
      const historicalData = []
      for (let i = 13; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        d.setHours(23, 59, 59, 999)

        const balanceAtDate = allTransactions
          .filter(t => t.date && new Date(t.date).getTime() <= d.getTime())
          .reduce((sum, t) => sum + (t.amount || 0), 0)

        historicalData.push({
          date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
          balance: balanceAtDate
        })
      }

      const userLoans = db.select().from(loans).where(eq(loans.userId, userId)).all()
      const loansTaken = userLoans.filter(l => l.type === 'taken' && l.status !== 'paid').reduce((sum, l) => sum + l.amount, 0)
      const loansGiven = userLoans.filter(l => l.type === 'given' && l.status !== 'paid').reduce((sum, l) => sum + l.amount, 0)

      const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      const upcoming = userLoans.filter(l => l.status !== 'paid' && l.dueDate && new Date(l.dueDate).getTime() >= now.getTime() && new Date(l.dueDate).getTime() <= in7Days.getTime())

      const survivalStats = {
        balanceRunwayDays: balanceRunway,
        universalRunwayDays: universalRunway,
        bundleRunwayDays: bundleRunway,
        dailySpendAvg,
        dailyDataAvgMb: 0, // Simplified for now
        totalMobileMoneyFees
      }

      const goals = generateSurvivalGoals(survivalStats, user.role, streams.map(s => ({
        amount: s.amount,
        frequency: s.frequency as any,
        lastReceivedAt: s.lastReceivedAt ? new Date(s.lastReceivedAt) : undefined
      })))

      const mentorVerdict = getMentorVerdict(survivalStats, user.role)

      const reportData = generateSurvivalReport(allTransactions.map(t => ({
        amount: t.amount,
        fee: t.fee,
        date: new Date(t.date),
        isMobileMoney: !!t.isMobileMoney
      })), survivalStats)

      // Fetch Manual Goals and Survival Costs
      const manualGoals = db.select().from(lifeGoals).where(eq(lifeGoals.userId, userId)).all()
      const costs = db.select().from(survivalCosts).where(eq(survivalCosts.userId, userId)).get() || {
        foodDaily: 0,
        dataDaily: 0,
        transportDaily: 0,
        housingDaily: 0,
        otherDaily: 0
      }

      const smartBudget = calculateSmartBudget(
        currentBalance,
        universalRunway > 0 ? (dailySpendAvg * universalRunway) - currentBalance : 0, // Simplified expected inflow
        universalRunway > 0 ? Math.ceil(universalRunway) : 30, // Days to next income
        costs,
        manualGoals.map(g => ({
          id: g.id,
          name: g.name,
          targetAmount: g.targetAmount,
          currentAmount: g.currentAmount,
          targetDate: g.targetDate ? new Date(g.targetDate) : undefined,
          priority: g.priority
        })),
        dailySpendAvg // Pass dailySpendAvg here
      )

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
      }
    } catch (e) {
      console.error('Main Process: db:get-stats error:', e)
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
        role: 'student'
      }
    }
  })

  ipcMain.handle('db:update-survival-costs', async (_, { userId, foodDaily, dataDaily, transportDaily, housingDaily, otherDaily }) => {
    try {
      const existing = db.select().from(survivalCosts).where(eq(survivalCosts.userId, userId)).get()
      const now = new Date()
      if (existing) {
        db.update(survivalCosts).set({
          foodDaily, dataDaily, transportDaily, housingDaily, otherDaily,
          updatedAt: now
        }).where(eq(survivalCosts.userId, userId)).run()
      } else {
        db.insert(survivalCosts).values({
          id: crypto.randomUUID(),
          userId,
          foodDaily, dataDaily, transportDaily, housingDaily, otherDaily,
          updatedAt: now
        }).run()
      }
      return { success: true }
    } catch (e: any) {
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('db:add-goal', async (_, { userId, name, type, targetAmount, targetDate, priority }) => {
    try {
      // 1. Get current capacity to validate
      const user = db.select().from(users).where(eq(users.id, userId)).get()
      if (!user) throw new Error('User not found')

      const allTx = db.select().from(transactions).where(eq(transactions.userId, userId)).all()
      const dailySpendAvg = calculateDailySpendAvg(allTx.map(t => ({
        amount: t.amount,
        fee: t.fee,
        date: new Date(t.date),
        isMobileMoney: !!t.isMobileMoney
      })))

      const curBalance = user.balance || 0
      const costs = db.select().from(survivalCosts).where(eq(survivalCosts.userId, userId)).get() || {
        foodDaily: 0,
        dataDaily: 0,
        transportDaily: 0,
        housingDaily: 0,
        otherDaily: 0
      }

      const survivalFloor = calculateSurvivalFloor(costs)
      const dailySurvivalCost = Math.max(survivalFloor, dailySpendAvg)
      const safeCapacity = Math.max(0, (curBalance / 30) - dailySurvivalCost);

      const targetDateObj = targetDate ? new Date(targetDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      const daysLeft = Math.max(1, (targetDateObj.getTime() - Date.now()) / (24 * 60 * 60 * 1000))

      const check = checkGoalFeasibility(Number(targetAmount), daysLeft, safeCapacity)

      if (!check.feasible) {
        return { success: false, error: check.reason }
      }

      db.insert(lifeGoals).values({
        id: crypto.randomUUID(),
        userId,
        name: name || 'Unnamed Goal',
        type: type || 'short_term',
        targetAmount: Number(targetAmount),
        currency: 'TZS',
        targetDate: targetDateObj,
        priority: priority || 'medium',
        currentAmount: 0,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      }).run()
      return { success: true }
    } catch (e: any) {
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('db:delete-goal', async (_, { goalId }) => {
    try {
      db.delete(lifeGoals).where(eq(lifeGoals.id, goalId)).run()
      return { success: true }
    } catch (e: any) {
      return { success: false, error: e.message }
    }
  })
}


async function bootstrapDatabase() {
  console.log('Main Process: Starting database bootstrap...')
  try {
    const client = (db as any).session.client;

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

    // Schema Repair: Ensure legacy columns are renamed to match current schema.ts
    const userTableInfo = client.prepare("PRAGMA table_info(users)").all();
    const columnNames = userTableInfo.map((c: any) => c.name);

    if (columnNames.includes('full_name') && !columnNames.includes('name')) {
      console.log('Main Process: Renaming legacy column full_name to name...');
      client.exec("ALTER TABLE users RENAME COLUMN full_name TO name;");
    }
    if (columnNames.includes('phone_number') && !columnNames.includes('mobile_number')) {
      console.log('Main Process: Renaming legacy column phone_number to mobile_number...');
      client.exec("ALTER TABLE users RENAME COLUMN phone_number TO mobile_number;");
    }

    // Secondary Repair: Ensure ALL required columns exist (for old tables missing balance/income_type)
    const updatedUserTableInfo = client.prepare("PRAGMA table_info(users)").all();
    const updatedColumnNames = updatedUserTableInfo.map((c: any) => c.name);

    const requiredColumns = [
      { name: 'balance', def: 'REAL NOT NULL DEFAULT 0' },
      { name: 'income_type', def: "TEXT NOT NULL DEFAULT 'allowance'" },
      { name: 'role', def: "TEXT NOT NULL DEFAULT 'student'" }
    ];

    requiredColumns.forEach(col => {
      if (!updatedColumnNames.includes(col.name)) {
        console.log(`Main Process: Adding missing column ${col.name} to users table...`);
        client.exec(`ALTER TABLE users ADD COLUMN ${col.name} ${col.def};`);
      }
    });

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
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        currency TEXT NOT NULL,
        initial_balance REAL NOT NULL DEFAULT 0,
        current_balance REAL NOT NULL DEFAULT 0,
        is_default INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);

    // Schema Repair: Accounts table (checking for balance columns)
    const accountTableInfo = client.prepare("PRAGMA table_info(accounts)").all();
    const accountColumnNames = accountTableInfo.map((c: any) => c.name);
    if (!accountColumnNames.includes('initial_balance')) {
      client.exec("ALTER TABLE accounts ADD COLUMN initial_balance REAL NOT NULL DEFAULT 0;");
    }
    if (!accountColumnNames.includes('current_balance')) {
      client.exec("ALTER TABLE accounts ADD COLUMN current_balance REAL NOT NULL DEFAULT 0;");
    }

    client.exec(`
      CREATE TABLE IF NOT EXISTS transactions (

    client.exec(`
      CREATE TABLE IF NOT EXISTS transactions(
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
      CREATE TABLE IF NOT EXISTS income_streams(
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
      CREATE TABLE IF NOT EXISTS life_goals(
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      target_amount REAL NOT NULL,
      currency TEXT NOT NULL,
      target_date INTEGER,
      priority TEXT NOT NULL DEFAULT 'medium',
      current_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    `);

    // Schema Repair: life_goals priority migration from INTEGER to TEXT
    const goalTableInfo = client.prepare("PRAGMA table_info(life_goals)").all();
    const priorityCol = goalTableInfo.find((c: any) => c.name === 'priority');
    if (priorityCol && priorityCol.type === 'INTEGER') {
      console.log('Main Process: Detected legacy INTEGER priority in life_goals. This may cause type mismatches.');
      // SQLite allows storing string in INTEGER column due to flexible typing, 
      // but let's at least log it. A full migration requires a temp table.
    }

    client.exec(`
      CREATE TABLE IF NOT EXISTS survival_costs(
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


    console.log('Main Process: Database bootstrap finished successfully');
  } catch (err) {
    console.error('Main Process: Database bootstrap failed:', err)
  }
}

import { runMigrations } from './db'

if (app) {
  app.whenReady().then(async () => {
    await bootstrapDatabase()
    try {
      runMigrations()
    } catch (e) { }
    setupHandlers()
    createWindow()
  })
}
