import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Transaction } from "@/models/Transaction";
import { User } from "@/models/User";
import { Country } from "@/models/Country";
import { Order } from "@/models/Order";
import { Refund } from "@/models/Refund";

export async function GET() {
  try {
    await requireAdmin();
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }

    await connectDB();

    const [
      verifiedAgg,
      totalCustomers,
      participatingCountries,
      pendingOrders,
      refundCount,
      failedOrders,
      recentTransactions,
      revenueSeries,
      countryBreakdown,
      productPerformance,
    ] = await Promise.all([
      Transaction.aggregate<{ totalUSD: number; count: number }>([
        { $match: { isEligible: true, paymentStatus: "verified" } },
        { $group: { _id: null, totalUSD: { $sum: "$normalizedAmountUSD" }, count: { $sum: 1 } } },
      ]),
      User.countDocuments({ role: { $ne: "admin" } }),
      Country.countDocuments({ enabled: true, successfulTransactions: { $gt: 0 } }),
      Order.countDocuments({ status: { $in: ["created", "pending"] } }),
      Refund.countDocuments({}),
      Order.countDocuments({ status: "failed" }),
      Transaction.find({}).sort({ createdAt: -1 }).limit(10).lean(),
      Transaction.aggregate<{ _id: string; revenueUSD: number; count: number }>([
        { $match: { isEligible: true, paymentStatus: "verified" } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$verifiedAt" } },
            revenueUSD: { $sum: "$normalizedAmountUSD" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 30 },
      ]),
      Country.find({ enabled: true })
        .sort({ totalEligibleSpendingUSD: -1 })
        .limit(8)
        .select("countryCode countryName totalEligibleSpendingUSD successfulTransactions")
        .lean(),
      Transaction.aggregate<{ _id: string; revenueUSD: number; units: number }>([
        { $match: { isEligible: true, paymentStatus: "verified" } },
        {
          $group: {
            _id: "$productName",
            revenueUSD: { $sum: "$normalizedAmountUSD" },
            units: { $sum: 1 },
          },
        },
        { $sort: { revenueUSD: -1 } },
        { $limit: 8 },
      ]),
    ]);

    return NextResponse.json({
      stats: {
        totalEligibleSpendingUSD: Number((verifiedAgg[0]?.totalUSD ?? 0).toFixed(2)),
        totalSuccessfulPayments: verifiedAgg[0]?.count ?? 0,
        totalCustomers,
        participatingCountries,
        pendingPayments: pendingOrders,
        refunds: refundCount,
        failedPayments: failedOrders,
      },
      recentTransactions: recentTransactions.map((t) => ({
        id: String(t._id),
        username: t.username,
        productName: t.productName,
        normalizedAmountUSD: t.normalizedAmountUSD,
        countryCode: t.countryCode,
        paymentStatus: t.paymentStatus,
        refundStatus: t.refundStatus,
        createdAt: t.createdAt,
      })),
      charts: {
        revenueSeries: revenueSeries.map((r) => ({
          date: r._id,
          revenueUSD: Number(r.revenueUSD.toFixed(2)),
          count: r.count,
        })),
        countryBreakdown,
        productPerformance,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to load admin overview." }, { status: 500 });
  }
}
