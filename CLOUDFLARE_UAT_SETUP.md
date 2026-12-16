# Cloudflare UAT Setup Guide

## 🎯 Objectives

This guide will help you:
1. ✅ Create a Cloudflare account (if needed)
2. ✅ Set up Wrangler CLI
3. ✅ Create a D1 database
4. ✅ Deploy the backend (Cloudflare Workers)
5. ✅ Deploy the frontend (Cloudflare Pages)
6. ✅ Configure custom domain (optional)
7. ✅ Run UAT testing

---

## 📋 Prerequisites

Before starting, have these ready:

- [ ] **GitHub account** (for authentication)
- [ ] **Node.js 18+** installed (`node --version`)
- [ ] **npm** installed (`npm --version`)
- [ ] **Git** installed (`git --version`)
- [ ] **Project cloned** locally
- [ ] **5-10 minutes** to set up

**Don't have Node.js?** Download from [nodejs.org](https://nodejs.org)

---

## Step 1: Create Cloudflare Account

### If You Don't Have One Yet

1. **Go to** [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up)

2. **Sign up** using:
   - Email address
   - Password
   - Accept terms

3. **Verify email** (check your inbox)

4. **Choose a plan**:
   - Select **Free Plan** (perfectly fine for UAT)
   - Or **Pro** if you want advanced features

5. **Confirm** you're ready

✅ **Account created!**

---

## Step 2: Set Up Wrangler CLI

### Install Wrangler

```bash
npm install -g wrangler
```

### Verify Installation

```bash
wrangler --version
```

Should show version 3.26.0 or higher.

### Authenticate with Cloudflare

```bash
wrangler login
```

This will:
1. Open browser to Cloudflare login
2. Ask for permission to use Wrangler
3. Click "Allow" to authorize
4. Return to terminal (authenticated)

✅ **Wrangler authenticated!**

---

## Step 3: Create D1 Database

### Create Database

```bash
cd /workspaces/Bootcamp_PWA
wrangler d1 create home_helper
```

### Output

You'll see something like:

```
✓ Created database 'home_helper' in region wnam
Database ID: 12345678-1234-1234-1234-123456789012
```

**Save this Database ID!** You'll need it in the next step.

### Update wrangler.toml

1. **Open** `wrangler.toml` in your editor

2. **Find the `[env.production]` section** (or create it):

```toml
[env.production]
d1_databases = [
  { binding = "DB", database_id = "YOUR_DATABASE_ID_HERE", database_name = "home_helper" }
]
```

3. **Replace `YOUR_DATABASE_ID_HERE`** with your actual database ID from above

4. **Save the file**

### Run Database Migrations

```bash
# This applies the database schema
wrangler d1 execute home_helper --file ./migrations/0001_init.sql
```

Expected output:
```
✓ Executed 0001_init.sql on home_helper
```

✅ **Database created and migrated!**

---

## Step 4: Deploy Backend (Cloudflare Workers)

### Build Backend

```bash
npm run build
```

Should complete without errors.

### Deploy to Cloudflare

```bash
npm run deploy
```

This will:
1. Build the TypeScript
2. Upload to Cloudflare
3. Show you the deployment URL

### Expected Output

```
✓ Deployed to: https://home-helper-production.HashimsGitHub.workers.dev
✓ View at: https://dash.cloudflare.com/workers/home-helper-production
```

**Save the deployment URL!** You'll need it for the frontend.

### Test Backend

```bash
# Replace with your actual URL from above
curl https://home-helper-production.HashimsGitHub.workers.dev/api/health
```

Expected response:
```json
{"status":"ok"}
```

✅ **Backend deployed and working!**

---

## Step 5: Build & Deploy Frontend (Cloudflare Pages)

### Build Frontend

```bash
cd frontend
npm install  # (if not already done)
npm run build
cd ..
```

This creates a `frontend/dist/` folder with optimized files.

### Create Cloudflare Pages Project (Option A: GitHub)

**Easiest method - automatic deployments from GitHub**

1. **Go to** [https://dash.cloudflare.com](https://dash.cloudflare.com)

2. **Select "Pages"** from left sidebar

3. **Click "Connect to Git"**

4. **Select GitHub** and authorize

5. **Select your repository**: `HashimsGitHub/Bootcamp_PWA`

6. **Configure build**:
   - Build command: `npm install && cd frontend && npm run build`
   - Build output: `frontend/dist`

7. **Environment variables**:
   - Add: `VITE_API_URL` = `https://your-backend-url.workers.dev`
   - (Use the backend URL from Step 4)

8. **Deploy**

Cloudflare will now automatically deploy every time you push to main!

### Deploy Frontend (Option B: Manual)

**If you prefer to deploy manually:**

```bash
cd frontend
wrangler pages publish dist/
```

This will upload the `dist/` folder and show you the URL.

### Expected Output

```
✓ Deployment complete! 
✓ Project: home-helper
✓ URL: https://home-helper.pages.dev
```

**Save your frontend URL!**

✅ **Frontend deployed!**

---

## Step 6: Configure Frontend Environment

### Update Backend URL in Frontend

1. **Open** `frontend/.env.production`

2. **Add or update**:
```
VITE_API_URL=https://your-backend-url.workers.dev
```

(Use the actual backend URL from Step 4)

3. **Rebuild and redeploy**:
```bash
cd frontend
npm run build
wrangler pages publish dist/
cd ..
```

---

## Step 7: Verify Everything Works

### Test Backend Endpoints

```bash
# Replace BACKEND_URL with your actual backend URL
BACKEND_URL="https://home-helper-production.HashimsGitHub.workers.dev"

# Test health endpoint
curl $BACKEND_URL/api/health

# Register test user
curl -X POST $BACKEND_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","pin":"1234"}'

# Login
curl -X POST $BACKEND_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","pin":"1234"}'
```

### Test Frontend

1. **Open your frontend URL in browser**
   - Example: `https://home-helper.pages.dev`

2. **Try to register**:
   - Username: `testuser`
   - PIN: `1234`

3. **Try to login**:
   - Use same credentials

4. **Test features**:
   - Add grocery item
   - Add appointment
   - Add task

5. **Check console** (F12) for any errors

✅ **Everything working!**

---

## Step 8: Set Up Custom Domain (Optional)

### Add Custom Domain

1. **Go to** [https://dash.cloudflare.com](https://dash.cloudflare.com)

2. **Select your domain** from sidebar

3. **Go to "Pages"** and select your project

4. **Click "Custom domains"**

5. **Add your domain**: `homehelper.yourdomain.com`

6. **Update DNS** (if not auto-configured):
   - Add CNAME record pointing to your Pages project
   - Or follow Cloudflare instructions

7. **Wait 5-15 minutes** for DNS to propagate

✅ **Custom domain configured!**

---

## 🧪 UAT Testing Checklist

### Before UAT

- [ ] Backend deployed and responding to API calls
- [ ] Frontend deployed and loads without errors
- [ ] Environment variables configured correctly
- [ ] Database schema applied
- [ ] Service Worker installs
- [ ] Offline mode works

### During UAT

#### Desktop Testing
- [ ] Login works
- [ ] Register works
- [ ] Can create grocery items
- [ ] Can create appointments
- [ ] Can create tasks
- [ ] Can delete items
- [ ] Responsive layout works
- [ ] Dark mode (if supported)

#### Mobile Testing (via WiFi or QR Code)
- [ ] Can access app on Android
- [ ] Can access app on iOS
- [ ] Can install as PWA (Android)
- [ ] Can add to home screen (iOS)
- [ ] All features work on mobile
- [ ] Offline mode works
- [ ] Performance acceptable

#### PWA Features
- [ ] Service Worker installs
- [ ] App installable on home screen
- [ ] Standalone mode works
- [ ] Offline cache works
- [ ] Can view cached data offline
- [ ] Returns online gracefully

### Performance Checks
- [ ] Page loads in < 2 seconds
- [ ] API responses in < 100ms
- [ ] Smooth scrolling
- [ ] No console errors
- [ ] No memory leaks

---

## 📱 Share Your UAT App

### Share Frontend URL with QR Code

```bash
# Display as QR code in terminal
npm install -g qrcode.terminal

# In terminal, run:
node -e "require('qrcode.terminal').generate('https://home-helper.pages.dev')"

# Or open this link to generate QR code:
# https://qr-server.com/api/qr?size=200x200&data=https://home-helper.pages.dev
```

### Share via Link

Just send this link to testers:
```
https://home-helper.pages.dev
```

They can:
1. Open on their phone
2. Test the app
3. Install if they want

---

## 🔐 Security Considerations for UAT

### For Testing Only

```
⚠️ Important: This is for UAT testing, not production yet!

Things to know:
- Tokens are base64 (not encrypted) - upgrade to JWT for production
- PINs stored in plain text - add bcrypt hashing for production
- No rate limiting - add for production
- No HTTPS redirect - will add for production
- Logs visible - secure logging for production
```

### Production-Ready Checklist

Before production, also:
- [ ] Implement JWT tokens with secrets
- [ ] Hash PINs with bcrypt
- [ ] Add rate limiting to API
- [ ] Enable HTTPS redirect
- [ ] Configure secure logging
- [ ] Set up monitoring/alerts
- [ ] Run security audit
- [ ] Add backup strategy

---

## 📊 Monitoring Your Deployment

### Check Worker Status

```bash
wrangler tail
```

This shows real-time logs from your Worker.

### Check Database

```bash
wrangler d1 info home_helper
```

Shows database statistics and usage.

### View in Dashboard

Go to [https://dash.cloudflare.com](https://dash.cloudflare.com) and:
1. Select your account
2. Go to "Workers"
3. Click your worker project
4. View logs, metrics, errors

---

## 🆘 Troubleshooting

### "Cannot find module 'itty-router'"

**Solution**: Install dependencies
```bash
npm install
npm run build
npm run deploy
```

### "Database ID not found"

**Solution**: 
1. Update `wrangler.toml` with correct database ID
2. Run `wrangler d1 list` to see all databases
3. Use the correct ID in config

### "Frontend shows 404 not found"

**Solution**:
1. Verify Pages project created
2. Check build output directory is `frontend/dist`
3. Try redeploying: `wrangler pages publish frontend/dist`

### "API calls failing from frontend"

**Solution**:
1. Check `VITE_API_URL` environment variable set correctly
2. Verify backend URL is correct and accessible
3. Check CORS is not blocking requests
4. Look at browser console for exact error

### "Service Worker not installing"

**Solution**:
1. Must be HTTPS (or localhost)
2. Check manifest.json exists
3. Clear browser cache and reload
4. Check DevTools Application tab for errors

---

## 📚 Next Steps After Deployment

### For UAT
1. ✅ Share link with testers
2. ✅ Gather feedback
3. ✅ Document issues
4. ✅ Fix bugs
5. ✅ Re-test

### For Production
1. Implement security improvements
2. Add monitoring and alerts
3. Set up backup/recovery
4. Configure custom domain with SSL
5. Test full deployment
6. Monitor closely first week

---

## 🎉 You're Live!

Your PWA is now deployed to Cloudflare and ready for UAT:

```
Frontend:  https://home-helper.pages.dev
Backend:   https://home-helper-production.HashimsGitHub.workers.dev
Database:  Cloudflare D1 (home_helper)
```

### Quick Reference
- **View Logs**: `wrangler tail`
- **View Database**: `wrangler d1 info home_helper`
- **Dashboard**: https://dash.cloudflare.com
- **Testing Guide**: Read `TESTING_QUICK_START.md`

---

## 📞 Support

If you encounter issues:

1. **Check the Troubleshooting section above**
2. **Review CLOUDFLARE_REFACTOR.md** for detailed setup
3. **Check Wrangler docs**: https://developers.cloudflare.com/workers/
4. **Check D1 docs**: https://developers.cloudflare.com/d1/

---

**Happy UAT testing! 🚀**

