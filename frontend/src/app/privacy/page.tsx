import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#f4faff] text-slate-900 pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-10 md:p-16 border-2 border-slate-100">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-8">Privacy Policy</h1>
        
        <div className="prose prose-lg text-slate-600 max-w-none space-y-6">
          <p><strong>Last Updated: October 2026</strong></p>
          
          <p>Gatherly ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by Gatherly.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Information We Collect</h2>
          <p>We collect information you provide directly to us when you create an account, purchase a ticket, or contact support. This may include your name, email address, phone number, and billing information.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. Payment Processing</h2>
          <p>All ticket transactions on Gatherly are securely processed through <strong>Razorpay</strong>. We do not store your credit card numbers, UPI PINs, or raw bank details on our servers. Razorpay securely handles all financial data in compliance with RBI regulations.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">3. How We Use Your Information</h2>
          <p>We use the information we collect to operate our platform, process your transactions, send you e-tickets via Brevo email services, and communicate with you regarding event updates or cancellations.</p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">4. Sharing with Organizers</h2>
          <p>When you purchase a ticket to an event, we share your name and email with the Organizer of that specific event so they can manage check-ins and send event-specific communications. Organizers are prohibited from using this data for unrelated marketing without your consent.</p>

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
