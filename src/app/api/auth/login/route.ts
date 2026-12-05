import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/geo";

const LoginSchema = z.object({
  emailOrUsername: z.string().min(2),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkRateLimit(`auth:login:${ip}`, 25, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many login attempts. Try again shortly." }, { status: 429 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Set DATABASE_URL in environment variables." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials format." }, { status: 400 });
    }

    await connectDB();
    const identifier = parsed.data.emailOrUsername.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: "Invalid email/username or password." }, { status: 401 });
    }

    if (user.isSuspended) {
      return NextResponse.json({ error: "This account has been suspended." }, { status: 403 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email/username or password." }, { status: 401 });
    }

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
    console.error("[AUTH_LOGIN_ERROR]", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
