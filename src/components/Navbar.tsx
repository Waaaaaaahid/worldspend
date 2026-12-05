"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, Menu, X, Globe2, ArrowUpRight, User } from "lucide-react";
import { SearchModal } from "./SearchModal";

interface AuthUser {
  userId: string;
  username: string;
  role: "visitor" | "customer" | "admin";
}

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/countries", label: "Countries" },
  { href: "/leaderboard", label: "Global Rankings" },
  { href: "/activity", label: "Activity" },
  { href: "/products", label: "Memberships" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: { user?: AuthUser | null }) => setUser(d.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? "bg-[#060913]/90 backdrop-blur-md border-[#1E293B]"
            : "bg-[#060913]/70 border-transparent"
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded border border-[#38BDF8]/40 bg-[#0D1322] flex items-center justify-center group-hover:border-[#38BDF8] transition-colors">
              <Globe2 className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-[#F8FAFC]">
                WORLD SPEND
              </span>
              <span className="text-[10px] font-mono-num tracking-[0.2em] text-[#94A3B8]">
                INDEX
              </span>
            </div>
          </Link>

          {/* Center: Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 text-xs uppercase tracking-[0.12em] font-medium transition-colors rounded ${
                    active
                      ? "text-[#38BDF8] bg-[#151E32]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0D1322]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search countries, users, or products"
              className="p-2 rounded border border-[#1E293B] bg-[#0D1322] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#3A424E] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            {user ? (
              <Link
                href={user.role === "admin" ? "/admin" : "/dashboard"}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#1E293B] bg-[#0D1322] hover:border-[#38BDF8]/60 text-[#F8FAFC] rounded transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>{user.role === "admin" ? "Admin" : user.username}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex px-3.5 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
              >
                Sign In
              </Link>
            )}

            <Link
              href="/leaderboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wide bg-[#38BDF8] text-[#060913] hover:bg-[#7DD3FC] rounded transition-colors"
            >
              <span>Explore Rankings</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded border border-[#1E293B] bg-[#0D1322] text-[#F8FAFC]"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#1E293B] bg-[#060913] px-4 py-4 space-y-2">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-3 py-2.5 text-sm font-medium rounded border ${
                    active
                      ? "border-[#38BDF8]/40 bg-[#151E32] text-[#38BDF8]"
                      : "border-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0D1322]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-[#1E293B] flex flex-col gap-2">
              {user ? (
                <Link
                  href={user.role === "admin" ? "/admin" : "/dashboard"}
                  className="w-full text-center py-2.5 text-sm font-medium border border-[#1E293B] bg-[#0D1322] rounded text-[#F8FAFC]"
                >
                  {user.role === "admin" ? "Admin Panel" : `Dashboard (@${user.username})`}
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="w-full text-center py-2.5 text-sm font-medium border border-[#1E293B] bg-[#0D1322] rounded text-[#F8FAFC]"
                >
                  Sign In
                </Link>
              )}
              <Link
                href="/leaderboard"
                className="w-full text-center py-2.5 text-sm font-semibold bg-[#38BDF8] text-[#060913] rounded"
              >
                Explore Rankings
              </Link>
            </div>
          </div>
        )}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
