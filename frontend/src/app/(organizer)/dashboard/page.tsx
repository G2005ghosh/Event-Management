"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Onboarding } from "./onboarding";
import { api, getOrganizerStats, updateEvent, deleteEvent } from "@/lib/api";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

type TicketTier = {
  id: string;
  name: string;
  price: number;
  quantityTotal: number;
  quantitySold: number;
};

export default function OrganizerDashboard() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Organizer");
  const [filter, setFilter] = useState("all");
  const [kycData, setKycData] = useState<any>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user_info");
      if (raw) {
        const u = JSON.parse(raw);
        setUserName(u.name || u.email?.split("@")[0] || "Organizer");

          api.get("/organizer/kyc").then((res) => {
            setKycData(res.data);
            if (!res.data.companyName || res.data.kycStatus === "NONE") {
              setShowOnboarding(true);
            }
          }).catch(() => {});
      }
    } catch {}

    getOrganizerStats()
      .then((data) => {
        setEvents(data?.events || []);
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  async function toggleStatus(id: string, currentStatus: string) {
    try {
      const newStatus = currentStatus === "published" ? "draft" : "published";
      await updateEvent(id, { status: newStatus });
      setEvents(events.map(e => e.id === id ? { ...e, status: newStatus } : e));
    } catch (err) {
      console.error(err);
      alert("Failed to update status.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) return;
    try {
      await deleteEvent(id);
      setEvents(events.filter(e => e.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete event.");
    }
  }

  const { totalRevenue, totalTicketsSold, recentSalesData } = useMemo(() => {
    let rev = 0;
    let sold = 0;
    const recent = [
      { day: "Mon", tickets: 12 },
      { day: "Tue", tickets: 19 },
      { day: "Wed", tickets: 15 },
      { day: "Thu", tickets: 25 },
      { day: "Fri", tickets: 22 },
      { day: "Sat", tickets: 45 },
      { day: "Sun", tickets: 30 },
    ];
    events.forEach((evt) => {
      evt.ticketTiers?.forEach((t: TicketTier) => {
        sold += t.quantitySold || 0;
        rev += (t.price * (t.quantitySold || 0));
      });
    });
    return { totalRevenue: rev, totalTicketsSold: sold, recentSalesData: recent };
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (filter === "all") return events;
    return events.filter((e) => e.status === filter);
  }, [events, filter]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
      </div>
    );
  }

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-16">
      {/* Header Area */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-10 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600 mb-1">Organizer Studio</p>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-slate-500 mt-2 font-medium">Welcome back, {userName}. Here is your quick overview.</p>
          </div>
          <Link
            href="/events/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-200 hover:bg-blue-700 hover:shadow-lg transition-all active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            Create New Event
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 sm:px-10 mt-8 space-y-8">
        
        {/* KPI & Quick Chart Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main KPI Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group col-span-1 lg:col-span-2">
            <div className="absolute right-0 top-0 w-64 h-full opacity-5 bg-gradient-to-l from-blue-600 to-transparent pointer-events-none"></div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Earnings</p>
                <h3 className="text-4xl font-black text-slate-900">{fmt(totalRevenue)}</h3>
                <div className="mt-3 flex items-center text-sm font-bold text-emerald-600">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  <span>+18.2% vs last month</span>
                </div>
              </div>
              <div className="hidden sm:block h-24 w-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={recentSalesData}>
                    <Line type="monotone" dataKey="tickets" stroke="#3b82f6" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tickets Sold</p>
                <p className="text-xl font-black text-slate-800 mt-1">{totalTicketsSold.toLocaleString("en-IN")}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Events</p>
                <p className="text-xl font-black text-slate-800 mt-1">{events.length}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Published</p>
                <p className="text-xl font-black text-emerald-600 mt-1">{events.filter(e => e.status === "published").length}</p>
              </div>
            </div>
          </div>

          {/* Quick Bar Chart Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">Weekly Sales Velocity</h3>
            <div className="flex-1 min-h-[160px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentSalesData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                  />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                  <Bar dataKey="tickets" fill="#6366f1" radius={[4, 4, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Events Table Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h3 className="text-xl font-black text-slate-900">Manage Your Events</h3>
            <div className="flex bg-slate-100 rounded-xl p-1">
              {["all", "published", "draft"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 text-xs font-bold capitalize rounded-lg transition-all ${
                    filter === f ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Event Details</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Sales Progress</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Revenue</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <p className="text-slate-400 font-medium">No events found matching this filter.</p>
                      <Link href="/events/create" className="mt-2 inline-block text-sm font-bold text-blue-600 hover:underline">
                        Create an event instead &rarr;
                      </Link>
                    </td>
                  </tr>
                ) : (
                  filteredEvents.map((event) => {
                    const sold = event.ticketTiers?.reduce((s: number, t: TicketTier) => s + (t.quantitySold || 0), 0) || 0;
                    const total = event.ticketTiers?.reduce((s: number, t: TicketTier) => s + (t.quantityTotal || 0), 0) || 0;
                    const pct = total > 0 ? Math.round((sold / total) * 100) : 0;
                    const revenue = event.ticketTiers?.reduce((s: number, t: TicketTier) => s + t.price * (t.quantitySold || 0), 0) || 0;

                    return (
                      <tr key={event.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase tracking-wider">
                              {event.category || "General"}
                            </span>
                          </div>
                          <p className="font-bold text-slate-900 truncate max-w-[250px]">{event.title}</p>
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                            {new Date(event.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            {event.city ? ` Â· ${event.city}` : ""}
                          </p>
                        </td>
                        <td className="py-4 pr-4">
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                            event.status === "published"
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                              : "bg-amber-50 text-amber-600 border-amber-100"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${event.status === "published" ? "bg-emerald-500" : "bg-amber-500"}`}></span>
                            {event.status}
                          </span>
                        </td>
                        <td className="py-4 pr-8 max-w-[200px]">
                          <div className="flex justify-between text-[11px] font-bold mb-1.5">
                            <span className="text-slate-600">{sold} Sold</span>
                            <span className={pct >= 80 ? "text-emerald-600" : "text-slate-400"}>{pct}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${pct >= 80 ? "bg-emerald-500" : "bg-blue-500"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-right">
                          <p className="font-black text-slate-900">{fmt(revenue)}</p>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => toggleStatus(event.id, event.status)}
                              className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${
                                event.status === "published"
                                  ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
                                  : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              }`}
                            >
                              {event.status === "published" ? "Unpublish" : "Publish"}
                            </button>
                            <Link
                              href={`/events/manage/${event.id}/edit`}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                            >
                              Manage
                            </Link>
                            <Link
                              href={`/events/${event.slug}`}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                            >
                              View
                            </Link>
                            <button
                              onClick={() => handleDelete(event.id)}
                              className="px-3 py-1.5 text-[11px] font-bold rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}


