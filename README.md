# Home Helper: PWA Boilerplate

A mobile-first **Progressive Web App** for groceries, appointments and tasks. It runs entirely on **your own Cloudflare account** (free tier is enough) and installs on your phone like a native app.

**Stack:** React + Vite (UI) · Cloudflare Workers (API) · Cloudflare D1 (SQLite database) · one URL serves both.

## Deploy your own copy

Every student gets their **own copy of the code** (GitHub) running on their **own Cloudflare account**. Nothing is shared and you don't need to rename anything: the app name, worker name and database name are the same for everyone, and your URL is made unique by your own Cloudflare `workers.dev` address.

**You need (all free):** a [GitHub account](https://github.com/signup) and a [Cloudflare account](https://dash.cloudflare.com/sign-up).

### Step 1: Get your own copy of the code

On the GitHub page of this repo click **Use this template → Create a new repository** (or **Fork**, top right). Name it whatever you like and keep it under your own account. Then open your copy in VS Code (clone it) or click **Code → Codespaces → Create codespace**.

### Step 2: Deploy to your Cloudflare account

Pick **one** of these. Option A is easiest and keeps your app updated automatically.

#### Option A: Automatic deploys with GitHub (recommended)

Every push to `main` is built and published by `.github/workflows/deploy.yml`. One-time setup:

1. **Pick your free `workers.dev` address.** Log in at [dash.cloudflare.com](https://dash.cloudflare.com), open **Workers & Pages** and, if asked, choose a short subdomain (for example your first name). Skip this if you already have one.
2. **Create an API token.** Go to **My Profile → API Tokens → Create Token**, use the **Edit Cloudflare Workers** template, then click **Add more → Account → D1 → Edit**. Create the token and copy it (you only see it once).
3. **Copy your Account ID.** On the **Workers & Pages** overview page, copy the **Account ID** shown on the right.
4. **Add two secrets in GitHub.** In your repo open **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `CLOUDFLARE_API_TOKEN`: the token from step 2
   - `CLOUDFLARE_ACCOUNT_ID`: the ID from step 3
5. **Run the deploy.** Open the **Actions** tab (click **I understand my workflows, enable them** if GitHub asks), choose **Deploy to Cloudflare → Run workflow**. After about a minute the job turns green.
6. **Find your URL.** Open the finished run, then the `deploy` job and the last step (`npm run setup`). The log ends with `https://home-helper.<your-subdomain>.workers.dev`. Open it, register your account, and install it on your phone (see below).

From now on, **every push to `main` deploys automatically**. The first run creates your database and the secret that signs logins; later runs only apply new changes.

Until both secrets exist the workflow skips the deploy with a warning instead of failing.

#### Option B: Deploy from your computer or Codespace

You need [Node.js 20+](https://nodejs.org). In the VS Code terminal (**Terminal → New Terminal**):

1. `npm install`
2. `npm run setup`
   A browser window opens so you can log in to Cloudflare. The script creates your database, applies the schema, deploys the app and creates the login secret. It is safe to run again. *On a brand-new Cloudflare account it also asks you to choose a free `workers.dev` address: type a short name such as your first name and press Enter.*
3. Open the URL printed at the end and register your account.

After the first time, publish any change with `npm run deploy`.

**Prefer to let GitHub Copilot do it?** Open Copilot Chat in agent mode and say *"Deploy this app to my Cloudflare account."* It follows `.github/copilot-instructions.md` and runs the commands for you; you only log in to Cloudflare in the browser window it opens.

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
| `workerName` | Your Cloudflare Worker name (part of your URL). The default is fine for everyone. If you change it, the next deploy creates a *new* app with an empty database |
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
.github/workflows/     ← deploy.yml: auto-deploy on push to main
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
| GitHub Action says "Skipping deploy" | Add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets (Option A, step 4) |
| GitHub Action fails with "no workers.dev address" | Open **Workers & Pages** in the Cloudflare dashboard once and choose your subdomain, then re-run the workflow |
| GitHub Action fails with an authentication or permission error | Recreate the API token with the **Edit Cloudflare Workers** template plus **Account → D1 → Edit**, and update the secret |
| `npm run setup` can't log in (remote/Codespaces) | Create an API token in the Cloudflare dashboard (template: *Edit Cloudflare Workers*), set it as the `CLOUDFLARE_API_TOKEN` environment variable, then run `npm run setup` again |
| Port 3000 or 8787 already in use | Stop the other `npm run dev` that is still running |
