"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { loginUser } from "@/lib/api";

const loginSchema = z.object({
  email: z.string().min(1, "Enter an email or phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;
type Role = "attendee" | "organizer" | "admin";

export const dynamic = "force-dynamic";

const ROLE_CONFIG: Record<Role, { label: string; hint: string; redirect: string; color: string }> = {
  attendee: {
    label: "Attendee",
    hint: "Browse and book events across India.",
    redirect: "/events",
    color: "bg-emerald-600",
  },
  organizer: {
    label: "Organizer",
    hint: "Manage your events, tickets, and analytics.",
    redirect: "/dashboard",
    color: "bg-blue-600",
  },
  admin: {
    label: "Admin",
    hint: "Full platform access â€” users, events, settings.",
    redirect: "/admin",
    color: "bg-red-600",
  },
};

export default function LoginPage() {
  const router = useRouter();
  const fromUrl = typeof window === "undefined"
    ? ""
    : new URLSearchParams(window.location.search).get("from") || "";
  const roleFromUrl = typeof window === "undefined"
    ? ""
    : new URLSearchParams(window.location.search).get("role") || "";
  const [selectedRole, setSelectedRole] = useState<Role>(roleFromUrl === "admin" ? "admin" : "attendee");
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginForm) {
    setServerError("");
    try {
      const result = await loginUser(values.email, values.password);
      const realRole = result.user?.role || selectedRole;

      // Block if role doesn't match
      if (realRole !== selectedRole) {
        setServerError(
          `This account is registered as "${realRole}". Please switch to the correct role tab.`
        );
        return;
      }

      const userPayload = JSON.stringify({
        id: result.user?.id,
        email: result.user?.email || values.email,
        name: result.user?.name || values.email.split("@")[0],
        role: realRole,
      });

      // eslint-disable-next-line react-hooks/immutability
      document.cookie = `auth_user=${encodeURIComponent(userPayload)}; path=/; max-age=604800; SameSite=Lax`;
      localStorage.setItem("access_token", result.access_token);
      localStorage.setItem("user_info", userPayload);

      const destination = fromUrl || ROLE_CONFIG[realRole as Role]?.redirect || "/events";
      router.push(destination);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setServerError(msg ? (Array.isArray(msg) ? msg.join(", ") : msg) : "Invalid email or password. Please try again.");
    }
  }

  const cfg = ROLE_CONFIG[selectedRole];

  return (
    <main className="relative min-h-[90vh] flex items-center justify-center px-6 py-16 bg-gradient-to-b from-blue-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md rounded-3xl border border-slate-700/60 bg-slate-900/80 p-8 sm:p-10 shadow-2xl shadow-blue-500/10 backdrop-blur-xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 text-white font-black text-xl shadow-lg shadow-blue-500/30">
              G
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              Gather<span className="text-blue-400">ly</span>
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-black text-white tracking-tight">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-400">Select your account type and sign in.</p>
        </div>

        {/* 3-Way Role Toggle */}
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
            Sign in as
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(Object.entries(ROLE_CONFIG) as [Role, typeof ROLE_CONFIG[Role]][]).map(([role, rc]) => (
              <button
                key={role}
                type="button"
                onClick={() => { setSelectedRole(role); setServerError(""); }}
                className={`rounded-xl border py-2.5 px-2 text-xs font-bold transition-all ${
                  selectedRole === role
                    ? role === "admin"
                      ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/20"
                      : role === "organizer"
                      ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20"
                      : "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                    : "border-slate-700 bg-slate-800/60 text-slate-400 hover:text-white hover:border-slate-500"
                }`}
              >
                {rc.label}
              </button>
            ))}
          </div>
          <div className={`mt-3 rounded-xl border px-3 py-2 text-center text-[11px] font-medium transition-colors ${
            selectedRole === "admin"
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : selectedRole === "organizer"
              ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          }`}>
            {cfg.hint}
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Email or Phone Number</label>
            <input
              type="text"
              placeholder="you@example.com or +91..."
              {...register("email")}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Password</label>
              <Link href="/forgot-password" className="text-xs text-blue-400 hover:underline">Forgot password?</Link>
            </div>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                {...register("password")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/60 pl-4 pr-10 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
          </div>

          {serverError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-400 text-center">
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition disabled:opacity-60 cursor-pointer ${
              selectedRole === "admin"
                ? "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-red-500/25"
                : selectedRole === "organizer"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/25"
                : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/25"
            }`}
          >
            {isSubmitting ? "Signing in..." : `Sign in as ${cfg.label}`}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-cyan-400 hover:underline">
            Create a free account
          </Link>
        </p>
      </div>
    </main>
  );
}

