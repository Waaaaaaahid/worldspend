"use client";

import { DashboardShell } from "@/components/DashboardShell";
import { Bell } from "lucide-react";

export default function DashboardNotificationsPage() {
  return (
    <DashboardShell>
      {(data, reload) => {
        const markAllRead = async () => {
          await fetch("/api/users/notifications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          });
          reload();
        };

        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold">Notifications</h1>
                <p className="text-xs text-[#94A3B8] mt-1">
                  Purchase confirmations, rank changes, and refund updates.
                </p>
              </div>
              {data.notifications.some((n) => !n.read) && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="px-3.5 py-2 rounded border border-[#1E293B] bg-[#0D1322] text-xs hover:border-[#38BDF8]"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="border border-[#1E293B] rounded bg-[#0D1322] divide-y divide-[#1E293B]">
              {data.notifications.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#94A3B8]">No notifications yet.</div>
              ) : (
                data.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-5 py-4 flex items-start gap-3 ${!n.read ? "bg-[#151E32]" : ""}`}
                  >
                    <Bell className="w-4 h-4 text-[#38BDF8] mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <div className="text-xs font-semibold">{n.title}</div>
                      <p className="text-xs text-[#94A3B8] mt-0.5">{n.message}</p>
                      <div className="text-[10px] font-mono-num text-[#94A3B8] mt-1">
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      }}
    </DashboardShell>
  );
}
