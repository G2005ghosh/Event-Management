import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 p-10 md:p-16 border-2 border-slate-50">
        <p className="text-orange-600 font-black uppercase tracking-widest text-sm mb-4">Agreement</p>
        <h1 className="text-4xl md:text-6xl font-black text-[#1e293b] tracking-tight mb-12">Terms of Service</h1>
        
        <div className="prose prose-lg text-[#64748b] max-w-none space-y-8 font-medium leading-relaxed">
          <p className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm font-bold">Effective Date: December 16, 2026</p>
          
          <p>By accessing the Gatherly platform, you enter into a binding agreement with Gatherly Systems Pvt Ltd.</p>

          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 tracking-tight">1. Platform Governance</h2>
            <p>Gatherly provides ticketing and management infrastructure. We are not the organizers of the events listed. Quality, safety, and performance of events are the sole responsibility of the listed Organizer.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 tracking-tight">2. Ticketing & Payments</h2>
            <p>All prices are listed in INR. Successful payment constitutes a contract between the Attendee and the Organizer. Gatherly facilitates the secure flow of these funds via Razorpay.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 tracking-tight">3. Prohibited Conduct</h2>
            <p>We maintain zero tolerance for fraudulent listings, ticket scalping, or platform abuse. Violations result in immediate account termination and forfeiture of pending payouts.</p>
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
