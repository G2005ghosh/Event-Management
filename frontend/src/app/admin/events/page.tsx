"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchEvents } from "@/lib/api";
type EventRow = {
  id: string;
  title: string;
  category?: string;
  status?: string;
  startDate?: string;
  city?: string;
};
export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [category, setCategory] = useState("All categories");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchEvents({})
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);
  const categories = useMemo(
    () =>
      Array.from(
        new Set(events.map((event) => event.category).filter(Boolean)),
      ),
    [events],
  );
  const filtered = useMemo(
    () =>
      events.filter(
        (event) =>
          (status === "All statuses" || event.status === status) &&
          (category === "All categories" || event.category === category) &&
          `${event.title} ${event.city || ""}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [events, query, status, category],
  );
  const published = events.filter(
    (event) => event.status === "published",
  ).length;
  const drafts = events.filter((event) => event.status !== "published").length;
  return (
    <main className="min-h-screen bg-[#f4faff] px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-600">
              Content moderation
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">Events</h1>
            <p className="mt-2 text-slate-500">
              Review, search and manage every event on Gatherly.
            </p>
          </div>
          <Link
            href="/events/create"
            className="rounded-xl bg-sky-600 px-5 py-3 text-center text-sm font-bold text-white shadow-lg shadow-sky-600/20 hover:bg-sky-700"
          >
            + Create event
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            [
              "Total events",
              events.length,
              "All platform events",
              "bg-sky-50 text-sky-700",
            ],
            [
              "Published",
              published,
              "Visible to attendees",
              "bg-emerald-50 text-emerald-700",
            ],
            [
              "Draft / review",
              drafts,
              "Needs attention",
              "bg-amber-50 text-amber-700",
            ],
          ].map(([label, value, sub, tone]) => (
            <div
              key={String(label)}
              className={`rounded-2xl border border-white p-5 shadow-sm ${tone}`}
            >
              <p className="text-xs font-bold uppercase tracking-wider opacity-70">
                {label}
              </p>
              <p className="mt-2 text-3xl font-black">{value}</p>
              <p className="mt-1 text-xs font-semibold opacity-70">{sub}</p>
            </div>
          ))}
        </div>
        <section className="mt-8 overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-sky-100 p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold">Event directory</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {loading
                    ? "Loading live events…"
                    : `${filtered.length} events shown`}
                </p>
              </div>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title or city…"
                className="rounded-lg border border-sky-100 bg-sky-50/50 px-3 py-2 text-sm outline-none focus:border-sky-400 sm:w-64"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="rounded-lg border border-sky-100 bg-white px-3 py-2 text-xs font-semibold outline-none"
              >
                <option>All statuses</option>
                <option>published</option>
                <option>draft</option>
                <option>pending</option>
              </select>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-lg border border-sky-100 bg-white px-3 py-2 text-xs font-semibold outline-none"
              >
                <option>All categories</option>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="divide-y divide-sky-50">
            {loading ? (
              <p className="p-8 text-sm text-slate-500">
                Loading events from the platform API…
              </p>
            ) : (
              filtered.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-sky-50/50 sm:flex-row sm:items-center"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-lg font-black text-sky-700">
                    {event.title?.[0] || "E"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-slate-900">
                      {event.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {event.city || "Location pending"} ·{" "}
                      {event.startDate
                        ? new Date(event.startDate).toLocaleDateString(
                            "en-IN",
                            { day: "numeric", month: "short", year: "numeric" },
                          )
                        : "Date pending"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold capitalize text-indigo-700">
                      {event.category || "general"}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${event.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                    >
                      {event.status || "draft"}
                    </span>
                    <Link
                      href={`/admin/events/${event.id}`}
                      className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))
            )}
            {!loading && !filtered.length && (
              <p className="p-8 text-sm text-slate-500">
                No events match your filters.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
