"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";

interface AdminTx {
  id: string;
  gatewayTransactionId: string;
  username: string;
  productName: string;
  countryCode: string;
  originalAmount: number;
  originalCurrency: string;
  normalizedAmountUSD: number;
  paymentStatus: string;
  refundStatus: string;
  createdAt: string;
}

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<AdminTx[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  useEffect(() => {
    fetch(`/api/admin/transactions?search=${encodeURIComponent(search)}&status=${status}`)
      .then((r) => (r.ok ? r.json() : { transactions: [] }))
      .then((d: { transactions?: AdminTx[] }) => setItems(d.transactions ?? []))
      .catch(() => {});
  }, [search, status]);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold">Transactions</h1>
          <div className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tx ID or username..."
              className="px-3 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded"
            >
              <option value="ALL">All Statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded / Chargeback</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E293B] text-[#94A3B8]">
                <th className="py-3 px-4">Gateway TX ID</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Country</th>
                <th className="py-3 px-4 text-right">USD</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#94A3B8]">
                    No transactions matched.
                  </td>
                </tr>
              ) : (
                items.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 px-4 font-mono-num text-[#94A3B8]">{t.gatewayTransactionId}</td>
                    <td className="py-3 px-4">@{t.username}</td>
                    <td className="py-3 px-4">{t.productName}</td>
                    <td className="py-3 px-4 font-mono-num">{t.countryCode}</td>
                    <td className="py-3 px-4 text-right font-mono-num">
                      ${t.normalizedAmountUSD.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num uppercase">
                      {t.refundStatus !== "none" ? t.refundStatus : t.paymentStatus}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
