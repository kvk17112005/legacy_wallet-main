@echo off
REM Colors are limited in Windows batch, using plain text instead
setlocal enabledelayedexpansion

echo ======================================================
echo    Neon Database Sync - Setup and Testing
echo ======================================================
echo.

REM Check Node.js
echo [1/6] Checking Node.js...
node -v >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo OK - Node.js %NODE_VERSION%
echo.

REM Check npm
echo [2/6] Checking npm...
npm -v >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo OK - npm %NPM_VERSION%
echo.

REM Check .env file
echo [3/6] Checking .env file...
if not exist .env (
    echo ERROR: .env file not found
    echo Please create .env with your Supabase and Neon credentials
    echo.
    echo Example:
    echo VITE_SUPABASE_URL=https://...
    echo VITE_SUPABASE_ANON_KEY=...
    echo VITE_DATABASE_URL=postgresql://...
    pause
    exit /b 1
)
echo OK - .env file found
echo.

REM Check node_modules
echo [4/6] Checking dependencies...
if not exist node_modules (
    echo Installing npm dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: npm install failed
        pause
        exit /b 1
    )
)
echo OK - Dependencies installed
echo.

REM Check file structure
echo [5/6] Checking file structure...
set MISSING=0

if not exist "api-server.ts" (
    echo ERROR: api-server.ts not found
    set MISSING=1
)

if not exist "src\integrations\neon\neonSyncService.ts" (
    echo ERROR: neonSyncService.ts not found
    set MISSING=1
)

if not exist "src\hooks\useAuth.tsx" (
    echo ERROR: useAuth.tsx not found
    set MISSING=1
)

if !MISSING! equ 0 (
    echo OK - All files present
) else (
    echo ERROR: Some files are missing
    pause
    exit /b 1
)
echo.

REM Ready to run
echo [6/6] Configuration complete
echo.
echo ======================================================
echo    SETUP COMPLETE - Ready to Start
echo ======================================================
echo.
echo Option 1: Run servers in separate terminals (RECOMMENDED)
echo.
echo Terminal 1 - Start Vite dev server:
echo   npm run dev
echo.
echo Terminal 2 - Start API server:
echo   npm run dev:api
echo.
echo Then:
echo   1. Open http://localhost:5173
echo   2. Open DevTools (F12)
echo   3. Sign up or login
echo   4. Check console for: [OK] User synced to Neon
echo   5. Verify in Neon console with SQL:
echo      SELECT * FROM user_profiles ORDER BY created_at DESC;
echo.
echo Option 2: Run both together (requires concurrently package)
echo.
echo   npm install --save-dev concurrently
echo   npm run dev:all
echo.
echo ======================================================
echo    API Testing with curl:
echo ======================================================
echo.
echo Sync user:
echo   curl -X POST http://localhost:3001/api/sync-user-to-neon ^
echo     -H "Content-Type: application/json" ^
echo     -d "{\"userId\":\"test-uuid\",\"email\":\"test@example.com\",\"fullName\":\"Test User\"}"
echo.
echo Verify user:
echo   curl "http://localhost:3001/api/verify-neon-user?userId=test-uuid"
echo.
echo ======================================================
echo    Documentation:
echo ======================================================
echo   Setup Guide: NEON_SETUP_GUIDE.md
echo   Backend Guide: NEON_BACKEND_GUIDE.md
echo   API Server: api-server.ts
echo.
echo Ready to start! Press any key to continue...
pause >nul
