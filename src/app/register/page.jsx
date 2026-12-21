"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useToaster } from "@gravity-ui/uikit";
import {
  LogIn,
  UserPlus,
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Users,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { signUp } from "@/lib/auth-client";

function formatAuthError(msg) {
  const m = String(msg || "");
  const lower = m.toLowerCase();
  if (lower.includes("user already exists") || lower.includes("already exist")) {
    return "এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে লগইন করুন।";
  }
  if (lower.includes("password") && lower.includes("short")) {
    return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।";
  }
  if (lower.includes("invalid email")) {
    return "সঠিক ইমেইল অ্যাড্রেস লিখুন।";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "সার্ভারের সাথে সংযোগ করা যাচ্ছে না। সার্ভার ও MongoDB চালু আছে কিনা চেক করুন।";
  }
  return m || "অ্যাকাউন্ট তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।";
}

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { add } = useToaster();

  const [referralId, setReferralId] = useState(searchParams.get("ref") || "");
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    let cleanMobile = mobile.replace(/\D/g, "");
    if (cleanMobile.startsWith("8801") && cleanMobile.length === 13) {
      cleanMobile = cleanMobile.slice(2);
    }

    if (fullName.trim().length < 2) {
      setErrorMsg("আপনার সঠিক পূর্ণ নাম লিখুন।");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(cleanMobile)) {
      setErrorMsg("সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)।");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড এক নয়।");
      return;
    }

    setLoading(true);
    try {
      const { error } = await signUp.email({
        email: email.trim().toLowerCase(),
        password,
        name: fullName.trim(),
        mobile: cleanMobile,
        referredBy: referralId.trim(),
      });

      if (error) {
        const bnError = formatAuthError(error.message);
        setErrorMsg(bnError);
        add({
          name: `reg-err-${Date.now()}`,
          title: "রেজিস্ট্রেশন ব্যর্থ",
          content: bnError,
          theme: "danger",
        });
      } else {
        add({
          name: `reg-ok-${Date.now()}`,
          title: "অ্যাকাউন্ট তৈরি সফল!",
          content: "স্বাগতম! আপনার ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে...",
          theme: "success",
        });
        try { localStorage.removeItem("btw_ref_code"); } catch {}
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      const bnError = formatAuthError(err?.message);
      setErrorMsg(bnError);
      add({
        name: `reg-catch-${Date.now()}`,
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
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60 transition"
              >
                <LogIn className="w-4 h-4" />
                <span>লগইন</span>
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-bold bg-gradient-to-r from-[#ff6600] to-[#f97316] text-white shadow-sm transition"
              >
                <UserPlus className="w-4 h-4" />
                <span>রেজিস্ট্রেশন</span>
              </Link>
            </div>
          </div>

          <div className="px-6 pt-5 pb-2 text-center">
            <h1 className="text-xl font-bold text-slate-800">নতুন অ্যাকাউন্ট তৈরি করুন</h1>
            <p className="text-xs text-slate-500 mt-1">
              ১টি মোবাইল নাম্বার দিয়ে কেবল ১টি অ্যাকাউন্ট খোলা যাবে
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
                আপনার পূর্ণ নাম <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="যেমন: ফাহিম আহমেদ"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#ff6600] focus:ring-2 focus:ring-orange-100 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                মোবাইল নাম্বার (১১ ডিজিট) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#ff6600] focus:ring-2 focus:ring-orange-100 outline-none transition"
                />
              </div>
            </div>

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
                রেফারেল আইডি (যদি থাকে)
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={referralId}
                  onChange={(e) => setReferralId(e.target.value)}
                  placeholder="যেমন: 34408 (ঐচ্ছিক)"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#ff6600] focus:ring-2 focus:ring-orange-100 outline-none transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  পাসওয়ার্ড <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষর"
                    className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#ff6600] focus:ring-2 focus:ring-orange-100 outline-none transition"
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

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  কনফার্ম পাসওয়ার্ড <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="পুনরায় দিন"
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#ff6600] focus:ring-2 focus:ring-orange-100 outline-none transition"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff6600] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "রেজিস্ট্রেশন সম্পন্ন করুন"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 py-2 px-3 rounded-lg">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>আপনার সকল তথ্য সম্পূর্ণ নিরাপদ ও সুরক্ষিত</span>
            </div>

            <p className="text-center text-xs text-slate-600 pt-1">
              ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
              <Link href="/login" className="text-[#1e40af] font-bold hover:underline">
                লগইন করুন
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

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3f6f9]" />}>
      <RegisterFormInner />
    </Suspense>
  );
}