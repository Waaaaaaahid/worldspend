import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Country } from "@/models/Country";
import { User } from "@/models/User";
import { Product } from "@/models/Product";
import { COUNTRIES_META } from "@/lib/countries-data";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/geo";
import { escapeRegex } from "@/lib/sanitize";

export async function GET(req: Request) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkRateLimit(`search:${ip}`, 60, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    if (!q || q.length < 2) {
      return NextResponse.json({ countries: [], users: [], products: [] });
    }

    if (!isDatabaseConfigured()) {
      const matchedCountries = COUNTRIES_META.filter(
        (c) =>
          c.name.toLowerCase().includes(q.toLowerCase()) ||
          c.code.toLowerCase().includes(q.toLowerCase())
      )
        .slice(0, 5)
        .map((c) => ({ countryName: c.name, countryCode: c.code, slug: c.slug, flag: c.flag }));
      return NextResponse.json({ countries: matchedCountries, users: [], products: [] });
    }

    await connectDB();
    const regex = new RegExp(escapeRegex(q), "i");

    const [countries, users, products] = await Promise.all([
      Country.find({ enabled: true, $or: [{ countryName: regex }, { countryCode: regex }] })
        .limit(5)
        .select("countryName countryCode slug flag")
        .lean(),
      User.find({ isSuspended: false, username: regex })
        .limit(5)
        .select("username countryCode totalEligibleSpendingUSD")
        .lean(),
      Product.find({ status: "active", $or: [{ name: regex }, { category: regex }] })
        .limit(5)
        .select("name slug price currency category")
        .lean(),
    ]);

    return NextResponse.json({ countries, users, products });
  } catch {
    return NextResponse.json({ error: "Search failed." }, { status: 500 });
  }
}
