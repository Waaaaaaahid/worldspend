"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Package } from "lucide-react";

interface ProductItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  features: string[];
  price: number;
  currency: string;
  category: string;
  featured: boolean;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d: { configured?: boolean; products?: ProductItem[] }) => {
        setConfigured(d.configured !== false);
        setProducts((d.products ?? []).filter((p) => p.slug !== "country-rank-boost"));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
          VERIFIED DIGITAL COMMERCE
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
          PRODUCTS & MEMBERSHIPS
        </h1>
        <p className="text-sm text-[#94A3B8] mt-2 max-w-2xl">
          Every purchase delivers genuine digital intelligence, memberships, or research assets.
          Verified purchases automatically update your country and individual index standing.
        </p>
      </div>

      {!configured ? (
        <div className="p-8 rounded border border-[#38BDF8]/40 bg-[#0D1322] text-sm text-[#94A3B8]">
          Database not configured. Connect <code className="font-mono-num text-[#F8FAFC]">DATABASE_URL</code> and run{" "}
          <code className="font-mono-num text-[#F8FAFC]">pnpm run seed</code> to load the product catalog.
        </div>
      ) : loading ? (
        <div className="text-xs text-[#94A3B8]">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="p-8 rounded border border-[#1E293B] bg-[#0D1322] text-sm text-[#94A3B8]">
          No active products found. Administrators can add products from the Admin Panel or run{" "}
          <code className="font-mono-num text-[#F8FAFC]">pnpm run seed</code>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((p) => (
            <div
              key={p._id}
              className={`p-7 rounded border bg-[#0D1322] flex flex-col justify-between gap-6 ${
                p.featured ? "border-[#38BDF8]/50" : "border-[#1E293B]"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-wider text-[#38BDF8]">
                    <Package className="w-3.5 h-3.5" /> {p.category}
                  </span>
                  <span className="font-mono-num text-xl font-bold text-[#F8FAFC]">
                    {p.currency} {p.price.toFixed(2)}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold">{p.name}</h2>
                <p className="text-sm text-[#94A3B8] leading-relaxed">{p.description}</p>

                {p.features?.length > 0 && (
                  <ul className="space-y-2 pt-2">
                    {p.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-[#F8FAFC]">
                        <Check className="w-3.5 h-3.5 text-[#10B981] mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-[#1E293B]">
                <Link
                  href={`/checkout/${p._id}`}
                  className="flex-1 text-center py-3 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded hover:bg-[#7DD3FC] transition-colors"
                >
                  Purchase Now
                </Link>
                <Link
                  href={`/products/${p.slug}`}
                  className="px-4 py-3 border border-[#1E293B] rounded text-xs text-[#F8FAFC] hover:border-[#38BDF8] inline-flex items-center gap-1"
                >
                  Details <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
