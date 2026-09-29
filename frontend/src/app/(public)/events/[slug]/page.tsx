"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { fetchEventBySlug } from "@/lib/api";
import { EventItem } from "@/types/event";

export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchEventBySlug(slug)
      .then((data) => {
        if (data) {
          setEvent(data);
          setSelectedTierId(data.ticketTiers?.[0]?.id ?? "");
          // â”€â”€ Cache event so checkout page skips its own fetch â”€â”€
          try {
            sessionStorage.setItem(`event_${data.id}`, JSON.stringify(data));
          } catch {}
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));

    // â”€â”€ Preload Razorpay script now so checkout feels instant â”€â”€
    if (!document.querySelector('script[src*="razorpay"]')) {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      document.head.appendChild(s);
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-100 to-indigo-100 mb-4 animate-pulse">
            <svg className="h-10 w-10 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <p className="text-sm font-bold text-slate-600">Loading event...</p>
        </div>
      </div>
    );
  }

  if (notFound || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h1 className="text-3xl font-black text-slate-900 mb-3">Event Not Found</h1>
          <p className="text-slate-500 mb-6">This event doesn&apos;t exist or has been removed.</p>
          <Link href="/events" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700 transition">
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const startDate = new Date(event.startDate);
  const dateStr = startDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const timeStr = startDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const selectedTier = event.ticketTiers?.find((t) => t.id === selectedTierId) || event.ticketTiers?.[0];
  const subtotal = (selectedTier?.price ?? 0) * quantity;

  return (
    <div className="min-h-screen bg-white">

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          IMMERSIVE HERO WITH PARALLAX & FLOATING TICKET WIDGET
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="relative w-full min-h-[90vh] flex items-center overflow-hidden">

        {/* Background */}
        <div className="absolute inset-0 z-0">
          {event.bannerUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={event.bannerUrl} alt={event.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-transparent" />
            </>
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-blue-400 blur-[120px]" />
                <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-purple-400 blur-[120px]" />
              </div>
            </div>
          )}
        </div>

        {/* Content container */}
        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 lg:px-16 py-20 flex flex-col lg:flex-row gap-12 items-center">

          {/* â”€â”€ LEFT: Event info â”€â”€ */}
          <div className="flex-1 text-white max-w-3xl animate-slide-in-left">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/70 mb-6">
              <Link href="/events" className="hover:text-white transition">Events</Link>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
              <span className="text-white">{event.category}</span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6 drop-shadow-2xl">
              {event.title}
            </h1>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-lg font-semibold">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 9v7.5" />
                  </svg>
                </div>
                <div>
                  <p className="text-white/80 text-xs uppercase tracking-wider font-bold">Date & Time</p>
                  <p>{dateStr} â€¢ {timeStr}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-lg font-semibold">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white/80 text-xs uppercase tracking-wider font-bold">Venue</p>
                  <p>{event.isVirtual ? "Virtual Event" : event.venueName}</p>
                  {!event.isVirtual && event.address && (
                    <p className="text-sm text-white/60 mt-0.5">{event.address}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 px-5 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white font-black text-lg">
                {((event as any).organizer?.user?.name || "G").charAt(0)}
              </div>
              <div>
                <p className="text-xs text-white/60 font-bold uppercase tracking-wider">Organized by</p>
                <p className="font-bold">{(event as any).organizer?.user?.name || "Gatherly Events"}</p>
              </div>
            </div>
          </div>

          {/* â”€â”€ RIGHT: Floating glass ticket widget â”€â”€ */}
          <div className="w-full lg:w-[460px] shrink-0 animate-slide-in-right">
            <div className="relative rounded-[2rem] bg-white/95 backdrop-blur-2xl border border-white/60 shadow-2xl p-8 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-purple-50/50 pointer-events-none" />

              <div className="relative z-10">
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-800 mb-6">Select Your Tickets</h2>

                <div className="space-y-3 mb-6">
                  {event.ticketTiers?.map((tier) => {
                    const isSelected = selectedTierId === tier.id;
                    const soldOut = tier.quantitySold >= tier.quantityTotal;
                    return (
                      <button
                        key={tier.id}
                        onClick={() => !soldOut && setSelectedTierId(tier.id)}
                        disabled={soldOut}
                        className={`w-full text-left rounded-2xl p-4 border-2 transition-all duration-300 ${
                          soldOut
                            ? "border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed"
                            : isSelected
                            ? "border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg shadow-blue-500/20"
                            : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-900 text-base">{tier.name}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{tier.quantitySold}/{tier.quantityTotal} sold</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black text-slate-900">
                              {tier.price === 0 ? "FREE" : `â‚¹${tier.price.toLocaleString("en-IN")}`}
                            </p>
                            {soldOut && (
                              <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded-full mt-1">
                                Sold Out
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedTier && (
                  <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-4 mb-6">
                    <span className="text-sm font-bold text-slate-700">Quantity</span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition"
                      >âˆ’</button>
                      <span className="text-lg font-bold text-slate-900 w-8 text-center">{quantity}</span>
                      <button
                        onClick={() => setQuantity(Math.min(10, quantity + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition"
                      >+</button>
                    </div>
                  </div>
                )}

                <div className="border-t border-slate-200 pt-6 mb-6">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="font-bold text-slate-900">
                      {subtotal === 0 ? "Free" : `â‚¹${subtotal.toLocaleString("en-IN")}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm mb-4">
                    <span className="text-slate-600">Platform Fee</span>
                    <span className="font-bold text-emerald-600">â‚¹0</span>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    <span className="text-base font-black uppercase tracking-wider text-slate-900">Total</span>
                    <span className="text-2xl font-black text-slate-900">
                      {subtotal === 0 ? "Free" : `â‚¹${subtotal.toLocaleString("en-IN")}`}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/checkout/${event.id}?tier=${selectedTierId}`}
                  prefetch={true}
                  className="group relative block w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 py-4 text-center text-base font-black text-white shadow-xl shadow-blue-500/40 hover:shadow-2xl hover:shadow-blue-500/50 hover:scale-[1.02] transition-all duration-300 overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative flex items-center justify-center gap-2">
                    BOOK NOW
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                </Link>

                <p className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-4 flex items-center justify-center gap-1.5">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                  Secure Payment
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          DETAILS SECTION
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

          {/* About */}
          <div className="animate-fade-in-up">
            <h2 className="text-4xl font-black text-slate-900 mb-6 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                </svg>
              </span>
              About the Event
            </h2>
            <div className="prose prose-lg text-slate-600 leading-relaxed whitespace-pre-line">
              {event.description}
            </div>
          </div>

          {/* Speakers & Schedule */}
          <div className="space-y-16">
            {(event as any).speakers?.length > 0 && (
              <div className="animate-fade-in-up">
                <h2 className="text-4xl font-black text-slate-900 mb-8 flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                    </svg>
                  </span>
                  Speakers
                </h2>
                <div className="grid grid-cols-2 gap-6">
                  {(event as any).speakers.map((spk: any) => (
                    <div key={spk.id} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all duration-300">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-xl">
                        {spk.name?.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">{spk.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{spk.title || "Speaker"}</p>
                        {spk.company && <p className="text-xs text-blue-600 font-semibold mt-1">{spk.company}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(event as any).sessions?.length > 0 && (
              <div className="animate-fade-in-up">
                <h2 className="text-4xl font-black text-slate-900 mb-8 flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                  </span>
                  Schedule
                </h2>
                <div className="relative space-y-6 border-l-2 border-slate-200 pl-8 ml-6">
                  {(event as any).sessions.map((s: any, idx: number) => (
                    <div key={s.id} className="relative">
                      <div className="absolute -left-[37px] top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 ring-4 ring-white">
                        <span className="text-white text-xs font-black">{idx + 1}</span>
                      </div>
                      <div className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-blue-200 hover:shadow-lg transition-all duration-300">
                        <p className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">
                          {new Date(s.startTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                        <p className="font-bold text-slate-900 text-lg mb-1">{s.title}</p>
                        {(s.speaker || s.room) && (
                          <p className="text-sm text-slate-500 flex items-center gap-2">
                            {s.speaker?.name && <span>{s.speaker.name}</span>}
                            {s.speaker && s.room && <span>â€¢</span>}
                            {s.room && <span>{s.room}</span>}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}

