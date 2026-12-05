if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // optional
  }
}

import mongoose from "mongoose";
import { Country } from "../src/models/Country";
import { User } from "../src/models/User";
import { Order } from "../src/models/Order";
import { Transaction } from "../src/models/Transaction";
import { Achievement } from "../src/models/Achievement";
import { Notification } from "../src/models/Notification";

async function main() {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error: DATABASE_URL is not set.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB. Removing all isDemo: true records...");

  const [txRes, ordRes, achRes, notifRes, userRes] = await Promise.all([
    Transaction.deleteMany({ isDemo: true }),
    Order.deleteMany({ isDemo: true }),
    Achievement.deleteMany({ isDemo: true }),
    Notification.deleteMany({ isDemo: true }),
    User.deleteMany({ isDemo: true }),
  ]);

  // Recalculate Country totals strictly from remaining real verified transactions (never touching real data)
  await Country.updateMany(
    {},
    {
      $set: {
        totalEligibleSpendingUSD: 0,
        totalParticipants: 0,
        successfulTransactions: 0,
        lastUpdatedAt: new Date(),
      },
      $unset: { previousRank: "" },
    }
  );

  const realCountryAgg = await Transaction.aggregate<{
    _id: string;
    totalSpend: number;
    txCount: number;
    users: string[];
  }>([
    { $match: { isDemo: { $ne: true }, isEligible: true, paymentStatus: "verified" } },
    {
      $group: {
        _id: "$countryCode",
        totalSpend: { $sum: "$normalizedAmountUSD" },
        txCount: { $sum: 1 },
        users: { $addToSet: "$username" },
      },
    },
  ]);

  for (const row of realCountryAgg) {
    await Country.updateOne(
      { countryCode: row._id },
      {
        $set: {
          totalEligibleSpendingUSD: Number(row.totalSpend.toFixed(2)),
          totalParticipants: row.users.length,
          successfulTransactions: row.txCount,
          lastUpdatedAt: new Date(),
        },
      }
    );
  }

  console.log(
    `Reset complete: deleted ${txRes.deletedCount} demo transactions, ${ordRes.deletedCount} demo orders, ${achRes.deletedCount} demo achievements, ${notifRes.deletedCount} demo notifications, and ${userRes.deletedCount} demo users. Real records preserved.`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
