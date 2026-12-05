if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // optional
  }
}

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { COUNTRIES_META } from "../src/lib/countries-data";
import { Country } from "../src/models/Country";
import { Product } from "../src/models/Product";
import { User } from "../src/models/User";
import { Order } from "../src/models/Order";
import { Transaction } from "../src/models/Transaction";
import { Achievement } from "../src/models/Achievement";
import { Notification } from "../src/models/Notification";

interface DemoPersonSpec {
  username: string;
  countryCode: string;
  tierMultiplier: number; // controls spend scale
}

const DEMO_PEOPLE: DemoPersonSpec[] = [
  // Top Countries (multiple leaders each)
  { username: "marcus_us", countryCode: "US", tierMultiplier: 1.8 },
  { username: "elena_nyc", countryCode: "US", tierMultiplier: 1.35 },
  { username: "devon_sf", countryCode: "US", tierMultiplier: 1.05 },
  { username: "rahulx", countryCode: "IN", tierMultiplier: 1.72 },
  { username: "ananya_blr", countryCode: "IN", tierMultiplier: 1.28 },
  { username: "kabir_bom", countryCode: "IN", tierMultiplier: 0.95 },
  { username: "alex_92", countryCode: "GB", tierMultiplier: 1.55 },
  { username: "charlotte_uk", countryCode: "GB", tierMultiplier: 1.15 },
  { username: "oliver_ldn", countryCode: "GB", tierMultiplier: 0.85 },
  { username: "sophia_de", countryCode: "DE", tierMultiplier: 1.42 },
  { username: "lukas_ber", countryCode: "DE", tierMultiplier: 0.98 },
  { username: "kenji_t", countryCode: "JP", tierMultiplier: 1.48 },
  { username: "yuki_tyo", countryCode: "JP", tierMultiplier: 1.02 },
  { username: "liam_sg", countryCode: "SG", tierMultiplier: 1.38 },
  { username: "mei_sg", countryCode: "SG", tierMultiplier: 0.92 },
  { username: "zayd_ae", countryCode: "AE", tierMultiplier: 1.32 },
  { username: "layla_dxb", countryCode: "AE", tierMultiplier: 0.88 },
  { username: "nova_01", countryCode: "CA", tierMultiplier: 1.25 },
  { username: "ethan_tor", countryCode: "CA", tierMultiplier: 0.84 },
  { username: "oliver_au", countryCode: "AU", tierMultiplier: 1.18 },
  { username: "claire_fr", countryCode: "FR", tierMultiplier: 1.12 },
  { username: "matteo_ch", countryCode: "CH", tierMultiplier: 1.08 },
  { username: "minho_kr", countryCode: "KR", tierMultiplier: 1.04 },
  { username: "lucas_nl", countryCode: "NL", tierMultiplier: 0.96 },
  { username: "bruno_br", countryCode: "BR", tierMultiplier: 0.94 },
  { username: "astrid_se", countryCode: "SE", tierMultiplier: 0.9 },
  { username: "tariq_sa", countryCode: "SA", tierMultiplier: 0.88 },
  { username: "henrik_no", countryCode: "NO", tierMultiplier: 0.85 },
  { username: "giulia_it", countryCode: "IT", tierMultiplier: 0.82 },
  { username: "mateo_es", countryCode: "ES", tierMultiplier: 0.79 },
  { username: "noam_il", countryCode: "IL", tierMultiplier: 0.76 },
  { username: "winston_hk", countryCode: "HK", tierMultiplier: 0.74 },
  { username: "ciaran_ie", countryCode: "IE", tierMultiplier: 0.71 },
  { username: "diego_mx", countryCode: "MX", tierMultiplier: 0.69 },
  { username: "jakub_pl", countryCode: "PL", tierMultiplier: 0.66 },
  { username: "rizky_id", countryCode: "ID", tierMultiplier: 0.64 },
  { username: "amir_my", countryCode: "MY", tierMultiplier: 0.61 },
  { username: "wei_tw", countryCode: "TW", tierMultiplier: 0.59 },
  { username: "faisal_qa", countryCode: "QA", tierMultiplier: 0.57 },
  { username: "mikkel_dk", countryCode: "DK", tierMultiplier: 0.55 },
  { username: "niran_th", countryCode: "TH", tierMultiplier: 0.52 },
  { username: "emre_tr", countryCode: "TR", tierMultiplier: 0.5 },
  { username: "thabo_za", countryCode: "ZA", tierMultiplier: 0.48 },
  { username: "aria_nz", countryCode: "NZ", tierMultiplier: 0.46 },
  { username: "felix_at", countryCode: "AT", tierMultiplier: 0.44 },
  { username: "jonas_be", countryCode: "BE", tierMultiplier: 0.42 },
  { username: "soren_fi", countryCode: "FI", tierMultiplier: 0.4 },
  { username: "diogo_pt", countryCode: "PT", tierMultiplier: 0.38 },
  { username: "paolo_ph", countryCode: "PH", tierMultiplier: 0.36 },
  { username: "linh_vn", countryCode: "VN", tierMultiplier: 0.34 },
  { username: "chidi_ng", countryCode: "NG", tierMultiplier: 0.32 },
  { username: "tomas_cl", countryCode: "CL", tierMultiplier: 0.3 },
  { username: "andres_co", countryCode: "CO", tierMultiplier: 0.28 },
  { username: "valen_ar", countryCode: "AR", tierMultiplier: 0.26 },
  { username: "omar_eg", countryCode: "EG", tierMultiplier: 0.24 },
  { username: "amara_ke", countryCode: "KE", tierMultiplier: 0.22 },
];

async function main() {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error: DATABASE_URL is not set.");
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName: "world-spend" });
  console.log("Connected to MongoDB.");

  // 1. Clean only previous isDemo: true or legacy @demo.worldspend.local / DEMO- records (never touch real records)
  await Promise.all([
    Transaction.deleteMany({ $or: [{ isDemo: true }, { gatewayTransactionId: { $regex: /^DEMO-/ } }] }),
    Order.deleteMany({ $or: [{ isDemo: true }, { orderNumber: { $regex: /^DEMO-/ } }] }),
    User.deleteMany({ $or: [{ isDemo: true }, { email: { $regex: /@demo\.worldspend\.local$/ } }] }),
    Achievement.deleteMany({ isDemo: true }),
    Notification.deleteMany({ isDemo: true }),
  ]);
  await Achievement.deleteMany({ username: { $in: DEMO_PEOPLE.map((p) => p.username) } });

  const products = await Product.find({ status: "active" }).lean();
  if (products.length === 0) {
    console.error("No active products found. Run `npx tsx scripts/seed.ts` first.");
    process.exit(1);
  }

  const demoPasswordHash = await bcrypt.hash("DemoUser123!", 10);
  const now = Date.now();

  // Spread offsets across 24h, 7d, 30d, and 90d so every time filter has realistic data
  const hourOffsets = [1, 3, 6, 12, 18, 36, 72, 120, 192, 310, 480, 720, 1100, 1500];

  const countryStats = new Map<string, { spend: number; users: number; tx: number }>();

  for (let i = 0; i < DEMO_PEOPLE.length; i++) {
    const person = DEMO_PEOPLE[i];
    const email = `${person.username}@demo.worldspend.local`;

    // 4 to 6 transactions per user
    const txCount = i < 12 ? 6 : i < 30 ? 4 : 3;
    let userSpend = 0;

    const userDoc = await User.create({
      username: person.username,
      email,
      passwordHash: demoPasswordHash,
      countryCode: person.countryCode,
      role: "customer",
      isVerified: true,
      isDemo: true,
      totalEligibleSpendingUSD: 0,
      totalVerifiedPurchases: txCount,
      lastPurchaseAt: new Date(now - (i % 18) * 3600_000),
    });

    for (let j = 0; j < txCount; j++) {
      const prod = products[(i + j) % products.length];
      // Multiply product price by deterministic quantity/tier for varied realistic totals
      const amountUSD = Number((prod.price * person.tierMultiplier * (1 + (j % 3) * 0.45)).toFixed(2));
      const hoursAgo = hourOffsets[(i + j * 2) % hourOffsets.length] + (j === 0 && i < 20 ? 0 : i * 2);
      const txDate = new Date(now - hoursAgo * 3600_000);

      const order = await Order.create({
        orderNumber: `DEMO-ORD-${i}-${j}-${now}`,
        userId: userDoc._id,
        username: person.username,
        email,
        productId: prod._id,
        productName: prod.name,
        amount: amountUSD,
        currency: "USD",
        normalizedAmountUSD: amountUSD,
        exchangeRate: 1,
        countryCode: person.countryCode,
        gateway: i % 3 === 0 ? "cashfree" : "razorpay",
        status: "paid",
        idempotencyKey: `demo-key-${i}-${j}-${now}`,
        isDemo: true,
        createdAt: txDate,
        updatedAt: txDate,
      });

      await Transaction.create({
        userId: userDoc._id,
        username: person.username,
        productId: prod._id,
        productName: prod.name,
        orderId: order._id,
        gateway: i % 3 === 0 ? "cashfree" : "razorpay",
        gatewayTransactionId: `DEMO-TX-${i}-${j}-${now}`,
        originalAmount: amountUSD,
        originalCurrency: "USD",
        normalizedAmountUSD: amountUSD,
        exchangeRate: 1,
        rateTimestamp: txDate,
        countryCode: person.countryCode,
        paymentStatus: "verified",
        refundStatus: "none",
        isEligible: true,
        verifiedAt: txDate,
        isDemo: true,
        createdAt: txDate,
      });

      userSpend += amountUSD;
    }

    userSpend = Number(userSpend.toFixed(2));
    await User.updateOne(
      { _id: userDoc._id },
      { $set: { totalEligibleSpendingUSD: userSpend } }
    );

    const prev = countryStats.get(person.countryCode) ?? { spend: 0, users: 0, tx: 0 };
    prev.spend = Number((prev.spend + userSpend).toFixed(2));
    prev.users += 1;
    prev.tx += txCount;
    countryStats.set(person.countryCode, prev);

    // Achievements
    const achievementsToAward: Array<{
      code: string;
      title: string;
      description: string;
      tier: "bronze" | "silver" | "gold" | "platinum";
    }> = [
      {
        code: "FIRST_VERIFIED_PURCHASE",
        title: "First Verified Purchase",
        description: "Completed your first verified purchase on WORLD SPEND.",
        tier: "bronze",
      },
    ];
    if (txCount >= 5) {
      achievementsToAward.push({
        code: "FIVE_VERIFIED_PURCHASES",
        title: "Consistent Patron",
        description: "Completed 5 or more verified purchases.",
        tier: "silver" as const,
      });
    }
    if (userSpend >= 1000) {
      achievementsToAward.push({
        code: "ELITE_SPENDER_1000",
        title: "Global Index $1,000+",
        description: "Reached $1,000+ in verified eligible spending.",
        tier: "gold" as const,
      });
    }
    if (i < 10) {
      achievementsToAward.push({
        code: "TOP_100_GLOBAL",
        title: "Top 100 Global",
        description: "Ranked inside the Top 100 on the Global Spending Index.",
        tier: "gold" as const,
      });
    }

    for (const ach of achievementsToAward) {
      await Achievement.create({
        userId: userDoc._id,
        username: person.username,
        ...ach,
        isDemo: true,
      });
    }

    await Notification.create({
      userId: userDoc._id,
      type: "purchase",
      title: "Verified Purchase Confirmed",
      message: `Your latest verified digital purchase has been recorded ($${userSpend.toFixed(2)} total).`,
      read: false,
      isDemo: true,
    });
  }

  // Update Country documents from computed demo totals + realistic previousRank for movement indicators
  const sortedCountries = Array.from(countryStats.entries()).sort((a, b) => b[1].spend - a[1].spend);
  const rankMap = new Map(sortedCountries.map(([code], idx) => [code, idx + 1]));

  for (const c of COUNTRIES_META) {
    const stat = countryStats.get(c.code) ?? { spend: 0, users: 0, tx: 0 };
    const currentRank = rankMap.get(c.code) ?? 45;
    const shift = c.code === "IN" ? 1 : c.code === "GB" ? -1 : c.code === "JP" ? 2 : c.code === "SG" ? -1 : 0;
    const previousRank = Math.max(1, currentRank + shift);

    await Country.updateOne(
      { countryCode: c.code },
      {
        $set: {
          countryCode: c.code,
          countryName: c.name,
          slug: c.slug,
          flag: c.flag,
          region: c.region,
          totalEligibleSpendingUSD: stat.spend,
          totalParticipants: stat.users,
          successfulTransactions: stat.tx,
          previousRank,
          enabled: true,
          lastUpdatedAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  console.log(
    `Seeded ${DEMO_PEOPLE.length} demo users across ${countryStats.size} countries with internally consistent transactions, achievements, and notifications (isDemo: true).`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
