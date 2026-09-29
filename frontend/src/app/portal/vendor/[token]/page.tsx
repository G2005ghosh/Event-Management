"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useParams, useRouter } from "next/navigation";

interface VendorPortalData {
  name: string;
  category: string;
  status: string;
  notes?: string;
  event: { title: string; startDate: string; venueName?: string; }
}

export default function VendorPortalPage() {
  const { token } = useParams();
  const router = useRouter();
  const [vendor, setVendor] = useState<VendorPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    api.get('/portal/vendor/' + token)
      .then(res => {
        setVendor({ ...vendor!, ...res.data });
        setNotes(res.data.notes || "");
        setLoading(false);
      })
      .catch(err => {
        setError(err.response?.data?.message || "Invalid Portal Link");
        setLoading(false);
      });
  }, [token]);

  const handleUpdate = async () => {
    try {
      const res = await api.put('/portal/vendor/' + token, { notes });
      setVendor(res.data);
      alert("Details updated successfully!");
      // router.push('/vendors'); // Removed to prevent unauthorized redirection
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }, message: string };
      alert("Failed to update: " + (e.response?.data?.message || e.message));
    }
  };

  if (loading) return <div className="p-10 text-center">Loading portal...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;
  if (!vendor) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="border-b border-slate-100 pb-6 mb-6">
          <h1 className="text-2xl font-black text-slate-900">Vendor Portal</h1>
          <p className="text-slate-500 mt-1">Welcome back, {vendor.name}</p>
        </div>
        
        <div className="space-y-6">
          <div className="bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-100">
            <h3 className="font-bold text-sm uppercase tracking-wider mb-2">Event Details</h3>
            <p className="font-semibold text-lg">{vendor.event?.title}</p>
            <p className="text-sm mt-1">{vendor.event?.venueName || ''} | {new Date(vendor.event?.startDate || '').toLocaleDateString()}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase">Category</p>
              <p className="font-semibold text-slate-900">{vendor.category}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase">Status</p>
              <p className="font-semibold text-slate-900">{vendor.status}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Add Notes / Special Requests (Wifi, Power, etc.)</label>
            <textarea 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 min-h-[120px]"
              placeholder="e.g., We need a 220V power outlet."
            />
          </div>

          <button onClick={handleUpdate} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition">
            Save Details
          </button>
        </div>
      </div>
    </div>
  );
}









