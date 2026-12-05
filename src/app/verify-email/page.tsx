"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"verifying" | "ok" | "error">("verifying");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (r) => {
        const d = (await r.json()) as { message?: string; error?: string };
        if (r.ok) {
          setStatus("ok");
          setMessage(d.message || "Email verified.");
        } else {
          setStatus("error");
          setMessage(d.error || "Verification failed.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Network error.");
      });
  }, [token]);

  return (
    <div className="w-full max-w-md p-8 rounded border border-[#1E293B] bg-[#0D1322] space-y-4 text-center">
      <h1 className="font-display text-2xl font-bold">Email Verification</h1>
      <p
        className={`text-sm ${
          status === "ok"
            ? "text-[#10B981]"
            : status === "error"
            ? "text-[#EF4444]"
            : "text-[#94A3B8]"
        }`}
      >
        {message}
      </p>
      <Link
        href="/dashboard"
        className="inline-block px-5 py-2.5 bg-[#38BDF8] text-[#060913] text-xs font-semibold rounded"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-xs text-[#94A3B8]">Verifying...</div>}>
        <VerifyEmailInner />
      </Suspense>
    </div>
  );
}
