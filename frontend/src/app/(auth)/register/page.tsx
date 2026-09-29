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
      // Show success and redirect to login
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
      <main className="relative min-h-[90vh] flex items-center justify-center px-6 py-16 bg-gradient-to-b from-blue-950 via-slate-900 to-slate-950 text-white overflow-hidden">
        <div className="text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 border-2 border-emerald-500">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-emerald-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-white">Account Created!</h2>
          <p className="text-slate-400 text-sm">Redirecting you to the login page...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-[90vh] flex items-center justify-center px-6 py-16 bg-gradient-to-b from-blue-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      <div className="absolute top-0 right-1/4 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />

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
          <h1 className="mt-4 text-2xl font-black text-white tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-slate-400">Join thousands of event-goers and organizers.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Role selector */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
              I am joining as
            </p>
            <div className="relative grid grid-cols-2 rounded-xl bg-slate-800/80 border border-slate-700 p-1">
              <div
                className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg bg-blue-600 shadow-lg transition-all duration-300 ${
                  role === "organizer" ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
                }`}
              />
              <label className="relative z-10 flex items-center justify-center gap-2 cursor-pointer py-2.5">
                <input type="radio" value="attendee" {...register("role")} className="sr-only" />
                <span className={`text-sm font-bold transition-colors duration-200 ${role === "attendee" ? "text-white" : "text-slate-400"}`}>
                  Attendee
                </span>
              </label>
              <label className="relative z-10 flex items-center justify-center gap-2 cursor-pointer py-2.5">
                <input type="radio" value="organizer" {...register("role")} className="sr-only" />
                <span className={`text-sm font-bold transition-colors duration-200 ${role === "organizer" ? "text-white" : "text-slate-400"}`}>
                  Organizer
                </span>
              </label>
            </div>
            <p className="mt-2 text-center text-[11px] text-slate-500">
              {role === "organizer"
                ? "Create and manage events, sell tickets, view analytics."
                : "Discover events, book tickets, get digital passes."}
            </p>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Full Name</label>
            <input
              type="text"
              placeholder="e.g. Rahul Sharma"
              {...register("name")}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p>}
          </div>

          {/* Company (organizer only) */}
          {role === "organizer" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Company / Organization Name
              </label>
              <input
                type="text"
                placeholder="e.g. TechFest Events Pvt. Ltd."
                {...register("companyName")}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              {...register("email")}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Phone Number</label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              {...register("phone")}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {/* {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone.message}</p>} */}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Password</label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="At least 6 characters"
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

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Confirm Password</label>
            <div className="relative mt-1.5">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                {...register("confirmPassword")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/60 pl-4 pr-10 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 focus:outline-none"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword && <p className="mt-1 text-xs text-rose-400">{errors.confirmPassword.message}</p>}
          </div>

          {serverError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-400 text-center">
              {serverError}
            </div>
          )}

                    <div className="flex items-start gap-2 pt-2">
            <input required type="checkbox" id="terms" className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
            <label htmlFor="terms" className="text-xs text-slate-500 font-medium">
              I agree to the <Link href="/terms" className="text-blue-600 hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>.
            </label>
          </div>
          <button type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-indigo-600 transition hover:shadow-blue-500/40 disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? "Creating Account..." : `Create ${role === "organizer" ? "Organizer" : "Attendee"} Account`}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-cyan-400 hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </main>
  );
}

