import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/geo";
import { sendTransactionalEmail } from "@/lib/email";

const RegisterSchema = z.object({
  username: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Username may only contain letters, numbers, and underscores"),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  countryCode: z.string().length(2).default("US"),
});

export async function POST(req: Request) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkRateLimit(`auth:register:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many registration attempts. Try again shortly." }, { status: 429 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set DATABASE_URL in environment variables." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await connectDB();
    const username = parsed.data.username.toLowerCase();
    const email = parsed.data.email.toLowerCase();
    const countryCode = parsed.data.countryCode.toUpperCase();

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing && existing.passwordHash) {
      return NextResponse.json(
        { error: "An account with that email or username already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const verifyToken = crypto.randomBytes(24).toString("hex");

    let user;
    if (existing && !existing.passwordHash) {
      // Guest checkout user claiming their account
      existing.passwordHash = passwordHash;
      existing.countryCode = countryCode;
      existing.emailVerifyToken = verifyToken;
      user = await existing.save();
    } else {
      user = await User.create({
        username,
        email,
        passwordHash,
        countryCode,
        role: "customer",
        isVerified: false,
        emailVerifyToken: verifyToken,
      });
    }

    const appUrl = process.env.APP_URL || "http://localhost:3000";
    await sendTransactionalEmail({
      to: email,
      subject: "Verify your WORLD SPEND account",
      html: `<p>Welcome to WORLD SPEND, <strong>${username}</strong>.</p><p>Verify your email: <a href="${appUrl}/verify-email?token=${verifyToken}">Verify Email</a></p>`,
    });

    await setSessionCookie({
      userId: String(user._id),
      username: user.username,
      email: user.email,
      role: user.role,
      countryCode: user.countryCode,
    });

    return NextResponse.json({
      user: {
        id: String(user._id),
        username: user.username,
        email: user.email,
        role: user.role,
        countryCode: user.countryCode,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    console.error("[AUTH_REGISTER_ERROR]", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
