import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { app } from 'electron'
import path from 'node:path'
import * as schema from '../db/schema'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

const dbPath = isDev
    ? 'sqlite.db'
    : path.join(app.getPath('userData'), 'personal-finance.db')

const sqlite = new Database(dbPath)
export const db = drizzle(sqlite, { schema })

// Migration helper
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'

export function runMigrations() {
    const migrationsFolder = isDev
        ? path.join(__dirname, '../../migrations') // Adjust based on build structure
        : path.join(process.resourcesPath, 'migrations')

    try {
        // In dev, we might verify path exists
        migrate(db, { migrationsFolder })
        console.log('Migrations completed')
    } catch (err) {
        console.error('Migration failed', err)
    }
}
