/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { EventItem } from "@/types/event";
import { useState, useEffect } from "react";

function formatDateRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return s.toDateString() === e.toDateString()
    ? s.toLocaleDateString(undefined, opts)
    : `${s.toLocaleDateString(undefined, opts)} - ${e.toLocaleDateString(undefined, opts)}`;
}

function lowestPrice(event: EventItem) {
  if (!event.ticketTiers?.length) return "Free";
  const min = Math.min(...event.ticketTiers.map((t) => t.price));
  return min === 0 ? "Free" : `₹${min.toLocaleString("en-IN")}`;
}

function daysUntil(date: string) {
  const diff = Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
  if (diff <= 0) return "Happening now";
  if (diff === 1) return "Tomorrow";
  return `In ${diff} days`;
}

const CATEGORY_COLORS: Record<string, string> = {
  conference: "from-blue-600 to-indigo-600",
  concert: "from-pink-600 to-rose-600",
  wedding: "from-amber-500 to-orange-500",
  b2b: "from-emerald-600 to-teal-600",
};

const CATEGORY_ICONS: Record<string, string> = {
  conference: "M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5",
  concert: "m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z",
  wedding: "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z",
  b2b: "M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0",
};

// Mock Avatars for FOMO feature
const MOCK_AVATARS = [
  "https://i.pravatar.cc/100?img=1",
  "https://i.pravatar.cc/100?img=12",
  "https://i.pravatar.cc/100?img=33",
];

export default function EventCard({ event, index = 0 }: { event: EventItem; index?: number }) {
  const gradient = CATEGORY_COLORS[event.category] ?? "from-slate-600 to-slate-700";
  const iconPath = CATEGORY_ICONS[event.category] ?? CATEGORY_ICONS.conference;
  const countdown = daysUntil(event.startDate);
  const isFree = lowestPrice(event) === "Free";
  const totalSeats = event.ticketTiers?.reduce((s, t) => s + t.quantityTotal, 0) ?? 0;
  const soldSeats = event.ticketTiers?.reduce((s, t) => s + t.quantitySold, 0) ?? 0;
  const fillPct = totalSeats > 0 ? Math.min((soldSeats / totalSeats) * 100, 100) : 0;
  const isSellingFast = fillPct > 80;

  const [isSaved, setIsSaved] = useState(false);
  const [animateHeart, setAnimateHeart] = useState(false);

  useEffect(() => {
    const savedEvents = JSON.parse(localStorage.getItem("saved_events") || "[]");
    const actuallySaved = savedEvents.includes(event.id);
    const timer = setTimeout(() => setIsSaved(actuallySaved), 0);
    return () => clearTimeout(timer);
  }, [event.id]);

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault(); // Stop navigation
    e.stopPropagation();
    
    setAnimateHeart(true);
    setTimeout(() => setAnimateHeart(false), 300);

    const savedEvents = JSON.parse(localStorage.getItem("saved_events") || "[]");
    if (isSaved) {
      const filtered = savedEvents.filter((id: string) => id !== event.id);
      localStorage.setItem("saved_events", JSON.stringify(filtered));
      setIsSaved(false);
    } else {
      savedEvents.push(event.id);
      localStorage.setItem("saved_events", JSON.stringify(savedEvents));
      setIsSaved(true);
    }
  };

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white border border-slate-200/60 shadow-sm
                 transition-all duration-500 ease-out
                 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-200/80"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative h-56 w-full overflow-hidden bg-slate-100">
        {event.bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.bannerUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className={`h-24 w-24 rounded-3xl bg-gradient-to-br ${gradient} flex items-center justify-center opacity-30`}>
              <svg className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
              </svg>
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30 opacity-80 group-hover:opacity-60 transition-opacity duration-500" />

        {/* Top Left: Category */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2 z-10">
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${gradient} px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg`}>
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
            </svg>
            {event.category}
          </span>
        </div>

        {/* Top Right: Save Button & Countdown */}
        <div className="absolute top-3.5 right-3.5 z-20 flex flex-col items-end gap-2">
          <button 
            onClick={toggleSave}
            className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/40 transition-all border border-white/30 group/btn"
          >
            <svg 
              className={`h-4 w-4 transition-all duration-300 ${isSaved ? "text-rose-500 fill-rose-500" : "text-white"} ${animateHeart ? "scale-150" : "scale-100 group-hover/btn:scale-110"}`} 
              fill={isSaved ? "currentColor" : "none"} 
              viewBox="0 0 24 24" 
              stroke={isSaved ? "none" : "currentColor"}
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>
          
          <span className="rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-[10px] font-bold text-slate-700 shadow-sm">
            {countdown}
          </span>
        </div>

        {/* Bottom Left: Price (Moved from right to left) */}
        <div className="absolute bottom-3.5 left-3.5 z-10">
          <span className={`rounded-xl px-3.5 py-1.5 text-xs font-black shadow-lg ${
            isFree
              ? "bg-emerald-500 text-white"
              : "bg-white/95 backdrop-blur-md text-slate-900"
          }`}>
            {isFree ? "FREE" : lowestPrice(event)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 bg-white">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-2">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 9v7.5" />
          </svg>
          {formatDateRange(event.startDate, event.endDate)}
        </div>

        <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors duration-300">
          {event.title}
        </h3>

        <p className="mt-1.5 text-xs text-slate-500 line-clamp-1 flex items-center gap-1.5">
          {event.isVirtual ? (
            <>
              <svg className="h-3.5 w-3.5 text-violet-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
              Virtual Event
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5 text-rose-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              </svg>
              {event.venueName}
            </>
          )}
        </p>

        <div className="flex-1" />

        {/* Social Proof & FOMO Section */}
        {soldSeats > 0 ? (
          <div className="mt-5 flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex -space-x-2 mr-2">
                {MOCK_AVATARS.map((src, i) => (
                  <img key={i} src={src} alt="Attendee" className="w-6 h-6 rounded-full border-2 border-white" />
                ))}
              </div>
              <span className="text-[10px] font-bold text-slate-500">
                +{soldSeats} attending
              </span>
            </div>
            {isSellingFast && (
              <span className="relative flex items-center justify-center px-2 py-1">
                <span className="absolute inset-0 bg-rose-100 rounded-lg opacity-80 animate-ping"></span>
                <span className="relative text-[9px] font-black uppercase text-rose-600 bg-rose-100 px-2 py-1 rounded-lg">
                  Selling Fast
                </span>
              </span>
            )}
          </div>
        ) : (
          <div className="mt-5 flex items-center text-[10px] font-bold text-slate-400">
            Be the first to register!
          </div>
        )}

      </div>
    </Link>
  );
}
