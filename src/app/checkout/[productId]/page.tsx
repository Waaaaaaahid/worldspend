"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, AlertTriangle, Lock } from "lucide-react";
import { COUNTRIES_META } from "@/lib/countries-data";

interface ProductSummary {
  _id: string;
  name: string;
  price: number;
  currency: string;
  category: string;
}

interface GeoResult {
  countryCode: string;
  countryName: string;
  confidence: "high" | "medium" | "low";
  proxyOrVpnSuspected: boolean;
}

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const params = useParams<{ productId: string }>();
  const router = useRouter();
  const productId = params?.productId ?? "";

  const [product, setProduct] = useState<ProductSummary | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("US");
  const [geo, setGeo] = useState<GeoResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [gatewayMessage, setGatewayMessage] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/geo").then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ])
      .then(([prodRes, geoRes, meRes]) => {
        const list = (prodRes as { products?: ProductSummary[] }).products ?? [];
        const found = list.find((p) => p._id === productId) ?? null;
        setProduct(found);

        const g = geoRes as GeoResult;
        setGeo(g);
        if (g.countryCode) setCountryCode(g.countryCode);

        const user = (meRes as { user?: { username?: string; email?: string; countryCode?: string } }).user;
        if (user?.username) setUsername(user.username);
        if (user?.email) setEmail(user.email);
        if (user?.countryCode) setCountryCode(user.countryCode);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [productId]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setError("");
    setGatewayMessage("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product._id,
          username,
          email,
          countryCode,
          billingCountryCode: countryCode,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        order?: { id: string; orderNumber: string; gateway: string };
        gatewayConfigured?: boolean;
        checkoutPayload?: Record<string, unknown>;
        gatewayError?: string;
      };

      if (!res.ok) {
        setError(data.error || "Could not create order.");
        setSubmitting(false);
        return;
      }

      if (!data.gatewayConfigured || !data.checkoutPayload) {
        setGatewayMessage(
          data.gatewayError ||
            `Order ${data.order?.orderNumber} was created on the backend, but payment gateway credentials are not configured yet. Configure RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET or CASHFREE_APP_ID / CASHFREE_SECRET_KEY in .env to process real sandbox/live payments.`
        );
        setSubmitting(false);
        return;
      }

      // Razorpay Checkout integration
      if (data.order?.gateway === "razorpay") {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
          if (!window.Razorpay) {
            setError("Failed to load Razorpay Checkout SDK.");
            setSubmitting(false);
            return;
          }
          const rzp = new window.Razorpay({
            key: data.checkoutPayload!.keyId,
            amount: data.checkoutPayload!.amount,
            currency: data.checkoutPayload!.currency,
            name: "WORLD SPEND",
            description: data.checkoutPayload!.description,
            order_id: data.checkoutPayload!.orderId,
            prefill: data.checkoutPayload!.prefill,
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              const verifyRes = await fetch("/api/payments/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: data.order!.id,
                  gatewayOrderId: response.razorpay_order_id,
                  gatewayPaymentId: response.razorpay_payment_id,
                  gatewaySignature: response.razorpay_signature,
                }),
              });
              if (verifyRes.ok) {
                router.push(`/checkout/success?orderId=${data.order!.id}`);
              } else {
                setError("Server-side payment signature verification failed.");
              }
            },
            modal: {
              ondismiss: () => setSubmitting(false),
            },
          });
          rzp.open();
        };
        document.body.appendChild(script);
      } else {
        setGatewayMessage(
          `Cashfree order ${data.order?.orderNumber} created. Redirecting or configure Cashfree Drop-in SDK with paymentSessionId.`
        );
        setSubmitting(false);
      }
    } catch {
      setError("Network error during checkout.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-[900px] mx-auto px-4 py-16 text-xs text-[#94A3B8]">Loading checkout...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-16 space-y-4">
        <p className="text-lg font-semibold">Product not found.</p>
        <Link href="/products" className="text-xs text-[#38BDF8] hover:underline">
          ← Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleCheckout} className="lg:col-span-7 p-6 sm:p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-5">
          <div className="flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#38BDF8]">
            <Lock className="w-3.5 h-3.5" /> VERIFIED CHECKOUT
          </div>
          <h1 className="font-display text-2xl font-bold">Participant & Billing Details</h1>
          <p className="text-xs text-[#94A3B8]">
            No mandatory account required. You can optionally claim your purchase history after
            payment verification.
          </p>

          {error && (
            <div className="p-3 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
              {error}
            </div>
          )}

          {gatewayMessage && (
            <div className="p-4 rounded border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-xs text-[#38BDF8] space-y-1">
              <div className="font-semibold">Gateway Configuration Required</div>
              <p>{gatewayMessage}</p>
            </div>
          )}

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Public Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_92"
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Email Address (for receipt & claim)</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Country Attribution</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
            >
              {COUNTRIES_META.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
            {geo && (
              <p className="text-[11px] text-[#94A3B8] mt-1.5 flex items-center gap-1.5">
                {geo.proxyOrVpnSuspected && <AlertTriangle className="w-3.5 h-3.5 text-[#38BDF8]" />}
                <span>
                  Detected: {geo.countryName} ({geo.confidence} confidence). Please confirm or
                  correct your country above.
                </span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded hover:bg-[#7DD3FC] disabled:opacity-50"
          >
            {submitting ? "Initializing Secure Order..." : `Pay ${product.currency} ${product.price.toFixed(2)}`}
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] space-y-4">
            <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#94A3B8]">
              ORDER SUMMARY
            </div>
            <div className="text-lg font-display font-bold">{product.name}</div>
            <div className="text-xs text-[#94A3B8]">{product.category}</div>
            <div className="pt-4 border-t border-[#1E293B] flex items-baseline justify-between">
              <span className="text-xs text-[#94A3B8]">Total</span>
              <span className="font-mono-num text-2xl font-bold text-[#38BDF8]">
                {product.currency} {product.price.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="p-4 rounded border border-[#1E293B] bg-[#0D1322] flex items-start gap-2.5 text-xs text-[#94A3B8]">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span>
              All payments are verified server-side via cryptographic gateway signatures before any
              leaderboard update is recorded.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
