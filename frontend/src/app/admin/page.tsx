"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchEvents } from "@/lib/api";

type User = { id: string; name: string; email: string; role: string; createdAt: string };
type Event = { id: string; title: string; category: string; status: string; startDate: string; city?: string; slug?: string };
const DEMO_USERS: User[] = [
  { id: "1", name: "Gatherly Admin", email: "admin@gatherly.events", role: "admin", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "2", name: "Alex Morgan", email: "alex.organizer@gatherly.events", role: "organizer", createdAt: "2026-01-05T00:00:00.000Z" },
  { id: "3", name: "Sarah Chen", email: "sarah.attendee@gatherly.events", role: "attendee", createdAt: "2026-01-09T00:00:00.000Z" },
];

function LegacyAdminDashboard() {
  const [users] = useState<User[]>(DEMO_USERS);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "events">("overview");
  const [adminName] = useState(() => {
    if (typeof window === "undefined") return "Admin";
    try { return JSON.parse(sessionStorage.getItem("user_info") || "{}").name || "Admin"; } catch { return "Admin"; }
  });

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user_info");
      if (raw) {
        const u = JSON.parse(raw);
        if (u.role !== "admin") {
          window.location.href = "/login";
          return;
        }
      } else {
        window.location.href = "/login";
        return;
      }
    } catch {
      window.location.href = "/login";
      return;
    }

    // Load events from API
    fetchEvents({})
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .catch(() => setEvents([]));

  }, []);

  function logout() {
    document.cookie = "auth_user=; path=/; max-age=0";
    sessionStorage.clear();
    window.location.href = "/";
  }

  const stats = [
    { label: "Total Users", value: users.length, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
    { label: "Total Events", value: events.length, color: "text-indigo-600", bg: "bg-indigo-50 border-indigo-200" },
    { label: "Published", value: events.filter(e => e.status === "published").length, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
    { label: "Organizers", value: users.filter(u => u.role === "organizer").length, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  ];

  const roleBadge: Record<string, string> = {
    admin: "bg-red-100 text-red-700 border-red-200",
    organizer: "bg-blue-100 text-blue-700 border-blue-200",
    attendee: "bg-emerald-100 text-emerald-700 border-emerald-200",
  };

  const catBadge: Record<string, string> = {
    conference: "bg-blue-100 text-blue-700",
    concert: "bg-purple-100 text-purple-700",
    wedding: "bg-pink-100 text-pink-700",
    b2b: "bg-emerald-100 text-emerald-700",
  };

  if (loading) {
    return (
      <div id="admin-dashboard" className="min-h-screen bg-sky-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-red-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-slate-400 font-medium">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="admin-dashboard" className="min-h-screen bg-sky-50 text-slate-950">
      {/* Admin Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 flex items-center justify-between py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white font-black text-sm">A</div>
            <div>
              <span className="text-sm font-black text-white tracking-tight">Gatherly</span>
              <span className="ml-1.5 rounded-full bg-red-600/20 border border-red-500/30 px-2 py-0.5 text-[10px] font-bold text-red-400 uppercase tracking-wider">
                Admin
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-1.5">
              <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-semibold text-slate-300">{adminName}</span>
            </div>
            <Link href="/" className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white hover:border-slate-500 transition">
              View Site
            </Link>
            <button onClick={logout} className="rounded-lg bg-red-600/20 border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-600 hover:text-white transition">
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        {/* Page title */}
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Admin Control Panel</h1>
          <p className="text-slate-400 text-sm mt-1">Manage users, events, and platform settings.</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className={`rounded-2xl border ${s.bg} p-5`}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{s.label}</p>
              <p className={`mt-2 text-3xl font-black ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 rounded-xl bg-slate-900 border border-slate-800 p-1 w-fit">
          {(["overview", "users", "events"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                activeTab === tab
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Users */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="font-bold text-white">Registered Users</h2>
                <button onClick={() => setActiveTab("users")} className="text-xs text-blue-400 hover:underline">View all</button>
              </div>
              <div className="divide-y divide-slate-800">
                {users.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-800/50 transition">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-700 text-white font-black text-sm">
                      {u.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{u.name}</p>
                      <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    </div>
                    <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${roleBadge[u.role]}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Events */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="font-bold text-white">All Events</h2>
                <button onClick={() => setActiveTab("events")} className="text-xs text-blue-400 hover:underline">View all</button>
              </div>
              <div className="divide-y divide-slate-800">
                {events.slice(0, 6).map((e) => (
                  <div key={e.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-800/50 transition">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{e.title}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(e.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        {e.city ? ` · ${e.city}` : ""}
                      </p>
                    </div>
                    <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${catBadge[e.category] || "bg-slate-700 text-slate-300"}`}>
                      {e.category}
                    </span>
                    <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      e.status === "published" ? "bg-emerald-900 text-emerald-400" : "bg-amber-900 text-amber-400"
                    }`}>
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800">
              <h2 className="font-bold text-white">All Users ({users.length})</h2>
            </div>
            <div className="divide-y divide-slate-800">
              {users.map((u) => (
                <div key={u.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 hover:bg-slate-800/50 transition">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-black">
                    {u.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                  <span className={`flex-shrink-0 rounded-full border px-3 py-1 text-xs font-bold uppercase ${roleBadge[u.role]}`}>
                    {u.role}
                  </span>
                  <p className="text-xs text-slate-600 flex-shrink-0">
                    Joined {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === "events" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800">
              <h2 className="font-bold text-white">All Events ({events.length})</h2>
            </div>
            <div className="divide-y divide-slate-800">
              {events.map((e) => (
                <div key={e.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 hover:bg-slate-800/50 transition">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${catBadge[e.category] || "bg-slate-700 text-slate-300"}`}>
                        {e.category}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        e.status === "published" ? "bg-emerald-900 text-emerald-400" : "bg-amber-900 text-amber-400"
                      }`}>
                        {e.status}
                      </span>
                    </div>
                    <p className="font-semibold text-white">{e.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {new Date(e.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {e.city ? ` · ${e.city}` : ""}
                    </p>
                  </div>
                  <Link
                    href={`/events/${e.slug || e.id}`}
                    className="flex-shrink-0 rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

type IntegratedAdminEvent = { id: string; title: string; category?: string; status?: string; city?: string; startDate?: string };

function IntegratedAdminPanel() {
  const [events, setEvents] = useState<IntegratedAdminEvent[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetchEvents({}).then((data) => setEvents(Array.isArray(data) ? data : [])).finally(() => setLoading(false)); }, []);
  const fallback: IntegratedAdminEvent[] = [
    { id: "1", title: "TechConf 2026", category: "conference", status: "published", city: "Bangalore" },
    { id: "2", title: "AI & ML Summit 2026", category: "conference", status: "published", city: "Hyderabad" },
    { id: "3", title: "Startup Summit India", category: "b2b", status: "published", city: "New Delhi" },
    { id: "4", title: "DevFest India 2026", category: "conference", status: "published", city: "Bangalore" },
  ];
  const visibleEvents = (events.length ? events : fallback).filter((event) => event.title.toLowerCase().includes(query.toLowerCase()));
  const published = visibleEvents.filter((event) => event.status === "published").length;
  const categoryCounts = visibleEvents.reduce<Record<string, number>>((acc, event) => { const key = event.category || "other"; acc[key] = (acc[key] || 0) + 1; return acc; }, {});
  return <main className="min-h-screen bg-[#f4faff] text-slate-900">
    <section className="relative overflow-hidden border-b border-sky-100 bg-gradient-to-br from-sky-100 via-white to-cyan-50 px-6 py-12 sm:py-16"><div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-sky-200/50 blur-3xl" /><div className="relative mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-700"><span className="h-2 w-2 rounded-full bg-emerald-500" />System operational</div><p className="text-sm font-bold uppercase tracking-[0.2em] text-sky-600">Platform overview</p><h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Admin Control Center</h1><p className="mt-3 max-w-xl text-slate-600">A clear view of your events, audience and platform performance.</p></div><Link href="/admin/events" className="inline-flex items-center justify-center rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-700">Manage events <span className="ml-2">→</span></Link></div></div></section>
    <div className="mx-auto max-w-7xl space-y-7 px-6 py-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Total events", visibleEvents.length, "bg-sky-50 text-sky-700", "↗ 12.5%"], ["Published", published, "bg-emerald-50 text-emerald-700", "↗ 8.2%"], ["Registered users", "8,492", "bg-indigo-50 text-indigo-700", "↗ 18.4%"], ["Gross revenue", "Rs. 24.8L", "bg-amber-50 text-amber-700", "↗ 6.7%"]].map(([label, value, tone, trend]) => <div key={String(label)} className={`rounded-2xl border border-white p-5 shadow-sm shadow-sky-900/5 ${tone}`}><div className="flex items-start justify-between"><p className="text-xs font-bold uppercase tracking-wider opacity-70">{label}</p><span className="rounded-full bg-white/70 px-2 py-1 text-[10px] font-bold">{trend}</span></div><p className="mt-3 text-3xl font-black tracking-tight">{value}</p><p className="mt-1 text-xs opacity-70">Compared with last month</p></div>)}</div>
      <div className="grid gap-7 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm"><div className="flex flex-col gap-4 border-b border-sky-100 p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-bold">Recent events</h2><p className="mt-1 text-xs text-slate-500">Live activity from your event platform</p></div><div className="flex gap-2"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events…" className="w-full rounded-lg border border-sky-100 bg-sky-50/50 px-3 py-2 text-sm outline-none focus:border-sky-400 sm:w-48" /><Link href="/admin/events" className="rounded-lg border border-sky-200 px-3 py-2 text-xs font-bold text-sky-700 hover:bg-sky-50">View all</Link></div></div><div className="divide-y divide-sky-50">{loading ? <p className="p-8 text-sm text-slate-500">Loading latest events…</p> : visibleEvents.slice(0, 6).map((event) => <div key={event.id} className="flex items-center justify-between gap-4 p-5 transition hover:bg-sky-50/60"><div className="min-w-0"><p className="truncate font-semibold text-slate-900">{event.title}</p><p className="mt-1 text-xs text-slate-500">{event.city || "Location pending"} · {event.category || "General event"}</p></div><div className="flex shrink-0 items-center gap-3"><span className={`hidden rounded-full px-2.5 py-1 text-[10px] font-bold uppercase sm:inline-flex ${event.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{event.status || "draft"}</span><Link href={`/admin/events/${event.id}`} className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100">Open</Link></div></div>)}{!loading && !visibleEvents.length && <p className="p-8 text-sm text-slate-500">No events match your search.</p>}</div></section>
        <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><h2 className="text-lg font-bold">Event mix</h2><p className="mt-1 text-xs text-slate-500">Published inventory by category</p></div><Link href="/admin/analytics" className="text-xs font-bold text-sky-600">Analytics →</Link></div><div className="mt-7 space-y-5">{Object.entries(categoryCounts).slice(0, 4).map(([category, count], index) => <div key={category}><div className="mb-2 flex justify-between text-xs font-semibold"><span className="capitalize text-slate-600">{category}</span><span className="text-slate-900">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-sky-50"><div className={`h-full rounded-full ${["bg-sky-500", "bg-indigo-500", "bg-emerald-500", "bg-amber-500"][index]}`} style={{ width: `${Math.max(12, (count / Math.max(visibleEvents.length, 1)) * 100)}%` }} /></div></div>)}{!Object.keys(categoryCounts).length && <p className="text-sm text-slate-500">No category data yet.</p>}</div></section>
      </div>
    </div>
  </main>;
}

export default function AdminDashboard() { return <IntegratedAdminPanel />; }
