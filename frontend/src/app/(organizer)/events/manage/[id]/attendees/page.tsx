"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function AttendeesPage({ params }: { params: { id: string } }) {
  const [attendees, setAttendees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ideally we would have an endpoint to fetch attendees for a specific event
    api.get(`/events/${params.id}/attendees`).then(res => {
      setAttendees(res.data);
      setLoading(false);
    }).catch(err => {
      toast.error("Failed to load attendees");
      setLoading(false);
    });
  }, [params.id]);

  const handleRefund = async (regId: string) => {
    if (!confirm("Are you sure you want to refund this ticket? This action cannot be undone.")) return;
    try {
      await api.post(`/registrations/${regId}/refund`);
      toast.success("Refund processed successfully");
      setAttendees(attendees.map(a => a.id === regId ? { ...a, status: "cancelled" } : a));
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to process refund");
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading attendees...</div>;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-8">Attendees & Refunds</h1>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-bold text-slate-700">Attendee Name</th>
              <th className="px-6 py-4 font-bold text-slate-700">Email</th>
              <th className="px-6 py-4 font-bold text-slate-700">Ticket Type</th>
              <th className="px-6 py-4 font-bold text-slate-700">Status</th>
              <th className="px-6 py-4 font-bold text-slate-700 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {attendees.map((a: any) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium">{a.user?.name || "N/A"}</td>
                <td className="px-6 py-4 text-slate-500">{a.user?.email || "N/A"}</td>
                <td className="px-6 py-4">{a.ticketTier?.name || "Standard"}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    a.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                    a.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {a.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {a.status === "confirmed" && (
                    <button 
                      onClick={() => handleRefund(a.id)}
                      className="text-xs font-bold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {attendees.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No attendees found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
