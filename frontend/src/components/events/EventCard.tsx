import Link from "next/link";
import { EventItem } from "@/types/event";

function formatDateRange(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  const sameDay = startDate.toDateString() === endDate.toDateString();
  return sameDay
    ? startDate.toLocaleDateString(undefined, opts)
    : `${startDate.toLocaleDateString(undefined, opts)} – ${endDate.toLocaleDateString(undefined, opts)}`;
}

function lowestPrice(event: EventItem) {
  if (!event.ticketTiers?.length) return "Free";
  const min = Math.min(...event.ticketTiers.map((t) => t.price));
  return min === 0 ? "Free" : `from ${event.ticketTiers[0].currency} ${min}`;
}

export default function EventCard({ event }: { event: EventItem }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/10"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        {event.bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.bannerUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No preview available
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="rounded-full bg-slate-950/70 backdrop-blur-md px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            {event.category}
          </span>
        </div>
        <div className="absolute bottom-3 right-3">
          <span className="rounded-lg bg-blue-600/90 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-white shadow">
            {lowestPrice(event)}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
            <span>📅 {formatDateRange(event.startDate, event.endDate)}</span>
          </div>
          <h3 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-blue-600 transition">
            {event.title}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-1">
            {event.isVirtual ? "🌐 Virtual Event" : `📍 ${event.venueName}`}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-400">Available Passes</span>
          <span className="font-semibold text-blue-600 group-hover:translate-x-0.5 transition flex items-center gap-1">
            Book Now <span>→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
