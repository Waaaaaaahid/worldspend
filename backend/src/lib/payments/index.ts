import { RazorpayAdapter } from "./razorpay";
import { CashfreeAdapter } from "./cashfree";
import type { GatewayStatusInfo, PaymentGatewayAdapter, SupportedGateway } from "./types";

const razorpay = new RazorpayAdapter();
const cashfree = new CashfreeAdapter();

export function getActiveGatewayName(): SupportedGateway {
  const envProvider = (process.env.PAYMENT_PROVIDER || "razorpay").toLowerCase();
  return envProvider === "cashfree" ? "cashfree" : "razorpay";
}

export function getPaymentGateway(gateway?: SupportedGateway): PaymentGatewayAdapter {
  const target = gateway ?? getActiveGatewayName();
  return target === "cashfree" ? cashfree : razorpay;
}

export function getPaymentGatewayStatus(): GatewayStatusInfo {
  const active = getActiveGatewayName();
  const razorpayConfigured = razorpay.isConfigured();
  const cashfreeConfigured = cashfree.isConfigured();
  const activeConfigured = active === "cashfree" ? cashfreeConfigured : razorpayConfigured;

  let mode: GatewayStatusInfo["mode"] = "unconfigured";
  if (activeConfigured) {
    if (active === "razorpay") {
      mode = process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_") ? "live" : "sandbox";
    } else {
      mode = process.env.CASHFREE_ENV === "production" ? "live" : "sandbox";
    }
  }

  return {
    activeProvider: active,
    razorpayConfigured,
    cashfreeConfigured,
    mode,
    supportedNote:
      "Gateway availability and international currency support depend on your merchant account approval.",
  };
}
