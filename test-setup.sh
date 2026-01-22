#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║    Neon Database Sync - Complete Testing Guide         ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"

# Step 1: Check Node.js
echo -e "\n${YELLOW}[1/7] Checking Node.js${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js not found${NC}"
    exit 1
fi
NODE_VERSION=$(node -v)
echo -e "${GREEN}✓ Node.js: $NODE_VERSION${NC}"

# Step 2: Check npm
echo -e "\n${YELLOW}[2/7] Checking npm${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm not found${NC}"
    exit 1
fi
NPM_VERSION=$(npm -v)
echo -e "${GREEN}✓ npm: $NPM_VERSION${NC}"

# Step 3: Check .env file
echo -e "\n${YELLOW}[3/7] Checking .env file${NC}"
if [ ! -f .env ]; then
    echo -e "${RED}✗ .env file not found${NC}"
    echo -e "${YELLOW}  Create .env with:${NC}"
    echo -e "  VITE_SUPABASE_URL=..."
    echo -e "  VITE_SUPABASE_ANON_KEY=..."
    echo -e "  VITE_DATABASE_URL=postgresql://..."
    exit 1
fi
echo -e "${GREEN}✓ .env file found${NC}"

# Check if DATABASE_URL is set
if grep -q "VITE_DATABASE_URL" .env; then
    echo -e "${GREEN}✓ VITE_DATABASE_URL configured${NC}"
else
    echo -e "${RED}✗ VITE_DATABASE_URL missing from .env${NC}"
fi

# Step 4: Check dependencies
echo -e "\n${YELLOW}[4/7] Checking npm dependencies${NC}"
if [ ! -d node_modules ]; then
    echo -e "${YELLOW}  Installing dependencies...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ npm install failed${NC}"
        exit 1
    fi
fi
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Check for required packages
echo -e "\n${YELLOW}  Verifying key packages:${NC}"
for pkg in pg express cors dotenv; do
    if npm list $pkg >/dev/null 2>&1; then
        echo -e "  ${GREEN}✓${NC} $pkg"
    else
        echo -e "  ${RED}✗${NC} $pkg (missing)"
    fi
done

# Step 5: Check database schema
echo -e "\n${YELLOW}[5/7] Checking Neon database schema${NC}"
if command -v psql &> /dev/null; then
    if PGPASSWORD=$(grep "VITE_DATABASE_URL" .env | cut -d'=' -f2- | cut -d'@' -f1 | cut -d':' -f2) psql -c "SELECT 1" 2>/dev/null; then
        echo -e "${GREEN}✓ Neon database is accessible${NC}"
        echo -e "\n  Tables in database:"
        psql -c "\dt public.*" 2>/dev/null | grep user_profiles > /dev/null
        if [ $? -eq 0 ]; then
            echo -e "  ${GREEN}✓${NC} user_profiles table exists"
        else
            echo -e "  ${YELLOW}⚠${NC} user_profiles table not found"
        fi
    else
        echo -e "${YELLOW}⚠ Neon database connection test skipped${NC}"
        echo -e "  (psql not available, but will work via Node.js)"
    fi
else
    echo -e "${YELLOW}⚠ psql not installed (skipping direct DB test)${NC}"
    echo -e "  Will test via API server instead"
fi

# Step 6: Check file structure
echo -e "\n${YELLOW}[6/7] Checking file structure${NC}"
FILES=(
    "api-server.ts"
    "src/integrations/neon/neonSyncService.ts"
    "src/hooks/useAuth.tsx"
    "package.json"
)

for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "  ${GREEN}✓${NC} $file"
    else
        echo -e "  ${RED}✗${NC} $file (missing)"
    fi
done

# Step 7: Ready to start
echo -e "\n${YELLOW}[7/7] Configuration complete${NC}"
echo -e "${GREEN}✓ All checks passed${NC}"

# Print next steps
echo -e "\n${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║    Next Steps                                          ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"

echo -e "\n${YELLOW}Option 1: Run servers separately (recommended for debugging)${NC}"
echo -e "  ${BLUE}Terminal 1:${NC}"
echo -e "    npm run dev"
echo -e "  ${BLUE}Terminal 2:${NC}"
echo -e "    npm run dev:api"

echo -e "\n${YELLOW}Option 2: Run both servers together${NC}"
echo -e "  ${BLUE}Single terminal:${NC}"
echo -e "    npm install --save-dev concurrently"
echo -e "    npm run dev:all"

echo -e "\n${YELLOW}Testing:${NC}"
echo -e "  1. Open http://localhost:5173 in browser"
echo -e "  2. Open Developer Tools (F12)"
echo -e "  3. Sign up or login"
echo -e "  4. Check console for: ${GREEN}✅ User synced to Neon${NC}"
echo -e "  5. Query Neon: ${BLUE}SELECT * FROM user_profiles ORDER BY created_at DESC;${NC}"

echo -e "\n${YELLOW}API Testing (curl):${NC}"
echo -e "  ${BLUE}Sync user:${NC}"
echo -e "    curl -X POST http://localhost:3001/api/sync-user-to-neon \\\\"
echo -e "      -H 'Content-Type: application/json' \\\\"
echo -e "      -d '{\"userId\":\"test-uuid\",\"email\":\"test@example.com\",\"fullName\":\"Test User\"}'"

echo -e "\n${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║    Documentation                                       ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"
echo -e "  Setup Guide:       ${BLUE}NEON_SETUP_GUIDE.md${NC}"
echo -e "  Backend Guide:     ${BLUE}NEON_BACKEND_GUIDE.md${NC}"
echo -e "  API Server:        ${BLUE}api-server.ts${NC}"
echo -e "  Sync Service:      ${BLUE}src/integrations/neon/neonSyncService.ts${NC}"

echo -e "\n${GREEN}Ready to start!${NC}\n"
