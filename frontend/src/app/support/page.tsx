import Link from "next/link";

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-[#f4faff] text-slate-900 pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-10 md:p-16 border-2 border-slate-100">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-8">Support Center</h1>
        
        <div className="bg-blue-50 border-2 border-blue-100 rounded-2xl p-6 mb-10">
          <h3 className="text-xl font-bold text-blue-900 mb-2">Need immediate assistance?</h3>
          <p className="text-blue-700 mb-4">Our team is available Monday to Saturday, 9 AM to 6 PM IST.</p>
          <a href="mailto:support@gatherly.events" className="inline-block bg-blue-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-blue-700 transition">
            Email support@gatherly.events
          </a>
        </div>

        <h2 className="text-2xl font-black text-slate-900 mb-6">Frequently Asked Questions</h2>
        
        <div className="space-y-6">
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <h4 className="text-lg font-bold text-slate-900 mb-2">I didn't receive my ticket. What do I do?</h4>
            <p className="text-slate-600">Once your payment is successful, your e-ticket is automatically sent to your registered email address. If you can't find it, please check your Spam/Promotions folder. You can also view and download your tickets anytime by logging into your Gatherly Attendee Dashboard.</p>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <h4 className="text-lg font-bold text-slate-900 mb-2">How do refunds work?</h4>
            <p className="text-slate-600">Refund policies are determined by the individual Event Organizer. If an event is cancelled by the organizer, you will automatically receive a full refund to your original payment method within 5-7 business days via Razorpay.</p>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <h4 className="text-lg font-bold text-slate-900 mb-2">How do Organizer Payouts work?</h4>
            <p className="text-slate-600">Ticket sales revenue is securely held in escrow. Once your event successfully concludes, you can request a payout from your Organizer Dashboard. Payouts are processed directly to your registered bank account within 3 business days.</p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100">
          <Link href="/" className="text-blue-600 font-bold hover:text-blue-800 transition-colors">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
