# Quick Reference - LegacyVault Setup

## 🚀 Quick Start (5 minutes)

### 1. Update .env
```env
VITE_DATABASE_URL="postgresql://user:password@ep-XXXX.neon.tech/neondb"
VITE_NEON_API_KEY="your_api_key"
VITE_SENDGRID_API_KEY="your_sendgrid_key"
VITE_EMAIL_FROM="noreply@legacyvault.com"
```

### 2. Run Migration
Copy and paste this in Supabase SQL Editor:
[See: supabase/migrations/20260120_neon_database_setup.sql]

### 3. Test It
- Go to `/forgot-password`
- Enter email → OTP in console
- Verify OTP → Set password ✅

---

## 📁 File Locations

| Feature | File | Purpose |
|---------|------|---------|
| OTP Logic | `src/hooks/useOTP.tsx` | Send/verify OTP |
| Password Reset UI | `src/pages/ForgotPasswordNew.tsx` | Multi-step form |
| DB Methods | `src/integrations/database/dbService.ts` | CRUD operations |
| Schema | `supabase/migrations/20260120_neon_database_setup.sql` | Tables & policies |
| Setup Docs | `NEON_SETUP_GUIDE.md` | Detailed instructions |

---

## 🔑 Key Functions

### Using OTP
```typescript
import { useOTP } from '@/hooks/useOTP';

const { sendOTP, verifyOTP, loading, error } = useOTP();

// Send OTP
await sendOTP('user@email.com');

// Verify OTP
await verifyOTP('user@email.com', '123456');
```

### Using Database Service
```typescript
import dbService from '@/integrations/database/dbService';

// Wills
await dbService.getWills(userId);
await dbService.createWill(userId, willData);
await dbService.updateWill(willId, userId, updates);

// Assets
await dbService.getAssets(userId);
await dbService.createAsset(userId, assetData);

// Recipients
await dbService.getRecipients(userId);
await dbService.createRecipient(userId, recipientData);

// Media
await dbService.uploadMedia('bucket', 'path', file);
await dbService.getMediaUrl('bucket', 'path');
```

---

## 🗄️ Database Tables

### otp_tokens
- `id` - UUID
- `email` - Email address
- `otp` - 6-digit code
- `expires_at` - 15 min expiry
- `is_used` - Boolean flag
- `created_at` - Timestamp

### user_profiles
- `id` - User ID (FK to auth.users)
- `email` - Email address
- `full_name` - User name
- `avatar_url` - Profile picture
- `phone` - Phone number

### wills
- `id` - UUID
- `user_id` - FK to auth.users
- `title` - Will title
- `type` - text/audio/video/chat
- `status` - draft/published/executed
- `content` - Will content

### recipients
- `id` - UUID
- `user_id` - FK to auth.users
- `will_id` - FK to wills
- `email` - Recipient email
- `full_name` - Recipient name
- `share_percentage` - Inheritance %

### assets
- `id` - UUID
- `user_id` - FK to auth.users
- `will_id` - FK to wills
- `name` - Asset name
- `type` - Type of asset
- `value` - Asset value
- `location` - Asset location

---

## 🔐 Routes

| Route | Component | Protected | Purpose |
|-------|-----------|-----------|---------|
| `/` | Index | No | Home page |
| `/login` | Login | No | Sign in |
| `/forgot-password` | ForgotPasswordNew | No | Reset password with OTP |
| `/dashboard` | Dashboard | Yes | Main dashboard |
| `/create` | CreateWill | Yes | Create new will |
| `/assets` | AssetManagement | Yes | Manage assets |
| `/recipients` | Recipients | Yes | Manage beneficiaries |

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| OTP not showing | Check browser console (dev mode) |
| DB connection fails | Verify DATABASE_URL in .env |
| OTP expired | Expires after 15 min, resend |
| Email not sent | Configure SendGrid API key |
| Tables not created | Run migration in Supabase SQL |
| Password reset fails | Ensure password ≥ 6 chars |

---

## 📊 Password Reset Flow

```
1. User clicks "Forgot Password"
   ↓
2. Enters email → Supabase sends reset email
   ↓
3. User clicks link in email
   ↓
4. Enters 6-digit OTP from email
   ↓
5. OTP verified ✓
   ↓
6. Enters new password (min 6 chars)
   ↓
7. Password updated ✓
   ↓
8. Redirects to /login
```

---

## 🎯 Environment Variables Checklist

```
☐ VITE_SUPABASE_PROJECT_ID
☐ VITE_SUPABASE_PUBLISHABLE_KEY
☐ VITE_SUPABASE_URL
☐ VITE_DATABASE_URL (Neon)
☐ VITE_NEON_API_KEY
☐ VITE_SENDGRID_API_KEY
☐ VITE_EMAIL_FROM
☐ VITE_OTP_EXPIRY_MINUTES
☐ VITE_OTP_LENGTH
```

---

## 🚀 Commands

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Preview build
npm preview
```

---

## 📌 Important Notes

- OTP expires in **15 minutes** (configurable in `.env`)
- OTP length is **6 digits** (configurable)
- All tables have **RLS enabled** for security
- **Always use HTTPS** in production
- **Never commit .env** to version control
- OTP can only be used **once**
- Users can only access **their own data**

---

**Last Updated**: January 20, 2026
**Version**: 1.0
