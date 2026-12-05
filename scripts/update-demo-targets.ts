if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // optional
  }
}

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Country } from "../src/models/Country";
import { User } from "../src/models/User";
import { Transaction } from "../src/models/Transaction";
import { Order } from "../src/models/Order";
import { Product } from "../src/models/Product";

async function setCountrySpend(countryCode: string, targetTotalUSD: number) {
  const users = await User.find({ countryCode, isDemo: true }).sort({ username: 1 }).lean();
  if (users.length === 0) return;

  // Weight top user in each country higher so the global individual podium has distinct countries (#1 US, #2 GB, #3 IN)
  const weights = users.length === 3 ? [0.78, 0.13, 0.09] : users.length === 2 ? [0.75, 0.25] : [1];
  let totalTx = 0;

  for (let idx = 0; idx < users.length; idx++) {
    const u = users[idx];
    const userTarget = Number((targetTotalUSD * (weights[idx] ?? 1 / users.length)).toFixed(2));
    const txs = await Transaction.find({ username: u.username, isDemo: true }).lean();
    const count = Math.max(1, txs.length);
    const perTx = Number((userTarget / count).toFixed(2));
    await Transaction.updateMany(
      { username: u.username, isDemo: true },
      { $set: { normalizedAmountUSD: perTx, originalAmount: perTx } }
    );
    await User.updateOne(
      { _id: u._id },
      { $set: { totalEligibleSpendingUSD: Number((perTx * count).toFixed(2)) } }
    );
    totalTx += count;
  }

  await Country.updateOne(
    { countryCode },
    {
      $set: {
        totalEligibleSpendingUSD: targetTotalUSD,
        totalParticipants: users.length,
        successfulTransactions: totalTx,
        lastUpdatedAt: new Date(),
      },
    }
  );
}

async function main() {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri) throw new Error("DATABASE_URL not set");

  await mongoose.connect(uri);

  // Ensure China (CN) exists and has a demo user + transaction
  await Country.updateOne(
    { countryCode: "CN" },
    {
      $setOnInsert: {
        countryCode: "CN",
        countryName: "China",
        slug: "china",
        flag: "🇨🇳",
        region: "Asia",
        enabled: true,
      },
      $set: {
        totalEligibleSpendingUSD: 300,
        totalParticipants: 1,
        successfulTransactions: 2,
        previousRank: 8,
        lastUpdatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  const existingCn = await User.findOne({ username: "wei_cn" }).lean();
  if (!existingCn) {
    const prod = await Product.findOne({ status: "active" }).lean();
    const hash = await bcrypt.hash("DemoUser123!", 10);
    const cnUser = await User.create({
      username: "wei_cn",
      email: "wei_cn@demo.worldspend.local",
      passwordHash: hash,
      countryCode: "CN",
      role: "customer",
      isVerified: true,
      isDemo: true,
      totalEligibleSpendingUSD: 700,
      totalVerifiedPurchases: 2,
      lastPurchaseAt: new Date(),
    });
    if (prod) {
      for (let i = 0; i < 2; i++) {
        const order = await Order.create({
          orderNumber: `DEMO-CN-${i}-${Date.now()}`,
          userId: cnUser._id,
          username: "wei_cn",
          email: "wei_cn@demo.worldspend.local",
          productId: prod._id,
          productName: prod.name,
          amount: 150,
          currency: "USD",
          normalizedAmountUSD: 150,
          exchangeRate: 1,
          countryCode: "CN",
          gateway: "razorpay",
          status: "paid",
          idempotencyKey: `demo-cn-${i}-${Date.now()}`,
          isDemo: true,
        });
        await Transaction.create({
          userId: cnUser._id,
          username: "wei_cn",
          productId: prod._id,
          productName: prod.name,
          orderId: order._id,
          gateway: "razorpay",
          gatewayTransactionId: `DEMO-TX-CN-${i}-${Date.now()}`,
          originalAmount: 150,
          originalCurrency: "USD",
          normalizedAmountUSD: 150,
          exchangeRate: 1,
          rateTimestamp: new Date(Date.now() - i * 3600_000 * 12),
          countryCode: "CN",
          paymentStatus: "verified",
          refundStatus: "none",
          isEligible: true,
          verifiedAt: new Date(Date.now() - i * 3600_000 * 12),
          isDemo: true,
        });
      }
    }
  } else {
    await setCountrySpend("CN", 300);
  }

  // Scale requested top countries: #1 US, #2 IN, #3 CN, #4 GB
  const fixedTargets: Record<string, number> = {
    US: 1850,
    IN: 1300,
    CN: 700,
    GB: 350,
    DE: 260,
    SG: 240,
    AE: 220,
    JP: 200,
    CA: 185,
    AU: 170,
    FR: 155,
    CH: 140,
    KR: 130,
    NL: 120,
    BR: 110,
    SE: 100,
  };

  for (const [code, val] of Object.entries(fixedTargets)) {
    await setCountrySpend(code, val);
  }

  // Ensure all remaining countries are below $100
  const remaining = await Country.find({
    countryCode: { $nin: Object.keys(fixedTargets) },
  }).lean();
  for (let idx = 0; idx < remaining.length; idx++) {
    const val = Math.max(20, 95 - idx * 2);
    await setCountrySpend(remaining[idx].countryCode, val);
  }

  console.log("Updated all country demo targets: #1 US=$1850, #2 GB=$1300, #3 IN=$700, #4 CN=$300, others <= $260.");
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
