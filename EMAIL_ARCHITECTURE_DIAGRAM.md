# Email OTP System - Architecture Diagram

## System Components

```
┌─────────────────────────────────────────────────────────────────────┐
│                     LEGACY VAULT APPLICATION                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │           FRONTEND (React + TypeScript)                      │  │
│  │                                                              │  │
│  │  ┌──────────────────┐        ┌──────────────────┐          │  │
│  │  │ Login Page       │        │ Forgot Password  │          │  │
│  │  │                  │        │ Page (NEW)       │          │  │
│  │  │ "Forgot Pwd?" ──────────→ │                  │          │  │
│  │  └──────────────────┘        └────┬─────────────┘          │  │
│  │                                    │                        │  │
│  │                    ┌───────────────▼──────────────┐         │  │
│  │                    │ ForgotPasswordNew.tsx       │         │  │
│  │                    │ (UPDATED - Email sending)   │         │  │
│  │                    └───────────┬──────────────────┘         │  │
│  │                                │                            │  │
│  └────────────────────────────────┼────────────────────────────┘  │
│                                   │                                │
│  ┌────────────────────────────────▼────────────────────────────┐  │
│  │           HOOKS & SERVICES (TypeScript)                    │  │
│  │                                                             │  │
│  │  ┌──────────────────────┐      ┌─────────────────────────┐ │  │
│  │  │ useOTP.tsx           │      │ emailService.ts (NEW)   │ │  │
│  │  │ (UPDATED)            │      │                         │ │  │
│  │  │                      │      │ ✓ sendOTPEmail()       │ │  │
│  │  │ ✓ sendOTP()  ─────────────→ ✓ sendPasswordReset      │ │  │
│  │  │ ✓ verifyOTP()         │      │   Confirmation()       │ │  │
│  │  └──────────────────────┘      └────────────┬────────────┘ │  │
│  │                                             │                │  │
│  └─────────────────────────────────────────────┼────────────────┘  │
│                                                │                    │
│  ┌─────────────────────────────────────────────▼────────────────┐  │
│  │        DATABASES (Neon PostgreSQL & Supabase)               │  │
│  │                                                             │  │
│  │  ┌──────────────────┐      ┌──────────────────┐            │  │
│  │  │ otp_tokens       │      │ auth.users       │            │  │
│  │  │ (Neon DB)        │      │ (Supabase Auth)  │            │  │
│  │  │                  │      │                  │            │  │
│  │  │ • email          │      │ • email          │            │  │
│  │  │ • otp            │      │ • encrypted_pw   │            │  │
│  │  │ • expires_at     │      │ • created_at     │            │  │
│  │  │ • is_used        │      │ • updated_at     │            │  │
│  │  └──────────────────┘      └──────────────────┘            │  │
│  │                                                             │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                    │
└────────────────────────────────┬─────────────────────────────────┘
                                 │
                                 │ sendOTPEmail()
                                 │ (async HTTP POST)
                                 ▼
                    ┌─────────────────────────┐
                    │   SENDGRID API          │
                    │   (Email Service)       │
                    │                         │
                    │ https://api.sendgrid    │
                    │ /v3/mail/send           │
                    └────────────┬────────────┘
                                 │
                ┌────────────────┼────────────────┐
                ▼                                 ▼
        ┌──────────────┐                 ┌──────────────┐
        │ OTP Email    │                 │ Confirmation │
        │              │                 │ Email        │
        │ Subject:     │                 │              │
        │ "Your Legacy │                 │ Subject:     │
        │ Vault Reset" │                 │ "Password    │
        │              │                 │ Updated"     │
        │ Body:        │                 │              │
        │ • 6-digit OTP│                 │ Body:        │
        │ • 15-min exp │                 │ • Confirmed  │
        │ • Security   │                 │ • Timestamp  │
        │   message    │                 │ • Login link │
        └──────┬───────┘                 └──────┬───────┘
               │                                 │
               ▼                                 ▼
        ┌──────────────┐                 ┌──────────────┐
        │ User's Email │                 │ User's Email │
        │ Inbox        │                 │ Inbox        │
        │              │                 │              │
        │ ✓ Received   │                 │ ✓ Received   │
        │   (in sec)   │                 │   (in sec)   │
        └──────────────┘                 └──────────────┘
```

---

## Data Flow - Password Reset Journey

```
STEP 1: REQUEST OTP
═══════════════════════════════════════════════════════════

User Action: Click "Forgot Password?" → Enter email → Click "Send OTP"
                                               │
                                               ▼
                         ForgotPasswordNew.tsx (step='email')
                                               │
                                               ▼
                              useOTP.sendOTP(email)
                                               │
                        ┌──────────────────────┼──────────────────────┐
                        ▼                      ▼                      ▼
                  Generate OTP         Store in Database      Call Email Service
                  (123456)          (otp_tokens table)    (sendOTPEmail)
                                                                    │
                                                                    ▼
                                          emailService.sendOTPEmail()
                                                    │
                                        ┌───────────┴───────────┐
                                        ▼                       ▼
                                    Demo Mode              Production
                                  (log to             (SendGrid API)
                                   console)                   │
                                                              ▼
                                                    ✅ Email sent via
                                                       SendGrid
                                                              │
                                                              ▼
                                                    Email arrives in
                                                    user's inbox



STEP 2: VERIFY OTP
═══════════════════════════════════════════════════════════

User Action: Copy OTP from email → Enter OTP → Click "Verify OTP"
                                               │
                                               ▼
                         ForgotPasswordNew.tsx (step='otp')
                                               │
                                               ▼
                              useOTP.verifyOTP(email, otp)
                                               │
                    ┌──────────────────────────┴──────────────────────────┐
                    ▼                                                     ▼
            Query otp_tokens table                    Check:
            WHERE email = ?                    • email matches ✓
            AND otp = ?                        • otp matches ✓
            AND is_used = false                • not expired ✓
                    │                          • not already used ✓
                    ▼
        Valid OTP found in DB
                    │
                    ▼
        Mark OTP as used (is_used=true)
                    │
                    ▼
        Return: {success: true}
                    │
                    ▼
        Show password reset screen



STEP 3: RESET PASSWORD
═══════════════════════════════════════════════════════════

User Action: Enter new password → Enter again → Click "Reset Password"
                                               │
                                               ▼
                         ForgotPasswordNew.tsx (step='password')
                                               │
                                               ▼
                              Validate passwords
                         (length ≥ 6, must match)
                                               │
                                               ▼
                          handlePasswordSubmit()
                                               │
                    ┌──────────────────────────┴──────────────────────────┐
                    ▼                                                     ▼
        supabase.auth.updateUser()          sendPasswordResetConfirmation()
        ({password: newPassword})                        │
                    │                                   ▼
                    ▼                         emailService.sendPasswordReset
        ✅ Password updated                  Confirmation()
           in Supabase Auth                            │
                    │                                   ▼
                    │                         ✅ Confirmation email
                    │                            sent via SendGrid
                    │                                   │
                    │                                   ▼
                    │                         Email arrives in inbox
                    │
                    ▼
        Set step='success'
                    │
                    ▼
        Show success screen with:
        • Checkmark icon
        • "Password Updated!"
        • Link to login page



STEP 4: LOGIN WITH NEW PASSWORD
═══════════════════════════════════════════════════════════

User Action: Check inbox for confirmation ✓ → Click "Go to Sign In"
                                               │
                                               ▼
                              Login page
                                               │
                    ┌──────────────────────────┴──────────────────────┐
                    ▼                                                 ▼
            Enter email                                    Enter new password
                    │                                                 │
                    └──────────────────┬──────────────────────────────┘
                                       ▼
                         supabase.auth.signIn()
                                       │
                                       ▼
                         ✅ Login successful
                                       │
                                       ▼
                         Redirect to Dashboard
```

---

## Email Service Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│        emailService.ts (New Email Service Layer)                │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Configuration (from .env)                               │  │
│  │                                                          │  │
│  │ SENDGRID_API_KEY = import.meta.env.VITE_SENDGRID_API_KEY│  │
│  │ EMAIL_FROM = noreply@legacyvault.com                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Function 1: sendOTPEmail(email, otp)                    │  │
│  │                                                          │  │
│  │ Purpose: Send password reset OTP                        │  │
│  │                                                          │  │
│  │ Flow:                                                   │  │
│  │  1. Check if SendGrid API key configured               │  │
│  │  2. If no → Log to console (DEMO MODE)                │  │
│  │  3. If yes → Format HTML email with OTP                │  │
│  │  4. Call SendGrid API via axios                        │  │
│  │  5. Return {success: true} or {success: false, error}  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Function 2: sendPasswordResetConfirmation(email)        │  │
│  │                                                          │  │
│  │ Purpose: Send confirmation after password change       │  │
│  │                                                          │  │
│  │ Flow:                                                   │  │
│  │  1. Check if SendGrid API key configured               │  │
│  │  2. If no → Log to console (DEMO MODE)                │  │
│  │  3. If yes → Format HTML confirmation email            │  │
│  │  4. Call SendGrid API via axios                        │  │
│  │  5. Return {success: true} or {success: false, error}  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Function 3: sendEmail(options) [Internal]               │  │
│  │                                                          │  │
│  │ Purpose: Generic email sender using SendGrid            │  │
│  │                                                          │  │
│  │ Parameters:                                             │  │
│  │  • to: recipient email                                 │  │
│  │  • subject: email subject                              │  │
│  │  • html: HTML body                                     │  │
│  │  • text: plain text (optional)                         │  │
│  │                                                          │  │
│  │ API Call:                                               │  │
│  │  POST https://api.sendgrid.com/v3/mail/send           │  │
│  │  Header: Authorization: Bearer {API_KEY}               │  │
│  │  Body: {personalizations, from, subject, content}      │  │
│  │                                                          │  │
│  │ Returns: {success: boolean, error?: string}            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## Integration Points

```
┌───────────────────────────────────────────────────────────────┐
│          How Email Service Integrates                        │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ForgotPasswordNew.tsx ──────────┐                           │
│  (Password reset UI)             │                           │
│                                  ▼                           │
│                        useOTP.tsx                            │
│                        (OTP logic)                           │
│                                  │                           │
│                ┌─────────────────┴─────────────────┐         │
│                │                                   │         │
│                ▼                                   ▼         │
│         sendOTP()              verifyOTP()                   │
│         (Generate & store)     (Validate OTP)               │
│                │                                   │         │
│                ▼                                   ▼         │
│         (calls) ──────────────────────────────────────────┐  │
│                                                          │  │
│                                                          ▼  │
│                                                emailService.ts
│                                                (Email sending)
│                                                          │  │
│                ┌─────────────────────────────────────────┘  │
│                │                                            │
│  ForgotPasswordNew.tsx ────────────────────────────────────→ │
│  (After password update)                                    │
│                │                                            │
│                ▼                                            │
│  sendPasswordResetConfirmation()                            │
│  (Confirmation email)                                       │
│                │                                            │
│                ▼                                            │
│         emailService.ts                                     │
│         (Email sending)                                     │
│                                                             │
└───────────────────────────────────────────────────────────────┘
```

---

## Configuration & Environment

```
.env File Configuration
═════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────┐
│ VITE_SENDGRID_API_KEY = "SG.your_actual_key_here"          │
│ VITE_EMAIL_FROM = "noreply@legacyvault.com"                │
│ VITE_OTP_EXPIRY_MINUTES = 15                               │
│ VITE_OTP_LENGTH = 6                                        │
└─────────────────────────────────────────────────────────────┘

        │
        ▼

Runtime Configuration
═════════════════════════════════════════════════════════════

emailService.ts
     │
     ├─ SENDGRID_API_KEY
     │  (used for API authentication)
     │
     ├─ EMAIL_FROM
     │  (used in email "From" header)
     │
     ▼
(Check if API key configured)
     │
     ├─ Yes → Use SendGrid API
     │        └─ Send real emails
     │
     └─ No → Demo Mode
            └─ Log to console
```

---

## Error Handling Flow

```
┌────────────────────────────────────────────────────────────┐
│              Error Handling & Recovery                    │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  sendOTPEmail() or sendPasswordResetConfirmation()       │
│         │                                                 │
│         ├─ API Key not configured?                       │
│         │  └─ Log to console (DEMO MODE) ✓              │
│         │                                                 │
│         ├─ SendGrid API call fails?                      │
│         │  ├─ Return {success: false, error: message}   │
│         │  └─ useOTP logs error                         │
│         │                                                 │
│         ├─ Network error?                                │
│         │  ├─ axios catch block triggers                │
│         │  └─ Return error response                     │
│         │                                                 │
│         ├─ Invalid email format?                         │
│         │  ├─ SendGrid validates                        │
│         │  └─ Return API error                          │
│         │                                                 │
│         └─ Success ✓                                     │
│            └─ Return {success: true}                    │
│                                                            │
│  User receives toast notification                         │
│  ├─ Success: "OTP sent to your email"                   │
│  ├─ Error: "Failed to send OTP email"                   │
│  │                                                        │
│  └─ Flow continues with retry option                    │
│     (can click "Send OTP" again)                         │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## Timeline - Complete User Journey

```
T=0s   User at login page
       │
       └─→ Clicks "Forgot Password?"
           
T=1s   Forgot password page loads
       │
       └─→ User enters email: user@email.com
           
T=3s   User clicks "Send OTP"
       │
       ├─→ useOTP.sendOTP() called
       ├─→ OTP generated: 123456
       ├─→ Stored in database
       └─→ sendOTPEmail() called
           
T=4s   emailService.sendOTPEmail()
       │
       ├─→ Check API key ✓
       ├─→ Format HTML email
       └─→ Call SendGrid API
       
T=5s   SendGrid API processes
       │
       └─→ Email queued for delivery
       
T=6s   Webpage shows: "OTP sent to your email"
       
T=7s   Email arrives in inbox
       │
       └─→ User sees "Your Legacy Vault Password Reset Code"
       
T=10s  User copies OTP from email: 123456
       │
       └─→ Enters on webpage
       
T=12s  User clicks "Verify OTP"
       │
       ├─→ useOTP.verifyOTP() called
       ├─→ Database query (check otp_tokens)
       ├─→ OTP valid ✓
       └─→ Mark as used, show password screen
       
T=15s  User enters new password
       │
       └─→ Enters password confirm
       
T=18s  User clicks "Reset Password"
       │
       ├─→ handlePasswordSubmit() called
       ├─→ Password updated in Supabase Auth
       └─→ sendPasswordResetConfirmation() called
       
T=19s  emailService sends confirmation email
       │
       ├─→ Call SendGrid API
       └─→ Email queued
       
T=20s  Webpage shows success screen
       │
       ├─→ Green checkmark ✓
       ├─→ "Password Updated!"
       └─→ Link to "Go to Sign In"
       
T=22s  Confirmation email arrives
       │
       └─→ User sees "Your Password Has Been Updated"
       
T=25s  User clicks "Go to Sign In"
       
T=26s  Login page loads
       │
       ├─→ User enters email
       ├─→ User enters new password
       └─→ Clicks "Sign In"
       
T=27s  Login successful ✓
       │
       └─→ Redirect to Dashboard
       
T=28s  COMPLETE ✓
       Password reset successful!
```

---

## Summary

✅ **Complete Email OTP System Implemented**

Components:
- emailService.ts (NEW) - Email delivery via SendGrid
- useOTP.tsx (UPDATED) - Integrated email sending
- ForgotPasswordNew.tsx (UPDATED) - Confirmation email

Flow:
1. User requests OTP → emailService sends OTP email
2. User verifies OTP → shows password reset screen
3. User resets password → emailService sends confirmation
4. User receives confirmation email ✓
5. User can login with new password ✓

Status: ✅ READY FOR USE (pending SendGrid API key configuration)
