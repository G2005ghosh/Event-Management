"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { getOrganizerStats, updateEvent } from "@/lib/api";
type TicketTier = {
  id: string;
  name: string;
  price: number;
  quantityTotal: number;
  quantitySold: number;
  currency?: string;
};

type OrganizerEvent = {
  id: string;
  title: string;
  slug?: string;
  category: string;
  status: string;
  startDate: string;
  city?: string;
  venueName?: string;
  ticketTiers: TicketTier[];
};

type StoredUser = { name?: string; email?: string };

function readOrganizerName() {
  try {
    const raw = sessionStorage.getItem("user_info");
    if (!raw) return "Organizer";
    const user = JSON.parse(raw) as StoredUser;
    return user.name || user.email?.split("@")[0] || "Organizer";
  } catch {
    return "Organizer";
  }
}

function subscribeToUserStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export default function OrganizerDashboardPage() {
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const userName = useSyncExternalStore(
    subscribeToUserStorage,
    readOrganizerName,
    () => "Organizer",
  );

  useEffect(() => {
    getOrganizerStats()
      .then((data: { events?: OrganizerEvent[] } | null) => {
        if (data?.events) {
          setEvents(data.events);
        } else {
          setEvents([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load organizer stats:", err);
        setEvents([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalTicketsSold = events.reduce((sum, e) => {
    return sum + (e.ticketTiers?.reduce((tSum: number, t: TicketTier) => tSum + (t.quantitySold || 0), 0) || 0);
  }, 0);

  const totalRevenue = events.reduce((sum, e) => {
    return sum + (e.ticketTiers?.reduce((tSum: number, t: TicketTier) => tSum + (t.price * (t.quantitySold || 0)), 0) || 0);
  }, 0);

  const filteredEvents = filter === "all" ? events : events.filter((e) => e.status === filter);

  async function toggleStatus(id: string) {
    const event = events.find((e) => e.id === id);
    if (!event) return;
    const nextStatus = event.status === "published" ? "draft" : "published";
    try {
      await updateEvent(id, { status: nextStatus });
      setEvents((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: nextStatus } : e))
      );
    } catch (err) {
      console.error("Failed to update event status:", err);
      alert("Failed to update status. Please try again.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-blue-200 text-sm font-medium mb-1">Welcome back</p>
              <h1 className="text-3xl font-black tracking-tight">{userName} — Organizer Studio</h1>
              <p className="mt-1 text-blue-200 text-sm">{events.length} events managed</p>
            </div>
            <Link
              href="/events/create"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-blue-700 shadow-lg hover:bg-blue-50 transition"
            >
              + Create New Event
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Events", value: events.length, color: "text-blue-600", bg: "bg-blue-50" },
            {
              label: "Tickets Sold",
              value: totalTicketsSold.toLocaleString(),
              color: "text-indigo-600",
              bg: "bg-indigo-50",
            },
            {
              label: "Revenue (INR)",
              value: `Rs. ${(totalRevenue / 100).toFixed(0)}K`,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
            {
              label: "Published",
              value: events.filter((e) => e.status === "published").length,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl ${s.bg} border border-slate-200 p-5 shadow-sm`}>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{s.label}</p>
              <p className={`mt-2 text-3xl font-black ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Events table */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Your Events</h2>
            <div className="flex gap-2">
              {["all", "published", "draft"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    filter === f
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredEvents.map((event) => {
              const sold = event.ticketTiers?.reduce((s: number, t: TicketTier) => s + (t.quantitySold || 0), 0) || 0;
              const total = event.ticketTiers?.reduce((s: number, t: TicketTier) => s + (t.quantityTotal || 0), 0) || 0;
              const pct = total > 0 ? Math.round((sold / total) * 100) : 0;
              const revenue = event.ticketTiers?.reduce((s: number, t: TicketTier) => s + t.price * (t.quantitySold || 0), 0) || 0;

              return (
                <div key={event.id} className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 hover:bg-slate-50 transition">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        event.status === "published"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {event.status}
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
                        {event.category}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-900 truncate">{event.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {new Date(event.startDate).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                      {event.city ? ` · ${event.city}` : ""}
                    </p>
                  </div>

                  <div className="sm:w-40">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{sold} sold</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200">
                      <div
                        className="h-1.5 rounded-full bg-blue-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{total} capacity</p>
                  </div>

                  <div className="sm:w-28 text-right">
                    <p className="text-sm font-bold text-slate-900">
                      Rs. {revenue.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-slate-400">revenue</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStatus(event.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        event.status === "published"
                          ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                          : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                      }`}
                    >
                      {event.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <Link
                      href={`/events/${event.slug}`}
                      className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition"
                    >
                      View
                    </Link>
                  </div>
                </div>
              );
            })}

            {filteredEvents.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-slate-400 text-sm">No events found for this filter.</p>
                <Link href="/events/create" className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline">
                  Create your first event →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
