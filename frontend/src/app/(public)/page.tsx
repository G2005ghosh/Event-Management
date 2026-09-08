import Link from "next/link";
import { MOCK_EVENTS } from "@/lib/mockData";
import EventCard from "@/components/events/EventCard";

const categories = [
  {
    title: "Conferences & Summits",
    description: "Connect with keynote speakers, tech leaders, and innovators from around the world.",
    cat: "conference",
    badge: "Most Popular",
    color: "blue",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-7 h-7"><path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" /></svg>`,
  },
  {
    title: "Concerts & Live Shows",
    description: "Experience live music, orchestra tours, and arena spectacles like never before.",
    cat: "concert",
    badge: "Trending",
    color: "purple",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-7 h-7"><path stroke-linecap="round" stroke-linejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" /></svg>`,
  },
  {
    title: "Weddings & Galas",
    description: "Luxury venues, curated vendors, bespoke planners for your dream celebration.",
    cat: "wedding",
    badge: "Curated",
    color: "pink",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-7 h-7"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>`,
  },
  {
    title: "B2B & Enterprise",
    description: "Investor meetups, enterprise buyer summits, and high-value pitch sessions.",
    cat: "b2b",
    badge: "Enterprise",
    color: "green",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-7 h-7"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" /></svg>`,
  },
];

const colorMap: Record<string, string> = {
  blue: "bg-blue-100 text-blue-600",
  purple: "bg-purple-100 text-purple-600",
  pink: "bg-pink-100 text-pink-600",
  green: "bg-emerald-100 text-emerald-600",
};

export default function HomePage() {
  const featured = MOCK_EVENTS.slice(0, 3);

  return (
    <main className="min-h-screen bg-slate-50/50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-950 text-white pt-20 pb-24 px-6">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-6xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300 backdrop-blur-md mb-6">
            <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            India&apos;s Unified Event Platform
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] max-w-4xl text-white">
            Discover, book and organize{" "}
            <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              unforgettable events.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg sm:text-xl text-slate-300 leading-relaxed font-light">
            From tech conferences and live concerts to dream weddings and enterprise summits —
            all in one platform with instant digital tickets, secure checkout, and real-time organizer analytics.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/events"
              className="rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-500/30 hover:bg-blue-500 transition-all hover:-translate-y-0.5"
            >
              Explore All Events
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-slate-700 bg-slate-900/60 backdrop-blur-md px-7 py-4 text-sm font-bold text-white hover:bg-slate-800/80 hover:border-slate-500 transition-all"
            >
              Create Your Account Free
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 gap-6 border-t border-slate-800/80 pt-10 sm:grid-cols-4">
            <div>
              <p className="text-3xl font-black text-white">100K+</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Tickets Booked</p>
            </div>
            <div>
              <p className="text-3xl font-black text-cyan-300">6 Cities</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Across India</p>
            </div>
            <div>
              <p className="text-3xl font-black text-white">4 Types</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Event Categories</p>
            </div>
            <div>
              <p className="text-3xl font-black text-emerald-400">99.8%</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Cards */}
      <section className="mx-auto max-w-6xl px-6 -mt-8 relative z-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              href={`/events?category=${c.cat}`}
              key={c.title}
              className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-md shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10"
            >
              <div className="flex items-center justify-between">
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${colorMap[c.color]}`}
                  dangerouslySetInnerHTML={{ __html: c.svg }}
                />
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                  {c.badge}
                </span>
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-lg group-hover:text-blue-600 transition">
                {c.title}
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{c.description}</p>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition">
                Browse events <span>&#8594;</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Events */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4 border-b border-slate-200/80 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Hand-Picked Events</span>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Featured This Season</h2>
            <p className="mt-1 text-sm text-slate-500">Book your spot with instant confirmation and digital passes.</p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-600 transition"
          >
            View All ({MOCK_EVENTS.length}+) <span>&#8594;</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((evt) => (
            <EventCard key={evt.id} event={evt} />
          ))}
        </div>
      </section>

      {/* Why Gatherly */}
      <section className="border-t border-slate-200/80 bg-gradient-to-b from-white to-blue-50/40 py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Built For Everyone</span>
            <h2 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl">
              Why organizers and attendees love Gatherly
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              One platform for all your event needs — no more juggling between multiple apps.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm">
              <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 mb-5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-slate-900">Instant Digital Tickets</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Get your QR-coded ticket instantly after booking. Show it at the gate — no printing needed.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm">
              <div className="h-12 w-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 mb-5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-slate-900">Live Organizer Dashboard</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Track revenue, ticket sales, and attendee check-ins in real time from your organizer studio.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm">
              <div className="h-12 w-12 rounded-xl bg-cyan-100 flex items-center justify-center text-cyan-600 mb-5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-slate-900">In-Person and Online Events</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Host physical events at any venue across India, or go fully virtual with secure streaming links.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-900 p-10 sm:p-16 text-white text-center shadow-2xl shadow-blue-600/30">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">Ready to host your next event?</h2>
          <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-blue-100">
            Set up ticket tiers, add speakers and agendas, and launch ticket sales in under 5 minutes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-blue-900 shadow hover:bg-blue-50 transition hover:scale-105"
            >
              Create Your Free Account
            </Link>
            <Link
              href="/events"
              className="rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}