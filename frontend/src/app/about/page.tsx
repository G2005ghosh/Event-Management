import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f4faff] text-slate-900 pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-10 md:p-16 border-2 border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center">
            <span className="text-3xl font-black text-white">G</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900">About Gatherly</h1>
        </div>
        
        <div className="prose prose-lg text-slate-600 max-w-none space-y-6">
          <p className="text-xl font-medium text-slate-800">
            Gatherly is India's fastest-growing event platform, designed to seamlessly connect passionate creators with enthusiastic audiences.
          </p>
          
          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">Our Mission</h2>
          <p>
            We believe that bringing people together should be effortless. Whether it is a massive tech conference in Bangalore, a pulsating music festival in Goa, or an intimate workshop in Delhi, Gatherly provides the digital infrastructure to make it happen flawlessly.
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">Built for Creators</h2>
          <p>
            Event organizers face countless headaches: managing ticketing, handling check-ins, processing secure payments, and communicating with attendees. We built Gatherly from the ground up to solve these exact problems. With instant Razorpay integration, real-time analytics, and automated QR code ticketing, organizers can focus on what they do best: creating unforgettable experiences.
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">Contact Us</h2>
          <p>
            Have an idea for a massive event? Want to partner with us? Reach out to our team anytime at <strong>hello@gatherly.events</strong>.
          </p>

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
