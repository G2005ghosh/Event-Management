/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { registerUser } from "@/lib/api";
import AuthCard from "@/app/components/auth/AuthCard";

const registerSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
  role: z.enum(["attendee", "organizer"]),
  companyName: z.string().optional(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "attendee" },
  });

  const role = watch("role");

  async function onSubmit(values: RegisterForm) {
    setServerError("");
    try {
      await registerUser({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role: values.role,
        companyName: values.companyName,
      });
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setServerError(msg ? (Array.isArray(msg) ? msg.join(", ") : msg) : (err as any)?.message || "Registration failed. Please try again.");
    }
  }

  if (success) {
    return (
      <main className="relative min-h-screen flex items-center justify-center px-6 py-20 bg-[#070b14] text-white overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-orange-900/10 blur-[120px]" />
        </div>
        <div className="relative w-full max-w-md rounded-[1.5rem] border border-slate-800 bg-[#0c101d]/80 p-8 sm:p-12 shadow-[0_24px_48px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500/20 border-2 border-emerald-500/50 shadow-lg shadow-emerald-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10 text-emerald-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-white">Account Created!</h2>
          <p className="text-slate-400 text-sm font-medium">Redirecting you to secure login...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center px-6 py-20 bg-[#070b14] text-white overflow-hidden">

      {/* Subtle ambient glow behind card — one moment only */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-orange-900/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-slate-900/30 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md perspective-1000">
        <AuthCard title="Register" subtitle="Create your Gatherly account">
          {/* Role selector */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase mb-3 text-center">
              Account type
            </p>
            <div className="relative grid grid-cols-2 rounded-lg bg-[#111827] p-1 border border-slate-800">
              <div
                className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-lg bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg transition-all duration-200 ${
                  role === "organizer" ? "translate-x-[calc(100%+6px)]" : "translate-x-0"
                }`}
              />
              <label className="relative z-10 flex items-center justify-center gap-2 cursor-pointer py-3">
                <input type="radio" value="attendee" {...register("role")} className="sr-only" />
                <span className={`text-xs font-semibold tracking-wider transition-colors duration-200 ${role === "attendee" ? "text-white" : "text-slate-400"}`}>
                  Attendee
                </span>
              </label>
              <label className="relative z-10 flex items-center justify-center gap-2 cursor-pointer py-3">
                <input type="radio" value="organizer" {...register("role")} className="sr-only" />
                <span className={`text-xs font-semibold tracking-wider transition-colors duration-200 ${role === "organizer" ? "text-white" : "text-slate-400"}`}>
                  Organizer
                </span>
              </label>
            </div>
            <p className="mt-2 text-center text-xs text-slate-500 font-medium">
              {role === "organizer"
                ? "Create and manage events, sell tickets, view real-time analytics."
                : "Discover events, book tickets securely, get digital passes."}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              placeholder="e.g. Rahul Sharma"
              {...register("name")}
              className="w-full rounded-lg border border-slate-700 bg-[#111827] px-4 py-3 text-sm text-white placeholder:slate-600 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-colors"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-400 font-medium">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              {...register("email")}
              className="w-full rounded-lg border border-slate-700 bg-[#111827] px-4 py-3 text-sm text-white placeholder:slate-600 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-colors"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-400 font-medium">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Phone Number</label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              {...register("phone")}
              className="w-full rounded-lg border border-slate-700 bg-[#111827] px-4 py-3 text-sm text-white placeholder:slate-600 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="At least 6 characters"
                {...register("password")}
                className="w-full rounded-lg border border-slate-700 bg-[#111827] pl-4 pr-12 py-3 text-sm text-white placeholder:slate-600 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-colors"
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

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                {...register("confirmPassword")}
                className="w-full rounded-lg border border-slate-700 bg-[#111827] pl-4 pr-12 py-3 text-sm text-white placeholder:slate-600 focus:border-orange-600 focus:outline-none focus:ring-1 focus:ring-orange-600 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white focus:outline-none cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword && <p className="mt-1 text-xs text-rose-400 font-medium">{errors.confirmPassword.message}</p>}
          </div>

          {serverError && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-400 font-medium text-center">
              {serverError}
            </div>
          )}

          <div className="flex items-start gap-3 pt-2">
            <input required type="checkbox" id="terms" className="mt-1 w-4 h-4 rounded border-slate-700 bg-slate-950 text-orange-600 focus:ring-orange-600" />
            <label htmlFor="terms" className="text-xs text-slate-400 font-medium">
              I agree to the <Link href="/terms" className="text-white hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-white hover:underline">Privacy Policy</Link>.
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-accent px-4 py-3 text-sm font-bold text-white shadow-lg shadow-accent-900/30 hover:shadow-accent-900/40 hover:-translate-y-0.5 transition-all disabled:opacity-70 cursor-pointer active:scale-95"
          >
            {isSubmitting ? "Creating Account..." : `Create ${role === "organizer" ? "Organizer" : "Attendee"} Account`}
          </button>
        </AuthCard>
      </div>
    </main>
  );
}