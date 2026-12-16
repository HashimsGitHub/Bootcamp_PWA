#!/bin/bash
set -e

echo "🚀 Home Helper - Cloudflare Setup Script"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install root dependencies
echo ""
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "✅ Dependencies installed successfully!"
echo ""
echo "📝 Next steps:"
echo "1. Create a Cloudflare account at https://dash.cloudflare.com/sign-up"
echo "2. Install Wrangler: npm install -g @cloudflare/wrangler"
echo "3. Login: wrangler login"
echo "4. Create D1 database: wrangler d1 create home_helper"
echo "5. Run locally:"
echo "   - Terminal 1: npm run dev"
echo "   - Terminal 2: cd frontend && npm run dev"
echo ""
echo "📖 For detailed instructions, see CLOUDFLARE_REFACTOR.md"
