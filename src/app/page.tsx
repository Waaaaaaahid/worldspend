import { connection } from "next/server";
import { HomepageClient } from "@/components/HomepageClient";
import {
  getGlobalStats,
  getCountryLeaderboard,
  getIndividualLeaderboard,
} from "@/lib/leaderboard";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Transaction } from "@/models/Transaction";
import { getCountryByCode, getFlagEmoji } from "@/lib/countries-data";

export default async function HomePage() {
  await connection();
  const [stats, countriesRes, individualsRes] = await Promise.all([
    getGlobalStats(),
    getCountryLeaderboard({ period: "all-time", limit: 10 }),
    getIndividualLeaderboard({ period: "all-time", limit: 10 }),
  ]);

  let activityItems: Array<{
    id: string;
    username: string;
    productName: string;
    countryCode: string;
    countryName: string;
    flag: string;
    timestamp: string;
    summary: string;
    amountUSD: number;
    isDemo: boolean;
  }> = [];

  if (isDatabaseConfigured()) {
    await connectDB();
    const txs = await Transaction.find({ isEligible: true, paymentStatus: "verified" })
      .sort({ verifiedAt: -1 })
      .limit(10)
      .select("username productName countryCode normalizedAmountUSD verifiedAt isDemo")
      .lean();

    activityItems = txs.map((t) => {
      const meta = getCountryByCode(t.countryCode);
      return {
        id: String(t._id),
        username: t.username,
        productName: t.productName,
        countryCode: t.countryCode,
        countryName: meta?.name ?? t.countryCode,
        flag: meta?.flag ?? getFlagEmoji(t.countryCode),
        timestamp: (t.verifiedAt ?? new Date()).toISOString(),
        amountUSD: t.normalizedAmountUSD,
        isDemo: Boolean(t.isDemo),
        summary: `${t.username} purchased ${t.productName} · ${meta?.name ?? t.countryCode}`,
      };
    });
  }

  return (
    <HomepageClient
      initialStats={stats}
      initialCountries={countriesRes.items}
      initialIndividuals={individualsRes.items}
      initialActivity={activityItems}
    />
  );
}
