import Link from "next/link";

export default async function AdminOrganizerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link
        href="/admin/organizers"
        className="text-sm font-semibold text-sky-700"
      >
        ← Back to organizers
      </Link>
      <div className="mt-6 rounded-2xl border border-sky-100 bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Organizer profile
        </p>
        <h1 className="mt-2 text-3xl font-black text-slate-900">
          Organizer {id}
        </h1>
        <p className="mt-4 text-slate-600">
          Organizer verification and event ownership details are managed from
          this admin workspace.
        </p>
      </div>
    </main>
  );
}
