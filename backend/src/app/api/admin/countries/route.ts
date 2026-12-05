import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Country } from "@/models/Country";
import { AuditLog } from "@/models/AuditLog";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const countries = await Country.find({}).sort({ totalEligibleSpendingUSD: -1 }).lean();
    return NextResponse.json({
      countries: countries.map((c) => ({ ...c, id: String(c._id) })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch countries." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const { countryId, enabled } = (await req.json()) as { countryId?: string; enabled?: boolean };
    if (!countryId || typeof enabled !== "boolean") {
      return NextResponse.json({ error: "countryId and enabled required." }, { status: 400 });
    }

    const country = await Country.findById(countryId);
    if (!country) return NextResponse.json({ error: "Country not found." }, { status: 404 });

    const prev = country.enabled;
    country.enabled = enabled;
    await country.save();

    await AuditLog.create({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: enabled ? "COUNTRY_ENABLED" : "COUNTRY_DISABLED",
      targetType: "Country",
      targetId: country.countryCode,
      previousValue: { enabled: prev },
      newValue: { enabled },
    });

    return NextResponse.json({ ok: true, enabled });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update country." }, { status: 500 });
  }
}
