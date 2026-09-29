"use client";

import { useState, useEffect } from "react";
import { User, Building, CreditCard, Bell, Shield, Mail, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="p-8 max-w-5xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 font-medium mt-1">Manage your organizer profile and platform preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 flex-shrink-0">
          <nav className="space-y-1">
            {[
              { id: "profile", label: "Profile Information", icon: User },
              { id: "company", label: "Company Details", icon: Building },
              { id: "billing", label: "SaaS Subscription", icon: CreditCard },
              { id: "payouts", label: "Payout Methods", icon: CreditCard },
              { id: "notifications", label: "Notifications", icon: Bell },
              { id: "security", label: "Security", icon: Shield },
              { id: "kyc", label: "Trust & KYC", icon: Shield },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                  activeTab === tab.id
                    ? "bg-indigo-50 text-indigo-700 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <tab.icon size={18} className={activeTab === tab.id ? "text-indigo-600" : "text-slate-400"} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">Profile Information</h2>
                <p className="text-sm text-slate-500">Update your personal account details.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input type="text" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20" defaultValue="Soubhadra Ghosh" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                  <input type="email" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20" defaultValue="soubhadraghosh321@gmail.com" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Bio</label>
                  <textarea rows={3} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20" placeholder="A short bio about yourself..." />
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <button className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-md transition-colors">
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {activeTab === "company" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">Company Details</h2>
                <p className="text-sm text-slate-500">How your organization appears to attendees.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Company Name</label>
                  <input type="text" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20" defaultValue="MX Events" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Website URL</label>
                  <input type="url" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20" placeholder="https://" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Support Email</label>
                  <input type="email" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20" defaultValue="support@mxevents.com" />
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <button className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-md transition-colors">
                  Save Company Profile
                </button>
              </div>
            </div>
          )}

          {activeTab === "payouts" && (
            <div className="space-y-6 text-center py-10">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard size={32} />
              </div>
              <h2 className="text-xl font-black text-slate-900">Payout Methods</h2>
              <p className="text-slate-500 max-w-sm mx-auto">Connect a bank account or Stripe to start receiving payouts from your ticket sales and sponsorships.</p>
              <button className="mt-4 px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 shadow-md transition-colors">
                Connect Stripe Account
              </button>
            </div>
          )}

          {activeTab === "kyc" && (
            <KycTab />
          )}

          {activeTab === "billing" && (
            <BillingSubscriptionTab />
          )}

          {activeTab !== "profile" && activeTab !== "company" && activeTab !== "payouts" && activeTab !== "billing" && (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <p className="font-bold text-slate-900 mb-2 capitalize">{activeTab} Settings</p>
              <p className="text-sm">This section is currently under development.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BillingSubscriptionTab() {
  const [plans, setPlans] = useState<any[]>([]);
  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import("@/lib/api").then(({ api }) => {
      Promise.all([
        api.get("/organizer/billing/plans"),
        api.get("/organizer/billing/current")
      ]).then(([plansRes, currentRes]) => {
        setPlans(plansRes.data);
        setCurrentPlan(currentRes.data);
      }).finally(() => setIsLoading(false));
    });
  }, []);

  const handleUpgrade = async (plan: any) => {
    if (plan.price === 0) return; // Free plan
    const { api } = await import("@/lib/api");
    try {
      const { data } = await api.post("/organizer/billing/create-order", { planId: plan.id });
      
      // Simulate Razorpay popup
      const isSuccess = window.confirm(`Proceed to pay ${data.amount} for ${data.planName} via Razorpay Test Mode?`);
      
      if (isSuccess) {
        await api.post("/organizer/billing/verify", { 
          planName: data.planName, 
          razorpayPaymentId: "pay_test" 
        });
        alert(`Successfully upgraded to ${data.planName}!`);
        window.location.reload();
      }
    } catch (err) {
      alert("Payment failed or cancelled.");
    }
  };

  if (isLoading) return <div className="py-20 text-center text-slate-500">Loading Billing...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900">SaaS Subscription</h2>
        <p className="text-sm text-slate-500">Manage your platform usage and billing cycle.</p>
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">Current Plan</p>
          <h3 className="text-2xl font-black text-indigo-900">{currentPlan?.plan?.name || "Free"}</h3>
          <p className="text-sm font-medium text-indigo-700 mt-1">
            Status: <span className="font-bold">{currentPlan?.status}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">Usage Limits</p>
          <p className="text-sm font-medium text-indigo-900">Events: {currentPlan?.plan?.maxEvents > 100 ? "Unlimited" : currentPlan?.plan?.maxEvents}</p>
          <p className="text-sm font-medium text-indigo-900">Staff: {currentPlan?.plan?.maxStaff > 100 ? "Unlimited" : currentPlan?.plan?.maxStaff}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
        {plans.map((plan) => (
          <div key={plan.id} className={`rounded-2xl border ${currentPlan?.planId === plan.id ? 'border-indigo-600 shadow-md ring-2 ring-indigo-600/20' : 'border-slate-200'} p-6 flex flex-col bg-white relative`}>
            {currentPlan?.planId === plan.id && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                Current Plan
              </span>
            )}
            <h4 className="text-lg font-black text-slate-900 mb-1">{plan.name}</h4>
            <div className="mb-4">
              <span className="text-2xl font-black text-slate-900">₹{plan.price}</span>
              <span className="text-sm text-slate-500 font-medium">/{plan.billingCycle.toLowerCase()}</span>
            </div>
            <ul className="space-y-3 mb-6 flex-1 text-sm text-slate-600 font-medium">
              {plan.features.map((f: string, i: number) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button 
              disabled={currentPlan?.planId === plan.id}
              onClick={() => handleUpgrade(plan)}
              className={`w-full py-2.5 rounded-xl font-bold transition-colors ${
                currentPlan?.planId === plan.id 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
              }`}
            >
              {currentPlan?.planId === plan.id ? 'Active' : `Upgrade to ${plan.name}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}


function KycTab() {
  const [kycData, setKycData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ businessPan: '', gstNumber: '', kycDocuments: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchKyc();
  }, []);

  async function fetchKyc() {
    try {
      const { api } = await import('@/lib/api');
      const { data } = await api.get('/organizer/kyc');
      setKycData(data);
      setFormData({
        businessPan: data.businessPan || '',
        gstNumber: data.gstNumber || '',
        kycDocuments: data.kycDocuments || '',
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { api } = await import('@/lib/api');
      await api.put('/organizer/kyc', formData);
      alert('KYC details submitted for review!');
      fetchKyc();
    } catch (e) {
      alert('Failed to submit KYC');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div>Loading KYC data...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900">Trust & KYC (Know Your Customer)</h2>
        <p className="text-sm text-slate-500">Submit your business documents to get a Verified badge and enable payouts.</p>
      </div>

      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-700">Verification Status</p>
          <p className={`text-sm font-bold ${kycData?.kycStatus === 'APPROVED' ? 'text-emerald-600' : kycData?.kycStatus === 'REJECTED' ? 'text-red-600' : 'text-amber-600'}}`}>
            {kycData?.kycStatus || 'NONE'}
          </p>
        </div>
        {kycData?.kycStatus === 'APPROVED' && (
          <CheckCircle2 className="text-emerald-500" />
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Business PAN Number</label>
          <input 
            type="text" 
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20"
            value={formData.businessPan}
            onChange={e => setFormData({...formData, businessPan: e.target.value})}
            placeholder="ABCDE1234F"
            disabled={kycData?.kycStatus === 'APPROVED'}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">GST Number</label>
          <input 
            type="text" 
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20"
            value={formData.gstNumber}
            onChange={e => setFormData({...formData, gstNumber: e.target.value})}
            placeholder="22AAAAA0000A1Z5"
            disabled={kycData?.kycStatus === 'APPROVED'}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Document Proof Link (Drive/Dropbox)</label>
          <input 
            type="text" 
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20"
            value={formData.kycDocuments}
            onChange={e => setFormData({...formData, kycDocuments: e.target.value})}
            placeholder="https://..."
            disabled={kycData?.kycStatus === 'APPROVED'}
          />
        </div>

        {kycData?.kycStatus !== 'APPROVED' && (
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-md transition-colors"
          >
            {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
          </button>
        )}
      </form>
    </div>
  );
}

