# Auth Sync Setup

## Problem
Login works in app, but user data doesn't appear in `user_profiles` table.

## Solution
We need a **Supabase trigger** to automatically sync auth users to the database.

---

## Step 1: Execute Sync Trigger (5 minutes)

### In Supabase SQL Editor:

1. Go to: **SQL Editor** → **New Query**
2. Copy entire content from:
   ```
   supabase/migrations/20260120_auth_sync_trigger.sql
   ```
3. Click **Run**

### What this does:
- ✅ Creates a function that syncs users automatically
- ✅ Syncs existing users to database
- ✅ Syncs new users when they sign up

---

## Step 2: Verify It Works

### Check if existing users are synced:
```sql
SELECT id, email, full_name FROM user_profiles;
```

Should show your test account!

---

## Step 3: Test New Signup

1. Go to your app
2. Create a **new account**
3. Check Supabase: **SQL Editor**
   ```sql
   SELECT * FROM user_profiles ORDER BY created_at DESC;
   ```

4. ✅ You should see the new user!

---

## If Still Not Showing

### Check RLS Policies:
```sql
SELECT * FROM pg_policies 
WHERE tablename = 'user_profiles';
```

Should show your policies are allowing read/write.

### Check Function Exists:
```sql
SELECT * FROM information_schema.routines 
WHERE routine_name = 'handle_new_user';
```

### Check Trigger:
```sql
SELECT * FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';
```

---

## Common Issues

| Issue | Solution |
|-------|----------|
| Function not created | Check SQL for syntax errors |
| Trigger not firing | Re-run trigger creation SQL |
| Data not visible | Check RLS policies |
| Old users not synced | Run final INSERT query manually |

---

## How It Works

```
User signs up
    ↓
Supabase Auth creates auth.users record
    ↓
Trigger fires automatically
    ↓
Function inserts into user_profiles
    ↓
✅ User appears in database!
```

---

That's it! Now auth data will sync automatically! 🎉
