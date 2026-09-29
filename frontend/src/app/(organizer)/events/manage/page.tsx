"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getOrganizerStats, updateEvent, deleteEvent } from "@/lib/api";
import { Plus, Loader2, Calendar as CalendarIcon, MapPin, MoreVertical, Edit, Trash2, Eye } from "lucide-react";

export default function ManageEventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    getOrganizerStats()
      .then((data) => {
        setEvents(data?.events || []);
      })
      .catch((err) => {
        console.error("Failed to fetch events", err);
        setEvents([]);
      })
      .finally(() => setLoading(false));
  }, []);

  async function toggleStatus(id: string, currentStatus: string) {
    try {
      const newStatus = currentStatus === "published" ? "draft" : "published";
      await updateEvent(id, { status: newStatus });
      setEvents(events.map(e => e.id === id ? { ...e, status: newStatus } : e));
    } catch (err) {
      console.error(err);
      alert("Failed to update status.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) return;
    try {
      await deleteEvent(id);
      setEvents(events.filter(e => e.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete event.");
    }
  }

  const filteredEvents = events.filter((e) => {
    if (filter === "all") return true;
    return e.status === filter;
  });

  const fmt = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

  return (
    <div className="p-4 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Events Management</h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">Create, edit, and track all your events in one place.</p>
        </div>
        <Link
          href="/events/create"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
        >
          <Plus className="w-5 h-5" />
          Create Event
        </Link>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex bg-slate-100 rounded-xl p-1 w-full sm:w-auto">
            {["all", "published", "draft"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 sm:flex-none px-6 py-2.5 text-xs font-bold capitalize rounded-lg transition-all ${
                  filter === f ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p className="font-semibold text-sm">Loading your events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6">
              <CalendarIcon className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">No events found</h3>
            <p className="text-slate-500 mb-6 font-medium">Get started by creating your very first event!</p>
            <Link
              href="/events/create"
              className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition shadow-md"
            >
              Create an event
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredEvents.map((event) => {
              const sold = event.ticketTiers?.reduce((s: any, t: any) => s + (t.quantitySold || 0), 0) || 0;
              const revenue = event.ticketTiers?.reduce((s: any, t: any) => s + t.price * (t.quantitySold || 0), 0) || 0;

              return (
                <div key={event.id} className="group relative bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 flex flex-col">
                  {/* Card Header (Image/Color block) */}
                  <div className="h-32 bg-slate-100 relative">
                    {event.bannerUrl ? (
                      <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600" />
                    )}
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md ${
                        event.status === "published"
                          ? "bg-emerald-500/90 text-white"
                          : "bg-amber-500/90 text-white"
                      }`}>
                        {event.status}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-black text-lg text-slate-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {event.title}
                    </h3>
                    <div className="flex items-center text-xs font-semibold text-slate-500 mb-4 gap-4">
                      <div className="flex items-center gap-1.5">
                        <CalendarIcon className="w-3.5 h-3.5 text-blue-500" />
                        {new Date(event.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </div>
                      {event.city && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          {event.city}
                        </div>
                      )}
                    </div>

                    <div className="mt-auto grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tickets Sold</p>
                        <p className="font-black text-slate-900">{sold}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Revenue</p>
                        <p className="font-black text-emerald-600">{fmt(revenue)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <Link
                      href={`/events/${event.slug}`}
                      className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center hover:bg-blue-500 hover:text-white transition shadow-lg"
                      title="View Event Page"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => toggleStatus(event.id, event.status)}
                      className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center hover:bg-amber-500 hover:text-white transition shadow-lg"
                      title={event.status === "published" ? "Unpublish" : "Publish"}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(event.id)}
                      className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center hover:bg-red-500 hover:text-white transition shadow-lg"
                      title="Delete Event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
