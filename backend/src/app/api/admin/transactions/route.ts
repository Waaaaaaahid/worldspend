import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Transaction } from "@/models/Transaction";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim();
    const country = searchParams.get("country")?.toUpperCase();
    const status = searchParams.get("status");

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { gatewayTransactionId: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
      ];
    }
    if (country && country !== "ALL") query.countryCode = country;
    if (status && status !== "ALL") {
      if (status === "refunded") {
        query.refundStatus = { $in: ["refunded", "chargeback"] };
      } else {
        query.paymentStatus = status;
      }
    }

    const items = await Transaction.find(query).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({
      transactions: items.map((t) => ({ ...t, id: String(t._id) })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch transactions." }, { status: 500 });
  }
}
