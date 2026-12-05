# WORLD SPEND

**THE WORLD IS SPENDING.**  
*Every purchase tells a story. Every country has a position.*

WORLD SPEND is an international digital commerce and global spending index platform built with Next.js (App Router, TypeScript), Tailwind CSS, Three.js, Framer Motion, and MongoDB/Mongoose.

---

## Architecture Highlights

- **Interactive 3D Earth (`Three.js`)**: Dot-matrix continents, atmospheric rim lighting, financial hub connection arcs, drag/touch rotation, raycasted country hover/click telemetry, and automatic 2D fallback when WebGL is unavailable.
- **Modular Payment Gateway Architecture**: Separate adapters for **Razorpay** (`src/lib/payments/razorpay.ts`) and **Cashfree** (`src/lib/payments/cashfree.ts`) with server-side HMAC signature verification, webhook idempotency (`WebhookEvent`), and automatic refund/chargeback reversal (`reverseRefundedTransaction`).
- **UTC-Normalized Currency & Leaderboards**: Purchases in supported currencies are converted to USD with snapshot exchange rates (`src/lib/currency.ts`) so historical totals never drift retroactively.
- **Privacy-Safe Telemetry**: IP geolocation (`src/lib/geo.ts`) detects approximate country and proxy/VPN uncertainty during checkout without exposing or retaining raw IP addresses.
- **Role-Based Access Control**: Public exploration without login, optional guest-to-account purchase claiming (`/api/auth/claim-purchases`), protected Customer Dashboard (`/dashboard/*`), and completely isolated Admin Console (`/admin/*`) with `AuditLog` tracking.

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
DATABASE_URL=mongodb+srv://...
AUTH_SECRET=your-32-char-random-secret
APP_URL=http://localhost:3000

PAYMENT_PROVIDER=razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

CASHFREE_APP_ID=
CASHFREE_SECRET_KEY=
CASHFREE_WEBHOOK_SECRET=
CASHFREE_ENV=sandbox

GEOLOCATION_API_KEY=
EXCHANGE_RATE_API_KEY=
EMAIL_API_KEY=
EMAIL_FROM=noreply@worldspend.global
```

---

## Local Setup & Seeding

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Configure `.env` with your MongoDB Atlas `DATABASE_URL` and `AUTH_SECRET`.
3. Seed initial countries, genuine digital products/memberships, and the admin account:
   ```bash
   pnpm run seed
   ```
4. Start the development server:
   ```bash
   pnpm dev
   ```

---

## Payment Gateway Setup

1. **Razorpay**: Set `PAYMENT_PROVIDER=razorpay`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`. Point Razorpay webhooks to `https://your-domain.com/api/webhooks/razorpay` for `payment.captured`, `refund.processed`, and `payment.dispute.lost`.
2. **Cashfree**: Set `PAYMENT_PROVIDER=cashfree`, `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_WEBHOOK_SECRET`, and `CASHFREE_ENV=sandbox`. Point Cashfree webhooks to `https://your-domain.com/api/webhooks/cashfree`.

---

## Deployment

Deploy directly to **Vercel** with MongoDB Atlas:
- Set all environment variables in Vercel Project Settings.
- Run `pnpm run build` to verify production compilation.
