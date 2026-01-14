# Mizan Admin Panel

Internal moderator panel for the Mizan platform. This is a separate React + Vite application that uses the same Clerk authentication as the main Mizan app.

## ⚠️ Critical Rules

- **This is a NEW, SEPARATE app** — does not touch the main Mizan app
- **Read-first, write-second** — primarily for viewing user data
- **No auto-migrations** — does not create or modify database tables
- **Invisible to users** — only accessible to authorized moderators
- **Uses `mod_level` only** — never relies on `is_mod`

## Features

### Routes

- **`/`** — Gate page: checks mod authorization via `GET /api/mod/check-status`
- **`/users`** — Lists all users via `GET /api/mod/users/list`
- **`/users/:id`** — User detail page with activity and premium history
- **`/audit`** — Audit log of all moderator actions

### Allowed Actions (V1)

- **Grant Premium** — `POST /api/mod/users/:id/grant-premium` (requires reason)
- **Revoke Premium** — `POST /api/mod/users/:id/revoke-premium` (requires reason)

Both actions:
- Require a mandatory reason field
- Only apply to `source = manual_override`
- Use explicit buttons (no toggles)
- Show confirmation modal before execution

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_key_here
VITE_API_BASE_URL=http://localhost:3000
```

**Important:** Use the **same Clerk project** as your main Mizan app.

### 3. Run Development Server

```bash
npm run dev
```

The admin panel will be available at `http://localhost:5174`

### 4. Build for Production

```bash
npm run build
```

Built files will be in the `dist/` folder.

## Project Structure

```
src/
├── api/
│   └── modApi.js          # API helper for /api/mod/* endpoints
├── components/
│   ├── Layout.jsx         # Navigation + layout wrapper
│   └── ConfirmationModal.jsx  # Modal for write actions
├── pages/
│   ├── HomePage.jsx       # Gate page (checks mod status)
│   ├── UsersListPage.jsx  # User list table
│   ├── UserDetailPage.jsx # User details + actions
│   └── AuditLogPage.jsx   # Audit log viewer
├── App.jsx                # Routes + Clerk integration
├── main.jsx               # App entry point
└── index.css              # Minimal styling
```

## API Endpoints (Backend Required)

The admin panel expects these backend endpoints to exist:

### Authorization
- `GET /api/mod/check-status` — Returns `{ authorized: boolean, mod_level: string }`

### Users
- `GET /api/mod/users/list` — Returns `{ users: [...] }`
- `GET /api/mod/users/:id/details` — Returns `{ user: {...} }`
- `GET /api/mod/users/:id/activity` — Returns `{ activity: [...] }`
- `GET /api/mod/users/:id/premium-history` — Returns `{ history: [...] }`

### Premium Actions
- `POST /api/mod/users/:id/grant-premium` — Body: `{ reason: string }`
- `POST /api/mod/users/:id/revoke-premium` — Body: `{ reason: string }`

### Audit
- `GET /api/mod/audit/logs` — Returns `{ logs: [...] }`

## Design Principles

- **Extremely minimal** — text-first, table-first
- **No animations** — static and functional
- **No bright colors** — neutral palette
- **Confirmation for every write** — mandatory modals
- **No caching** — always fetch fresh data
- **No bulk actions** — one user at a time

## Security

- Frontend **never assumes** mod access
- Every page relies on server response
- All API calls use `credentials: 'include'` for Clerk session cookies
- Unauthorized users see static "Access Denied" message
- No redirects to user dashboard

## Tech Stack

- **React 18** — UI library
- **Vite** — Build tool
- **React Router 6** — Client-side routing
- **Clerk** — Authentication (same project as main app)
- **Fetch API** — HTTP requests

## What NOT to Build

❌ No mod creation UI  
❌ No Stripe logic  
❌ No database setup  
❌ No redirects to user app  
❌ No caching mod status  
❌ No bulk actions  
❌ No fancy dashboards  

## Development Notes

- This is infrastructure, not a feature
- Keep it simple and functional
- Add features incrementally as needed
- All moderator actions are logged server-side

## License

Internal tool — not for public distribution.
