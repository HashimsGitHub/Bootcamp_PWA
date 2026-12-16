#!/bin/bash
set -e

echo "🧪 Home Helper - PWA & Mobile Testing Script"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Run from project root."
    exit 1
fi

# Display instructions
echo -e "${BLUE}📋 Testing Checklist${NC}"
echo ""
echo "1. Device Emulation Testing"
echo "2. Offline Mode Testing"
echo "3. Performance Testing"
echo "4. Responsive Layout Testing"
echo "5. PWA Installation Testing"
echo ""
echo -e "${YELLOW}Starting test servers...${NC}"
echo ""

# Start backend in background
echo -e "${GREEN}✓${NC} Starting backend (Workers)..."
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 2

# Start frontend in background
echo -e "${GREEN}✓${NC} Starting frontend (React)..."
cd frontend
npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
sleep 3

echo ""
echo -e "${GREEN}✅ Both servers running!${NC}"
echo ""
echo -e "${BLUE}📱 Frontend: http://localhost:3000${NC}"
echo -e "${BLUE}⚙️  Backend:  http://localhost:8787${NC}"
echo ""
echo -e "${YELLOW}🧪 Testing Instructions:${NC}"
echo ""
echo "1. DEVICE EMULATION:"
echo "   - Open Chrome DevTools (F12)"
echo "   - Toggle Device Toolbar (Ctrl+Shift+M)"
echo "   - Select device: iPhone SE, Pixel 7, iPad, etc."
echo "   - Test all features"
echo ""
echo "2. OFFLINE MODE:"
echo "   - DevTools → Network → Offline (checkbox)"
echo "   - Refresh page"
echo "   - Verify cached data loads"
echo "   - Try to add new item (should show error)"
echo "   - Go back online"
echo "   - Refresh (data should sync)"
echo ""
echo "3. SERVICE WORKER:"
echo "   - DevTools → Application → Service Workers"
echo "   - Verify status: 'active and running'"
echo "   - Unregister and re-register"
echo ""
echo "4. MANIFEST:"
echo "   - DevTools → Application → Manifest"
echo "   - Verify all fields present"
echo "   - Check icons display"
echo ""
echo "5. PERFORMANCE:"
echo "   - DevTools → Performance"
echo "   - Record (reload page)"
echo "   - Analyze metrics"
echo ""
echo "6. RESPONSIVE:"
echo "   - Resize browser to: 375px, 768px, 1920px"
echo "   - Verify layout adapts"
echo "   - Test landscape mode"
echo ""
echo "7. PWA INSTALL:"
echo "   - Look for install prompt in address bar"
echo "   - Or: Menu → 'Install app'"
echo ""
echo -e "${YELLOW}📖 Documentation:${NC}"
echo "   - PWA_MOBILE_TESTING.md - Detailed testing guide"
echo "   - MOBILE_LAYOUTS.md - Layout documentation"
echo ""
echo -e "${YELLOW}🛑 To stop testing, press Ctrl+C${NC}"
echo ""

# Wait for user to stop
trap "echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Done!'" EXIT
wait
