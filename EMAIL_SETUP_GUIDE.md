# Email OTP Setup Guide

## Problem Summary
The forgot password OTP is not being sent via email because:
1. **SendGrid API Key is not configured** - Set to placeholder `"your_sendgrid_api_key_here"` in `.env`
2. Without a valid API key, the email service falls back to console logging instead of sending actual emails

## Solution: Configure SendGrid

### Step 1: Get SendGrid API Key
1. Go to [SendGrid Console](https://sendgrid.com)
2. Sign in to your account (or create one)
3. Navigate to **Settings** → **API Keys**
4. Click **Create API Key**
5. Name it "Legacy Wallet OTP"
6. Give it **Mail Send** permissions
7. Copy the API key (you can only see it once)

### Step 2: Update `.env` File
Replace the placeholder in `.env`:

```env
# Before (not working)
VITE_SENDGRID_API_KEY="your_sendgrid_api_key_here"

# After (working)
VITE_SENDGRID_API_KEY="SG.your_actual_api_key_here"
```

### Step 3: Verify Email Configuration
Ensure these are also set in `.env`:
```env
VITE_EMAIL_FROM="noreply@legacyvault.com"  # or your verified sender email
```

### Step 4: Test the Flow

1. **Start the development server** (if not already running):
   ```bash
   npm run dev
   ```

2. **Navigate to Forgot Password**:
   - Go to http://localhost:8082/login
   - Click "Forgot Password?"
   - Enter an email address

3. **Check Email**:
   - Check your email inbox (and spam folder)
   - You should receive an OTP email within seconds
   - OTP is valid for 15 minutes

4. **Complete Password Reset**:
   - Enter the OTP from email
   - Enter new password (min 6 characters)
   - Submit to reset password
   - You should receive a confirmation email

## Email Templates

### 1. OTP Email Template
- Subject: "Your Legacy Vault Password Reset Code"
- Contains: 6-digit OTP with 15-minute expiry
- Styled HTML email with gold branding
- Security message about not sharing OTP

### 2. Confirmation Email Template
- Subject: "Your Password Has Been Updated"
- Contains: Confirmation that password was changed
- Includes: Link to login
- Security reminder

## Email Service Functions

### `sendOTPEmail(email, otp)`
- **Purpose**: Send password reset OTP
- **Parameters**: 
  - `email`: User's email address
  - `otp`: 6-digit code
- **Returns**: `{success: boolean, error?: string}`
- **Called from**: `useOTP.tsx` hook

### `sendPasswordResetConfirmation(email)`
- **Purpose**: Send confirmation after password reset
- **Parameters**: 
  - `email`: User's email address
- **Returns**: `{success: boolean, error?: string}`
- **Called from**: `ForgotPasswordNew.tsx` password submit handler

## Demo Mode (No API Key)
If SendGrid API key is not configured:
- Emails are logged to console instead of sent
- Useful for local testing without SendGrid account
- Production deployment REQUIRES valid API key

## Troubleshooting

### "Email not received"
1. Check spam/junk folder
2. Verify SendGrid API key is correct in `.env`
3. Check browser console for errors
4. Verify `VITE_EMAIL_FROM` is a SendGrid verified sender

### "OTP shows as sent but nothing happens"
1. Check browser console for network errors
2. Verify network tab shows successful POST to `/api/send-otp`
3. Check that OTP was stored in database (check `otp_tokens` table)

### "Invalid API Key error"
1. Double-check the API key copied from SendGrid
2. API keys are case-sensitive
3. Ensure it starts with `SG.`
4. Create a new API key if unsure

## Related Files
- **Email Service**: `src/integrations/database/emailService.ts`
- **OTP Hook**: `src/hooks/useOTP.tsx`
- **Password Reset Page**: `src/pages/ForgotPasswordNew.tsx`
- **Configuration**: `.env` file

## Next Steps
1. ✅ Get SendGrid API key
2. ✅ Update `.env` with real API key
3. ✅ Restart dev server (Vite will reload)
4. ✅ Test forgot password flow
5. ✅ Verify OTP email arrives
