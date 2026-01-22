# Developer Quick Reference

## Start Development

```bash
# Terminal 1
npm run dev

# Terminal 2
npm run dev:api
```

Frontend: http://localhost:5173
API: http://localhost:3001

---

## Quick Tests

### Sign Up Test
1. http://localhost:5173/login (or signup page)
2. Enter email/password/name
3. F12 → Console → Look for: ✅ User synced to Neon

### API Test
```bash
curl -X POST http://localhost:3001/api/sync-user-to-neon \
  -H "Content-Type: application/json" \
  -d '{"userId":"test-1","email":"test@test.com","fullName":"Test"}'
```

### Verify in Neon
```sql
SELECT * FROM user_profiles ORDER BY created_at DESC LIMIT 1;
```

---

## Key Files

| File | When | What |
|------|------|------|
| `api-server.ts` | Backend crashes | Fix the server |
| `neonSyncService.ts` | Sync not working | Check fetch logic |
| `useAuth.tsx` | Sync not called | Check hook integration |
| `.env` | Can't connect | Add credentials |
| `package.json` | Missing module | Check dependencies |

---

## Common Commands

```bash
# Install packages
npm install

# Start frontend
npm run dev

# Start API
npm run dev:api

# Run both (needs concurrently installed)
npm run dev:all

# Build
npm run build

# Check dependencies
npm list pg express cors dotenv

# Lint
npm run lint

# Health check
curl http://localhost:3001/health
```

---

## Console Messages

### What You Should See

**Browser (signup):**
```
🔄 Starting Neon sync for: user@email.com
✅ User synced to Neon: user@email.com
```

**Terminal 2 (API server):**
```
🔄 Syncing user to Neon: user@email.com
✅ User synced to Neon: user@email.com
```

### Error Messages (Common)

```
❌ Neon sync error: connection refused
→ Check VITE_DATABASE_URL

❌ Cannot find module 'pg'
→ npm install

fetch failed
→ Check if npm run dev:api is running

❌ Sync error: permission denied
→ Check Neon database permissions
```

---

## API Reference

### POST /api/sync-user-to-neon

Request:
```json
{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "email": "user@example.com",
  "fullName": "User Name"
}
```

Response (200):
```json
{
  "success": true,
  "message": "User synced to Neon",
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "full_name": "User Name",
    "created_at": "2025-01-20T10:30:00Z",
    "updated_at": "2025-01-20T10:30:00Z"
  }
}
```

Response (500):
```json
{
  "error": "Failed to sync user to Neon",
  "details": "Error message here"
}
```

### GET /api/verify-neon-user?userId=123e4567-e89b-12d3-a456-426614174000

Response (200):
```json
{
  "exists": true,
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "full_name": "User Name"
  }
}
```

Response (404):
```json
{
  "exists": false,
  "user": null
}
```

### GET /health

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-01-20T10:30:00Z"
}
```

---

## Debugging Checklist

- [ ] `npm install` completed?
- [ ] `npm run dev:api` shows ✅ API running?
- [ ] `npm run dev` shows Vite server?
- [ ] VITE_DATABASE_URL in .env?
- [ ] Can curl http://localhost:3001/health?
- [ ] Sign up successful?
- [ ] Browser console shows ✅ messages?
- [ ] User in Neon SQL query?

---

## Environment Variables

```env
# Required
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=...
VITE_DATABASE_URL=postgresql://user:pass@host:5432/db

# Optional
API_PORT=3001
VITE_API_URL=http://localhost:3001
```

---

## Data Sync Flow

```
AUTH                   SERVICES              DATABASES
────────────────────────────────────────────────────────

User signs up     →    Supabase Auth    →    Supabase PostgreSQL
                                             auth.users created

                  ↓

              Sync Service      →    API Server      →    Neon PostgreSQL
              triggered                              user_profiles created
```

---

## Adding Features

Example: Create a will

```typescript
// src/pages/CreateWill.tsx
import { dbService } from '@/integrations/database/dbService';
import { useAuth } from '@/hooks/useAuth';

export default function CreateWill() {
  const { user } = useAuth();
  
  const handleCreate = async () => {
    await dbService.createWill(user.id, {
      title: 'My Will',
      description: 'My legacy',
      type: 'text'
    });
  };
  
  return <button onClick={handleCreate}>Create Will</button>;
}
```

---

## Port Issues

```bash
# Port 3001 already in use?
# Kill it:
# Mac/Linux: lsof -ti:3001 | xargs kill -9
# Windows: netstat -ano | findstr :3001

# Or change port in .env:
API_PORT=3002
```

---

## Database Connection String Format

```
postgresql://username:password@host:port/database

Example:
postgresql://neondb_owner:mypassword@ep-cool-penguin-123.us-east-1.neon.tech:5432/neondb

Parts:
- username: neondb_owner
- password: mypassword
- host: ep-cool-penguin-123.us-east-1.neon.tech
- port: 5432
- database: neondb
```

---

## Testing with Postman

1. New Request → POST
2. URL: `http://localhost:3001/api/sync-user-to-neon`
3. Headers:
   ```
   Content-Type: application/json
   ```
4. Body (raw):
   ```json
   {
     "userId": "test-uuid",
     "email": "test@example.com",
     "fullName": "Test User"
   }
   ```
5. Send → Check response

---

## Documentation

- Quick start: `QUICK_START.md`
- Setup: `NEON_SETUP_GUIDE.md`
- Backend: `NEON_BACKEND_GUIDE.md`
- Checklist: `PRE_LAUNCH_CHECKLIST.md`
- Status: `IMPLEMENTATION_STATUS.md`
- This: `DEVELOPER_QUICK_REFERENCE.md`

---

## Support

1. Check browser console (F12)
2. Check API server console (Terminal 2)
3. Check `.env` file
4. Run `npm install`
5. Check documentation files
6. Try manual curl test

---

## Production Checklist

- [ ] Update VITE_API_URL to production server
- [ ] Deploy api-server.ts to production
- [ ] Set environment variables on production
- [ ] Run `npm run build`
- [ ] Deploy dist/ to CDN/hosting
- [ ] Test with real data
- [ ] Set up monitoring
- [ ] Set up backups

---

**Status: ✅ Ready to use**

Run `npm run dev:api` and `npm run dev` to start developing! 🚀

