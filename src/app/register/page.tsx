"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COUNTRIES_META } from "@/lib/countries-data";

function GoogleSignInButton() {
  return (
    <a
      href="/api/auth/google"
      className="w-full min-h-12 flex items-center justify-center gap-3 rounded border border-[#334155] bg-[#080D19] px-4 py-3 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#38BDF8]/60 hover:bg-[#111B2D]"
    >
      <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.04 13.22l7.98 6.19C12.91 13.72 18.01 9.5 24 9.5Z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.41 38.04 46.98 31.94 46.98 24.55Z" />
        <path fill="#FBBC05" d="M10.02 28.59A14.4 14.4 0 0 1 9.25 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.58 10.78l7.44-6.19Z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-5.99 0-11.09-4.22-12.98-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z" />
      </svg>
      Continue with Google
    </a>
  );
}

function AuthDivider() {
  return (
    <div className="flex items-center gap-4" aria-hidden="true">
      <span className="h-px flex-1 bg-[#263449]" />
      <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#64748B]">Or continue with</span>
      <span className="h-px flex-1 bg-[#263449]" />
    </div>
  );
}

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
          <div role="alert" className="p-3 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-username" className="block text-xs text-[#94A3B8] mb-1.5">Username</label>
            <input
              id="register-username"
              type="text"
              autoComplete="username"
              required
              minLength={2}
              maxLength={32}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_92"
              className="w-full px-3.5 py-3 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs text-[#94A3B8] mb-1.5">Email Address</label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-3 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <label htmlFor="register-country" className="block text-xs text-[#94A3B8] mb-1.5">Country</label>
            <select
              id="register-country"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full px-3.5 py-3 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC]"
            >
              {COUNTRIES_META.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs text-[#94A3B8] mb-1.5">Password (min 8 chars)</label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-3 text-sm bg-[#060913] border border-[#1E293B] rounded text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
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

        <AuthDivider />
        <GoogleSignInButton />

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
