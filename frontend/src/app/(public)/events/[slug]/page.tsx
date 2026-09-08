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
  const dateLabel = startDate.toLocaleDateString("en-IN", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
  const timeLabel = startDate.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const endTimeLabel = endDate.toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });

  const categoryColors: Record<string, string> = {
    conference: "bg-blue-100 text-blue-700",
    concert: "bg-purple-100 text-purple-700",
    wedding: "bg-pink-100 text-pink-700",
    b2b: "bg-emerald-100 text-emerald-700",
  };
  const catColor = categoryColors[event.category] || "bg-slate-100 text-slate-700";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Banner */}
      <div className="relative h-64 sm:h-80 md:h-96 w-full overflow-hidden bg-slate-800">
        {event.bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.bannerUrl} alt={event.title} className="h-full w-full object-cover opacity-80" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-blue-800 to-indigo-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-6 pb-8 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${catColor}`}>
              {event.category}
            </span>
            {event.status === "published" && (
              <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
                Live
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            {event.title}
          </h1>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Details */}
          <div className="flex-1 space-y-8">
            {/* Back */}
            <Link href="/events" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
              &larr; Back to Events
            </Link>

            {/* Event info strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Date</p>
                <p className="text-sm font-bold text-slate-900">{dateLabel}</p>
                <p className="text-xs text-slate-500">{timeLabel} — {endTimeLabel}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  {event.isVirtual ? "Format" : "Venue"}
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {event.isVirtual ? "Online Event" : (event.venueName || "TBD")}
                </p>
                {!event.isVirtual && event.address && (
                  <p className="text-xs text-slate-500">{event.address}</p>
                )}
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Organizer</p>
                <p className="text-sm font-bold text-slate-900">
                  {(event as any).organizer?.user?.name || "Gatherly Events"}
                </p>
                {(event as any).city && (
                  <p className="text-xs text-slate-500">{(event as any).city}, India</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-3">About this Event</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{event.description}</p>
            </div>

            {/* Speakers */}
            {(event as any).speakers && (event as any).speakers.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Featured Speakers</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(event as any).speakers.map((spk: any) => (
                    <div key={spk.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-black text-lg">
                        {spk.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{spk.name}</p>
                        <p className="text-xs text-slate-500">{spk.title || spk.role}</p>
                        <p className="text-xs text-blue-600">{spk.company}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sessions */}
            {(event as any).sessions && (event as any).sessions.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Schedule</h2>
                <div className="space-y-3">
                  {(event as any).sessions.map((s: any) => (
                    <div key={s.id} className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex-shrink-0 text-xs font-bold text-slate-400 pt-0.5 w-20">
                        {new Date(s.startTime).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{s.title}</p>
                        {s.speaker && <p className="text-xs text-slate-500 mt-0.5">{s.speaker.name}</p>}
                        {s.room && <p className="text-xs text-blue-600 mt-0.5">{s.room}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Ticket Box */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="sticky top-24 rounded-2xl border-2 border-blue-200 bg-white p-6 shadow-xl shadow-blue-500/10">
              <h2 className="text-lg font-black text-slate-900 mb-1">Get Your Tickets</h2>
              <p className="text-xs text-slate-500 mb-5">Instant digital pass. QR code delivered right away.</p>

              <div className="space-y-3">
                {event.ticketTiers.map((tier) => {
                  const soldOut = tier.quantitySold >= tier.quantityTotal;
                  const remaining = tier.quantityTotal - tier.quantitySold;
                  const pct = Math.round((tier.quantitySold / tier.quantityTotal) * 100);

                  return (
                    <div key={tier.id} className={`rounded-xl border p-4 transition ${soldOut ? "border-slate-200 bg-slate-50 opacity-60" : "border-blue-200 bg-blue-50/50 hover:border-blue-400"}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{tier.name}</p>
                          <p className="text-lg font-black text-blue-700 mt-0.5">
                            {tier.price === 0 ? "Free" : `Rs. ${tier.price.toLocaleString("en-IN")}`}
                          </p>
                        </div>
                        {soldOut ? (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-500 uppercase">Sold Out</span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 uppercase">{remaining} left</span>
                        )}
                      </div>
                      {!soldOut && (
                        <div className="mb-3">
                          <div className="h-1 w-full rounded-full bg-slate-200">
                            <div className="h-1 rounded-full bg-blue-500" style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-[10px] text-slate-400 mt-1">{pct}% booked</p>
                        </div>
                      )}
                      <a
                        href={soldOut ? undefined : `/checkout/${event.id}?tier=${tier.id}`}
                        className={`block w-full rounded-lg py-2 text-center text-xs font-bold transition ${
                          soldOut
                            ? "cursor-not-allowed bg-slate-200 text-slate-400"
                            : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-500/30"
                        }`}
                      >
                        {soldOut ? "Sold Out" : "Book Now"}
                      </a>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-center text-[11px] text-slate-400">
                Secure checkout. Instant confirmation.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}