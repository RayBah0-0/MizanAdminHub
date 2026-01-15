# Quick Start Guide - Turso Connection

## Option 1: Automated Setup (Recommended)

Run the setup script:

```powershell
.\setup-turso.ps1
```

This will:
- Install Turso CLI if needed
- Login to your Turso account
- Create/configure the database
- Update your .env file automatically
- Apply the database schema

## Option 2: Manual Setup

### 1. Install Turso CLI

Download and install from: https://docs.turso.tech/cli/installation

Or use PowerShell:
```powershell
irm https://get.turso.tech/install.ps1 | iex
```

### 2. Login to Turso

```bash
turso auth login
```

### 3. Create Database

```bash
turso db create mizan-admin
```

### 4. Get Credentials

```bash
# Get database URL
turso db show mizan-admin --url

# Get auth token
turso db tokens create mizan-admin
```

### 5. Update server/.env

Edit `server/.env` and add:

```env
TURSO_DATABASE_URL=<url from step 4>
TURSO_AUTH_TOKEN=<token from step 4>
CLERK_SECRET_KEY=<your clerk secret key>
PORT=3002
FRONTEND_URL=http://localhost:5173
```

### 6. Apply Database Schema

```bash
turso db shell mizan-admin < server/db-setup.sql
```

Or copy/paste the contents of `server/db-setup.sql` into:
```bash
turso db shell mizan-admin
```

### 7. Make Yourself a Moderator

```bash
turso db shell mizan-admin
```

Then run:
```sql
UPDATE users SET mod_level = 10 WHERE clerk_user_id = 'your_clerk_user_id';
```

(Find your clerk_user_id in Clerk dashboard or your database)

### 8. Start the Application

```bash
# Terminal 1: Start backend
npm run server

# Terminal 2: Start frontend
npm run dev
```

## Testing

Visit http://localhost:5173 and you should see the admin panel!

## Environment Variables Checklist

**Frontend (.env in root):**
- ✅ VITE_CLERK_PUBLISHABLE_KEY
- ✅ VITE_API_BASE_URL=http://localhost:3002

**Backend (server/.env):**
- ⏳ TURSO_DATABASE_URL
- ⏳ TURSO_AUTH_TOKEN
- ⏳ CLERK_SECRET_KEY
- ✅ PORT=3002
- ✅ FRONTEND_URL=http://localhost:5173

## Need Help?

See TURSO_SETUP.md for detailed instructions and troubleshooting.
