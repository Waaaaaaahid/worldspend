import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Order } from "@/models/Order";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    await connectDB();
    const order = await Order.findById(id)
      .select("orderNumber username email productName amount currency normalizedAmountUSD countryCode gateway status createdAt")
      .lean();
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: { ...order, id: String(order._id) } });
  } catch {
    return NextResponse.json({ error: "Failed to load order." }, { status: 500 });
  }
}
