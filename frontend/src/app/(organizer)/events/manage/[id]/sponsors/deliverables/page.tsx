
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function DeliverablesPage({ params }: { params: { id: string } }) {
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    try {
      const res = await api.get(`/events/${params.id}/crm/deliverables`);
      setDeliverables(res.data);
    } finally { setLoading(false); }
  };

  const handleCheck = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
      await api.put(`/events/${params.id}/crm/deliverables/${id}`, { status: newStatus });
      loadData();
    } catch(e) { toast.error("Error updating"); }
  }

  if (loading) return <div className="p-8">Loading Deliverables...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Sponsor Fulfillment Checklist</h1>
      
      <div className="grid grid-cols-1 gap-4">
        {deliverables.map(d => (
          <div key={d.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <input 
                type="checkbox" 
                checked={d.status === 'COMPLETED'}
                onChange={() => handleCheck(d.id, d.status)}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <div>
                <h3 className={`font-bold ${d.status === 'COMPLETED' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{d.title}</h3>
                <p className="text-xs text-slate-500">Sponsor: {d.sponsor?.name}</p>
              </div>
            </div>
            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${d.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {d.status}
            </span>
          </div>
        ))}
        {deliverables.length === 0 && <p className="text-slate-500">No deliverables generated yet. Add sponsors to see checklists.</p>}
      </div>
    </div>
  );
}
