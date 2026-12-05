"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";

interface AdminCountry {
  id: string;
  countryCode: string;
  countryName: string;
  flag: string;
  totalEligibleSpendingUSD: number;
  successfulTransactions: number;
  enabled: boolean;
}

export default function AdminCountriesPage() {
  const [countries, setCountries] = useState<AdminCountry[]>([]);

  const load = () => {
    fetch("/api/admin/countries")
      .then((r) => (r.ok ? r.json() : { countries: [] }))
      .then((d: { countries?: AdminCountry[] }) => setCountries(d.countries ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (c: AdminCountry) => {
    await fetch("/api/admin/countries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ countryId: c.id, enabled: !c.enabled }),
    });
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Country Visibility</h1>
        <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E293B] text-[#94A3B8]">
                <th className="py-3 px-4">Country</th>
                <th className="py-3 px-4 text-right">Verified USD</th>
                <th className="py-3 px-4 text-right">Transactions</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {countries.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4">
                    {c.flag} {c.countryName} ({c.countryCode})
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num">
                    ${(c.totalEligibleSpendingUSD ?? 0).toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num">{c.successfulTransactions}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggle(c)}
                      className={`px-2.5 py-1 rounded border text-[11px] ${
                        c.enabled
                          ? "border-[#10B981]/50 text-[#10B981]"
                          : "border-[#EF4444]/50 text-[#EF4444]"
                      }`}
                    >
                      {c.enabled ? "Enabled" : "Disabled"}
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
