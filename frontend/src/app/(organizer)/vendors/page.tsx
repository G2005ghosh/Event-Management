"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Loader2, Truck, Phone, Mail, FileText } from "lucide-react";

export default function VendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newVendor, setNewVendor] = useState({
    name: "",
    category: "Catering",
    contactPerson: "",
    email: "",
    amount: 0,
  });

  async function fetchVendors() {
    try {
      setIsLoading(true);
      const { data } = await api.get("/organizer/vendors");
      setVendors(data.vendors);
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/organizer/vendors", newVendor);
      setVendors([...vendors, data]);
      setIsModalOpen(false);
    } catch (err: unknown) {
      console.error(err);
    }
  };

  const handleGeneratePortal = async (vendorId: string) => {
    try {
      const res = await api.post('/organizer/vendors/' + vendorId + '/portal-link');
      const link = window.location.origin + '/portal/vendor/' + res.data.portalToken;
      navigator.clipboard.writeText(link);
      alert('Portal link generated and copied to clipboard!\n\n' + link);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }, message: string };
      alert('Failed: ' + (e.response?.data?.message || e.message));
    }
  };

  const handlePay = async (vendor: any) => {
    try {
      await api.patch('/organizer/vendors/' + vendor.id, { status: 'PAID' });
      setVendors(vendors.map(v => v.id === vendor.id ? { ...v, status: 'PAID' } : v));
      
      import("jspdf").then(({ jsPDF }) => {
        const doc = new jsPDF();
        doc.setFontSize(22);
        doc.text("PAYMENT INVOICE", 105, 20, { align: "center" });
        
        doc.setFontSize(12);
        doc.text(`Invoice ID: INV-${Math.floor(Math.random() * 100000)}`, 20, 40);
        doc.text(`Date Paid: ${new Date().toLocaleDateString()}`, 20, 50);
        doc.text(`Billed To: ${vendor.name}`, 20, 70);
        doc.text(`Service Category: ${vendor.category}`, 20, 80);
        
        doc.setFontSize(14);
        doc.text(`Total Amount Paid: Rs. ${vendor.amount?.toLocaleString()}`, 20, 100);
        
        doc.setFontSize(12);
        doc.text("Payment Status: PAID IN FULL", 20, 110);
        
        doc.text("Thank you for your business!", 105, 150, { align: "center" });
        
        doc.save(`Invoice_${vendor.name.replace(/\s+/g, '_')}.pdf`);
      });

      alert('Invoice paid and receipt downloaded successfully!');
    } catch (err) {
      alert('Failed to pay invoice.');
    }
  };

  const handleManage = async (vendor: any) => {
    const newStatus = prompt('Enter new status (AVAILABLE, CONTRACT_SIGNED, PAID):', vendor.status);
    if (newStatus && newStatus !== vendor.status) {
      try {
        await api.patch('/organizer/vendors/' + vendor.id, { status: newStatus });
        setVendors(vendors.map(v => v.id === vendor.id ? { ...v, status: newStatus } : v));
        alert('Status updated!');
      } catch (err) {
        alert('Failed to update status.');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONTRACT_SIGNED": return "bg-blue-100 text-blue-700";
      case "PAID": return "bg-emerald-100 text-emerald-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Vendors & Suppliers</h1>
          <p className="text-slate-500 font-medium mt-1">Manage event services and logistics.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all shadow-sm flex items-center gap-2">
          <Plus size={18} /> Add Vendor
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-slate-200">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="font-medium text-sm">Loading vendors...</p>
        </div>
      ) : vendors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200">
          <Truck size={48} className="text-slate-300 mb-4" />
          <p className="font-bold text-lg text-slate-900 mb-1">No Vendors Yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vendor) => (
            <div key={vendor.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{vendor.category}</p>
                  <h3 className="font-black text-lg text-slate-900 leading-tight">{vendor.name}</h3>
                </div>
                <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${getStatusColor(vendor.status)}`}>
                  {vendor.status?.replace("_", " ")}
                </span>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <FileText size={14} className="text-slate-400" /> Contract Value: <span className="text-slate-900 font-bold">Rs. {vendor.amount?.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Phone size={14} className="text-slate-400" /> {vendor.contactPerson || "No contact"}
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 truncate">
                  <Mail size={14} className="text-slate-400" /> {vendor.email || "No email"}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 flex gap-2">
                <button onClick={() => handleManage(vendor)} className="flex-1 py-1.5 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors">Manage</button>
                <button onClick={() => handleGeneratePortal(vendor.id)} className="flex-1 py-1.5 text-xs font-bold bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">Portal Link</button>
                <button onClick={() => handlePay(vendor)} className="flex-1 py-1.5 text-xs font-bold bg-slate-50 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">Pay</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
