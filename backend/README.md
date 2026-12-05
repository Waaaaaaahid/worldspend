# World Spend API

Standalone Next.js API service extracted from the World Spend application. Deploy this directory as the Render service root.

## Render
- Root Directory: `backend`
- Build Command: `pnpm install && pnpm run build`
- Start Command: `pnpm run start`
- Environment: `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `FRONTEND_ORIGIN`, and all payment/email/geo secrets used by the existing app.
- Health check: `/api/health`

The frontend must proxy `/api/*` to this service before removing its in-app API routes. Keep the current Vercel API routes active until the Render service builds and the frontend proxy is configured.


## Create or reset the administrator

Set these variables in **Render → worldspend-api → Environment**:

- `ADMIN_EMAIL` — the email address you will use to sign in
- `ADMIN_PASSWORD` — a strong password (at least 12 characters)
- `ADMIN_USERNAME` — optional; defaults to a username derived from the email
- `DATABASE_URL` — MongoDB connection string (the seed script explicitly selects `world-spend`)

After the backend deploys, open the Render Shell in the service and run:

```bash
npm run seed:admin
```

This creates the admin account if the email is new, or updates the matching account's password and role to `admin`. It does not create a hardcoded default account and does not print the password. Keep the admin credentials only in Render environment variables.


## One-time admin setup without Render Shell

1. In Render → `worldspend-api` → Environment, set:
   - `ADMIN_EMAIL`: your admin login email
   - `ADMIN_PASSWORD`: a strong password of at least 12 characters
   - `ADMIN_USERNAME`: `ws_admin` or another unique username
   - `ADMIN_SETUP_TOKEN`: a unique random secret of at least 32 characters
   - Confirm `DATABASE_URL` is your MongoDB connection string. The backend explicitly selects `world-spend`.
2. Deploy the backend.
3. Send one POST request to `/api/internal/admin-setup` on the Render backend, with header `x-admin-setup-token: <your ADMIN_SETUP_TOKEN>`. Requests without the token receive 404.
4. After success, remove `ADMIN_SETUP_TOKEN` from Render Environment and redeploy. MongoDB records completion, so setup cannot run twice.
5. Sign in on the Vercel frontend with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

The endpoint promotes the account matching `ADMIN_EMAIL` if it already exists; otherwise it creates it. Never share the setup token or password.
