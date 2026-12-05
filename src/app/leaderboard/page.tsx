"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Award } from "lucide-react";
import { COUNTRIES_META } from "@/lib/countries-data";
import { RankBadgeSvg } from "@/components/RankBadgeSvg";
import type { IndividualLeaderboardRow, TimePeriod } from "@/lib/leaderboard";

export default function LeaderboardPage() {
  const [items, setItems] = useState<IndividualLeaderboardRow[]>([]);
  const [period, setPeriod] = useState<TimePeriod>("all-time");
  const [country, setCountry] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(
      `/api/leaderboard/individuals?period=${period}&country=${country}&search=${encodeURIComponent(
        search
      )}&limit=50`
    )
      .then((r) => r.json())
      .then((d: { items?: IndividualLeaderboardRow[] }) => setItems(d.items ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period, country, search]);

  const top3 = items.slice(0, 3);
  const rest = items.slice(3);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
            VERIFIED INDIVIDUAL RANKINGS
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            GLOBAL LEADERBOARD
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2">
            Rankings are computed strictly from server-verified, non-refunded transactions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search username..."
              className="pl-8 pr-3 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="px-3 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded text-[#F8FAFC]"
          >
            <option value="ALL">All Countries</option>
            {COUNTRIES_META.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/boost"
              className="px-4 py-2 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded hover:bg-[#7DD3FC]"
            >
              Enter Leaderboard ($1+)
            </Link>
          </div>
          <div className="inline-flex rounded border border-[#1E293B] bg-[#0D1322] p-0.5">
            {(["all-time", "monthly", "weekly", "daily"] as TimePeriod[]).map((p) => (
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
      </div>

      {/* Top 3 Podium (#2 Left, #1 Center Elevated, #3 Right on desktop) */}
      {!loading && top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 md:items-end gap-6 pt-2">
          {top3.map((leader) => {
            const isFirst = leader.rank === 1;
            const orderCls =
              leader.rank === 1
                ? "order-1 md:order-2 md:py-9 md:-translate-y-2"
                : leader.rank === 2
                ? "order-2 md:order-1"
                : "order-3 md:order-3";
            const accent =
              leader.rank === 1
                ? "border-amber-400/80 bg-gradient-to-br from-amber-500/20 via-[#0D1322] to-[#060913] shadow-[0_0_45px_-10px_rgba(251,191,36,0.5)]"
                : leader.rank === 2
                ? "border-slate-300/60 bg-gradient-to-br from-slate-300/12 via-[#0D1322] to-[#060913] shadow-[0_0_30px_-14px_rgba(203,213,225,0.3)]"
                : "border-orange-400/60 bg-gradient-to-br from-orange-500/14 via-[#0D1322] to-[#060913] shadow-[0_0_30px_-14px_rgba(251,146,60,0.3)]";
            const label =
              leader.rank === 1
                ? { text: "GLOBAL #1 · GOLD", cls: "text-amber-300 border-amber-400/40 bg-amber-400/10" }
                : leader.rank === 2
                ? { text: "RANK #2 · SILVER", cls: "text-slate-200 border-slate-300/40 bg-slate-300/10" }
                : { text: "RANK #3 · BRONZE", cls: "text-orange-300 border-orange-400/40 bg-orange-400/10" };
            return (
              <Link
                key={leader.username}
                href={`/profile/${leader.username}`}
                className={`p-6 rounded border ${accent} ${orderCls} hover:-translate-y-1.5 transition-all duration-300 space-y-4`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded border font-mono-num text-[10px] font-bold tracking-widest uppercase ${label.cls}`}
                  >
                    {label.text}
                  </span>
                  <RankBadgeSvg rank={leader.rank} size={isFirst ? 56 : 36} />
                </div>
                <div className="flex items-center gap-3">
                  <span className={isFirst ? "text-4xl" : "text-3xl"}>{leader.flag}</span>
                  <div>
                    <div className={`font-display font-bold text-[#F8FAFC] ${isFirst ? "text-2xl" : "text-xl"}`}>
                      @{leader.username}
                    </div>
                    <div className="text-xs text-[#94A3B8]">{leader.countryName}</div>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#1E293B] flex items-baseline justify-between">
                  <span className="text-xs text-[#94A3B8]">Verified Spend</span>
                  <span className={`font-mono-num font-bold text-[#F8FAFC] ${isFirst ? "text-2xl" : "text-xl"}`}>
                    ${leader.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Remaining Participants Table */}
      <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1E293B] text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              <th className="py-3.5 px-4">Rank</th>
              <th className="py-3.5 px-4">Username</th>
              <th className="py-3.5 px-4">Country</th>
              <th className="py-3.5 px-4 text-right">Eligible Spending</th>
              <th className="py-3.5 px-4 text-right">Purchases</th>
              <th className="py-3.5 px-4 text-right">Badge</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B] text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-xs text-[#94A3B8]">
                  Loading global rankings...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-xs text-[#94A3B8]">
                  No verified participants found for this filter.
                </td>
              </tr>
            ) : (
              (top3.length > 0 ? rest : items).map((u) => (
                <tr key={u.username} className="hover:bg-[#151E32] transition-colors">
                  <td className="py-3.5 px-4 font-mono-num text-[#38BDF8]">#{u.rank}</td>
                  <td className="py-3.5 px-4">
                    <Link
                      href={`/profile/${u.username}`}
                      className="font-medium hover:text-[#38BDF8]"
                    >
                      @{u.username}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {u.flag} {u.countryName}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num font-semibold">
                    ${u.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num text-[#94A3B8]">
                    {u.purchases}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#1E293B] bg-[#060913] text-[10px] text-[#38BDF8]">
                      <Award className="w-3 h-3" /> {u.topAchievement}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
