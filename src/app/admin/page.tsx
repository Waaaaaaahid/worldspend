"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { ComparisonChart } from "@/components/ComparisonChart";

interface OverviewData {
  stats: {
    totalEligibleSpendingUSD: number;
    totalSuccessfulPayments: number;
    totalCustomers: number;
    participatingCountries: number;
    pendingPayments: number;
    refunds: number;
    failedPayments: number;
  };
  recentTransactions: Array<{
    id: string;
    username: string;
    productName: string;
    normalizedAmountUSD: number;
    countryCode: string;
    paymentStatus: string;
    createdAt: string;
  }>;
  charts: {
    revenueSeries: Array<{ date: string; revenueUSD: number; count: number }>;
  };
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: OverviewData | null) => setData(d))
      .catch(() => {});
  }, []);

  return (
    <AdminShell>
      {!data ? (
        <div className="text-xs text-[#94A3B8]">Loading admin overview...</div>
      ) : (
        <div className="space-y-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Admin Overview</h1>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">Verified Eligible Spend</div>
              <div className="font-mono-num text-xl font-bold mt-1">
                ${data.stats.totalEligibleSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="p-4 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">Successful Payments</div>
              <div className="font-mono-num text-xl font-bold mt-1 text-[#10B981]">
                {data.stats.totalSuccessfulPayments}
              </div>
            </div>
            <div className="p-4 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">Customers</div>
              <div className="font-mono-num text-xl font-bold mt-1">{data.stats.totalCustomers}</div>
            </div>
            <div className="p-4 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">Pending / Refunds / Failed</div>
              <div className="font-mono-num text-xl font-bold mt-1">
                {data.stats.pendingPayments} / {data.stats.refunds} / {data.stats.failedPayments}
              </div>
            </div>
          </div>

          <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-3">
            <h2 className="font-display text-lg font-bold">Verified Revenue Over Time (USD)</h2>
            <ComparisonChart
              data={data.charts.revenueSeries.map((r) => ({ label: r.date, valueA: r.revenueUSD }))}
              labelA="Daily Verified Revenue (USD)"
              height={220}
            />
          </div>

          <div className="border border-[#1E293B] rounded bg-[#0D1322] overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#1E293B] text-xs font-semibold">
              Recent Verified & Pending Transactions
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#1E293B] text-[#94A3B8]">
                  <th className="py-2.5 px-4">User</th>
                  <th className="py-2.5 px-4">Product</th>
                  <th className="py-2.5 px-4">Country</th>
                  <th className="py-2.5 px-4 text-right">USD</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {data.recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#94A3B8]">
                      No transactions yet.
                    </td>
                  </tr>
                ) : (
                  data.recentTransactions.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 px-4">@{t.username}</td>
                      <td className="py-2.5 px-4">{t.productName}</td>
                      <td className="py-2.5 px-4 font-mono-num">{t.countryCode}</td>
                      <td className="py-2.5 px-4 text-right font-mono-num">
                        ${t.normalizedAmountUSD.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-num uppercase">
                        {t.paymentStatus}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
