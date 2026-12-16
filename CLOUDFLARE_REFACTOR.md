# Home Helper - Cloudflare Refactor Guide

## Overview

The Home Helper app has been refactored from a Streamlit-based application using Turso/LibSQL to a modern **Cloudflare Workers** backend with a **React frontend**. This provides:

✅ **Cloudflare D1** - SQLite database native to Cloudflare  
✅ **Cloudflare Workers** - Serverless backend API  
✅ **React + TypeScript** - Modern frontend  
✅ **Progressive Web App (PWA)** - Install on home screen  
✅ **Global Distribution** - Via Cloudflare's CDN  
✅ **Automatic Scaling** - No server management  

---

## Project Structure

```
/workspaces/Bootcamp_PWA/
├── migrations/              # D1 database migrations
│   └── 0001_init.sql       # Initial schema
├── src/
│   └── index.ts            # Cloudflare Workers API
├── frontend/
│   ├── src/
│   │   ├── pages/          # Auth, Home pages
│   │   ├── components/     # Grocery, Appointments, Tasks
│   │   ├── context/        # Auth context
│   │   ├── styles/         # CSS
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── wrangler.toml           # Cloudflare configuration
├── package.json            # Root dependencies
├── tsconfig.json           # TypeScript config
└── README.md
```

---

## Setup Instructions

### 1. **Install Dependencies**

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. **Create Cloudflare Account**

1. Sign up at [Cloudflare](https://dash.cloudflare.com/sign-up)
2. Install Wrangler CLI globally:
   ```bash
   npm install -g @cloudflare/wrangler
   ```
3. Authenticate:
   ```bash
   wrangler login
   ```

### 3. **Create D1 Database**

```bash
# Create a new D1 database
wrangler d1 create home_helper

# Or if you already have one, link it in wrangler.toml
# Update the database_id in wrangler.toml
```

### 4. **Run Database Migrations**

```bash
# Deploy migrations to D1
wrangler d1 migrations apply home_helper --remote
```

### 5. **Local Development**

**Terminal 1 - Backend (Workers):**
```bash
npm run dev
# Server runs on http://localhost:8787
```

**Terminal 2 - Frontend (React):**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:3000
```

The frontend will proxy API calls to `http://localhost:8787`.

### 6. **Deploy to Production**

```bash
# Build frontend
cd frontend
npm run build
cd ..

# Deploy Workers + D1
npm run deploy
```

---

## API Endpoints

### Authentication

**POST** `/api/auth/register`
```json
{
  "username": "john",
  "pin": "1234"
}
```

**POST** `/api/auth/login`
```json
{
  "username": "john",
  "pin": "1234"
}
```

Response includes `token` for subsequent requests.

### Grocery

**POST** `/api/grocery` - Add item  
**GET** `/api/grocery` - List items  
**PATCH** `/api/grocery/:id/toggle` - Mark as purchased  
**DELETE** `/api/grocery/:id` - Remove item  

### Appointments

**POST** `/api/appointments` - Add appointment  
**GET** `/api/appointments` - List appointments  
**DELETE** `/api/appointments/:id` - Remove appointment  

### Tasks

**POST** `/api/tasks` - Add task  
**GET** `/api/tasks` - List tasks  
**PATCH** `/api/tasks/:id/toggle` - Mark as complete  
**DELETE** `/api/tasks/:id` - Remove task  

### Dashboard

**GET** `/api/dashboard` - Get all data for current user

---

## Database Schema

### homehelper_users
```sql
id INTEGER PRIMARY KEY
username TEXT UNIQUE COLLATE NOCASE
pin TEXT (4-digit validation)
created_at TEXT DEFAULT CURRENT_TIMESTAMP
```

### grocery
```sql
id INTEGER PRIMARY KEY
user_id INTEGER (foreign key)
item TEXT NOT NULL
quantity TEXT
category TEXT DEFAULT 'General'
purchased INTEGER DEFAULT 0
created_at TEXT DEFAULT CURRENT_TIMESTAMP
```

### appointments
```sql
id INTEGER PRIMARY KEY
user_id INTEGER (foreign key)
title TEXT NOT NULL
description TEXT
start_time TEXT NOT NULL
end_time TEXT
location TEXT
created_at TEXT DEFAULT CURRENT_TIMESTAMP
```

### tasks
```sql
id INTEGER PRIMARY KEY
user_id INTEGER (foreign key)
title TEXT NOT NULL
description TEXT
priority TEXT DEFAULT 'Medium'
due_date TEXT
completed INTEGER DEFAULT 0
created_at TEXT DEFAULT CURRENT_TIMESTAMP
```

---

## Authentication

The app uses simple token-based auth:

1. User registers/logs in with username + 4-digit PIN
2. Server returns a base64-encoded token containing the user ID
3. Frontend stores token in `localStorage`
4. All API requests include `Authorization: Bearer <token>` header

**Security Note:** In production, implement:
- Proper JWT with secrets
- bcrypt for PIN hashing
- HTTPS only
- CORS configuration
- Rate limiting

---

## Environment Variables

Create `.env` or set in Cloudflare Secrets:

```env
ENVIRONMENT=production
```

For local development, Wrangler uses `wrangler.toml`:
```toml
[env.production]
vars = { ENVIRONMENT = "production" }

[env.development]
vars = { ENVIRONMENT = "development" }
```

---

## Development Workflow

### Add a New Feature

1. **Backend** - Add endpoint in `src/index.ts`
2. **Frontend** - Add component and hooks
3. **Database** - Create migration if needed
4. **Test locally** - Run both dev servers
5. **Deploy** - Push to production

### Add a Database Migration

1. Create `migrations/NNNN_description.sql`
2. Apply locally: `wrangler d1 migrations apply home_helper --local`
3. Deploy: `wrangler d1 migrations apply home_helper --remote`

---

## Deployment Checklist

- [ ] Update `wrangler.toml` with your database ID
- [ ] Run `wrangler d1 migrations apply home_helper --remote`
- [ ] Build frontend: `npm run build` from `frontend/`
- [ ] Review `src/index.ts` for security issues
- [ ] Test all endpoints locally
- [ ] Run `npm run deploy` from root
- [ ] Verify frontend at your Cloudflare Pages domain

---

## Troubleshooting

### "TURSO_DATABASE_URL not configured"
This is from old code. The new app uses Cloudflare D1 and doesn't need this.

### Database migrations fail
Ensure your `database_id` in `wrangler.toml` matches your D1 database ID.

### CORS errors
Check `wrangler.toml` and add CORS headers in `src/index.ts` if needed.

### Frontend can't reach API
- Ensure backend is running (`npm run dev`)
- Check proxy in `frontend/vite.config.ts`
- In production, set `VITE_API_URL` environment variable

---

## Performance Optimizations

- **D1** automatically caches queries
- **React** components are code-split with Vite
- **CSS** is optimized with PostCSS
- **API** responses are cached client-side for 5 seconds
- **Frontend** deployed on Cloudflare Pages for instant global delivery

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Create Cloudflare account & D1 database
3. ✅ Run locally with `npm run dev`
4. ✅ Test all features
5. ✅ Deploy with `npm run deploy`
6. 🔒 Add authentication improvements
7. 📊 Add analytics
8. 🎨 Customize branding

---

## Resources

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Cloudflare D1 Docs](https://developers.cloudflare.com/d1/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Happy developing!** 🚀
