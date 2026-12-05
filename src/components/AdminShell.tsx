"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Shield,
  LayoutDashboard,
  Receipt,
  Users,
  Globe2,
  Package,
  BarChart3,
  Settings,
  FileText,
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/transactions", label: "Transactions", icon: Receipt },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/countries", label: "Countries", icon: Globe2 },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: FileText },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: { user?: { role?: string } | null }) => {
        if (d.user?.role === "admin") setAuthorized(true);
        else {
          setAuthorized(false);
          router.replace("/login");
        }
      })
      .catch(() => {
        setAuthorized(false);
        router.replace("/login");
      });
  }, [router]);

  if (authorized !== true) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-16 text-xs text-[#94A3B8]">
        Verifying administrator authorization...
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 space-y-2">
          <div className="p-4 rounded border border-[#38BDF8]/40 bg-[#0D1322] mb-4 flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-[#38BDF8]" />
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-widest text-[#38BDF8]">
                ADMIN CONSOLE
              </div>
              <div className="text-xs text-[#94A3B8]">Protected Operations</div>
            </div>
          </div>

          <nav className="space-y-1">
            {ADMIN_LINKS.map((item) => {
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
          </nav>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
