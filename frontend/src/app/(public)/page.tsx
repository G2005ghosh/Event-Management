"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchEvents } from "@/lib/api";

/* ───────── Data ───────── */
const STATS = [
  { value: "50K+", label: "Events Hosted", icon: "M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5" },
  { value: "2.4M+", label: "Tickets Sold", icon: "M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" },
  { value: "180+", label: "Indian Cities", icon: "M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" },
  { value: "98%", label: "Satisfaction", icon: "M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" },
];

const FEATURES = [
  { title: "Real-Time Analytics", desc: "Live dashboards tracking sales, revenue, and attendance as they happen.", color: "text-blue-600", bg: "bg-blue-100", icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" },
  { title: "Smart Ticketing", desc: "Multiple tiers, promo codes, early bird pricing — all configurable in minutes.", color: "text-violet-600", bg: "bg-violet-100", icon: "M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" },
  { title: "QR Check-In", desc: "Contactless, fraud-proof entry — attendees just scan and walk in.", color: "text-emerald-600", bg: "bg-emerald-100", icon: "M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" },
  { title: "INR Payments", desc: "UPI, cards, net banking, wallets — all in rupees, zero currency headaches.", color: "text-amber-600", bg: "bg-amber-100", icon: "M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" },
  { title: "Speaker Management", desc: "Add bios, session timelines, and venue maps to your event page effortlessly.", color: "text-rose-600", bg: "bg-rose-100", icon: "M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" },
  { title: "Promo Engine", desc: "Coupons, group discounts, flash sales — boost registrations at the right time.", color: "text-cyan-600", bg: "bg-cyan-100", icon: "M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z M6 6h.008v.008H6V6z" },
];

const STEPS = [
  { num: "1", title: "Discover", desc: "Find events across India by city or category.", color: "text-blue-600", bg: "bg-blue-50" },
  { num: "2", title: "Book", desc: "Pay securely via UPI or card & get your e-ticket.", color: "text-violet-600", bg: "bg-violet-50" },
  { num: "3", title: "Experience", desc: "Scan your QR at the venue. Enjoy the moment.", color: "text-emerald-600", bg: "bg-emerald-50" },
];

/* ───────── Page ───────── */
export default function HomePage() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [featuredEvents, setFeaturedEvents] = useState<any[]>([]);

  useEffect(() => {
    fetchEvents({ status: "published" }).then((data) => {
      setFeaturedEvents(Array.isArray(data) ? data.slice(0, 6) : []);
    }).catch(() => setFeaturedEvents([]));
  }, []);

  useEffect(() => {
    const onMouse = (e: MouseEvent) => {
      // Calculate mouse position relative to the center of the screen (-1 to 1)
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener("mousemove", onMouse, { passive: true });
    return () => window.removeEventListener("mousemove", onMouse);
  }, []);

  // Calculate 3D rotations based on mouse position
  const rotateX = mousePos.y * -15; // Invert Y for natural tilt
  const rotateY = mousePos.x * 15;

  return (
    <div className="bg-slate-50 text-slate-900 overflow-x-hidden selection:bg-blue-200">
      <style jsx global>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slideUpFade 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .delay-100 { animation-delay: 100ms; opacity: 0; }
        .delay-200 { animation-delay: 200ms; opacity: 0; }
        .delay-300 { animation-delay: 300ms; opacity: 0; }
        
        .card-3d-hover {
          transform-style: preserve-3d;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.4s ease;
        }
        .card-3d-hover:hover {
          transform: perspective(1000px) rotateX(4deg) rotateY(-4deg) translateZ(10px) scale(1.02);
          box-shadow: 0 30px 60px -15px rgba(0, 0, 0, 0.1), 0 20px 30px -10px rgba(59, 130, 246, 0.05);
        }
        .inner-3d {
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .card-3d-hover:hover .inner-3d {
          transform: translateZ(30px);
        }
      `}</style>

      {/* ══════ HERO SECTION (Light Theme + Interactive 3D Display) ══════ */}
      <section className="relative min-h-screen pt-32 pb-20 px-6 overflow-hidden flex items-center bg-white border-b border-slate-200">
        {/* Soft Background Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-100/50 blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-violet-100/50 blur-[100px]" />
        </div>

        {/* Grid Pattern */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "linear-gradient(to bottom, white, transparent)"
          }}
        />

        <div className="relative mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center z-10">
          
          {/* Left: Text Content */}
          <div className="text-left max-w-2xl mx-auto lg:mx-0">
            <div className="animate-slide-up inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700 mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              India&apos;s Fastest Growing Event Platform
            </div>

            <h1 className="animate-slide-up delay-100 text-5xl sm:text-7xl font-black tracking-tight leading-[1.05] text-slate-900 mb-6">
              The Stage is Yours.<br/>
              <span className="bg-gradient-to-br from-blue-600 to-violet-600 bg-clip-text text-transparent">
                Own the Moment.
              </span>
            </h1>

            <p className="animate-slide-up delay-200 text-lg text-slate-600 mb-10 leading-relaxed max-w-lg">
              Discover thrilling local events, book tickets instantly, and host your own epic gatherings with powerful, easy-to-use tools.
            </p>

            <div className="animate-slide-up delay-300 flex flex-wrap items-center gap-4">
              <Link
                href="/events"
                className="group relative inline-flex items-center gap-3 rounded-2xl bg-slate-900 px-8 py-4 text-base font-bold text-white shadow-xl shadow-slate-900/20 hover:shadow-slate-900/40 hover:-translate-y-1 transition-all"
              >
                Explore Events
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 group-hover:translate-x-1 transition-transform"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
              </Link>
              <Link 
                href="/register" 
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-8 py-4 text-base font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:-translate-y-1 transition-all"
              >
                Host an Event
              </Link>
            </div>
            
            <div className="animate-slide-up delay-300 mt-10 flex items-center gap-6 text-sm font-semibold text-slate-500">
              <div className="flex -space-x-3">
                {[
                  "https://i.pravatar.cc/100?img=33",
                  "https://i.pravatar.cc/100?img=47",
                  "https://i.pravatar.cc/100?img=12",
                  "https://i.pravatar.cc/100?img=25"
                ].map((src, i) => (
                  <img key={i} src={src} alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
                ))}
              </div>
              <p>Trusted by <span className="text-slate-900 font-bold">50,000+</span> organizers</p>
            </div>
          </div>

          {/* Right: Dynamic 3D Display Centerpiece */}
          <div className="hidden lg:flex justify-center items-center h-full perspective-[1200px]">
            <div 
              className="relative w-full max-w-md aspect-square transition-transform duration-200 ease-out preserve-3d"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
              }}
            >
              {/* Back Decorative Ring */}
              <div 
                className="absolute inset-4 rounded-full border border-dashed border-slate-300 animate-[spin_30s_linear_infinite]"
                style={{ transform: "translateZ(-100px)" }}
              />

              {/* Main Ticket Card (Center) */}
              <div 
                className="absolute inset-10 rounded-3xl bg-white shadow-2xl shadow-blue-900/10 border border-slate-100 overflow-hidden flex flex-col"
                style={{ 
                  transform: "translateZ(40px)",
                  animation: "floatSlow 6s ease-in-out infinite"
                }}
              >
                <div className="h-40 bg-gradient-to-br from-blue-600 to-violet-600 p-6 flex flex-col justify-between text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-10 translate-x-10" />
                  <div className="flex justify-between items-start z-10">
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">VIP Pass</span>
                    <span className="opacity-80 text-sm">#GATH-0924</span>
                  </div>
                  <div className="z-10">
                    <h3 className="text-2xl font-black mb-1">Sunburn Festival 2026</h3>
                    <p className="text-sm opacity-90 text-blue-100">Goa, India</p>
                  </div>
                </div>
                <div className="flex-1 p-6 flex flex-col justify-between bg-white relative">
                  <div className="absolute left-[-10px] top-[-10px] w-5 h-5 rounded-full bg-slate-50" />
                  <div className="absolute right-[-10px] top-[-10px] w-5 h-5 rounded-full bg-slate-50" />
                  <div className="border-t-2 border-dashed border-slate-200 absolute top-0 left-4 right-4" />
                  
                  <div className="flex justify-between items-center mt-2">
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase">Date</p>
                      <p className="font-bold text-slate-800">Dec 27, 2026</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase">Time</p>
                      <p className="font-bold text-slate-800">16:00 IST</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-6">
                    <div className="w-16 h-16 bg-slate-100 rounded-lg p-1">
                      {/* Fake QR Code */}
                      <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')] bg-cover opacity-80" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase">Admit</p>
                      <p className="text-xl font-black text-slate-900">1 Person</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Element 1 (Top Right) */}
              <div 
                className="absolute top-0 right-[-20px] w-32 rounded-xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 p-4"
                style={{ 
                  transform: "translateZ(90px) rotate(-5deg)",
                  animation: "floatSlow 5s ease-in-out infinite 1s"
                }}
              >
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mb-2">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase">Payment</p>
                <p className="font-black text-slate-800">Successful</p>
              </div>

              {/* Floating Element 2 (Bottom Left) */}
              <div 
                className="absolute bottom-10 left-[-40px] w-40 rounded-xl bg-slate-900 shadow-2xl shadow-slate-900/30 p-4 text-white"
                style={{ 
                  transform: "translateZ(120px) rotate(8deg)",
                  animation: "floatSlow 7s ease-in-out infinite 0.5s"
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Live Now</p>
                    <p className="font-bold text-sm">Tech Summit</p>
                  </div>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-400 w-2/3 h-full rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ STATS BAR ══════ */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          {STATS.map((s) => (
            <div key={s.label} className="p-8 text-center group hover:bg-slate-50 transition-colors">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d={s.icon}/></svg>
              </div>
              <p className="text-3xl font-black text-slate-900">{s.value}</p>
              <p className="text-sm font-semibold text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════ TRENDING EVENTS ══════ */}
      <section className="py-24 px-6 bg-slate-50 relative">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-violet-600 mb-2">Happening Soon</p>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight">Trending Events</h2>
            </div>
            <Link href="/events" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors">
              Explore All <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredEvents.length === 0 ? (
              <p className="col-span-3 text-center text-slate-400 py-12 text-sm">No published events yet. Check back soon!</p>
            ) : featuredEvents.map((evt) => {
              const gradients: Record<string, string> = {
                conference: "from-blue-500 to-indigo-600",
                concert: "from-purple-500 to-pink-600",
                wedding: "from-rose-500 to-red-500",
                b2b: "from-emerald-500 to-teal-600",
              };
              const minPrice = Math.min(...evt.ticketTiers.map((t: { price: number }) => t.price));

              return (
                <Link
                  key={evt.id}
                  href={`/events/${evt.slug}`}
                  className="card-3d-hover relative flex flex-col bg-white rounded-3xl border border-slate-200 overflow-hidden"
                >
                  <div className={`h-2 w-full bg-gradient-to-r ${gradients[evt.category] || gradients.conference}`} />
                  
                  <div className="p-6 flex flex-col flex-1">
                    <div className="inner-3d flex items-center justify-between mb-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                        {evt.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {new Date(evt.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </span>
                    </div>

                    <h3 className="inner-3d font-black text-slate-900 text-xl leading-snug mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {evt.title}
                    </h3>
                    
                    <p className="inner-3d text-sm text-slate-500 line-clamp-2 mb-6">
                      {evt.description}
                    </p>

                    <div className="inner-3d mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        {evt.city || evt.venueName}
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">From</p>
                        <p className="font-black text-slate-900">₹{minPrice.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════ HOW IT WORKS ══════ */}
      <section className="py-24 px-6 bg-white border-y border-slate-200 overflow-hidden relative">
        <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-blue-50/50 to-transparent pointer-events-none" />
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4">How Gatherly Works</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">Three simple steps to secure your spot at the best events in the country.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-slate-100 z-0" />
            
            {STEPS.map((step) => (
              <div key={step.num} className="relative z-10 text-center">
                <div className={`w-24 h-24 mx-auto rounded-3xl ${step.bg} ${step.color} flex items-center justify-center text-4xl font-black shadow-sm mb-6 transform transition hover:-translate-y-2`}>
                  {step.num}
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-3">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed max-w-xs mx-auto">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ FOR ORGANIZERS ══════ */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-600 mb-2">For Organizers</p>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">
              Everything to run a flawless event.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white rounded-3xl p-8 border border-slate-200 hover:shadow-xl hover:shadow-slate-200/50 transition-shadow">
                <div className={`w-14 h-14 rounded-2xl ${f.bg} ${f.color} flex items-center justify-center mb-6`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d={f.icon}/></svg>
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-600 leading-relaxed text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ CTA BANNER ══════ */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative mx-auto max-w-3xl text-center text-white">
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight mb-6">
            Ready to create something memorable?
          </h2>
          <p className="text-lg text-blue-100 mb-10 max-w-xl mx-auto">
            Join thousands of event organizers who trust Gatherly to manage ticketing, analytics, and check-ins.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-bold text-blue-600 shadow-xl shadow-blue-900/20 hover:scale-105 transition-transform"
            >
              Start for Free
            </Link>
            <Link 
              href="/events" 
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/30 bg-blue-700/30 px-8 py-4 text-base font-bold text-white hover:bg-blue-700/50 transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </section>

      {/* ══════ FOOTER ══════ */}
      <footer className="bg-slate-900 px-6 py-12 text-slate-400">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-base shadow-lg">G</div>
            <span className="text-lg font-black text-white">Gather<span className="text-blue-400">ly</span></span>
          </div>
          <p className="text-xs">&copy; {new Date().getFullYear()} Gatherly. Built for India&apos;s event ecosystem.</p>
          <div className="flex gap-6 text-sm font-medium">
            <a href="#" className="hover:text-white transition">Privacy</a>
            <a href="#" className="hover:text-white transition">Terms</a>
            <a href="#" className="hover:text-white transition">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}