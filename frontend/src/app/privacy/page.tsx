
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#f4faff] text-slate-900 pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-10 md:p-16 border-2 border-slate-100">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-8">Privacy Policy</h1>
        <div className="prose prose-lg text-slate-600">
          <p className="mb-6">This is the placeholder for the Privacy Policy. Here you will outline how you collect, use, and protect user data on the Gatherly platform.</p>
          <p className="mb-6">At Gatherly, we are committed to providing the best platform for event organizers and attendees across India.</p>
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
