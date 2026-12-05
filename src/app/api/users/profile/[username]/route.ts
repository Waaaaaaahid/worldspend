import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { Achievement } from "@/models/Achievement";
import { Transaction } from "@/models/Transaction";
import { getCountryByCode, getFlagEmoji } from "@/lib/countries-data";

export async function GET(
  _req: Request,
  context: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await context.params;
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ configured: false, profile: null }, { status: 503 });
    }

    await connectDB();
    const user = await User.findOne({
      username: username.toLowerCase(),
      isSuspended: false,
    }).lean();

    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }

    const [higherGlobal, higherCountry, achievements, history] = await Promise.all([
      User.countDocuments({
        isSuspended: false,
        totalEligibleSpendingUSD: { $gt: user.totalEligibleSpendingUSD },
      }),
      User.countDocuments({
        isSuspended: false,
        countryCode: user.countryCode,
        totalEligibleSpendingUSD: { $gt: user.totalEligibleSpendingUSD },
      }),
      Achievement.find({ username: user.username }).sort({ awardedAt: -1 }).lean(),
      Transaction.aggregate<{ _id: string; totalUSD: number }>([
        { $match: { username: user.username, isEligible: true, paymentStatus: "verified" } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$verifiedAt" } },
            totalUSD: { $sum: "$normalizedAmountUSD" },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
      ]),
    ]);

    const vis = user.profileVisibility ?? {
      showSpending: true,
      showCountry: true,
      showPurchases: true,
      showAchievements: true,
    };

    const meta = getCountryByCode(user.countryCode);

    return NextResponse.json({
      configured: true,
      profile: {
        username: user.username,
        countryCode: vis.showCountry ? user.countryCode : null,
        countryName: vis.showCountry ? meta?.name ?? user.countryCode : "Private",
        flag: vis.showCountry ? meta?.flag ?? getFlagEmoji(user.countryCode) : "🌐",
        globalRank: user.totalVerifiedPurchases > 0 ? higherGlobal + 1 : null,
        countryRank: user.totalVerifiedPurchases > 0 ? higherCountry + 1 : null,
        totalSpendingUSD: vis.showSpending ? Number((user.totalEligibleSpendingUSD ?? 0).toFixed(2)) : null,
        verifiedPurchases: vis.showPurchases ? user.totalVerifiedPurchases ?? 0 : null,
        achievements: vis.showAchievements
          ? achievements.map((a) => ({
              code: a.code,
              title: a.title,
              description: a.description,
              tier: a.tier,
              awardedAt: a.awardedAt,
            }))
          : [],
        spendingHistory: vis.showSpending
          ? history.map((h) => ({ date: h._id, amountUSD: Number(h.totalUSD.toFixed(2)) }))
          : [],
        joinedAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("[PUBLIC_PROFILE_ERROR]", err);
    return NextResponse.json({ error: "Failed to load profile." }, { status: 500 });
  }
}
