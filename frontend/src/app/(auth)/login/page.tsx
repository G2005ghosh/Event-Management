'use client';

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { loginUser } from "@/lib/api";
import AuthCard from "@/app/components/auth/AuthCard";

const loginSchema = z.object({
  email: z.string().min(1, "Enter an email or phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;
type Role = "attendee" | "organizer" | "admin";

export const dynamic = "force-dynamic";

const ROLE_CONFIG: Record<Role, { label: string; hint: string; redirect: string }> = {
  attendee: {
    label: "Attendee",
    hint: "Browse and book events seamlessly.",
    redirect: "/events",
  },
  organizer: {
    label: "Organizer",
    hint: "Manage your events, tickets, and telemetry.",
    redirect: "/dashboard",
  },
  admin: {
    label: "Admin",
    hint: "Full enterprise platform access.",
    redirect: "/admin",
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

      if (realRole !== selectedRole) {
        setServerError(
          `This account is registered as "${realRole}". Please switch to the correct role.`
        );
        return;
      }

      const userPayload = JSON.stringify({
        id: result.user?.id,
        email: result.user?.email || values.email,
        name: result.user?.name || values.email.split("@")[0],
        role: realRole,
      });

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
    <main className="relative min-h-screen flex items-center justify-center px-6 py-20 bg-[#070b14] text-white overflow-hidden">

      {/* Subtle ambient glow behind card — one moment only */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-orange-900/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-slate-900/30 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md perspective-1000">
        <AuthCard title="Sign in" subtitle="Welcome back to Gatherly">
          {/* Role selector */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase mb-3 text-center">
              Portal access
            </p>
            <div className="grid grid-cols-3 gap-2 bg-[#111827] p-1 rounded-xl border border-slate-800">
              {(Object.entries(ROLE_CONFIG) as [Role, typeof ROLE_CONFIG[Role]][]).map(([role, rc]) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => { setSelectedRole(role); setServerError(""); }}
                  className={`rounded-lg py-2.5 px-2 text-xs font-medium transition-colors duration-200 ${
                    selectedRole === role
                      ? "bg-white text-[#070b14] shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-[#111827]"
                  }`}
                >
                  {rc.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">
              {cfg.hint}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Email or phone number
              </label>
              <input
                type="text"
                placeholder="you@example.com or +91..."
                {...register("email")}
                className="w-full rounded-lg border border-slate-700 bg-[#111827] px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-colors"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400 font-medium">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-300">Password</label>
                <Link href="/forgot-password" className="text-xs font-medium text-accent hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your secure password"
                  {...register("password")}
                  className="w-full rounded-lg border border-slate-700 bg-[#111827] pl-4 pr-12 py-3 text-sm text-white placeholder-slate-600 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-400 font-medium">{errors.password.message}</p>}
            </div>

            {serverError && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-400 font-medium text-center">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-accent px-4 py-3 text-sm font-bold text-white shadow-lg shadow-orange-900/30 hover:bg-accent-soft hover:shadow-orange-900/40 hover:-translate-y-0.5 transition-all disabled:opacity-70 cursor-pointer active:scale-95"
            >
              {isSubmitting ? "Signing in..." : `Sign in as ${cfg.label}`}
            </button>
          </form>

          <p className="mt-10 text-center text-sm text-slate-400">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-bold text-white hover:underline">
              Create free account
            </Link>
          </p>
        </AuthCard>
      </div>
    </main>
  );
}