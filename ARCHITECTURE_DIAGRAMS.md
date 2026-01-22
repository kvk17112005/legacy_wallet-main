# Architecture & Data Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     LEGACYVAULT APPLICATION                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │            REACT FRONTEND (Vite + TypeScript)            │  │
│  │                                                          │  │
│  │  Pages:                                                  │  │
│  │  ├─ Home/Index                                           │  │
│  │  ├─ Login                                                │  │
│  │  ├─ ForgotPasswordNew (Email → OTP → Password)          │  │
│  │  ├─ Dashboard                                            │  │
│  │  ├─ Create Will (Text/Audio/Video/Chat)                │  │
│  │  ├─ Asset Management                                     │  │
│  │  ├─ Recipients Management                                │  │
│  │  └─ Review & Confirmation                                │  │
│  │                                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│           ↓                                    ↓                  │
│  ┌────────────────────┐      ┌────────────────────────┐         │
│  │  Hooks & Context   │      │  Database Service      │         │
│  │                    │      │                        │         │
│  │ • useAuth          │      │ • dbService.getWills   │         │
│  │ • useOTP           │      │ • dbService.getAssets  │         │
│  │ • useToast         │      │ • dbService.uploadMedia│         │
│  │ • useQuery (RQ)    │      │ • dbService.getRecipient         │
│  └────────────────────┘      └────────────────────────┘         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
         ┌────────────────────────────────────┐
         │  SUPABASE (Authentication Layer)   │
         │                                    │
         │  • Auth Users (Built-in)          │
         │  • JWT Tokens                     │
         │  • Session Management             │
         │  • RLS Policies Enforcement       │
         └────────────────────────────────────┘
                              ↓
    ┌─────────────────────────────────────────────────┐
    │  NEON POSTGRESQL DATABASE (Supabase Backend)    │
    │                                                 │
    │  Tables:                                        │
    │  ├─ otp_tokens (OTP Verification)              │
    │  ├─ user_profiles (User Data)                  │
    │  ├─ wills (Digital Wills)                      │
    │  ├─ recipients (Beneficiaries)                 │
    │  ├─ assets (User Assets)                       │
    │  ├─ media_files (Audio/Video Files)            │
    │  ├─ activity_logs (User Activity)              │
    │  ├─ notifications (User Notifications)         │
    │  ├─ password_reset_tokens (Password Resets)    │
    │  └─ session_history (Login History)            │
    │                                                 │
    │  Security:                                      │
    │  ✓ RLS (Row Level Security)                    │
    │  ✓ FK Constraints                              │
    │  ✓ Indexed Queries                             │
    └─────────────────────────────────────────────────┘
                              ↓
         ┌────────────────────────────────────┐
         │  STORAGE (Supabase Storage)        │
         │                                    │
         │  • Audio Files                     │
         │  • Video Files                     │
         │  • Documents                       │
         └────────────────────────────────────┘
```

---

## Password Reset Flow (Detailed)

```
User clicks "Forgot Password"
        ↓
        ├─→ [Email Input Page]
        │   └─→ User enters email
        │       ↓
        │       Validates email format
        │       ↓
        │       Calls resetPassword(email)
        │       ↓
        │       Supabase Auth sends reset email
        │       ↓
        │       ✓ Email sent, move to OTP page
        │
        ├─→ [OTP Verification Page]
        │   └─→ User checks email inbox
        │       ↓
        │       Receives email with link + OTP hint
        │       ↓
        │       User enters 6-digit OTP
        │       ↓
        │       OTP is validated:
        │       ├─ Database lookup: otp_tokens
        │       ├─ Check: email matches
        │       ├─ Check: otp matches
        │       ├─ Check: expires_at > NOW()
        │       ├─ Check: is_used = false
        │       └─ If all valid: mark as used
        │       ↓
        │       ✓ OTP valid, move to password page
        │
        ├─→ [New Password Page]
        │   └─→ User enters new password
        │       ↓
        │       Validates password (min 6 chars)
        │       ↓
        │       Confirms password matches
        │       ↓
        │       Calls supabase.auth.updateUser()
        │       ↓
        │       ✓ Password updated
        │
        └─→ [Success Page]
            └─→ "Password Updated!"
                ↓
                Redirects to /login
                ↓
                User logs in with new password
```

---

## OTP Verification Logic

```
┌─ User enters 6-digit OTP ─┐
│                           │
└─→ verifyOTP(email, otp)   │
    ↓                       │
    Query Database:         │
    SELECT * FROM          │
      otp_tokens            │
    WHERE                   │
      email = ?             │
      AND otp = ?           │
      AND is_used = false   │
      AND expires_at > NOW()│
    ↓                       │
    ┌─ Record found? ────┬──┘
    │                    │
    YES                  NO
    ↓                    ↓
    Mark as used    Invalid OTP
    ↓               Error message
    Return ✓
```

---

## Database Relationships

```
auth.users (Supabase Built-in)
    │
    ├─→ user_profiles (1:1)
    │   └─→ Profile info, avatar, phone
    │
    ├─→ wills (1:N)
    │   │
    │   ├─→ recipients (1:N)
    │   │   └─ Beneficiaries with share %
    │   │
    │   ├─→ assets (1:N)
    │   │   └─ Properties, bank accounts, etc.
    │   │
    │   └─→ media_files (1:N)
    │       └─ Audio/video recordings
    │
    ├─→ activity_logs (1:N)
    │   └─ User actions tracked
    │
    ├─→ notifications (1:N)
    │   └─ System notifications
    │
    ├─→ password_reset_tokens (1:N)
    │   └─ Password reset records
    │
    └─→ session_history (1:N)
        └─ Login/logout records

otp_tokens (Email-based)
    └─ Used for password reset verification
```

---

## Data Flow: Creating a Will with Assets

```
User Creates Will
        ↓
┌─────────────────────────────────────────┐
│ 1. Will Creation                        │
│                                         │
│ createWill(userId, {                    │
│   title: "My Will",                     │
│   type: "audio",                        │
│   content: "..."                        │
│ })                                      │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ 2. Insert into wills table              │
│                                         │
│ wills {                                 │
│   id: UUID,                             │
│   user_id: auth.uid(),                  │
│   title, type, content,                 │
│   status: "draft",                      │
│   created_at: NOW()                     │
│ }                                       │
│ RLS enforced: auth.uid() = user_id      │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ 3. Add Assets to Will                   │
│                                         │
│ createAsset(userId, {                   │
│   will_id: "...",                       │
│   name: "House",                        │
│   value: 500000                         │
│ })                                      │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ 4. Insert into assets table             │
│                                         │
│ assets {                                │
│   id: UUID,                             │
│   user_id: auth.uid(),                  │
│   will_id: "...",                       │
│   name, type, value,                    │
│   created_at: NOW()                     │
│ }                                       │
│ RLS enforced: auth.uid() = user_id      │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ 5. Log Activity                         │
│                                         │
│ logActivity(userId, "created_will", {   │
│   will_id: "...",                       │
│   title: "My Will"                      │
│ })                                      │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│ 6. Return to Dashboard                  │
│                                         │
│ ✓ Will created                          │
│ ✓ Assets added                          │
│ ✓ Activity logged                       │
└─────────────────────────────────────────┘
```

---

## Authentication State Management

```
┌─ App Starts ──────────────────────┐
│                                   │
└─→ AuthProvider                    │
    ├─→ Listen for auth changes      │
    │                                │
    ├─→ Check existing session       │
    │   supabase.auth.getSession()   │
    │                                │
    ├─→ Set loading = true           │
    │                                │
    └─→ Update context when ready    │
        ├─ user: User | null         │
        ├─ session: Session | null   │
        ├─ loading: false            │
        └─→ Protected routes check   │
            if user exists?          │
            ├─ YES → Allow access    │
            ├─ NO  → Redirect /login │
            └─ LOADING → Show spinner│
```

---

## OTP Flow Sequence

```
Frontend                    Backend                   Database
   │                          │                           │
   ├─ Enter email ────────────→ resetPassword()           │
   │                          ├─ Send reset email         │
   │                          └─ Return success ←─────────┤
   │                                                       │
   ├─ Receives email ────────────────────────────────────→ Check inbox
   │                                                       │
   ├─ Enters OTP ──────────────→ verifyOTP(email, otp)    │
   │                          ├─ Query otp_tokens         │
   │                          │ WHERE email=? AND otp=?  │
   │                          │ AND is_used=false         │
   │                          │ AND expires_at>NOW()      │
   │                          │                           │
   │                          ├─ Check: Valid? ───────────┤
   │                          │                           │
   │                          ├─ YES: UPDATE ────────────→│
   │                          │ is_used=true              │
   │                          │                           │
   │                          └─ Return ✓ ──────────────→ │
   │                                                       │
   ├─ Enter new password ──────→ updateUser()             │
   │                          ├─ Update auth.users        │
   │                          └─ Return success ←─────────┤
   │                                                       │
   └─ Redirect to login ──────→ ✓ Done
```

---

## File Upload Flow (Audio/Video)

```
User uploads Audio/Video
        ↓
┌─────────────────────────────────┐
│ Frontend: File Selection        │
│ onChange event triggered        │
│ File validated (type, size)     │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ uploadMedia(bucket, path, file) │
│                                 │
│ bucket: 'wills'                 │
│ path: 'user-id/will-id/...'     │
│ file: File object               │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Supabase Storage                │
│ ├─ Upload to S3-compatible      │
│ ├─ Generate unique filename     │
│ └─ Return storage path          │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Insert into media_files         │
│                                 │
│ media_files {                   │
│   user_id: auth.uid(),          │
│   will_id: "...",               │
│   file_name: "audio.mp3",       │
│   file_type: "audio/mpeg",      │
│   storage_path: "path/...",     │
│   duration_seconds: 120         │
│ }                               │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ ✓ Media uploaded                │
│ Return public URL               │
│ getMediaUrl(bucket, path)       │
└─────────────────────────────────┘
```

---

## Security Layers

```
┌────────────────────────────────────────┐
│         SECURITY ARCHITECTURE          │
└────────────────────────────────────────┘
           ↓
    ┌─────────────────┐
    │ HTTPS / TLS     │ - Encryption in transit
    └─────────────────┘
           ↓
    ┌─────────────────┐
    │ JWT Tokens      │ - Authentication
    └─────────────────┘
           ↓
    ┌─────────────────┐
    │ RLS Policies    │ - Row Level Security
    └─────────────────┘
           ↓
    ┌─────────────────┐
    │ FK Constraints  │ - Data Integrity
    └─────────────────┘
           ↓
    ┌─────────────────┐
    │ Indexes         │ - Query Performance
    └─────────────────┘
```

---

## Component Hierarchy

```
App
├─ QueryClientProvider (React Query)
├─ AuthProvider (Auth Context)
├─ TooltipProvider
├─ Toaster (Notifications)
├─ BrowserRouter
│  └─ Routes
│     ├─ / (Index)
│     ├─ /login (Login)
│     ├─ /forgot-password (ForgotPasswordNew)
│     ├─ /dashboard (Protected → Dashboard)
│     ├─ /create (Protected → CreateWill)
│     ├─ /create/audio (Protected → CreateAudioWill)
│     ├─ /create/video (Protected → CreateVideoWill)
│     ├─ /create/chat (Protected → CreateChatWill)
│     ├─ /assets (Protected → AssetManagement)
│     ├─ /recipients (Protected → Recipients)
│     ├─ /review (Protected → ReviewWill)
│     ├─ /confirmation (Protected → Confirmation)
│     └─ * (NotFound)
```

---

**Last Updated**: January 20, 2026
**Version**: 1.0
