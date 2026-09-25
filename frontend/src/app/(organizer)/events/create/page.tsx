"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createEvent } from "@/lib/api";

export default function CreateEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"conference" | "concert" | "wedding" | "b2b">("conference");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("2026-11-20T09:00");
  const [endDate, setEndDate] = useState("2026-11-21T18:00");
  const [isVirtual, setIsVirtual] = useState(false);
  const [venueName, setVenueName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [maxCapacity, setMaxCapacity] = useState(500);
  const [bannerUrl, setBannerUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      alert("Image size must be less than 10MB");
      return;
    }
    setIsUploading(true);
    try {
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
      
      if (!cloudName || !uploadPreset) {
        throw new Error("Cloudinary config missing. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      formData.append("folder", "event_banners");

      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      });
      
      const data = await uploadRes.json();
      if (data.secure_url) {
        setBannerUrl(data.secure_url);
        setImageMode("url");
      } else {
        throw new Error(data.error?.message || "Upload failed");
      }
    } catch (error: any) {
      console.error("Upload error", error);
      alert(error.message || "Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const [ticketTiers, setTicketTiers] = useState([
    { name: "Standard Admission", price: 999, currency: "INR", quantityTotal: 200 },
    { name: "VIP Experience", price: 2999, currency: "INR", quantityTotal: 50 },
  ]);

  function addTier() {
    setTicketTiers([...ticketTiers, { name: "New Tier", price: 499, currency: "INR", quantityTotal: 100 }]);
  }

  function removeTier(index: number) {
    if (ticketTiers.length > 1) {
      setTicketTiers(ticketTiers.filter((_, i) => i !== index));
    }
  }

  function updateTier(index: number, field: string, value: any) {
    setTicketTiers(ticketTiers.map((t, i) => (i === index ? { ...t, [field]: value } : t)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await createEvent({
        title,
        description,
        category,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        venueName: isVirtual ? "Virtual Online Event" : venueName || "TBD",
        address: isVirtual ? null : address,
        city,
        isVirtual,
        bannerUrl,
        status: "draft",
        maxCapacity,
        ticketTiers,
      });
      alert("Event created successfully!");
      router.push("/dashboard");
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(msg ? (Array.isArray(msg) ? msg.join(", ") : msg) : "Failed to create event. Make sure you are logged in as an Organizer.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-24">
      {/* Sticky Header */}
      <header className="bg-white border-b border-slate-200 px-6 sm:px-10 py-6 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
            </Link>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-0.5">Event Studio</p>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 truncate">Create New Event</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleSubmit} 
              disabled={loading}
              className="px-6 py-2.5 text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 rounded-xl transition-all shadow-md shadow-indigo-200 flex items-center gap-2"
            >
              {loading && <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
              {loading ? "Creating..." : "Save & Create"}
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

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            {/* 1. Basic Info */}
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
                    placeholder="e.g. TechFest India 2026"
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
                      onChange={(e: any) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold outline-none appearance-none"
                    >
                      <option value="conference">Conference / Summit</option>
                      <option value="concert">Concert / Festival</option>
                      <option value="wedding">Wedding / Private</option>
                      <option value="b2b">B2B / Networking</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Total Capacity</label>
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
                    rows={5}
                    placeholder="Describe your event — agenda, speakers, highlights..."
                    value={description || ""}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm outline-none resize-none"
                  />
                </div>
              </div>
            </section>

            {/* 2. Date & Location */}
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
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">End Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={endDate || ""}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none text-sm"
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
                    <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">Host virtually (Online Event)</span>
                  </label>

                  {!isVirtual && (
                    <div className="space-y-5 animate-in slide-in-from-top-2 duration-300">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Venue Name</label>
                        <input
                          type="text"
                          required={!isVirtual}
                          value={venueName || ""}
                          onChange={(e) => setVenueName(e.target.value)}
                          placeholder="e.g. Jio World Convention Centre"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Address</label>
                          <input
                            type="text"
                            required={!isVirtual}
                            value={address || ""}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="e.g. BKC, Bandra East"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none text-sm"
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
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all font-semibold outline-none text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            {/* 3. Visuals */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
              <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">3</span>
                Visuals
              </h2>
              
              <div className="flex bg-slate-100 rounded-xl p-1 mb-5">
                <button
                  type="button"
                  onClick={() => setImageMode("url")}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${imageMode === "url" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  Link URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode("upload")}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${imageMode === "upload" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  Upload File
                </button>
              </div>

              {imageMode === "url" ? (
                <div>
                  <input
                    type="url"
                    value={bannerUrl || ""}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all text-sm font-semibold outline-none mb-4"
                  />
                </div>
              ) : (
                <div
                  className={`w-full h-32 mb-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-colors cursor-pointer relative overflow-hidden ${
                    isDragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-slate-50 hover:bg-slate-100"
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleImageUpload(e.dataTransfer.files[0]);
                    }
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleImageUpload(e.target.files[0]);
                      }
                    }}
                  />
                  {isUploading ? (
                    <div className="flex flex-col items-center">
                      <svg className="w-6 h-6 animate-spin text-indigo-500 mb-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      <span className="text-xs font-bold text-indigo-600">Uploading...</span>
                    </div>
                  ) : (
                    <>
                      <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                      <span className="text-xs font-bold text-slate-600">Drag & Drop or Click</span>
                    </>
                  )}
                </div>
              )}

              <div className="w-full h-36 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden relative shadow-inner">
                {bannerUrl ? (
                  <img src={bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Image Preview</span>
                )}
              </div>
            </section>

            {/* 4. Tickets */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
              <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">4</span>
                Tickets
              </h2>
              <div className="space-y-4">
                {ticketTiers.map((tier, idx) => (
                  <div key={idx} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 relative group">
                    <button 
                      type="button" 
                      onClick={() => removeTier(idx)}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                    
                    <input
                      type="text"
                      placeholder="Tier Name (e.g. VIP)"
                      value={tier.name || ""}
                      onChange={(e) => updateTier(idx, "name", e.target.value)}
                      className="w-full px-3 py-2 text-sm font-bold bg-white border border-slate-200 rounded-lg mb-3 focus:outline-none focus:border-indigo-500"
                    />
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Price (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={tier.price ?? ""}
                          onChange={(e) => updateTier(idx, "price", Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm font-bold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Qty Available</label>
                        <input
                          type="number"
                          min={1}
                          value={tier.quantityTotal ?? ""}
                          onChange={(e) => updateTier(idx, "quantityTotal", Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm font-bold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addTier}
                  className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 font-bold text-sm hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                  Add Another Tier
                </button>
              </div>
            </section>

          </div>
        </form>
      </main>
    </div>
  );
}
