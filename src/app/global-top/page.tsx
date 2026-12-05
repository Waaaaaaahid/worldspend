import { connection } from "next/server";
import Link from "next/link";
import { getCountryLeaderboard, getIndividualLeaderboard } from "@/lib/leaderboard";
import { ArrowUpRight, Crown, Globe2 } from "lucide-react";

export default async function GlobalTopPage() {
  await connection();
  const [countries, individuals] = await Promise.all([
    getCountryLeaderboard({ period: "all-time", limit: 5 }),
    getIndividualLeaderboard({ period: "all-time", limit: 5 }),
  ]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div>
        <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
          EXECUTIVE SNAPSHOT
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">GLOBAL TOP</h1>
        <p className="text-sm text-[#94A3B8] mt-2">
          The highest-ranking nations and verified individual participants on WORLD SPEND.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-[#38BDF8]" /> Top 5 Countries
            </h2>
            <Link href="/countries" className="text-xs text-[#38BDF8] flex items-center gap-1">
              All Countries <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#1E293B]">
            {countries.items.length === 0 ? (
              <p className="py-8 text-xs text-[#94A3B8]">No verified country totals yet.</p>
            ) : (
              countries.items.map((c) => (
                <Link
                  key={c.countryCode}
                  href={`/country/${c.slug}`}
                  className="py-3.5 flex items-center justify-between hover:text-[#38BDF8]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-xs text-[#38BDF8]">#{c.rank}</span>
                    <span>{c.flag}</span>
                    <span className="text-sm font-medium">{c.countryName}</span>
                  </div>
                  <span className="font-mono-num text-sm font-semibold">
                    ${c.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#38BDF8]" /> Top 5 Leaders
            </h2>
            <Link href="/leaderboard" className="text-xs text-[#38BDF8] flex items-center gap-1">
              Full Leaderboard <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#1E293B]">
            {individuals.items.length === 0 ? (
              <p className="py-8 text-xs text-[#94A3B8]">No verified individual leaders yet.</p>
            ) : (
              individuals.items.map((u) => (
                <Link
                  key={u.username}
                  href={`/profile/${u.username}`}
                  className="py-3.5 flex items-center justify-between hover:text-[#38BDF8]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-xs text-[#38BDF8]">#{u.rank}</span>
                    <span>{u.flag}</span>
                    <span className="text-sm font-medium">@{u.username}</span>
                  </div>
                  <span className="font-mono-num text-sm font-semibold">
                    ${u.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
