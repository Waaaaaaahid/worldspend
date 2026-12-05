import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models/Notification";

export async function PATCH(req: Request) {
  try {
    const session = await requireAuth();
    const { notificationId } = (await req.json()) as { notificationId?: string };
    await connectDB();

    if (notificationId) {
      await Notification.updateOne(
        { _id: notificationId, userId: session.userId },
        { $set: { read: true } }
      );
    } else {
      await Notification.updateMany({ userId: session.userId }, { $set: { read: true } });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update notifications." }, { status: 500 });
  }
}
