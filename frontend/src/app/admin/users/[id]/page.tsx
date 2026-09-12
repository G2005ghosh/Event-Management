"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

type UserDetails = {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  isSuspended: boolean;
  lastActiveAt: string | null;
  createdAt: string;
  _count: {
    registrations: number;
    payments: number;
  };
};

export default function AdminUserDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    params.then(({ id }) => {
      const token = sessionStorage.getItem("access_token");
      if (!token) {
        router.push("/login");
        return;
      }
      fetch(`${API}/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
    });
  }, [params, router]);

  const toggleSuspend = async () => {
    if (!user) return;
    const token = sessionStorage.getItem("access_token");
    const t = toast.loading("Updating...");
    try {
      const res = await fetch(`${API}/admin/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isSuspended: !user.isSuspended })
      });
      if (!res.ok) throw new Error("Failed to update status");
      setUser({ ...user, isSuspended: !user.isSuspended });
      toast.success(`User ${!user.isSuspended ? "suspended" : "unsuspended"}`, { id: t });
    } catch (err: any) {
      toast.error(err.message, { id: t });
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 transition">
        <span>←</span>
        <span>Back to Admin Dashboard</span>
      </Link>
      
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading user details...</div>
        ) : error ? (
          <div className="p-12 text-center text-red-500">Failed to load user: {error}</div>
        ) : user ? (
          <>
            <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black shrink-0 ${user.isSuspended ? 'bg-slate-200 text-slate-500' : 'bg-blue-100 text-blue-700'}`}>
                  {user.name ? user.name[0].toUpperCase() : "U"}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-black text-slate-900">{user.name}</h1>
                    {user.isSuspended && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">
                        Suspended
                      </span>
                    )}
                  </div>
                  <p className="text-slate-500 mt-1">{user.email}</p>
                  <p className="text-sm font-semibold text-slate-400 mt-2 uppercase tracking-wide">Role: <span className="text-slate-700">{user.role}</span></p>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  onClick={toggleSuspend}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition shadow-sm ${
                    user.isSuspended
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                  }`}
                >
                  {user.isSuspended ? "Unsuspend User" : "Suspend User"}
                </button>
              </div>
            </div>

            <div className="p-8 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Activity Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                    <span className="font-semibold text-slate-600">Event Registrations</span>
                    <span className="font-black text-xl text-slate-900">{user._count.registrations}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Account Details</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">Phone Number</p>
                    <p className="font-medium text-slate-900">{user.phone || "Not provided"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">Joined Date</p>
                    <p className="font-medium text-slate-900">{new Date(user.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">Last Activity</p>
                    <p className="font-medium text-slate-900">{user.lastActiveAt ? new Date(user.lastActiveAt).toLocaleString("en-IN") : "Unknown"}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}
