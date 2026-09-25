"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { fetchEventById, updateEvent } from "@/lib/api";

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("conference");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isVirtual, setIsVirtual] = useState(false);
  const [venueName, setVenueName] = useState("");
  const [city, setCity] = useState("");
  const [maxCapacity, setMaxCapacity] = useState(500);
  const [bannerUrl, setBannerUrl] = useState("");
  const [ticketTiers, setTicketTiers] = useState<any[]>([]);

  useEffect(() => {
    fetchEventById(id)
      .then((evt) => {
        setTitle(evt.title || "");
        setCategory(evt.category || "conference");
        setDescription(evt.description || "");
        setStartDate(evt.startDate ? new Date(evt.startDate).toISOString().slice(0, 16) : "");
        setEndDate(evt.endDate ? new Date(evt.endDate).toISOString().slice(0, 16) : "");
        setIsVirtual(evt.isVirtual || false);
        setVenueName(evt.venueName || "");
        setCity(evt.city || "");
        setMaxCapacity(evt.maxCapacity || 500);
        setBannerUrl(evt.bannerUrl || "");
        setTicketTiers(evt.ticketTiers || []);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load event details. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    
    try {
      await updateEvent(id, {
        title,
        category,
        description,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isVirtual,
        venueName,
        city,
        maxCapacity: Number(maxCapacity),
        bannerUrl,
        // Typically, ticket tiers require a separate endpoint or complex update logic.
        // We'll omit ticket tier array replacement for this demo unless backend supports it.
      });
      alert("Event updated successfully!");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update event.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-10 py-6 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
            </Link>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-0.5">Manage Event</p>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 truncate max-w-sm">{title || "Loading..."}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/events/manage/${id}/scanner`} className="px-4 py-2 text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition-colors">
              Scanner Tool
            </Link>
            <button 
              onClick={handleSave} 
              disabled={saving}
              className="px-6 py-2 text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 rounded-xl transition-all shadow-md shadow-indigo-200"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 sm:px-10 mt-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Info */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
              <h2 className="text-lg font-black text-slate-900 mb-6 relative z-10 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">1</span>
                Basic Details
              </h2>
              <div className="space-y-5 relative z-10">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Event Title</label>
                  <input
                    type="text"
                    required
                    value={title || ""}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Category</label>
                    <select
                      value={category || ""}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold outline-none appearance-none"
                    >
                      <option value="conference">Conference</option>
                      <option value="concert">Concert</option>
                      <option value="wedding">Wedding</option>
                      <option value="b2b">B2B Event</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Capacity</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={maxCapacity ?? ""}
                      onChange={(e) => setMaxCapacity(Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Description</label>
                  <textarea
                    required
                    rows={4}
                    value={description || ""}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm outline-none resize-none"
                  />
                </div>
              </div>
            </section>

            {/* Date & Location */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
              <h2 className="text-lg font-black text-slate-900 mb-6 relative z-10 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">2</span>
                Time & Location
              </h2>
              <div className="space-y-5 relative z-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Start Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={startDate || ""}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">End Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={endDate || ""}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <label className="flex items-center gap-3 cursor-pointer group mb-5 w-max">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={isVirtual}
                        onChange={(e) => setIsVirtual(e.target.checked)}
                        className="sr-only"
                      />
                      <div className={`w-12 h-6 rounded-full transition-colors ${isVirtual ? "bg-indigo-600" : "bg-slate-200"}`}></div>
                      <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${isVirtual ? "translate-x-6" : ""}`}></div>
                    </div>
                    <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">This is a virtual event</span>
                  </label>

                  {!isVirtual && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Venue Name</label>
                        <input
                          type="text"
                          required={!isVirtual}
                          value={venueName || ""}
                          onChange={(e) => setVenueName(e.target.value)}
                          placeholder="e.g. Grand Convention Center"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">City</label>
                        <input
                          type="text"
                          required={!isVirtual}
                          value={city || ""}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="e.g. Mumbai"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            {/* Visuals */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
              <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">3</span>
                Visuals
              </h2>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Banner Image URL</label>
                <input
                  type="url"
                  value={bannerUrl || ""}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none mb-4"
                />
                <div className="w-full h-40 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden relative">
                  {bannerUrl ? (
                    <img src={bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-semibold text-slate-400">Image Preview</span>
                  )}
                </div>
              </div>
            </section>

            {/* Tickets */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
              <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">4</span>
                Ticket Tiers
              </h2>
              <div className="space-y-4">
                {ticketTiers.length === 0 ? (
                  <p className="text-sm text-slate-500 font-medium bg-slate-50 p-4 rounded-xl">No tickets defined.</p>
                ) : (
                  ticketTiers.map((t, i) => (
                    <div key={i} className="flex flex-col gap-1 p-4 rounded-xl border border-slate-100 bg-slate-50">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900">{t.name}</span>
                        <span className="text-sm font-black text-emerald-600">₹{t.price}</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Sold: {t.quantitySold || 0}</span>
                        <span>Total: {t.quantityTotal}</span>
                      </div>
                    </div>
                  ))
                )}
                <p className="text-xs font-semibold text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100 text-center">
                  Editing ticket tiers after publishing is restricted.
                </p>
              </div>
            </section>
          </div>
        </form>
      </main>
    </div>
  );
}
