"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailOrUsername, password }),
      });
      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push(data.user?.role === "admin" ? "/admin" : "/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#38BDF8]">
            <Lock className="w-3.5 h-3.5" /> SECURE ACCESS
          </div>
          <h1 className="font-display text-2xl font-bold">Sign In to WORLD SPEND</h1>
          <p className="text-xs text-[#94A3B8]">
            Access your verified purchase ledger, achievements, and profile settings.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-[#94A3B8] mb-1.5">Email or Username</label>
            <input
              type="text"
              required
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-[#94A3B8]">Password</label>
              <Link href="/forgot-password" className="text-[11px] text-[#38BDF8] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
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
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-xs text-center text-[#94A3B8]">
          New to WORLD SPEND?{" "}
          <Link href="/register" className="text-[#38BDF8] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
