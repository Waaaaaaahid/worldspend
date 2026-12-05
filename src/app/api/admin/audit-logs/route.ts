import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AuditLog } from "@/models/AuditLog";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({
      logs: logs.map((l) => ({ ...l, id: String(l._id) })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to fetch audit logs." }, { status: 500 });
  }
}
