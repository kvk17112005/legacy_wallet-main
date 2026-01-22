# Neon Backend Sync Implementation

## Problem

Users were logging in via Supabase Auth, but **NOT appearing in Neon database**. The issue was architectural:

- **Supabase**: Has its own PostgreSQL database
- **Neon**: Separate PostgreSQL database
- **Browser Code**: Cannot directly connect to Neon (security + CORS limitations)

## Solution

Create a **Node.js/Express backend** that:
1. Receives user data from frontend after Supabase signup/login
2. Connects directly to Neon PostgreSQL
3. Inserts/updates user records in Neon

---

## Implementation

### 1. Backend Server (api-server.ts)

```typescript
// Connects to Neon directly
const client = new Client({
  connectionString: process.env.VITE_DATABASE_URL, // Neon URL
});

// INSERT INTO Neon database
await client.query(
  `INSERT INTO user_profiles (id, email, full_name)
   VALUES ($1, $2, $3)
   ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email`
);
```

### 2. Frontend Service (neonSyncService.ts)

```typescript
// Calls backend API (not Neon directly)
const response = await fetch('http://localhost:3001/api/sync-user-to-neon', {
  method: 'POST',
  body: JSON.stringify({ userId, email, fullName })
});
```

### 3. Integration in Auth Hook (useAuth.tsx)

```typescript
// After Supabase signup/login succeeds
await neonSyncService.syncOnSignup(user.id, user.email, fullName);
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install
# Installs: pg, express, cors, dotenv
```

### 2. Start API server (in separate terminal)
```bash
npm run dev:api
```

Output should show:
```
✅ API Server running on http://localhost:3001
📝 Sync endpoint: POST http://localhost:3001/api/sync-user-to-neon
🔍 Verify endpoint: GET http://localhost:3001/api/verify-neon-user?userId=...
```

### 3. Start Vite dev server (in another terminal)
```bash
npm run dev
```

### 4. Sign up or login
- Open http://localhost:5173
- Sign up/login with email/password
- Check browser console (F12): Should see ✅ User synced to Neon

### 5. Verify in Neon console
```sql
SELECT * FROM user_profiles ORDER BY created_at DESC;
```

---

## Architecture Flow

```
┌──────────────────┐
│  React App       │
│ (Browser)        │
└────────┬─────────┘
         │
         │ 1. User signs up
         ▼
┌──────────────────────────┐
│  Supabase Auth           │
│  (Email/Password)        │
└────────┬─────────────────┘
         │
         │ 2. Returns user ID
         ▼
┌──────────────────────────┐
│  Frontend calls API       │
│  sync endpoint           │
└────────┬─────────────────┘
         │
         │ 3. POST /api/sync-user-to-neon
         ▼
┌──────────────────────────┐
│  Express API Server      │
│  (Node.js on :3001)      │
└────────┬─────────────────┘
         │
         │ 4. Connects to Neon
         ▼
┌──────────────────────────┐
│  Neon PostgreSQL         │
│  (user_profiles table)   │
└──────────────────────────┘
```

---

## Files Modified/Created

1. **api-server.ts** (NEW)
   - Express server
   - POST /api/sync-user-to-neon
   - GET /api/verify-neon-user

2. **src/integrations/neon/neonSyncService.ts** (MODIFIED)
   - Changed from direct Supabase calls
   - Now uses fetch() to call backend API

3. **src/hooks/useAuth.tsx** (MODIFIED)
   - Calls neonSyncService.syncOnSignup()
   - Calls neonSyncService.syncOnLogin()

4. **package.json** (MODIFIED)
   - Added: pg, express, cors, dotenv
   - Added: npm scripts (dev:api, dev:all)

---

## Endpoints

### POST /api/sync-user-to-neon
Syncs user from Supabase Auth to Neon database.

**Request:**
```bash
curl -X POST http://localhost:3001/api/sync-user-to-neon \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "fullName": "John Doe"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User synced to Neon",
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "full_name": "John Doe",
    "created_at": "2025-01-20T10:30:00Z",
    "updated_at": "2025-01-20T10:30:00Z"
  }
}
```

### GET /api/verify-neon-user
Verify if a user was successfully synced to Neon.

**Request:**
```bash
curl "http://localhost:3001/api/verify-neon-user?userId=123e4567-e89b-12d3-a456-426614174000"
```

**Response:**
```json
{
  "exists": true,
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "full_name": "John Doe",
    "created_at": "2025-01-20T10:30:00Z"
  }
}
```

---

## Environment Setup

Add to `.env`:
```env
# Neon database URL
VITE_DATABASE_URL=postgresql://user:password@ep-cool-penguin-123.us-east-1.neon.tech:5432/neondb

# API Server (optional, defaults to localhost:3001)
API_PORT=3001
VITE_API_URL=http://localhost:3001
```

---

## Troubleshooting

**Q: Still no users in Neon console?**
- Check API server is running: `npm run dev:api`
- Check browser console for errors (F12)
- Check API server logs for "❌ Sync error"

**Q: Getting CORS errors?**
- API server must be running: `npm run dev:api`
- Check `npm run dev:api` output shows ✅

**Q: "Cannot find module 'pg'"?**
- Run: `npm install`

**Q: Database connection refused?**
- Check VITE_DATABASE_URL is correct
- Verify Neon database is online

---

## Testing Checklist

- [ ] `npm install` completed without errors
- [ ] `npm run dev:api` shows ✅ API Server running
- [ ] `npm run dev` starts Vite server
- [ ] Sign up → Browser console shows ✅ User synced
- [ ] Check Neon SQL: `SELECT * FROM user_profiles ORDER BY created_at DESC LIMIT 1;`
- [ ] User appears in Neon console
- [ ] Login → User exists in Neon (verify with SQL)
- [ ] Password reset works with synced users
- [ ] Create will/assets works with synced users

