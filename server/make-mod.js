import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

config({ path: join(__dirname, '.env') })

const clerkId = process.argv[2]
const modLevel = parseInt(process.argv[3]) || 10

if (!clerkId) {
  console.log('❌ Usage: node server/make-mod.js <clerk_id> [mod_level]')
  console.log('\nExample: node server/make-mod.js user_abc123 10')
  console.log('\nTo see available users, run: node server/list-users.js')
  process.exit(1)
}

const turso = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

console.log(`🔧 Making user a moderator...\n`)

try {
  // Check if user exists
  const check = await turso.execute({
    sql: 'SELECT username, email, mod_level FROM users WHERE clerk_id = ?',
    args: [clerkId]
  })
  
  if (check.rows.length === 0) {
    console.log(`❌ User with clerk_id "${clerkId}" not found`)
    console.log('\nRun "node server/list-users.js" to see available users')
    process.exit(1)
  }
  
  const user = check.rows[0]
  console.log(`Found user: ${user.username} (${user.email})`)
  console.log(`Current mod_level: ${user.mod_level || 0}`)
  
  // Update mod level
  await turso.execute({
    sql: 'UPDATE users SET mod_level = ? WHERE clerk_id = ?',
    args: [modLevel, clerkId]
  })
  
  console.log(`\n✅ Successfully set mod_level to ${modLevel}!`)
  console.log(`\n🎉 ${user.username} is now a moderator!`)
  console.log('\n📋 Next steps:')
  console.log('1. Visit http://localhost:5173')
  console.log('2. Sign in with this account')
  console.log('3. You should have access to the admin panel!')
  
} catch (error) {
  console.error('❌ Error:', error.message)
}

process.exit(0)
