"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

interface OrderInfo {
  id: string;
  orderNumber: string;
  username: string;
  email: string;
  productName: string;
  amount: number;
  currency: string;
  normalizedAmountUSD: number;
  status: string;
}

function SuccessInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [password, setPassword] = useState("");
  const [claimMsg, setClaimMsg] = useState("");
  const [claimErr, setClaimErr] = useState("");

  useEffect(() => {
    if (!orderId) return;
    fetch(`/api/orders/${encodeURIComponent(orderId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { order?: OrderInfo } | null) => setOrder(d?.order ?? null))
      .catch(() => {});
  }, [orderId]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setClaimErr("");
    setClaimMsg("");
    const res = await fetch("/api/auth/claim-purchases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: order.email, password }),
    });
    const d = (await res.json()) as { message?: string; error?: string };
    if (res.ok) setClaimMsg(d.message || "Account activated!");
    else setClaimErr(d.error || "Unable to claim account.");
  };

  return (
    <div className="max-w-lg mx-auto p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-6">
      <div className="flex items-center gap-3 text-[#10B981]">
        <CheckCircle2 className="w-7 h-7" />
        <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Order Status</h1>
      </div>

      {order ? (
        <div className="space-y-2 text-xs border-t border-b border-[#1E293B] py-4">
          <div className="flex justify-between">
            <span className="text-[#94A3B8]">Order Number</span>
            <span className="font-mono-num">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#94A3B8]">Product</span>
            <span>{order.productName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#94A3B8]">Verification Status</span>
            <span className="font-mono-num uppercase text-[#38BDF8]">{order.status}</span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#94A3B8]">Loading verified order telemetry...</p>
      )}

      {order && (
        <form onSubmit={handleClaim} className="space-y-3 pt-2">
          <div className="text-xs font-semibold">Optional: Activate Your Customer Account</div>
          <p className="text-[11px] text-[#94A3B8]">
            Set a password for {order.email} to manage your dashboard and public profile.
          </p>
          {claimMsg && <div className="text-xs text-[#10B981]">{claimMsg}</div>}
          {claimErr && <div className="text-xs text-[#EF4444]">{claimErr}</div>}
          <input
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create password (min 8 chars)"
            className="w-full px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
          />
          <button
            type="submit"
            className="w-full py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded"
          >
            Claim Purchase History
          </button>
        </form>
      )}

      <div className="flex items-center justify-between text-xs pt-2">
        <Link href="/leaderboard" className="text-[#38BDF8] hover:underline">
          View Leaderboard
        </Link>
        <Link href="/dashboard" className="text-[#94A3B8] hover:text-[#F8FAFC]">
          Go to Dashboard →
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="px-4 py-16">
      <Suspense fallback={<div className="text-center text-xs text-[#94A3B8]">Loading...</div>}>
        <SuccessInner />
      </Suspense>
    </div>
  );
}
