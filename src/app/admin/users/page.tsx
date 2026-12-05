"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";

interface AdminUser {
  id: string;
  username: string;
  email: string;
  countryCode: string;
  role: string;
  isSuspended: boolean;
  totalEligibleSpendingUSD: number;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");

  const load = () => {
    fetch(`/api/admin/users?search=${encodeURIComponent(search)}`)
      .then((r) => (r.ok ? r.json() : { users: [] }))
      .then((d: { users?: AdminUser[] }) => setUsers(d.users ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const toggleSuspend = async (u: AdminUser) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, isSuspended: !u.isSuspended }),
    });
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold">User Management</h1>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search username or email..."
            className="px-3 py-2 text-xs bg-[#0D1322] border border-[#1E293B] rounded"
          />
        </div>

        <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E293B] text-[#94A3B8]">
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Country</th>
                <th className="py-3 px-4 text-right">Verified USD</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4">
                    <Link href={`/profile/${u.username}`} className="text-[#38BDF8] hover:underline">
                      @{u.username}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-[#94A3B8]">{u.email}</td>
                  <td className="py-3 px-4 font-mono-num">{u.countryCode}</td>
                  <td className="py-3 px-4 text-right font-mono-num">
                    ${(u.totalEligibleSpendingUSD ?? 0).toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {u.role !== "admin" && (
                      <button
                        type="button"
                        onClick={() => toggleSuspend(u)}
                        className={`px-2.5 py-1 rounded border text-[11px] ${
                          u.isSuspended
                            ? "border-[#10B981]/50 text-[#10B981]"
                            : "border-[#EF4444]/50 text-[#EF4444]"
                        }`}
                      >
                        {u.isSuspended ? "Restore" : "Suspend"}
                      </button>
                    )}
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
