# Quick Fix: Forgot Password OTP Email Not Sending

## The Issue
✅ OTP is generated and stored in database
✅ Webpage shows "OTP sent" message
❌ **NO EMAIL ARRIVES** ← This is the problem

## The Root Cause
The SendGrid API key in `.env` is not configured. It's set to a placeholder value.

## The 3-Step Fix

### ⚠️ Current State in `.env`:
```env
VITE_SENDGRID_API_KEY="your_sendgrid_api_key_here"  ← NOT REAL
```

---

### STEP 1: Get SendGrid API Key (5 minutes)

1. Go to https://sendgrid.com
2. Sign up or sign in to your account
3. Click your profile → **Settings** → **API Keys**
4. Click **Create API Key** button
5. Name: "Legacy Wallet OTP"
6. Select permissions: Check **Mail Send**
7. Click **Create & Copy**
8. **COPY the key** (format: `SG.xxx...`)

**Result**: You have a key like `SG.0maDXtQIQM5ZxNVJBQQY8w`

---

### STEP 2: Update `.env` File

**Open**: `d:\Legacy_wallet-main\Legacy_wallet-main\.env`

**Find** this line:
```env
VITE_SENDGRID_API_KEY="your_sendgrid_api_key_here"
```

**Replace** with your actual key:
```env
VITE_SENDGRID_API_KEY="SG.0maDXtQIQM5ZxNVJBQQY8w"
```

**Save** the file (Ctrl+S)

---

### STEP 3: Restart Dev Server

1. Stop the running dev server: Press `Ctrl+C` in terminal
2. Restart: Run `npm run dev`
3. Visit: http://localhost:8082

---

## Test It Works

### Test Steps:
1. Click **"Forgot Password"** on login page
2. Enter your email address
3. Click **"Send OTP"**
4. **Check your email inbox** (or spam folder)
5. You should see email titled: **"Your Legacy Vault Password Reset Code"**
6. Copy the 6-digit code from email
7. Enter OTP on the page
8. Enter new password (min 6 characters)
9. Click **"Reset Password"**
10. ✅ You should see confirmation email in inbox

---

## What Changed in Code

### File 1: `useOTP.tsx`
**Before**: OTP generation, no email sending ❌
**After**: OTP generation + calls `sendOTPEmail()` ✅

### File 2: `ForgotPasswordNew.tsx`
**Before**: Password reset, no confirmation email ❌
**After**: Password reset + sends confirmation email ✅

### File 3: `emailService.ts` (New)
**Before**: Didn't exist ❌
**After**: Full email service with SendGrid integration ✅

### File 4: `.env`
**Before**: `VITE_SENDGRID_API_KEY="your_sendgrid_api_key_here"`
**After**: `VITE_SENDGRID_API_KEY="SG.your_actual_key_here"`

---

## Email Flow Diagram

```
User clicks "Forgot Password"
        ↓
Enters email address
        ↓
Clicks "Send OTP"
        ↓
useOTP.tsx:
  1. Generates 6-digit OTP
  2. Stores in database (otp_tokens table)
  3. Calls sendOTPEmail()
        ↓
emailService.ts:
  1. Formats HTML email
  2. Calls SendGrid API
  3. SendGrid sends email to user
        ↓
User receives email with OTP
        ↓
User enters OTP on page
        ↓
ForgotPasswordNew.tsx verifies OTP
        ↓
User enters new password
        ↓
Password updated in Supabase Auth
        ↓
emailService.ts sends confirmation email
        ↓
User receives "Password Changed" confirmation
```

---

## Demo Mode (Testing Without SendGrid Key)

If you want to test WITHOUT the SendGrid key:

1. Keep `VITE_SENDGRID_API_KEY="your_sendgrid_api_key_here"`
2. Open browser DevTools (F12)
3. Go to Console tab
4. Run forgot password flow
5. Check console - OTP will be printed there!
6. Use that OTP to test the flow

Console will show:
```
📧 Demo Mode: OTP for user@email.com: 123456
```

This is useful for local development without SendGrid setup.

---

## FAQ

**Q: Do I need a paid SendGrid account?**
A: No! SendGrid has a free tier with 100 emails/day. Perfect for testing.

**Q: The email address, where do I verify it?**
A: You don't need to with free tier. Production should use verified sender, but free tier works without it.

**Q: How do I know the key worked?**
A: After restart, try forgot password. If email arrives in seconds, it worked! If you see console message instead, API key not set up correctly.

**Q: What if I lose the API key?**
A: Go back to SendGrid, delete old key, create a new one, same process.

**Q: Will this work on mobile?**
A: Yes! Email works the same on desktop/mobile. OTP flow works on mobile too.

**Q: Do I need to do this again after deploy?**
A: Yes! When deploying to production server, you must set the same `.env` variable on the production server.

---

## Checklist

- [ ] Got SendGrid API key from dashboard
- [ ] Updated `.env` with real key
- [ ] Saved `.env` file
- [ ] Restarted dev server (`npm run dev`)
- [ ] Tested forgot password flow
- [ ] Received OTP email
- [ ] Received confirmation email
- [ ] ✅ All working!

---

## Need Help?

If emails still not arriving after completing these steps:

1. **Check `.env` file**: Is the key really saved? (Reload in editor)
2. **Check API key format**: Should start with `SG.`
3. **Check browser console**: Any error messages? (F12 → Console)
4. **Check email spam folder**: Sometimes emails go there
5. **Try SendGrid test**: Log into SendGrid, send test email directly
6. **Check SendGrid activity**: In SendGrid dashboard, check if emails are listed

---

**That's it! Your forgotten password email flow should now work. 🎉**
