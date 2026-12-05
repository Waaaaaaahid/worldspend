import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { getPaymentGateway } from "@/lib/payments";
import { WebhookEvent } from "@/models/WebhookEvent";
import { Order } from "@/models/Order";
import { settleVerifiedOrder, reverseRefundedTransaction } from "@/lib/payments/settlement";

export async function POST(req: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }

    const rawBody = await req.text();
    const adapter = getPaymentGateway("razorpay");
    const signatureOk = adapter.verifyWebhookSignature(rawBody, req.headers);

    if (!signatureOk) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    await connectDB();
    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string } };
        refund?: { entity?: { id?: string; payment_id?: string } };
      };
    };

    const eventType = payload.event || "unknown";
    const eventId =
      req.headers.get("x-razorpay-event-id") ||
      `${eventType}:${payload.payload?.payment?.entity?.id || payload.payload?.refund?.entity?.id || Date.now()}`;

    const duplicate = await WebhookEvent.findOne({ gateway: "razorpay", eventId }).lean();
    if (duplicate) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    await WebhookEvent.create({
      gateway: "razorpay",
      eventId,
      eventType,
      signatureVerified: true,
      payload,
    });

    if (eventType === "payment.captured") {
      const payment = payload.payload?.payment?.entity;
      if (payment?.id && payment?.order_id) {
        const order = await Order.findOne({ gatewayOrderId: payment.order_id });
        if (order) {
          await settleVerifiedOrder({
            orderId: String(order._id),
            gateway: "razorpay",
            gatewayTransactionId: payment.id,
          });
        }
      }
    } else if (eventType === "refund.processed" || eventType === "payment.dispute.lost") {
      const refund = payload.payload?.refund?.entity;
      const paymentId = refund?.payment_id || payload.payload?.payment?.entity?.id;
      if (paymentId) {
        await reverseRefundedTransaction({
          gateway: "razorpay",
          gatewayTransactionId: paymentId,
          gatewayRefundId: refund?.id || `rzp-dispute-${paymentId}`,
          refundStatus: eventType === "refund.processed" ? "refunded" : "chargeback",
          reason: eventType,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[RAZORPAY_WEBHOOK_ERROR]", err);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
