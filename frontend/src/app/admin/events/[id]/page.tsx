"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchEventById } from "@/lib/api";

type EventDetails = { 
  id: string; 
  title: string; 
  description?: string; 
  category?: string; 
  status?: string; 
  city?: string; 
  startDate?: string;
  endDate?: string;
  venue?: string;
  organizer?: {
    companyName?: string;
    user?: { name: string; email: string };
  };
};

export default function AdminEventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    params.then(({ id }) => {
      fetchEventById(id).then((data) => {
        setEvent(data as EventDetails);
        setLoading(false);
      }).catch(() => setLoading(false));
    });
  }, [params]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 transition">
        <span>←</span>
        <span>Back to Admin Dashboard</span>
      </Link>
      
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading event details...</div>
        ) : event ? (
          <>
            <div className="p-8 border-b border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${event.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                  {event.status || "Unknown"}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {event.category || "General"}
                </span>
              </div>
              <h1 className="text-3xl font-black text-slate-900">{event.title}</h1>
              <p className="mt-2 text-slate-500 font-medium">
                Organized by: {event.organizer?.companyName || event.organizer?.user?.name || "Unknown"}
              </p>
            </div>

            <div className="p-8 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Date & Time</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">Starts</p>
                    <p className="font-medium text-slate-900">{event.startDate ? new Date(event.startDate).toLocaleString("en-IN") : "TBD"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">Ends</p>
                    <p className="font-medium text-slate-900">{event.endDate ? new Date(event.endDate).toLocaleString("en-IN") : "TBD"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Location</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">City</p>
                    <p className="font-medium text-slate-900">{event.city || "Online / TBD"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold mb-1">Venue</p>
                    <p className="font-medium text-slate-900">{event.venue || "TBD"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 border-t border-slate-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">About this event</h3>
              <div className="prose prose-slate max-w-none text-slate-600">
                {event.description || "No description provided."}
              </div>
            </div>
          </>
        ) : (
          <div className="p-12 text-center text-red-500">Failed to load event details.</div>
        )}
      </div>
    </main>
  );
}
