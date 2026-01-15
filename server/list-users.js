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

console.log('👥 Available users:\n')

try {
  const result = await turso.execute('SELECT id, username, clerk_id, email, mod_level FROM users ORDER BY created_at DESC LIMIT 10')
  
  console.table(result.rows)
  
  if (result.rows.length === 0) {
    console.log('\n⚠️  No users found. You need to sign up first at http://localhost:5173')
  } else {
    console.log('\n📋 To make a user a moderator, run:')
    console.log('\nnode server/make-mod.js <clerk_id> <mod_level>')
    console.log('\nExample:')
    console.log(`node server/make-mod.js "${result.rows[0].clerk_id}" 10`)
  }
  
} catch (error) {
  console.error('❌ Error:', error.message)
}

process.exit(0)
