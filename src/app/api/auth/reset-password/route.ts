import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth";

const Schema = z.object({
  token: z.string().min(10),
  password: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    const body = await req.json();
    const parsed = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid token or password (min 8 chars)." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({
      resetPasswordToken: parsed.data.token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json({ error: "Reset token is invalid or expired." }, { status: 400 });
    }

    user.passwordHash = await hashPassword(parsed.data.password);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return NextResponse.json({ message: "Password updated successfully. You can now sign in." });
  } catch {
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }
}
