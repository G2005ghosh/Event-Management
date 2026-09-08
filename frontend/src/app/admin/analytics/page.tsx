export default function AdminAnalyticsPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
        Platform insights
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-900">Analytics</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["Conversion rate", "8.4%"],
          ["Avg. ticket value", "Rs. 2,940"],
          ["Repeat attendees", "36%"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm"
          >
            <p className="text-xs font-bold uppercase text-slate-500">
              {label}
            </p>
            <p className="mt-3 text-3xl font-black text-sky-700">{value}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
