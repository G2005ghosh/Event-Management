import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchEventBySlug } from "@/lib/api";
import { EventItem } from "@/types/event";

async function getEvent(slug: string): Promise<EventItem | null> {
  try {
    return await fetchEventBySlug(slug);
  } catch {
    return null;
  }
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);
  
  const dateStr = startDate.toLocaleDateString("en-US", { month: "long", day: "numeric" }) + " - " + endDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const timeStr = startDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-200">
      
      {/* ── IMMERSIVE FULL-BLEED HERO ── */}
      <div className="relative w-full min-h-[85vh] flex items-center pt-20">
        
        {/* Background Layer */}
        {event.bannerUrl ? (
          <div className="absolute inset-0 z-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover" />
            {/* White overlay ONLY on the left for text, completely transparent on the right for the glass effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent" />
          </div>
        ) : (
          <div className="absolute inset-0 z-0 overflow-hidden bg-slate-50">
            {/* If no image, create a colorful abstract background so the glass effect actually has something to blur! */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[70%] rounded-full bg-blue-100/60 blur-[100px]" />
            <div className="absolute bottom-[-10%] right-[-5%] w-[60%] h-[60%] rounded-full bg-purple-100/60 blur-[120px]" />
            <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] rounded-full bg-cyan-100/50 blur-[80px]" />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/60 to-white/10" />
          </div>
        )}

        {/* Hero Content Container */}
        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 lg:px-16 flex flex-col lg:flex-row gap-12 lg:gap-8 justify-between items-center py-16">
          
          {/* Left Column: Title & Info */}
          <div className="w-full lg:w-1/2 text-slate-900 pr-0 lg:pr-12">
            <h1 className="font-serif text-6xl md:text-7xl lg:text-[6rem] font-bold text-[#1e1b18] tracking-tight leading-[0.9] mb-10 uppercase drop-shadow-sm">
              {event.title}
            </h1>
            
            <div className="space-y-3 text-slate-900 font-medium text-xl md:text-2xl uppercase tracking-wide">
              <p>{dateStr}</p>
              <p>{event.isVirtual ? "Virtual Event" : event.venueName}</p>
              {!event.isVirtual && event.address && <p className="text-lg">{event.address}</p>}
            </div>
            
            <p className="mt-8 text-sm font-bold tracking-widest text-slate-500 uppercase">
              {event.category} • Organized by {(event as any).organizer?.user?.name || "Gatherly Events"}
            </p>
          </div>

          {/* Right Column: Floating Ticket Widget */}
          <div className="w-full lg:w-[420px] shrink-0 mt-8 lg:mt-0">
            {/* The frosted glass container */}
            <div className="rounded-[2rem] bg-white/20 backdrop-blur-[32px] border border-white/80 shadow-[0_32px_64px_rgba(0,0,0,0.08)] p-8 relative overflow-hidden ring-1 ring-inset ring-white/50">
              {/* Subtle inner glow to make the glass pop */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
              
              <div className="relative z-10">
                <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-widest mb-6">Select Tickets & Register</h2>
              
              <div className="space-y-3 mb-6">
                {event.ticketTiers.map((tier, idx) => {
                  const soldOut = tier.quantitySold >= tier.quantityTotal;
                  // For the first tier, let's style it like the "selected" white pill in the mockup
                  if (idx === 0) {
                    return (
                      <div key={tier.id} className="flex justify-between items-center bg-white/80 backdrop-blur-md border border-white shadow-sm rounded-2xl p-4">
                        <span className="text-sm font-semibold text-slate-900 uppercase tracking-wide">{tier.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-500 bg-slate-100 rounded-md px-2 py-1">-</span>
                          <span className="text-sm font-bold text-slate-900">1</span>
                          <span className="text-xs font-bold text-slate-500 bg-slate-200 rounded-md px-2 py-1">+</span>
                        </div>
                      </div>
                    );
                  }
                  
                  // For the rest, style them like the unselected checkbox options
                  return (
                    <div key={tier.id} className="flex items-start gap-3 p-2">
                      <div className="w-4 h-4 rounded border border-slate-400/50 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-slate-800 uppercase tracking-wide">{tier.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">All sessions & workshops</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary Area */}
              <div className="border-t border-slate-400/30 pt-4 space-y-2 mb-6">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Summary</p>
                <div className="flex justify-between items-center text-sm">
                  <p className="text-slate-700">Tickets:</p>
                  <p className="font-medium text-slate-900">1</p>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-slate-400/30 pb-4">
                  <p className="text-slate-700">Subtotal:</p>
                  <p className="font-medium text-slate-900">
                    {event.ticketTiers[0]?.price === 0 ? "Free" : `₹${event.ticketTiers[0]?.price.toLocaleString("en-IN")}`}
                  </p>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <p className="text-sm font-bold text-slate-900 uppercase tracking-widest">Total:</p>
                  <p className="text-lg font-black text-slate-900">
                    {event.ticketTiers[0]?.price === 0 ? "Free" : `₹${event.ticketTiers[0]?.price.toLocaleString("en-IN")}`}
                  </p>
                </div>
              </div>

              <div>
                <a
                  href={`/checkout/${event.id}?tier=${event.ticketTiers[0]?.id}`}
                  className="block w-full rounded-2xl bg-gradient-to-r from-[#8B00FF] via-[#4D00FF] to-[#0038ff] py-4 text-center text-sm font-bold text-white shadow-[0_8px_25px_-5px_rgba(77,0,255,0.6)] hover:shadow-[0_12px_30px_-5px_rgba(77,0,255,0.8)] hover:brightness-110 transition-all duration-300 uppercase tracking-wider"
                >
                  BOOK NOW
                </a>
                <p className="text-center text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-4 flex items-center justify-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
                  SECURE CHECKOUT
                </p>
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── ADDITIONAL DETAILS SECTION ── */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 grid grid-cols-1 lg:grid-cols-2 gap-16">
        
        {/* About */}
        <div>
          <h2 className="font-serif text-3xl font-bold text-slate-900 mb-6">About the Event</h2>
          <div className="prose prose-lg text-slate-600 whitespace-pre-line leading-relaxed">
            {event.description}
          </div>
        </div>

        {/* Schedule & Speakers */}
        <div className="space-y-16">
          {/* Speakers */}
          {(event as any).speakers && (event as any).speakers.length > 0 && (
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-900 mb-8">Speakers</h2>
              <div className="grid grid-cols-2 gap-6">
                {(event as any).speakers.map((spk: any) => (
                  <div key={spk.id} className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-black text-xl">
                      {spk.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{spk.name}</p>
                      <p className="text-xs text-slate-500">{spk.title || spk.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Schedule */}
          {(event as any).sessions && (event as any).sessions.length > 0 && (
            <div>
              <h2 className="font-serif text-3xl font-bold text-slate-900 mb-8">Schedule</h2>
              <div className="space-y-6 border-l-2 border-slate-100 pl-6 ml-3">
                {(event as any).sessions.map((s: any) => (
                  <div key={s.id} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-white" />
                    <p className="text-xs font-bold text-blue-500 mb-1">
                      {new Date(s.startTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="font-bold text-slate-900 text-lg">{s.title}</p>
                    {(s.speaker || s.room) && (
                      <p className="text-sm text-slate-500 mt-1">
                        {s.speaker?.name} {s.speaker && s.room && "•"} {s.room}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
}