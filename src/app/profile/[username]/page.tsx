"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Award, Share2, Check, Copy, X, Globe2 } from "lucide-react";
import { ComparisonChart } from "@/components/ComparisonChart";

interface PublicProfile {
  username: string;
  countryCode: string | null;
  countryName: string;
  flag: string;
  globalRank: number | null;
  countryRank: number | null;
  totalSpendingUSD: number | null;
  verifiedPurchases: number | null;
  achievements: Array<{
    code: string;
    title: string;
    description: string;
    tier: string;
    awardedAt: string;
  }>;
  spendingHistory: Array<{ date: string; amountUSD: number }>;
  joinedAt: string;
}

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const username = params?.username ?? "";
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    fetch(`/api/users/profile/${encodeURIComponent(username)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { profile?: PublicProfile } | null) => setProfile(d?.profile ?? null))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 py-16 text-sm text-[#94A3B8]">
        Loading public profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 py-16 space-y-4">
        <h1 className="font-display text-2xl font-bold">Profile Not Found</h1>
        <p className="text-sm text-[#94A3B8]">
          No active public participant found with username @{username}.
        </p>
        <Link href="/leaderboard" className="text-xs text-[#38BDF8] hover:underline">
          ← Back to Global Leaderboard
        </Link>
      </div>
    );
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = `Check out @${profile.username} on WORLD SPEND — ${
    profile.globalRank ? `Global Rank #${profile.globalRank}` : "Verified Participant"
  } (${profile.countryName})`;

  const copyLink = () => {
    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-[#1E293B]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded border border-[#38BDF8]/40 bg-[#0D1322] flex items-center justify-center text-3xl">
            {profile.flag}
          </div>
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#38BDF8]">
              VERIFIED PARTICIPANT
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">@{profile.username}</h1>
            <p className="text-xs text-[#94A3B8] mt-1">{profile.countryName}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded hover:bg-[#7DD3FC]"
        >
          <Share2 className="w-4 h-4" />
          <span>Share Ranking Card</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">Global Rank</div>
          <div className="font-mono-num text-3xl font-bold text-[#38BDF8] mt-1">
            {profile.globalRank ? `#${profile.globalRank}` : "—"}
          </div>
        </div>
        <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">Country Rank</div>
          <div className="font-mono-num text-3xl font-bold mt-1">
            {profile.countryRank ? `#${profile.countryRank}` : "—"}
          </div>
        </div>
        <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">Eligible Spending</div>
          <div className="font-mono-num text-2xl font-bold mt-1">
            {profile.totalSpendingUSD !== null
              ? `$${profile.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
              : "Private"}
          </div>
        </div>
        <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322]">
          <div className="text-[11px] uppercase tracking-wider text-[#94A3B8]">Verified Purchases</div>
          <div className="font-mono-num text-3xl font-bold mt-1">
            {profile.verifiedPurchases !== null ? profile.verifiedPurchases : "Private"}
          </div>
        </div>
      </div>

      {/* Spending History */}
      {profile.totalSpendingUSD !== null && (
        <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] space-y-4">
          <h2 className="font-display text-xl font-bold">Verified Spending History</h2>
          <ComparisonChart
            data={profile.spendingHistory.map((h) => ({ label: h.date, valueA: h.amountUSD }))}
            labelA={`@${profile.username} (USD)`}
            height={220}
          />
        </div>
      )}

      {/* Achievements */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Achievements</h2>
        {profile.achievements.length === 0 ? (
          <div className="p-6 rounded border border-[#1E293B] bg-[#0D1322] text-xs text-[#94A3B8]">
            No public achievements displayed yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.achievements.map((a) => (
              <div key={a.code} className="p-4 rounded border border-[#1E293B] bg-[#0D1322] space-y-2">
                <div className="flex items-center justify-between">
                  <Award className="w-4 h-4 text-[#38BDF8]" />
                  <span className="text-[10px] font-mono-num uppercase text-[#38BDF8]">{a.tier}</span>
                </div>
                <div className="text-sm font-semibold">{a.title}</div>
                <p className="text-xs text-[#94A3B8]">{a.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shareable Ranking Card Modal */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0D1322] border border-[#1E293B] rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Shareable Ranking Card</h3>
              <button type="button" onClick={() => setShareOpen(false)} className="text-[#94A3B8] hover:text-[#F8FAFC]">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Visual Ranking Card */}
            <div className="p-6 rounded border border-[#38BDF8]/50 bg-gradient-to-br from-[#151E32] to-[#060913] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-bold tracking-[0.2em] text-[#38BDF8] flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5" /> WORLD SPEND
                </span>
                <span className="text-xl">{profile.flag}</span>
              </div>
              <div>
                <div className="text-2xl font-bold font-display">@{profile.username}</div>
                <div className="text-xs text-[#94A3B8]">{profile.countryName}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#1E293B]">
                <div>
                  <div className="text-[10px] uppercase text-[#94A3B8]">Global Rank</div>
                  <div className="font-mono-num text-xl font-bold text-[#38BDF8]">
                    {profile.globalRank ? `#${profile.globalRank}` : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[#94A3B8]">Country Rank</div>
                  <div className="font-mono-num text-xl font-bold">
                    {profile.countryRank ? `#${profile.countryRank}` : "—"}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 text-center rounded border border-[#1E293B] bg-[#060913] hover:border-[#10B981] text-[#10B981] font-medium"
              >
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 text-center rounded border border-[#1E293B] bg-[#060913] hover:border-[#38BDF8] font-medium"
              >
                X / Share
              </a>
              <button
                type="button"
                onClick={copyLink}
                className="py-2.5 flex items-center justify-center gap-1 rounded border border-[#1E293B] bg-[#060913] hover:border-[#38BDF8] font-medium"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
