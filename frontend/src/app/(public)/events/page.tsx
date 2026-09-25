"use client";

import { useEffect, useState, useMemo, useRef, Suspense } from "react";
import { fetchEvents } from "@/lib/api";
import EventCard from "@/components/events/EventCard";
import { useSearchParams } from "next/navigation";

const CATEGORIES = [
  { value: "", label: "All Events" },
  { value: "conference", label: "Conferences" },
  { value: "concert", label: "Concerts" },
  { value: "wedding", label: "Weddings" },
  { value: "b2b", label: "B2B" },
];

const DATE_OPTIONS = [
  { value: "all", label: "Any Time" },
  { value: "weekend", label: "This Weekend" },
  { value: "week", label: "Next 7 Days" },
  { value: "month", label: "This Month" },
];

function EventsPageContent() {
  const searchParams = useSearchParams();
  const [events, setEvents] = useState<any[]>([]);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // New Filters
  const [dateFilter, setDateFilter] = useState("all");
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  
  // UI Dropdown States
  const [openDropdown, setOpenDropdown] = useState<"date" | "price" | null>(null);
  
  // Ref to handle clicking outside dropdowns
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchEvents({ category: category || undefined, search: search || undefined, status: "published" })
      .then((data) => { if (active) setEvents(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setEvents([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [category, search]);

  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      // 1. Price Filter (Client-Side)
      const minPrice = e.ticketTiers?.length ? Math.min(...e.ticketTiers.map((t: any) => t.price)) : 0;
      if (minPrice > maxPrice && maxPrice < 10000) return false;

      // 2. Date Filter (Client-Side)
      if (dateFilter !== "all" && e.startDate) {
        const eventDate = new Date(e.startDate);
        const today = new Date();
        
        if (dateFilter === "weekend") {
          // This Weekend (Saturday or Sunday)
          const day = eventDate.getDay();
          const isWeekend = day === 0 || day === 6;
          // check if it's within the next 7 days too so it's *this* weekend
          const diffDays = (eventDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
          if (!isWeekend || diffDays > 7 || diffDays < -1) return false;
        } else if (dateFilter === "week") {
          // Next 7 Days
          const diffDays = (eventDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
          if (diffDays > 7 || diffDays < 0) return false;
        } else if (dateFilter === "month") {
          // This Month
          if (eventDate.getMonth() !== today.getMonth() || eventDate.getFullYear() !== today.getFullYear()) return false;
        }
      }
      return true;
    });
  }, [events, maxPrice, dateFilter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/30">

      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white">
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute top-[-20%] left-[-10%] h-96 w-96 rounded-full bg-cyan-400 blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-20%] right-[-10%] h-96 w-96 rounded-full bg-purple-400 blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "50px 50px"
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-md px-4 py-2 text-sm font-semibold mb-6 animate-fade-in">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              Live Events Across India
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] mb-6 animate-slide-up">
              Discover Your Next
              <br />
              <span className="bg-gradient-to-r from-cyan-300 via-blue-200 to-purple-300 bg-clip-text text-transparent">
                Unforgettable Experience
              </span>
            </h1>

            <p className="text-lg md:text-xl text-blue-100 leading-relaxed mb-8 animate-slide-up" style={{ animationDelay: "100ms" }}>
              From tech conferences to electrifying concerts - find and book tickets for events happening near you.
            </p>

            <div className="flex flex-wrap gap-6 text-sm font-bold animate-slide-up" style={{ animationDelay: "200ms" }}>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 9v7.5" />
                  </svg>
                </div>
                <div>
                  <p className="text-white">50K+</p>
                  <p className="text-xs text-blue-200 font-normal">Events Hosted</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white">2.4M+</p>
                  <p className="text-xs text-blue-200 font-normal">Tickets Sold</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-8 md:h-12" viewBox="0 0 1440 48" fill="none" preserveAspectRatio="none">
            <path d="M0 48h1440V0C1440 0 1140 48 720 48S0 0 0 0v48z" fill="currentColor" className="text-slate-50" />
          </svg>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-8">

        <div className="sticky top-16 z-30 -mx-6 px-6 py-6 mb-10 bg-white/70 backdrop-blur-2xl border-b border-slate-200/50 shadow-sm animate-slide-down" ref={dropdownRef}>
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">

            <div className="flex flex-wrap gap-3 items-center">
              {/* Category Filters */}
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  className={`group relative overflow-hidden rounded-full px-5 py-2 text-sm font-bold transition-all duration-300 ${
                    category === c.value
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 scale-105"
                      : "bg-white border-2 border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600 hover:shadow-md"
                  }`}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative">{c.label}</span>
                </button>
              ))}

              <div className="h-6 w-px bg-slate-300 mx-2 hidden md:block"></div>

              {/* Advanced Filter: Date */}
              <div className="relative">
                <button 
                  onClick={() => setOpenDropdown(openDropdown === "date" ? null : "date")}
                  className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold border-2 transition-all ${
                    openDropdown === "date" || dateFilter !== "all" 
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700" 
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  {DATE_OPTIONS.find(d => d.value === dateFilter)?.label}
                </button>
                
                {openDropdown === "date" && (
                  <div className="absolute top-full mt-2 left-0 w-48 bg-white/80 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-xl p-2 z-50 animate-fade-in">
                    {DATE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => { setDateFilter(opt.value); setOpenDropdown(null); }}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                          dateFilter === opt.value ? "bg-indigo-600 text-white" : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Advanced Filter: Price */}
              <div className="relative">
                <button 
                  onClick={() => setOpenDropdown(openDropdown === "price" ? null : "price")}
                  className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold border-2 transition-all ${
                    openDropdown === "price" || maxPrice < 10000 
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700" 
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {maxPrice < 10000 ? `Up to ₹${maxPrice}` : "Any Price"}
                </button>

                {openDropdown === "price" && (
                  <div className="absolute top-full mt-2 left-0 w-64 bg-white/80 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-xl p-5 z-50 animate-fade-in">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Maximum Ticket Price</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="10000" 
                      step="500" 
                      value={maxPrice} 
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer mb-3"
                    />
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-slate-400">Free</span>
                      <span className="text-emerald-700">₹{maxPrice}{maxPrice >= 10000 && "+"}</span>
                    </div>
                  </div>
                )}
              </div>

            </div>

            <div className="relative lg:w-72">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <input
                type="text"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm font-bold text-slate-900 placeholder:text-slate-400
                           focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-300"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-3xl border border-slate-200 bg-white overflow-hidden animate-pulse">
                <div className="h-52 bg-slate-200" />
                <div className="p-5 space-y-4">
                  <div className="h-3 bg-slate-200 rounded w-2/3" />
                  <div className="h-5 bg-slate-200 rounded w-full" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                  <div className="h-8 bg-slate-200 rounded-full w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-blue-100 rounded-full blur-3xl opacity-50" />
              <div className="relative flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 shadow-inner">
                <svg className="h-16 w-16 text-blue-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              {search 
                ? `No results for "${search}"` 
                : category 
                  ? `More ${CATEGORIES.find(c => c.value === category)?.label} Coming Soon!` 
                  : "New Events Coming Soon!"}
            </h3>
            <p className="text-slate-500 max-w-md mb-6">
              {search 
                ? `We are working hard to bring you the best "${search}" events. Stay tuned, they are coming soon!` 
                : category
                  ? `We don't have any upcoming ${CATEGORIES.find(c => c.value === category)?.label} right now, but new experiences are being added. Check back soon!`
                  : "We couldn't find any events matching your exact filters right now, but new experiences are added every day."}
            </p>
            <button
              onClick={() => { setDateFilter("all"); setMaxPrice(10000); setCategory(""); setSearch(""); }}
              className="px-6 py-3 rounded-full bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredEvents.map((ev: any, idx: number) => (
              <EventCard key={ev.id} event={ev} index={idx} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div></div>}>
      <EventsPageContent />
    </Suspense>
  );
}
