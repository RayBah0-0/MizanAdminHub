import { config } from 'dotenv'
import express from 'express'
import cors from 'cors'
import { createClient } from '@libsql/client'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env from server directory
config({ path: join(__dirname, '.env') })

const app = express()
const PORT = process.env.PORT || 3000

// Initialize Turso client
const turso = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())

// Helper: Verify Clerk token and check mod access
async function verifyModAccess(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' })
    }

    const token = authHeader.substring(7)
    
    // Verify Clerk JWT token
    const response = await fetch(`https://api.clerk.dev/v1/sessions/verify`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CLERK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    })

    if (!response.ok) {
      return res.status(401).json({ message: 'Unauthorized: Invalid token' })
    }

    const session = await response.json()
    const userId = session.user_id

    // Check if user has mod access (mod_level > 0)
    const result = await turso.execute({
      sql: 'SELECT mod_level, username FROM users WHERE clerk_id = ?',
      args: [userId],
    })

    if (!result.rows.length || !result.rows[0].mod_level || result.rows[0].mod_level <= 0) {
      return res.status(403).json({ message: 'Forbidden: Not a moderator' })
    }

    req.modUser = {
      userId,
      username: result.rows[0].username,
      modLevel: result.rows[0].mod_level,
    }

    next()
  } catch (error) {
    console.error('Auth error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}

// === MOD API ENDPOINTS ===

// Check mod status
app.get('/api/mod/check-status', verifyModAccess, (req, res) => {
  res.json({
    success: true,
    mod: req.modUser,
  })
})

// Get users list
app.get('/api/mod/users/list', verifyModAccess, async (req, res) => {
  try {
    const result = await turso.execute(`
      SELECT 
        clerk_id as clerk_user_id,
        username,
        email,
        subscription_tier,
        premium_until,
        created_at
      FROM users
      ORDER BY created_at DESC
    `)

    res.json({
      success: true,
      users: result.rows,
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    res.status(500).json({ message: 'Failed to fetch users' })
  }
})

// Get user details
app.get('/api/mod/users/:id/details', verifyModAccess, async (req, res) => {
  try {
    const userId = req.params.id

    const result = await turso.execute({
      sql: `
        SELECT 
          clerk_id as clerk_user_id,
          username,
          email,
          subscription_tier,
          premium_until,
          mod_level,
          created_at,
          pledge_accepted_at,
          premium_started_at
        FROM users
        WHERE clerk_id = ?
      `,
      args: [userId],
    })

    if (!result.rows.length) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      success: true,
      user: result.rows[0],
    })
  } catch (error) {
    console.error('Error fetching user details:', error)
    res.status(500).json({ message: 'Failed to fetch user details' })
  }
})

// Get user activity
app.get('/api/mod/users/:id/activity', verifyModAccess, async (req, res) => {
  try {
    const userId = req.params.id

    // This is a placeholder - adjust based on your actual activity tracking
    const result = await turso.execute({
      sql: `
        SELECT 
          created_at as timestamp,
          'account_created' as action,
          NULL as details
        FROM users
        WHERE clerk_id = ?
        UNION ALL
        SELECT
          premium_started_at as timestamp,
          'premium_started' as action,
          NULL as details
        FROM users
        WHERE clerk_id = ? AND premium_started_at IS NOT NULL
        ORDER BY timestamp DESC
        LIMIT 50
      `,
      args: [userId, userId],
    })

    res.json({
      success: true,
      activity: result.rows,
    })
  } catch (error) {
    console.error('Error fetching user activity:', error)
    res.status(500).json({ message: 'Failed to fetch user activity' })
  }
})

// Get user premium history
app.get('/api/mod/users/:id/premium-history', verifyModAccess, async (req, res) => {
  try {
    const userId = req.params.id

    const result = await turso.execute({
      sql: `
        SELECT 
          id,
          action,
          source,
          reason,
          performed_by,
          created_at
        FROM premium_history
        WHERE clerk_id = ?
        ORDER BY created_at DESC
      `,
      args: [userId],
    })

    res.json({
      success: true,
      history: result.rows,
    })
  } catch (error) {
    console.error('Error fetching premium history:', error)
    res.status(500).json({ message: 'Failed to fetch premium history' })
  }
})

// Grant premium
app.post('/api/mod/users/:id/grant-premium', verifyModAccess, async (req, res) => {
  try {
    const userId = req.params.id
    const { reason } = req.body

    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({ message: 'Reason is required' })
    }

    // Update user premium status (set premium_until to 1 year from now)
    await turso.execute({
      sql: `UPDATE users SET 
        subscription_tier = 'premium', 
        premium_until = datetime('now', '+1 year'),
        premium_started_at = CASE WHEN premium_started_at IS NULL THEN CURRENT_TIMESTAMP ELSE premium_started_at END
        WHERE clerk_id = ?`,
      args: [userId],
    })

    // Log to premium_history
    await turso.execute({
      sql: `
        INSERT INTO premium_history (clerk_id, action, source, reason, performed_by)
        VALUES (?, 'granted', 'manual_override', ?, ?)
      `,
      args: [userId, reason, req.modUser.username],
    })

    // Log to audit
    await turso.execute({
      sql: `
        INSERT INTO audit_logs (mod_username, action, target_user_id, details)
        VALUES (?, 'grant_premium', ?, ?)
      `,
      args: [req.modUser.username, userId, JSON.stringify({ reason })],
    })

    res.json({
      success: true,
      message: 'Premium granted successfully',
    })
  } catch (error) {
    console.error('Error granting premium:', error)
    res.status(500).json({ message: 'Failed to grant premium' })
  }
})

// Revoke premium
app.post('/api/mod/users/:id/revoke-premium', verifyModAccess, async (req, res) => {
  try {
    const userId = req.params.id
    const { reason } = req.body

    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({ message: 'Reason is required' })
    }

    // Update user premium status
    await turso.execute({
      sql: `UPDATE users SET 
        subscription_tier = 'free', 
        premium_until = NULL
        WHERE clerk_id = ?`,
      args: [userId],
    })

    // Log to premium_history
    await turso.execute({
      sql: `
        INSERT INTO premium_history (clerk_id, action, source, reason, performed_by)
        VALUES (?, 'revoked', 'manual_override', ?, ?)
      `,
      args: [userId, reason, req.modUser.username],
    })

    // Log to audit
    await turso.execute({
      sql: `
        INSERT INTO audit_logs (mod_username, action, target_user_id, details)
        VALUES (?, 'revoke_premium', ?, ?)
      `,
      args: [req.modUser.username, userId, JSON.stringify({ reason })],
    })

    res.json({
      success: true,
      message: 'Premium revoked successfully',
    })
  } catch (error) {
    console.error('Error revoking premium:', error)
    res.status(500).json({ message: 'Failed to revoke premium' })
  }
})

// Get audit logs
app.get('/api/mod/audit/logs', verifyModAccess, async (req, res) => {
  try {
    const result = await turso.execute(`
      SELECT 
        id,
        mod_username,
        action,
        target_user_id,
        details,
        created_at
      FROM audit_logs
      ORDER BY created_at DESC
      LIMIT 100
    `)

    res.json({
      success: true,
      logs: result.rows,
    })
  } catch (error) {
    console.error('Error fetching audit logs:', error)
    res.status(500).json({ message: 'Failed to fetch audit logs' })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`🚀 Mizan Admin API running on port ${PORT}`)
})
