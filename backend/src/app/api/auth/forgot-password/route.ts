import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { sendTransactionalEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/geo";

const Schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkRateLimit(`auth:forgot:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase();
    const user = await User.findOne({ email });

    if (user) {
      const token = crypto.randomBytes(24).toString("hex");
      user.resetPasswordToken = token;
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const appUrl = process.env.APP_URL || "http://localhost:3000";
      await sendTransactionalEmail({
        to: email,
        subject: "Reset your WORLD SPEND password",
        html: `<p>Click to reset your password (valid for 1 hour): <a href="${appUrl}/reset-password?token=${token}">Reset Password</a></p>`,
      });
    }

    // Always return generic success to prevent email enumeration
    return NextResponse.json({
      message: "If an account exists with that email, a password reset link has been sent.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to process request." }, { status: 500 });
  }
}
