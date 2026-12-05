"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity } from "lucide-react";
import { COUNTRIES_META } from "@/lib/countries-data";

interface ActivityItem {
  id: string;
  username: string;
  productName: string;
  countryCode: string;
  countryName: string;
  flag: string;
  timestamp: string;
  amountUSD?: number;
  isDemo?: boolean;
}

export default function ActivityPage() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [country, setCountry] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/activity?limit=50&country=${country}`)
      .then((r) => r.json())
      .then((d: { items?: ActivityItem[] }) => setItems(d.items ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [country]);

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#10B981] mb-2">
            PRIVACY-SAFE LIVE LEDGER
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            GLOBAL ACTIVITY
          </h1>
          <p className="text-sm text-[#94A3B8] mt-2">
            Verified digital product purchases. Private billing and personal details are never exposed.
          </p>
        </div>

        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="px-3.5 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded text-[#F8FAFC]"
        >
          <option value="ALL">All Countries</option>
          {COUNTRIES_META.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="border border-[#1E293B] rounded bg-[#0D1322] divide-y divide-[#1E293B]">
        {loading ? (
          <div className="py-12 text-center text-xs text-[#94A3B8]">Loading verified activity...</div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#94A3B8]">
            No verified public activity recorded yet.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Activity className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />
                <div className="text-sm">
                  <Link href={`/profile/${item.username}`} className="font-semibold hover:text-[#38BDF8]">
                    {item.username}
                  </Link>{" "}
                  purchased <span className="text-[#38BDF8]">{item.productName}</span> · {item.flag}{" "}
                  {item.countryName}
                  {typeof item.amountUSD === "number" && (
                    <span className="ml-2 font-mono-num text-[#E9C47A]">
                      ${item.amountUSD.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  )}
                  {item.isDemo ? (
                    <span className="ml-2 rounded border border-amber-400/30 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-amber-300">Demo</span>
                  ) : (
                    <span className="ml-2 rounded border border-emerald-400/30 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-emerald-300">Verified</span>
                  )}
                </div>
              </div>
              <span className="text-[11px] font-mono-num text-[#94A3B8] shrink-0">
                {new Date(item.timestamp).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
