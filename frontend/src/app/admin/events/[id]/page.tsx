"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchEventById } from "@/lib/api";

type EventDetails = { id: string; title: string; description?: string; category?: string; status?: string; city?: string; startDate?: string };

export default function AdminEventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const [event, setEvent] = useState<EventDetails | null>(null);
  useEffect(() => { params.then(({ id }) => fetchEventById(id).then((data) => setEvent(data as EventDetails))); }, [params]);
  return <main className="mx-auto max-w-4xl px-6 py-10">
    <Link href="/admin/events" className="text-sm font-semibold text-sky-700">← Back to events</Link>
    <div className="mt-6 rounded-2xl border border-sky-100 bg-white p-8 shadow-sm">
      {event ? <><p className="text-xs font-bold uppercase tracking-wider text-sky-600">{event.category || "Event"} · {event.status || "published"}</p><h1 className="mt-2 text-3xl font-black text-slate-900">{event.title}</h1><p className="mt-3 text-sm text-slate-500">{event.city || "Location pending"}{event.startDate ? ` · ${new Date(event.startDate).toLocaleDateString("en-IN")}` : ""}</p><p className="mt-6 leading-7 text-slate-600">{event.description || "No description has been added for this event yet."}</p></> : <p className="text-slate-500">Loading event details…</p>}
    </div>
  </main>;
}
