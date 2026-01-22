# Neon User Sync Setup Guide

This guide explains how to set up automatic user synchronization from Supabase Auth to Neon database.

## Overview

When a new user signs up:
1. ✅ User is created in Supabase Auth
2. ✅ User is automatically synced to Neon database via Edge Function
3. ✅ User appears in `user_profiles` table in Neon
4. ✅ Running `node check-users.js` shows the new user

## Setup Steps

### Step 1: Deploy the Edge Function

1. **Deploy the function to Supabase:**
   ```bash
   # Make sure you have Supabase CLI installed
   supabase functions deploy sync-user-to-neon
   ```

   Or use the Supabase Dashboard:
   - Go to **Edge Functions** → **Create a new function**
   - Name it: `sync-user-to-neon`
   - Copy the code from `supabase/functions/sync-user-to-neon/index.ts`
   - Deploy

### Step 2: Configure Neon Database URL Secret

1. **Get your Neon connection string:**
   - From your `.env` file: `VITE_DATABASE_URL`
   - Or from Neon dashboard

2. **Add it as a Supabase secret:**
   ```bash
   supabase secrets set NEON_DATABASE_URL="postgresql://user:password@host:5432/neondb"
   ```

   Or via Supabase Dashboard:
   - Go to **Project Settings** → **Edge Functions** → **Secrets**
   - Add new secret:
     - **Name**: `NEON_DATABASE_URL`
     - **Value**: Your Neon connection string (from `.env` file)

### Step 3: Verify Setup

1. **Test the sync:**
   - Sign up a new user in your app
   - Check console logs for: `✅ User synced to Neon: email@example.com`

2. **Verify in Neon:**
   ```bash
   node check-users.js
   ```
   You should see the new user listed!

## How It Works

```
User Signs Up
    ↓
Supabase Auth creates user
    ↓
Frontend calls neonSyncService.syncOnSignup()
    ↓
Calls Supabase Edge Function: sync-user-to-neon
    ↓
Edge Function connects to Neon database
    ↓
Inserts/updates user in user_profiles table
    ↓
✅ User appears in Neon!
```

## Troubleshooting

### Issue: "NEON_DATABASE_URL not configured"

**Solution:**
- Make sure you've added the secret in Supabase Dashboard
- Secret name must be exactly: `NEON_DATABASE_URL`
- Restart the Edge Function after adding the secret

### Issue: "Connection refused" or "Database error"

**Solution:**
- Verify your Neon connection string is correct
- Check that Neon database is accessible (not paused)
- Ensure the connection string includes SSL parameters:
  ```
  ?sslmode=require&channel_binding=require
  ```

### Issue: User not appearing in `check-users.js`

**Solution:**
1. Check browser console for sync errors
2. Check Supabase Edge Function logs:
   - Go to **Edge Functions** → **sync-user-to-neon** → **Logs**
3. Verify the `user_profiles` table exists in Neon:
   ```sql
   SELECT * FROM user_profiles;
   ```

### Issue: Edge Function returns 401/403

**Solution:**
- Make sure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set in `.env`
- Verify the user is authenticated (has a session)

## Testing Locally

If you want to test the Edge Function locally:

```bash
# Start Supabase locally
supabase start

# Serve the function locally
supabase functions serve sync-user-to-neon

# Set the secret locally
supabase secrets set NEON_DATABASE_URL="your-neon-connection-string"
```

## Production Deployment

1. **Deploy Edge Function:**
   ```bash
   supabase functions deploy sync-user-to-neon --project-ref your-project-ref
   ```

2. **Set production secret:**
   ```bash
   supabase secrets set NEON_DATABASE_URL="production-neon-connection-string" --project-ref your-project-ref
   ```

3. **Verify:**
   - Test signup in production
   - Check Edge Function logs
   - Run `check-users.js` with production connection

## Notes

- ✅ No frontend changes needed - sync happens automatically
- ✅ Works for both signup and login (syncs on login too)
- ✅ Handles duplicate users (uses `ON CONFLICT`)
- ✅ Secure - connection happens server-side via Edge Function

## Files Modified

- ✅ `supabase/functions/sync-user-to-neon/index.ts` - Edge Function
- ✅ `src/integrations/neon/neonSyncService.ts` - Updated to use Edge Function
- ✅ `src/hooks/useAuth.tsx` - Already calls sync on signup/login

No other frontend files need changes! 🎉
