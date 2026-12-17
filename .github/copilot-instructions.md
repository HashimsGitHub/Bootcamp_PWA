# Copilot instructions: Home Helper PWA boilerplate

This repo is a boilerplate for AI Bootcamp students. Each student deploys **their own copy to their own Cloudflare account**, customises it (name, colours, background, features) and installs it as a PWA on their phone. Many students are beginners: explain what you change in plain language, keep changes small, and verify them.

## Stack and layout

- **UI:** React 18 + TypeScript + Vite in `frontend/`. Plain CSS (no UI framework).
- **API:** Cloudflare Worker in `src/` using `itty-router` v4. `src/index.ts` = routes, `src/auth.ts` = PIN hashing and signed tokens.
- **Database:** Cloudflare D1 (SQLite). Schema lives in `migrations/*.sql`. The binding is `env.DB`.
- **One URL:** `wrangler.toml` serves the built UI from `dist/` and runs the Worker only for `/api/*`. The UI calls the API with relative URLs (`api.get('/api/grocery')`), so there is no CORS and no API URL setting.
- **npm workspaces:** one `npm install` at the repo root installs everything.

## Files students customise

| Goal | Edit |
|---|---|
| App name, tagline, colours, background image, Worker name | `app.config.json` (the single source of truth) |
| Background photo file | add it to `frontend/public/images/`, point `background.image` at it |
| Logo / icon | save a square PNG ≥512px as `frontend/icon.png` (otherwise icons are generated from the colours) |
| Layout and styling | `frontend/src/styles/*.css` (design tokens are at the top of `index.css`) |
| Screens | `frontend/src/pages/`, `frontend/src/components/` |
| API and database | `src/index.ts`, `migrations/` |

`app.config.json` feeds `frontend/vite.config.ts`, which generates the page title, meta tags, `manifest.webmanifest` and CSS variables (`--cfg-accent`, ...). The dev server restarts itself when the file changes. The app name in React comes from `frontend/src/config.ts`.

## Recipes

**Rename the app / change colours / change background**
Edit only `app.config.json`. Use 6-digit hex colours (`#rrggbb`); `accent` should be a mid or dark colour. For a new background, add the image under `frontend/public/images/`, update `background.image`, and tune `focusMobile` / `focusDesktop` (CSS `background-position`) so the subject is visible on a phone. Do not hard-code colours in CSS; use the variables in `index.css` (`--accent`, `--surface`, `--text`, ...). The default `workerName` (`home-helper`) is fine for every student; don't change it after the first deploy unless they understand it creates a new app with an empty database.

**Add a feature (example: a "Notes" tab). Do all four steps:**
1. Database: add `migrations/0002_notes.sql` (`CREATE TABLE IF NOT EXISTS notes (... user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ...)`). Never edit a migration that was already deployed.
2. API: add routes in `src/index.ts` using the `withUser` middleware and `(req as AuthedRequest).userId`. Always filter by `user_id`, use `.bind()` parameters (never string-concatenate SQL), and validate input with the `text()` helper.
3. UI: create `frontend/src/components/NotesTab.tsx` (copy the pattern of `TasksTab.tsx`; use the `api` client from `useAuth()`).
4. Navigation: add the tab to `TABS` in `frontend/src/pages/HomePage.tsx` and an icon in `components/Icons.tsx`. The bottom bar is a 4-column grid in `home.css`, so change `repeat(4, 1fr)` if you add a fifth tab.

## Deploying (always do this when asked to "deploy" or "publish")

- **First time** (wrangler.toml contains `REPLACE_WITH_YOUR_D1_DATABASE_ID`): run `npm run setup`. It logs in to Cloudflare, creates the D1 database, writes `database_id` into `wrangler.toml`, applies migrations, deploys, and creates the `AUTH_SECRET` secret.
  - `npm run setup` is **interactive**: it opens a browser window for the student to log in to Cloudflare, and on a brand-new account asks them to type a short `workers.dev` name. Run it in the integrated terminal, tell the student what to expect, and wait for them to finish. Never ask them to paste passwords or API tokens into chat. If login fails in a remote environment, follow the README troubleshooting table.
  - The default `workerName` and database name are the same for every student (each has their own Cloudflare account), so nothing needs renaming before the first deploy.
- **Every later change:** run `npm run deploy` (builds, applies new migrations, deploys).
- If the student wants automatic deploys on every push to `main`, point them to the README ("Option A"): they add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub repository secrets; `.github/workflows/deploy.yml` then runs `npm run setup` on each push. Never ask them to paste the token into chat.
- Then report the live URL (`https://<workerName>.<subdomain>.workers.dev`). Tell the student to reopen or reinstall the home-screen app if branding changed.
- To work locally use `npm run dev` (http://localhost:3000), which uses a separate local database.

## Verify before finishing

Run `npm run typecheck`. For API changes also run `npm run dev` in one terminal and `npm run smoke` in another (extend `scripts/smoke.mjs` for new endpoints). For UI changes check at phone width (about 390px) in both light and dark mode.

## Rules

- Mobile first. Keep tap targets ≥44px and inputs at 16px font size (prevents iOS zoom). Respect safe areas (`env(safe-area-inset-*)`).
- Pinch/double-tap zoom is **intentionally disabled** (viewport meta, `touch-action`, `main.tsx`). Don't re-enable it unless asked.
- Don't hand-edit `name` or `database_id` in `wrangler.toml` (the scripts manage them), keep `database_name` as is, and keep the binding name `DB`.
- Never commit secrets (`.dev.vars`, API tokens, `AUTH_SECRET`). Don't weaken `src/auth.ts` (hashed PINs, signed tokens, lockout) and never return `pin_hash` from the API.
- The service worker (`frontend/public/sw.js`) is plain JavaScript (no TypeScript syntax) and intentionally never caches `/api/*` because responses are per-user. Keep it that way.
- Don't delete the Cloudflare database, the Worker (`wrangler delete`) or user data without the student explicitly confirming.
- Keep dependencies minimal; don't add a UI framework or state library unless asked.
- Comment only code that needs clarification.

## Troubleshooting quick reference

- `database_id = "REPLACE_WITH..."` error → run `npm run setup`.
- "Server is not configured: AUTH_SECRET is missing" → run `npm run setup` (creates the secret) or, locally, restart `npm run dev` (creates `.dev.vars`).
- Phone still shows old branding → remove the home-screen icon and add it again (PWAs cache their name and icon).
- Icons or manifest look wrong → `npm run icons`, then rebuild/redeploy.
- Port 3000/8787 busy → another `npm run dev` is still running; stop it.
