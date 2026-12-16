"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type UserInfo = { name?: string; email?: string; role?: string };

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  // Hide navbar on admin pages
  const isAdminPage = pathname?.startsWith("/admin");
  const hideActionLinks = pathname === "/login" || pathname === "/register";

  useEffect(() => {
    setTimeout(() => {
      setMounted(true);
      const raw = localStorage.getItem("user_info");
      if (raw) {
        try { setUser(JSON.parse(raw)); } catch { setUser(null); }
      } else {
        setUser(null);
      }
    }, 0);
  }, [pathname]);

  function logout() {
    document.cookie = "auth_user=; path=/; max-age=0";
    localStorage.clear();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/";
  }

  // No navbar on admin dashboard
  if (isAdminPage) return null;

  const isOrganizer = user?.role === "organizer";
  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm print:hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-md shadow-orange-500/20 text-white font-black text-xl group-hover:scale-105 transition">
            G
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-orange-600 transition">
            Gather<span className="text-orange-600">ly</span>
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Link href="/events" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-orange-600 transition">
            Explore Events
          </Link>
          <Link href="/about" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-orange-600 transition">
            About Us
          </Link>
          <Link href="/support" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-orange-600 transition">
            Support
          </Link>

          {mounted && isAdmin && (
            <Link href="/admin" className="rounded-xl px-4 py-2 text-red-600 hover:bg-red-50 font-bold transition">
              Admin Panel
            </Link>
          )}

          {mounted && isOrganizer && (
            <>
              <Link href="/dashboard" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-orange-600 transition">
                Dashboard
              </Link>
              <Link href="/analytics" className="rounded-xl px-4 py-2 hover:bg-orange-50 hover:text-orange-600 transition">
                Analytics
              </Link>
            </>
          )}
        </div>

        {/* Auth section */}
        <div className="flex items-center gap-3">
          {mounted && user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-slate-100 px-4 py-2">
                <div className={`h-2.5 w-2.5 rounded-full ${
                  isAdmin ? "bg-red-500" : isOrganizer ? "bg-orange-500" : "bg-emerald-500"
                }`} />
                <span className="text-xs font-bold text-slate-700">
                  {user.name || user.email?.split("@")[0]}
                </span>
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  isAdmin
                    ? "bg-red-100 text-red-700"
                    : isOrganizer
                    ? "bg-orange-100 text-orange-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}>
                  {user.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-red-600 hover:border-red-200 transition shadow-sm"
              >
                Sign Out
              </button>
            </div>
          ) : !hideActionLinks ? (
            <div className="flex items-center gap-3">
              <Link href="/login" className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition">
                Sign In
              </Link>
              <Link href="/register" className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:from-orange-600 hover:to-amber-700 transition">
                Get Started
              </Link>
            </div>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
