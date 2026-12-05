"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Award, Activity } from "lucide-react";
import { ComparisonChart } from "@/components/ComparisonChart";
import { QuickBoostWidget } from "@/components/QuickBoostWidget";
import type { TimePeriod } from "@/lib/leaderboard";

interface CountryDetailData {
  configured: boolean;
  country: {
    countryCode: string;
    countryName: string;
    slug: string;
    flag: string;
    region: string;
    globalRank: number | null;
    totalSpendingUSD: number;
    participants: number;
    transactions: number;
  } | null;
  history: Array<{ label: string; amountUSD: number; transactions: number }>;
  leaders: Array<{
    countryRank: number;
    username: string;
    totalSpendingUSD: number;
    purchases: number;
  }>;
  recentActivity: Array<{ username: string; productName: string; timestamp: string }>;
}

export default function CountryDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const [period, setPeriod] = useState<TimePeriod>("30d");
  const [data, setData] = useState<CountryDetailData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/countries/${encodeURIComponent(slug)}?period=${period}`)
      .then((r) => r.json())
      .then((d: CountryDetailData) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug, period]);

  if (loading && !data) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-[#94A3B8]">
        Loading country telemetry...
      </div>
    );
  }

  if (!data?.country) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
        <p className="text-lg font-semibold">Country not found.</p>
        <Link href="/countries" className="text-xs text-[#38BDF8] hover:underline">
          ← Back to all countries
        </Link>
      </div>
    );
  }

  const { country, history, leaders, recentActivity } = data;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div>
        <Link
          href="/countries"
          className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Countries
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1E293B]">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{country.flag}</span>
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8]">
                {country.region} · {country.countryCode}
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                {country.countryName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#boost"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-[#38BDF8] text-[#060913] text-xs font-semibold hover:bg-[#7DD3FC]"
            >
              <span>Boost {country.countryName} ($1+)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/#compare"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded border border-[#1E293B] bg-[#0D1322] text-xs font-medium hover:border-[#38BDF8]"
            >
              <span>Compare Country</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#38BDF8]" />
            </Link>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
          <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">Global Rank</div>
            <div className="font-mono-num text-3xl font-bold text-[#38BDF8] mt-1">
              {country.globalRank ? `#${country.globalRank}` : "—"}
            </div>
          </div>
          <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              Total Verified Spending
            </div>
            <div className="font-mono-num text-2xl sm:text-3xl font-bold mt-1">
              ${country.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              Participants
            </div>
            <div className="font-mono-num text-3xl font-bold mt-1">{country.participants}</div>
          </div>
          <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              Successful Transactions
            </div>
            <div className="font-mono-num text-3xl font-bold mt-1">{country.transactions}</div>
          </div>
        </div>
      </div>

      {/* Historical Spending Chart */}
      <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold">Historical Spending (USD)</h2>
            <p className="text-xs text-[#94A3B8]">UTC-normalized verified purchase volume</p>
          </div>
          <div className="inline-flex rounded border border-[#1E293B] bg-[#060913] p-0.5">
            {(["24h", "7d", "30d", "90d", "all-time"] as TimePeriod[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-[11px] uppercase rounded transition-colors ${
                  period === p
                    ? "bg-[#38BDF8] text-[#060913] font-semibold"
                    : "text-[#94A3B8] hover:text-[#F8FAFC]"
                }`}
              >
                {p === "all-time" ? "All Time" : p}
              </button>
            ))}
          </div>
        </div>

        <ComparisonChart
          data={history.map((h) => ({ label: h.label, valueA: h.amountUSD }))}
          labelA={`${country.countryName} Verified Spending`}
          height={260}
        />
      </div>

      {/* Country Leaders & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold">COUNTRY LEADERS</h2>
          <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E293B] text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4 text-right">Verified Spending</th>
                  <th className="py-3 px-4 text-right">Purchases</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B] text-sm">
                {leaders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-xs text-[#94A3B8]">
                      No verified participants in {country.countryName} yet.
                    </td>
                  </tr>
                ) : (
                  leaders.map((u) => (
                    <tr key={u.username} className="hover:bg-[#151E32]">
                      <td className="py-3 px-4 font-mono-num text-[#38BDF8]">#{u.countryRank}</td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/profile/${u.username}`}
                          className="font-medium hover:text-[#38BDF8] flex items-center gap-1.5"
                        >
                          <Award className="w-3.5 h-3.5 text-[#38BDF8]" />@{u.username}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-semibold">
                        ${u.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-[#94A3B8]">
                        {u.purchases}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-bold">RECENT COUNTRY ACTIVITY</h2>
          <div className="border border-[#1E293B] rounded bg-[#0D1322] divide-y divide-[#1E293B]">
            {recentActivity.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-[#94A3B8]">
                No recent verified activity for {country.countryName}.
              </div>
            ) : (
              recentActivity.map((act, idx) => (
                <div key={idx} className="px-4 py-3.5 flex items-start gap-3">
                  <Activity className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />
                  <div className="text-xs">
                    <Link href={`/profile/${act.username}`} className="font-semibold hover:text-[#38BDF8]">
                      {act.username}
                    </Link>{" "}
                    purchased <span className="text-[#38BDF8]">{act.productName}</span>
                    <div className="text-[10px] font-mono-num text-[#94A3B8] mt-0.5">
                      {new Date(act.timestamp).toUTCString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Direct Boost Widget for this Country */}
      <QuickBoostWidget defaultCountry={country.countryCode} />
    </div>
  );
}
