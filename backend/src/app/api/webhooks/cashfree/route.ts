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
    const adapter = getPaymentGateway("cashfree");
    const signatureOk = adapter.verifyWebhookSignature(rawBody, req.headers);

    if (!signatureOk) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    await connectDB();
    const payload = JSON.parse(rawBody) as {
      type?: string;
      data?: {
        order?: { order_id?: string };
        payment?: { cf_payment_id?: string };
        refund?: { cf_refund_id?: string; cf_payment_id?: string; refund_status?: string };
      };
    };

    const eventType = payload.type || "unknown";
    const eventId = `${eventType}:${payload.data?.payment?.cf_payment_id || payload.data?.refund?.cf_refund_id || Date.now()}`;

    const duplicate = await WebhookEvent.findOne({ gateway: "cashfree", eventId }).lean();
    if (duplicate) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    await WebhookEvent.create({
      gateway: "cashfree",
      eventId,
      eventType,
      signatureVerified: true,
      payload,
    });

    if (eventType === "PAYMENT_SUCCESS_WEBHOOK") {
      const orderNumber = payload.data?.order?.order_id;
      const cfPaymentId = payload.data?.payment?.cf_payment_id;
      if (orderNumber && cfPaymentId) {
        const order = await Order.findOne({ orderNumber });
        if (order) {
          await settleVerifiedOrder({
            orderId: String(order._id),
            gateway: "cashfree",
            gatewayTransactionId: String(cfPaymentId),
          });
        }
      }
    } else if (eventType === "REFUND_STATUS_WEBHOOK" && payload.data?.refund?.refund_status === "SUCCESS") {
      const refund = payload.data.refund;
      if (refund.cf_payment_id && refund.cf_refund_id) {
        await reverseRefundedTransaction({
          gateway: "cashfree",
          gatewayTransactionId: String(refund.cf_payment_id),
          gatewayRefundId: String(refund.cf_refund_id),
          refundStatus: "refunded",
          reason: eventType,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[CASHFREE_WEBHOOK_ERROR]", err);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
