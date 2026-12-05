"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Receipt, User, Award, Bell, LogOut } from "lucide-react";

export interface DashboardData {
  user: {
    id: string;
    username: string;
    email: string;
    countryCode: string;
    countryName: string;
    flag: string;
    isVerified: boolean;
    role: string;
    profileVisibility: {
      showSpending: boolean;
      showCountry: boolean;
      showPurchases: boolean;
      showAchievements: boolean;
    };
    totalEligibleSpendingUSD: number;
    totalVerifiedPurchases: number;
    globalRank: number | null;
    countryRank: number | null;
  };
  transactions: Array<{
    id: string;
    gatewayTransactionId: string;
    productName: string;
    originalAmount: number;
    originalCurrency: string;
    normalizedAmountUSD: number;
    paymentStatus: string;
    refundStatus: string;
    createdAt: string;
  }>;
  achievements: Array<{
    id: string;
    code: string;
    title: string;
    description: string;
    tier: string;
    awardedAt: string;
  }>;
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
  }>;
}

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/transactions", label: "My Transactions", icon: Receipt },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/dashboard/achievements", label: "Achievements", icon: Award },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
];

export function DashboardShell({
  children,
}: {
  children: (data: DashboardData, reload: () => void) => React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    fetch("/api/users/dashboard")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/login");
          return null;
        }
        if (!r.ok) {
          const err = (await r.json()) as { error?: string };
          throw new Error(err.error || "Failed to load dashboard.");
        }
        return (await r.json()) as DashboardData;
      })
      .then((d) => {
        if (d) setData(d);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="p-4 rounded border border-[#1E293B] bg-[#0D1322] mb-4">
            <div className="text-[11px] font-mono-num uppercase tracking-widest text-[#38BDF8]">
              CUSTOMER PORTAL
            </div>
            <div className="text-sm font-semibold mt-1">
              {data ? `@${data.user.username}` : "Loading..."}
            </div>
          </div>

          <nav className="space-y-1">
            {LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded text-xs font-medium border transition-colors ${
                    active
                      ? "border-[#38BDF8]/50 bg-[#151E32] text-[#38BDF8]"
                      : "border-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0D1322]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded text-xs font-medium text-[#EF4444] hover:bg-[#0D1322]"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {loading && !data ? (
            <div className="p-8 rounded border border-[#1E293B] bg-[#0D1322] text-xs text-[#94A3B8]">
              Loading your dashboard...
            </div>
          ) : error ? (
            <div className="p-6 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444]">
              {error}
            </div>
          ) : data ? (
            children(data, load)
          ) : null}
        </div>
      </div>
    </div>
  );
}
