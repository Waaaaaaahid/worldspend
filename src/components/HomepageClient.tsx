"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Minus,
  Sparkles,
  Search,
  Activity,
  Award,
  Globe2,
  Database,
} from "lucide-react";
import { Globe3D } from "./Globe3D";
import { AnimatedCounter } from "./AnimatedCounter";
import { ComparisonChart } from "./ComparisonChart";
import { QuickBoostWidget } from "./QuickBoostWidget";
import { LiveTickerBar } from "./LiveTickerBar";
import { RankBadgeSvg } from "./RankBadgeSvg";
import { COUNTRIES_META } from "@/lib/countries-data";
import type {
  CountryLeaderboardRow,
  GlobalStats,
  IndividualLeaderboardRow,
  TimePeriod,
} from "@/lib/leaderboard";

interface ActivityItem {
  id: string;
  username: string;
  productName: string;
  countryCode: string;
  countryName: string;
  flag: string;
  timestamp: string;
  summary: string;
  amountUSD: number;
  isDemo: boolean;
}

interface CompareResponse {
  configured: boolean;
  a: {
    countryCode: string;
    countryName: string;
    slug: string;
    flag: string;
    rank: number | null;
    totalSpendingUSD: number;
    participants: number;
    transactions: number;
    history: Array<{ date: string; amountUSD: number }>;
  };
  b: {
    countryCode: string;
    countryName: string;
    slug: string;
    flag: string;
    rank: number | null;
    totalSpendingUSD: number;
    participants: number;
    transactions: number;
    history: Array<{ date: string; amountUSD: number }>;
  };
}

interface HomepageClientProps {
  initialStats: GlobalStats;
  initialCountries: CountryLeaderboardRow[];
  initialIndividuals: IndividualLeaderboardRow[];
  initialActivity: ActivityItem[];
}

interface ProductSummary {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  featured: boolean;
}

export function HomepageClient({
  initialStats,
  initialCountries,
  initialIndividuals,
  initialActivity,
}: HomepageClientProps) {
  const [stats, setStats] = useState<GlobalStats>(initialStats);
  const [countries, setCountries] = useState<CountryLeaderboardRow[]>(initialCountries);
  const [countryPeriod, setCountryPeriod] = useState<TimePeriod>("all-time");
  const [countrySearch, setCountrySearch] = useState("");
  const [individuals, setIndividuals] = useState<IndividualLeaderboardRow[]>(initialIndividuals);
  const [activity, setActivity] = useState<ActivityItem[]>(initialActivity);
  const [toastIndex, setToastIndex] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);

  // Show each verified activity once per browser session; never loop old notifications.
  const seenActivityIds = useRef<Set<string>>(new Set());
  useEffect(() => {
    const unseen = activity.filter((item) => !seenActivityIds.current.has(item.id));
    if (unseen.length === 0) return;

    let nextTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let index = 0;

    const showNext = () => {
      if (index >= unseen.length) return;
      const item = unseen[index];
      seenActivityIds.current.add(item.id);
      const itemIndex = activity.findIndex((entry) => entry.id === item.id);
      setToastIndex(itemIndex >= 0 ? itemIndex : 0);
      setToastVisible(true);
      hideTimer = setTimeout(() => setToastVisible(false), 5600);
      index += 1;
      if (index < unseen.length) nextTimer = setTimeout(showNext, 8200);
    };

    nextTimer = setTimeout(showNext, 1800);
    return () => {
      if (nextTimer) clearTimeout(nextTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [activity]);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [participateTab, setParticipateTab] = useState<"boost" | "memberships">("boost");

  const [compareA, setCompareA] = useState("US");
  const [compareB, setCompareB] = useState("IN");
  const [compareData, setCompareData] = useState<CompareResponse | null>(null);

  // Refresh global stats, leaders, and activity on mount & periodically
  useEffect(() => {
    const refreshLive = () => {
      fetch("/api/leaderboard/global-stats")
        .then((r) => r.json())
        .then((d: GlobalStats) => {
          if (typeof d.totalVerifiedSpendingUSD === "number") setStats(d);
        })
        .catch(() => {});
      fetch("/api/leaderboard/individuals?limit=10")
        .then((r) => r.json())
        .then((d: { items?: IndividualLeaderboardRow[] }) => {
          if (Array.isArray(d.items)) setIndividuals(d.items);
        })
        .catch(() => {});
      fetch("/api/activity?limit=10")
        .then((r) => r.json())
        .then((d: { items?: ActivityItem[] }) => {
          if (Array.isArray(d.items)) setActivity(d.items);
        })
        .catch(() => {});
      fetch("/api/products")
        .then((r) => r.json())
        .then((d: { products?: ProductSummary[] }) => {
          if (Array.isArray(d.products)) {
            setProducts(d.products.filter((p) => p.slug !== "country-rank-boost"));
          }
        })
        .catch(() => {});
    };
    refreshLive();
    const interval = setInterval(refreshLive, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Filter countries via API when period/search changes
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `/api/leaderboard/countries?period=${countryPeriod}&search=${encodeURIComponent(
        countrySearch
      )}&limit=10`,
      { signal: controller.signal }
    )
      .then((r) => r.json())
      .then((d: { items?: CountryLeaderboardRow[] }) => {
        if (Array.isArray(d.items)) setCountries(d.items);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [countryPeriod, countrySearch]);

  // Country vs Country comparison
  useEffect(() => {
    fetch(`/api/countries/compare?a=${compareA}&b=${compareB}`)
      .then((r) => r.json())
      .then((d: CompareResponse) => setCompareData(d))
      .catch(() => {});
  }, [compareA, compareB]);

  const mergedChartData = (() => {
    if (!compareData) return [];
    const map = new Map<string, { label: string; valueA: number; valueB: number }>();
    compareData.a.history.forEach((h) => {
      map.set(h.date, { label: h.date, valueA: h.amountUSD, valueB: 0 });
    });
    compareData.b.history.forEach((h) => {
      const existing = map.get(h.date);
      if (existing) existing.valueB = h.amountUSD;
      else map.set(h.date, { label: h.date, valueA: 0, valueB: h.amountUSD });
    });
    return Array.from(map.values()).sort((x, y) => x.label.localeCompare(y.label));
  })();

  return (
    <div className="bg-[#060913] text-[#F8FAFC]">
      <LiveTickerBar countries={countries} />
      {activity.length > 0 && (
        <div
          className={`fixed z-[80] bottom-5 left-4 sm:left-6 w-[min(360px,calc(100vw-2rem))] transition-all duration-500 ${toastVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0 pointer-events-none"}`}
          aria-live="polite"
          aria-atomic="true"
        >
          {(() => {
            const item = activity[toastIndex % activity.length];
            if (!item) return null;
            return (
              <div className="relative overflow-hidden rounded-xl border border-[#D6A85C]/25 bg-[#10141D]/95 p-4 shadow-[0_18px_60px_-18px_rgba(0,0,0,0.8)] backdrop-blur-xl">
                <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-[#E9C47A] to-[#9B7136]" />
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/10 bg-[#202733]">
                    <img
                      src={`https://flagcdn.com/${item.countryCode.toLowerCase()}.svg`}
                      alt={`${item.countryName} flag`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-emerald-300">Verified activity</span>
                      {item.isDemo && <span className="rounded border border-amber-400/30 px-1.5 py-0.5 text-[8px] uppercase tracking-wider text-amber-300">Demo</span>}
                    </div>
                    <p className="truncate text-sm font-semibold text-[#F4F1EA]">
                      {item.username} <span className="font-normal text-[#A5ADBA]">from {item.countryName}</span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A5ADBA]">
                      contributed <strong className="font-mono-num text-[#E9C47A]">${(Number.isFinite(Number(item.amountUSD)) ? Number(item.amountUSD) : 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong> to their country&apos;s index.
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
      {/* Configuration notice if DATABASE_URL is not yet configured */}
      {!stats.configured && (
        <div className="border-b border-[#38BDF8]/30 bg-[#0D1322]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#38BDF8]">
              <Database className="w-3.5 h-3.5" />
              <span>
                Database not connected yet. Set <code className="font-mono-num">DATABASE_URL</code> and run{" "}
                <code className="font-mono-num">pnpm run seed</code> to activate live verified telemetry.
              </span>
            </div>
            <Link href="/about" className="text-[#F8FAFC] underline underline-offset-4">
              Setup & Methodology
            </Link>
          </div>
        </div>
      )}

      {/* 1. HERO SECTION */}
      <section className="relative ws-grid-bg border-b border-[#1E293B] overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-[#1E293B] bg-[#0D1322] text-[11px] font-mono-num tracking-[0.2em] text-[#38BDF8]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              GLOBAL SPENDING INDEX
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[68px] font-bold tracking-[-0.03em] leading-[0.98] text-[#F8FAFC]">
              THE WORLD
              <br />
              IS SPENDING.
            </h1>

            <p className="text-base sm:text-lg text-[#94A3B8] max-w-xl leading-relaxed">
              Explore how the world spends. Compare countries, discover global leaders and see
              where the numbers take us.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#boost"
                onClick={() => setParticipateTab("boost")}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded hover:bg-[#7DD3FC] transition-all hover:-translate-y-0.5 shadow-[0_10px_30px_-10px_rgba(56, 189, 248,0.45)]"
              >
                <span>Boost Your Country ($1+)</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="#boost"
                onClick={() => setParticipateTab("memberships")}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#38BDF8]/50 bg-[#0D1322] text-[#38BDF8] font-semibold text-sm rounded hover:bg-[#151E32] transition-all hover:-translate-y-0.5"
              >
                <span>Memberships & Passes</span>
              </a>
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#1E293B] bg-[#0D1322] text-[#F8FAFC] font-medium text-sm rounded hover:border-[#38BDF8]/60 transition-colors"
              >
                <span>Explore Rankings</span>
              </Link>
            </div>

            <div className="pt-6 border-t border-[#1E293B]">
              <div className="text-[11px] font-mono-num tracking-[0.18em] text-[#94A3B8] uppercase mb-1.5">
                LIVE GLOBAL SPENDING (VERIFIED USD)
              </div>
              <div className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F8FAFC]">
                <AnimatedCounter value={stats.totalVerifiedSpendingUSD} prefix="$" decimals={2} />
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <Globe3D
              countryStats={countries.map((c) => ({
                countryCode: c.countryCode,
                totalSpendingUSD: c.totalSpendingUSD,
                participants: c.participants,
                transactions: c.transactions,
              }))}
            />
          </div>
        </div>
      </section>

      {/* 2. GLOBAL STATISTICS BAR */}
      <section className="border-b border-[#1E293B] bg-[#0D1322]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="border-l border-[#1E293B] pl-4">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              Total Verified Spending
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-1.5">
              <AnimatedCounter value={stats.totalVerifiedSpendingUSD} prefix="$" decimals={2} />
            </div>
          </div>

          <div className="border-l border-[#1E293B] pl-4">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              Total Successful Purchases
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-1.5">
              <AnimatedCounter value={stats.totalSuccessfulPurchases} />
            </div>
          </div>

          <div className="border-l border-[#1E293B] pl-4">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              Participating Countries
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-1.5">
              <AnimatedCounter value={stats.participatingCountries} />
            </div>
          </div>

          <div className="border-l border-[#1E293B] pl-4">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">
              Registered Participants
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-1.5">
              <AnimatedCounter value={stats.registeredParticipants} />
            </div>
          </div>
        </div>
      </section>

      {/* QUICK PAY / BOOST YOUR COUNTRY + MEMBERSHIPS */}
      <section id="boost" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-[#1E293B] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded border border-[#1E293B] bg-[#0D1322] p-1">
            <button
              type="button"
              onClick={() => setParticipateTab("boost")}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors ${
                participateTab === "boost"
                  ? "bg-[#38BDF8] text-[#060913]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              Boost Your Country ($1+)
            </button>
            <button
              type="button"
              onClick={() => setParticipateTab("memberships")}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors ${
                participateTab === "memberships"
                  ? "bg-[#38BDF8] text-[#060913]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              Digital Memberships & Passes
            </button>
          </div>
          <Link
            href="/products"
            className="text-xs text-[#38BDF8] hover:underline underline-offset-4 flex items-center gap-1"
          >
            Open Full Memberships Catalog <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {participateTab === "boost" ? (
          <QuickBoostWidget />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <div
                key={p._id}
                className={`p-5 rounded border bg-gradient-to-b from-[#151E32] to-[#0D1322] flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_38px_-14px_rgba(56, 189, 248,0.28)] ${
                  p.featured ? "border-[#38BDF8]/50" : "border-[#1E293B]"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[#38BDF8]">
                    <span>{p.category}</span>
                    <span className="text-sm font-bold text-[#F8FAFC]">
                      {p.currency} {p.price.toFixed(2)}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold leading-snug">{p.name}</h3>
                  <p className="text-xs text-[#94A3B8] line-clamp-3">{p.description}</p>
                </div>
                <Link
                  href={`/checkout/${p._id}`}
                  className="w-full text-center py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded hover:bg-[#7DD3FC] transition-colors"
                >
                  Get Membership & Enter Index
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. COUNTRIES IN MOTION */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#1E293B]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
              GLOBAL COUNTRY LEADERBOARD
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              COUNTRIES IN MOTION
            </h2>
            <p className="text-sm text-[#94A3B8] mt-1.5">
              See how countries compare on the global spending index.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="Filter country..."
                className="pl-8 pr-3 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div className="inline-flex rounded border border-[#1E293B] bg-[#0D1322] p-0.5">
              {(["all-time", "monthly", "weekly", "daily"] as TimePeriod[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCountryPeriod(p)}
                  className={`px-3 py-1.5 text-[11px] uppercase tracking-wider rounded transition-colors ${
                    countryPeriod === p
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
                <th className="py-3.5 px-4 text-right">Total Spending</th>
                <th className="py-3.5 px-4 text-right">Participants</th>
                <th className="py-3.5 px-4 text-right">Transactions</th>
                <th className="py-3.5 px-4 text-right">Movement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B] text-sm">
              {countries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#94A3B8]">
                    No verified country spending recorded for this filter yet.
                  </td>
                </tr>
              ) : (
                countries.map((c) => (
                  <tr
                    key={c.countryCode}
                    className="hover:bg-[#151E32] transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono-num text-[#38BDF8] font-semibold">
                      #{String(c.rank).padStart(2, "0")}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/country/${c.slug}`}
                        className="flex items-center gap-2.5 font-medium text-[#F8FAFC] group-hover:text-[#38BDF8] transition-colors"
                      >
                        <span className="text-lg">{c.flag}</span>
                        <span>{c.countryName}</span>
                        <span className="text-[11px] font-mono-num text-[#94A3B8]">
                          {c.countryCode}
                        </span>
                      </Link>
                    </td>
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

        <div className="mt-6 flex justify-end">
          <Link
            href="/countries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#38BDF8] hover:underline underline-offset-4"
          >
            <span>View All Countries</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 4. THE GLOBAL LEADERS & 5. GLOBAL ACTIVITY (Asymmetric 2-col layout) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#1E293B] grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Global Individual Leaderboard */}
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
                VERIFIED INDIVIDUALS
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                THE GLOBAL LEADERS
              </h2>
            </div>
            <Link
              href="/leaderboard"
              className="text-xs text-[#38BDF8] hover:underline underline-offset-4 flex items-center gap-1"
            >
              Full Leaderboard <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="border border-[#1E293B] rounded bg-[#0D1322] divide-y divide-[#1E293B]">
            {individuals.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#94A3B8]">
                No verified individual leaders recorded yet.
              </div>
            ) : (
              individuals.map((u) => {
                const tierStyle =
                  u.rank === 1
                    ? "border-l-2 border-l-amber-400 bg-amber-500/[0.06]"
                    : u.rank === 2
                    ? "border-l-2 border-l-slate-300 bg-slate-300/[0.04]"
                    : u.rank === 3
                    ? "border-l-2 border-l-orange-400 bg-orange-500/[0.04]"
                    : "";
                return (
                  <div
                    key={u.username}
                    className={`px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-[#151E32] transition-colors ${tierStyle}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {u.rank <= 3 ? (
                        <RankBadgeSvg rank={u.rank} size={28} />
                      ) : (
                        <span className="font-mono-num text-xs font-bold w-7 text-[#94A3B8]">
                          #{String(u.rank).padStart(2, "0")}
                        </span>
                      )}
                      <span className="text-base">{u.flag}</span>
                      <div className="min-w-0">
                        <Link
                          href={`/profile/${u.username}`}
                          className="font-medium text-sm text-[#F8FAFC] hover:text-[#38BDF8] truncate block"
                        >
                          @{u.username}
                        </Link>
                        <div className="text-[11px] text-[#94A3B8] truncate">{u.countryName}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#1E293B] bg-[#060913] text-[10px] text-[#38BDF8]">
                        <Award className="w-3 h-3" />
                        {u.topAchievement}
                      </span>
                      <span className="font-mono-num text-sm font-semibold text-[#F8FAFC]">
                        ${u.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Global Activity */}
        <div className="lg:col-span-5">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#10B981] mb-2">
                PRIVACY-SAFE TELEMETRY
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                GLOBAL ACTIVITY
              </h2>
            </div>
            <Link
              href="/activity"
              className="text-xs text-[#38BDF8] hover:underline underline-offset-4 flex items-center gap-1"
            >
              Live Feed <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="border border-[#1E293B] rounded bg-[#0D1322] divide-y divide-[#1E293B]">
            {activity.length === 0 ? (
              <div className="py-12 px-4 text-center text-xs text-[#94A3B8]">
                Verified public purchases will stream here once transactions are settled.
              </div>
            ) : (
              activity.map((item) => (
                <div key={item.id} className="px-4 py-3.5 flex items-start gap-3">
                  <Activity className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#F8FAFC] leading-relaxed">
                      <Link
                        href={`/profile/${item.username}`}
                        className="font-semibold hover:text-[#38BDF8]"
                      >
                        {item.username}
                      </Link>{" "}
                      purchased <span className="text-[#38BDF8]">{item.productName}</span> ·{" "}
                      {item.flag} {item.countryName}
                    </p>
                    <p className="text-[10px] font-mono-num text-[#94A3B8] mt-1">
                      {new Date(item.timestamp).toUTCString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 6. COUNTRY VS COUNTRY */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#1E293B]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
              HEAD-TO-HEAD BENCHMARK
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              COUNTRY VS COUNTRY
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={compareA}
              onChange={(e) => setCompareA(e.target.value)}
              className="px-3.5 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            >
              {COUNTRIES_META.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
            <span className="text-xs font-mono-num text-[#94A3B8]">VS</span>
            <select
              value={compareB}
              onChange={(e) => setCompareB(e.target.value)}
              className="px-3.5 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#10B981]"
            >
              {COUNTRIES_META.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {compareData && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[compareData.a, compareData.b].map((side, idx) => (
                <div
                  key={side.countryCode}
                  className={`p-5 rounded border bg-[#0D1322] ${
                    idx === 0 ? "border-[#38BDF8]/40" : "border-[#10B981]/40"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">{side.flag}</span>
                    <div>
                      <div className="text-sm font-semibold">{side.countryName}</div>
                      <div className="text-[11px] font-mono-num text-[#94A3B8]">
                        Rank {side.rank ? `#${side.rank}` : "—"}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="text-[#94A3B8]">Verified Spending</div>
                      <div className="font-mono-num text-base font-bold mt-0.5">
                        ${side.totalSpendingUSD.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#94A3B8]">Participants</div>
                      <div className="font-mono-num font-semibold">{side.participants}</div>
                    </div>
                    <div>
                      <div className="text-[#94A3B8]">Transactions</div>
                      <div className="font-mono-num font-semibold">{side.transactions}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-7 p-5 rounded border border-[#1E293B] bg-[#0D1322]">
              <div className="text-xs font-medium text-[#94A3B8] mb-3">
                30-Day Verified Spending Trend (USD)
              </div>
              <ComparisonChart
                data={mergedChartData}
                labelA={compareData.a.countryName}
                labelB={compareData.b.countryName}
              />
            </div>
          </div>
        )}
      </section>

      {/* 7. DIGITAL PRODUCTS & MEMBERSHIPS */}
      {products.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#1E293B]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
                VERIFIED PARTICIPATION
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                PRODUCTS & MEMBERSHIPS
              </h2>
              <p className="text-sm text-[#94A3B8] mt-1.5">
                Purchase a genuine digital product or membership. Verified payments automatically
                update your personal rank and your country&apos;s global standing.
              </p>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold uppercase tracking-[0.12em] text-[#38BDF8] hover:underline underline-offset-4 flex items-center gap-1"
            >
              View All Products <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <div
                key={p._id}
                className={`p-5 rounded border bg-[#0D1322] flex flex-col justify-between gap-4 ${
                  p.featured ? "border-[#38BDF8]/50" : "border-[#1E293B]"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[#38BDF8]">
                    <span>{p.category}</span>
                    <span className="text-sm font-bold text-[#F8FAFC]">
                      {p.currency} {p.price.toFixed(2)}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold leading-snug">{p.name}</h3>
                  <p className="text-xs text-[#94A3B8] line-clamp-3">{p.description}</p>
                </div>
                <Link
                  href={`/checkout/${p._id}`}
                  className="w-full text-center py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded hover:bg-[#7DD3FC] transition-colors"
                >
                  Purchase & Enter Index
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. FINAL CTA */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <Globe2 className="w-8 h-8 text-[#38BDF8] mx-auto" />
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            WHERE DOES YOUR COUNTRY STAND?
          </h2>
          <p className="text-sm sm:text-base text-[#94A3B8]">
            Explore verified global standings, inspect regional momentum, or unlock genuine digital
            intelligence memberships.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/leaderboard"
              className="px-6 py-3.5 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded hover:bg-[#7DD3FC] transition-colors"
            >
              Explore Global Rankings
            </Link>
            <Link
              href="/countries"
              className="px-6 py-3.5 border border-[#1E293B] bg-[#0D1322] text-[#F8FAFC] font-medium text-sm rounded hover:border-[#38BDF8]/60 transition-colors"
            >
              Explore Countries
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
