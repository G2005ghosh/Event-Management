"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { getAdminPayouts, getAdminPayments, processAdminPayout, rejectAdminPayout } from "@/lib/api";

type Payout = {
  id: string;
  reference?: string;
  amount: number;
  currency: string;
  method: string;
  period?: string;
  status: string;
  notes?: string;
  completedAt?: string;
  createdAt: string;
  organizer: {
    companyName: string;
    user: { name: string; email: string };
  };
};

type Payment = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  providerPaymentId?: string;
  createdAt: string;
  registration: {
    event: { title: string; slug: string };
    ticketTier: { name: string };
    user: { name: string; email: string };
  };
};

const STATUS_STYLES: Record<string, string> = {
  pending:   "bg-amber-50 text-amber-700 border-amber-200",
  processing:"bg-sky-50 text-sky-700 border-sky-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected:  "bg-red-50 text-red-700 border-red-200",
};

function fmt(amount: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminPayoutsPage() {
  const [activeTab, setActiveTab] = useState<"payouts" | "payments">("payouts");
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [payoutsData, paymentsData] = await Promise.all([
        getAdminPayouts(),
        getAdminPayments()
      ]);
      setPayouts(payoutsData);
      setPayments(paymentsData);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load finance data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);


  const filteredPayouts = useMemo(() =>
    payouts.filter((p) => {
      const matchStatus = filter === "all" || p.status === filter;
      const matchQuery = `${p.reference ?? ""} ${p.organizer?.companyName ?? ""} ${p.organizer?.user?.name ?? ""}`.toLowerCase().includes(query.toLowerCase());
      return matchStatus && matchQuery;
    }),
    [payouts, filter, query]
  );

  const filteredPayments = useMemo(() =>
    payments.filter((p) => {
      const matchStatus = filter === "all" || p.status === filter;
      const matchQuery = `${p.id} ${p.providerPaymentId ?? ""} ${p.registration?.event?.title ?? ""} ${p.registration?.user?.email ?? ""}`.toLowerCase().includes(query.toLowerCase());
      return matchStatus && matchQuery;
    }),
    [payments, filter, query]
  );

  // Summary stats
  const pending   = payouts.filter((p) => p.status === "pending");
  const processing= payouts.filter((p) => p.status === "processing");
  const thisMonth = payouts.filter((p) => {
    const d = new Date(p.createdAt);
    const now = new Date();
    return p.status === "completed" && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const pendingTotal    = pending.reduce((s, p) => s + p.amount, 0);
  const processingTotal = processing.reduce((s, p) => s + p.amount, 0);
  const thisMonthTotal  = thisMonth.reduce((s, p) => s + p.amount, 0);

  async function handleProcess(id: string) {
    setActionLoading(id + "-process");
    try {
      await processAdminPayout(id);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to process payout");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReject(id: string) {
    if (!confirm("Are you sure you want to reject this payout?")) return;
    setActionLoading(id + "-reject");
    try {
      await rejectAdminPayout(id);
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to reject payout");
    } finally {
      setActionLoading(null);
    }
  }

  function exportCSV() {
    const rows = [
      ["Reference", "Organizer", "Company", "Amount", "Currency", "Method", "Period", "Status", "Date"],
      ...payouts.map((p) => [
        p.reference ?? p.id.substring(0, 8).toUpperCase(),
        p.organizer?.user?.name ?? "",
        p.organizer?.companyName ?? "",
        p.amount.toString(),
        p.currency,
        p.method,
        p.period ?? "",
        p.status,
        fmtDate(p.createdAt),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "gatherly-payouts.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <main className="min-h-screen bg-[#f4faff] px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-600">Finance</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">{activeTab === "payouts" ? "Settlement Queue" : "Incoming Payments"}</h1>
            <p className="mt-2 text-slate-500">
              {activeTab === "payouts" ? "Manage organizer payouts and platform revenue." : "Track incoming payments from attendees."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex rounded-lg bg-sky-100 p-1">
              <button
                onClick={() => setActiveTab("payouts")}
                className={`px-4 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === "payouts" ? "bg-white text-sky-900 shadow-sm" : "text-sky-700 hover:text-sky-900"}`}
              >
                Payouts (Outgoing)
              </button>
              <button
                onClick={() => setActiveTab("payments")}
                className={`px-4 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === "payments" ? "bg-white text-sky-900 shadow-sm" : "text-sky-700 hover:text-sky-900"}`}
              >
                Payments (Incoming)
              </button>
            </div>
            <button
              type="button"
              onClick={exportCSV}
              className="flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-bold text-sky-700 shadow-sm hover:bg-sky-50 transition-colors"
            >
              ↓ Export CSV
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Pending Payouts</p>
            <p className="mt-2 text-3xl font-black text-amber-700">{fmt(pendingTotal)}</p>
            <p className="mt-1 text-xs font-semibold text-amber-600">{pending.length} payouts require action</p>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-sky-50 p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600">Processing</p>
            <p className="mt-2 text-3xl font-black text-sky-700">{fmt(processingTotal)}</p>
            <p className="mt-1 text-xs font-semibold text-sky-600">{processing.length} bank transfers in progress</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Paid This Month</p>
            <p className="mt-2 text-3xl font-black text-emerald-700">{fmt(thisMonthTotal)}</p>
            <p className="mt-1 text-xs font-semibold text-emerald-600">{thisMonth.length} successfully settled</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reference, organizer or company..."
              className="w-full rounded-xl border border-sky-100 bg-white py-3 pl-9 pr-4 text-sm outline-none focus:border-sky-400 shadow-sm"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-sky-100 bg-white px-4 py-3 text-sm font-semibold outline-none shadow-sm"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
          <button onClick={load} className="rounded-xl border border-sky-100 bg-white px-4 py-3 text-sm font-semibold text-sky-600 shadow-sm hover:bg-sky-50 transition-colors">
            ↻ Refresh
          </button>
        </div>

        {/* Table */}
        <section className="mt-4 overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600" />
              <p className="ml-3 text-slate-500 text-sm">Loading payouts...</p>
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="text-red-500 font-semibold">{error}</p>
              <button onClick={load} className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm text-white font-bold hover:bg-sky-700">Retry</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-sky-50/60 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">{activeTab === "payouts" ? "Reference & Organizer" : "Event & Attendee"}</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">{activeTab === "payouts" ? "Method & Period" : "Payment ID"}</th>
                    <th className="px-5 py-4">Status</th>
                    {activeTab === "payouts" && <th className="px-5 py-4">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-50">
                  {activeTab === "payouts" ? (
                    filteredPayouts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-16 text-center text-slate-400 text-sm">
                          {query || filter !== "all" ? "No payouts match your filters." : "No payouts found in the database."}
                        </td>
                      </tr>
                    ) : (
                      filteredPayouts.map((payout) => {
                        const ref = payout.reference ?? ("PAY-" + payout.id.substring(0, 6).toUpperCase());
                        const company = payout.organizer?.companyName ?? "Unknown";
                        return (
                          <tr key={payout.id} className="transition hover:bg-sky-50/40">
                            <td className="px-5 py-4">
                              <p className="font-bold text-slate-900">{company}</p>
                              <p className="text-xs text-slate-400 mt-0.5">Ref {ref} · {fmtDate(payout.createdAt)}</p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-bold text-slate-900">{fmt(payout.amount, payout.currency)}</p>
                              <p className="text-xs text-slate-400">{payout.currency}</p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-semibold text-slate-700">{payout.method}</p>
                              <p className="text-xs text-slate-400">{payout.period ?? "—"}</p>
                            </td>
                            <td className="px-5 py-4">
                              <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${STATUS_STYLES[payout.status] ?? "bg-slate-100 text-slate-600 border-slate-200"}`}>
                                {payout.status}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex gap-2 items-center">
                                {payout.status === "pending" && (
                                  <>
                                    <button
                                      onClick={() => handleProcess(payout.id)}
                                      disabled={!!actionLoading}
                                      className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50 transition-colors"
                                    >
                                      {actionLoading === payout.id + "-process" ? "..." : "Process"}
                                    </button>
                                    <button
                                      onClick={() => handleReject(payout.id)}
                                      disabled={!!actionLoading}
                                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors"
                                    >
                                      {actionLoading === payout.id + "-reject" ? "..." : "Reject"}
                                    </button>
                                  </>
                                )}
                                {payout.status === "completed" && (
                                  <span className="text-xs font-semibold text-emerald-600">✓ Settled</span>
                                )}
                                {payout.status === "processing" && (
                                  <span className="text-xs font-semibold text-sky-600">In Progress</span>
                                )}
                                {payout.status === "rejected" && (
                                  <span className="text-xs font-semibold text-red-500">Rejected</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )
                  ) : (
                    filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-5 py-16 text-center text-slate-400 text-sm">
                          {query || filter !== "all" ? "No payments match your filters." : "No payments found in the database."}
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((payment) => {
                        return (
                          <tr key={payment.id} className="transition hover:bg-sky-50/40">
                            <td className="px-5 py-4">
                              <p className="font-bold text-slate-900">{payment.registration?.event?.title}</p>
                              <p className="text-xs text-slate-400 mt-0.5">{payment.registration?.user?.name} · {fmtDate(payment.createdAt)}</p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-bold text-slate-900">{fmt(payment.amount, payment.currency)}</p>
                              <p className="text-xs text-slate-400">{payment.registration?.ticketTier?.name}</p>
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-semibold text-slate-700">{payment.providerPaymentId ?? "Manual"}</p>
                            </td>
                            <td className="px-5 py-4">
                              <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${STATUS_STYLES[payment.status] ?? "bg-slate-100 text-slate-600 border-slate-200"}`}>
                                {payment.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
