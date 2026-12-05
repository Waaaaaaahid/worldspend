import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const SettingsSchema = z.object({
  countryCode: z.string().length(2).optional(),
  profileVisibility: z
    .object({
      showSpending: z.boolean(),
      showCountry: z.boolean(),
      showPurchases: z.boolean(),
      showAchievements: z.boolean(),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = SettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
    }

    await connectDB();
    const updates: Record<string, unknown> = {};
    if (parsed.data.countryCode) updates.countryCode = parsed.data.countryCode.toUpperCase();
    if (parsed.data.profileVisibility) updates.profileVisibility = parsed.data.profileVisibility;

    const updated = await User.findByIdAndUpdate(
      session.userId,
      { $set: updates },
      { new: true }
    ).select("username countryCode profileVisibility");

    return NextResponse.json({ user: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
