import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Transaction } from "@/models/Transaction";
import { getCountryByCode, getFlagEmoji } from "@/lib/countries-data";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit") || "25"), 100);
    const country = searchParams.get("country")?.toUpperCase();

    if (!isDatabaseConfigured()) {
      return NextResponse.json({ configured: false, items: [] });
    }

    await connectDB();
    const match: Record<string, unknown> = {
      isEligible: true,
      paymentStatus: "verified",
    };
    if (country && country !== "ALL") match.countryCode = country;

    const txs = await Transaction.find(match)
      .sort({ verifiedAt: -1 })
      .limit(limit)
      .select("username productName countryCode normalizedAmountUSD verifiedAt isDemo")
      .lean();

    const items = txs.map((t) => {
      const meta = getCountryByCode(t.countryCode);
      return {
        id: String(t._id),
        username: t.username,
        productName: t.productName,
        countryCode: t.countryCode,
        countryName: meta?.name ?? t.countryCode,
        flag: meta?.flag ?? getFlagEmoji(t.countryCode),
        timestamp: t.verifiedAt,
        amountUSD: t.normalizedAmountUSD,
        isDemo: Boolean(t.isDemo),
        summary: `${t.username} purchased ${t.productName} · ${meta?.name ?? t.countryCode}`,
      };
    });

    return NextResponse.json({ configured: true, items });
  } catch {
    return NextResponse.json({ error: "Failed to load activity." }, { status: 500 });
  }
}
