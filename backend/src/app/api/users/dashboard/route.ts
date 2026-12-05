import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { Transaction } from "@/models/Transaction";
import { Achievement } from "@/models/Achievement";
import { Notification } from "@/models/Notification";
import { getCountryByCode, getFlagEmoji } from "@/lib/countries-data";

export async function GET() {
  try {
    const session = await requireAuth();
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }

    await connectDB();
    const user = await User.findById(session.userId).lean();
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const [higherGlobal, higherCountry, transactions, achievements, notifications] =
      await Promise.all([
        User.countDocuments({
          isSuspended: false,
          totalEligibleSpendingUSD: { $gt: user.totalEligibleSpendingUSD },
        }),
        User.countDocuments({
          isSuspended: false,
          countryCode: user.countryCode,
          totalEligibleSpendingUSD: { $gt: user.totalEligibleSpendingUSD },
        }),
        Transaction.find({ username: user.username }).sort({ createdAt: -1 }).limit(100).lean(),
        Achievement.find({ username: user.username }).sort({ awardedAt: -1 }).lean(),
        Notification.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50).lean(),
      ]);

    const meta = getCountryByCode(user.countryCode);

    return NextResponse.json({
      user: {
        id: String(user._id),
        username: user.username,
        email: user.email,
        countryCode: user.countryCode,
        countryName: meta?.name ?? user.countryCode,
        flag: meta?.flag ?? getFlagEmoji(user.countryCode),
        isVerified: user.isVerified,
        role: user.role,
        profileVisibility: user.profileVisibility,
        totalEligibleSpendingUSD: Number((user.totalEligibleSpendingUSD ?? 0).toFixed(2)),
        totalVerifiedPurchases: user.totalVerifiedPurchases ?? 0,
        globalRank: user.totalVerifiedPurchases > 0 ? higherGlobal + 1 : null,
        countryRank: user.totalVerifiedPurchases > 0 ? higherCountry + 1 : null,
      },
      transactions: transactions.map((t) => ({
        id: String(t._id),
        gatewayTransactionId: t.gatewayTransactionId,
        productName: t.productName,
        originalAmount: t.originalAmount,
        originalCurrency: t.originalCurrency,
        normalizedAmountUSD: t.normalizedAmountUSD,
        paymentStatus: t.paymentStatus,
        refundStatus: t.refundStatus,
        createdAt: t.createdAt,
      })),
      achievements: achievements.map((a) => ({
        id: String(a._id),
        code: a.code,
        title: a.title,
        description: a.description,
        tier: a.tier,
        awardedAt: a.awardedAt,
      })),
      notifications: notifications.map((n) => ({
        id: String(n._id),
        type: n.type,
        title: n.title,
        message: n.message,
        read: n.read,
        createdAt: n.createdAt,
      })),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load dashboard." }, { status: 500 });
  }
}
