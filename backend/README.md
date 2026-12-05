# World Spend API

Standalone Next.js API service extracted from the World Spend application. Deploy this directory as the Render service root.

## Render
- Root Directory: `backend`
- Build Command: `pnpm install && pnpm run build`
- Start Command: `pnpm run start`
- Environment: `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `FRONTEND_ORIGIN`, and all payment/email/geo secrets used by the existing app.
- Health check: `/api/health`

The frontend must proxy `/api/*` to this service before removing its in-app API routes. Keep the current Vercel API routes active until the Render service builds and the frontend proxy is configured.
