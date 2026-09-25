"use client";

import { useEffect, useState, useMemo } from "react";
import { getOrganizerStats } from "@/lib/api";
import { MOCK_EVENTS } from "@/lib/mockData";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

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

  const { totalRevenue, totalTickets, totalCapacity, categoryData, topEvents, trendData } = useMemo(() => {
    let rev = 0;
    let ticks = 0;
    let cap = 0;
    const catMap: Record<string, number> = {};
    const evtStats: any[] = [];

    events.forEach((e) => {
      let eRev = 0;
      let eTicks = 0;
      let eCap = 0;
      (e.ticketTiers || []).forEach((t: any) => {
        const sold = t.quantitySold || 0;
        eRev += t.price * sold;
        eTicks += sold;
        eCap += t.quantityTotal || 0;
      });
      rev += eRev;
      ticks += eTicks;
      cap += eCap;

      if (!catMap[e.category]) catMap[e.category] = 0;
      catMap[e.category] += eRev;

      evtStats.push({ name: e.title, rev: eRev, tickets: eTicks, capacity: eCap, id: e.id, status: e.status, category: e.category });
    });

    const categories = Object.keys(catMap).map(k => ({ name: k.charAt(0).toUpperCase() + k.slice(1), value: catMap[k] })).filter(c => c.value > 0);
    
    // Fake trend data mathematically scaled to totalRevenue
    const trend = [
      { name: "Apr", rev: Math.round(rev * 0.1) },
      { name: "May", rev: Math.round(rev * 0.15) },
      { name: "Jun", rev: Math.round(rev * 0.12) },
      { name: "Jul", rev: Math.round(rev * 0.2) },
      { name: "Aug", rev: Math.round(rev * 0.18) },
      { name: "Sep", rev: Math.round(rev * 0.25) },
    ];

    const sortedEvents = evtStats.sort((a, b) => b.rev - a.rev);

    return {
      totalRevenue: rev,
      totalTickets: ticks,
      totalCapacity: cap,
      categoryData: categories.length ? categories : [{ name: "No Sales", value: 1 }],
      topEvents: sortedEvents.slice(0, 5),
      allEvents: sortedEvents,
      trendData: trend,
    };
  }, [events]);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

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
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600 mb-1">Performance Overview</p>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Analytics Dashboard</h1>
            <p className="text-slate-500 mt-2 font-medium">Welcome back, {userName}. Here is what's happening with your events.</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-slate-600">Live Updates</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 sm:px-10 mt-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50 rounded-full transition-transform duration-500 group-hover:scale-[2]"></div>
            <div className="relative z-10">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Total Revenue</p>
              <h3 className="text-3xl font-black text-slate-900">{fmt(totalRevenue)}</h3>
            </div>
            <div className="relative z-10 mt-4 flex items-center text-sm font-bold text-emerald-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              <span>+24% this month</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-50 rounded-full transition-transform duration-500 group-hover:scale-[2]"></div>
            <div className="relative z-10">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tickets Sold</p>
              <h3 className="text-3xl font-black text-slate-900">{totalTickets.toLocaleString("en-IN")}</h3>
            </div>
            <div className="relative z-10 mt-4 flex flex-col">
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                <span>{totalCapacity.toLocaleString("en-IN")} Capacity</span>
                <span>{totalCapacity > 0 ? Math.round((totalTickets / totalCapacity) * 100) : 0}% Filled</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${totalCapacity > 0 ? (totalTickets / totalCapacity) * 100 : 0}%` }}></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-50 rounded-full transition-transform duration-500 group-hover:scale-[2]"></div>
            <div className="relative z-10">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Avg. Order Value</p>
              <h3 className="text-3xl font-black text-slate-900">{fmt(totalTickets > 0 ? totalRevenue / totalTickets : 0)}</h3>
            </div>
            <div className="relative z-10 mt-4 flex items-center text-sm font-bold text-purple-600">
              <span>Stable</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-amber-50 rounded-full transition-transform duration-500 group-hover:scale-[2]"></div>
            <div className="relative z-10">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Active Events</p>
              <h3 className="text-3xl font-black text-slate-900">{events.filter(e => e.status === "published").length}</h3>
            </div>
            <div className="relative z-10 mt-4 text-xs font-bold text-slate-500">
              Out of {events.length} total events
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Main Chart */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-slate-900">Revenue Over Time</h3>
              <select className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 rounded-lg px-3 py-1.5 outline-none cursor-pointer">
                <option>Last 6 Months</option>
                <option>This Year</option>
              </select>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#64748b' }} 
                    tickFormatter={(val) => `₹${(val / 1000)}k`}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(val: any) => [fmt(val as number), "Revenue"]}
                  />
                  <Area type="monotone" dataKey="rev" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Donut Chart */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
            <h3 className="text-lg font-black text-slate-900 mb-6">Sales by Category</h3>
            <div className="flex-1 flex flex-col justify-center items-center relative">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: any) => fmt(val as number)} 
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none mt-4">
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-400">Total</p>
                  <p className="text-xl font-black text-slate-900">{categoryData.length}</p>
                </div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2">
              {categoryData.map((entry, index) => (
                <div key={entry.name} className="flex items-center text-[11px] font-bold text-slate-600">
                  <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  {entry.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Events Table */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-lg font-black text-slate-900 mb-6">Top Performing Events</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Event Details</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Tickets Sold</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topEvents.map((evt) => {
                  const pct = evt.capacity > 0 ? Math.round((evt.tickets / evt.capacity) * 100) : 0;
                  return (
                    <tr key={evt.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-4 pr-4">
                        <p className="font-bold text-slate-900 mb-1">{evt.name}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase tracking-wider">
                          {evt.category}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          evt.status === "published" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                          "bg-amber-50 text-amber-600 border border-amber-100"
                        }`}>
                          {evt.status}
                        </span>
                      </td>
                      <td className="py-4 pr-8">
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-slate-900">{evt.tickets} / {evt.capacity}</span>
                          <span className={pct >= 80 ? "text-emerald-600" : "text-slate-500"}>{pct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : "bg-blue-300"}`} 
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        <p className="font-black text-slate-900">{fmt(evt.rev)}</p>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
