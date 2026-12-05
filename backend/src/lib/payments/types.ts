export type SupportedGateway = "razorpay" | "cashfree";

export interface GatewayOrderInput {
  orderNumber: string;
  amount: number;
  currency: string;
  customerEmail: string;
  customerName: string;
  returnUrl: string;
}

export interface GatewayOrderResult {
  configured: boolean;
  gateway: SupportedGateway;
  gatewayOrderId?: string;
  checkoutPayload?: Record<string, unknown>;
  error?: string;
}

export interface GatewayVerifyInput {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature?: string;
}

export interface GatewayVerifyResult {
  verified: boolean;
  gatewayTransactionId?: string;
  reason?: string;
}

export interface PaymentGatewayAdapter {
  readonly name: SupportedGateway;
  isConfigured(): boolean;
  createOrder(input: GatewayOrderInput): Promise<GatewayOrderResult>;
  verifyPayment(input: GatewayVerifyInput): Promise<GatewayVerifyResult>;
  verifyWebhookSignature(rawBody: string, headers: Headers): boolean;
}

export interface GatewayStatusInfo {
  activeProvider: SupportedGateway;
  razorpayConfigured: boolean;
  cashfreeConfigured: boolean;
  mode: "sandbox" | "live" | "unconfigured";
  supportedNote: string;
}
