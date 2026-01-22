# LegacyVault - Setup Guide

## 🚀 Getting Started with Neon Database & OTP

This guide will help you set up the complete authentication system with Neon database and OTP verification.

---

## 1. Environment Setup

### Create `.env` file in the root directory:

```bash
# Supabase Configuration
VITE_SUPABASE_PROJECT_ID="your_project_id"
VITE_SUPABASE_PUBLISHABLE_KEY="your_anon_key"
VITE_SUPABASE_URL="https://your-project.supabase.co"

# Neon Database (PostgreSQL)
VITE_DATABASE_URL="postgresql://username:password@ep-XXXX.neon.tech/neondb"
VITE_NEON_API_KEY="your_neon_api_key"

# Email Configuration (for sending OTP and reset links)
VITE_SENDGRID_API_KEY="your_sendgrid_api_key"
VITE_EMAIL_FROM="noreply@legacyvault.com"

# OTP Settings
VITE_OTP_EXPIRY_MINUTES=15
VITE_OTP_LENGTH=6
```

---

## 2. Neon Database Setup

### Step 1: Create a Neon Project

1. Go to [Neon Console](https://console.neon.tech)
2. Create a new project
3. Copy your connection string: `postgresql://user:password@ep-XXXX.neon.tech/neondb`
4. Add it to `.env` as `VITE_DATABASE_URL`

### Step 2: Run Migrations

The migration file `supabase/migrations/20260120_neon_database_setup.sql` creates all necessary tables:

- **otp_tokens** - For OTP verification
- **user_profiles** - User information
- **wills** - Digital wills (text, audio, video, chat)
- **recipients** - Will beneficiaries
- **assets** - User assets and properties
- **media_files** - Audio/video content
- **activity_logs** - User activity tracking
- **notifications** - User notifications
- **password_reset_tokens** - Password reset tokens
- **session_history** - Login/logout tracking

To apply migrations in Supabase:
1. Go to SQL Editor in Supabase dashboard
2. Copy and paste the SQL from `supabase/migrations/20260120_neon_database_setup.sql`
3. Execute the query

---

## 3. OTP Verification System

### How OTP Flow Works:

1. **User enters email** → OTP generated (6 digits)
2. **OTP sent to email** → Valid for 15 minutes
3. **User enters OTP** → System verifies and marks as used
4. **User sets new password** → Password updated securely

### Key Files:

- `src/hooks/useOTP.tsx` - OTP hook for send/verify logic
- `src/pages/ForgotPasswordNew.tsx` - Multi-step forgot password flow
- Database table: `otp_tokens`

---

## 4. Password Reset Flow

### Updated Process:

1. ✅ **Email Submission** → User enters email
2. ✅ **Email Link Sent** → Supabase sends reset link (standard)
3. ✅ **OTP Verification** → User verifies OTP from email
4. ✅ **New Password** → User enters new password
5. ✅ **Success** → Password updated, redirects to login

---

## 5. Update Routes

Replace the old forgot password page with the new one in `src/App.tsx`:

```tsx
// OLD (in src/App.tsx)
import ForgotPassword from "./pages/ForgotPassword";
<Route path="/forgot-password" element={<ForgotPassword />} />

// NEW
import ForgotPasswordNew from "./pages/ForgotPasswordNew";
<Route path="/forgot-password" element={<ForgotPasswordNew />} />
```

---

## 6. SendGrid Email Configuration (Optional)

### For sending emails programmatically:

1. Sign up at [SendGrid](https://sendgrid.com)
2. Create an API key
3. Add to `.env`: `VITE_SENDGRID_API_KEY=your_key`

### Email Template for OTP:

Create in `src/services/emailService.ts`:

```typescript
import sgMail from '@sendgrid/mail';

export const sendOTPEmail = async (email: string, otp: string) => {
  sgMail.setApiKey(import.meta.env.VITE_SENDGRID_API_KEY);
  
  await sgMail.send({
    to: email,
    from: import.meta.env.VITE_EMAIL_FROM,
    subject: 'Your LegacyVault Password Reset Code',
    html: `
      <h2>Password Reset Code</h2>
      <p>Your OTP code is: <strong>${otp}</strong></p>
      <p>This code will expire in 15 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `,
  });
};
```

---

## 7. Database Service

Use `src/integrations/database/dbService.ts` for database operations:

```typescript
import dbService from '@/integrations/database/dbService';

// Get user's wills
const { data: wills, error } = await dbService.getWills(userId);

// Create new asset
const { data: asset, error } = await dbService.createAsset(userId, {
  name: 'House',
  type: 'Property',
  value: 500000,
});

// Upload audio/video
const { data, error } = await dbService.uploadMedia('wills', 'path/to/file', file);
```

---

## 8. Testing the System

### Test OTP Flow:

1. Navigate to `/forgot-password`
2. Enter your email
3. Check console logs (OTP will be logged in dev mode)
4. Enter the 6-digit OTP
5. Set a new password

### Database Testing:

Check tables in Supabase SQL Editor:
```sql
SELECT * FROM otp_tokens;
SELECT * FROM user_profiles;
SELECT * FROM wills;
```

---

## 9. Running the App

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 10. Troubleshooting

| Issue | Solution |
|-------|----------|
| OTP not received | Check SENDGRID_API_KEY is set and email service is configured |
| Database connection fails | Verify VITE_DATABASE_URL is correct |
| OTP expired | OTP expires after 15 minutes, request a new one |
| Password update fails | Ensure new password is at least 6 characters |
| Email not sending | Check SendGrid API key and sender email in .env |

---

## 11. Security Best Practices

✅ **Always use HTTPS** in production
✅ **Never commit .env** to version control
✅ **Rotate API keys** regularly
✅ **Use strong passwords** (min 8 characters recommended)
✅ **Enable RLS** on all tables (already configured in migration)
✅ **Implement rate limiting** for OTP attempts
✅ **Monitor activity logs** for suspicious activities

---

## 12. What's Next?

- [ ] Integrate email service for OTP delivery
- [ ] Add rate limiting for login attempts
- [ ] Set up backup and recovery procedures
- [ ] Implement beneficiary notification system
- [ ] Add analytics and reporting
- [ ] Set up automated testing
- [ ] Configure CI/CD pipeline

---

**Questions?** Check the [Supabase Docs](https://supabase.com/docs) or [Neon Docs](https://neon.tech/docs)
