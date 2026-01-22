# Pre-Launch Checklist

## Critical Items (Must Complete Before Testing)

- [ ] Run `npm install` 
  - Command: `npm install`
  - Expected: No errors, all packages installed
  - Check: `npm list pg express cors dotenv` should show them

- [ ] Check .env file
  - Has: VITE_SUPABASE_URL
  - Has: VITE_SUPABASE_ANON_KEY
  - Has: VITE_DATABASE_URL (Neon connection string)
  - Command: `cat .env` (Mac/Linux) or `type .env` (Windows)

- [ ] Verify Neon database is online
  - Go to: https://console.neon.tech
  - Check: Database shows as "Available"

---

## Startup Sequence

### Terminal 1 - Vite Dev Server
```bash
npm run dev
```

Wait for output:
```
  VITE v5.4.19  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Terminal 2 - API Server (NEW!)
```bash
npm run dev:api
```

Wait for output:
```
✅ API Server running on http://localhost:3001
📝 Sync endpoint: POST http://localhost:3001/api/sync-user-to-neon
🔍 Verify endpoint: GET http://localhost:3001/api/verify-neon-user?userId=...
```

---

## Testing Steps

### Test 1: Sign Up Flow
1. Open http://localhost:5173
2. Click "Sign Up" or go to login page
3. Enter:
   - Email: `test123@example.com`
   - Password: `TestPassword123!`
   - Full Name: `Test User`
4. Click "Sign Up"

**Expected Results:**
- Supabase auth succeeds
- Page redirects to dashboard
- Browser console shows:
  ```
  🔄 Starting Neon sync for: test123@example.com
  ✅ User synced to Neon: test123@example.com
  ```

### Test 2: Verify in Neon Console
1. Go to: https://console.neon.tech
2. Select your project
3. Open "SQL Editor"
4. Run:
   ```sql
   SELECT id, email, full_name, created_at 
   FROM user_profiles 
   ORDER BY created_at DESC 
   LIMIT 5;
   ```

**Expected Results:**
- `test123@example.com` appears in results
- `full_name` shows `Test User`
- `created_at` shows recent timestamp

### Test 3: Logout and Login
1. Click logout
2. Click login
3. Enter email/password
4. Check browser console for:
   ```
   🔄 Starting Neon sync for: test123@example.com
   ✅ User synced to Neon: test123@example.com
   ```

### Test 4: API Direct Test
Open terminal and run:
```bash
curl -X POST http://localhost:3001/api/sync-user-to-neon \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "direct-test-001",
    "email": "direct@example.com",
    "fullName": "Direct Test"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User synced to Neon",
  "user": {
    "id": "direct-test-001",
    "email": "direct@example.com",
    "full_name": "Direct Test",
    "created_at": "2025-01-20T...",
    "updated_at": "2025-01-20T..."
  }
}
```

---

## Common Issues & Fixes

### Issue: API server won't start
```
Error: ENOENT: no such file or directory, open '.env'
```
**Fix:** Create .env file with required variables

### Issue: "Cannot find module 'pg'"
```
Error: Cannot find module 'pg'
```
**Fix:** Run `npm install` again

### Issue: CORS error in browser
```
Access to XMLHttpRequest blocked by CORS policy
```
**Fix:** Make sure API server is running in Terminal 2

### Issue: Database connection refused
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Fix:** Check VITE_DATABASE_URL in .env, verify Neon database is online

### Issue: User not appearing in Neon
**Fix Steps:**
1. Check browser console (F12) for errors
2. Check Terminal 2 (API server) for error messages
3. Try manual curl test (see Test 4 above)
4. Verify VITE_DATABASE_URL is correct
5. Make sure Neon database user_profiles table exists

---

## Success Indicators

✅ **All Systems Go:**
- API server shows: `✅ API Server running on http://localhost:3001`
- Vite shows: `Local: http://localhost:5173/`
- Sign up succeeds
- Browser console shows sync success message
- Neon console shows user in user_profiles table

---

## Files to Check

| File | Purpose |
|------|---------|
| `.env` | Environment variables (check: DATABASE_URL is set) |
| `api-server.ts` | Backend API (should exist) |
| `src/integrations/neon/neonSyncService.ts` | Sync service (should use fetch) |
| `src/hooks/useAuth.tsx` | Auth hook (should call sync) |
| `package.json` | Should have express, pg, cors, dotenv |

---

## Manual Testing Commands

```bash
# Check if servers are running
curl http://localhost:3001/health
curl http://localhost:5173

# Test sync endpoint
curl -X POST http://localhost:3001/api/sync-user-to-neon \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","email":"test@example.com","fullName":"Test"}'

# Test verify endpoint
curl "http://localhost:3001/api/verify-neon-user?userId=test"

# Check Neon database (if psql is installed)
psql -U neondb_owner -h <neon-host> -d neondb -c "SELECT * FROM user_profiles;"
```

---

## Performance Notes

First sync might be slightly slower (~100-500ms) as:
1. API connects to Neon
2. Executes INSERT query
3. Returns response

Subsequent syncs should be faster (~50-200ms) as connection is cached.

---

## Next Features to Build

After confirming sync is working:

1. ✅ Create will
2. ✅ Manage recipients
3. ✅ Add assets
4. ✅ Upload media (audio, video)
5. ✅ Manage notifications
6. ✅ Activity logs
7. ✅ Session tracking

Each can use the `dbService` to interact with Neon:
```typescript
import { dbService } from '@/integrations/database/dbService';

// Create will
await dbService.createWill(userId, {
  title: 'My Will',
  description: 'My legacy',
  type: 'text'
});
```

---

## Production Checklist

Before deploying to production:

- [ ] Update VITE_API_URL to production domain
- [ ] Build frontend: `npm run build`
- [ ] Deploy backend (api-server.ts) to production server
- [ ] Test prod environment with real data
- [ ] Set up monitoring/logging
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Set up database backups
- [ ] Set up SSL certificates
- [ ] Configure environment variables on prod server

---

## Support Resources

| Need | Resource |
|------|----------|
| Quick start | `QUICK_START.md` |
| Full setup | `NEON_SETUP_GUIDE.md` |
| Backend details | `NEON_BACKEND_GUIDE.md` |
| Overview | `READY_TO_TEST.md` |
| Debugging | `IMPLEMENTATION_SUMMARY.md` |

---

## Final Verification

Run this to verify everything is ready:

```bash
# Mac/Linux
./test-setup.sh

# Windows
test-setup.bat
```

This will check:
- ✅ Node.js installed
- ✅ npm available
- ✅ .env file exists
- ✅ Dependencies installed
- ✅ Required files present

---

**You're ready! Start with `npm run dev:api` and `npm run dev` then test your first signup.** 🎉

