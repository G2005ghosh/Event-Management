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
  const hideActionLinks = pathname === "/" || pathname === "/login" || pathname === "/register";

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
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-sm print:hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-cyan-500 shadow-md shadow-blue-500/20 text-white font-black text-lg group-hover:scale-105 transition">
            G
          </div>
          <span className="text-xl font-black tracking-tight text-slate-900 group-hover:text-blue-600 transition">
            Gather<span className="text-blue-600">ly</span>
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1 text-sm font-medium text-slate-600">
          {!hideActionLinks && (
            <Link href="/events" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-blue-600 transition">
              Explore Events
            </Link>
          )}

          {mounted && isAdmin && (
            <Link href="/admin" className="rounded-lg px-3 py-2 text-red-600 hover:bg-red-50 font-bold transition">
              Admin Panel
            </Link>
          )}

          {mounted && isOrganizer && (
            <>
              <Link href="/dashboard" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-blue-600 transition">
                Dashboard
              </Link>
              <Link href="/analytics" className="rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-blue-600 transition">
                Analytics
              </Link>
            </>
          )}
        </div>

        {/* Auth section */}
        <div className="flex items-center gap-3">
          {mounted && user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5">
                <div className={`h-2 w-2 rounded-full ${
                  isAdmin ? "bg-red-500" : isOrganizer ? "bg-blue-500" : "bg-emerald-500"
                }`} />
                <span className="text-xs font-semibold text-slate-700">
                  {user.name || user.email?.split("@")[0]}
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                  isAdmin
                    ? "bg-red-100 text-red-700"
                    : isOrganizer
                    ? "bg-blue-100 text-blue-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}>
                  {user.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-red-600 hover:border-red-200 transition"
              >
                Sign Out
              </button>
            </div>
          ) : !hideActionLinks ? (
            <div className="flex items-center gap-2">
              <Link href="/login" className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition">
                Sign In
              </Link>
              <Link href="/register" className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 transition">
                Get Started
              </Link>
            </div>
          ) : null}
        </div>
      </nav>
    </header>
  );
}

