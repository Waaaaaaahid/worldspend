"use client";

import { DashboardShell } from "@/components/DashboardShell";

export default function DashboardTransactionsPage() {
  return (
    <DashboardShell>
      {(data) => (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold">My Transactions</h1>
            <p className="text-xs text-[#94A3B8] mt-1">
              Immutable ledger of your server-verified digital product purchases.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E293B] text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">USD Normalized</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B] text-xs">
                {data.transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#94A3B8]">
                      No transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  data.transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-[#151E32]">
                      <td className="py-3 px-4 font-mono-num text-[#94A3B8]">
                        {t.gatewayTransactionId}
                      </td>
                      <td className="py-3 px-4 font-medium">{t.productName}</td>
                      <td className="py-3 px-4 text-right font-mono-num">
                        {t.originalCurrency} {t.originalAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num">
                        ${t.normalizedAmountUSD.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono-num ${
                            t.refundStatus !== "none"
                              ? "bg-[#EF4444]/15 text-[#EF4444]"
                              : t.paymentStatus === "verified"
                              ? "bg-[#10B981]/15 text-[#10B981]"
                              : "bg-[#38BDF8]/15 text-[#38BDF8]"
                          }`}
                        >
                          {t.refundStatus !== "none" ? t.refundStatus : t.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-[#94A3B8]">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
