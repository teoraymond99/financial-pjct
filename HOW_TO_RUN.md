# How to Run Personal Finance Pro

## Quick Start (Current Setup - SQLite)

The app is currently configured to use **SQLite** (local file database). Here's how to run it:

### Step 1: Install Dependencies

Open a terminal/command prompt in the project folder and run:

```bash
cd "c:\xampp\htdocs\financial pjct"
npm install
```

**Note:** If `npm` is not recognized, you need to install Node.js first:
- Download from https://nodejs.org/ (LTS version)
- Restart your terminal after installation

### Step 2: Initialize Database (SQLite)

The SQLite database will be created automatically when you first run the app. Or you can generate migrations:

```bash
npm run db:generate
npm run db:migrate
```

This creates `data/finance.db` in your project folder.

### Step 3: Run the Application

```bash
npm run dev
```

This will:
- Start the Vite dev server
- Launch Electron desktop window
- Open the app with sidebar navigation

You should see the desktop app window with:
- Sidebar: Overview, Transactions, Budgets, Goals, Reports, AI Coach, Settings
- Dark/Light mode toggle in the header
- Placeholder pages ready for development

---

## Option: Switch to MySQL (XAMPP)

If you want to use the MySQL database you created in XAMPP instead of SQLite:

### Step 1: Install MySQL Driver

```bash
npm install mysql2
npm install --save-dev @types/mysql2
```

### Step 2: Update Drizzle Config

Edit `drizzle.config.ts`:

```typescript
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './migrations',
  dialect: 'mysql',
  dbCredentials: {
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '', // XAMPP default is empty
    database: 'personal_finance_pro',
  },
})
```

### Step 3: Create Database Connection File

Create `src/db/connection.ts`:

```typescript
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as schema from './schema'

const connection = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '', // XAMPP default
  database: 'personal_finance_pro',
})

export const db = drizzle(connection, { schema, mode: 'default' })
```

### Step 4: Update Schema for MySQL

Edit `src/db/schema.ts` - change imports:

```typescript
// Change from:
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

// To:
import { mysqlTable, varchar, bigint, decimal, text, json, tinyint } from 'drizzle-orm/mysql-core'
```

And update column types:
- `text('id')` → `varchar('id', { length: 36 })`
- `integer` → `bigint`
- `real` → `decimal(15, 2)`
- `TINYINT(1)` → `tinyint('is_default')`

### Step 5: Ensure XAMPP MySQL is Running

1. Open XAMPP Control Panel
2. Start **MySQL** service
3. Verify database exists: Open phpMyAdmin → Check `personal_finance_pro` database

### Step 6: Run Migrations

```bash
npm run db:generate
npm run db:migrate
```

### Step 7: Run the App

```bash
npm run dev
```

---

## Troubleshooting

### "npm is not recognized"
- Install Node.js from https://nodejs.org/
- Restart your terminal/command prompt

### "Cannot find module 'better-sqlite3'"
- Run `npm install` again
- On Windows, you may need Visual Studio Build Tools for native modules

### "Port already in use"
- The Vite dev server uses port 5173 by default
- Close other apps using that port, or change port in `vite.config.ts`

### MySQL Connection Error
- Ensure XAMPP MySQL is running
- Check username/password (XAMPP default: `root` / empty password)
- Verify database `personal_finance_pro` exists in phpMyAdmin

### Electron Window Doesn't Open
- Check terminal for errors
- Try `npm run build` first, then run the built app

---

## Next Steps

After the app runs:

1. **Add Accounts**: Go to Settings → Accounts (when implemented)
2. **Add Transactions**: Use Transactions page → "+ Add transaction"
3. **Create Goals**: Use Goals page → "+ Add goal"
4. **Set Budgets**: Use Budgets page → "+ Create budget"

The app is currently a scaffold with placeholder pages. Follow the [Development Roadmap](docs/05_DEVELOPMENT_ROADMAP.md) to implement features.

---

## Build for Production

To create an installable desktop app:

```bash
npm run build
```

Output will be in the `release/` folder:
- Windows: `.exe` installer
- macOS: `.dmg`
- Linux: `.AppImage`
