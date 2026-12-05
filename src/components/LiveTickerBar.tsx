"use client";

import Link from "next/link";
import type { CountryLeaderboardRow } from "@/lib/leaderboard";

export function LiveTickerBar({ countries }: { countries: CountryLeaderboardRow[] }) {
  if (!countries || countries.length === 0) return null;

  const items = [...countries, ...countries];

  return (
    <div className="border-b border-[#1E293B] bg-[#0B0E13] overflow-hidden select-none">
      <div className="ws-ticker-track flex items-center gap-8 py-2 whitespace-nowrap">
        {items.map((c, idx) => (
          <Link
            key={`${c.countryCode}-${idx}`}
            href={`/country/${c.slug}`}
            className="inline-flex items-center gap-2 text-[11px] font-mono-num hover:text-[#38BDF8] transition-colors"
          >
            <span className="text-[#94A3B8]">#{c.rank}</span>
            <span>{c.flag}</span>
            <span className="font-semibold text-[#F8FAFC]">{c.countryCode}</span>
            <span className="text-[#38BDF8]">
              ${c.totalSpendingUSD.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
            {c.movement === "up" && <span className="text-[#10B981]">▲+{c.delta}</span>}
            {c.movement === "down" && <span className="text-[#EF4444]">▼-{c.delta}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
