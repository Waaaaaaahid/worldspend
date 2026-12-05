import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim();
    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .select("-passwordHash -resetPasswordToken -emailVerifyToken")
      .lean();

    return NextResponse.json({
      users: users.map((u) => ({ ...u, id: String(u._id) })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const { userId, isSuspended } = (await req.json()) as {
      userId?: string;
      isSuspended?: boolean;
    };
    if (!userId || typeof isSuspended !== "boolean") {
      return NextResponse.json({ error: "userId and isSuspended are required." }, { status: 400 });
    }

    const target = await User.findById(userId);
    if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (target.role === "admin") {
      return NextResponse.json({ error: "Cannot suspend an admin account." }, { status: 400 });
    }

    const prev = target.isSuspended;
    target.isSuspended = isSuspended;
    await target.save();

    await AuditLog.create({
      actorId: admin.userId,
      actorEmail: admin.email,
      action: isSuspended ? "USER_SUSPENDED" : "USER_RESTORED",
      targetType: "User",
      targetId: String(target._id),
      previousValue: { isSuspended: prev },
      newValue: { isSuspended },
    });

    return NextResponse.json({ ok: true, isSuspended });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ error: err.message }, { status: err.message === "UNAUTHORIZED" ? 401 : 403 });
    }
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
