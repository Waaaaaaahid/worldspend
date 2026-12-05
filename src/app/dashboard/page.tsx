"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { Award, ArrowUpRight } from "lucide-react";

export default function DashboardOverviewPage() {
  return (
    <DashboardShell>
      {(data) => (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                Welcome back, @{data.user.username}
              </h1>
              <p className="text-xs text-[#94A3B8] mt-1">
                {data.user.flag} {data.user.countryName} ·{" "}
                {data.user.isVerified ? "Verified Email" : "Email Unverified"}
              </p>
            </div>
            <Link
              href={`/profile/${data.user.username}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[#1E293B] bg-[#0D1322] text-xs hover:border-[#38BDF8]"
            >
              <span>View Public Profile</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#38BDF8]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">My Eligible Spending</div>
              <div className="font-mono-num text-2xl font-bold mt-1">
                ${data.user.totalEligibleSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">My Global Rank</div>
              <div className="font-mono-num text-2xl font-bold text-[#38BDF8] mt-1">
                {data.user.globalRank ? `#${data.user.globalRank}` : "—"}
              </div>
            </div>
            <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">My Country Rank</div>
              <div className="font-mono-num text-2xl font-bold mt-1">
                {data.user.countryRank ? `#${data.user.countryRank}` : "—"}
              </div>
            </div>
            <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-[11px] uppercase text-[#94A3B8]">Verified Purchases</div>
              <div className="font-mono-num text-2xl font-bold mt-1">
                {data.user.totalVerifiedPurchases}
              </div>
            </div>
          </div>

          <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Recent Achievements</h2>
              <Link href="/dashboard/achievements" className="text-xs text-[#38BDF8] hover:underline">
                View All
              </Link>
            </div>
            {data.achievements.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">
                Complete a verified digital product purchase to unlock your first achievement.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.achievements.slice(0, 4).map((a) => (
                  <div key={a.id} className="p-3.5 rounded border border-[#1E293B] bg-[#060913] flex items-start gap-3">
                    <Award className="w-4 h-4 text-[#38BDF8] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold">{a.title}</div>
                      <div className="text-[11px] text-[#94A3B8]">{a.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
