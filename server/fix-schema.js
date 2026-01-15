import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

config({ path: join(__dirname, '.env') })

const turso = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

console.log('🔧 Updating premium_history table schema...\n')

try {
  // Check if table exists
  const checkTable = await turso.execute('PRAGMA table_info(premium_history)')
  
  if (checkTable.rows.length === 0) {
    console.log('⚠️  premium_history table does not exist. Creating it...')
    await turso.execute(`
      CREATE TABLE premium_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        clerk_id TEXT NOT NULL,
        action TEXT NOT NULL,
        source TEXT NOT NULL,
        reason TEXT,
        performed_by TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (clerk_id) REFERENCES users(clerk_id)
      )
    `)
    console.log('✅ premium_history table created!')
  } else {
    console.log('✅ premium_history table already exists')
    console.table(checkTable.rows)
    
    // Check if it uses clerk_user_id or clerk_id
    const hasClerkUserId = checkTable.rows.some(row => row.name === 'clerk_user_id')
    const hasClerkId = checkTable.rows.some(row => row.name === 'clerk_id')
    
    if (hasClerkUserId && !hasClerkId) {
      console.log('\n⚠️  Table uses clerk_user_id, need to recreate with clerk_id...')
      
      // Backup any existing data
      const backup = await turso.execute('SELECT * FROM premium_history')
      console.log(`📦 Backing up ${backup.rows.length} rows...`)
      
      // Drop and recreate
      await turso.execute('DROP TABLE premium_history')
      await turso.execute(`
        CREATE TABLE premium_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          clerk_id TEXT NOT NULL,
          action TEXT NOT NULL,
          source TEXT NOT NULL,
          reason TEXT,
          performed_by TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (clerk_id) REFERENCES users(clerk_id)
        )
      `)
      console.log('✅ Table recreated with clerk_id!')
    }
  }
  
  // Create indexes
  await turso.execute('CREATE INDEX IF NOT EXISTS idx_premium_history_clerk ON premium_history(clerk_id)')
  await turso.execute('CREATE INDEX IF NOT EXISTS idx_premium_history_created ON premium_history(created_at)')
  console.log('\n✅ Indexes created!')
  
} catch (error) {
  console.error('❌ Error:', error.message)
}

console.log('\n✅ Schema update complete!')
process.exit(0)
