"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Legend } from "recharts";

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/analytics").then((res) => {
      setData(res.data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  if (loading) return <div className="p-10 text-center font-bold text-slate-500">Loading Analytics...</div>;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-600">Platform Insights</p>
      <h1 className="mt-2 text-3xl font-black text-slate-900">Revenue & Churn</h1>
      
      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Revenue</p>
          <p className="mt-3 text-3xl font-black text-emerald-600">₹ {(data?.totalRevenue || 0).toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">SaaS Subscriptions</p>
          <p className="mt-3 text-3xl font-black text-indigo-600">₹ {(data?.totalSaasRevenue || 0).toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Users</p>
          <p className="mt-3 text-3xl font-black text-sky-700">{data?.totalUsers || 0}</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Organizers</p>
          <p className="mt-3 text-3xl font-black text-purple-700">{data?.totalOrganizers || 0}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* REVENUE CHART */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Monthly Revenue Growth (INR)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.monthlyRevenue || []} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSubs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`₹ ${value?.toLocaleString()}`, undefined]}
                />
                <Legend verticalAlign="top" height={36}/>
                <Area type="monotone" dataKey="revenue" name="Ticket Sales" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="subscriptions" name="SaaS Subs" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSubs)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHURN CHART */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Organizer Churn Rate (%)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyRevenue || []} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} tickFormatter={(val) => `${val}%`} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`${value}%`, 'Churn Rate']}
                />
                <Bar dataKey="churn" name="Churn Rate" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </main>
  );
}


