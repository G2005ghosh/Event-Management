"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Search, Building2, Loader2 } from "lucide-react";

export default function SponsorsCRMPage() {
  const [sponsors, setSponsors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  async function fetchSponsors() {
    try {
      setIsLoading(true);
      const response = await api.get("/organizer/sponsors");
      setSponsors(response.data.sponsors);
    } catch (error) {
      console.error("Failed to fetch sponsors", error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchSponsors();
  }, []);

  const handleGeneratePortal = async (sponsorId: string) => {
    try {
      const res = await api.post('/organizer/sponsors/' + sponsorId + '/portal-link');
      const link = window.location.origin + '/portal/sponsor/' + res.data.portalToken;
      navigator.clipboard.writeText(link);
      alert('Portal link generated and copied to clipboard!\n\n' + link);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }, message: string };
      alert('Failed: ' + (e.response?.data?.message || e.message));
    }
  };

  const handleContract = (sponsor: any) => {
    import("jspdf").then(({ jsPDF }) => {
      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.text("SPONSORSHIP AGREEMENT", 105, 20, { align: "center" });
      
      doc.setFontSize(12);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 40);
      doc.text(`Sponsor: ${sponsor.companyName}`, 20, 50);
      doc.text(`Tier: ${sponsor.tier}`, 20, 60);
      doc.text(`Deal Value: Rs. ${sponsor.amount?.toLocaleString()}`, 20, 70);
      
      doc.setFontSize(14);
      doc.text("Terms and Conditions:", 20, 90);
      
      doc.setFontSize(12);
      const splitText = doc.splitTextToSize(
        `1. The Sponsor agrees to provide the Deal Value in exchange for the benefits associated with the ${sponsor.tier} Tier.\n\n` +
        `2. The Organizer agrees to fulfill all deliverables as outlined in the Sponsor Portal.\n\n` +
        `3. This is a legally binding agreement for the event platform.`, 
        170
      );
      doc.text(splitText, 20, 100);
      
      doc.text("Signed by:", 20, 160);
      doc.text("___________________________\n(Organizer)", 20, 180);
      doc.text(`___________________________\n(${sponsor.companyName} Representative)`, 110, 180);
      
      doc.save(`Contract_${sponsor.companyName.replace(/\s+/g, '_')}.pdf`);
    });
  };

  const filtered = sponsors.filter(s => s.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) || s.tier?.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Sponsor CRM</h1>
          <p className="text-slate-500 font-medium mt-1">Manage pipeline, contracts, and fulfillment.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all shadow-sm flex items-center gap-2">
          <Plus size={18} /> Add Sponsor Lead
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search sponsors by name or tier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-slate-200">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="font-medium text-sm">Loading sponsor pipeline...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200">
          <Building2 size={48} className="text-slate-300 mb-4" />
          <p className="font-bold text-lg text-slate-900 mb-1">No Sponsors Yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((sponsor) => (
            <div key={sponsor.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{sponsor.tier} TIER</p>
                  <h3 className="font-black text-lg text-slate-900 leading-tight">{sponsor.companyName}</h3>
                </div>
                <span className="px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700">
                  {sponsor.status}
                </span>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-500 font-medium">Deal Value</span>
                  <span className="text-slate-900 font-bold">Rs. {sponsor.amount?.toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2">
                <button onClick={() => handleGeneratePortal(sponsor.id)} className="flex-1 py-1.5 text-xs font-bold bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">Portal Link</button>
                <button onClick={() => handleContract(sponsor)} className="flex-1 py-1.5 text-xs font-bold bg-slate-50 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">Contract</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
