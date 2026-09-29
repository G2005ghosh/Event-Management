"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);

  const fetchReports = async () => {
    try {
      const { data } = await api.get('/admin/reports');
      setReports(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.put(`/admin/reports/${id}`, { status: newStatus });
      fetchReports();
    } catch (e) {
      alert("Failed to update status");
    }
  };

  return (
    <main className="min-h-screen bg-[#f4faff] px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-7xl">
        <h1 className="mt-2 text-4xl font-black tracking-tight">Event Moderation Reports</h1>
        <p className="mt-2 text-slate-500 mb-8">Review and moderate reported events.</p>

        <div className="rounded-3xl border border-sky-100 bg-white p-2 shadow-sm">
          <div className="divide-y divide-sky-50">
            {reports.map((report) => (
              <div key={report.id} className="p-5 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">Report for: {report.event?.title}</h3>
                    <p className="text-sm text-slate-500">Reported by: {report.reporterName || 'Anonymous'} ({report.reporterEmail})</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${report.status === 'REVIEWED' ? 'bg-emerald-100 text-emerald-700' : report.status === 'DISMISSED' ? 'bg-slate-100 text-slate-600' : 'bg-amber-100 text-amber-700'}`}>
                    {report.status}
                  </span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-sm font-medium text-slate-700">{report.reason}</p>
                </div>
                <div className="flex gap-2 justify-end">
                  {report.status === 'PENDING' && (
                    <>
                      <button onClick={() => handleUpdateStatus(report.id, 'DISMISSED')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm">Dismiss</button>
                      <button onClick={() => handleUpdateStatus(report.id, 'REVIEWED')} className="px-4 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-bold rounded-xl text-sm">Mark Reviewed</button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {reports.length === 0 && (
              <div className="p-10 text-center text-slate-500">No reports found.</div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
