import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  mobileNumber: text('mobile_number'),
  balance: real('balance').notNull().default(0),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('student'), // student | freelancer | vendor | household | admin
  incomeType: text('income_type').notNull().default('allowance'), // allowance | gig | business | remittance
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const accounts = sqliteTable('accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  type: text('type').notNull(), // checking | savings | credit | investment | cash | other
  currency: text('currency').notNull(),
  initialBalance: real('initial_balance').notNull().default(0),
  currentBalance: real('current_balance').notNull().default(0),
  isDefault: integer('is_default', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  metadata: text('metadata', { mode: 'json' }),
})

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  type: text('type').notNull(), // income | expense | transfer
  parentId: text('parent_id'),
  icon: text('icon'),
  color: text('color'),
  isSystem: integer('is_system', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  accountId: text('account_id').notNull().references(() => accounts.id),
  counterpartyAccountId: text('counterparty_account_id').references(() => accounts.id),
  categoryGroup: text('category_group').notNull().default('Essential'), // Essential | Luxury | Business
  amount: real('amount').notNull(),
  fee: real('fee').notNull().default(0), // Transaction fees (M-Pesa/Tigo Pesa)
  isMobileMoney: integer('is_mobile_money', { mode: 'boolean' }).default(false),
  currency: text('currency').notNull(),
  date: integer('date', { mode: 'timestamp_ms' }).notNull(),
  memo: text('memo'),
  isRecurring: integer('is_recurring', { mode: 'boolean' }).default(false),
  recurrenceRule: text('recurrence_rule'),
  source: text('source').notNull(), // manual | import | bank_sync
  externalId: text('external_id'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  metadata: text('metadata', { mode: 'json' }),
})

export const budgets = sqliteTable('budgets', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  categoryId: text('category_id').references(() => categories.id),
  amount: real('amount').notNull(),
  period: text('period').notNull(), // weekly | monthly | yearly
  rollover: integer('rollover', { mode: 'boolean' }).default(false),
  alertThresholdPct: real('alert_threshold_pct'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const lifeGoals = sqliteTable('life_goals', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  type: text('type').notNull(), // short_term | mid_term | long_term
  targetAmount: real('target_amount').notNull(),
  currency: text('currency').notNull(),
  targetDate: integer('target_date', { mode: 'timestamp_ms' }),
  priority: text('priority').notNull().default('medium'), // high | medium | low
  currentAmount: real('current_amount').notNull().default(0),
  status: text('status').notNull().default('active'), // active | paused | completed | cancelled
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  metadata: text('metadata', { mode: 'json' }),
})

export const loans = sqliteTable('loans', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  type: text('type').notNull(), // taken | given
  counterparty: text('counterparty').notNull(), // lender name or borrower name
  amount: real('amount').notNull(),
  currency: text('currency').notNull().default('TZS'),
  startDate: integer('start_date', { mode: 'timestamp_ms' }).notNull(),
  dueDate: integer('due_date', { mode: 'timestamp_ms' }).notNull(),
  interestRate: real('interest_rate').notNull().default(0),
  status: text('status').notNull().default('unpaid'), // unpaid | partially_paid | paid
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  metadata: text('metadata', { mode: 'json' }),
})

export const internetBundles = sqliteTable('internet_bundles', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  operator: text('operator').notNull(),
  initialMb: real('initial_mb').notNull(),
  mbRemaining: real('mb_remaining').notNull(),
  cost: real('cost').notNull(),
  purchaseDate: integer('purchase_date', { mode: 'timestamp_ms' }).notNull(),
  expiryDate: integer('expiry_date', { mode: 'timestamp_ms' }).notNull(),
  status: text('status').notNull().default('active'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const systemAlerts = sqliteTable('system_alerts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  alertType: text('alert_type').notNull(), // CRITICAL | WARNING | ADVICE
  message: text('message').notNull(),
  triggeredAt: integer('triggered_at', { mode: 'timestamp_ms' }).notNull(),
  isRead: integer('is_read', { mode: 'boolean' }).default(false),
})

export const incomeStreams = sqliteTable('income_streams', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  name: text('name').notNull(),
  amount: real('amount').notNull(),
  frequency: text('frequency').notNull(), // irregular | weekly | monthly
  source: text('source').notNull(), // mobile_money | bank | cash
  lastReceivedAt: integer('last_received_at', { mode: 'timestamp_ms' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const survivalCosts = sqliteTable('survival_costs', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  foodDaily: real('food_daily').notNull().default(0),
  dataDaily: real('data_daily').notNull().default(0),
  transportDaily: real('transport_daily').notNull().default(0),
  housingDaily: real('housing_daily').notNull().default(0),
  otherDaily: real('other_daily').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

