# Home Helper: PWA Boilerplate

A mobile-first **Progressive Web App** for groceries, appointments and tasks. It runs entirely on **your own Cloudflare account** (free tier is enough) and installs on your phone like a native app.

**Stack:** React + Vite (UI) · Cloudflare Workers (API) · Cloudflare D1 (SQLite database) · one URL serves both.

## Deploy your own copy in 5 steps

You need: [Node.js 20+](https://nodejs.org), a free [Cloudflare account](https://dash.cloudflare.com/sign-up), and your own copy of this repo open in VS Code.

**Get the code:** on GitHub click **Fork** (top right) to copy this repo to your own account, then open your copy in VS Code (clone it) or use **Code → Codespaces → Create codespace**. Type the commands below in the VS Code terminal (**Terminal → New Terminal**).

**Prefer to let GitHub Copilot do it?** Open Copilot Chat in agent mode and say *"Deploy this app to my Cloudflare account."* It will follow `.github/copilot-instructions.md` and run the commands for you; you only need to log in to Cloudflare in the browser window it opens.

1. **Choose your app name.** Open `app.config.json` and change `name`, `shortName` and `workerName` (lowercase letters, numbers and dashes only, e.g. `"workerName": "sara-home-helper"`). The worker name becomes your URL.
2. **Install:** `npm install`
3. **Set up Cloudflare:** `npm run setup`
   A browser window opens so you can log in to Cloudflare. The script then creates your database, applies the schema, deploys the app and creates a secret for signing logins. It is safe to run again.
   *On a brand-new Cloudflare account it also asks you to choose a free `workers.dev` address: type a short name such as your first name and press Enter.*
4. **Open the URL** printed at the end (`https://<workerName>.<your-subdomain>.workers.dev`). You will see the sign-in screen; register your account.
5. **Install it on your phone** (see below).

After the first time, publish any change with `npm run deploy`.

### Auto-deploy on every push to `main`

The workflow in `.github/workflows/deploy.yml` deploys automatically whenever you push to `main`. One-time setup:

1. In the Cloudflare dashboard, create an API token (**My Profile → API Tokens → Create Token**, template *Edit Cloudflare Workers*, then also add **Account → D1 → Edit**).
2. Copy your **Account ID** (Workers & Pages overview page).
3. In GitHub, open **Settings → Secrets and variables → Actions** and add two repository secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

Until both secrets exist the workflow skips the deploy (with a warning) instead of failing. Check progress in the repository's **Actions** tab.

## Install on your phone

| Phone | Steps |
|---|---|
| **iPhone** (use Safari) | Open your URL → Share button → **Add to Home Screen** → Add |
| **Android** (use Chrome) | Open your URL → ⋮ menu → **Install app** (or **Add to Home screen**) |

It then opens full screen with its own icon. If you change the name, colours or icon later, delete the old home-screen icon and add it again to see the update.

## Make it yours

Everything students usually change is in **`app.config.json`**:

| Setting | What it does |
|---|---|
| `name`, `shortName`, `tagline` | App name (title bar, sign-in screen, home-screen label) and the line under it |
| `workerName` | Your Cloudflare Worker name, so your URL. **Pick it once**: changing it later deploys a *new* app |
| `theme.accent`, `theme.accentAlt` | Main brand colour and the second colour used in gradients and the icon |
| `theme.lightBackground`, `theme.darkBackground` | Page and phone status-bar colour in light / dark mode |
| `background.image` | Path to the background photo (see below) |
| `background.focusMobile`, `focusDesktop` | Which part of the photo stays visible on phones and wide screens (CSS `background-position`) |

The app follows the phone's light/dark setting automatically, and the app icon is generated from your colours. Save the file and the dev server refreshes by itself.

**Change the background photo:** put your image in `frontend/public/images/`, then set `background.image` to `"/images/your-file.jpg"`. Use a landscape photo about 1920px wide; adjust `focusMobile` (e.g. `"70% center"`) until the important part shows on a phone.

**Use your own logo:** save a square PNG (512×512 or bigger) as `frontend/icon.png`. It replaces the generated icon.

## Run it locally

```bash
npm run dev
```

Open http://localhost:3000. This starts the UI with hot reload plus the API with a local test database; it doesn't touch your live data. Check the API any time with `npm run smoke` (while `npm run dev` is running).

## Commands

| Command | What it does |
|---|---|
| `npm run setup` | One-time: log in, create the database, deploy, create the login secret |
| `npm run deploy` | Build and publish your latest changes |
| `npm run dev` | Local development with hot reload |
| `npm run smoke` | Test every API endpoint (`npm run smoke -- https://your-url` tests your live app) |
| `npm run typecheck` | Check the TypeScript for mistakes |
| `npm run icons` | Regenerate app icons (runs automatically on dev and build) |

## Project map

```
app.config.json        ← name, colours, background: start here
wrangler.toml          ← Cloudflare settings (managed by `npm run setup`)
migrations/            ← database schema (add 0002_*.sql for changes)
src/                   ← API (Cloudflare Worker): index.ts routes, auth.ts login security
frontend/src/          ← React app: pages/, components/, styles/, context/
frontend/public/       ← sw.js (offline support), images/ (background photo)
scripts/               ← setup, deploy, dev, icons, smoke-test helpers
.github/copilot-instructions.md  ← guidance GitHub Copilot follows in this repo
```

## Build with GitHub Copilot

Open the repo in VS Code with GitHub Copilot. Copilot automatically reads `.github/copilot-instructions.md`, so it already knows how this project works. Try prompts like:

- *"Rename the app to Sara's Kitchen and make the accent colour teal."*
- *"Use the photo I added in frontend/public/images/kitchen.jpg as the background."*
- *"Add a Notes tab where I can save short notes, with a database table and API."*
- *"Add a 'Delete all purchased' button to the grocery list."*
- *"Deploy my latest changes."*

## Security notes

- PINs are stored hashed (PBKDF2) and logins use signed tokens that expire after 30 days. Five wrong PINs lock an account for 15 minutes.
- A 4-digit PIN is fine for a family app but is not strong. Don't store sensitive data.
- Anyone with your URL can register. After your family has signed up, set `ALLOW_REGISTRATION = "false"` in `wrangler.toml` and run `npm run deploy`.
- Never commit `.dev.vars` or any API tokens (they are git-ignored).

## Troubleshooting

| Problem | Fix |
|---|---|
| `wrangler.toml still has database_id = "REPLACE_WITH..."` | Run `npm run setup` first |
| Login page says "Server is not configured" | Run `npm run setup` again (it creates the missing secret) |
| Home-screen app shows old name/colours | Remove it from the home screen and add it again |
| Worker name rejected | Use only lowercase letters, numbers and dashes in `workerName` |
| `npm run setup` can't log in (remote/Codespaces) | Create an API token in the Cloudflare dashboard (template: *Edit Cloudflare Workers*), set it as the `CLOUDFLARE_API_TOKEN` environment variable, then run `npm run setup` again |
| Port 3000 or 8787 already in use | Stop the other `npm run dev` that is still running |
