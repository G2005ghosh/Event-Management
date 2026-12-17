"use client";

import { useState, useEffect, useRef } from "react"
import Link from "next/link";

const HERO_TICKETS = [
  {
    type: "VIP ACCESS",
    id: "#GH-2026",
    title: "Sunburn Festival",
    location: "Vagator Beach, Goa",
    date: "Dec 27, 2026",
    time: "16:00 IST",
    admit: "1 Person",
    gradient: "from-orange-500 via-amber-500 to-orange-600",
    badge1Label: "Telemetry",
    badge1Value: "99.9% Sold",
    badge2Subtitle: "Live Stream",
    badge2Title: "4K Dolby Atmos",
    badge2IconBg: "bg-orange-500",
  },
  {
    type: "KEYNOTE PASS",
    id: "#BLR-332",
    title: "React India Summit",
    location: "Whitefield, Bengaluru",
    date: "Nov 15, 2026",
    time: "09:00 IST",
    admit: "2 Persons",
    gradient: "from-blue-600 via-indigo-600 to-violet-600",
    badge1Label: "Access",
    badge1Value: "All Stages",
    badge2Subtitle: "Workshop",
    badge2Title: "Server Components",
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
    gradient: "from-rose-600 via-pink-600 to-purple-700",
    badge1Label: "Status",
    badge1Value: "VIP Lounge",
    badge2Subtitle: "Exclusive",
    badge2Title: "Backstage Pass",
    badge2IconBg: "bg-rose-500",
  }
];

export function HeroSection() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [ticketIdx, setTicketIdx] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouse = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener("mousemove", onMouse, { passive: true });

    const ticketInterval = setInterval(() => {
      setTicketIdx(prev => (prev + 1) % HERO_TICKETS.length);
    }, 4500);

    return () => {
      window.removeEventListener("mousemove", onMouse);
      clearInterval(ticketInterval);
    };
  }, []);

  const rotateX = mousePos.y * -10;
  const rotateY = mousePos.x * 10;

  return (
    <div className="font-sans min-h-screen bg-[#070b14] text-slate-100 overflow-hidden relative selection:bg-orange-500/30">
      
      {/* Next-Gen Aurora & Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-orange-600/15 via-amber-500/10 to-transparent blur-[160px] animate-pulse-slow" />
        <div className="absolute bottom-[10%] right-[10%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-br from-indigo-600/15 via-purple-600/10 to-transparent blur-[160px] animate-float-slow" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(249,115,22,0.12),rgba(7,11,20,0))] pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
      </div>

      {/* Hero Content */}
      <header ref={heroRef} className="relative z-10 max-w-7xl mx-auto px-6 py-24 md:py-36">
        <div className="grid lg:grid-cols-12 gap-16 items-center">
          
          {/* Left Column: High-Impact Typography & CTAs */}
          <div className="lg:col-span-7 text-left space-y-8">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/30 backdrop-blur-2xl text-orange-400 text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-orange-500/10">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
              </span>
              Next-Gen Enterprise Event OS
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.02]">
              Architecting <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 filter drop-shadow-[0_0_35px_rgba(249,115,22,0.3)]">
                Extraordinary Events
              </span>
            </h1>

            <p className="text-slate-400 text-lg md:text-xl font-medium max-w-xl leading-relaxed">
              Empowering visionary organizers with real-time telemetry, contactless QR check-in, and lightning-fast INR checkout. Join 50,000+ elite events worldwide.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-4">
              <Link
                href="/register"
                className="group relative inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 px-9 py-5 text-base font-black text-white shadow-2xl shadow-orange-600/40 hover:shadow-orange-600/60 hover:-translate-y-1 transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                </svg>
                Launch Free Event
              </Link>
              <a
                href="#schedule"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 backdrop-blur-xl px-8 py-5 text-base font-bold text-slate-300 hover:text-white hover:border-orange-500/50 hover:bg-slate-800 transition-all shadow-xl"
              >
                Explore Roadmap
              </a>
            </div>

            <div className="pt-6 flex items-center gap-6 border-t border-slate-800/80">
              <div className="flex -space-x-3">
                {["33", "47", "12", "25", "64"].map((img, i) => (
                  <img
                    key={i}
                    src={`https://i.pravatar.cc/100?img=${img}`}
                    alt="User"
                    className="w-10 h-10 rounded-full border-2 border-slate-900 shadow-lg object-cover"
                  />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                  {"★★★★★".split("").map((s, i) => <span key={i}>{s}</span>)}
                  <span className="text-slate-300 ml-1">4.9/5 rating</span>
                </div>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Trusted by industry leaders in 45 countries</p>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Interactive Ticket Carousel with Bento Depth */}
          <div className="lg:col-span-5 flex justify-center items-center h-[520px] perspective-1200">
            <div
              className="relative w-full max-w-md aspect-[3/4] preserve-3d transition-transform duration-300 ease-out"
              style={{
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
              }}
            >
              {/* Outer decorative ambient glow ring */}
              <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-r from-orange-500/20 to-indigo-500/20 blur-2xl opacity-75 pointer-events-none animate-pulse-slow" />

              {/* Ticket Cards Carousel */}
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
                        className="absolute inset-4 rounded-[2.5rem] bg-[#0c101d] border border-slate-800/90 shadow-[0_30px_90px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col backface-hidden backdrop-blur-2xl"
                      >
                        <div className={`h-48 bg-gradient-to-br ${t.gradient} p-7 flex flex-col justify-between text-white relative overflow-hidden shadow-lg`}>
                          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-15"></div>
                          <div className="absolute top-0 right-0 w-48 h-48 bg-white/15 rounded-full blur-3xl -translate-y-16 translate-x-16" />

                          <div className="flex justify-between items-start z-10">
                            <span className="bg-black/30 backdrop-blur-xl px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-white/20 shadow-inner">
                              {t.type}
                            </span>
                            <span className="text-white/90 text-xs font-mono font-black tracking-widest">{t.id}</span>
                          </div>
                          <div className="z-10">
                            <h3 className="text-2xl sm:text-3xl font-black mb-1 tracking-tight">{t.title}</h3>
                            <p className="text-xs text-orange-100 font-bold uppercase tracking-wider">{t.location}</p>
                          </div>
                        </div>

                        <div className="flex-1 p-7 bg-[#0c101d] relative flex flex-col justify-between">
                          <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-[#070b14] -translate-x-3 -translate-y-3" />
                          <div className="absolute right-0 top-0 w-6 h-6 rounded-full bg-[#070b14] translate-x-3 -translate-y-3" />
                          <div className="border-t-2 border-dashed border-slate-800/80 absolute top-0 left-6 right-6" />

                          <div className="grid grid-cols-2 gap-4 mt-2">
                            <div>
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mb-1">Date</p>
                              <p className="font-black text-white text-base">{t.date}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mb-1">Time</p>
                              <p className="font-black text-white text-base">{t.time}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 pt-4 border-t border-slate-800/60 mt-4">
                            <div className="w-16 h-16 bg-slate-900 rounded-2xl p-2 border border-slate-800 shadow-inner shrink-0 flex items-center justify-center">
                              <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')] bg-cover opacity-70 invert" />
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mb-0.5">Admit Pass</p>
                              <p className="text-xl font-black text-white">{t.admit}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Floating badge 1 */}
                      <div
                        className="absolute top-6 right-[-15px] w-40 rounded-2xl bg-slate-900/90 backdrop-blur-2xl shadow-2xl border border-slate-800 p-4"
                        style={{ transform: "translateZ(90px) rotate(-6deg)" }}
                      >
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center mb-2 shadow-lg">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/>
                          </svg>
                        </div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t.badge1Label}</p>
                        <p className="font-black text-white text-xs">{t.badge1Value}</p>
                      </div>

                      {/* Floating badge 2 */}
                      <div
                        className="absolute bottom-12 left-[-25px] w-44 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 shadow-2xl border border-slate-800 p-4 text-white"
                        style={{ transform: "translateZ(110px) rotate(4deg)" }}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl ${t.badge2IconBg} flex items-center justify-center shadow-lg shrink-0 font-bold`}>
                            ⚡
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t.badge2Subtitle}</p>
                            <p className="font-bold text-xs text-white">{t.badge2Title}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Bento Grid Architecture Section (Stats & Features) */}
      <section className="relative z-10 py-32 bg-slate-950/80 backdrop-blur-2xl border-t border-slate-800/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
            <span className="text-xs font-black uppercase tracking-[0.25em] text-orange-400 bg-orange-500/10 px-4 py-1.5 rounded-full border border-orange-500/20 shadow-lg shadow-orange-500/5">
              Bento Architecture
            </span>
            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight">
              Why Choose Our Platform
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed">
              Engineered for uncompromising scale, zero-latency QR validation, and delightful attendee experiences.
            </p>
          </div>

          {/* Bento Grid Container */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 perspective-1200">
            
            {/* Bento Card 1: Organizer Tools */}
            <div className="card-3d-interactive group relative rounded-[2.5rem] bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-slate-950 p-10 border border-slate-800/90 shadow-2xl hover:border-orange-500/50 transition-all duration-700 overflow-hidden flex flex-col justify-between">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem] pointer-events-none" />
              <div className="card-inner relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-orange-500/20 transition-all shadow-inner">
                  <svg className="w-8 h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zM9 9l2 2 4-4m5.618-4.016a2.25 2.25 0 012.846 2.32m-2.846 2.32a5.25 5.25 0 01-5.33 0"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-white mb-4 tracking-tight group-hover:text-orange-400 transition-colors">Organizer Suite</h3>
                <p className="text-slate-400 leading-relaxed font-medium">Granular role-based permissions, multi-tier pricing, and automated attendee communications in one seamless dashboard.</p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-orange-400 font-bold">
                <span>⚡ INSTANT PROVISIONING</span>
                <span>→</span>
              </div>
            </div>

            {/* Bento Card 2: Attendee Experience */}
            <div className="card-3d-interactive group relative rounded-[2.5rem] bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-slate-950 p-10 border border-slate-800/90 shadow-2xl hover:border-orange-500/50 transition-all duration-700 overflow-hidden flex flex-col justify-between">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem] pointer-events-none" />
              <div className="card-inner relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-amber-500/20 transition-all shadow-inner">
                  <svg className="w-8 h-8 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-white mb-4 tracking-tight group-hover:text-amber-400 transition-colors">Attendee Experience</h3>
                <p className="text-slate-400 leading-relaxed font-medium">Smart agendas, lightning-fast QR badge check-in, and offline-ready mobile digital passes for frictionless venue entry.</p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-amber-400 font-bold">
                <span>🛡️ FRAUD PROOF QR</span>
                <span>→</span>
              </div>
            </div>

            {/* Bento Card 3: Real-Time Telemetry */}
            <div className="card-3d-interactive group relative rounded-[2.5rem] bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-slate-950 p-10 border border-slate-800/90 shadow-2xl hover:border-orange-500/50 transition-all duration-700 overflow-hidden flex flex-col justify-between">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem] pointer-events-none" />
              <div className="card-inner relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-indigo-500/20 transition-all shadow-inner">
                  <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-white mb-4 tracking-tight group-hover:text-indigo-400 transition-colors">Live Telemetry</h3>
                <p className="text-slate-400 leading-relaxed font-medium">Live revenue graphs, conversion tracking, and real-time footfall heatmaps powered by enterprise-grade backend infrastructure.</p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-indigo-400 font-bold">
                <span>📊 SUB-SECOND ANALYTICS</span>
                <span>→</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Schedule Section */}
      <section id="schedule" className="py-32 bg-slate-950 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-black uppercase tracking-[0.25em] text-orange-400 bg-orange-500/10 px-4 py-1.5 rounded-full border border-orange-500/20">
                Timeline
              </span>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                Event Schedule
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed">
                Full two-day immersive schedule featuring keynote visionaries, specialized breakout sessions, and exclusive networking mixers.
              </p>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className="card-modern-elevated bg-slate-900/80 border border-slate-800 p-6 rounded-3xl hover:border-orange-500/40 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 flex-shrink-0 font-bold">
                    01
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">9:00 AM - 10:00 AM</h3>
                    <p className="text-sm text-slate-400">Opening Keynote: The Future of Global Gatherings</p>
                  </div>
                </div>
                <p className="text-xs font-mono text-orange-400/80 mt-3 pl-16">Main Hall A • Live Streaming Enabled</p>
              </div>

              <div className="card-modern-elevated bg-slate-900/80 border border-slate-800 p-6 rounded-3xl hover:border-orange-500/40 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 flex-shrink-0 font-bold">
                    02
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">10:15 AM - 11:15 AM</h3>
                    <p className="text-sm text-slate-400">Industry Panels: Scaling Event Infrastructure</p>
                  </div>
                </div>
                <p className="text-xs font-mono text-orange-400/80 mt-3 pl-16">Main Hall A • Q&A Session Included</p>
              </div>

              <div className="card-modern-elevated bg-slate-900/80 border border-slate-800 p-6 rounded-3xl hover:border-orange-500/40 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 flex-shrink-0 font-bold">
                    03
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">11:30 AM - 12:30 PM</h3>
                    <p className="text-sm text-slate-400">Workshop Sessions: Hands-on Ticketing & QR Automation</p>
                  </div>
                </div>
                <p className="text-xs font-mono text-orange-400/80 mt-3 pl-16">Breakout Rooms • Laptops Required</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action - 3D Perspective Box */}
      <section className="py-32 bg-slate-950 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="card-3d-interactive relative rounded-[3rem] bg-gradient-to-br from-orange-600 via-amber-600 to-orange-700 p-12 md:p-16 shadow-2xl overflow-hidden border border-orange-400/30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_50%)] pointer-events-none" />
            <div className="card-inner relative z-10 space-y-6">
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
                Ready to Transform <br />Your Event Experience?
              </h2>
              <p className="text-orange-100 text-lg max-w-xl mx-auto font-medium">
                Join thousands of elite organizers who've elevated their events with our next-generation platform. Start building today.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Link
                  href="/register"
                  className="rounded-2xl bg-slate-950 text-white px-8 py-4 font-black text-sm hover:bg-slate-900 shadow-2xl transition-all"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/events"
                  className="rounded-2xl border border-white/30 bg-white/10 backdrop-blur-md px-8 py-4 font-black text-sm text-white hover:bg-white/20 transition-all"
                >
                  Explore All Events
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
