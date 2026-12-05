"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) setError(data.error || "Reset failed.");
      else setMessage(data.message || "Password updated.");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-5">
      <h1 className="font-display text-2xl font-bold">Set New Password</h1>
      {message && (
        <div className="p-3 rounded border border-[#10B981]/40 bg-[#10B981]/10 text-xs text-[#10B981]">
          {message}{" "}
          <Link href="/login" className="underline font-semibold">
            Sign in now
          </Link>
        </div>
      )}
      {error && (
        <div className="p-3 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (min 8 chars)"
          className="w-full px-3.5 py-2.5 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
        />
        <button
          type="submit"
          disabled={loading || !token}
          className="w-full py-3 bg-[#38BDF8] text-[#060913] font-semibold text-sm rounded disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-xs text-[#94A3B8]">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
