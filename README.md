# Home Helper - Cloudflare Edition

A modern Progressive Web App (PWA) for managing your household—groceries, appointments, and tasks—built on **Cloudflare Workers** and **Cloudflare D1**.

## 🚀 Quick Start

This version has been refactored from the original Streamlit app to run on Cloudflare's infrastructure.

**[→ See the Migration Guide](./MIGRATION_GUIDE.md)**  
**[→ Setup Instructions](./CLOUDFLARE_REFACTOR.md)**

## ✨ Features

- 📱 **Progressive Web App** - Install on your phone
- 🔐 **Secure Authentication** - 4-digit PIN per user
- 🛒 **Grocery Lists** - Organize by category
- 📅 **Appointments** - Schedule and track events
- ✅ **Tasks** - Prioritize and manage to-dos
- 🌍 **Global** - Instant worldwide deployment
- ⚡ **Fast** - <50ms API responses
- 🔄 **Multi-device Sync** - Access from anywhere

## 🛠️ Tech Stack

- **Backend**: Cloudflare Workers + TypeScript
- **Database**: Cloudflare D1 (SQLite)
- **Frontend**: React 18 + TypeScript
- **Deployment**: Cloudflare Pages + Workers
- **Build Tool**: Vite

## 📋 Requirements

- Node.js 18+
- Cloudflare account (free tier works)
- npm or yarn

## 🚀 Setup

1. **Install dependencies**:
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```

2. **Create Cloudflare D1 database**:
   ```bash
   wrangler d1 create home_helper
   ```

3. **Run locally**:
   ```bash
   # Terminal 1: Backend
   npm run dev

   # Terminal 2: Frontend (from frontend/ dir)
   npm run dev
   ```

4. **Deploy**:
   ```bash
   npm run deploy
   ```

See [CLOUDFLARE_REFACTOR.md](./CLOUDFLARE_REFACTOR.md) for detailed instructions.

## 📂 Project Structure

```
├── migrations/              # Database schemas
├── src/                    # Cloudflare Workers API
├── frontend/               # React application
│   ├── src/pages/         # Page components
│   ├── src/components/    # Feature components
│   ├── src/styles/        # CSS modules
│   └── src/context/       # Auth context
├── wrangler.toml          # Cloudflare config
└── package.json           # Dependencies
```

## 🔐 Authentication

- **Register**: Create a username and 4-digit PIN
- **Login**: Use same credentials on other devices
- **Data**: Each user sees only their own data

## 📚 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/dashboard` | All user data |
| POST | `/api/grocery` | Add item |
| GET | `/api/grocery` | List items |
| PATCH | `/api/grocery/:id/toggle` | Mark purchased |
| DELETE | `/api/grocery/:id` | Remove item |
| POST | `/api/appointments` | Add appointment |
| GET | `/api/appointments` | List appointments |
| DELETE | `/api/appointments/:id` | Remove appointment |
| POST | `/api/tasks` | Add task |
| GET | `/api/tasks` | List tasks |
| PATCH | `/api/tasks/:id/toggle` | Mark complete |
| DELETE | `/api/tasks/:id` | Remove task |

See [CLOUDFLARE_REFACTOR.md](./CLOUDFLARE_REFACTOR.md) for full documentation.

## 🧪 Testing

### Local Development Testing
```bash
# Start both servers (backend & frontend)
./test-mobile.sh

# This opens servers at:
# - Frontend: http://localhost:3000
# - Backend: http://localhost:8787
```

### Comprehensive Testing Guides

| Platform | Guide | Coverage |
|----------|-------|----------|
| 📱 **iOS** | [iOS_TESTING_GUIDE.md](./iOS_TESTING_GUIDE.md) | Installation, layout, offline, performance |
| 🤖 **Android** | [ANDROID_TESTING_GUIDE.md](./ANDROID_TESTING_GUIDE.md) | Installation, layout, offline, Material Design |
| 🧪 **PWA Features** | [PWA_MOBILE_TESTING.md](./PWA_MOBILE_TESTING.md) | Service worker, manifest, caching |
| 📐 **Responsive Layouts** | [MOBILE_LAYOUTS.md](./MOBILE_LAYOUTS.md) | ASCII previews of all screen sizes |
| ✅ **Deployment** | [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) | Pre-launch verification |

### Device Emulation Testing

**Chrome DevTools**:
1. Open DevTools (F12)
2. Toggle Device Toolbar (Ctrl+Shift+M or Cmd+Shift+M)
3. Select device preset (iPhone SE, Pixel 7, iPad, etc.)
4. Test responsive layout
5. Use offline mode to test cache

### Backend Tests
```bash
npm run test
```

### Frontend Tests
```bash
cd frontend && npm run test && cd ..
```

## 🌐 Deployment

Production deployment is automatic via GitHub Actions when you push to main (requires setup).

Manual deployment:
```bash
npm run deploy
```

## 📖 Documentation

- [Cloudflare Refactor Guide](./CLOUDFLARE_REFACTOR.md) - Setup & deployment
- [Migration Guide](./MIGRATION_GUIDE.md) - What changed from Streamlit
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [D1 Documentation](https://developers.cloudflare.com/d1/)

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make changes and test locally
3. Push: `git push origin feature/my-feature`
4. Create a Pull Request

## 📝 License

[Your License Here]

---

**Built with ❤️ on Cloudflare**
