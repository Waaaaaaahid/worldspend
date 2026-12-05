"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COUNTRIES_META } from "@/lib/countries-data";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [countryCode, setCountryCode] = useState("US");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/geo")
      .then((r) => r.json())
      .then((d: { countryCode?: string }) => {
        if (d.countryCode) setCountryCode(d.countryCode);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, countryCode }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error while registering.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-6">
        <div className="space-y-2">
          <div className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#38BDF8]">
            PARTICIPANT ONBOARDING
          </div>
          <h1 className="font-display text-2xl font-bold">Create WORLD SPEND Account</h1>
          <p className="text-xs text-[#94A3B8]">
            Register to manage your public profile, privacy settings, and verified history.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_92"
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Country</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
            >
              {COUNTRIES_META.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded hover:bg-[#7DD3FC] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-xs text-center text-[#94A3B8]">
          Already registered?{" "}
          <Link href="/login" className="text-[#38BDF8] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
