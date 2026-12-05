"use client";

import { useState } from "react";
import { DashboardShell, type DashboardData } from "@/components/DashboardShell";
import { COUNTRIES_META } from "@/lib/countries-data";

function ProfileForm({ data, onSaved }: { data: DashboardData; onSaved: () => void }) {
  const [countryCode, setCountryCode] = useState(data.user.countryCode);
  const [vis, setVis] = useState(data.user.profileVisibility);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/users/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ countryCode, profileVisibility: vis }),
    });
    setSaving(false);
    if (res.ok) {
      setMsg("Profile settings updated.");
      onSaved();
    } else {
      setMsg("Failed to update profile settings.");
    }
  };

  return (
    <form onSubmit={save} className="space-y-6 max-w-xl">
      <div>
        <h1 className="font-display text-2xl font-bold">My Profile & Privacy</h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Control what appears on your public profile (/profile/{data.user.username}).
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded border border-[#10B981]/40 bg-[#10B981]/10 text-xs text-[#10B981]">
          {msg}
        </div>
      )}

      <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-4">
        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Username (Immutable)</label>
          <input
            disabled
            value={data.user.username}
            className="w-full px-3 py-2 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#94A3B8]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Country</label>
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
          >
            {COUNTRIES_META.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-3 border-t border-[#1E293B] space-y-3">
          <div className="text-xs font-semibold">Public Profile Visibility</div>
          {(
            [
              ["showSpending", "Show verified eligible spending"],
              ["showCountry", "Show country & flag"],
              ["showPurchases", "Show verified purchase count"],
              ["showAchievements", "Show earned achievements"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between text-xs text-[#94A3B8]">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={vis[key]}
                onChange={(e) => setVis({ ...vis, [key]: e.target.checked })}
                className="accent-[#38BDF8]"
              />
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded hover:bg-[#7DD3FC]"
      >
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}

export default function DashboardProfilePage() {
  return <DashboardShell>{(data, reload) => <ProfileForm data={data} onSaved={reload} />}</DashboardShell>;
}
