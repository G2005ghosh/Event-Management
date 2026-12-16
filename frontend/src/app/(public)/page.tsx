"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { fetchEvents } from "@/lib/api";

const HERO_TICKETS = [
  {
    type: "VIP ACCESS",
    id: "#GH-2026",
    title: "Sunburn Festival",
    location: "Vagator Beach, Goa",
    date: "Dec 27, 2026",
    time: "16:00 IST",
    admit: "1 Person",
    gradient: "from-blue-600 via-indigo-600 to-violet-600",
    badge1Label: "Payment",
    badge1Value: "Confirmed",
    badge2Subtitle: "Streaming Now",
    badge2Title: "Tech Summit Live",
    badge2IconBg: "bg-blue-500",
  },
  {
    type: "EARLY BIRD",
    id: "#BLR-332",
    title: "React India Summit",
    location: "Whitefield, Bengaluru",
    date: "Nov 15, 2026",
    time: "09:00 IST",
    admit: "2 Persons",
    gradient: "from-emerald-600 via-teal-600 to-cyan-600",
    badge1Label: "Seats",
    badge1Value: "Secured",
    badge2Subtitle: "Session",
    badge2Title: "React 19 Deep Dive",
    badge2IconBg: "bg-emerald-500",
  },
  {
    type: "FRONT ROW",
    id: "#DEL-991",
    title: "Arijit Singh Live",
    location: "JLN Stadium, Delhi",
    date: "Feb 14, 2027",
    time: "20:00 IST",
    admit: "2 Persons",
    gradient: "from-rose-600 via-pink-600 to-fuchsia-600",
    badge1Label: "Status",
    badge1Value: "Sold Out",
    badge2Subtitle: "Merch",
    badge2Title: "VIP Kit Included",
    badge2IconBg: "bg-rose-500",
  }
];

const STATS = [
  { value: "50K+", label: "Events Hosted", icon: "M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5" },
  { value: "2.4M+", label: "Tickets Sold", icon: "M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" },
  { value: "180+", label: "Indian Cities", icon: "M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" },
  { value: "98%", label: "Satisfaction", icon: "M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" },
];

const FEATURES = [
  { title: "Real-Time Analytics", desc: "Live dashboards tracking sales, revenue, and attendance as they happen.", color: "text-blue-600", bg: "bg-blue-100", icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" },
  { title: "Smart Ticketing", desc: "Multiple tiers, promo codes, early bird pricing - all configurable in minutes.", color: "text-violet-600", bg: "bg-violet-100", icon: "M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" },
  { title: "QR Check-In", desc: "Contactless, fraud-proof entry - attendees just scan and walk in.", color: "text-emerald-600", bg: "bg-emerald-100", icon: "M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" },
  { title: "INR Payments", desc: "UPI, cards, net banking, wallets - all in rupees, zero currency headaches.", color: "text-amber-600", bg: "bg-amber-100", icon: "M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" },
  { title: "Speaker Management", desc: "Add bios, session timelines, and venue maps to your event page effortlessly.", color: "text-rose-600", bg: "bg-rose-100", icon: "M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" },
  { title: "Promo Engine", desc: "Coupons, group discounts, flash sales - boost registrations at the right time.", color: "text-cyan-600", bg: "bg-cyan-100", icon: "M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z M6 6h.008v.008H6V6z" },
];

const STEPS = [
  { num: "1", title: "Discover", desc: "Find events across India by city or category.", color: "text-blue-600", bg: "bg-blue-50" },
  { num: "2", title: "Book", desc: "Pay securely via UPI or card & get your e-ticket.", color: "text-violet-600", bg: "bg-violet-50" },
  { num: "3", title: "Experience", desc: "Scan your QR at the venue. Enjoy the moment.", color: "text-emerald-600", bg: "bg-emerald-50" },
];

export default function HomePage() {
  const router = useRouter();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [featuredEvents, setFeaturedEvents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [scrollY, setScrollY] = useState(0);
  const [ticketIdx, setTicketIdx] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  const loadEvents = () => {
    fetchEvents({ status: "published", search: searchQuery, location: searchLocation, date: searchDate }).then((data) => {
      setFeaturedEvents(Array.isArray(data) ? data : []);
    }).catch(() => setFeaturedEvents([]));
  };

  useEffect(() => {
    loadEvents();
  }, [searchQuery, searchLocation, searchDate]);

  useEffect(() => {
    const onMouse = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    const onScroll = () => setScrollY(window.scrollY);

    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const ticketInterval = setInterval(() => {
      setTicketIdx(prev => (prev + 1) % HERO_TICKETS.length);
    }, 4000);

    return () => {
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll", onScroll);
      clearInterval(ticketInterval);
    };
  }, []);

  const rotateX = mousePos.y * -12;
  const rotateY = mousePos.x * 12;
  const parallaxY = scrollY * 0.5;

  return (
    <div className="bg-white text-slate-900 overflow-x-hidden selection:bg-blue-200">
      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-wrapper {
          overflow: hidden;
          width: 100%;
          position: relative;
          padding: 1rem 0 2rem 0;
        }
        .marquee-container {
          display: flex;
          width: max-content;
          animation: marquee 30s linear infinite;
        }
        .marquee-container:hover {
          animation-play-state: paused;
        }
        .marquee-item {
          width: 380px;
          flex-shrink: 0;
          margin-right: 2rem;
          white-space: normal;
        }

        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) translateZ(0); }
          50% { transform: translateY(-20px) translateZ(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideRight {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        .animate-slide-up { animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .animate-slide-right { animation: slideRight 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .animate-scale-in { animation: scaleIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-400 { animation-delay: 400ms; }
        .preserve-3d { transform-style: preserve-3d; }
        .perspective-1200 { perspective: 1200px; }
        .backface-hidden { backface-visibility: hidden; }

        .card-3d {
          transform-style: preserve-3d;
          transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .card-3d:hover {
          transform: translateY(-12px) rotateX(5deg) scale(1.02);
        }

        .shimmer-line {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent);
          background-size: 1000px 100%;
          animation: shimmer 3s infinite;
        }
      `}</style>

      {/* HERO SECTION */}
      <section ref={heroRef} className="relative min-h-screen pt-32 pb-20 px-6 overflow-hidden flex items-center bg-gradient-to-br from-white via-blue-50/30 to-violet-50/40">

        {/* Animated background elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-blue-200/40 to-indigo-200/40 blur-[120px]"
            style={{ transform: `translateY(${parallaxY * 0.3}px)` }}
          />
          <div
            className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-br from-violet-200/40 to-purple-200/40 blur-[120px]"
            style={{ transform: `translateY(${parallaxY * -0.2}px)` }}
          />

          {/* Floating particles */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-blue-300/30"
              style={{
                left: `${10 + i * 8}%`,
                top: `${20 + (i % 3) * 25}%`,
                animation: `float ${4 + (i % 3)}s ease-in-out infinite ${i * 0.5}s`,
              }}
            />
          ))}
        </div>

        {/* Grid Pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.15]"
          style={{
            backgroundImage: "radial-gradient(circle, #3b82f6 1px, transparent 1px)",
            backgroundSize: "50px 50px",
            maskImage: "linear-gradient(to bottom, transparent, white 20%, white 80%, transparent)"
          }}
        />

        <div className="relative mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center z-10">

          {/* Left: Text Content */}
          <div className="text-left max-w-2xl mx-auto lg:mx-0">
            <div className="animate-scale-in inline-flex items-center gap-2 rounded-full border-2 border-blue-200 bg-white shadow-lg shadow-blue-500/10 px-5 py-2 text-xs font-bold text-blue-700 mb-8">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600"></span>
              </span>
              India&apos;s Fastest Growing Event Platform
            </div>

            <h1 className="animate-slide-up delay-100 text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight leading-[1.05] text-slate-900 mb-6">
              The Stage is Yours.
              <br />
              <span className="relative inline-block">
                <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 blur-2xl opacity-30"></span>
                <span className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Own the Moment.
                </span>
              </span>
            </h1>

            <p className="animate-slide-up delay-200 text-lg md:text-xl text-slate-600 mb-10 leading-relaxed max-w-lg">
              Discover thrilling local events, book tickets instantly, and host your own epic gatherings with powerful, easy-to-use tools.
            </p>

            <div className="animate-slide-up delay-300 flex flex-wrap items-center gap-4 mb-10">
              <button
                  onClick={(e) => {
                    e.preventDefault();
                    const token = localStorage.getItem("access_token");
                    if (!token) {
                      router.push("/login");
                    } else {
                      router.push("/events");
                    }
                  }}
                  className="group relative inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-4 text-base font-bold text-white shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/40 hover:-translate-y-1 transition-all overflow-hidden cursor-pointer"
                >
                <span className="shimmer-line absolute inset-0"></span>
                <span className="relative">Explore Events</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="relative w-5 h-5 group-hover:translate-x-1 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
                </svg></button>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-8 py-4 text-base font-bold text-slate-700 shadow-lg hover:shadow-xl hover:border-blue-400 hover:-translate-y-1 transition-all"
              >
                Host an Event
              </Link>
            </div>

            <div className="animate-slide-up delay-400 flex items-center gap-6 text-sm font-semibold text-slate-600">
              <div className="flex -space-x-3">
                {["33", "47", "12", "25"].map((img, i) => (
                  <img
                    key={i}
                    src={`https://i.pravatar.cc/100?img=${img}`}
                    alt="User"
                    className="w-11 h-11 rounded-full border-3 border-white shadow-lg"
                  />
                ))}
              </div>
              <p>Trusted by <span className="text-slate-900 font-black">50,000+</span> organizers</p>
            </div>
          </div>

          {/* Right: Enhanced 3D Display */}
          <div className="hidden lg:flex justify-center items-center h-full perspective-1200">
            <div
              className="relative w-full max-w-lg aspect-square preserve-3d transition-transform duration-300 ease-out"
              style={{
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
              }}
            >
              {/* Outer decorative ring */}
              <div
                className="absolute inset-0 rounded-full border-2 border-dashed border-blue-300/50 animate-[spin_40s_linear_infinite]"
                style={{ transform: "translateZ(-80px)" }}
              />

              {/* Inner ring */}
              <div
                className="absolute inset-8 rounded-full border border-violet-200/50 animate-[spin_25s_linear_infinite_reverse]"
                style={{ transform: "translateZ(-40px)" }}
              />

              {/* Main Ticket Card Carousel */}
              <div className="absolute inset-0 preserve-3d">
                {HERO_TICKETS.map((t, idx) => {
                  let offset = 0;
                  if (idx === ticketIdx) offset = 0;
                  else if (idx === (ticketIdx + 1) % HERO_TICKETS.length) offset = 100;
                  else offset = -100;
                  
                  return (
                      <div 
                        key={t.id} 
                        className="absolute inset-0 preserve-3d transition-all duration-1000 ease-in-out"
                        style={{ 
                          transform: `translateX(${offset}%)`, 
                          opacity: offset === 0 ? 1 : 0,
                          pointerEvents: offset === 0 ? 'auto' : 'none'
                        }}
                      >
                      <div
                        className="absolute inset-12 rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col backface-hidden"
                        style={{
                          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 80px rgba(59, 130, 246, 0.1)"
                        }}
                      >
                        <div className={`h-44 bg-gradient-to-br ${t.gradient} p-6 flex flex-col justify-between text-white relative overflow-hidden transition-colors duration-1000`}>
                          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-16 translate-x-16" />
                          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl translate-y-10 -translate-x-10" />

                          <div className="flex justify-between items-start z-10">
                            <span className="bg-white/25 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                              {t.type}
                            </span>
                            <span className="text-white/80 text-sm font-mono">{t.id}</span>
                          </div>
                          <div className="z-10">
                            <h3 className="text-2xl font-black mb-1">{t.title}</h3>
                            <p className="text-sm text-blue-100 font-medium">{t.location}</p>
                          </div>
                        </div>

                        <div className="flex-1 p-6 bg-white relative">
                          <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-gradient-to-br from-blue-50 to-violet-50 -translate-x-3 -translate-y-3" />
                          <div className="absolute right-0 top-0 w-6 h-6 rounded-full bg-gradient-to-br from-blue-50 to-violet-50 translate-x-3 -translate-y-3" />
                          <div className="border-t-2 border-dashed border-slate-200 absolute top-0 left-6 right-6" />

                          <div className="flex justify-between items-center mt-3">
                            <div>
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Date</p>
                              <p className="font-bold text-slate-900 text-lg">{t.date}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Time</p>
                              <p className="font-bold text-slate-900 text-lg">{t.time}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 mt-8">
                            <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl p-2 shadow-inner">
                              <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')] bg-cover opacity-70" />
                            </div>
                            <div>
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Admit</p>
                              <p className="text-2xl font-black text-slate-900">{t.admit}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Floating badge 1 */}
                      <div
                        className="absolute top-4 right-[-30px] w-36 rounded-2xl bg-white shadow-2xl border border-slate-100 p-4"
                        style={{
                          transform: "translateZ(100px) rotate(-8deg)",
                          animation: "floatSlow 5s ease-in-out infinite 0.5s"
                        }}
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center mb-3 shadow-lg">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/>
                          </svg>
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.badge1Label}</p>
                        <p className="font-black text-slate-900">{t.badge1Value}</p>
                      </div>

                      {/* Floating badge 2 */}
                      <div
                        className="absolute bottom-16 left-[-50px] w-44 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 shadow-2xl p-4 text-white"
                        style={{
                          transform: "translateZ(120px) rotate(6deg)",
                          animation: "floatSlow 7s ease-in-out infinite 1s"
                        }}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`w-10 h-10 rounded-xl ${t.badge2IconBg} flex items-center justify-center shadow-lg transition-colors duration-1000`}>
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.badge2Subtitle}</p>
                            <p className="font-bold">{t.badge2Title}</p>
                          </div>
                        </div>
                        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div className="bg-gradient-to-r from-blue-400 to-cyan-400 w-2/3 h-full rounded-full" />
                        </div>
                      </div>
                      </div>
                    );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR - Enhanced */}
      <section className="border-y border-slate-200 bg-white shadow-inner">
        <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className="p-6 md:p-10 text-center group hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50 transition-all duration-500 cursor-default"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7">
                  <path strokeLinecap="round" strokeLinejoin="round" d={s.icon}/>
                </svg>
              </div>
              <p className="text-3xl md:text-4xl font-black bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                {s.value}
              </p>
              <p className="text-sm font-bold text-slate-500 mt-2 uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TRENDING EVENTS */}
      <section className="py-24 px-6 bg-gradient-to-b from-slate-50 to-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full blur-[150px] opacity-40" />

        <div className="mx-auto max-w-7xl relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 gap-6">
            <div>
              <p className="text-sm font-black uppercase tracking-widest text-violet-600 mb-3">Happening Soon</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Trending Events</h2>
            </div>
            <Link href="/events" className="group inline-flex items-center gap-2 text-base font-bold text-blue-600 hover:text-blue-800 transition-colors">
              Explore All
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
              </svg></Link>
          </div>

          
            <div className="marquee-wrapper">
              {featuredEvents.length === 0 ? (
                
              <p className="col-span-3 text-center text-slate-400 py-16 text-base font-medium">
                No published events yet. Check back soon!
              </p>
            
              ) : (
                <div className="marquee-container">
                  {featuredEvents.map((evt, idx) => {
                    const i = idx;
                    
              const gradients: Record<string, string> = {
                conference: "from-blue-500 to-indigo-600",
                concert: "from-purple-500 to-pink-600",
                wedding: "from-rose-500 to-red-500",
                b2b: "from-emerald-500 to-teal-600",
              };
              const minPrice = Math.min(...evt.ticketTiers.map((t: { price: number }) => t.price));

              return (
                <button onClick={() => setSelectedEvent(evt)}
                  key={`${evt.id}-${idx}`}
                  
                  className="card-3d relative text-left w-full h-full flex flex-col bg-white rounded-3xl border-2 border-slate-100 overflow-hidden group shadow-lg hover:shadow-2xl hover:border-blue-200"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className={`h-2 w-full bg-gradient-to-r ${gradients[evt.category] || gradients.conference}`} />

                  <div className="p-7 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-5">
                      <span className="rounded-full bg-gradient-to-r from-slate-100 to-slate-50 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-slate-700 border border-slate-200">
                        {evt.category}
                      </span>
                      <span className="text-sm font-bold text-slate-500">
                        {new Date(evt.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </span>
                    </div>

                    <h3 className="font-black text-slate-900 text-xl leading-tight mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {evt.title}
                    </h3>

                    <p className="text-sm text-slate-600 line-clamp-2 mb-6 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="mt-auto pt-5 border-t-2 border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        {evt.city || evt.venueName}
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">From</p>
                        <p className="font-black text-slate-900 text-lg">Rs {minPrice.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  </div>
                </button>
              );
            
                    return (
                      <div className="marquee-item" key={`${evt.id}-${idx}`}>
                        {/* The button returned by original logic */}
                        
                <button onClick={() => setSelectedEvent(evt)}
                  
                  
                  className="card-3d relative text-left w-full h-full flex flex-col bg-white rounded-3xl border-2 border-slate-100 overflow-hidden group shadow-lg hover:shadow-2xl hover:border-blue-200"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className={`h-2 w-full bg-gradient-to-r ${gradients[evt.category] || gradients.conference}`} />

                  <div className="p-7 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-5">
                      <span className="rounded-full bg-gradient-to-r from-slate-100 to-slate-50 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-slate-700 border border-slate-200">
                        {evt.category}
                      </span>
                      <span className="text-sm font-bold text-slate-500">
                        {new Date(evt.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </span>
                    </div>

                    <h3 className="font-black text-slate-900 text-xl leading-tight mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {evt.title}
                    </h3>

                    <p className="text-sm text-slate-600 line-clamp-2 mb-6 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="mt-auto pt-5 border-t-2 border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        {evt.city || evt.venueName}
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">From</p>
                        <p className="font-black text-slate-900 text-lg">Rs {minPrice.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  </div>
                </button>
              )
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
    
        </div>
      </section>

      {/* HOW IT WORKS - Enhanced */}
      <section className="py-24 px-6 bg-white border-y border-slate-200 overflow-hidden relative">
        <div className="absolute left-0 top-1/2 w-1/3 h-1/2 bg-gradient-to-r from-blue-50 to-transparent pointer-events-none" />
        <div className="absolute right-0 bottom-0 w-1/3 h-1/2 bg-gradient-to-l from-violet-50 to-transparent pointer-events-none" />

        <div className="mx-auto max-w-6xl relative">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-5">How Gatherly Works</h2>
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed px-4">
              Three simple steps to secure your spot at the best events in the country.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-16 left-[16.666%] right-[16.666%] h-1 bg-gradient-to-r from-blue-200 via-violet-200 to-emerald-200 z-0" />

            {STEPS.map((step, i) => (
              <div key={step.num} className="relative z-10 text-center">
                <div
                  className={`w-20 h-20 md:w-32 md:h-32 mx-auto rounded-3xl ${step.bg} ${step.color} flex items-center justify-center text-3xl md:text-5xl font-black shadow-xl mb-4 md:mb-8 transform transition-all duration-500 hover:-translate-y-3 hover:rotate-3 hover:scale-105`}
                  style={{ animationDelay: `${i * 150}ms` }}
                >
                  {step.num}
                </div>
                <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-2 md:mb-4">{step.title}</h3>
                <p className="text-slate-600 leading-relaxed max-w-xs mx-auto text-base md:text-lg">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOR ORGANIZERS */}
      <section className="py-24 px-6 bg-gradient-to-b from-slate-50 to-blue-50/30">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-20">
            <p className="text-sm font-black uppercase tracking-widest text-emerald-600 mb-3">For Organizers</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-5 px-4">
              Everything to run a flawless event.
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto px-4">
              Powerful tools that make event management effortless.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="bg-white rounded-3xl p-8 border-2 border-slate-100 hover:border-blue-200 hover:shadow-2xl transition-all duration-500 group"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className={`w-16 h-16 rounded-2xl ${f.bg} ${f.color} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d={f.icon}/>
                  </svg>
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-4">{f.title}</h3>
                <p className="text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER - Enhanced */}
      <section className="py-28 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-400/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative mx-auto max-w-4xl text-center text-white">
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight mb-6 px-4">
            Ready to create something memorable?
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-blue-100 mb-10 md:mb-12 max-w-2xl mx-auto leading-relaxed px-6">
            Join thousands of event organizers who trust Gatherly to manage ticketing, analytics, and check-ins.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-2xl bg-white px-8 py-4 md:px-10 md:py-5 text-base md:text-lg font-black text-blue-600 shadow-2xl shadow-blue-900/30 hover:scale-105 transition-transform"
            >
              Start for Free
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center gap-3 rounded-2xl border-2 border-white/40 bg-white/10 backdrop-blur-md px-10 py-5 text-lg font-black text-white hover:bg-white/20 transition-all"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 px-6 py-16 text-slate-400">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-8 mb-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-black text-xl shadow-lg">
                G
              </div>
              <span className="text-2xl font-black text-white">Gather<span className="text-blue-400">ly</span></span>
            </div>
            <div className="flex gap-8 text-sm font-semibold">
              <a href="/privacy" className="hover:text-white transition">Privacy</a>
              <a href="/terms" className="hover:text-white transition">Terms</a>
              <a href="/support" className="hover:text-white transition">Support</a>
              <a href="/about" className="hover:text-white transition">About</a>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm">
            <p>&copy; {new Date().getUTCFullYear()} Gatherly. Built for India&apos;s event ecosystem.</p>
          </div>
        </div>
      </footer>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedEvent(null)} />
          <div className="relative bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in">
            <button onClick={() => setSelectedEvent(null)} className="absolute top-4 right-4 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-900 z-10 transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            {selectedEvent.bannerUrl ? (
              <img src={selectedEvent.bannerUrl} alt={selectedEvent.title} className="w-full h-64 object-cover" />
            ) : (
              <div className="w-full h-48 bg-gradient-to-br from-blue-500 to-violet-600" />
            )}
            
            <div className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="rounded-full bg-blue-100 text-blue-700 px-3 py-1 text-xs font-black uppercase tracking-wider">
                  {selectedEvent.category}
                </span>
                <span className="text-sm font-bold text-slate-500">
                  {new Date(selectedEvent.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              
              <h2 className="text-3xl font-black text-slate-900 mb-4">{selectedEvent.title}</h2>
              <p className="text-slate-600 mb-8 whitespace-pre-wrap">{selectedEvent.description}</p>
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-6 rounded-2xl border-2 border-slate-100">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Starting From</p>
                  <p className="text-2xl font-black text-slate-900">
                    {selectedEvent.ticketTiers?.length > 0 
                      ? `Rs ${Math.min(...selectedEvent.ticketTiers.map((t: any) => t.price))}` 
                      : "Free"}
                  </p>
                </div>
                <Link
                  href={`/checkout/${selectedEvent.id}`}
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-center hover:-translate-y-1 hover:shadow-lg transition-all"
                >
                  Book Tickets
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}



