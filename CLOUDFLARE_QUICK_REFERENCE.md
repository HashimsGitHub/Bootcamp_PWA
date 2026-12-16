# Cloudflare Deployment Quick Reference

## 🚀 Deployment in 5 Commands

```bash
# 1. Authenticate with Cloudflare
wrangler login

# 2. Create D1 database
wrangler d1 create home_helper

# 3. Apply database migrations
wrangler d1 execute home_helper --file ./migrations/0001_init.sql

# 4. Deploy backend (Workers)
npm run deploy

# 5. Build and deploy frontend (Pages)
cd frontend && npm run build && wrangler pages publish dist/ && cd ..
```

---

## 📝 Configuration Checklist

### wrangler.toml Updates

After running `wrangler d1 create home_helper`, update `wrangler.toml`:

```toml
[env.production]
d1_databases = [
  { binding = "DB", database_id = "PASTE_YOUR_DATABASE_ID_HERE", database_name = "home_helper" }
]
```

Replace `PASTE_YOUR_DATABASE_ID_HERE` with the ID from the create command output.

### frontend/.env.production Updates

```
VITE_API_URL=https://your-backend-url.workers.dev
```

Replace with your actual backend URL.

---

## 🔗 Important URLs

After deployment, you'll have:

| Component | URL Format | Example |
|-----------|-----------|---------|
| Backend | `https://[name]-[account].workers.dev` | `https://home-helper-production.HashimsGitHub.workers.dev` |
| Frontend | `https://[name].pages.dev` | `https://home-helper.pages.dev` |
| Database | Cloudflare D1 | Accessed via Workers binding |

---

## ✅ Verification Steps

### 1. Test Backend Health

```bash
curl https://your-backend-url.workers.dev/api/health
# Should return: {"status":"ok"}
```

### 2. Test Register

```bash
curl -X POST https://your-backend-url.workers.dev/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","pin":"1234"}'
# Should return: {"token":"..."}
```

### 3. Test Frontend

Open in browser: `https://home-helper.pages.dev`
- Should load without errors
- Login form should appear
- Try to register with username "testuser" and PIN "1234"

### 4. Check Service Worker

Open Developer Tools (F12):
1. Go to Application tab
2. Check Service Workers
3. Should show "activated and running"

---

## 📊 Monitoring

### View Real-time Logs

```bash
wrangler tail
```

Shows all requests to your Worker in real-time.

### Check Database Info

```bash
wrangler d1 info home_helper
```

Shows usage statistics.

### View in Dashboard

https://dash.cloudflare.com → Workers → Your Project

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| "Cannot find database" | Update `wrangler.toml` with correct database ID |
| "Module not found" | Run `npm install && npm run build` first |
| "CORS error" | Check `VITE_API_URL` is correct in frontend |
| "Service Worker not installing" | Must be HTTPS, check manifest.json exists |
| "API returning 500" | Check `wrangler tail` for error logs |

---

## 📱 Share with Testers

### Direct Link
```
https://home-helper.pages.dev
```

### QR Code
```bash
# Generate QR code to share
node -e "require('qrcode.terminal').generate('https://home-helper.pages.dev')"
```

### Test Credentials
```
Username: testuser
PIN: 1234
```

---

## 🔄 Redeploy After Changes

### After backend changes

```bash
npm run build
npm run deploy
```

### After frontend changes

```bash
cd frontend
npm run build
wrangler pages publish dist/
cd ..
```

### After database changes

```bash
wrangler d1 execute home_helper --file ./migrations/XXXX_description.sql
```

---

## 📚 Full Guides

- **Full Setup**: Read [CLOUDFLARE_UAT_SETUP.md](./CLOUDFLARE_UAT_SETUP.md)
- **Testing**: Read [TESTING_QUICK_START.md](./TESTING_QUICK_START.md)
- **Deployment Checklist**: Read [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)
- **All Documentation**: Read [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)

---

## ⚡ Pro Tips

1. **Watch logs while testing**: Run `wrangler tail` in one terminal
2. **Local development**: Run `npm run dev` for backend, `npm run dev` in frontend/ for frontend
3. **Share QR code**: Easy way to let testers access on mobile
4. **Check status**: `wrangler tail` shows all errors immediately
5. **Clear cache**: Browser cache might show old version - Ctrl+Shift+Del or Cmd+Shift+Del

---

**You're ready for UAT! 🎉**

