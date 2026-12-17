"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type UserInfo = { name?: string; email?: string; role?: string };

export default function Navbar() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Hide navbar on admin pages
  const isAdminPage = pathname?.startsWith("/admin");
  const hideActionLinks = pathname === "/login" || pathname === "/register";

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem("user_info");
      if (raw) {
        setUser(JSON.parse(raw));
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, [pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  function logout() {
    document.cookie = "auth_user=; path=/; max-age=0";
    localStorage.clear();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/";
  }

  // TODO: Add unit tests for mobile menu breakpoints and auth button visibility

  // No navbar on admin dashboard
  if (isAdminPage) return null;

  const isOrganizer = user?.role === "organizer";
  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-50 border-b border-[#e2e8f0] bg-white/95 backdrop-blur-md shadow-sm print:hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#f97316] to-[#fb923c] shadow-md shadow-orange-500/20 text-white font-black text-lg sm:text-xl group-hover:scale-105 transition">
            G
          </div>
          <span className="text-xl sm:text-2xl font-black tracking-tight text-[#1e293b] group-hover:text-[#f97316] transition">
            Gather<span className="text-[#f97316]">ly</span>
          </span>
        </Link>

        {/* Mobile Hamburger Button - always visible on mobile, hidden on desktop (md:hidden) */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex items-center justify-center p-2 rounded-xl border border-[#e2e8f0] bg-white text-[#1e293b] hover:bg-slate-50 transition cursor-pointer shadow-sm"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Desktop Nav links - hidden on mobile (md:flex) */}
        <div className="hidden md:flex items-center gap-1 text-sm font-semibold text-[#64748b]">
          <Link href="/events" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-[#f97316] transition">
            Explore Events
          </Link>
          <Link href="/about" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-[#f97316] transition">
            About Us
          </Link>
          <Link href="/support" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-[#f97316] transition">
            Support
          </Link>

          {mounted && isAdmin && (
            <Link href="/admin" className="rounded-xl px-4 py-2 text-red-600 hover:bg-red-50 font-bold transition">
              Admin Panel
            </Link>
          )}

          {mounted && isOrganizer && (
            <>
              <Link href="/dashboard" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-[#f97316] transition">
                Dashboard
              </Link>
              <Link href="/analytics" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-[#f97316] transition">
                Analytics
              </Link>
            </>
          )}
        </div>

        {/* Desktop Auth Buttons - hidden on mobile (md:flex), shown only on desktop */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {mounted && user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl bg-[#f1f5f9] px-3.5 py-1.5">
                <div className={`h-2.5 w-2.5 rounded-full ${
                  isAdmin ? "bg-red-500" : isOrganizer ? "bg-[#f97316]" : "bg-emerald-500"
                }`} />
                <span className="text-xs font-bold text-[#1e293b]">
                  {user.name || user.email?.split("@")[0]}
                </span>
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  isAdmin
                    ? "bg-red-100 text-red-700"
                    : isOrganizer
                    ? "bg-orange-100 text-[#f97316]"
                    : "bg-emerald-100 text-emerald-700"
                }`}>
                  {user.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#64748b] hover:bg-slate-50 hover:text-red-600 transition shadow-sm cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : !hideActionLinks ? (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="rounded-xl border border-[#e2e8f0] bg-white px-5 py-2.5 text-sm font-bold text-[#1e293b] hover:bg-slate-50 shadow-sm transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/25 hover:from-[#ea580c] hover:to-[#f97316] transition"
              >
                Get Started
              </Link>
            </div>
          ) : null}
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#e2e8f0] bg-white px-5 pt-4 pb-6 space-y-3 shadow-xl animate-fade-in">
          <Link
            href="/events"
            className="block rounded-xl px-4 py-3 text-base font-semibold text-[#1e293b] hover:bg-orange-50 hover:text-[#f97316] transition border border-transparent hover:border-orange-100"
          >
            Explore Events
          </Link>
          <Link
            href="/about"
            className="block rounded-xl px-4 py-3 text-base font-semibold text-[#1e293b] hover:bg-orange-50 hover:text-[#f97316] transition border border-transparent hover:border-orange-100"
          >
            About Us
          </Link>
          <Link
            href="/support"
            className="block rounded-lg px-4 py-3 text-base font-semibold text-[#1e293b] hover:bg-orange-50 hover:text-[#f97316] transition border border-transparent hover:border-orange-100"
          >
            Support
          </Link>

          {mounted && isOrganizer && (
            <>
              <Link
                href="/dashboard"
                className="block rounded-xl px-4 py-3 text-base font-semibold text-[#1e293b] hover:bg-orange-50 hover:text-[#f97316] transition"
              >
                Dashboard
              </Link>
              <Link
                href="/analytics"
                className="block rounded-xl px-4 py-3 text-base font-semibold text-[#1e293b] hover:bg-orange-50 hover:text-[#f97316] transition"
              >
                Analytics
              </Link>
            </>
          )}

          {mounted && isAdmin && (
            <Link
              href="/admin"
              className="block rounded-xl px-4 py-3 text-base font-bold text-red-600 hover:bg-red-50 transition"
            >
              Admin Panel
            </Link>
          )}

          {/* Auth Action Buttons inside Mobile Menu */}
          <div className="pt-4 border-t border-[#e2e8f0] space-y-2.5">
            {mounted && user ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-[#f1f5f9] px-4 py-3">
                  <span className="text-sm font-bold text-[#1e293b]">
                    {user.name || user.email?.split("@")[0]}
                  </span>
                  <span className="text-xs font-black uppercase px-2.5 py-1 rounded-full bg-orange-100 text-[#f97316]">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="w-full text-center rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-100 transition shadow-sm cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : !hideActionLinks ? (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Link
                  href="/login"
                  className="text-center rounded-xl border-2 border-[#e2e8f0] bg-white py-3 text-sm font-bold text-[#1e293b] hover:bg-slate-50 shadow-sm transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-center rounded-xl bg-gradient-to-r from-[#f97316] to-[#fb923c] py-3 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition"
                >
                  Get Started
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}