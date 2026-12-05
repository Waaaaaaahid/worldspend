import Link from "next/link";
import { Globe2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#1E293B] bg-[#060913] text-[#94A3B8]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <Globe2 className="w-5 h-5 text-[#38BDF8]" />
              <span className="font-display text-base font-bold tracking-[0.14em] text-[#F8FAFC]">
                WORLD SPEND
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Every purchase tells a story. Every country has a position. An international
              platform tracking server-verified digital commerce across borders.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F8FAFC] mb-4">
              Index
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/countries" className="hover:text-[#38BDF8] transition-colors">
                  All Countries
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="hover:text-[#38BDF8] transition-colors">
                  Global Individual Leaders
                </Link>
              </li>
              <li>
                <Link href="/global-top" className="hover:text-[#38BDF8] transition-colors">
                  Global Top Summary
                </Link>
              </li>
              <li>
                <Link href="/activity" className="hover:text-[#38BDF8] transition-colors">
                  Verified Activity Feed
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F8FAFC] mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/products" className="hover:text-[#38BDF8] transition-colors">
                  Digital Products & Memberships
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#38BDF8] transition-colors">
                  Methodology & Verification
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#38BDF8] transition-colors">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#38BDF8] transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F8FAFC] mb-4">
              Governance & Legal
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/privacy" className="hover:text-[#38BDF8] transition-colors">
                  Privacy & IP Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#38BDF8] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#38BDF8] transition-colors">
                  Refund & Reversal Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#1E293B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <span>© 2026 WORLD SPEND. All verified rights reserved.</span>
          <span className="font-mono-num text-[11px]">
            UTC-NORMALIZED · SERVER-VERIFIED TRANSACTIONS ONLY
          </span>
        </div>
      </div>
    </footer>
  );
}
