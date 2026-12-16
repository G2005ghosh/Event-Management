import Link from "next/link";

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 p-10 md:p-16 border-2 border-slate-50">
        <p className="text-orange-600 font-black uppercase tracking-widest text-sm mb-4">Help Center</p>
        <h1 className="text-4xl md:text-6xl font-black text-[#1e293b] tracking-tight mb-12">Support Center</h1>
        
        <div className="bg-gradient-to-br from-orange-500 to-amber-600 rounded-[32px] p-10 mb-16 text-white shadow-xl shadow-orange-500/20">
          <h3 className="text-2xl font-black mb-4">Need immediate assistance?</h3>
          <p className="text-orange-50 mb-8 font-bold text-lg">Our dedicated team is available Monday to Saturday, 9 AM to 7 PM IST.</p>
          <a href="mailto:support@gatherly.events" className="inline-flex items-center gap-3 bg-white text-orange-600 font-black py-4 px-8 rounded-2xl hover:scale-105 transition shadow-lg">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-5 h-5"><path d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0l-9.75 6.75-9.75-6.75"/></svg>
            Email strategy@gatherly.events
          </a>
        </div>

        <h2 className="text-3xl font-black text-[#1e293b] mb-10 tracking-tight">Frequently Asked Questions</h2>
        
        <div className="space-y-8">
          {[
            { q: "I didn't receive my ticket. What do I do?", a: "Once payment is verified, your e-ticket is dispatched via Brevo instantly. Check your 'Promotions' or 'Updates' tab. You can also re-download any ticket from your verified Dashboard under 'My Bookings'." },
            { q: "How do refunds work?", a: "Refund policies are autonomous to each Event Organizer. If an event is cancelled by the platform or organizer, a 100% refund is initiated through Razorpay to your original payment method within 5 business days." },
            { q: "How do Organizer Payouts work?", a: "Funds are held in a secure escrow. You can initiate a Payout Request 24 hours after your event concludes. Settlements are processed via NEFT/IMPS directly to your linked business account." }
          ].map((faq, i) => (
            <div key={i} className="p-8 bg-slate-50 rounded-[32px] border-2 border-slate-50 hover:border-orange-100 transition-colors group">
              <h4 className="text-xl font-black text-[#1e293b] mb-4 group-hover:text-orange-600 transition-colors">{faq.q}</h4>
              <p className="text-[#64748b] font-bold leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 pt-10 border-t border-slate-100">
          <Link href="/" className="text-orange-600 font-black hover:text-orange-700 transition-all flex items-center gap-2 group text-lg">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-5 h-5 group-hover:-translate-x-1 transition-transform"><path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/></svg>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
