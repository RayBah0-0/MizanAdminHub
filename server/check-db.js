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

console.log('🔍 Checking database structure...\n')

// Check if users table exists and its structure
try {
  const result = await turso.execute('PRAGMA table_info(users)')
  console.log('📋 Users table columns:')
  console.table(result.rows)
  
  // Check if mod_level exists
  const hasModLevel = result.rows.some(row => row.name === 'mod_level')
  
  if (!hasModLevel) {
    console.log('\n⚠️  mod_level column missing. Adding it...')
    await turso.execute('ALTER TABLE users ADD COLUMN mod_level INTEGER DEFAULT 0')
    console.log('✅ mod_level column added!')
  } else {
    console.log('\n✅ mod_level column already exists!')
  }
  
  // Now create the index
  await turso.execute('CREATE INDEX IF NOT EXISTS idx_users_mod_level ON users(mod_level)')
  console.log('✅ Index created!')
  
} catch (error) {
  console.error('❌ Error:', error.message)
}

console.log('\n✅ Database check complete!')
process.exit(0)
