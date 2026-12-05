import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Country } from "@/models/Country";
import { Transaction } from "@/models/Transaction";
import { User } from "@/models/User";
import { getCountryBySlug, getFlagEmoji } from "@/lib/countries-data";
import { getUtcPeriodStart, type TimePeriod } from "@/lib/leaderboard";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(req.url);
    const period = (searchParams.get("period") || "30d") as TimePeriod;

    const meta = getCountryBySlug(slug);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        configured: false,
        country: meta
          ? {
              countryCode: meta.code,
              countryName: meta.name,
              slug: meta.slug,
              flag: meta.flag,
              region: meta.region,
              globalRank: null,
              totalSpendingUSD: 0,
              participants: 0,
              transactions: 0,
            }
          : null,
        history: [],
        leaders: [],
        recentActivity: [],
      });
    }

    await connectDB();
    const countryDoc = await Country.findOne({ slug: slug.toLowerCase(), enabled: true }).lean();
    if (!countryDoc && !meta) {
      return NextResponse.json({ error: "Country not found." }, { status: 404 });
    }

    const countryCode = countryDoc?.countryCode ?? meta!.code;
    const higherCount = await Country.countDocuments({
      enabled: true,
      totalEligibleSpendingUSD: { $gt: countryDoc?.totalEligibleSpendingUSD ?? 0 },
    });

    const since = getUtcPeriodStart(period);
    const txMatch: Record<string, unknown> = {
      countryCode,
      isEligible: true,
      paymentStatus: "verified",
    };
    if (since) txMatch.verifiedAt = { $gte: since };

    const [historyAgg, leaders, recentTx] = await Promise.all([
      Transaction.aggregate<{ _id: string; totalUSD: number; count: number }>([
        { $match: txMatch },
        {
          $group: {
            _id: {
              $dateToString: {
                format: period === "24h" ? "%Y-%m-%d %H:00" : "%Y-%m-%d",
                date: "$verifiedAt",
              },
            },
            totalUSD: { $sum: "$normalizedAmountUSD" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      User.find({ countryCode, isSuspended: false, totalVerifiedPurchases: { $gt: 0 } })
        .sort({ totalEligibleSpendingUSD: -1 })
        .limit(20)
        .lean(),
      Transaction.find({ countryCode, isEligible: true, paymentStatus: "verified" })
        .sort({ verifiedAt: -1 })
        .limit(12)
        .select("username productName verifiedAt")
        .lean(),
    ]);

    return NextResponse.json({
      configured: true,
      country: {
        countryCode,
        countryName: countryDoc?.countryName ?? meta!.name,
        slug: countryDoc?.slug ?? meta!.slug,
        flag: countryDoc?.flag ?? meta?.flag ?? getFlagEmoji(countryCode),
        region: countryDoc?.region ?? meta?.region ?? "Global",
        globalRank: countryDoc ? higherCount + 1 : null,
        totalSpendingUSD: Number((countryDoc?.totalEligibleSpendingUSD ?? 0).toFixed(2)),
        participants: countryDoc?.totalParticipants ?? 0,
        transactions: countryDoc?.successfulTransactions ?? 0,
      },
      history: historyAgg.map((h) => ({
        label: h._id,
        amountUSD: Number(h.totalUSD.toFixed(2)),
        transactions: h.count,
      })),
      leaders: leaders.map((u, idx) => ({
        countryRank: idx + 1,
        username: u.username,
        totalSpendingUSD:
          u.profileVisibility?.showSpending !== false
            ? Number((u.totalEligibleSpendingUSD ?? 0).toFixed(2))
            : 0,
        purchases: u.totalVerifiedPurchases ?? 0,
      })),
      recentActivity: recentTx.map((t) => ({
        username: t.username,
        productName: t.productName,
        timestamp: t.verifiedAt,
      })),
    });
  } catch (err) {
    console.error("[COUNTRY_DETAIL_ERROR]", err);
    return NextResponse.json({ error: "Failed to load country details." }, { status: 500 });
  }
}
