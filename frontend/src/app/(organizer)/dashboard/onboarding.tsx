"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export function Onboarding({ initialData, onComplete }: { initialData: any, onComplete: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: initialData?.companyName || "",
    businessPan: initialData?.businessPan || "",
    gstNumber: initialData?.gstNumber || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put("/organizer/kyc", formData);
      onComplete();
    } catch (err) {
      alert("Failed to save profile details");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
          </div>
          <h2 className="text-2xl font-black text-slate-900">Welcome to Gatherly!</h2>
          <p className="text-slate-500 mt-2">Let's get your organizer profile set up before you create your first event.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Company / Organization Name *</label>
            <input required type="text" className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 outline-none focus:border-sky-500 font-medium" placeholder="e.g. Acme Events" value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Business PAN (Optional)</label>
            <input type="text" className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 outline-none focus:border-sky-500 font-medium" placeholder="ABCDE1234F" value={formData.businessPan} onChange={e => setFormData({...formData, businessPan: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">GST Number (Optional)</label>
            <input type="text" className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 outline-none focus:border-sky-500 font-medium" placeholder="22AAAAA0000A1Z5" value={formData.gstNumber} onChange={e => setFormData({...formData, gstNumber: e.target.value})} />
          </div>

          <button type="submit" disabled={loading} className="w-full mt-6 bg-sky-600 hover:bg-sky-700 text-white font-bold text-lg py-3 rounded-xl transition-colors">
            {loading ? "Saving..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
}
