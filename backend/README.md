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
