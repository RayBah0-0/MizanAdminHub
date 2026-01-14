# Mizan Admin Panel - Quick Start Guide

## Prerequisites

- Node.js 18+ installed
- Access to the same Clerk project as your main Mizan app
- Backend API running with `/api/mod/*` endpoints

## Step-by-Step Setup

### 1. Install Dependencies

Open a terminal in this directory and run:

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Or manually create .env file with:
```

Add your actual values to `.env`:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_actual_clerk_key
VITE_API_BASE_URL=http://localhost:3000
```

**Where to find your Clerk key:**
1. Go to https://dashboard.clerk.com
2. Select your project (same one used in main Mizan app)
3. Go to "API Keys"
4. Copy the "Publishable Key" (starts with `pk_test_` or `pk_live_`)

### 3. Start Development Server

```bash
npm run dev
```

The admin panel will open at: **http://localhost:5174**

### 4. Test Authorization

1. Sign in with Clerk
2. The home page (`/`) will call `GET /api/mod/check-status`
3. If authorized → shows dashboard
4. If unauthorized → shows "Access Denied" message

## Expected Backend Responses

Your backend should return these formats:

### Check Status (`GET /api/mod/check-status`)
```json
{
  "authorized": true,
  "mod_level": "admin"
}
```

### Users List (`GET /api/mod/users/list`)
```json
{
  "users": [
    {
      "id": "user_123",
      "email": "user@example.com",
      "username": "johndoe",
      "is_premium": true,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### User Details (`GET /api/mod/users/:id/details`)
```json
{
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "username": "johndoe",
    "is_premium": true,
    "created_at": "2024-01-01T00:00:00Z",
    "last_sign_in": "2024-01-10T00:00:00Z"
  }
}
```

### User Activity (`GET /api/mod/users/:id/activity`)
```json
{
  "activity": [
    {
      "timestamp": "2024-01-10T12:00:00Z",
      "action": "login",
      "details": "Logged in from 192.168.1.1"
    }
  ]
}
```

### Premium History (`GET /api/mod/users/:id/premium-history`)
```json
{
  "history": [
    {
      "date": "2024-01-05T00:00:00Z",
      "action": "granted",
      "source": "manual_override",
      "reason": "VIP access",
      "moderator": "mod_user_456"
    }
  ]
}
```

### Audit Logs (`GET /api/mod/audit/logs`)
```json
{
  "logs": [
    {
      "timestamp": "2024-01-10T15:30:00Z",
      "moderator": "mod_user_456",
      "action": "grant_premium",
      "target_user_id": "user_123",
      "reason": "VIP access",
      "details": "Manual override applied"
    }
  ]
}
```

## Testing Without Backend

If your backend isn't ready yet, you can stub the API responses:

1. Open `src/api/modApi.js`
2. Replace the `callModAPI` function with mock data temporarily:

```javascript
async function callModAPI(endpoint, options = {}) {
  // Mock responses for testing
  if (endpoint === '/check-status') {
    return { authorized: true, mod_level: 'admin' }
  }
  if (endpoint === '/users/list') {
    return { users: [
      { id: '1', email: 'test@example.com', username: 'testuser', is_premium: false, created_at: new Date().toISOString() }
    ]}
  }
  // Add more mocks as needed...
}
```

## Common Issues

### "Missing Clerk Publishable Key"
- Make sure `.env` file exists in the root directory
- Check that `VITE_CLERK_PUBLISHABLE_KEY` is set correctly
- Restart the dev server after changing `.env`

### "Access Denied" on Home Page
- Check that your backend `/api/mod/check-status` endpoint is working
- Verify the user is marked as a moderator in your database
- Check browser console for API errors

### API Calls Failing
- Verify `VITE_API_BASE_URL` points to your running backend
- Check CORS settings on your backend
- Ensure cookies are being sent (Clerk session)

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure environment variables
3. ✅ Start dev server
4. ✅ Test authorization flow
5. ✅ Verify API endpoints work
6. ✅ Test premium grant/revoke actions
7. ✅ Review audit logs

## Production Deployment

When ready to deploy:

```bash
npm run build
```

Deploy the `dist/` folder to your hosting service (Vercel, Netlify, etc.)

Make sure to set environment variables in your hosting dashboard:
- `VITE_CLERK_PUBLISHABLE_KEY`
- `VITE_API_BASE_URL`

---

Need help? Check the main [README.md](README.md) for full documentation.
