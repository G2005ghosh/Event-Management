'use client';

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <section className="relative w-full max-w-md rounded-[1.5rem] border border-slate-800 bg-[#0c101d]/80 p-8 sm:p-12 shadow-[0_24px_48px_rgba(0,0,0,0.6)]">
      <div className="text-center mb-10">
        <span className="block text-[10px] font-semibold tracking-[0.15em] text-slate-500 uppercase mb-3">
          {title}
        </span>
        <h2 className="text-3xl font-bold text-white tracking-tight">{subtitle}</h2>
      </div>

      <div className="space-y-5">{children}</div>
    </section>
  );
}