import crypto from "crypto";
import type {
  GatewayOrderInput,
  GatewayOrderResult,
  GatewayVerifyInput,
  GatewayVerifyResult,
  PaymentGatewayAdapter,
} from "./types";

export class CashfreeAdapter implements PaymentGatewayAdapter {
  readonly name = "cashfree" as const;

  private get appId(): string | undefined {
    return process.env.CASHFREE_APP_ID || undefined;
  }

  private get secretKey(): string | undefined {
    return process.env.CASHFREE_SECRET_KEY || undefined;
  }

  private get webhookSecret(): string | undefined {
    return process.env.CASHFREE_WEBHOOK_SECRET || process.env.CASHFREE_SECRET_KEY || undefined;
  }

  private get baseUrl(): string {
    return process.env.CASHFREE_ENV === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";
  }

  isConfigured(): boolean {
    return Boolean(this.appId && this.secretKey);
  }

  async createOrder(input: GatewayOrderInput): Promise<GatewayOrderResult> {
    if (!this.appId || !this.secretKey) {
      return {
        configured: false,
        gateway: "cashfree",
        error:
          "Cashfree credentials (CASHFREE_APP_ID, CASHFREE_SECRET_KEY) are not configured in environment variables.",
      };
    }

    const res = await fetch(`${this.baseUrl}/orders`, {
      method: "POST",
      headers: {
        "x-client-id": this.appId,
        "x-client-secret": this.secretKey,
        "x-api-version": "2023-08-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        order_id: input.orderNumber,
        order_amount: Number(input.amount.toFixed(2)),
        order_currency: input.currency.toUpperCase(),
        customer_details: {
          customer_id: input.customerName.replace(/[^a-zA-Z0-9_-]/g, "_"),
          customer_email: input.customerEmail,
          customer_phone: "9999999999",
        },
        order_meta: {
          return_url: input.returnUrl,
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return {
        configured: true,
        gateway: "cashfree",
        error: `Cashfree order creation failed: ${errBody}`,
      };
    }

    const data = (await res.json()) as {
      cf_order_id?: string;
      order_id: string;
      payment_session_id?: string;
    };

    return {
      configured: true,
      gateway: "cashfree",
      gatewayOrderId: data.cf_order_id || data.order_id,
      checkoutPayload: {
        paymentSessionId: data.payment_session_id,
        orderId: data.order_id,
        environment: process.env.CASHFREE_ENV === "production" ? "production" : "sandbox",
      },
    };
  }

  async verifyPayment(input: GatewayVerifyInput): Promise<GatewayVerifyResult> {
    if (!this.appId || !this.secretKey) {
      return { verified: false, reason: "Cashfree credentials not configured." };
    }

    const res = await fetch(`${this.baseUrl}/orders/${encodeURIComponent(input.gatewayOrderId)}/payments`, {
      headers: {
        "x-client-id": this.appId,
        "x-client-secret": this.secretKey,
        "x-api-version": "2023-08-01",
      },
    });

    if (!res.ok) {
      return { verified: false, reason: "Failed to verify order with Cashfree API." };
    }

    const payments = (await res.json()) as Array<{
      cf_payment_id?: string;
      payment_status?: string;
    }>;

    const success = payments.find((p) => p.payment_status === "SUCCESS");
    if (!success || !success.cf_payment_id) {
      return { verified: false, reason: "No successful Cashfree payment found for order." };
    }

    return {
      verified: true,
      gatewayTransactionId: String(success.cf_payment_id),
    };
  }

  verifyWebhookSignature(rawBody: string, headers: Headers): boolean {
    if (!this.webhookSecret) return false;
    const signature = headers.get("x-webhook-signature");
    const timestamp = headers.get("x-webhook-timestamp");
    if (!signature || !timestamp) return false;

    const expected = crypto
      .createHmac("sha256", this.webhookSecret)
      .update(`${timestamp}${rawBody}`)
      .digest("base64");

    try {
      return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
    } catch {
      return false;
    }
  }
}
