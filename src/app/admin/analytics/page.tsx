"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { ComparisonChart } from "@/components/ComparisonChart";

interface OverviewCharts {
  charts: {
    revenueSeries: Array<{ date: string; revenueUSD: number; count: number }>;
    countryBreakdown: Array<{
      countryCode: string;
      countryName: string;
      totalEligibleSpendingUSD: number;
      successfulTransactions: number;
    }>;
    productPerformance: Array<{ _id: string; revenueUSD: number; units: number }>;
  };
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<OverviewCharts | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: OverviewCharts | null) => setData(d))
      .catch(() => {});
  }, []);

  return (
    <AdminShell>
      <div className="space-y-8">
        <h1 className="font-display text-2xl font-bold">Analytics</h1>

        {data && (
          <>
            <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-3">
              <h2 className="font-display text-lg font-bold">Purchase & Revenue Trends</h2>
              <ComparisonChart
                data={data.charts.revenueSeries.map((r) => ({
                  label: r.date,
                  valueA: r.revenueUSD,
                  valueB: r.count * 10,
                }))}
                labelA="Revenue (USD)"
                labelB="Purchase Volume (Scaled x10)"
                height={240}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-3">
                <h2 className="font-display text-lg font-bold">Spending by Country</h2>
                <div className="space-y-2 text-xs">
                  {data.charts.countryBreakdown.map((c) => (
                    <div key={c.countryCode} className="flex justify-between py-1.5 border-b border-[#1E293B]">
                      <span>{c.countryName}</span>
                      <span className="font-mono-num">
                        ${(c.totalEligibleSpendingUSD ?? 0).toFixed(2)} ({c.successfulTransactions})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-3">
                <h2 className="font-display text-lg font-bold">Product Performance</h2>
                <div className="space-y-2 text-xs">
                  {data.charts.productPerformance.length === 0 ? (
                    <p className="text-[#94A3B8]">No verified product sales yet.</p>
                  ) : (
                    data.charts.productPerformance.map((p) => (
                      <div key={p._id} className="flex justify-between py-1.5 border-b border-[#1E293B]">
                        <span>{p._id}</span>
                        <span className="font-mono-num">
                          ${p.revenueUSD.toFixed(2)} ({p.units} sold)
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
