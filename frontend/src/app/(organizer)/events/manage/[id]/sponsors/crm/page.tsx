
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function CrmLeadsPage({ params }: { params: { id: string } }) {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeads();
  }, [params.id]);

  const loadLeads = async () => {
    try {
      const res = await api.get(`/events/${params.id}/crm/leads`);
      setLeads(res.data);
    } finally { setLoading(false); }
  };

  const handleStatus = async (id: string, status: string) => {
    try {
      await api.put(`/events/${params.id}/crm/leads/${id}`, { status });
      loadLeads();
    } catch(e) { toast.error("Failed to update status"); }
  };

  if (loading) return <div className="p-8">Loading CRM...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Sponsorship CRM Pipeline</h1>
      
      <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 font-semibold text-slate-700">Company</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Contact</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Status</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map(l => (
              <tr key={l.id}>
                <td className="px-6 py-4 font-bold text-slate-800">{l.companyName}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{l.contactName}<br/>{l.email}</td>
                <td className="px-6 py-4">
                  <select 
                    value={l.status} 
                    onChange={(e) => handleStatus(l.id, e.target.value)}
                    className="bg-slate-50 border p-1 rounded text-sm font-bold"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="PROPOSAL_SENT">Proposal Sent</option>
                    <option value="NEGOTIATING">Negotiating</option>
                    <option value="WON">Won (Converted)</option>
                    <option value="LOST">Lost</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  {l.status === 'WON' && <span className="text-xs font-bold text-emerald-600">Converted ✓</span>}
                </td>
              </tr>
            ))}
            {leads.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-500">No leads yet. Set up a form to collect them!</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
