-- Database schema for Mizan Admin Panel
-- Run these commands in your Turso database

-- Users table (may already exist from main app)
CREATE TABLE IF NOT EXISTS users (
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
);

-- Premium history table
CREATE TABLE IF NOT EXISTS premium_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clerk_user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  source TEXT NOT NULL,
  reason TEXT,
  performed_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (clerk_user_id) REFERENCES users(clerk_user_id)
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mod_username TEXT NOT NULL,
  action TEXT NOT NULL,
  target_user_id TEXT,
  details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_premium_history_user ON premium_history(clerk_user_id);

CREATE INDEX IF NOT EXISTS idx_premium_history_created ON premium_history(created_at);

CREATE INDEX IF NOT EXISTS idx_audit_logs_mod ON audit_logs(mod_username);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

CREATE INDEX IF NOT EXISTS idx_users_mod_level ON users(mod_level);
