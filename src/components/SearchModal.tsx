"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, X, Globe2, User, Package } from "lucide-react";

interface SearchResults {
  countries: Array<{ countryName: string; countryCode: string; slug: string; flag: string }>;
  users: Array<{ username: string; countryCode: string; totalEligibleSpendingUSD: number }>;
  products: Array<{ name: string; slug: string; price: number; currency: string; category: string }>;
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>({
    countries: [],
    users: [],
    products: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ countries: [], users: [], products: [] });
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(query.trim())}`)
        .then((r) => r.json())
        .then((d: SearchResults) => setResults(d))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  const hasAny =
    results.countries.length > 0 || results.users.length > 0 || results.products.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 px-4">
      <div className="w-full max-w-2xl bg-[#0D1322] border border-[#1E293B] rounded-lg shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1E293B]">
          <Search className="w-4 h-4 text-[#38BDF8]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search countries, usernames, or digital products..."
            className="flex-1 bg-transparent text-sm text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#94A3B8] hover:text-[#F8FAFC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-4 space-y-5">
          {loading && <p className="text-xs text-[#94A3B8]">Searching index...</p>}

          {!loading && query.trim().length >= 2 && !hasAny && (
            <p className="text-xs text-[#94A3B8]">No matching countries, users, or products found.</p>
          )}

          {results.countries.length > 0 && (
            <div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8] mb-2 flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-[#38BDF8]" /> Countries
              </div>
              <div className="space-y-1">
                {results.countries.map((c) => (
                  <Link
                    key={c.countryCode}
                    href={`/country/${c.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2 rounded hover:bg-[#151E32] text-sm"
                  >
                    <span>
                      {c.flag} {c.countryName}
                    </span>
                    <span className="font-mono-num text-xs text-[#94A3B8]">{c.countryCode}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.users.length > 0 && (
            <div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8] mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#38BDF8]" /> Leaders
              </div>
              <div className="space-y-1">
                {results.users.map((u) => (
                  <Link
                    key={u.username}
                    href={`/profile/${u.username}`}
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2 rounded hover:bg-[#151E32] text-sm"
                  >
                    <span>@{u.username}</span>
                    <span className="font-mono-num text-xs text-[#38BDF8]">
                      ${u.totalEligibleSpendingUSD.toLocaleString()}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.products.length > 0 && (
            <div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8] mb-2 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#38BDF8]" /> Products
              </div>
              <div className="space-y-1">
                {results.products.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/products/${p.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2 rounded hover:bg-[#151E32] text-sm"
                  >
                    <span>{p.name}</span>
                    <span className="font-mono-num text-xs text-[#94A3B8]">
                      {p.currency} {p.price}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
