import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 p-10 md:p-16 border-2 border-slate-50">
        <p className="text-orange-600 font-black uppercase tracking-widest text-sm mb-4">Legal & Trust</p>
        <h1 className="text-4xl md:text-6xl font-black text-[#1e293b] tracking-tight mb-12">Privacy Policy</h1>
        
        <div className="prose prose-lg text-[#64748b] max-w-none space-y-8 font-medium leading-relaxed">
          <p className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm font-bold">Last Updated: December 2026</p>
          
          <p>Gatherly Systems Pvt Ltd ("Gatherly") is built on a foundation of trust. We design our platform to collect only the data necessary to provide a world-class event experience.</p>

          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 tracking-tight">1. Data Architecture</h2>
            <p>We collect identity data (Name, Email, Phone) provided during registration. For organizers, we maintain business verification data required by financial regulators for INR payouts.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 tracking-tight">2. Financial Security</h2>
            <p>All transactional data is handled by <strong>Razorpay</strong>. Gatherly never stores raw card numbers or UPI credentials. We utilize bank-grade encryption for all data in transit.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 tracking-tight">3. Data Stewardship</h2>
            <p>We do not sell your personal data to third-party advertisers. Data shared with Event Organizers is strictly for check-in logistics and essential event updates.</p>
          </section>

          <div className="mt-16 pt-10 border-t border-slate-100">
            <Link href="/" className="text-orange-600 font-black hover:text-orange-700 transition-all flex items-center gap-2 group text-lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-5 h-5 group-hover:-translate-x-1 transition-transform"><path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/></svg>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
