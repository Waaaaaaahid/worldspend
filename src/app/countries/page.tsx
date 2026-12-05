"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ArrowUp, ArrowDown, Minus, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import type { CountryLeaderboardRow, TimePeriod } from "@/lib/leaderboard";

export default function CountriesPage() {
  const [items, setItems] = useState<CountryLeaderboardRow[]>([]);
  const [total, setTotal] = useState(0);
  const [period, setPeriod] = useState<TimePeriod>("all-time");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 20;

  useEffect(() => {
    setLoading(true);
    fetch(
      `/api/countries?period=${period}&search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`
    )
      .then((r) => r.json())
      .then((d: { items?: CountryLeaderboardRow[]; total?: number }) => {
        setItems(d.items ?? []);
        setTotal(d.total ?? 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period, search, page]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
            INTERNATIONAL DIRECTORY
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            ALL COUNTRIES
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2">
            Search and compare every participating nation on the Global Spending Index.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or ISO code..."
              className="pl-8 pr-3 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div className="inline-flex rounded border border-[#1E293B] bg-[#0D1322] p-0.5">
            {(["all-time", "monthly", "weekly", "daily"] as TimePeriod[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPeriod(p);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-wider rounded transition-colors ${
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

      <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1E293B] text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              <th className="py-3.5 px-4">Rank</th>
              <th className="py-3.5 px-4">Country</th>
              <th className="py-3.5 px-4">Region</th>
              <th className="py-3.5 px-4 text-right">Verified Spending</th>
              <th className="py-3.5 px-4 text-right">Participants</th>
              <th className="py-3.5 px-4 text-right">Transactions</th>
              <th className="py-3.5 px-4 text-right">Movement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B] text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-xs text-[#94A3B8]">
                  Loading countries...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-xs text-[#94A3B8]">
                  No countries matched your filter.
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.countryCode} className="hover:bg-[#151E32] transition-colors">
                  <td className="py-3.5 px-4 font-mono-num text-[#38BDF8] font-semibold">
                    #{String(c.rank).padStart(2, "0")}
                  </td>
                  <td className="py-3.5 px-4">
                    <Link
                      href={`/country/${c.slug}`}
                      className="flex items-center gap-2.5 font-medium hover:text-[#38BDF8]"
                    >
                      <span className="text-lg">{c.flag}</span>
                      <span>{c.countryName}</span>
                      <span className="text-[11px] font-mono-num text-[#94A3B8]">{c.countryCode}</span>
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#94A3B8]">{c.region}</td>
                  <td className="py-3.5 px-4 text-right font-mono-num font-semibold">
                    ${c.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num text-[#94A3B8]">
                    {c.participants.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num text-[#94A3B8]">
                    {c.transactions.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num text-xs">
                    {c.movement === "up" && (
                      <span className="inline-flex items-center gap-1 text-[#10B981]">
                        <ArrowUp className="w-3.5 h-3.5" /> +{c.delta}
                      </span>
                    )}
                    {c.movement === "down" && (
                      <span className="inline-flex items-center gap-1 text-[#EF4444]">
                        <ArrowDown className="w-3.5 h-3.5" /> -{c.delta}
                      </span>
                    )}
                    {c.movement === "same" && (
                      <span className="inline-flex items-center gap-1 text-[#94A3B8]">
                        <Minus className="w-3.5 h-3.5" /> 0
                      </span>
                    )}
                    {c.movement === "new" && (
                      <span className="inline-flex items-center gap-1 text-[#38BDF8]">
                        <Sparkles className="w-3.5 h-3.5" /> NEW
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-[#94A3B8]">
        <span>
          Page {page} of {totalPages} ({total} countries)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-2 border border-[#1E293B] rounded bg-[#0D1322] disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-2 border border-[#1E293B] rounded bg-[#0D1322] disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
