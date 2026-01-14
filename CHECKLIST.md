# Mizan Admin Panel - Verification Checklist

Use this checklist to verify the admin panel is working correctly.

## ✅ Setup Verification

- [ ] Node.js 18+ installed (`node --version`)
- [ ] Dependencies installed (`npm install` completed successfully)
- [ ] `.env` file created with valid `VITE_CLERK_PUBLISHABLE_KEY`
- [ ] `.env` file has correct `VITE_API_BASE_URL`
- [ ] Backend API is running and accessible
- [ ] Dev server starts without errors (`npm run dev`)

## ✅ Authentication Flow

- [ ] App redirects to Clerk sign-in when not authenticated
- [ ] Sign-in with Clerk works successfully
- [ ] After sign-in, app loads without crashing
- [ ] User button appears in top-right navigation
- [ ] Sign out functionality works

## ✅ Home Page (/) - Gate Check

- [ ] Page loads after authentication
- [ ] Calls `GET /api/mod/check-status` automatically
- [ ] **If authorized:** Shows "Access Granted" message with mod level
- [ ] **If authorized:** Shows quick links to Users and Audit Log
- [ ] **If unauthorized:** Shows "403 Access Denied" message
- [ ] **If unauthorized:** No navigation or actions available
- [ ] No console errors in browser DevTools

## ✅ Users List Page (/users)

- [ ] Page loads from navigation or direct URL
- [ ] Calls `GET /api/mod/users/list`
- [ ] Displays table with user data
- [ ] Shows: User ID, Email, Username, Premium status, Created date
- [ ] "View Details" link works for each user
- [ ] Shows appropriate message if no users found
- [ ] Shows error message if API call fails

## ✅ User Detail Page (/users/:id)

- [ ] Page loads when clicking user from list
- [ ] Shows "Back to Users" link
- [ ] Displays user basic information (ID, email, username, etc.)
- [ ] Shows premium status correctly
- [ ] Displays recent activity table (or "No activity" message)
- [ ] Displays premium history table (or "No premium history" message)
- [ ] "Grant Premium" button is visible
- [ ] "Revoke Premium" button is visible

### Grant Premium Action

- [ ] Clicking "Grant Premium" opens confirmation modal
- [ ] Modal has title "Grant Premium"
- [ ] Modal shows descriptive message
- [ ] Reason textarea is present and required
- [ ] "Cancel" button closes modal without action
- [ ] "Confirm" button is disabled when reason is empty
- [ ] After entering reason, "Confirm" button becomes enabled
- [ ] Clicking "Confirm" calls `POST /api/mod/users/:id/grant-premium`
- [ ] Request includes `{ reason: "..." }` in body
- [ ] Success shows alert and refreshes page
- [ ] Failure shows error alert
- [ ] Modal closes after success

### Revoke Premium Action

- [ ] Clicking "Revoke Premium" opens confirmation modal
- [ ] Modal has title "Revoke Premium"
- [ ] Modal shows descriptive message
- [ ] Reason textarea is present and required
- [ ] "Cancel" button closes modal without action
- [ ] "Confirm" button is disabled when reason is empty
- [ ] After entering reason, "Confirm" button becomes enabled
- [ ] Clicking "Confirm" calls `POST /api/mod/users/:id/revoke-premium`
- [ ] Request includes `{ reason: "..." }` in body
- [ ] Success shows alert and refreshes page
- [ ] Failure shows error alert
- [ ] Modal closes after success

## ✅ Audit Log Page (/audit)

- [ ] Page loads from navigation or direct URL
- [ ] Calls `GET /api/mod/audit/logs`
- [ ] Displays table with audit log entries
- [ ] Shows: Timestamp, Moderator, Action, Target User, Reason, Details
- [ ] Shows appropriate message if no logs found
- [ ] Shows error message if API call fails
- [ ] All timestamps are formatted correctly

## ✅ Navigation

- [ ] "Dashboard" link navigates to `/`
- [ ] "Users" link navigates to `/users`
- [ ] "Audit Log" link navigates to `/audit`
- [ ] User button in nav shows profile menu
- [ ] Browser back/forward buttons work correctly

## ✅ UI/UX Verification

- [ ] Minimal, clean design (no fancy animations)
- [ ] Text-first, table-first layout
- [ ] Neutral color scheme (no bright colors)
- [ ] All tables are readable and aligned
- [ ] Buttons have clear labels
- [ ] Loading states show "Loading..." message
- [ ] Error messages are visible and informative
- [ ] Modals appear centered on screen
- [ ] Modal overlay dims background
- [ ] Forms have proper labels and spacing

## ✅ API Integration

- [ ] All API calls use correct base URL
- [ ] All requests include `credentials: 'include'` for cookies
- [ ] All requests have `Content-Type: application/json` header
- [ ] POST requests include JSON body
- [ ] API errors are caught and displayed to user
- [ ] Network tab shows requests to `/api/mod/*` endpoints

## ✅ Security Checks

- [ ] Frontend never assumes mod access
- [ ] Each page makes server call to verify permissions
- [ ] Unauthorized users see "Access Denied" (no crashes)
- [ ] No client-side bypass possible
- [ ] No sensitive data logged to console
- [ ] No Clerk keys visible in client-side code (only publishable key)

## ✅ Error Handling

- [ ] Missing `.env` file shows clear error
- [ ] Invalid Clerk key shows authentication error
- [ ] Backend down shows connection error
- [ ] 403 responses show access denied
- [ ] 404 responses show not found
- [ ] Network errors are caught and displayed
- [ ] App doesn't crash on any error

## ✅ Production Build

- [ ] `npm run build` completes without errors
- [ ] `dist/` folder is generated
- [ ] `dist/index.html` exists
- [ ] All assets are bundled correctly
- [ ] No source maps in production (optional)

## 🐛 Common Issues

If something doesn't work, check:

1. **Console Errors:** Open browser DevTools → Console tab
2. **Network Requests:** Open browser DevTools → Network tab
3. **Environment Variables:** Check `.env` file exists and has correct values
4. **Backend Status:** Ensure API is running and accessible
5. **CORS:** Backend must allow requests from `http://localhost:5174`
6. **Clerk Setup:** Publishable key must match your Clerk project

## 📝 Notes

- Mark items as you verify them: `- [x] Item completed`
- If something fails, note the error message
- Check browser console for detailed error info
- Test both authorized and unauthorized user flows
- Verify all API responses match expected format

---

**Status:** Ready for testing once checklist is complete ✅
