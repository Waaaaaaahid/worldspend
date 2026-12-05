import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Order } from "@/models/Order";
import { getPaymentGateway } from "@/lib/payments";
import { settleVerifiedOrder } from "@/lib/payments/settlement";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/geo";
import { stripMongoOperators } from "@/lib/sanitize";

const VerifySchema = z.object({
  orderId: z.string().min(1),
  gatewayOrderId: z.string().min(1),
  gatewayPaymentId: z.string().min(1),
  gatewaySignature: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkRateLimit(`payments:verify:${ip}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many verification attempts." }, { status: 429 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    const body = stripMongoOperators(await req.json());
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(parsed.data.orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const gateway = getPaymentGateway(order.gateway);
    const verification = await gateway.verifyPayment({
      gatewayOrderId: parsed.data.gatewayOrderId,
      gatewayPaymentId: parsed.data.gatewayPaymentId,
      gatewaySignature: parsed.data.gatewaySignature,
    });

    if (!verification.verified || !verification.gatewayTransactionId) {
      return NextResponse.json(
        { verified: false, error: verification.reason ?? "Payment verification failed." },
        { status: 400 }
      );
    }

    const settlement = await settleVerifiedOrder({
      orderId: String(order._id),
      gateway: order.gateway,
      gatewayTransactionId: verification.gatewayTransactionId,
    });

    return NextResponse.json({
      verified: true,
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      transactionId: settlement.transactionId,
    });
  } catch (err) {
    console.error("[PAYMENT_VERIFY_ERROR]", err);
    return NextResponse.json({ error: "Server payment verification failed." }, { status: 500 });
  }
}
