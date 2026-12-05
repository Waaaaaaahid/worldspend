"use client";

import { DashboardShell } from "@/components/DashboardShell";
import { Award } from "lucide-react";

export default function DashboardAchievementsPage() {
  return (
    <DashboardShell>
      {(data) => (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold">Achievements</h1>
            <p className="text-xs text-[#94A3B8] mt-1">
              Milestones automatically awarded by backend verification rules.
            </p>
          </div>

          {data.achievements.length === 0 ? (
            <div className="p-8 rounded border border-[#1E293B] bg-[#0D1322] text-xs text-[#94A3B8]">
              No achievements unlocked yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.achievements.map((a) => (
                <div key={a.id} className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-2">
                  <div className="flex items-center justify-between">
                    <Award className="w-5 h-5 text-[#38BDF8]" />
                    <span className="text-[10px] font-mono-num uppercase text-[#38BDF8]">{a.tier}</span>
                  </div>
                  <div className="font-semibold text-sm">{a.title}</div>
                  <p className="text-xs text-[#94A3B8]">{a.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
