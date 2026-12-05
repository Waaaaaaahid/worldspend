"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";

interface AuditEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit-logs")
      .then((r) => (r.ok ? r.json() : { logs: [] }))
      .then((d: { logs?: AuditEntry[] }) => setLogs(d.logs ?? []))
      .catch(() => {});
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Admin Audit Logs</h1>
        <div className="overflow-x-auto border border-[#1E293B] rounded bg-[#0D1322]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E293B] text-[#94A3B8]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-[#94A3B8]">
                    No audit events recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 px-4 font-mono-num text-[#94A3B8]">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">{l.actorEmail}</td>
                    <td className="py-3 px-4 font-mono-num text-[#38BDF8]">{l.action}</td>
                    <td className="py-3 px-4 font-mono-num">
                      {l.targetType}:{l.targetId}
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
