# System Architecture & Flow Diagrams

## Overall System Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                           INTERNET                                 │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────────────┐      ┌──────────────────────────────┐  │
│  │   REACT FRONTEND     │      │   SUPABASE CLOUD             │  │
│  │   (Browser)          │◄────►│   (Auth Service)             │  │
│  │                      │      │                              │  │
│  │ http://localhost:5173│      │ https://your-project.        │  │
│  │                      │      │ supabase.co                  │  │
│  │ - Sign up/Login      │      │                              │  │
│  │ - Dashboard          │      │ - Authentication             │  │
│  │ - Create Will        │      │ - User Management            │  │
│  │ - View Assets        │      │ - Email                      │  │
│  │ - Manage Recipients  │      │ - OTP                        │  │
│  └────────┬─────────────┘      └──────────────────────────────┘  │
│           │                                                        │
│           │ fetch('/api/sync...')                                 │
│           │                                                        │
│           ▼                                                        │
│  ┌──────────────────────────────────┐                             │
│  │   EXPRESS API SERVER             │                             │
│  │   (Node.js Backend)              │                             │
│  │                                  │                             │
│  │   localhost:3001                 │                             │
│  │                                  │                             │
│  │   - POST /api/sync-user-to-neon  │                             │
│  │   - GET /api/verify-neon-user    │                             │
│  │   - GET /health                  │                             │
│  └────────────┬─────────────────────┘                             │
│               │                                                    │
│               │ pg.Client                                          │
│               │ (Direct connection)                               │
│               ▼                                                    │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────────────┐      ┌──────────────────────────────┐  │
│  │ SUPABASE PostgreSQL  │      │   NEON PostgreSQL             │  │
│  │   (Auth Database)    │      │   (App Database)              │  │
│  │                      │      │                               │  │
│  │ ┌─ auth.users        │      │ ┌─ user_profiles             │  │
│  │ │  id, email,        │      │ │  id, email, full_name       │  │
│  │ │  password_hash     │      │ │  created_at, updated_at     │  │
│  │ │                    │      │ │                             │  │
│  │ └─ user_profiles     │      │ ├─ wills                      │  │
│  │    (via trigger)     │      │ │  id, user_id, title         │  │
│  │                      │      │ │  description, type           │  │
│  │ ┌─ otp_tokens        │      │ │                             │  │
│  │ │  code, expires_at  │      │ ├─ recipients                 │  │
│  │ │  used              │      │ │  id, will_id, name          │  │
│  │ │                    │      │ │  email, phone, share        │  │
│  │ └─ password_reset    │      │ │                             │  │
│  │    tokens           │      │ ├─ assets                      │  │
│  │                      │      │ │  id, will_id, type          │  │
│  │                      │      │ │  name, value, description   │  │
│  │                      │      │ │                             │  │
│  │                      │      │ ├─ media_files                │  │
│  │                      │      │ │  id, asset_id, file_type    │  │
│  │                      │      │ │  url, file_size             │  │
│  │                      │      │ │                             │  │
│  │                      │      │ └─ ... (6 more tables)        │  │
│  └──────────────────────┘      └──────────────────────────────┘  │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## User Sign Up Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ USER INTERACTION                                                 │
└─────────────────────────────────────────────────────────────────┘

  1. User fills form
     Email: user@example.com
     Password: Secure123!
     Full Name: John Doe
     
     ▼
     
  2. Clicks "Sign Up" button
     
     ▼
     
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (React/Vite)                                            │
└─────────────────────────────────────────────────────────────────┘

  3. useAuth hook calls:
     supabase.auth.signUp({
       email: "user@example.com",
       password: "Secure123!"
     })
     
     ▼
     
┌─────────────────────────────────────────────────────────────────┐
│ SUPABASE AUTH                                                    │
└─────────────────────────────────────────────────────────────────┘

  4. ✅ Auth successful!
     Returns: {
       user: {
         id: "123e4567-e89b-12d3-a456-426614174000",
         email: "user@example.com"
       },
       session: {...}
     }
     
     ▼
     
  5. Supabase automatically:
     - Inserts into auth.users
     - Triggers auth_sync_trigger
     - Inserts into user_profiles (Supabase side)
     
     ▼
     
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (neonSyncService)                                       │
└─────────────────────────────────────────────────────────────────┘

  6. Frontend calls:
     neonSyncService.syncOnSignup(
       userId,
       email,
       fullName
     )
     
     ▼
     
  7. Service calls:
     fetch('http://localhost:3001/api/sync-user-to-neon', {
       method: 'POST',
       body: JSON.stringify({
         userId: "123e4567-e89b-12d3-a456-426614174000",
         email: "user@example.com",
         fullName: "John Doe"
       })
     })
     
     ▼
     
┌─────────────────────────────────────────────────────────────────┐
│ API SERVER (Express on localhost:3001)                          │
└─────────────────────────────────────────────────────────────────┘

  8. POST /api/sync-user-to-neon
     
     ▼
     
  9. API Server:
     - Validates request
     - Connects to Neon PostgreSQL
     - Executes INSERT query:
       INSERT INTO user_profiles (id, email, full_name)
       VALUES (...)
       ON CONFLICT (id) DO UPDATE SET ...
     
     ▼
     
  10. ✅ Success! Returns:
      {
        "success": true,
        "message": "User synced to Neon",
        "user": {...}
      }
     
     ▼
     
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (Browser)                                               │
└─────────────────────────────────────────────────────────────────┘

  11. Frontend receives response
      
      ▼
      
  12. Console logs:
      ✅ User synced to Neon: user@example.com
      
      ▼
      
  13. Dashboard displays
      "Welcome, John Doe!"

┌─────────────────────────────────────────────────────────────────┐
│ FINAL STATE                                                      │
└─────────────────────────────────────────────────────────────────┘

SUPABASE DATABASE:
  ✅ auth.users: { id, email, password_hash, ... }
  ✅ user_profiles: { id, email, full_name, ... }

NEON DATABASE:
  ✅ user_profiles: { id, email, full_name, ... }

USER:
  ✅ Logged in
  ✅ Can start creating wills
  ✅ Data synced to Neon
```

---

## Data Sync Points

```
┌─────────────────────────────────────────────────────────────────┐
│ SIGN UP                                                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  User → Supabase Auth (1)                                       │
│           ├─ auth.users ✅                                      │
│           ├─ Trigger fires (2)                                  │
│           │   └─ user_profiles (Supabase) ✅                    │
│           │                                                     │
│           └─ neonSyncService.syncOnSignup() (3)                 │
│               └─ API Server (4)                                 │
│                   └─ user_profiles (Neon) ✅                    │
│                                                                 │
│  Sync Points:                                                   │
│  1️⃣ Browser → Supabase                                          │
│  2️⃣ Supabase Trigger → Supabase                                 │
│  3️⃣ Browser → API Server                                        │
│  4️⃣ API Server → Neon                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ LOGIN                                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  User → Supabase Auth (1)                                       │
│           ├─ auth.users lookup ✅                               │
│           │                                                     │
│           └─ neonSyncService.syncOnLogin() (2)                  │
│               └─ API Server (3)                                 │
│                   └─ UPDATE user_profiles (Neon) ✅             │
│                                                                 │
│  Sync Points:                                                   │
│  1️⃣ Browser → Supabase Auth                                     │
│  2️⃣ Browser → API Server                                        │
│  3️⃣ API Server → Neon (UPDATE)                                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ CREATE WILL                                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  User → Frontend (1)                                            │
│          ├─ dbService.createWill() (2)                          │
│          │   └─ API → Neon                                      │
│          │       └─ wills table ✅                              │
│          │                                                      │
│          └─ Returns created will ✅                             │
│                                                                 │
│  Sync Points:                                                   │
│  1️⃣ User fills form                                             │
│  2️⃣ Frontend calls dbService                                    │
│  3️⃣ API writes to Neon                                          │
│  4️⃣ UI shows created will                                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request/Response Flow

```
┌──────────────────────────────────┐
│ Browser Request                  │
│                                  │
│ fetch('/api/sync-user-to-neon',  │
│ {                                │
│   method: 'POST',                │
│   headers: {                     │
│     'Content-Type':              │
│       'application/json'         │
│   },                             │
│   body: JSON.stringify({         │
│     userId: "uuid",              │
│     email: "user@example.com",   │
│     fullName: "John Doe"         │
│   })                             │
│ })                               │
└────────────┬─────────────────────┘
             │
             │ HTTP POST
             ▼
┌──────────────────────────────────┐
│ API Server                       │
│ (api-server.ts)                  │
│                                  │
│ POST /api/sync-user-to-neon      │
│ {                                │
│   userId: "uuid",                │
│   email: "user@example.com",     │
│   fullName: "John Doe"           │
│ }                                │
│                                  │
│ ✅ Validate input                │
│ ✅ Connect to Neon               │
│ ✅ Execute INSERT                │
│ ✅ Handle conflict (if exists)   │
│ ✅ Return result                 │
└────────────┬─────────────────────┘
             │
             │ Database operation
             ▼
┌──────────────────────────────────┐
│ Neon PostgreSQL                  │
│                                  │
│ INSERT INTO user_profiles        │
│ (id, email, full_name,           │
│  created_at, updated_at)         │
│ VALUES                           │
│ ($1, $2, $3, NOW(), NOW())       │
│ ON CONFLICT (id)                 │
│ DO UPDATE SET email = ...        │
│                                  │
│ ✅ Row inserted/updated          │
└────────────┬─────────────────────┘
             │
             │ HTTP Response (200)
             ▼
┌──────────────────────────────────┐
│ Browser Response                 │
│                                  │
│ {                                │
│   "success": true,               │
│   "message": "User synced",      │
│   "user": {                      │
│     "id": "uuid",                │
│     "email": "user@example.com", │
│     "full_name": "John Doe",     │
│     "created_at": "2025-01-...", │
│     "updated_at": "2025-01-..."  │
│   }                              │
│ }                                │
│                                  │
│ ✅ Parsed as JSON                │
│ ✅ Console logs success          │
│ ✅ User can continue             │
└──────────────────────────────────┘
```

---

## Error Handling Flow

```
┌─────────────────────────────┐
│ Request Sent                │
└────────────┬────────────────┘
             │
             ▼
        ┌─────────────┐
        │ Validation? │
        └─┬───────────┘
          │ Yes (missing userId/email)
          ▼
        ┌──────────────────────┐
        │ Return 400 error     │
        │ "Required field X"   │
        └──────────────────────┘

        │ Valid ✓
        ▼
    ┌─────────────────┐
    │ Connect to DB?  │
    └─┬───────────────┘
      │ Connection failed
      ▼
    ┌──────────────────────────────┐
    │ Return 500 error             │
    │ "Failed to connect to Neon"  │
    └──────────────────────────────┘

      │ Connected ✓
      ▼
    ┌────────────────────┐
    │ Execute INSERT?    │
    └─┬──────────────────┘
      │ Query error
      ▼
    ┌──────────────────────────────┐
    │ Return 500 error             │
    │ "Insert failed: ..."         │
    └──────────────────────────────┘

      │ Success ✓
      ▼
    ┌──────────────────────────────┐
    │ Return 200 OK                │
    │ {                            │
    │   "success": true,           │
    │   "message": "...",          │
    │   "user": {...}              │
    │ }                            │
    └──────────────────────────────┘
```

---

## Database Schema Relationship

```
┌─────────────────────────────────────────────────────────────┐
│ SUPABASE PostgreSQL                                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  auth.users (System table)                                 │
│  ├─ id (UUID)                                              │
│  ├─ email                                                  │
│  ├─ encrypted_password                                     │
│  └─ ...                                                    │
│      │                                                     │
│      │ FK reference                                        │
│      ▼                                                     │
│  user_profiles (Application)                              │
│  ├─ id (UUID) ← auth.users.id                             │
│  ├─ email                                                 │
│  ├─ full_name                                             │
│  ├─ created_at                                            │
│  └─ updated_at                                            │
│      │                                                     │
│      │ Synced to Neon                                      │
│      └──────────────────────────┐                          │
│                                 │                          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ NEON PostgreSQL                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  user_profiles (Mirror from Supabase)                      │
│  ├─ id (UUID) (PK)                                         │
│  ├─ email                                                  │
│  ├─ full_name                                             │
│  ├─ created_at                                            │
│  └─ updated_at                                            │
│      │                                                     │
│      ├─ FK → wills.user_id                                │
│      ├─ FK → recipients.user_id (via will)               │
│      └─ FK → assets.user_id (via will)                   │
│           │                                                │
│           ▼                                                │
│  wills                                                     │
│  ├─ id (UUID) (PK)                                         │
│  ├─ user_id (FK → user_profiles)                         │
│  ├─ title                                                 │
│  ├─ description                                           │
│  ├─ type (text/audio/video)                              │
│  └─ ...                                                   │
│      │                                                     │
│      ├─ 1:N → recipients                                  │
│      └─ 1:N → assets                                      │
│                                                             │
│  recipients                                                │
│  ├─ id (UUID)                                             │
│  ├─ will_id (FK → wills)                                 │
│  ├─ name                                                  │
│  ├─ email                                                 │
│  └─ ...                                                   │
│                                                             │
│  assets                                                    │
│  ├─ id (UUID)                                             │
│  ├─ will_id (FK → wills)                                 │
│  ├─ type (real_estate/vehicle/etc)                       │
│  ├─ name                                                  │
│  ├─ value                                                 │
│  └─ ...                                                   │
│      │                                                     │
│      └─ 1:N → media_files                                 │
│                                                             │
│  media_files                                               │
│  ├─ id (UUID)                                             │
│  ├─ asset_id (FK → assets)                               │
│  ├─ file_type (audio/video/image)                        │
│  ├─ url                                                   │
│  └─ ...                                                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Interaction Diagram

```
┌────────────────────────────────────────────────────────┐
│ React Components                                       │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌──────────────────┐                                  │
│  │ App.tsx          │ (Router)                         │
│  │ - ProtectedRoute │                                  │
│  └────────┬─────────┘                                  │
│           │                                            │
│           ├─→ Login.tsx                                │
│           ├─→ Dashboard.tsx                            │
│           ├─→ CreateWill.tsx                           │
│           ├─→ Recipients.tsx                           │
│           ├─→ AssetManagement.tsx                      │
│           └─→ ForgotPassword.tsx                       │
│                                                        │
└────────────────────────────────────────────────────────┘
         │
         │ uses
         ▼
┌────────────────────────────────────────────────────────┐
│ Hooks                                                  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  useAuth()                                             │
│  ├─ user (current user)                               │
│  ├─ signUp()                                           │
│  ├─ signIn() ─→ triggers neonSyncService.syncOnLogin()
│  ├─ signOut()                                          │
│  └─ resetPassword()                                    │
│                                                        │
│  useOTP()                                              │
│  ├─ otp (current code)                                │
│  ├─ generateOTP()                                      │
│  └─ verifyOTP()                                        │
│                                                        │
│  useToast()                                            │
│  └─ show user feedback                                │
│                                                        │
└────────────────────────────────────────────────────────┘
         │
         │ uses
         ▼
┌────────────────────────────────────────────────────────┐
│ Services                                               │
├────────────────────────────────────────────────────────┤
│                                                        │
│  neonSyncService                                       │
│  ├─ syncUserToNeon() ─→ fetch API                     │
│  ├─ syncOnSignup()                                     │
│  ├─ syncOnLogin()                                      │
│  └─ verifySyncSuccess()                                │
│                                                        │
│  dbService                                             │
│  ├─ createWill()                                       │
│  ├─ getWills()                                         │
│  ├─ addRecipient()                                     │
│  ├─ addAsset()                                         │
│  └─ uploadMedia()                                      │
│                                                        │
│  supabase (Auth client)                                │
│  ├─ auth.signUp()                                      │
│  ├─ auth.signInWithPassword()                          │
│  ├─ auth.signOut()                                     │
│  └─ auth.resetPasswordForEmail()                       │
│                                                        │
└────────────────────────────────────────────────────────┘
         │
         │ communicates with
         ▼
┌────────────────────────────────────────────────────────┐
│ Databases                                              │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Supabase PostgreSQL                                   │
│  ├─ Auth operations (signUp, signIn)                  │
│  ├─ OTP verification (otp_tokens)                     │
│  └─ Password reset (password_reset_tokens)            │
│                                                        │
│  Neon PostgreSQL (via API Server)                      │
│  ├─ user_profiles (synced from Supabase)              │
│  ├─ wills (created by user)                            │
│  ├─ recipients                                         │
│  ├─ assets                                             │
│  └─ media_files                                        │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

**All diagrams show the complete system flow from user interaction to database persistence.** ✅

