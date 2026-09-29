"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useParams, useRouter } from "next/navigation";

interface SponsorPortalData {
  companyName: string;
  tier: string;
  status: string;
  websiteUrl?: string;
  logoUrl?: string;
  event: { title: string; startDate: string; venueName?: string; }
}

export default function SponsorPortalPage() {
  const { token } = useParams();
  const router = useRouter();
  const [sponsor, setSponsor] = useState<SponsorPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");

  useEffect(() => {
    api.get('/portal/sponsor/' + token)
      .then(res => {
        setSponsor({ ...sponsor!, ...res.data });
        setWebsiteUrl(res.data.websiteUrl || "");
        setLogoUrl(res.data.logoUrl || "");
        setLoading(false);
      })
      .catch(err => {
        setError(err.response?.data?.message || "Invalid Portal Link");
        setLoading(false);
      });
  }, [token]);

  const handleUpdate = async () => {
    try {
      const res = await api.put('/portal/sponsor/' + token, { websiteUrl, logoUrl });
      setSponsor(res.data);
      alert("Details updated successfully!");
      // router.push('/sponsors'); // Removed to prevent unauthorized redirection
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }, message: string };
      alert("Failed to update: " + (e.response?.data?.message || e.message));
    }
  };

  if (loading) return <div className="p-10 text-center">Loading portal...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;
  if (!sponsor) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="border-b border-slate-100 pb-6 mb-6">
          <h1 className="text-2xl font-black text-slate-900">Sponsor Portal</h1>
          <p className="text-slate-500 mt-1">Welcome back, {sponsor.companyName}</p>
        </div>
        
        <div className="space-y-6">
          <div className="bg-purple-50 text-purple-800 p-4 rounded-xl border border-purple-100">
            <h3 className="font-bold text-sm uppercase tracking-wider mb-2">Event Details</h3>
            <p className="font-semibold text-lg">{sponsor.event?.title}</p>
            <p className="text-sm mt-1">{sponsor.event?.venueName || ''} | {new Date(sponsor.event?.startDate || '').toLocaleDateString()}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase">Tier</p>
              <p className="font-semibold text-slate-900">{sponsor.tier}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase">Status</p>
              <p className="font-semibold text-slate-900">{sponsor.status}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Company Website URL</label>
            <input 
              type="url"
              value={websiteUrl}
              onChange={e => setWebsiteUrl(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500"
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Company Logo URL (or upload to image host & paste link)</label>
            <input 
              type="url"
              value={logoUrl}
              onChange={e => setLogoUrl(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500"
              placeholder="https://..."
            />
            {logoUrl && (
              <div className="mt-4 p-4 border border-slate-100 rounded-xl bg-slate-50 flex items-center justify-center">
                <img src={logoUrl} alt="Logo Preview" className="max-h-24 object-contain" />
              </div>
            )}
          </div>

          <button onClick={handleUpdate} className="w-full py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition">
            Save Assets
          </button>
        </div>
      </div>
    </div>
  );
}











