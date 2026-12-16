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
    gradient: "from-orange-600 via-amber-600 to-yellow-500",
    badge1Label: "Payment",
    badge1Value: "Confirmed",
    badge2Subtitle: "Streaming Now",
    badge2Title: "Tech Summit Live",
    badge2IconBg: "bg-orange-500",
  },
  {
    type: "EARLY BIRD",
    id: "#BLR-332",
    title: "React India Summit",
    location: "Whitefield, Bengaluru",
    date: "Nov 15, 2026",
    time: "09:00 IST",
    admit: "2 Persons",
    gradient: "from-blue-600 via-indigo-600 to-violet-600",
    badge1Label: "Seats",
    badge1Value: "Secured",
    badge2Subtitle: "Session",
    badge2Title: "React 19 Deep Dive",
    badge2IconBg: "bg-blue-500",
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
  { value: "50K+", label: "Events Managed", icon: "M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z M12 20c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z" },
  { value: "2.4M+", label: "Tickets Issued", icon: "M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" },
  { value: "180+", label: "Partner Cities", icon: "M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" },
  { value: "99.9%", label: "Platform Uptime", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
];

const FEATURES = [
  { title: "Global Scale Ticketing", desc: "Handle massive traffic bursts with our auto-scaling infrastructure. From local workshops to national music festivals.", color: "text-orange-600", bg: "bg-orange-100", icon: "M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5c0 .621.504 1.125 1.125 1.125m17.25-1.125c0 .621-.504 1.125-1.125 1.125m1.125-1.125V11.25c0-4.417-3.582-8.25-8.25-8.25S5.25 6.833 5.25 11.25v7.125m15 0a1.125 1.125 0 00-1.125-1.125M3.375 19.5V11.25c0-4.417 3.582-8.25 8.25-8.25s8.25 3.833 8.25 8.25" },
  { title: "Deep Revenue Analytics", desc: "Track every rupee in real-time. Understand your audience demographics and peak purchasing times with interactive charts.", color: "text-blue-600", bg: "bg-blue-100", icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" },
  { title: "Secure Check-In Suite", desc: "Professional-grade QR validation with our mobile scanner app. Prevent fraud and eliminate entry queues entirely.", color: "text-emerald-600", bg: "bg-emerald-100", icon: "M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5z" },
  { title: "Instant Payouts", desc: "Automated settlements directly to your bank account. Manage cash flow better with our fast-track payment cycles.", color: "text-purple-600", bg: "bg-purple-100", icon: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { title: "Member Management", desc: "Build your community. Track return attendees, offer exclusive member pricing, and send targeted email campaigns.", color: "text-rose-600", bg: "bg-rose-100", icon: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" },
  { title: "Smart Promo Engine", desc: "Dynamic discount codes, early-bird automation, and group deals. Drive sales when you need it most.", color: "text-cyan-600", bg: "bg-cyan-100", icon: "M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z M6 6h.008v.008H6V6z" },
];

export default function HomePage() {
  const router = useRouter();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [featuredEvents, setFeaturedEvents] = useState<any[]>([]);
  const [scrollY, setScrollY] = useState(0);
  const [ticketIdx, setTicketIdx] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchEvents({ status: "published" }).then((data) => {
      setFeaturedEvents(Array.isArray(data) ? data : []);
    }).catch(() => setFeaturedEvents([]));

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
    }, 4500);

    return () => {
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll", onScroll);
      clearInterval(ticketInterval);
    };
  }, []);

  const rotateX = mousePos.y * -10;
  const rotateY = mousePos.x * 10;
  const parallaxY = scrollY * 0.4;
  const modalMinPrice = selectedEvent?.ticketTiers?.length > 0 
    ? Math.min(...selectedEvent.ticketTiers.map((t: any) => t.price)) 
    : 0;

  const currentTicket = HERO_TICKETS[ticketIdx];

  return (
    <div className="bg-[#f8fafc] text-[#1e293b] selection:bg-orange-200 overflow-x-hidden">
      {/* HERO SECTION WITH 3D TICKET WIDGET */}
      <section ref={heroRef} className="relative min-h-[92vh] pt-32 pb-24 px-6 overflow-hidden flex items-center bg-gradient-to-br from-white via-slate-50 to-orange-50/30">
        
        {/* Animated background blur */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute top-[-15%] left-[-10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-br from-orange-200/40 to-amber-200/40 blur-[140px] opacity-70"
            style={{ transform: `translateY(${parallaxY * 0.2}px)` }}
          />
          <div
            className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-blue-200/30 to-indigo-200/30 blur-[140px] opacity-70"
            style={{ transform: `translateY(${parallaxY * -0.1}px)` }}
          />
        </div>

        {/* Dotted Grid Pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.15]"
          style={{
            backgroundImage: "radial-gradient(circle, #f97316 1.2px, transparent 1.2px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
          
          {/* Left: Content */}
          <div className="lg:col-span-7 text-left">
            <div className="animate-fade-in inline-flex items-center gap-2.5 rounded-full border border-orange-200 bg-white/90 backdrop-blur shadow-md px-6 py-2.5 text-xs font-bold text-orange-600 mb-8">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-600"></span>
              </span>
              India&apos;s Premier Event Platform
            </div>

            <h1 className="animate-slide-up text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] text-[#1e293b] mb-6">
              The Stage is Yours.
              <br />
              <span className="bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent italic">
                Own the Moment.
              </span>
            </h1>

            <p className="animate-slide-up delay-100 text-lg md:text-xl text-[#64748b] mb-10 leading-relaxed max-w-xl">
              Gatherly provides the infrastructure for creators to build unforgettable experiences. Discover, book, and manage world-class events with ease.
            </p>

            <div className="animate-slide-up delay-200 flex flex-wrap items-center gap-5 mb-12">
              <Link
                href="/events"
                className="group relative inline-flex items-center gap-3 rounded-2xl bg-[#f97316] px-8 py-4 text-base font-bold text-white shadow-xl shadow-orange-500/25 hover:bg-[#fb923c] hover:-translate-y-1 transition-all"
              >
                Explore Events
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
                </svg>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-8 py-4 text-base font-bold text-[#1e293b] shadow-lg hover:border-orange-400 hover:-translate-y-1 transition-all"
              >
                Host an Event
              </Link>
            </div>

            <div className="animate-fade-in delay-300 flex items-center gap-6 text-sm font-semibold text-[#64748b]">
              <div className="flex -space-x-3">
                {[33, 47, 12, 25, 44].map((img, i) => (
                  <img
                    key={i}
                    src={`https://i.pravatar.cc/100?img=${img}`}
                    alt="User"
                    className="w-11 h-11 rounded-full border-3 border-white shadow-lg"
                  />
                ))}
              </div>
              <p>Trusted by <span className="text-[#1e293b] font-black">50,000+</span> organizers nationwide</p>
            </div>
          </div>

          {/* Right: Interactive 3D Ticket Widget with Floating Badges */}
          <div className="lg:col-span-5 flex justify-center items-center py-10">
            <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
              
              {/* Outer decorative dashed ring */}
              <div className="absolute inset-4 rounded-full border border-dashed border-orange-300/60 animate-[spin_50s_linear_infinite] pointer-events-none" />

              {/* 3D Ticket Card container */}
              <div 
                className="relative w-full max-w-[360px] bg-white rounded-[32px] shadow-2xl shadow-orange-500/15 border border-slate-200 overflow-hidden flex flex-col transition-all duration-700 ease-out hover:scale-[1.02]"
                style={{
                  transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                }}
              >
                {/* Header Gradient */}
                <div className={`h-40 bg-gradient-to-br ${currentTicket.gradient} p-6 flex flex-col justify-between text-white relative overflow-hidden transition-all duration-700`}>
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                  <div className="flex justify-between items-start z-10">
                    <span className="bg-white/25 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                      {currentTicket.type}
                    </span>
                    <span className="text-white/90 text-xs font-mono font-bold">{currentTicket.id}</span>
                  </div>
                  <div className="z-10">
                    <h3 className="text-xl font-black mb-0.5">{currentTicket.title}</h3>
                    <p className="text-xs text-white/90 font-medium">{currentTicket.location}</p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 bg-white relative">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Date</p>
                      <p className="font-bold text-slate-900 text-base">{currentTicket.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Time</p>
                      <p className="font-bold text-slate-900 text-base">{currentTicket.time}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-slate-50 rounded-xl p-1.5 border border-slate-100">
                        <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')] bg-cover opacity-80" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Admit</p>
                        <p className="text-lg font-black text-slate-900">{currentTicket.admit}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase">
                        Verified
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Badge 1: Confirmed Payment */}
              <div 
                className="absolute top-8 left-[-15px] sm:left-[-30px] bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-100 p-3.5 flex items-center gap-3 animate-float"
                style={{ animationDelay: '0.2s' }}
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">{currentTicket.badge1Label}</p>
                  <p className="text-xs font-black text-slate-900">{currentTicket.badge1Value}</p>
                </div>
              </div>

              {/* Floating Badge 2: Live Stream / Session */}
              <div 
                className="absolute bottom-10 right-[-15px] sm:right-[-35px] bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-2xl p-4 text-white max-w-[180px]"
                style={{ animationDelay: '1.2s', animation: 'float 6s ease-in-out infinite' }}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <div className={`w-7 h-7 rounded-lg ${currentTicket.badge2IconBg} flex items-center justify-center shadow`}>
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-orange-400 uppercase tracking-wider">{currentTicket.badge2Subtitle}</p>
                    <p className="text-xs font-bold text-white truncate max-w-[100px]">{currentTicket.badge2Title}</p>
                  </div>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-orange-500 w-3/4 h-full rounded-full animate-pulse" />
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* STATS STRIP */}
      <section className="relative z-25 -mt-10 mx-auto max-w-6xl px-6">
        <div className="bg-white rounded-[32px] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-50">
          {STATS.map((s) => (
            <div key={s.label} className="p-8 text-center group hover:bg-orange-50/30 transition-colors">
              <div className="text-3xl md:text-4xl font-black text-[#1e293b] mb-2">{s.value}</div>
              <div className="text-xs font-black text-[#64748b] uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TRENDING EVENTS */}
      <section className="py-32 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div className="max-w-2xl">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-600 mb-4">Live Discovery</p>
              <h2 className="text-4xl md:text-6xl font-black text-[#1e293b] tracking-tight mb-6">Trending Near You</h2>
              <p className="text-lg text-[#64748b] leading-relaxed">
                Hand-picked experiences tailored for your city. From sold-out concerts to exclusive tech summits.
              </p>
            </div>
            <Link href="/events" className="group inline-flex items-center gap-3 text-lg font-bold text-orange-600 hover:text-orange-700 transition-all">
              View All Events
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-5 h-5 group-hover:translate-x-2 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"/>
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {featuredEvents.length === 0 ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="bg-slate-50 border border-slate-100 rounded-[32px] h-[400px] animate-pulse" />
              ))
            ) : (
              featuredEvents.slice(0, 3).map((evt: any) => {
                const minPrice = evt.ticketTiers?.length > 0 ? Math.min(...evt.ticketTiers.map((t: any) => t.price)) : 0;
                return (
                  <button
                    onClick={() => setSelectedEvent(evt)}
                    key={evt.id}
                    className="group bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm hover:shadow-2xl hover:border-orange-200 transition-all duration-500 text-left flex flex-col h-full cursor-pointer"
                  >
                    <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                      {evt.bannerUrl ? (
                        <img src={evt.bannerUrl} alt={evt.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-orange-100 to-amber-50 flex items-center justify-center">
                          <span className="text-orange-400 font-bold uppercase tracking-widest text-sm">Gatherly Event</span>
                        </div>
                      )}
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-xs font-black text-orange-600 shadow-sm uppercase tracking-wider">
                        {evt.category}
                      </div>
                    </div>
                    <div className="p-8 flex flex-col flex-1">
                      <div className="text-sm font-bold text-orange-600 mb-4">
                        {new Date(evt.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                      <h3 className="text-2xl font-black text-[#1e293b] mb-4 line-clamp-2 leading-tight group-hover:text-orange-600 transition-colors">
                        {evt.title}
                      </h3>
                      <p className="text-[#64748b] text-sm line-clamp-3 mb-8 leading-relaxed">
                        {evt.description}
                      </p>
                      <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#64748b]">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 opacity-50"><path d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/></svg>
                          {evt.city || evt.venueName}
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Tickets From</p>
                          <p className="text-xl font-black text-[#1e293b]">₹{minPrice.toLocaleString("en-IN")}</p>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* CORE FEATURES */}
      <section className="py-32 px-6 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]" />
        
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="text-center mb-24">
            <p className="text-sm font-black uppercase tracking-[0.4em] text-orange-500 mb-6">Capabilities</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-8">Built for Modern Organizers</h2>
            <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed">
              We&apos;ve removed every friction point in event management. Scaling from 10 to 10,000 attendees is now a single-click experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white/5 backdrop-blur-sm p-10 rounded-[40px] border border-white/10 hover:border-orange-500/50 hover:bg-white/10 transition-all duration-500 group">
                <div className={`w-16 h-16 rounded-2xl ${f.bg} ${f.color} flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-transform`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d={f.icon}/>
                  </svg>
                </div>
                <h3 className="text-2xl font-black mb-4">{f.title}</h3>
                <p className="text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-40 px-6 bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-100/50 rounded-full blur-[150px] opacity-60" />
        
        <div className="relative mx-auto max-w-4xl text-center">
          <h2 className="text-5xl md:text-7xl font-black text-[#1e293b] tracking-tight mb-10 leading-[1.1]">
            Ready to make your<br />next event iconic?
          </h2>
          <p className="text-xl text-[#64748b] mb-14 max-w-2xl mx-auto leading-relaxed">
            Join the community of forward-thinking organizers who are redefining the Indian event landscape with Gatherly.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-[24px] bg-[#f97316] px-12 py-6 text-xl font-black text-white shadow-2xl shadow-orange-500/40 hover:bg-[#fb923c] hover:scale-105 transition-all"
            >
              Get Started for Free
            </Link>
            <Link
              href="/about"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-[24px] border-2 border-slate-200 bg-white px-12 py-6 text-xl font-bold text-[#1e293b] hover:border-orange-400 transition-all"
            >
              Talk to Our Team
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0a0e17] text-white pt-24 pb-12 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-16 mb-24">
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center gap-3 mb-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600 text-white font-black text-2xl shadow-lg">
                  G
                </div>
                <span className="text-3xl font-black text-white tracking-tighter">Gather<span className="text-orange-500">ly</span></span>
              </Link>
              <p className="text-slate-400 text-lg leading-relaxed mb-10 max-w-sm">
                India&apos;s leading end-to-end event infrastructure. Empowering creators to deliver flawless experiences.
              </p>
              <div className="flex gap-5">
                {['twitter', 'linkedin', 'instagram', 'facebook'].map((social) => (
                  <a key={social} href={`#${social}`} className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-orange-600 hover:text-white transition-all text-slate-400">
                    <span className="sr-only">{social}</span>
                    <div className="w-5 h-5 bg-current opacity-60" style={{ maskImage: `url('https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/${social}.svg')`, maskSize: 'contain', maskRepeat: 'no-repeat' }} />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-black text-lg mb-8 uppercase tracking-widest text-white/50">Product</h4>
              <ul className="space-y-4 font-bold text-slate-400">
                <li><Link href="/events" className="hover:text-orange-500 transition">Browse Events</Link></li>
                <li><Link href="/register" className="hover:text-orange-500 transition">Host an Event</Link></li>
                <li><Link href="/features" className="hover:text-orange-500 transition">Capabilities</Link></li>
                <li><Link href="/pricing" className="hover:text-orange-500 transition">Pricing</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-black text-lg mb-8 uppercase tracking-widest text-white/50">Company</h4>
              <ul className="space-y-4 font-bold text-slate-400">
                <li><Link href="/about" className="hover:text-orange-500 transition">Our Story</Link></li>
                <li><Link href="/careers" className="hover:text-orange-500 transition">Careers</Link></li>
                <li><Link href="/blog" className="hover:text-orange-500 transition">Insights</Link></li>
                <li><Link href="/contact" className="hover:text-orange-500 transition">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-black text-lg mb-8 uppercase tracking-widest text-white/50">Legal</h4>
              <ul className="space-y-4 font-bold text-slate-400">
                <li><Link href="/privacy" className="hover:text-orange-500 transition">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-orange-500 transition">Terms of Service</Link></li>
                <li><Link href="/support" className="hover:text-orange-500 transition">Support Center</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-12 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-500 text-sm font-bold">
            <p>&copy; {new Date().getUTCFullYear()} Gatherly Systems Pvt Ltd. Built with pride in India.</p>
            <div className="flex gap-10">
              <span>Security Verified</span>
              <span>ISO 27001 Certified</span>
            </div>
          </div>
        </div>
      </footer>

      {/* EVENT MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
          <div className="absolute inset-0 bg-[#0a0e17]/80 backdrop-blur-md animate-fade-in" onClick={() => setSelectedEvent(null)} />
          <div className="relative bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in">
            <button onClick={() => setSelectedEvent(null)} className="absolute top-6 right-6 w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors z-20">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-6 h-6"><path d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
            
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="relative h-64 lg:h-full min-h-[300px]">
                {selectedEvent.bannerUrl ? (
                  <img src={selectedEvent.bannerUrl} alt={selectedEvent.title} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
                    <span className="text-white/30 text-5xl font-black italic">G</span>
                  </div>
                )}
              </div>
              
              <div className="p-10 lg:p-14">
                <div className="flex items-center gap-3 mb-6">
                  <span className="bg-orange-100 text-orange-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
                    {selectedEvent.category}
                  </span>
                </div>
                
                <h2 className="text-3xl md:text-4xl font-black text-[#1e293b] mb-6 leading-tight">{selectedEvent.title}</h2>
                <div className="flex flex-col gap-4 text-[#64748b] mb-10 font-bold">
                  <div className="flex items-center gap-3">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 opacity-60"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    {new Date(selectedEvent.startDate).toLocaleDateString("en-IN", { weekday: 'long', day: 'numeric', month: 'long' })}
                  </div>
                  <div className="flex items-center gap-3">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 opacity-60"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    Starts {new Date(selectedEvent.startDate).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                <p className="text-slate-600 mb-12 leading-relaxed text-lg whitespace-pre-wrap">
                  {selectedEvent.description}
                </p>

                <div className="bg-slate-50 p-8 rounded-[32px] border-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div>
                    <p className="text-xs font-black uppercase text-slate-400 tracking-widest mb-1">Starting From</p>
                    <p className="text-3xl font-black text-[#1e293b]">₹{modalMinPrice.toLocaleString("en-IN")}</p>
                  </div>
                  <Link
                    href={`/checkout/${selectedEvent.id}`}
                    className="w-full sm:w-auto bg-[#f97316] text-white px-10 py-4 rounded-[20px] font-black text-center shadow-xl shadow-orange-500/30 hover:bg-[#fb923c] transition-all"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GLOBAL ANIMATION STYLES */}
      <style jsx global>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scale-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
        .animate-fade-in { animation: fade-in 0.8s ease-out forwards; }
        .animate-slide-up { animation: slide-up 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
        .animate-scale-in { animation: scale-in 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
      `}</style>
    </div>
  );
}
