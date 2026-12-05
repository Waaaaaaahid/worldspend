import crypto from "crypto";
import type {
  GatewayOrderInput,
  GatewayOrderResult,
  GatewayVerifyInput,
  GatewayVerifyResult,
  PaymentGatewayAdapter,
} from "./types";

export class RazorpayAdapter implements PaymentGatewayAdapter {
  readonly name = "razorpay" as const;

  private get keyId(): string | undefined {
    return process.env.RAZORPAY_KEY_ID || undefined;
  }

  private get keySecret(): string | undefined {
    return process.env.RAZORPAY_KEY_SECRET || undefined;
  }

  private get webhookSecret(): string | undefined {
    return process.env.RAZORPAY_WEBHOOK_SECRET || undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.keyId && this.keySecret);
  }

  async createOrder(input: GatewayOrderInput): Promise<GatewayOrderResult> {
    if (!this.keyId || !this.keySecret) {
      return {
        configured: false,
        gateway: "razorpay",
        error:
          "Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured in environment variables.",
      };
    }

    const amountSubunits = Math.round(input.amount * 100);
    const auth = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountSubunits,
        currency: input.currency.toUpperCase(),
        receipt: input.orderNumber,
        notes: {
          orderNumber: input.orderNumber,
          username: input.customerName,
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return {
        configured: true,
        gateway: "razorpay",
        error: `Razorpay order creation failed: ${errBody}`,
      };
    }

    const data = (await res.json()) as { id: string; amount: number; currency: string };
    return {
      configured: true,
      gateway: "razorpay",
      gatewayOrderId: data.id,
      checkoutPayload: {
        keyId: this.keyId,
        orderId: data.id,
        amount: data.amount,
        currency: data.currency,
        name: "WORLD SPEND",
        description: `Order ${input.orderNumber}`,
        prefill: {
          name: input.customerName,
          email: input.customerEmail,
        },
      },
    };
  }

  async verifyPayment(input: GatewayVerifyInput): Promise<GatewayVerifyResult> {
    if (!this.keySecret) {
      return { verified: false, reason: "Razorpay secret not configured." };
    }
    if (!input.gatewayOrderId || !input.gatewayPaymentId || !input.gatewaySignature) {
      return { verified: false, reason: "Missing Razorpay payment signature fields." };
    }

    const expected = crypto
      .createHmac("sha256", this.keySecret)
      .update(`${input.gatewayOrderId}|${input.gatewayPaymentId}`)
      .digest("hex");

    const valid = crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(input.gatewaySignature, "utf8")
    );

    if (!valid) {
      return { verified: false, reason: "Invalid Razorpay payment signature." };
    }

    return {
      verified: true,
      gatewayTransactionId: input.gatewayPaymentId,
    };
  }

  verifyWebhookSignature(rawBody: string, headers: Headers): boolean {
    if (!this.webhookSecret) return false;
    const signature = headers.get("x-razorpay-signature");
    if (!signature) return false;

    const expected = crypto
      .createHmac("sha256", this.webhookSecret)
      .update(rawBody)
      .digest("hex");

    try {
      return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
    } catch {
      return false;
    }
  }
}
