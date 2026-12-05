import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/geo";

const ClaimSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkRateLimit(`auth:claim:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }

    const body = await req.json();
    const parsed = ClaimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email and password (min 8 chars) required." }, { status: 400 });
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: "No guest purchase history found for that email." }, { status: 404 });
    }

    if (user.passwordHash) {
      return NextResponse.json(
        { error: "This account already has a password. Please sign in instead." },
        { status: 409 }
      );
    }

    user.passwordHash = await hashPassword(parsed.data.password);
    await user.save();

    await setSessionCookie({
      userId: String(user._id),
      username: user.username,
      email: user.email,
      role: user.role,
      countryCode: user.countryCode,
    });

    return NextResponse.json({
      message: "Purchase history claimed and account activated.",
      username: user.username,
    });
  } catch {
    return NextResponse.json({ error: "Unable to claim account." }, { status: 500 });
  }
}
