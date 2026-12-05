import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Country } from "@/models/Country";
import { Transaction } from "@/models/Transaction";
import { getCountryByCode, getFlagEmoji } from "@/lib/countries-data";

async function getCountrySummary(code: string) {
  const upper = code.toUpperCase();
  const meta = getCountryByCode(upper);
  const doc = await Country.findOne({ countryCode: upper, enabled: true }).lean();
  const higher = doc
    ? await Country.countDocuments({
        enabled: true,
        totalEligibleSpendingUSD: { $gt: doc.totalEligibleSpendingUSD },
      })
    : 0;

  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const history = await Transaction.aggregate<{ _id: string; totalUSD: number }>([
    {
      $match: {
        countryCode: upper,
        isEligible: true,
        paymentStatus: "verified",
        verifiedAt: { $gte: since30d },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$verifiedAt" } },
        totalUSD: { $sum: "$normalizedAmountUSD" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return {
    countryCode: upper,
    countryName: doc?.countryName ?? meta?.name ?? upper,
    slug: doc?.slug ?? meta?.slug ?? upper.toLowerCase(),
    flag: doc?.flag ?? meta?.flag ?? getFlagEmoji(upper),
    rank: doc ? higher + 1 : null,
    totalSpendingUSD: Number((doc?.totalEligibleSpendingUSD ?? 0).toFixed(2)),
    participants: doc?.totalParticipants ?? 0,
    transactions: doc?.successfulTransactions ?? 0,
    history: history.map((h) => ({ date: h._id, amountUSD: Number(h.totalUSD.toFixed(2)) })),
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const a = (searchParams.get("a") || "US").toUpperCase();
    const b = (searchParams.get("b") || "IN").toUpperCase();

    if (!isDatabaseConfigured()) {
      const metaA = getCountryByCode(a);
      const metaB = getCountryByCode(b);
      return NextResponse.json({
        configured: false,
        a: {
          countryCode: a,
          countryName: metaA?.name ?? a,
          slug: metaA?.slug ?? a.toLowerCase(),
          flag: metaA?.flag ?? getFlagEmoji(a),
          rank: null,
          totalSpendingUSD: 0,
          participants: 0,
          transactions: 0,
          history: [],
        },
        b: {
          countryCode: b,
          countryName: metaB?.name ?? b,
          slug: metaB?.slug ?? b.toLowerCase(),
          flag: metaB?.flag ?? getFlagEmoji(b),
          rank: null,
          totalSpendingUSD: 0,
          participants: 0,
          transactions: 0,
          history: [],
        },
      });
    }

    await connectDB();
    const [countryA, countryB] = await Promise.all([getCountrySummary(a), getCountrySummary(b)]);
    return NextResponse.json({ configured: true, a: countryA, b: countryB });
  } catch (err) {
    console.error("[COMPARE_ERROR]", err);
    return NextResponse.json({ error: "Comparison failed." }, { status: 500 });
  }
}
