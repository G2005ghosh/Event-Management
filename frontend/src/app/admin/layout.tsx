import Link from "next/link";

export default function IntegratedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-sky-50">
      <nav className="sticky top-0 z-20 border-b border-sky-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/admin"
            className="text-lg font-black tracking-tight text-sky-900"
          >
            Gatherly <span className="text-sky-500">Admin</span>
          </Link>
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-sky-50 p-1 text-xs font-semibold text-slate-600">
            <Link
              href="/admin"
              className="rounded-lg px-3 py-2 transition hover:bg-white hover:text-sky-700"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/events"
              className="rounded-lg px-3 py-2 transition hover:bg-white hover:text-sky-700"
            >
              Events
            </Link>
            <Link
              href="/admin/organizers"
              className="rounded-lg px-3 py-2 transition hover:bg-white hover:text-sky-700"
            >
              Organizers
            </Link>
            <Link
              href="/admin/analytics"
              className="rounded-lg px-3 py-2 transition hover:bg-white hover:text-sky-700"
            >
              Analytics
            </Link>
            <Link
              href="/admin/payouts"
              className="rounded-lg px-3 py-2 transition hover:bg-white hover:text-sky-700"
            >
              Payouts
            </Link>
            <Link
              href="/admin/users"
              className="rounded-lg px-3 py-2 transition hover:bg-white hover:text-sky-700"
            >
              Users
            </Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}
