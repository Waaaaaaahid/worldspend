"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) setError(data.error || "Request failed.");
      else setMessage(data.message || "Reset instructions sent.");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-5">
        <h1 className="font-display text-2xl font-bold">Reset Password</h1>
        <p className="text-xs text-[#94A3B8]">
          Enter your account email and we will send a time-limited password reset link.
        </p>

        {message && (
          <div className="p-3 rounded border border-[#10B981]/40 bg-[#10B981]/10 text-xs text-[#10B981]">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <Link href="/login" className="block text-center text-xs text-[#94A3B8] hover:text-[#F8FAFC]">
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
}
