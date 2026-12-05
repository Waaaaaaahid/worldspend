"use client";

import { useState } from "react";

export default function AdminSetupPage() {
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function setup() {
    if (!token.trim()) {
      setMessage("Enter the ADMIN_SETUP_TOKEN from Render.");
      return;
    }
    setBusy(true);
    setMessage("Creating admin account...");
    try {
      const response = await fetch("/api/internal/admin-setup", {
        method: "POST",
        headers: { "x-admin-setup-token": token.trim() },
      });
      const data = await response.json();
      setMessage(data.message || data.error || (response.ok ? "Admin setup complete." : "Setup failed."));
    } catch {
      setMessage("Could not reach the setup API. Check the Render deployment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", background: "#080b12", color: "#f4f4f5", display: "grid", placeItems: "center", padding: 24, fontFamily: "Arial, sans-serif" }}>
      <section style={{ width: "100%", maxWidth: 420, border: "1px solid #273244", borderRadius: 16, padding: 24, background: "#111827" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>WORLD SPEND · Admin Setup</h1>
        <p style={{ color: "#aab4c4", fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>One-time setup. This creates the admin account using ADMIN_EMAIL and ADMIN_PASSWORD already saved in Render.</p>
        <label htmlFor="token" style={{ display: "block", fontSize: 13, marginBottom: 8 }}>ADMIN_SETUP_TOKEN</label>
        <input id="token" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste setup token" style={{ width: "100%", boxSizing: "border-box", padding: 13, borderRadius: 9, border: "1px solid #39465b", background: "#080b12", color: "white", marginBottom: 14 }} />
        <button onClick={setup} disabled={busy} style={{ width: "100%", padding: 13, borderRadius: 9, border: 0, background: busy ? "#64748b" : "#d99b35", color: "#111827", fontWeight: 700 }}>{busy ? "Please wait..." : "Create admin account"}</button>
        {message && <p role="status" style={{ marginTop: 16, fontSize: 14, lineHeight: 1.5, overflowWrap: "anywhere" }}>{message}</p>}
        <p style={{ color: "#fbbf24", fontSize: 12, lineHeight: 1.5, marginTop: 18 }}>After successful setup, remove ADMIN_SETUP_TOKEN from Render and delete this temporary page.</p>
      </section>
    </main>
  );
}
