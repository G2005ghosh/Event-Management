"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { sendOtp, resetPasswordWithOtp } from "@/lib/api";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!emailOrPhone) return toast.error("Please enter email or phone number");
    setLoading(true);
    try {
      await sendOtp(emailOrPhone);
      toast.success("OTP sent securely");
      setStep(2);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) return toast.error("Please enter a valid 6-digit OTP");
    setStep(3); // Moving to password step (verification happens combined with reset)
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      await resetPasswordWithOtp(emailOrPhone, otp, newPassword);
      toast.success("Password reset successful! You can now log in.");
      router.push("/login");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid OTP or failed to reset");
      if (err.response?.data?.message?.includes("OTP")) setStep(2); // Go back if OTP is wrong
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-slate-950 flex flex-col md:flex-row overflow-hidden font-sans relative">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-600/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "radial-gradient(circle at center, white 1px, transparent 1px)", backgroundSize: "32px 32px" }}
        />
      </div>

      <div className="flex-1 hidden md:flex flex-col justify-center px-12 lg:px-24 z-10">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400 mb-8 backdrop-blur-md">
            ðŸ”’ Account Recovery
          </div>
          <h1 className="text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Regain access <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              securely & swiftly.
            </span>
          </h1>
          <p className="mt-6 text-lg text-slate-400 leading-relaxed max-w-md">
            Enter your details to receive a 6-digit One Time Password (OTP). Don't worry, your account is safe with us.
          </p>
        </div>
      </div>

      <div className="w-full md:w-[480px] lg:w-[540px] bg-slate-900/50 backdrop-blur-xl border-l border-white/10 z-10 flex flex-col justify-center px-8 md:px-12 py-12 relative shadow-2xl">
        
        <div className="mb-8">
          <Link href="/login" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Link>
          <h2 className="text-3xl font-black text-white tracking-tight">
            {step === 1 ? "Forgot Password" : step === 2 ? "Verify OTP" : "New Password"}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {step === 1 ? "We'll send a secure 6-digit code to your email." 
             : step === 2 ? `Enter the code we sent to ${emailOrPhone}` 
             : "Create a strong new password."}
          </p>
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-5 animate-fade-in">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">Email or Phone</label>
              <input
                type="text"
                placeholder="you@example.com or +91 98765..."
                value={emailOrPhone}
                onChange={e => setEmailOrPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-cyan-500 transition hover:shadow-blue-500/40 disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Secure Code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-5 animate-fade-in">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">6-Digit Code</label>
              <input
                type="text"
                placeholder="------"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-center text-2xl tracking-[1em] font-black text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={otp.length !== 6}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-cyan-500 transition hover:shadow-blue-500/40 disabled:opacity-60"
            >
              Verify Code
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-5 animate-fade-in">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">New Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/60 pl-4 pr-10 py-3 text-sm text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 hover:brightness-110 transition disabled:opacity-60"
            >
              {loading ? "Updating..." : "Save & Login"}
            </button>
          </form>
        )}

      </div>
    </main>
  );
}

