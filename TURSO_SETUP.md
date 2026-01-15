# Turso Database Connection Setup

This guide will help you connect your Mizan Admin Panel to Turso.

## Prerequisites

- [Turso CLI](https://docs.turso.tech/cli/installation) installed
- Turso account (sign up at [turso.tech](https://turso.tech))

## Step 1: Install Turso CLI

```bash
# Windows (PowerShell)
irm get.turso.tech/install.ps1 | iex

# macOS/Linux
curl -sSfL https://get.tur.so/install.sh | bash
```

## Step 2: Login to Turso

```bash
turso auth login
```

## Step 3: Create a Database

```bash
# Create a new database
turso db create mizan-admin

# Or use an existing one
turso db list
```

## Step 4: Get Database Credentials

```bash
# Get database URL and auth token
turso db show mizan-admin

# Create an auth token
turso db tokens create mizan-admin
```

## Step 5: Run Database Setup

```bash
# Apply the schema to your database
turso db shell mizan-admin < server/db-setup.sql

# Or run it interactively
turso db shell mizan-admin
```

Then paste the contents of `db-setup.sql` into the shell.

## Step 6: Configure Environment Variables

Copy the `.env.example` file in the `server` directory to `.env`:

```bash
cp server/.env.example server/.env
```

Then edit `server/.env` with your actual credentials:

```env
TURSO_DATABASE_URL=libsql://mizan-admin-yourname.turso.io
TURSO_AUTH_TOKEN=eyJhbGc...your-actual-token
CLERK_SECRET_KEY=sk_test_...your-clerk-secret-key
PORT=3002
FRONTEND_URL=http://localhost:5173
```

## Step 7: Test the Connection

```bash
# Start the server
npm run server

# In another terminal, test the health endpoint
curl http://localhost:3002/health
```

## Step 8: Run the App

```bash
# Terminal 1: Start the backend server
npm run server

# Terminal 2: Start the frontend dev server
npm run dev
```

## Database Tables

The setup creates three main tables:

1. **users** - User profiles with mod_level field
2. **premium_history** - Track premium grants/revocations
3. **audit_logs** - Track all moderator actions

## Making a User a Moderator

To give yourself mod access, run this in Turso shell:

```sql
UPDATE users 
SET mod_level = 10 
WHERE clerk_user_id = 'your_clerk_user_id';
```

Find your `clerk_user_id` from the Clerk dashboard or your database.

## Production Deployment

For production:

1. Create a production Turso database
2. Update `FRONTEND_URL` in server/.env to your deployed frontend URL
3. Deploy the backend (e.g., Railway, Fly.io, Vercel)
4. Update `VITE_API_BASE_URL` in the frontend .env to your deployed backend URL
5. Rebuild and deploy the frontend

## Troubleshooting

**Error: Unauthorized**
- Check that CLERK_SECRET_KEY is correct
- Verify you're using the same Clerk project for both frontend and backend

**Error: Connection failed**
- Verify TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are correct
- Check that your database exists: `turso db list`

**Error: Forbidden: Not a moderator**
- Verify your user has mod_level > 0 in the database
- Check that you're logged in with the correct Clerk account
