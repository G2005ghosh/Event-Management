"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getOrganizerStats } from "@/lib/api";
import { MOCK_EVENTS } from "@/lib/mockData";

export default function AnalyticsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Organizer");

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user_info");
      if (raw) {
        const u = JSON.parse(raw);
        setUserName(u.name || u.email?.split("@")[0] || "Organizer");
      }
    } catch {}

    getOrganizerStats()
      .then((data) => {
        setEvents(data?.events?.length ? data.events : MOCK_EVENTS);
      })
      .catch(() => setEvents(MOCK_EVENTS))
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = events.reduce((sum, e) => {
    return sum + (e.ticketTiers?.reduce((s: number, t: any) => s + t.price * (t.quantitySold || 0), 0) || 0);
  }, 0);

  const totalTickets = events.reduce((sum, e) => {
    return sum + (e.ticketTiers?.reduce((s: number, t: any) => s + (t.quantitySold || 0), 0) || 0);
  }, 0);

  const totalCapacity = events.reduce((sum, e) => {
    return sum + (e.ticketTiers?.reduce((s: number, t: any) => s + (t.quantityTotal || 0), 0) || 0);
  }, 0);

  const avgOrderValue = totalTickets > 0 ? Math.round(totalRevenue / totalTickets) : 0;
  const overallPct = totalCapacity > 0 ? Math.round((totalTickets / totalCapacity) * 100) : 0;

  const categoryStats = ["conference", "concert", "wedding", "b2b"].map((cat) => {
    const catEvents = events.filter((e) => e.category === cat);
    const rev = catEvents.reduce((sum, e) =>
      sum + (e.ticketTiers?.reduce((s: number, t: any) => s + t.price * (t.quantitySold || 0), 0) || 0), 0);
    const sold = catEvents.reduce((sum, e) =>
      sum + (e.ticketTiers?.reduce((s: number, t: any) => s + (t.quantitySold || 0), 0) || 0), 0);
    return { cat, count: catEvents.length, rev, sold };
  });

  const catColors: Record<string, string> = {
    conference: "bg-blue-500",
    concert: "bg-purple-500",
    wedding: "bg-pink-500",
    b2b: "bg-emerald-500",
  };
  const catBg: Record<string, string> = {
    conference: "bg-blue-50 border-blue-200 text-blue-700",
    concert: "bg-purple-50 border-purple-200 text-purple-700",
    wedding: "bg-pink-50 border-pink-200 text-pink-700",
    b2b: "bg-emerald-50 border-emerald-200 text-emerald-700",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white px-6 py-10">
        <div className="mx-auto max-w-7xl">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-200 hover:text-white transition mb-3">
            &larr; Back to Dashboard
          </Link>
          <h1 className="text-3xl font-black tracking-tight">Analytics &amp; Insights</h1>
          <p className="mt-1 text-blue-200 text-sm">
            {userName} &mdash; Revenue, ticket velocity, and event performance at a glance.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            {
              label: "Total Revenue",
              value: `Rs. ${totalRevenue.toLocaleString("en-IN")}`,
              sub: `Across ${events.length} events`,
              color: "text-blue-600",
              bg: "bg-blue-50 border-blue-200",
              bar: overallPct,
              barColor: "bg-blue-500",
            },
            {
              label: "Tickets Sold",
              value: totalTickets.toLocaleString("en-IN"),
              sub: `${overallPct}% of total capacity`,
              color: "text-indigo-600",
              bg: "bg-indigo-50 border-indigo-200",
              bar: overallPct,
              barColor: "bg-indigo-500",
            },
            {
              label: "Avg. Order Value",
              value: `Rs. ${avgOrderValue.toLocaleString("en-IN")}`,
              sub: "Per ticket sold",
              color: "text-emerald-600",
              bg: "bg-emerald-50 border-emerald-200",
              bar: Math.min(100, Math.round((avgOrderValue / 5000) * 100)),
              barColor: "bg-emerald-500",
            },
            {
              label: "Active Events",
              value: events.filter((e) => e.status === "published").length,
              sub: `${events.length} total events`,
              color: "text-amber-600",
              bg: "bg-amber-50 border-amber-200",
              bar: Math.round((events.filter((e) => e.status === "published").length / (events.length || 1)) * 100),
              barColor: "bg-amber-500",
            },
          ].map((k) => (
            <div key={k.label} className={`rounded-2xl border ${k.bg} p-5 shadow-sm`}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{k.label}</p>
              <p className={`mt-2 text-2xl font-black ${k.color}`}>{k.value}</p>
              <div className="mt-3 h-1.5 w-full rounded-full bg-white/60">
                <div className={`h-1.5 rounded-full ${k.barColor} transition-all`} style={{ width: `${k.bar}%` }} />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">{k.sub}</p>
            </div>
          ))}
        </div>

        {/* Category Performance */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryStats.map((c) => (
            <div key={c.cat} className={`rounded-2xl border p-5 shadow-sm ${catBg[c.cat]}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase tracking-wider capitalize">{c.cat}</span>
                <span className="text-xs font-semibold rounded-full bg-white/60 px-2 py-0.5">{c.count} events</span>
              </div>
              <p className="text-2xl font-black">Rs. {c.rev.toLocaleString("en-IN")}</p>
              <p className="text-xs mt-1 opacity-70">{c.sold} tickets sold</p>
              <div className="mt-3 h-1.5 w-full rounded-full bg-white/40">
                <div
                  className={`h-1.5 rounded-full ${catColors[c.cat]}`}
                  style={{ width: `${totalRevenue > 0 ? Math.round((c.rev / totalRevenue) * 100) : 0}%` }}
                />
              </div>
              <p className="text-[10px] mt-1 opacity-60">
                {totalRevenue > 0 ? Math.round((c.rev / totalRevenue) * 100) : 0}% of total revenue
              </p>
            </div>
          ))}
        </div>

        {/* Event Breakdown Table */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Event Performance Breakdown</h2>
            <p className="text-xs text-slate-500 mt-0.5">Ticket sales velocity and revenue per event</p>
          </div>

          <div className="divide-y divide-slate-100">
            {events.map((evt) => {
              const sold = evt.ticketTiers?.reduce((s: number, t: any) => s + (t.quantitySold || 0), 0) || 0;
              const total = evt.ticketTiers?.reduce((s: number, t: any) => s + (t.quantityTotal || 0), 0) || 0;
              const rev = evt.ticketTiers?.reduce((s: number, t: any) => s + t.price * (t.quantitySold || 0), 0) || 0;
              const pct = total > 0 ? Math.round((sold / total) * 100) : 0;
              const barColor = pct > 80 ? "bg-emerald-500" : pct > 50 ? "bg-blue-500" : "bg-amber-400";

              return (
                <div key={evt.id} className="flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-5 hover:bg-slate-50 transition">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${catBg[evt.category]}`}>
                        {evt.category}
                      </span>
                      <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${
                        evt.status === "published"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {evt.status}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-900 truncate">{evt.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(evt.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {evt.city ? ` &middot; ${evt.city}` : evt.venueName ? ` &middot; ${evt.venueName}` : ""}
                    </p>
                  </div>

                  {/* Progress bar */}
                  <div className="sm:w-48">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{sold} sold</span>
                      <span className="font-bold">{pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">{total} capacity</p>
                  </div>

                  {/* Revenue */}
                  <div className="sm:w-36 text-right flex-shrink-0">
                    <p className="text-base font-black text-slate-900">Rs. {rev.toLocaleString("en-IN")}</p>
                    <p className="text-[11px] text-slate-400">
                      Avg Rs. {sold > 0 ? Math.round(rev / sold).toLocaleString("en-IN") : 0} / ticket
                    </p>
                  </div>

                  {/* Tier breakdown */}
                  <div className="sm:w-40 flex-shrink-0 space-y-1">
                    {(evt.ticketTiers || []).slice(0, 3).map((t: any, i: number) => (
                      <div key={i} className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-500 truncate max-w-[80px]">{t.name}</span>
                        <span className="font-semibold text-slate-700 ml-1">{t.quantitySold || 0}/{t.quantityTotal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue Share Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">Revenue Share by Category</h2>
          <div className="flex h-6 w-full overflow-hidden rounded-full gap-0.5">
            {categoryStats.filter(c => c.rev > 0).map((c) => (
              <div
                key={c.cat}
                className={`h-full ${catColors[c.cat]} transition-all`}
                style={{ width: `${Math.round((c.rev / (totalRevenue || 1)) * 100)}%` }}
                title={`${c.cat}: Rs. ${c.rev.toLocaleString("en-IN")}`}
              />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-4">
            {categoryStats.map((c) => (
              <div key={c.cat} className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${catColors[c.cat]}`} />
                <span className="text-xs font-semibold text-slate-600 capitalize">{c.cat}</span>
                <span className="text-xs text-slate-400">
                  {totalRevenue > 0 ? Math.round((c.rev / totalRevenue) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}