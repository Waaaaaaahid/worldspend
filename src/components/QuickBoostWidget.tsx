"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { COUNTRIES_META, getCountryByCode } from "@/lib/countries-data";
import { ArrowUpRight, Lock, ShieldCheck } from "lucide-react";

const PRESET_AMOUNTS = [1, 5, 10, 25, 100];

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export function QuickBoostWidget({ defaultCountry }: { defaultCountry?: string }) {
  const router = useRouter();
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(5);
  const [customAmount, setCustomAmount] = useState("50");
  const [countryCode, setCountryCode] = useState(defaultCountry || "US");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [gatewayMsg, setGatewayMsg] = useState("");

  useEffect(() => {
    if (!defaultCountry) {
      fetch("/api/geo")
        .then((r) => r.json())
        .then((d: { countryCode?: string }) => {
          if (d.countryCode) setCountryCode(d.countryCode);
        })
        .catch(() => {});
    }
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: { user?: { username?: string; email?: string; countryCode?: string } }) => {
        if (d.user?.username) setUsername(d.user.username);
        if (d.user?.email) setEmail(d.user.email);
        if (!defaultCountry && d.user?.countryCode) setCountryCode(d.user.countryCode);
      })
      .catch(() => {});
  }, [defaultCountry]);

  const effectiveAmount =
    selectedPreset === "custom" ? Number(customAmount) || 0 : selectedPreset;
  const countryMeta = getCountryByCode(countryCode);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setGatewayMsg("");

    if (effectiveAmount < 1) {
      setError("Please enter an amount of at least $1.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders/boost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: effectiveAmount,
          currency: "USD",
          username,
          email,
          countryCode,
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
        setError(data.error || "Failed to initialize payment.");
        setSubmitting(false);
        return;
      }

      if (!data.gatewayConfigured || !data.checkoutPayload) {
        setGatewayMsg(
          data.gatewayError ||
            `Order ${data.order?.orderNumber} ($${effectiveAmount} USD for ${countryMeta?.name ?? countryCode}) is ready on the backend. Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET (or Cashfree keys) in .env to launch live/sandbox checkout.`
        );
        setSubmitting(false);
        return;
      }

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
            description: `Boost ${countryMeta?.name ?? countryCode}`,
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
                setError("Server payment verification failed.");
              }
            },
            modal: { ondismiss: () => setSubmitting(false) },
          });
          rzp.open();
        };
        document.body.appendChild(script);
      } else {
        setGatewayMsg(`Cashfree order ${data.order?.orderNumber} created.`);
        setSubmitting(false);
      }
    } catch {
      setError("Network error while creating payment.");
      setSubmitting(false);
    }
  };

  return (
    <div id="boost" className="p-6 sm:p-8 rounded border border-[#38BDF8]/40 bg-[#0D1322] space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1E293B] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8]">
            <Lock className="w-3.5 h-3.5" /> DIRECT COUNTRY & RANK CONTRIBUTION
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            PUT YOUR COUNTRY ON TOP
          </h2>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Pay $1, $5, $10, or any custom amount. Every verified payment pushes your country&apos;s
            global rank higher and records your name on the leaderboard.
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">Selected Boost</div>
          <div className="font-mono-num text-3xl font-bold text-[#38BDF8]">
            ${effectiveAmount > 0 ? effectiveAmount.toLocaleString("en-US") : "0"}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
          {error}
        </div>
      )}
      {gatewayMsg && (
        <div className="p-4 rounded border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-xs text-[#38BDF8]">
          {gatewayMsg}
        </div>
      )}

      <form onSubmit={handlePay} className="space-y-5">
        {/* Preset & Custom Amount Selector */}
        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-wider text-[#94A3B8]">
            Choose Amount (USD)
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {PRESET_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setSelectedPreset(amt)}
                className={`py-3 rounded border font-mono-num text-sm font-bold transition-colors ${
                  selectedPreset === amt
                    ? "border-[#38BDF8] bg-[#38BDF8] text-[#060913]"
                    : "border-[#1E293B] bg-[#060913] text-[#F8FAFC] hover:border-[#38BDF8]/60"
                }`}
              >
                ${amt}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedPreset("custom")}
              className={`py-3 rounded border text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedPreset === "custom"
                  ? "border-[#38BDF8] bg-[#38BDF8] text-[#060913]"
                  : "border-[#1E293B] bg-[#060913] text-[#38BDF8] hover:border-[#38BDF8]/60"
              }`}
            >
              Custom
            </button>
          </div>

          {selectedPreset === "custom" && (
            <div className="pt-2">
              <div className="relative max-w-xs">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-num text-sm text-[#38BDF8]">
                  $
                </span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  step="1"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Enter custom USD amount"
                  className="w-full pl-8 pr-4 py-2.5 text-sm font-mono-num bg-[#060913] border border-[#38BDF8]/60 rounded text-[#F8FAFC] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Country, Username, Email */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Country to Boost</label>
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
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Leaderboard Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. rahulx"
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Email (for receipt)</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
            <span>
              Server-verified via Razorpay / Cashfree. Rank updates immediately after verification.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded hover:bg-[#7DD3FC] disabled:opacity-50 shrink-0"
          >
            <span>
              {submitting
                ? "Initializing..."
                : `Pay $${effectiveAmount} & Boost ${countryMeta?.name ?? countryCode}`}
            </span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
