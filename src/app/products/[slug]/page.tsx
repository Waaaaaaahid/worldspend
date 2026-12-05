"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";

interface ProductDetail {
  _id: string;
  name: string;
  slug: string;
  description: string;
  features: string[];
  price: number;
  currency: string;
  category: string;
  deliverySummary: string;
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { product?: ProductDetail } | null) => setProduct(d?.product ?? null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-[1000px] mx-auto px-4 py-16 text-xs text-[#94A3B8]">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 py-16 space-y-4">
        <p className="text-lg font-semibold">Product not found.</p>
        <Link href="/products" className="text-xs text-[#38BDF8] hover:underline">
          ← Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Link href="/products" className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC]">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
      </Link>

      <div className="p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#38BDF8]">
              {product.category}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">{product.name}</h1>
          </div>
          <div className="font-mono-num text-3xl font-bold text-[#F8FAFC]">
            {product.currency} {product.price.toFixed(2)}
          </div>
        </div>

        <p className="text-sm text-[#94A3B8] leading-relaxed">{product.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {product.features.map((f, i) => (
            <div key={i} className="p-3 rounded border border-[#1E293B] bg-[#060913] flex items-start gap-2.5 text-xs">
              <Check className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>{f}</span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded border border-[#1E293B] bg-[#060913] flex items-start gap-3 text-xs text-[#94A3B8]">
          <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
          <div>
            <div className="text-[#F8FAFC] font-medium">Digital Fulfillment & Verification</div>
            <p className="mt-0.5">{product.deliverySummary}</p>
          </div>
        </div>

        <Link
          href={`/checkout/${product._id}`}
          className="inline-block w-full sm:w-auto text-center px-8 py-3.5 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded hover:bg-[#7DD3FC]"
        >
          Proceed to Secure Checkout
        </Link>
      </div>
    </div>
  );
}
