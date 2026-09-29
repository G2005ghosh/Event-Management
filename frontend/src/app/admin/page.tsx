"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

/* â”€â”€ Types â”€â”€ */
interface Analytics {
  totalUsers: number; totalOrganizers: number;
  totalEvents: number; totalRegistrations: number;
  totalRevenue: number;
  recentRegistrations: Array<{ id: string; user: { name: string; email: string }; event: { title: string }; ticketTier: { name: string; price: number }; createdAt: string }>;
  eventsByCategory: Array<{ category: string; _count: { id: number } }>;
}
interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  isSuspended?: boolean;
  lastActiveAt?: string | null;
}
interface OrgRow {
  id: string;
  status: string;
  companyName: string;
  verified: boolean;
  user: { id: string; name: string; email: string };
  createdAt: string;
  eventsCount?: number;
  attendeesCount?: number;
}
interface EventRow { id: string; title: string; status: string; category: string; createdAt: string; organizer: { user: { name: string } }; _count: { registrations: number } }
interface PayoutRow { id: string; reference?: string; amount: number; currency: string; method: string; period?: string; status: string; createdAt: string; completedAt?: string | null; organizer: { companyName: string; user: { name: string; email: string } } }
interface PaymentRow { id: string; amount: number; currency: string; status: string; providerPaymentId?: string; createdAt: string; registration: { event: { title: string; slug: string }; ticketTier: { name: string }; user: { name: string; email: string } } }
interface AuditRow  { id: string; action: string; targetId: string | null; details: string | null; createdAt: string; admin: { name: string; email: string } }

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

function useAdminFetch<T>(path: string, deps: unknown[] = [], pollIntervalMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API}/${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      setData(await res.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to fetch");
    } finally { if (!silent) setLoading(false); }
  }, [path]);

  useEffect(() => { load(); }, [load, ...deps]);

  useEffect(() => {
    if (!pollIntervalMs) return;
    const interval = setInterval(() => load(true), pollIntervalMs);
    return () => clearInterval(interval);
  }, [load, pollIntervalMs]);

  return { data, loading, error, refetch: load };
}

async function adminAction(method: string, path: string, body?: unknown) {
  const token = localStorage.getItem("access_token");
  const res = await fetch(`${API}/${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? "Action failed");
  }
  return res.json();
}

/* â”€â”€ Skeleton â”€â”€ */
function Skeleton({ h = "h-4", w = "w-full", cls = "" }: { h?: string; w?: string; cls?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200 ${h} ${w} ${cls}`} />;
}

/* â”€â”€ KPI Card â”€â”€ */
function KpiCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className={`rounded-2xl border-l-4 ${color} bg-white shadow-sm p-5`}>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-black text-slate-900">{typeof value === "number" ? value.toLocaleString("en-IN") : value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

/* â”€â”€ Tabs â”€â”€ */
const TABS = ["Dashboard", "Users", "Organizers", "Events", "Payments", "Payouts", "Audit Logs"] as const;
type Tab = typeof TABS[number];

/* â”€â”€ Dashboard Tab â”€â”€ */
function DashboardTab() {
  const { data, loading, error } = useAdminFetch<Analytics>("admin/analytics", [], 10000);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {Array(5).fill(0).map((_, i) => <Skeleton key={i} h="h-28" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton h="h-80" cls="lg:col-span-2" />
        <Skeleton h="h-80" />
      </div>
    </div>
  );

  if (error) return <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-red-700 font-semibold">Error: {error}</div>;
  if (!data) return null;

  const totalCategoryEvents = data.eventsByCategory.reduce((sum, c) => sum + (c._count?.id || 0), 0) || 1;
  const pieColors = ["#2563eb", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#06b6d4"];

  // SVG Pie Chart calculation
  const pieSlices = data.eventsByCategory.map((c, i, arr) => {
    const fraction = (c._count.id || 0) / totalCategoryEvents;
    const angle = fraction * 360;
    const startAngle = arr.slice(0, i).reduce((sum, item) => sum + ((item._count.id || 0) / totalCategoryEvents) * 360, 0);
    return {
      category: c.category,
      count: c._count.id,
      fraction,
      startAngle,
      angle,
      color: pieColors[i % pieColors.length],
    };
  });

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Total Users"   value={data.totalUsers}         sub="Live platform accounts" color="border-blue-500" />
        <KpiCard label="Organizers"    value={data.totalOrganizers}    sub="Verified partners"     color="border-indigo-500" />
        <KpiCard label="Total Events"  value={data.totalEvents}        sub="Conferences & summits"  color="border-purple-500" />
        <KpiCard label="Registrations" value={data.totalRegistrations} sub="Total tickets booked"   color="border-emerald-500" />
        <KpiCard label="Total Revenue" value={`Rs. ${data.totalRevenue.toLocaleString("en-IN")}`} sub="Gross ticket volume" color="border-amber-500" />
      </div>

      {/* Analytics Visuals: Category Breakdown & Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analytical Graph / Category Distribution */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-black text-slate-900 text-lg">Event Categories Analytics</h3>
                <p className="text-xs text-slate-500 mt-0.5">Real distribution of events across categories</p>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                {totalCategoryEvents} Events Total
              </span>
            </div>

            {/* Bar graphs */}
            <div className="mt-6 space-y-4">
              {data.eventsByCategory.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">No category analytics recorded yet.</p>
              ) : (
                data.eventsByCategory.map((c, i) => {
                  const percentage = Math.round(((c._count.id || 0) / totalCategoryEvents) * 100);
                  const color = pieColors[i % pieColors.length];
                  return (
                    <div key={c.category} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span className="capitalize flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                          {c.category}
                        </span>
                        <span>{c._count.id} ({percentage}%)</span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Aggregated in real-time from active event records</span>
            <span className="font-semibold text-slate-700">100% database synced</span>
          </div>
        </div>

        {/* Pie Chart Card */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6 flex flex-col items-center justify-between">
          <div className="w-full">
            <h3 className="font-black text-slate-900 text-lg">Category Pie Chart</h3>
            <p className="text-xs text-slate-500 mt-0.5">Visual market share</p>
          </div>

          {/* SVG Donut / Pie Chart */}
          <div className="relative my-4 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-44 h-44 -rotate-90">
              {data.eventsByCategory.length === 0 ? (
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#e2e8f0" strokeWidth="20" />
              ) : (
                pieSlices.map((slice, i) => {
                  const strokeDasharray = `${slice.fraction * 251.2} 251.2`;
                  const strokeDashoffset = -pieSlices.slice(0, i).reduce((sum, s) => sum + s.fraction * 251.2, 0);
                  return (
                    <circle
                      key={slice.category}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth="20"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-500 hover:opacity-90 cursor-pointer"
                    />
                  );
                })
              )}
            </svg>
            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900">{data.totalEvents}</span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Events</span>
            </div>
          </div>

          {/* Legend */}
          <div className="w-full flex flex-wrap gap-2 justify-center pt-2">
            {pieSlices.map((slice) => (
              <span key={slice.category} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: slice.color }} />
                <span className="capitalize">{slice.category}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Registrations Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-black text-slate-900">Recent Platform Registrations</h3>
          <span className="text-xs text-slate-500 font-semibold">{data.recentRegistrations.length} recent bookings</span>
        </div>
        {data.recentRegistrations.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No registrations recorded yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recentRegistrations.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                    {r.user.name[0] ?? "U"}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{r.user.name}</p>
                    <p className="text-xs text-slate-500">{r.user.email} Â· {r.event.title}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">Rs. {r.ticketTier.price.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* â”€â”€ Users Tab â”€â”€ */
function UsersTab() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const { data, loading, error, refetch } = useAdminFetch<{ data: UserRow[]; total: number }>(`admin/users?search=${query}`, [], 10000);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(false);

  const openUserModal = async (id: string) => {
    setSelectedUserId(id);
    setSelectedUser(null);
    setLoadingUser(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api"}/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to load");
      const user = await res.json();
      setSelectedUser(user);
    } catch {
      toast.error("Failed to load user details");
      setSelectedUserId(null);
    } finally {
      setLoadingUser(false);
    }
  };

  const changeRole = async (userId: string, role: string) => {
    const t = toast.loading("Updating role...");
    try {
      await adminAction("PUT", `admin/users/${userId}`, { role });
      toast.success("Role updated", { id: t });
      refetch();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Failed", { id: t }); }
  };

  const toggleSuspend = async (userId: string, currentStatus: boolean, name: string) => {
    const actionText = currentStatus ? "Unsuspend" : "Suspend";
    const t = toast.loading(`${actionText}ing ${name}...`);
    try {
      await adminAction("PUT", `admin/users/${userId}`, { isSuspended: !currentStatus });
      toast.success(`User ${currentStatus ? "unsuspended" : "suspended"} successfully`, { id: t });
      refetch();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to update status", { id: t });
    }
  };

  const deleteUser = async (userId: string, name: string) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    const t = toast.loading("Deleting...");
    try {
      await adminAction("DELETE", `admin/users/${userId}`);
      toast.success("User deleted", { id: t });
      refetch();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Failed", { id: t }); }
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && setQuery(search)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition"
          />
        </div>
        <button
          onClick={() => setQuery(search)}
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition active:scale-95"
        >
          Search
        </button>
      </div>

      {loading && <div className="space-y-3">{Array(5).fill(0).map((_, i) => <Skeleton key={i} h="h-20" />)}</div>}
      {error && <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">Error: {error}</div>}
      {!loading && !error && data && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 text-sm font-semibold text-slate-500 flex items-center justify-between">
            <span>{data.total} users found</span>
            <span className="text-xs text-slate-400">Manage account access, roles & suspension</span>
          </div>

          {data.data.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">No users found</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.data.map((u) => {
                const initials = u.name ? u.name[0].toUpperCase() : "U";
                const isSuspended = Boolean(u.isSuspended);
                const roleBadgeClass =
                  u.role === "admin"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : u.role === "organizer"
                    ? "bg-sky-50 text-sky-700 border border-sky-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200";

                return (
                  <div key={u.id} className="flex flex-col lg:flex-row lg:items-center justify-between p-5 gap-4 hover:bg-slate-50 transition">
                    {/* User Avatar and Info */}
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                        isSuspended ? "bg-slate-200 text-slate-500" : "bg-sky-100 text-sky-700"
                      }`}>
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900 truncate text-sm">{u.name}</p>
                          {isSuspended && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              Suspended
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{u.email}</p>
                      </div>
                    </div>

                    {/* Joined & Last Activity columns */}
                    <div className="grid grid-cols-2 gap-6 sm:flex sm:items-center text-left text-xs">
                      <div>
                        <p className="text-slate-400 font-medium text-[11px]">Joined</p>
                        <p className="font-semibold text-slate-700 mt-0.5">
                          {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-medium text-[11px]">Last activity</p>
                        <p className="font-semibold text-slate-700 mt-0.5">
                          {u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleDateString("en-IN") : "Active recently"}
                        </p>
                      </div>
                    </div>

                    {/* Role selector & Action buttons */}
                    <div className="flex items-center gap-2.5 flex-wrap justify-end">
                      {/* Role selection */}
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-100 transition cursor-pointer ${roleBadgeClass}`}
                      >
                        <option value="attendee">Attendee</option>
                        <option value="organizer">Organizer</option>
                        <option value="admin">Admin</option>
                      </select>

                      {/* Suspend / Unsuspend Button */}
                      <button
                        onClick={() => toggleSuspend(u.id, isSuspended, u.name)}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                          isSuspended
                            ? "bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                            : "bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100"
                        }`}
                      >
                        {isSuspended ? "Unsuspend" : "Suspend"}
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={() => deleteUser(u.id, u.name)}
                        className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition"
                      >
                        Delete
                      </button>

                      {/* View Button */}
                      <button
                        onClick={() => openUserModal(u.id)}
                        className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-blue-600 transition flex items-center gap-1"
                      >
                        <span>View</span>
                        <span>â†’</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* User Details Modal */}
      {selectedUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/10 animate-in fade-in zoom-in-95 duration-200">
            {loadingUser ? (
              <div className="p-12 text-center text-slate-500 font-semibold">Loading user details...</div>
            ) : selectedUser ? (
              <>
                {/* Gradient Header */}
                <div className={`relative h-36 ${
                  selectedUser.isSuspended ? "bg-gradient-to-br from-red-500 to-rose-600"
                  : "bg-gradient-to-br from-blue-500 to-indigo-600"
                }`}>
                  <button onClick={() => setSelectedUserId(null)} className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition z-20">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>

                  <div className="absolute inset-0 flex flex-col items-center justify-center px-8 z-10 pointer-events-none">
                    <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-1">User Profile</p>
                    <p className="text-3xl font-black text-white drop-shadow-sm text-center truncate w-full">{selectedUser.name}</p>
                  </div>

                  <div className="absolute bottom-4 left-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-sm bg-white/20 text-white`}>
                      {selectedUser.isSuspended ? "ðŸ”´ Suspended" : "ðŸŸ¢ Active"}
                    </span>
                  </div>

                  <div className="absolute bottom-4 right-5">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-white/20 text-white tracking-wider">
                      ROLE: {selectedUser.role}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-black text-lg shrink-0">
                      {selectedUser.name ? selectedUser.name[0].toUpperCase() : "U"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-slate-900 truncate">{selectedUser.name}</p>
                      <p className="text-xs text-slate-500 truncate">{selectedUser.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Phone</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm truncate">{selectedUser.phone || "N/A"}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Registrations</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm">{selectedUser._count?.registrations || 0}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Joined</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm">{new Date(selectedUser.createdAt).toLocaleDateString("en-IN")}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Last Active</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm">{selectedUser.lastActiveAt ? new Date(selectedUser.lastActiveAt).toLocaleDateString("en-IN") : "Unknown"}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        toggleSuspend(selectedUser.id, selectedUser.isSuspended, selectedUser.name);
                        setSelectedUser({ ...selectedUser, isSuspended: !selectedUser.isSuspended });
                      }}
                      className={`w-full py-3 rounded-xl text-sm font-bold shadow-sm transition flex items-center justify-center gap-2 ${
                        selectedUser.isSuspended
                          ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                          : "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {selectedUser.isSuspended ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        )}
                      </svg>
                      {selectedUser.isSuspended ? "Unsuspend Account" : "Suspend Account"}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-red-500">Error loading details.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* â”€â”€ Organizers Tab â”€â”€ */
function OrganizersTab() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: "", email: "", companyName: "" });
  const [inviting, setInviting] = useState(false);

  const queryUrl = `admin/organizers?status=${encodeURIComponent(filter)}&search=${encodeURIComponent(search)}`;
  const { data, loading, error, refetch } = useAdminFetch<OrgRow[]>(queryUrl, [filter, search], 10000);

  const updateStatus = async (id: string, action: "approve" | "reject") => {
    const t = toast.loading(action === "approve" ? "Approving..." : "Rejecting...");
    try {
      await adminAction("PUT", `admin/organizers/${id}/${action}`);
      toast.success(`Organizer ${action}d successfully`, { id: t });
      refetch();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Failed", { id: t }); }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) {
      toast.error("Please enter name and email");
      return;
    }
    setInviting(true);
    const t = toast.loading("Sending invite...");
    try {
      await adminAction("POST", "admin/organizers/invite", inviteForm);
      toast.success("Organizer invited successfully!", { id: t });
      setShowInviteModal(false);
      setInviteForm({ name: "", email: "", companyName: "" });
      refetch();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to invite organizer", { id: t });
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Controls: Search, Status Filter, and + Invite Organizer */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
            </svg>
            <input
              type="text"
              placeholder="Search organizers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
            />
          </div>

          {/* Status Dropdown */}
          <div className="relative min-w-[130px]">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-8 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Invite Organizer Button */}
        <button
          onClick={() => setShowInviteModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0077e6] hover:bg-[#0066cc] text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.98]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span>Invite organizer</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} h="h-20" />)}</div>}

      {/* Error Alert */}
      {error && <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">Error: {error}</div>}

      {/* Organizers List */}
      {!loading && !error && data && (
        <>
          {data.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400 text-sm">
              No organizers found matching your filter
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100 overflow-hidden">
              {data.map((org) => (
                <div key={org.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4 hover:bg-slate-50 transition">
                  {/* Organizer Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 truncate">{org.user.name}</p>
                      {org.verified && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {org.user.email} {org.companyName ? `Â· ${org.companyName}` : ""}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Applied {new Date(org.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>

                  {/* Real Stats Columns (Events & Attendees) */}
                  <div className="flex items-center gap-8 px-2 py-1">
                    <div className="text-center sm:text-left">
                      <p className="font-bold text-slate-900 text-base leading-none">{org.eventsCount ?? 0}</p>
                      <p className="text-xs text-slate-500 mt-1">Events</p>
                    </div>
                    <div className="text-center sm:text-left">
                      <p className="font-bold text-slate-900 text-base leading-none">{org.attendeesCount ?? 0}</p>
                      <p className="text-xs text-slate-500 mt-1">Attendees</p>
                    </div>
                  </div>

                  {/* Actions / Status Badge */}
                  <div className="flex items-center gap-2 justify-end">
                    {org.status === "pending" ? (
                      <>
                        <button
                          onClick={() => updateStatus(org.id, "approve")}
                          className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateStatus(org.id, "reject")}
                          className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                          org.status === "approved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {org.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Invite Organizer Modal Dialog */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="font-bold text-slate-900 text-base">Invite Organizer</h3>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleInvite} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Organizer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={inviteForm.name}
                  onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. alex@company.com"
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Organization / Company Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acme Events Corp"
                  value={inviteForm.companyName}
                  onChange={(e) => setInviteForm({ ...inviteForm, companyName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0077e6] hover:bg-[#0066cc] disabled:opacity-50 rounded-xl transition shadow-sm"
                >
                  {inviting ? "Sending..." : "Send Invite"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* â”€â”€ Events Tab â”€â”€ */
function EventsTab() {
  const [filter, setFilter] = useState("");
  const { data, loading, error, refetch } = useAdminFetch<{ data: EventRow[]; total: number }>(`admin/events?status=${filter}`, [filter], 10000);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [loadingEvent, setLoadingEvent] = useState(false);

  const openEventModal = async (id: string) => {
    setSelectedEventId(id);
    setSelectedEvent(null);
    setLoadingEvent(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api"}/events/${id}`);
      if (!res.ok) throw new Error("Failed to load");
      const eventData = await res.json();
      setSelectedEvent(eventData);
    } catch {
      toast.error("Failed to load event details");
      setSelectedEventId(null);
    } finally {
      setLoadingEvent(false);
    }
  };

  const toggle = async (id: string, status: string) => {
    const t = toast.loading("Updating...");
    try {
      if (status !== "published") await adminAction("PUT", `admin/events/${id}/publish`);
      else await adminAction("PUT", `admin/events/${id}`, { status: "draft" });
      toast.success("Event status updated", { id: t });
      refetch();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Failed", { id: t }); }
  };

  const del = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const t = toast.loading("Deleting...");
    try {
      await adminAction("DELETE", `admin/events/${id}`);
      toast.success("Event deleted", { id: t });
      refetch();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Failed", { id: t }); }
  };

  return (
    <div className="space-y-4">
      {/* Top Controls: Status Filters and + Create event */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex gap-2">
          {["", "published", "draft"].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`rounded-xl px-4 py-2 text-sm font-bold capitalize transition ${filter === s ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {s === "" ? "All" : s}
            </button>
          ))}
        </div>
        <Link
          href="/events/create"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0077e6] hover:bg-[#0066cc] text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.98]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span>Create event</span>
        </Link>
      </div>

      {loading && <div className="space-y-3">{Array(5).fill(0).map((_, i) => <Skeleton key={i} h="h-16" />)}</div>}
      {error && <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">Error: {error}</div>}
      {!loading && !error && data && (
        <>
          {data.data.length === 0
            ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400 text-sm">No events found</div>
            : <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 text-sm font-semibold text-slate-500">{data.total} events total</div>
                <div className="divide-y divide-slate-100">
                  {data.data.map((ev) => (
                    <div key={ev.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 hover:bg-slate-50 transition">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${ev.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                            {ev.status}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400 uppercase">{ev.category}</span>
                        </div>
                        <p className="font-semibold text-slate-800">{ev.title}</p>
                        <p className="text-xs text-slate-500">By {ev.organizer.user.name} Â· {ev._count.registrations} registrations</p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button onClick={() => toggle(ev.id, ev.status)}
                          className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${ev.status === "published" ? "bg-amber-100 text-amber-700 hover:bg-amber-200" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"}`}>
                          {ev.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button onClick={() => del(ev.id, ev.title)}
                          className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition">
                          Delete
                        </button>
                        <button
                          onClick={() => openEventModal(ev.id)}
                          className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-blue-600 transition flex items-center gap-1"
                        >
                          <span>View</span>
                          <span>â†’</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
          }
        </>
      )}

      {/* Event Details Modal */}
      {selectedEventId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/10 animate-in fade-in zoom-in-95 duration-200">
            {loadingEvent ? (
              <div className="p-12 text-center text-slate-500 font-semibold">Loading event details...</div>
            ) : selectedEvent ? (
              <>
                {/* Header Cover Background */}
                <div className="relative h-36 bg-slate-100">
                  {selectedEvent?.imageUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={selectedEvent.imageUrl} className="w-full h-full object-cover opacity-60" alt="Event cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10"></div>
                    </>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-700 opacity-90"></div>
                  )}
                  {/* Close Button */}
                  <button onClick={() => setSelectedEventId(null)} className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full backdrop-blur-md transition z-20">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>

                  <div className="absolute inset-0 flex flex-col items-center justify-center px-8 z-10 pointer-events-none">
                    <p className="text-white/80 text-xs font-bold uppercase tracking-widest mb-1 shadow-black drop-shadow-md">Event Details</p>
                    <p className="text-3xl font-black text-white drop-shadow-md text-center truncate w-full">{selectedEvent.title}</p>
                  </div>

                  <div className="absolute bottom-4 left-5 z-10">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-sm shadow-md ${selectedEvent.status === "published" ? "bg-emerald-500/80 text-white" : "bg-white/20 text-white"}`}>
                      {selectedEvent.status === "published" ? "ðŸŸ¢ Published" : `ðŸŸ¡ ${selectedEvent.status || "Draft"}`}
                    </span>
                  </div>

                  <div className="absolute bottom-4 right-5 z-10">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-white/20 text-white tracking-wider backdrop-blur-sm shadow-md">
                      {selectedEvent.category || "General"}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="w-11 h-11 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-black text-lg shrink-0">
                      {(selectedEvent.organizer?.companyName || selectedEvent.organizer?.user?.name || "E")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-slate-900 truncate">{selectedEvent.organizer?.companyName || selectedEvent.organizer?.user?.name || "Unknown Organizer"}</p>
                      <p className="text-xs text-slate-500 truncate">Event Organizer</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Starts</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm">{selectedEvent.startDate ? new Date(selectedEvent.startDate).toLocaleDateString("en-IN") : "TBD"}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Ends</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm">{selectedEvent.endDate ? new Date(selectedEvent.endDate).toLocaleDateString("en-IN") : "TBD"}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">City</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm truncate">{selectedEvent.city || "Online"}</p>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Venue</p>
                      </div>
                      <p className="font-bold text-slate-900 text-sm truncate">{selectedEvent.venue || "TBD"}</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-red-500">Error loading details.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function PayoutsTab() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const { data, loading, error, refetch } = useAdminFetch<PayoutRow[]>("admin/payouts?status=all", [], 10000);
  const [reviewPayout, setReviewPayout] = useState<PayoutRow | null>(null);

  const processPayout = async (id: string) => {
    const t = toast.loading("Processing payout...");
    try {
      await adminAction("PUT", `admin/payouts/${id}/process`);
      toast.success("Payout marked as completed", { id: t });
      refetch();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Failed", { id: t }); }
  };

  const rejectPayout = async (id: string) => {
    if (!window.confirm("Reject this payout? The organizer will need to resubmit.")) return;
    const t = toast.loading("Rejecting payout...");
    try {
      await adminAction("PUT", `admin/payouts/${id}/reject`);
      toast.success("Payout rejected", { id: t });
      refetch();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Failed", { id: t }); }
  };


  const allPayouts = data || [];
  const pendingAmount = allPayouts.filter(p => p.status === "pending").reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = allPayouts.filter(p => p.status === "completed").reduce((sum, p) => sum + p.amount, 0);
  const processingAmount = allPayouts.filter(p => p.status === "processing").reduce((sum, p) => sum + p.amount, 0);

  let filteredData = allPayouts;
  if (filter !== "all") {
    filteredData = filteredData.filter(p => p.status === filter);
  }
  if (search) {
    const q = search.toLowerCase();
    filteredData = filteredData.filter(p =>
      p.organizer.user.name.toLowerCase().includes(q) ||
      (p.organizer.companyName || "").toLowerCase().includes(q) ||
      (p.reference || p.id).toLowerCase().includes(q)
    );
  }

  const exportCSV = () => {
    if (!allPayouts.length) { toast.error("No data to export"); return; }
    const rows = [
      ["Reference", "Organizer", "Company", "Amount (INR)", "Method", "Period", "Status", "Date"],
      ...allPayouts.map(p => [
        p.reference || p.id.substring(0, 8).toUpperCase(),
        p.organizer.user.name,
        p.organizer.companyName || "",
        p.amount.toString(),
        p.method || "Bank transfer",
        p.period || "",
        p.status,
        new Date(p.createdAt).toLocaleDateString("en-IN"),
      ])
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "payouts_report.csv"; a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported!");
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Export */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">Settlement Queue</h2>
          <p className="text-sm text-slate-500">Manage organizer payouts and platform revenue</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition">
          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="Pending Payouts" value={`â‚¹${pendingAmount.toLocaleString("en-IN")}`} sub={`${allPayouts.filter(p => p.status === "pending").length} payouts require action`} color="border-amber-500" />
        <KpiCard label="Processing" value={`â‚¹${processingAmount.toLocaleString("en-IN")}`} sub={`${allPayouts.filter(p => p.status === "processing").length} bank transfers in progress`} color="border-blue-500" />
        <KpiCard label="Paid this month" value={`â‚¹${paidAmount.toLocaleString("en-IN")}`} sub={`${allPayouts.filter(p => p.status === "completed").length} successfully settled`} color="border-emerald-500" />
      </div>

      {/* Controls: Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
          </svg>
          <input
            type="text"
            placeholder="Search reference, organizer or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-8 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Loading & Error States */}
      {loading && <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} h="h-16" />)}</div>}
      {error && <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">Error: {error}</div>}

      {/* Data Table */}
      {!loading && !error && data && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {filteredData.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">No payouts found matching your criteria.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {/* Header Row */}
              <div className="hidden sm:grid grid-cols-6 gap-4 p-4 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                <div className="col-span-2">Reference & Organizer</div>
                <div>Amount</div>
                <div>Method & Period</div>
                <div>Status</div>
                <div className="text-right">Action</div>
              </div>

              {/* Rows */}
              {filteredData.map((p) => (
                <div key={p.id} className="grid grid-cols-1 sm:grid-cols-6 gap-4 p-4 hover:bg-slate-50 transition items-center">
                  <div className="col-span-2">
                    <p className="font-bold text-slate-900 text-sm">{p.organizer.companyName || p.organizer.user.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ref: <span className="font-mono font-semibold text-slate-700">{p.reference || p.id.substring(0, 8).toUpperCase()}</span>
                      {" Â· "}{new Date(p.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="font-black text-slate-900 text-sm">â‚¹{p.amount.toLocaleString("en-IN")}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{p.currency || "INR"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{p.method || "Bank transfer"}</p>
                    {p.period && <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{p.period}</p>}
                  </div>
                  <div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      p.status === "completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : p.status === "processing"
                        ? "bg-blue-100 text-blue-700"
                        : p.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                      {p.status}
                    </span>
                  </div>
                  <div className="flex justify-end gap-2 flex-wrap">
                    <button
                      onClick={() => setReviewPayout(p)}
                      className="rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:text-blue-600 transition"
                    >
                      Review
                    </button>
                    {p.status === "pending" ? (
                      <>
                        <button onClick={() => processPayout(p.id)} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition">
                          Process
                        </button>
                        <button onClick={() => rejectPayout(p.id)} className="rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-100 transition">
                          Reject
                        </button>
                      </>
                    ) : p.status === "processing" ? (
                      <>
                        <button onClick={() => processPayout(p.id)} className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700 transition">
                          Mark Settled
                        </button>
                        <button onClick={() => rejectPayout(p.id)} className="rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-100 transition">
                          Reject
                        </button>
                      </>
                    ) : p.status === "rejected" ? (
                      <span className="text-xs font-bold text-red-500">âœ— Rejected</span>
                    ) : (
                      <span className="text-xs font-bold text-emerald-600">âœ“ Settled</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Review Payout Modal */}
      {reviewPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/10 animate-in fade-in zoom-in-95 duration-200">

            {/* Gradient Header */}
            <div className={`relative h-36 ${
              reviewPayout.status === "completed" ? "bg-gradient-to-br from-emerald-400 to-teal-600"
              : reviewPayout.status === "processing" ? "bg-gradient-to-br from-blue-500 to-indigo-600"
              : reviewPayout.status === "rejected" ? "bg-gradient-to-br from-red-500 to-rose-600"
              : "bg-gradient-to-br from-violet-500 to-purple-700"
            }`}>
              {/* Close */}
              <button onClick={() => setReviewPayout(null)} className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition z-20">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>

              {/* Amount Hero */}
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
                <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-1">Payout Amount</p>
                <p className="text-4xl font-black text-white drop-shadow-sm">â‚¹{reviewPayout.amount.toLocaleString("en-IN")}</p>
              </div>

              {/* Status badge bottom-left */}
              <div className="absolute bottom-4 left-5">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-sm ${
                  reviewPayout.status === "completed" ? "bg-white/20 text-white"
                  : reviewPayout.status === "processing" ? "bg-white/20 text-white"
                  : reviewPayout.status === "rejected" ? "bg-white/20 text-white"
                  : "bg-white/20 text-white"
                }`}>
                  {reviewPayout.status === "completed" ? "âœ“ Settled" : reviewPayout.status === "rejected" ? "âœ— Rejected" : reviewPayout.status}
                </span>
              </div>

              {/* Ref badge bottom-right */}
              <div className="absolute bottom-4 right-5">
                <span className="px-3 py-1 rounded-full text-[10px] font-black bg-white/20 text-white tracking-wider font-mono">
                  {reviewPayout.reference || reviewPayout.id.substring(0, 8).toUpperCase()}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">

              {/* Organizer Row */}
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-11 h-11 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-black text-lg shrink-0">
                  {(reviewPayout.organizer.companyName || reviewPayout.organizer.user.name)[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-black text-slate-900">{reviewPayout.organizer.companyName || reviewPayout.organizer.user.name}</p>
                  <p className="text-xs text-slate-500">{reviewPayout.organizer.user.email}</p>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Method</p>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">{reviewPayout.method || "Bank transfer"}</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Period</p>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">{reviewPayout.period || "N/A"}</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Submitted</p>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">{new Date(reviewPayout.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                {reviewPayout.completedAt ? (
                  <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <svg className="w-3 h-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-600">Settled On</p>
                    </div>
                    <p className="font-bold text-emerald-900 text-sm">{new Date(reviewPayout.completedAt).toLocaleDateString("en-IN")}</p>
                  </div>
                ) : (
                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Currency</p>
                    </div>
                    <p className="font-bold text-slate-900 text-sm">{reviewPayout.currency || "INR"}</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {(reviewPayout.status === "pending" || reviewPayout.status === "processing") && (
                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => { processPayout(reviewPayout.id); setReviewPayout(null); }}
                    className="flex-1 rounded-2xl bg-blue-600 hover:bg-blue-700 py-3 text-sm font-black text-white transition shadow-md shadow-blue-200 active:scale-[0.98]"
                  >
                    {reviewPayout.status === "processing" ? "âœ“ Mark Settled" : "âš¡ Process"}
                  </button>
                  <button
                    onClick={() => { rejectPayout(reviewPayout.id); setReviewPayout(null); }}
                    className="flex-1 rounded-2xl bg-red-50 border border-red-200 hover:bg-red-100 py-3 text-sm font-black text-red-600 transition active:scale-[0.98]"
                  >
                    âœ• Reject
                  </button>
                </div>
              )}
              {(reviewPayout.status === "completed" || reviewPayout.status === "rejected") && (
                <button
                  onClick={() => setReviewPayout(null)}
                  className="w-full rounded-2xl bg-slate-100 hover:bg-slate-200 py-3 text-sm font-black text-slate-700 transition"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
/* â”€â”€ Payments Tab â”€â”€ */
function PaymentsTab() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const { data, loading, error, refetch } = useAdminFetch<PaymentRow[]>("admin/payments", [], 10000);

  const fmtDate = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const fmt = (amt: number, cur: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(amt);

  const filtered = (data || []).filter(p => {
    const matchStatus = filter === "all" || p.status === filter;
    const matchQuery = `${p.id} ${p.registration.user.name} ${p.registration.user.email} ${p.registration.event.title}`.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 w-full max-w-md">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by ID, User, or Event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </span>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm outline-none focus:border-blue-500 font-medium text-slate-700"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <button onClick={() => refetch(false)} className="rounded-xl bg-blue-50 text-blue-700 px-4 py-2.5 text-sm font-bold hover:bg-blue-100 transition-colors">
          Refresh
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4">Event & Attendee</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Payment ID</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && Array(5).fill(0).map((_, i) => (
                <tr key={i}>
                  <td className="px-6 py-4"><Skeleton h="h-8" /></td>
                  <td className="px-6 py-4"><Skeleton h="h-4 w-20" /></td>
                  <td className="px-6 py-4"><Skeleton h="h-4 w-24" /></td>
                  <td className="px-6 py-4"><Skeleton h="h-6 w-16" /></td>
                </tr>
              ))}
              {error && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-red-500">Error: {error}</td>
                </tr>
              )}
              {!loading && !error && filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-slate-400">
                    No payments found matching your criteria.
                  </td>
                </tr>
              )}
              {!loading && !error && filtered.map(payment => (
                <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{payment.registration.event.title}</p>
                    <p className="text-xs text-slate-500">{payment.registration.user.name} ({payment.registration.user.email})</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{fmtDate(payment.createdAt)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{fmt(payment.amount, payment.currency)}</p>
                    <p className="text-xs text-slate-500">{payment.registration.ticketTier.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-mono text-xs text-slate-600">{payment.providerPaymentId ?? "Manual"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      payment.status === "completed" ? "bg-emerald-100 text-emerald-700" :
                      payment.status === "pending" ? "bg-amber-100 text-amber-700" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


/* â”€â”€ Audit Logs Tab â”€â”€ */
function AuditLogsTab() {
  const { data, loading, error } = useAdminFetch<AuditRow[]>("admin/audit-logs?limit=100", [], 10000);

  const badgeColor: Record<string, string> = {
    UPDATE_USER: "bg-blue-100 text-blue-700",
    DELETE_USER: "bg-red-100 text-red-700",
    ORGANIZER_APPROVED: "bg-emerald-100 text-emerald-700",
    ORGANIZER_REJECTED: "bg-red-100 text-red-700",
    ADMIN_PUBLISH_EVENT: "bg-green-100 text-green-700",
    ADMIN_DELETE_EVENT: "bg-red-100 text-red-700",
    CREATE_PAYOUT: "bg-amber-100 text-amber-700",
    PROCESS_PAYOUT: "bg-emerald-100 text-emerald-700",
  };

  return (
    <div className="space-y-4">
      {loading && <div className="space-y-2">{Array(8).fill(0).map((_, i) => <Skeleton key={i} h="h-12" />)}</div>}
      {error && <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">Error: {error}</div>}
      {!loading && !error && data && (
        <>
          {data.length === 0
            ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400 text-sm">No audit logs yet</div>
            : <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="divide-y divide-slate-100">
                  {data.map((log) => (
                    <div key={log.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-2 hover:bg-slate-50 transition">
                      <div className="flex items-center gap-3">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${badgeColor[log.action] ?? "bg-slate-100 text-slate-600"}`}>
                          {log.action.replace(/_/g, " ")}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-700">by {log.admin.name}</p>
                          {log.details && <p className="text-xs text-slate-400">{log.details}</p>}
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 shrink-0">
                        {new Date(log.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
          }
        </>
      )}
    </div>
  );
}

/* â”€â”€ Main Admin Page â”€â”€ */
export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-100 flex items-center justify-center text-slate-500 font-semibold">Loading...</div>}>
      <AdminPageInner />
    </Suspense>
  );
}

function AdminPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlTab = searchParams.get("tab") as Tab | null;
  const initialTab = (urlTab && TABS.includes(urlTab)) ? urlTab : "Dashboard";

  const [tab, setTab] = useState<Tab>(initialTab);
  const [adminName, setAdminName] = useState("Admin");
  const [refreshKey, setRefreshKey] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(() => new Date().toLocaleTimeString("en-IN"));

  useEffect(() => {
    const timer = setInterval(() => {
      setLastRefreshed(new Date().toLocaleTimeString("en-IN"));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check localStorage ONLY on mount (after hydration) to avoid mismatch
  useEffect(() => {
    if (!urlTab) {
      const saved = localStorage.getItem("admin_active_tab") as Tab | null;
      if (saved && TABS.includes(saved) && saved !== "Dashboard") {
        setTimeout(() => {
          setTab(saved);
          const currentUrl = new URL(window.location.href);
          currentUrl.searchParams.set("tab", saved);
          window.history.replaceState(null, "", currentUrl.toString());
        }, 0);
      }
    }
  }, []); // eslint-disable-line

  // Sync from URL whenever searchParams changes (handles back/forward navigation)
  useEffect(() => {
    if (urlTab && TABS.includes(urlTab) && urlTab !== tab) {
      setTimeout(() => setTab(urlTab), 0);
    }
  }, [searchParams, tab, urlTab]);

  // Write tab to both URL and localStorage on every change
  const changeTab = (t: Tab) => {
    setTab(t);
    localStorage.setItem("admin_active_tab", t);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", t);
    window.history.replaceState(null, "", url.toString());
  };

  const handleRefresh = () => {
    setSpinning(true);
    setRefreshKey(k => k + 1);
    setLastRefreshed(new Date().toLocaleTimeString("en-IN"));
    setTimeout(() => setSpinning(false), 700);
    toast.success("Page refreshed", { icon: "ðŸ”„", duration: 1500 });
  };

  useEffect(() => {
    const raw = localStorage.getItem("user_info");
    if (!raw) { router.push("/login"); return; }
    const u = JSON.parse(raw) as { role?: string; name?: string };
    if (u.role !== "admin") { router.push("/login"); return; }
    // Restore tab in URL if it's missing (e.g. user typed /admin directly)
    const currentUrl = new URL(window.location.href);
    if (!currentUrl.searchParams.get("tab")) {
      currentUrl.searchParams.set("tab", tab);
      window.history.replaceState(null, "", currentUrl.toString());
    }
    setTimeout(() => {
      setAdminName(u.name ?? "Admin");
    }, 0);
  }, [router, tab]);

  const signOut = () => {
    localStorage.clear();
    document.cookie = "auth_user=; Max-Age=0; path=/";
    toast.success("Signed out");
    setTimeout(() => router.push("/login"), 800);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]">
        <div className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-sm shadow-md shadow-blue-500/20">G</div>
            <span className="font-black text-slate-900 text-lg">Gather<span className="text-blue-600">ly</span></span>
            <span className="ml-2 rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-black text-red-600 uppercase tracking-wider">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden sm:block text-sm text-slate-500">Signed in as <span className="font-semibold text-slate-900">{adminName}</span></p>
            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              title="Refresh current tab"
              className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:bg-white hover:text-blue-600 hover:border-blue-200 hover:shadow-sm transition-all"
            >
              <svg
                className={`w-4 h-4 transition-transform duration-700 ${spinning ? "rotate-[360deg]" : ""}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button onClick={signOut} className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all">
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Tab Nav */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="mx-auto max-w-7xl px-6 flex overflow-x-auto gap-1 py-2 scrollbar-none items-center justify-between">
          <div className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => changeTab(t)}
                className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition ${tab === t ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}
              >
                {t}
              </button>
            ))}
          </div>
          {/* Inline refresh hint */}
          <span className="hidden sm:block text-xs text-slate-400 font-medium shrink-0 ml-4">
            Last refreshed: <span suppressHydrationWarning className="font-semibold text-slate-600">{lastRefreshed}</span>
          </span>
        </div>
      </div>

      {/* Content â€” key forces remount/refetch on refresh */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {tab === "Dashboard"  && <DashboardTab  key={`dashboard-${refreshKey}`} />}
        {tab === "Users"      && <UsersTab      key={`users-${refreshKey}`} />}
        {tab === "Organizers" && <OrganizersTab key={`organizers-${refreshKey}`} />}
        {tab === "Events"     && <EventsTab     key={`events-${refreshKey}`} />}
        {tab === "Payments"   && <PaymentsTab   key={`payments-${refreshKey}`} />}
        {tab === "Payouts"    && <PayoutsTab    key={`payouts-${refreshKey}`} />}
        {tab === "Audit Logs" && <AuditLogsTab  key={`auditlogs-${refreshKey}`} />}
      </main>
    </div>
  );
}

