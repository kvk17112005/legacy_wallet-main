# Quick Reference - Neon Backend Setup

## TL;DR - Get Running in 5 Minutes

### Step 1: Install
```bash
npm install
```

### Step 2: Terminal 1 - Start Vite
```bash
npm run dev
```
Expected: `http://localhost:5173/`

### Step 3: Terminal 2 - Start API Server
```bash
npm run dev:api
```
Expected: `✅ API Server running on http://localhost:3001`

### Step 4: Test
1. Open http://localhost:5173
2. Sign up or login
3. Open DevTools (F12) → Console tab
4. You should see: `✅ User synced to Neon: your@email.com`

### Step 5: Verify
Open Neon console and run:
```sql
SELECT * FROM user_profiles ORDER BY created_at DESC LIMIT 1;
```

---

## Common Commands

```bash
# Install dependencies
npm install

# Start Vite dev server (localhost:5173)
npm run dev

# Start API server (localhost:3001)
npm run dev:api

# Run both together (if concurrently installed)
npm run dev:all

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm lint

# Check if servers are running
curl http://localhost:3001/health
```

---

## Environment Setup

**Required in `.env`:**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_key_here
VITE_DATABASE_URL=postgresql://user:password@host:5432/db
```

**Optional:**
```env
API_PORT=3001
VITE_API_URL=http://localhost:3001
```

---

## API Endpoints

### POST /api/sync-user-to-neon
Sync user from Supabase to Neon

```bash
curl -X POST http://localhost:3001/api/sync-user-to-neon \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "uuid",
    "email": "user@example.com",
    "fullName": "User Name"
  }'
```

**Success Response:**
```json
{
  "success": true,
  "message": "User synced to Neon",
  "user": { "id": "...", "email": "...", "full_name": "..." }
}
```

### GET /api/verify-neon-user
Check if user exists in Neon

```bash
curl "http://localhost:3001/api/verify-neon-user?userId=uuid"
```

**Response:**
```json
{
  "exists": true,
  "user": { "id": "...", "email": "...", "full_name": "..." }
}
```

---

## Architecture

```
Browser (React)
    ↓
Supabase Auth (Email/Password)
    ↓ (returns user ID)
Frontend (useAuth hook)
    ↓ (POST /api/sync-user-to-neon)
API Server (Node.js/Express on :3001)
    ↓ (Direct connection via pg driver)
Neon PostgreSQL (user_profiles table)
```

---

## Debugging

### Check if servers are running
```bash
# API Server health
curl http://localhost:3001/health

# Response should be:
# {"status":"ok","timestamp":"2025-01-20T..."}
```

### Check browser console logs
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for:
   - `🔄 Starting Neon sync for: email@example.com`
   - `✅ User synced to Neon: email@example.com`

### Check API server logs
Watch Terminal 2 while signing up:
- Should see `🔄 Syncing user to Neon: email@example.com`
- Should see `✅ User synced to Neon: email@example.com`

### Test sync directly
```bash
curl -X POST http://localhost:3001/api/sync-user-to-neon \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-123",
    "email": "test@example.com",
    "fullName": "Test User"
  }'
```

---

## Issues & Solutions

| Issue | Solution |
|-------|----------|
| `Cannot find module 'pg'` | Run `npm install` |
| API server not responding | Run `npm run dev:api` in Terminal 2 |
| CORS errors | Make sure API server is running |
| Users not in Neon console | Check browser/API console for errors |
| `connect ECONNREFUSED` | Check VITE_DATABASE_URL in .env |
| Neon connection timeout | Verify Neon database is online |

---

## Files Reference

| File | Purpose |
|------|---------|
| [api-server.ts](./api-server.ts) | Express backend server |
| [src/integrations/neon/neonSyncService.ts](./src/integrations/neon/neonSyncService.ts) | Sync orchestration |
| [src/hooks/useAuth.tsx](./src/hooks/useAuth.tsx) | Auth hook with sync |
| [package.json](./package.json) | Dependencies & scripts |
| [.env](./.env) | Environment variables |

---

## Production Deployment

### Frontend
```bash
npm run build
# Deploy dist/ to Netlify/Vercel/etc
```

### Backend
Deploy `api-server.ts` to:
- Heroku
- Railway
- AWS Lambda
- Google Cloud Run
- Your own server

**Important:** Update API URL in `.env`:
```env
VITE_API_URL=https://your-api-domain.com
```

---

## Testing Checklist

- [ ] `npm install` completed
- [ ] `npm run dev:api` shows ✅ API running
- [ ] `npm run dev` starts Vite
- [ ] Sign up → see ✅ in console
- [ ] User appears in Neon `SELECT * FROM user_profiles`
- [ ] Login → user still synced
- [ ] Password reset works
- [ ] Can create wills/assets

---

## Next Steps

1. ✅ Get both servers running
2. ✅ Test signup/login
3. ✅ Verify users in Neon
4. ✅ Build wills feature
5. ✅ Deploy to production

See [NEON_SETUP_GUIDE.md](./NEON_SETUP_GUIDE.md) for full details.

