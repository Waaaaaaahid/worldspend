import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function matchesSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const expectedToken = process.env.ADMIN_SETUP_TOKEN;
  const providedToken = request.headers.get("x-admin-setup-token") || "";
  if (!expectedToken || expectedToken.length < 32 || !matchesSecret(providedToken, expectedToken)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const requestedUsername = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  if (!email || !password || password.length < 12) {
    return NextResponse.json({ error: "Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters) in Render." }, { status: 503 });
  }

  try {
    const db = await connectDB();
    if (!db) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

    const locks = db.connection.collection("admin_setup_locks");
    await locks.createIndex({ setupKey: 1 }, { unique: true });
    try {
      await locks.insertOne({ setupKey: "initial-admin-setup", startedAt: new Date(), status: "running" });
    } catch {
      return NextResponse.json({ error: "Admin setup has already been used or is currently running." }, { status: 409 });
    }

    try {
      const existing = await User.findOne({ email });
      const baseUsername = requestedUsername || email.split("@")[0].replace(/[^a-z0-9_]/g, "_").slice(0, 24) || "worldspend_admin";
      const username = existing?.username || baseUsername;

      if (!existing && await User.findOne({ username })) {
        throw new Error("ADMIN_USERNAME is already taken. Choose another in Render.");
      }

      const passwordHash = await bcrypt.hash(password, 12);
      if (existing) {
        existing.username = username;
        existing.passwordHash = passwordHash;
        existing.role = "admin";
        existing.isVerified = true;
        existing.isSuspended = false;
        existing.isDemo = false;
        await existing.save();
      } else {
        await User.create({ username, email, passwordHash, countryCode: "IN", role: "admin", isVerified: true, isSuspended: false, isDemo: false });
      }

      await locks.updateOne({ setupKey: "initial-admin-setup" }, { $set: { status: "completed", completedAt: new Date(), email } });
      return NextResponse.json({ success: true, message: "Admin account is ready. Remove ADMIN_SETUP_TOKEN from Render now." });
    } catch (error) {
      await locks.deleteOne({ setupKey: "initial-admin-setup", status: "running" });
      throw error;
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Admin setup failed." }, { status: 500 });
  }
}
