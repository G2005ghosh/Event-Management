"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

const organizerData = [
  {
    id: "alex-morgan",
    name: "Alex Morgan",
    company: "Alex Events Studio",
    email: "alex@gatherly.events",
    events: 24,
    attendees: "4,280",
    status: "Verified",
    color: "bg-sky-100 text-sky-700",
  },
  {
    id: "riya-kapoor",
    name: "Riya Kapoor",
    company: "Summit Works",
    email: "riya@summitworks.in",
    events: 18,
    attendees: "3,164",
    status: "Verified",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    id: "maya-events",
    name: "Maya Events",
    company: "Maya Celebrations",
    email: "maya@celebrations.in",
    events: 6,
    attendees: "892",
    status: "Pending",
    color: "bg-amber-100 text-amber-700",
  },
  {
    id: "dev-circle",
    name: "Dev Circle India",
    company: "Developer Community",
    email: "hello@devcircle.in",
    events: 12,
    attendees: "2,105",
    status: "Verified",
    color: "bg-emerald-100 text-emerald-700",
  },
];

export default function AdminOrganizersPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const filtered = useMemo(
    () =>
      organizerData.filter(
        (organizer) =>
          (status === "All" || organizer.status === status) &&
          `${organizer.name} ${organizer.company} ${organizer.email}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [query, status],
  );
  return (
    <main className="min-h-screen bg-[#f4faff] px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-600">
              Platform partners
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">
              Organizers
            </h1>
            <p className="mt-2 text-slate-500">
              Review partners, verification status and platform reach.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              window.alert(
                "Invite flow is ready. Connect your email provider to send organizer invitations.",
              )
            }
            className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-600/20 hover:bg-sky-700"
          >
            + Invite organizer
          </button>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Total organizers", "186", "↗ 12.5%", "bg-sky-50 text-sky-700"],
            [
              "Verified partners",
              "142",
              "76% of total",
              "bg-emerald-50 text-emerald-700",
            ],
            [
              "Pending review",
              "12",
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
          <div className="flex flex-col gap-3 border-b border-sky-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Organizer directory</h2>
              <p className="mt-1 text-xs text-slate-500">
                {filtered.length} partners shown
              </p>
            </div>
            <div className="flex gap-2">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search organizers…"
                className="rounded-lg border border-sky-100 bg-sky-50/50 px-3 py-2 text-sm outline-none focus:border-sky-400"
              />
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="rounded-lg border border-sky-100 bg-white px-3 py-2 text-sm font-semibold outline-none"
              >
                <option>All</option>
                <option>Verified</option>
                <option>Pending</option>
              </select>
            </div>
          </div>
          <div className="divide-y divide-sky-50">
            {filtered.map((organizer) => (
              <div
                key={organizer.id}
                className="flex flex-col gap-4 p-5 transition hover:bg-sky-50/50 sm:flex-row sm:items-center"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-black ${organizer.color}`}
                >
                  {organizer.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900">{organizer.name}</p>
                  <p className="text-sm text-slate-500">
                    {organizer.company} · {organizer.email}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-5 text-sm sm:flex sm:items-center">
                  <div>
                    <p className="font-bold text-slate-900">
                      {organizer.events}
                    </p>
                    <p className="text-xs text-slate-500">Events</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">
                      {organizer.attendees}
                    </p>
                    <p className="text-xs text-slate-500">Attendees</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${organizer.status === "Verified" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                  >
                    {organizer.status}
                  </span>
                  <Link
                    href={`/admin/organizers/${organizer.id}`}
                    className="font-bold text-sky-700 hover:text-sky-900"
                  >
                    View &rarr;
                  </Link>
                </div>
              </div>
            ))}
            {!filtered.length && (
              <p className="p-8 text-sm text-slate-500">
                No organizers match your search.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
