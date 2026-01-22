# Step-by-Step Migration Guide

## How to Execute Database Migrations

### Option 1: Supabase Dashboard (Recommended for beginners)

#### Step 1: Access Supabase SQL Editor
1. Go to your Supabase project: https://supabase.com
2. Click on your project name
3. In the left sidebar, click **"SQL Editor"**
4. Click **"New Query"** button

#### Step 2: Copy Migration SQL
1. Open file: `supabase/migrations/20260120_neon_database_setup.sql`
2. Select all the content (Ctrl+A)
3. Copy (Ctrl+C)

#### Step 3: Paste and Execute
1. In Supabase SQL Editor, paste the SQL (Ctrl+V)
2. Click **"Run"** button (or Ctrl+Enter)
3. Wait for execution to complete
4. You should see: **"Success. No rows returned"**

#### Step 4: Verify Tables Created
In SQL Editor, run this verification query:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

You should see all 10 tables:
- otp_tokens
- user_profiles
- wills
- recipients
- assets
- media_files
- activity_logs
- notifications
- password_reset_tokens
- session_history

---

### Option 2: Using Supabase CLI (For experienced developers)

#### Step 1: Install Supabase CLI
```bash
npm install -g supabase
```

#### Step 2: Link Project
```bash
supabase link --project-ref your-project-ref
```

#### Step 3: Push Migrations
```bash
supabase push
```

---

## Verifying the Migration

### Check All Tables Created
```sql
SELECT 
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND table_name=t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
ORDER BY table_name;
```

### Check Table Schemas
```sql
-- Check otp_tokens
\d otp_tokens;

-- Check user_profiles
\d user_profiles;

-- Check wills
\d wills;

-- Check recipients
\d recipients;

-- Check assets
\d assets;

-- Check media_files
\d media_files;
```

### Check Indexes Created
```sql
SELECT 
    indexname,
    tablename
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename;
```

### Check RLS Policies
```sql
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename;
```

---

## Testing the Setup

### Test 1: Create OTP
```sql
-- Generate an OTP
INSERT INTO otp_tokens (email, otp, expires_at, is_used)
VALUES ('test@example.com', '123456', NOW() + INTERVAL '15 minutes', false)
RETURNING *;
```

### Test 2: Verify OTP
```sql
-- Find unused OTP
SELECT * FROM otp_tokens 
WHERE email = 'test@example.com' 
AND is_used = false 
AND expires_at > NOW();
```

### Test 3: Mark OTP as Used
```sql
-- Mark OTP as used
UPDATE otp_tokens 
SET is_used = true 
WHERE email = 'test@example.com' AND otp = '123456';
```

### Test 4: Create User Profile
```sql
-- Create test profile
INSERT INTO user_profiles (id, email, full_name)
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'user@example.com', 'Test User')
RETURNING *;
```

### Test 5: Create Will
```sql
-- Create test will
INSERT INTO wills (user_id, title, description, type, status)
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'My Will', 'Test will', 'text', 'draft')
RETURNING *;
```

---

## Troubleshooting

### Issue: Permission Denied
**Cause**: Not enough permissions
**Solution**: Make sure you're using the correct Supabase account and have admin access

### Issue: Table Already Exists
**Cause**: Migration was already run
**Solution**: Run the verification queries to confirm tables are there

### Issue: Foreign Key Constraint Failed
**Cause**: Trying to insert data with invalid FK
**Solution**: First create the parent record, then the child

### Issue: RLS Policy Error
**Cause**: User doesn't have permission to access table
**Solution**: Check RLS policies are correct and user is authenticated

---

## Common SQL Queries

### Get User's Wills
```sql
SELECT * FROM wills 
WHERE user_id = 'your-user-id' 
ORDER BY created_at DESC;
```

### Get Recipients for a Will
```sql
SELECT * FROM recipients 
WHERE will_id = 'your-will-id' 
ORDER BY created_at;
```

### Get User's Assets
```sql
SELECT * FROM assets 
WHERE user_id = 'your-user-id' 
ORDER BY created_at DESC;
```

### Check Activity Log
```sql
SELECT * FROM activity_logs 
WHERE user_id = 'your-user-id' 
ORDER BY created_at DESC 
LIMIT 10;
```

### Find Expired OTPs
```sql
SELECT * FROM otp_tokens 
WHERE expires_at < NOW() 
AND is_used = false;
```

### Clean Up Expired OTPs
```sql
DELETE FROM otp_tokens 
WHERE expires_at < NOW();
```

---

## Monitoring Database Health

### Check Table Sizes
```sql
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Check Index Usage
```sql
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
```

### Check Query Performance
```sql
SELECT 
    query,
    calls,
    mean_exec_time,
    max_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

---

## Backup Before Migration (Best Practice)

### Create Backup in Supabase
1. Go to Project Settings → Backups
2. Click "Create Backup Now"
3. Wait for backup to complete
4. Note the backup name

### Or use pg_dump (Advanced)
```bash
# Backup database locally
pg_dump postgresql://user:password@host/db > backup.sql

# Restore if needed
psql postgresql://user:password@host/db < backup.sql
```

---

## Next Steps After Migration

1. ✅ Migrations executed
2. ✅ Tables created
3. ✅ RLS policies enabled
4. ⏭️ Update .env with VITE_DATABASE_URL
5. ⏭️ Test password reset flow
6. ⏭️ Test database operations via dbService
7. ⏭️ Verify user data isolation

---

## Need Help?

- **Supabase Docs**: https://supabase.com/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs
- **Neon Docs**: https://neon.tech/docs
- **Project Guides**:
  - `NEON_SETUP_GUIDE.md`
  - `QUICK_REFERENCE.md`
  - `IMPLEMENTATION_SUMMARY.md`

---

**Last Updated**: January 20, 2026
**Version**: 1.0
