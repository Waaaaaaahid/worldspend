import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SiteSettings } from "@/models/SiteSettings";
import { AuditLog } from "@/models/AuditLog";
import { getPaymentGatewayStatus } from "@/lib/payments";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    let settings = await SiteSettings.findOne({ key: "global" }).lean();
    if (!settings) {
      settings = await SiteSettings.create({ key: "global" });
    }

    return NextResponse.json({
      settings,
      gatewayStatus: getPaymentGatewayStatus(),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch settings." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const body = (await req.json()) as Record<string, unknown>;
    const allowedFields = [
      "announcement",
      "announcementEnabled",
      "heroHeadline",
      "heroSubline",
      "maintenanceMode",
      "supportedCurrencies",
    ];
    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (key in body) updates[key] = body[key];
    }

    const prev = await SiteSettings.findOne({ key: "global" }).lean();
    const updated = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      { $set: updates },
      { upsert: true, new: true }
    );

    await AuditLog.create({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: "SITE_SETTINGS_UPDATED",
      targetType: "SiteSettings",
      targetId: "global",
      previousValue: prev,
      newValue: updates,
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
