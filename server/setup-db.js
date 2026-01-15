import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env from server directory
config({ path: join(__dirname, '.env') })

console.log('🔧 Setting up Turso database...\n')

// Initialize Turso client
const turso = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

console.log('✅ Connected to Turso database')
console.log(`📍 Database: ${process.env.TURSO_DATABASE_URL}\n`)

// Define SQL statements as an array
const statements = [
  // Users table
  `CREATE TABLE IF NOT EXISTS users (
    clerk_user_id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    has_premium INTEGER DEFAULT 0,
    mod_level INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_sign_in_at DATETIME,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  
  // Premium history table
  `CREATE TABLE IF NOT EXISTS premium_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clerk_user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    source TEXT NOT NULL,
    reason TEXT,
    performed_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clerk_user_id) REFERENCES users(clerk_user_id)
  )`,
  
  // Audit logs table
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mod_username TEXT NOT NULL,
    action TEXT NOT NULL,
    target_user_id TEXT,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  
  // Indexes
  'CREATE INDEX IF NOT EXISTS idx_premium_history_user ON premium_history(clerk_user_id)',
  'CREATE INDEX IF NOT EXISTS idx_premium_history_created ON premium_history(created_at)',
  'CREATE INDEX IF NOT EXISTS idx_audit_logs_mod ON audit_logs(mod_username)',
  'CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at)',
  'CREATE INDEX IF NOT EXISTS idx_users_mod_level ON users(mod_level)'
]

console.log(`📝 Executing ${statements.length} SQL statements...\n`)

for (const statement of statements) {
  try {
    await turso.execute(statement)
    console.log('✅', statement.substring(0, 60).replace(/\n/g, ' ') + '...')
  } catch (error) {
    if (error.message.includes('already exists')) {
      console.log('⚠️ ', statement.substring(0, 60).replace(/\n/g, ' ') + '... (already exists)')
    } else {
      console.error('❌ Error:', error.message)
    }
  }
}

console.log('\n🎉 Database setup complete!')
console.log('\n📋 Next steps:')
console.log('1. Make yourself a moderator:')
console.log('   UPDATE users SET mod_level = 10 WHERE clerk_user_id = \'your_clerk_user_id\';')
console.log('2. Start the server: npm run server')
console.log('3. Start the frontend: npm run dev\n')

process.exit(0)
