if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // .env file optional if env vars are already set in shell
  }
}
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { COUNTRIES_META } from "../src/lib/countries-data";
import { Country } from "../src/models/Country";
import { Product } from "../src/models/Product";
import { User } from "../src/models/User";
import { SiteSettings } from "../src/models/SiteSettings";
import { Transaction } from "../src/models/Transaction";
import { Order } from "../src/models/Order";
import { Achievement } from "../src/models/Achievement";

async function main() {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error: DATABASE_URL is not set.");
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName: "world-spend" });
  console.log("Connected to MongoDB.");

  // 1. Seed Countries (zeroed real totals until verified transactions occur)
  for (const c of COUNTRIES_META) {
    await Country.updateOne(
      { countryCode: c.code },
      {
        $setOnInsert: {
          countryCode: c.code,
          countryName: c.name,
          slug: c.slug,
          flag: c.flag,
          region: c.region,
          totalEligibleSpendingUSD: 0,
          totalParticipants: 0,
          successfulTransactions: 0,
          enabled: true,
          featured: ["US", "IN", "GB", "DE", "JP", "SG"].includes(c.code),
        },
      },
      { upsert: true }
    );
  }
  console.log(`Seeded ${COUNTRIES_META.length} countries.`);

  // 2. Seed Genuine Digital Products & Memberships
  const products = [
    {
      name: "WORLD SPEND Annual Index Membership",
      slug: "annual-index-membership",
      description:
        "Full annual access to real-time global spending analytics, country-level export datasets, custom watchlist alerts, and verified participant badge.",
      features: [
        "12-month full platform intelligence access",
        "Exportable country & macro CSV/JSON reports",
        "Verified participant profile & shareable rank card",
        "Priority access to quarterly global spending briefings",
      ],
      price: 49,
      currency: "USD",
      category: "Digital Membership",
      status: "active",
      featured: true,
      deliverySummary: "Instant digital membership activation upon payment verification.",
    },
    {
      name: "Global Macro Terminal Pro",
      slug: "global-macro-terminal-pro",
      description:
        "Institutional-grade digital terminal featuring multi-country historical comparison tools, currency-normalized time-series charts, and API read tokens.",
      features: [
        "Unlimited Country vs Country historical overlays",
        "API key for read-only index telemetry",
        "Custom UTC window exports (24h, 7d, 30d, 90d)",
        "Dedicated dark-mode terminal workspace",
      ],
      price: 199,
      currency: "USD",
      category: "Exclusive Platform Feature",
      status: "active",
      featured: true,
      deliverySummary: "Instant terminal unlock & API token provisioning.",
    },
    {
      name: "2026 Global Digital Economy Dossier (PDF + Dataset)",
      slug: "global-digital-economy-dossier",
      description:
        "A comprehensive 140-page research report and structured dataset analyzing cross-border digital commerce, fintech adoption, and regional velocity.",
      features: [
        "140-page editorial research PDF",
        "45-country benchmark spreadsheet",
        "Lifetime digital updates for 2026 edition",
      ],
      price: 29,
      currency: "USD",
      category: "Digital Product",
      status: "active",
      featured: false,
      deliverySummary: "Immediate digital download link delivered to your dashboard and email.",
    },
    {
      name: "Executive Sovereign Briefing Pass",
      slug: "executive-sovereign-briefing-pass",
      description:
        "Premium digital experience granting access to quarterly live analyst briefings, private country-comparison workshops, and archival intelligence.",
      features: [
        "4 quarterly live analyst digital briefings",
        "Full archive of executive macro memos",
        "Verified Sovereign tier profile badge",
      ],
      price: 499,
      currency: "USD",
      category: "Premium Digital Experience",
      status: "active",
      featured: true,
      deliverySummary: "Instant pass activation with calendar invites and briefing portal access.",
    },
  ];

  for (const p of products) {
    await Product.updateOne({ slug: p.slug }, { $setOnInsert: p }, { upsert: true });
  }
  console.log(`Seeded ${products.length} digital products.`);

  // 3. Seed Global Settings
  await SiteSettings.updateOne(
    { key: "global" },
    { $setOnInsert: { key: "global" } },
    { upsert: true }
  );

  // 4. Seed Admin User if credentials provided
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@worldspend.global";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMeNow123!";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await User.create({
      username: "ws_admin",
      email: adminEmail,
      passwordHash: hash,
      countryCode: "US",
      role: "admin",
      isVerified: true,
    });
    console.log(`Created admin user: ${adminEmail}`);
  }

  // 5. Optional --demo data for staging/preview
  if (process.argv.includes("--demo")) {
    const existingDemoTx = await Transaction.countDocuments({
      gatewayTransactionId: { $regex: /^DEMO-/ },
    });
    if (existingDemoTx === 0) {
      const productDocs = await Product.find({ status: "active" }).lean();
      const demoUsers = [
        { username: "alex_92", email: "alex92@demo.worldspend.local", countryCode: "GB", total: 2450 },
        { username: "rahulx", email: "rahulx@demo.worldspend.local", countryCode: "IN", total: 3120 },
        { username: "nova_01", email: "nova01@demo.worldspend.local", countryCode: "CA", total: 1890 },
        { username: "marcus_us", email: "marcus@demo.worldspend.local", countryCode: "US", total: 4280 },
        { username: "kenji_t", email: "kenji@demo.worldspend.local", countryCode: "JP", total: 2740 },
        { username: "sophia_de", email: "sophia@demo.worldspend.local", countryCode: "DE", total: 1650 },
        { username: "liam_sg", email: "liam@demo.worldspend.local", countryCode: "SG", total: 2190 },
        { username: "zayd_ae", email: "zayd@demo.worldspend.local", countryCode: "AE", total: 1980 },
        { username: "claire_fr", email: "claire@demo.worldspend.local", countryCode: "FR", total: 1420 },
        { username: "oliver_au", email: "oliver@demo.worldspend.local", countryCode: "AU", total: 1180 },
      ];

      const demoPasswordHash = await bcrypt.hash("DemoUser123!", 10);
      for (let i = 0; i < demoUsers.length; i++) {
        const du = demoUsers[i];
        const userDoc = await User.findOneAndUpdate(
          { username: du.username },
          {
            $setOnInsert: {
              username: du.username,
              email: du.email,
              passwordHash: demoPasswordHash,
              countryCode: du.countryCode,
              role: "customer",
              isVerified: true,
              totalEligibleSpendingUSD: du.total,
              totalVerifiedPurchases: 3,
              lastPurchaseAt: new Date(Date.now() - i * 86400_000),
            },
          },
          { upsert: true, new: true }
        );

        const prod = productDocs[i % productDocs.length];
        if (prod) {
          for (let j = 0; j < 3; j++) {
            const amt = Number((du.total / 3).toFixed(2));
            const txDate = new Date(Date.now() - (i * 2 + j * 3) * 86400_000);
            const order = await Order.create({
              orderNumber: `DEMO-ORD-${i}-${j}-${Date.now()}`,
              userId: userDoc._id,
              username: du.username,
              email: du.email,
              productId: prod._id,
              productName: prod.name,
              amount: amt,
              currency: "USD",
              normalizedAmountUSD: amt,
              exchangeRate: 1,
              countryCode: du.countryCode,
              gateway: "razorpay",
              status: "paid",
              idempotencyKey: `demo-key-${i}-${j}-${Date.now()}`,
            });

            await Transaction.create({
              userId: userDoc._id,
              username: du.username,
              productId: prod._id,
              productName: prod.name,
              orderId: order._id,
              gateway: "razorpay",
              gatewayTransactionId: `DEMO-TX-${i}-${j}-${Date.now()}`,
              originalAmount: amt,
              originalCurrency: "USD",
              normalizedAmountUSD: amt,
              exchangeRate: 1,
              rateTimestamp: txDate,
              countryCode: du.countryCode,
              paymentStatus: "verified",
              refundStatus: "none",
              isEligible: true,
              verifiedAt: txDate,
            });
          }
        }

        await Country.updateOne(
          { countryCode: du.countryCode },
          {
            $inc: {
              totalEligibleSpendingUSD: du.total,
              totalParticipants: 1,
              successfulTransactions: 3,
            },
            $set: { lastUpdatedAt: new Date() },
          }
        );

        await Achievement.updateOne(
          { username: du.username, code: "FIRST_VERIFIED_PURCHASE" },
          {
            $setOnInsert: {
              userId: userDoc._id,
              username: du.username,
              code: "FIRST_VERIFIED_PURCHASE",
              title: "First Verified Purchase",
              description: "Completed your first verified purchase on WORLD SPEND.",
              tier: "bronze",
            },
          },
          { upsert: true }
        );
      }
      console.log("Seeded --demo users, transactions, country totals, and achievements.");
    } else {
      console.log("Demo transactions already present; skipping --demo insert.");
    }
  }

  await mongoose.disconnect();
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
