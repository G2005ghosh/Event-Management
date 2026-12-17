"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchEvents } from "@/lib/api";
import { HeroSection } from "@/components/HeroSection";

const STATS = [
  { value: "50K+", label: "Events Hosted" },
  { value: "2.4M+", label: "Tickets Sold" },
  { value: "180+", label: "Indian Cities" },
  { value: "98%", label: "Satisfaction Rate" },
];

const FEATURES = [
  { title: "Real-Time Analytics", desc: "Live dashboards tracking sales, revenue, and attendance as they happen.", color: "text-[#f97316]", bg: "bg-orange-100", icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" },
  { title: "Smart Ticketing", desc: "Multiple tiers, promo codes, early bird pricing - all configurable in minutes.", color: "text-teal-600", bg: "bg-teal-100", icon: "M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" },
  { title: "QR Check-In", desc: "Contactless, fraud-proof entry - attendees just scan and walk in.", color: "text-emerald-600", bg: "bg-emerald-100", icon: "M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" },
  { title: "INR Payments", desc: "UPI, cards, net banking, wallets - all in rupees, zero currency headaches.", color: "text-amber-600", bg: "bg-amber-100", icon: "M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" },
];

const TESTIMONIALS = [
  {
    name: "Aarav Sharma",
    role: "Lead Event Director, TechCon India",
    quote: "Gatherly revolutionized our 5,000-attendee conference ticketing. The instant QR check-in eliminated venue queues completely.",
    avatar: "https://i.pravatar.cc/100?img=33"
  },
  {
    name: "Priya Sundaram",
    role: "Founder, Sunburn Festival Goa",
    quote: "Real-time revenue telemetry allowed us to monitor ticket tier sales across all 3 days effortlessly. Payouts were lightning fast.",
    avatar: "https://i.pravatar.cc/100?img=47"
  },
  {
    name: "Rohan Verma",
    role: "Community Lead, DevFest Bengaluru",
    quote: "The interface is super slick and reliable. Our attendees love the digital pass and fast Razorpay checkout.",
    avatar: "https://i.pravatar.cc/100?img=12"
  }
];

const STEPS = [
  { num: "1", title: "Discover", desc: "Find events across India by city or category.", color: "text-[#f97316]", bg: "bg-orange-50" },
  { num: "2", title: "Book", desc: "Pay securely via UPI or card & get your e-ticket.", color: "text-teal-600", bg: "bg-teal-50" },
  { num: "3", title: "Experience", desc: "Scan your QR at the venue. Enjoy the moment.", color: "text-emerald-600", bg: "bg-emerald-50" },
];

export default function HomePage() {
  const router = useRouter();
  const [featuredEvents, setFeaturedEvents] = useState<any[]>([]);

  useEffect(() => {
    fetchEvents({ status: "published" }).then((data) => {
      setFeaturedEvents(Array.isArray(data) ? data : []);
    }).catch(() => setFeaturedEvents([]));
  }, []);

  return (
    <div className="bg-[#f8fafc] text-[#1e293b] overflow-x-hidden selection:bg-orange-200">
      <HeroSection />

      {/* STATS STRIP */}
      <section className="bg-white border-y border-slate-100 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-50">
            {STATS.map((s) => (
              <div key={s.label} className="p-8 text-center group">
                <div className="text-4xl sm:text-5xl font-black text-[#1e293b] mb-2 group-hover:text-[#f97316] transition-colors duration-500">{s.value}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-32 px-4 sm:px-6 bg-[#f8fafc]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#f97316] mb-4">Core Ecosystem</p>
            <h2 className="text-4xl sm:text-6xl font-black text-[#1e293b] tracking-tight mb-6 leading-tight">Everything to run<br/>epic events</h2>
            <div className="h-1.5 w-20 bg-gradient-to-r from-[#f97316] to-amber-400 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="bg-white rounded-[2rem] p-10 border border-slate-100 shadow-sm hover:border-orange-200 hover:shadow-2xl hover:shadow-orange-500/5 transition-all duration-500 group relative overflow-hidden"
              >
                <div className={`w-16 h-16 rounded-2xl ${f.bg} ${f.color} flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d={f.icon}/>
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-[#1e293b] mb-4 tracking-tight group-hover:text-[#f97316] transition-colors">{f.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium">{f.desc}</p>
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange-50/50 to-transparent -translate-y-full group-hover:translate-y-0 transition-transform duration-700 rounded-bl-full"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-32 px-4 sm:px-6 bg-white border-y border-slate-50">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="lg:w-1/2">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#f97316] mb-4">Onboarding Flow</p>
              <h2 className="text-4xl sm:text-6xl font-black text-[#1e293b] tracking-tight mb-8 leading-tight">Simple steps to event success</h2>
              <p className="text-slate-500 text-lg mb-10 leading-relaxed">
                We've distilled the complexity of event management into three intuitive phases, designed for speed and reliability.
              </p>
              <div className="flex gap-4">
                <button className="px-8 py-4 bg-[#1e293b] text-white rounded-2xl font-bold shadow-xl hover:bg-black transition-all">Get Started</button>
                <button className="px-8 py-4 border-2 border-slate-100 rounded-2xl font-bold hover:bg-slate-50 transition-all">Documentation</button>
              </div>
            </div>

            <div className="lg:w-1/2 grid gap-6">
              {STEPS.map((step) => (
                <div key={step.num} className="flex items-center gap-8 p-8 rounded-[2rem] bg-slate-50/50 border border-slate-100 hover:bg-white hover:border-orange-100 hover:shadow-xl hover:shadow-orange-500/5 transition-all duration-500 group">
                  <div className={`w-20 h-20 shrink-0 rounded-2xl ${step.bg} ${step.color} flex items-center justify-center text-3xl font-black shadow-inner group-hover:scale-110 transition-transform duration-500`}>
                    {step.num}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#1e293b] mb-1 group-hover:text-[#f97316] transition-colors">{step.title}</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING EVENTS SECTION */}
      <section className="py-32 px-4 sm:px-6 bg-[#f8fafc]">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#f97316] mb-4">Marketplace</p>
              <h2 className="text-4xl sm:text-6xl font-black text-[#1e293b] tracking-tight leading-tight">Trending Events<br/>Near You</h2>
            </div>
            <Link href="/events" className="inline-flex items-center gap-4 text-sm font-black text-[#f97316] hover:text-[#ea580c] transition-all group">
              VIEW ALL EVENTS
              <span className="w-10 h-10 rounded-full border-2 border-orange-100 flex items-center justify-center group-hover:bg-[#f97316] group-hover:text-white group-hover:border-[#f97316] transition-all">&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {featuredEvents.length === 0 ? (
              <div className="col-span-3 py-20 text-center bg-white rounded-[3rem] border border-slate-100">
                <p className="text-slate-400 font-bold text-xl uppercase tracking-widest">No active events found</p>
              </div>
            ) : (
              featuredEvents.slice(0, 3).map((evt: any) => {
                const minPrice = evt.ticketTiers?.length > 0 ? Math.min(...evt.ticketTiers.map((t: any) => t.price)) : 0;
                return (
                  <button
                    key={evt.id}
                    className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden text-left flex flex-col shadow-sm hover:shadow-2xl hover:border-orange-100 transition-all cursor-pointer group"
                  >
                    <div className="h-64 w-full bg-slate-100 relative overflow-hidden">
                      {evt.bannerUrl ? (
                        <img src={evt.bannerUrl} alt={evt.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center text-[#f97316]/30 font-black text-4xl">G</div>
                      )}
                      <div className="absolute top-6 left-6 px-4 py-2 bg-white/90 backdrop-blur-md rounded-xl text-[10px] font-black uppercase tracking-widest text-[#f97316] shadow-sm">{evt.category}</div>
                    </div>
                    <div className="p-8 flex flex-col flex-1">
                      <h3 className="font-black text-2xl text-[#1e293b] mb-3 line-clamp-1 group-hover:text-[#f97316] transition-colors">{evt.title}</h3>
                      <p className="text-slate-500 font-medium line-clamp-2 mb-8 leading-relaxed">{evt.description}</p>
                      <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{evt.city || "Various Cities"}</span>
                        </div>
                        <span className="font-black text-2xl text-[#1e293b]">₹{minPrice.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="py-32 px-4 sm:px-6 bg-[#f1f5f9] border-y border-slate-200/50">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#f97316] mb-4">Voice of Community</p>
            <h2 className="text-4xl sm:text-5xl font-black text-[#1e293b] tracking-tight">Trusted by Industry Leaders</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm flex flex-col justify-between group">
                <div className="mb-10">
                  <svg className="w-10 h-10 text-orange-100 mb-6" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H16.017C14.9124 8 14.017 7.10457 14.017 6V3L14.017 3C15.1216 3 16.017 3.89543 16.017 5V6H19.017C20.6739 6 22.017 7.34315 22.017 9V15C22.017 16.6569 20.6739 18 19.017 18H17.017L17.017 21L14.017 21ZM2.01697 21L2.01697 18C2.01697 16.8954 2.9124 16 4.01697 16H7.01697C7.56925 16 8.01697 15.5523 8.01697 15V9C8.01697 8.44772 7.56925 8 7.01697 8H4.01697C2.9124 8 2.01697 7.10457 2.01697 6V3L2.01697 3C3.12154 3 4.01697 3.89543 4.01697 5V6H7.01697C8.67382 6 10.017 7.34315 10.017 9V15C10.017 16.6569 8.67382 18 7.01697 18H5.01697L5.01697 21L2.01697 21Z"/></svg>
                  <p className="text-[#1e293b] text-xl font-medium leading-relaxed italic">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="flex items-center gap-5 pt-8 border-t border-slate-50">
                  <img src={t.avatar} alt={t.name} className="w-16 h-16 rounded-2xl border-4 border-slate-50 shadow-md group-hover:scale-110 transition-transform duration-500" />
                  <div>
                    <p className="font-black text-[#1e293b] text-lg">{t.name}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-40 px-4 sm:px-6 bg-white relative overflow-hidden">
        <div className="relative mx-auto max-w-4xl text-center">
          <h2 className="text-5xl sm:text-7xl font-black text-[#1e293b] tracking-tight mb-8 leading-tight">
            Ready to build your<br/>next great event?
          </h2>
          <p className="text-slate-500 text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
            Join 50,000+ organizers who scale their event operations with Gatherly's professional infrastructure.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-2xl bg-[#f97316] px-10 py-5 text-lg font-black text-white shadow-2xl shadow-orange-500/30 hover:bg-[#ea580c] hover:-translate-y-1 transition-all active:scale-95"
            >
              Start Planning Now
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-100 bg-white px-10 py-5 text-lg font-black text-[#1e293b] hover:border-orange-200 hover:text-[#f97316] transition-all shadow-sm active:scale-95"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}