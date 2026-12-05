"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  currency: string;
  category: string;
  status: "active" | "inactive";
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("49");
  const [currency, setCurrency] = useState("USD");
  const [category, setCategory] = useState("Digital Membership");
  const [msg, setMsg] = useState("");

  const load = () => {
    fetch("/api/admin/products")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d: { products?: AdminProduct[] }) => setProducts(d.products ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug,
        description,
        price: Number(price),
        currency,
        category,
      }),
    });
    if (res.ok) {
      setName("");
      setSlug("");
      setDescription("");
      setMsg("Product created.");
      load();
    } else {
      const err = (await res.json()) as { error?: string };
      setMsg(err.error || "Failed to create product.");
    }
  };

  const toggleStatus = async (p: AdminProduct) => {
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, status: p.status === "active" ? "inactive" : "active" }),
    });
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <h1 className="font-display text-2xl font-bold">Product Management</h1>

        <form onSubmit={createProduct} className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-4">
          <div className="text-xs font-semibold text-[#38BDF8]">Add New Digital Product</div>
          {msg && <div className="text-xs text-[#10B981]">{msg}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Product Name"
              className="px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
            />
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              placeholder="product-slug"
              className="px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
            />
            <input
              required
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price"
              className="px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
            >
              <option value="Digital Membership">Digital Membership</option>
              <option value="Premium Digital Experience">Premium Digital Experience</option>
              <option value="Exclusive Platform Feature">Exclusive Platform Feature</option>
              <option value="Digital Product">Digital Product</option>
            </select>
          </div>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Product description (min 10 characters)"
            className="w-full px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
          />
          <div className="flex items-center gap-3">
            <input
              value={currency}
              onChange={(e) => setCurrency(e.target.value.toUpperCase())}
              maxLength={3}
              className="w-24 px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
            />
            <button
              type="submit"
              className="px-5 py-2 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded"
            >
              Create Product
            </button>
          </div>
        </form>

        <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E293B] text-[#94A3B8]">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-medium">{p.name}</td>
                  <td className="py-3 px-4 text-[#94A3B8]">{p.category}</td>
                  <td className="py-3 px-4 text-right font-mono-num">
                    {p.currency} {p.price.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(p)}
                      className={`px-2.5 py-1 rounded border text-[11px] ${
                        p.status === "active"
                          ? "border-[#10B981]/50 text-[#10B981]"
                          : "border-[#EF4444]/50 text-[#EF4444]"
                      }`}
                    >
                      {p.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
