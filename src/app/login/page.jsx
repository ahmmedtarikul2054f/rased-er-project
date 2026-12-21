"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToaster } from "@gravity-ui/uikit";
import {
  LogIn,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { signIn } from "@/lib/auth-client";

function formatLoginError(msg) {
  const m = String(msg || "");
  const lower = m.toLowerCase();
  if (lower.includes("invalid email or password") || lower.includes("invalid password") || lower.includes("credential")) {
    return "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেক করুন।";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "সার্ভারের সাথে সংযোগ করা যাচ্ছে না। সার্ভার ও MongoDB চালু আছে কিনা চেক করুন।";
  }
  return m || "লগইন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।";
}

export default function LoginPage() {
  const router = useRouter();
  const { add } = useToaster();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const { error } = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        const bnError = formatLoginError(error.message);
        setErrorMsg(bnError);
        add({
          name: `login-err-${Date.now()}`,
          title: "লগইন ব্যর্থ",
          content: bnError,
          theme: "danger",
        });
      } else {
        add({
          name: `login-ok-${Date.now()}`,
          title: "লগইন সফল!",
          content: "স্বাগতম! আপনার ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে...",
          theme: "success",
        });
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      const bnError = formatLoginError(err?.message);
      setErrorMsg(bnError);
      add({
        name: `login-catch-${Date.now()}`,
        title: "সার্ভার এরর",
        content: bnError,
        theme: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-[#f3f6f9] to-emerald-50">
      <header className="bg-gradient-to-r from-[#ff6600] to-[#f97316] text-white py-3.5 shadow-md">
        <div className="max-w-md mx-auto flex items-center justify-center gap-2.5 px-4">
          <div className="w-8 h-8 rounded-lg bg-[#fbbf24] text-[#1e1b4b] font-black shadow-sm text-xs flex items-center justify-center shadow-sm">
            BD
          </div>
          <div className="text-left">
            <p className="font-bold text-base leading-tight tracking-wide">Bangladesh Top Work</p>
            <p className="text-[11px] text-orange-100">বিশ্বস্ত অনলাইন আয়ের প্ল্যাটফর্ম</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          {/* Login / Register Toggle */}
          <div className="p-3 bg-slate-50 border-b border-slate-100">
            <div className="grid grid-cols-2 gap-1.5 bg-slate-200/70 p-1 rounded-xl">
              <Link
                href="/login"
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-bold bg-gradient-to-r from-[#ff6600] to-[#f97316] text-white shadow-sm transition"
              >
                <LogIn className="w-4 h-4" />
                <span>লগইন</span>
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60 transition"
              >
                <UserPlus className="w-4 h-4" />
                <span>রেজিস্ট্রেশন</span>
              </Link>
            </div>
          </div>

          <div className="px-6 pt-5 pb-2 text-center">
            <h1 className="text-xl font-bold text-slate-800">আপনার অ্যাকাউন্টে লগইন করুন</h1>
            <p className="text-xs text-slate-500 mt-1">
              ইমেইল ও পাসওয়ার্ড দিয়ে ড্যাশবোর্ডে প্রবেশ করুন
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 pt-4 space-y-4">
            {errorMsg && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                ইমেইল অ্যাড্রেস <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#ff6600] focus:ring-2 focus:ring-orange-100 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                পাসওয়ার্ড <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="আপনার পাসওয়ার্ড লিখুন"
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#ff6600] focus:ring-2 focus:ring-orange-100 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff6600] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 py-2 px-3 rounded-lg">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>নিরাপদ এনক্রিপ্টেড লগইন সিস্টেম</span>
            </div>

            <p className="text-center text-xs text-slate-600 pt-1">
              নতুন ব্যবহারকারী?{" "}
              <Link href="/register" className="text-[#1e40af] font-bold hover:underline">
                নতুন অ্যাকাউন্ট তৈরি করুন
              </Link>
            </p>
          </form>
        </div>

        <p className="mt-6 text-xs text-slate-500 font-medium">
          Developed by <span className="font-bold text-slate-700">Fahim Ahmmed</span>
        </p>
      </main>
    </div>
  );
}