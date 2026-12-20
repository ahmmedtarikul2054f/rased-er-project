"use client";
import Link from "next/link";

export default function ActivationGate({ title = "ফিচারটি লক করা আছে" }) {
  return (
    <div className="max-w-lg mx-auto my-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-4">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl">
        🔒
      </div>
      <div className="space-y-1.5">
        <h2 className="text-xl font-extrabold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          এই ফিচারটি ব্যবহার করতে হলে আপনার অ্যাকাউন্টটি আগে অ্যাক্টিভেট করতে হবে। অ্যাকাউন্ট অ্যাক্টিভেট হলেই অঙ্ক করুন, কুইজ জব, টাইপিং জব, গিফট কোড এবং টার্গেট বোনাস আনলক হয়ে যাবে।
        </p>
      </div>
      <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
        <Link
          href="/activate-account"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-bold text-sm transition shadow-sm"
        >
          অ্যাকাউন্ট অ্যাক্টিভেট করুন →
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition"
        >
          ড্যাশবোর্ডে ফিরে যান
        </Link>
      </div>
    </div>
  );
}