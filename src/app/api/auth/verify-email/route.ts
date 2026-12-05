import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { User } from "@/models/User";

export async function POST(req: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    const { token } = (await req.json()) as { token?: string };
    if (!token) {
      return NextResponse.json({ error: "Verification token is required." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ emailVerifyToken: token });
    if (!user) {
      return NextResponse.json({ error: "Invalid or expired verification token." }, { status: 400 });
    }

    user.isVerified = true;
    user.emailVerifyToken = undefined;
    await user.save();

    return NextResponse.json({ message: "Email verified successfully." });
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
