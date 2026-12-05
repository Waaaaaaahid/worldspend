"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";

interface SettingsState {
  announcement: string;
  announcementEnabled: boolean;
  maintenanceMode: boolean;
}

interface GatewayStatus {
  activeProvider: string;
  razorpayConfigured: boolean;
  cashfreeConfigured: boolean;
  mode: string;
  supportedNote: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsState>({
    announcement: "",
    announcementEnabled: false,
    maintenanceMode: false,
  });
  const [gateway, setGateway] = useState<GatewayStatus | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { settings?: SettingsState; gatewayStatus?: GatewayStatus } | null) => {
        if (d?.settings) setSettings(d.settings);
        if (d?.gatewayStatus) setGateway(d.gatewayStatus);
      })
      .catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) setMsg("Website settings saved and logged.");
  };

  return (
    <AdminShell>
      <div className="space-y-8 max-w-2xl">
        <h1 className="font-display text-2xl font-bold">Website Settings</h1>

        {gateway && (
          <div className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-2 text-xs">
            <div className="font-semibold text-[#38BDF8]">
              Payment Gateway Status (Configured via Environment Variables)
            </div>
            <div>Active Provider: {gateway.activeProvider.toUpperCase()} ({gateway.mode})</div>
            <div>Razorpay Configured: {gateway.razorpayConfigured ? "Yes" : "No"}</div>
            <div>Cashfree Configured: {gateway.cashfreeConfigured ? "Yes" : "No"}</div>
            <p className="text-[#94A3B8]">{gateway.supportedNote}</p>
          </div>
        )}

        <form onSubmit={save} className="p-5 rounded border border-[#1E293B] bg-[#0D1322] space-y-4">
          {msg && <div className="text-xs text-[#10B981]">{msg}</div>}
          <div>
            <label className="block text-xs text-[#94A3B8] mb-1">Global Announcement</label>
            <input
              type="text"
              value={settings.announcement}
              onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[#060913] border border-[#1E293B] rounded"
            />
          </div>
          <label className="flex items-center justify-between text-xs">
            <span>Enable Announcement Banner</span>
            <input
              type="checkbox"
              checked={settings.announcementEnabled}
              onChange={(e) => setSettings({ ...settings, announcementEnabled: e.target.checked })}
              className="accent-[#38BDF8]"
            />
          </label>
          <label className="flex items-center justify-between text-xs">
            <span>Maintenance Mode</span>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              className="accent-[#38BDF8]"
            />
          </label>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded"
          >
            Save Settings
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
