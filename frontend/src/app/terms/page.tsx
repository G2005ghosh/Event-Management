import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#f4faff] text-slate-900 pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-10 md:p-16 border-2 border-slate-100">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-8">Terms of Service</h1>
        
        <div className="prose prose-lg text-slate-600 max-w-none space-y-6">
          <p><strong>Last Updated: October 2026</strong></p>
          
          <p>By using Gatherly to host events or purchase tickets, you agree to these Terms of Service.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Attendee Terms</h2>
          <p>When you purchase a ticket on Gatherly, you are buying it directly from the Event Organizer. Gatherly acts strictly as the ticketing technology platform. Any disputes regarding event quality, cancellations, or refunds must be resolved directly with the Organizer.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. Organizer Terms</h2>
          <p>As an Organizer, you are solely responsible for ensuring your events comply with all local laws and safety regulations. You must accurately describe your event and ticket tiers. Gatherly reserves the right to suspend any Organizer account found to be engaging in fraudulent activity or selling tickets for prohibited events.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">3. Platform Fees</h2>
          <p>Gatherly may charge a small platform fee or convenience fee on ticket sales to cover Razorpay gateway charges and server maintenance. These fees are non-refundable.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">4. Payouts</h2>
          <p>Organizers will receive their ticket revenue (minus applicable fees) after the event has successfully concluded. This protects attendees from fraudulent events. Payouts are subject to standard bank clearing times.</p>

          <div className="mt-12 pt-8 border-t border-slate-100">
            <Link href="/" className="text-blue-600 font-bold hover:text-blue-800 transition-colors">
              &larr; Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
