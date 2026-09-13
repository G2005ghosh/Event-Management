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

  const handleImageUpload = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      alert("Image size must be less than 10MB");
      return;
    }
    setIsUploading(true);
    try {
      const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/upload-signature`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to get signature");
      
      const { timestamp, signature, cloudName, apiKey } = await res.json();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      formData.append("folder", "event_banners");

      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      });
      
      const data = await uploadRes.json();
      if (data.secure_url) {
        setBannerUrl(data.secure_url);
      } else {
        throw new Error(data.error?.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const [ticketTiers, setTicketTiers] = useState([
    { name: "Standard Admission", price: 999, currency: "INR", quantityTotal: 200 },
    { name: "VIP Experience", price: 2999, currency: "INR", quantityTotal: 50 },
  ]);

  const [error, setError] = useState("");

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
        status: "published",
        maxCapacity,
        ticketTiers,
      });
      router.push("/dashboard");
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(msg ? (Array.isArray(msg) ? msg.join(", ") : msg) : "Failed to create event. Make sure you are logged in as an Organizer.");
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition";
  const labelCls = "block text-xs font-semibold uppercase tracking-wider text-slate-500";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-200 hover:text-white transition mb-3">
            &larr; Back to Dashboard
          </Link>
          <h1 className="text-2xl font-black tracking-tight">Create New Event</h1>
          <p className="mt-1 text-sm text-blue-200">Publish your event and start selling tickets in minutes.</p>
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Basic Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-black">1</span>
              Basic Information
            </h2>

            <div>
              <label className={labelCls}>Event Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. TechFest India 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className={inputCls}
                >
                  <option value="conference">Conference / Summit</option>
                  <option value="concert">Concert / Live Show</option>
                  <option value="wedding">Wedding / Gala</option>
                  <option value="b2b">B2B / Enterprise</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Max Capacity</label>
                <input
                  type="number"
                  min={1}
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(Number(e.target.value))}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Description *</label>
              <textarea
                required
                rows={4}
                placeholder="Describe your event — agenda, speakers, highlights..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputCls + " resize-none"}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelCls + " !mb-0"}>Banner Image</label>
                <div className="flex bg-slate-100 rounded-lg p-1">
                  <button type="button" onClick={() => setImageMode("url")} className={`px-3 py-1 text-xs font-bold rounded-md transition ${imageMode === "url" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>Link URL</button>
                  <button type="button" onClick={() => setImageMode("upload")} className={`px-3 py-1 text-xs font-bold rounded-md transition ${imageMode === "upload" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>Upload File</button>
                </div>
              </div>

              {imageMode === "url" ? (
                <div>
                  <input
                    type="url"
                    value={bannerUrl || ""}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    className={inputCls}
                    placeholder="https://images.unsplash.com/..."
                  />
                  {bannerUrl && (
                    <img src={bannerUrl} alt="Preview" className="mt-3 h-40 w-full object-cover rounded-xl shadow-sm opacity-90" />
                  )}
                </div>
              ) : (
                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith("image/")) {
                      handleImageUpload(file);
                    }
                  }}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-4 transition-colors ${isDragging ? "border-blue-500 bg-blue-50/50" : "border-slate-300 bg-slate-50 hover:bg-slate-100"} ${isUploading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    id="banner-upload"
                    disabled={isUploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && file.type.startsWith("image/")) {
                        handleImageUpload(file);
                      }
                    }}
                  />
                  
                  {isUploading ? (
                    <div className="py-8 flex flex-col items-center justify-center text-blue-600">
                      <svg className="animate-spin h-8 w-8 mb-2" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="text-sm font-semibold">Uploading to Cloudinary...</span>
                    </div>
                  ) : bannerUrl ? (
                    <div className="w-full relative group">
                      <img src={bannerUrl} alt="Preview" className="h-40 w-full object-cover rounded-lg shadow-sm" />
                      <label htmlFor="banner-upload" className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg cursor-pointer">
                        <span className="text-white font-bold text-sm bg-black/40 px-3 py-1.5 rounded-lg backdrop-blur-sm">Change Image</span>
                      </label>
                    </div>
                  ) : (
                    <label htmlFor="banner-upload" className="text-slate-500 text-sm font-medium py-8 flex flex-col items-center justify-center cursor-pointer w-full h-full">
                      <svg className="w-10 h-10 mb-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                      <span className="text-blue-600 font-bold hover:underline mb-1">Click to upload</span> or drag and drop
                      <span className="text-xs text-slate-400 mt-2 font-normal">PNG, JPG, WEBP up to 10MB</span>
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Date and Venue */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-black">2</span>
              Date, Time and Venue
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Start Date and Time *</label>
                <input type="datetime-local" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>End Date and Time *</label>
                <input type="datetime-local" required value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputCls} />
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isVirtual}
                onChange={(e) => setIsVirtual(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-slate-700">This is an online / virtual event</span>
            </label>

            {!isVirtual && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Venue Name</label>
                  <input type="text" placeholder="e.g. JW Marriott Bangalore" value={venueName} onChange={(e) => setVenueName(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>City</label>
                  <input type="text" placeholder="e.g. Bangalore" value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Full Address</label>
                  <input type="text" placeholder="e.g. Vittal Mallya Road, Bengaluru 560001" value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
                </div>
              </div>
            )}
          </div>

          {/* Ticket Tiers */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-black">3</span>
                Ticket Tiers
              </h2>
              <button
                type="button"
                onClick={addTier}
                className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition"
              >
                + Add Tier
              </button>
            </div>

            <div className="space-y-4">
              {ticketTiers.map((tier, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Tier {i + 1}</span>
                    {ticketTiers.length > 1 && (
                      <button type="button" onClick={() => removeTier(i)} className="text-xs text-rose-500 hover:underline">
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelCls}>Name</label>
                      <input type="text" value={tier.name} onChange={(e) => updateTier(i, "name", e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Price (INR)</label>
                      <input type="number" min={0} value={tier.price} onChange={(e) => updateTier(i, "price", Number(e.target.value))} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Total Seats</label>
                      <input type="number" min={1} value={tier.quantityTotal} onChange={(e) => updateTier(i, "quantityTotal", Number(e.target.value))} className={inputCls} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex gap-4 pb-10">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-indigo-500 transition disabled:opacity-60"
            >
              {loading ? "Creating Event..." : "Publish Event"}
            </button>
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}