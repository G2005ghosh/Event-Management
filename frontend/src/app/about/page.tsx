import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 p-10 md:p-16 border-2 border-slate-50">
        <div className="flex items-center gap-6 mb-12">
          <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <span className="text-4xl font-black text-white italic">G</span>
          </div>
          <div>
            <p className="text-orange-600 font-black uppercase tracking-widest text-sm mb-2">Our Identity</p>
            <h1 className="text-4xl md:text-6xl font-black text-[#1e293b] tracking-tight">About Gatherly</h1>
          </div>
        </div>
        
        <div className="prose prose-lg text-[#64748b] max-w-none space-y-10 font-medium leading-relaxed">
          <p className="text-2xl font-bold text-[#1e293b] leading-tight">
            Gatherly is India's leading event infrastructure platform, built to bridge the gap between visionary creators and engaged audiences.
          </p>
          
          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 uppercase tracking-wider">Our Mission</h2>
            <p>
              We believe that human connection is the core of progress. Whether it is a technology conference in Bengaluru, a cultural festival in Jaipur, or an intimate workshop in Mumbai, Gatherly provides the digital foundation to make it happen flawlessly.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-[#1e293b] mb-4 uppercase tracking-wider">Built for Creators</h2>
            <p>
              Event logistics should never stand in the way of creativity. We built Gatherly to automate the complex: from tiered ticketing and instant INR payouts via Razorpay to real-time sentiment analytics and secure QR-based entry.
            </p>
          </section>

          <section className="bg-orange-50 p-8 rounded-[32px] border border-orange-100">
            <h2 className="text-2xl font-black text-orange-900 mb-4 uppercase tracking-wider">Contact Us</h2>
            <p className="text-orange-800">
              Have an ambitious project in mind? Want to scale your existing events? Reach out to our strategy team at <strong>hello@gatherly.events</strong>.
            </p>
          </section>

          <div className="mt-16 pt-10 border-t border-slate-100 flex justify-between items-center">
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
