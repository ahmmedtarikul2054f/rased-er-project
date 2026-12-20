"use client";
import React from "react";
import Link from "next/link";
import { ShieldAlert, Lock, ArrowLeft } from "lucide-react";
export function LockedPlaceholder({ title, isActive, variant = "bengali_verify", }) {
    if (!isActive) {
        return (<div className="min-h-[60vh] flex items-center justify-center px-3">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-slate-100 p-7 text-center">
          {variant === "gift_code" ? (<>
              <div className="w-12 h-12 mx-auto rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-3">
                <Lock className="w-6 h-6"/>
              </div>
              <h1 className="text-xl font-bold text-red-600">Gift Code Locked!</h1>
              <p className="mt-2 text-sm text-slate-500">
                Your account must be active to redeem gift codes.
              </p>
              <Link href="/activate-account" className="mt-5 inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors no-underline">
                <Lock className="w-4 h-4"/>
                Activate Account
              </Link>
            </>) : (<>
              <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                <ShieldAlert className="w-7 h-7"/>
              </div>
              <h1 className="text-xl font-bold text-slate-900">একাউন্ট ভেরিফাই প্রয়োজন!</h1>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                এই প্রজেক্টে কাজ করতে হলে আপনার একাউন্টটি ভেরিফাইড হতে হবে। নিচের বাটনে ক্লিক করে একাউন্ট ভেরিফাই সম্পন্ন করুন।
              </p>
              <Link href="/activate-account" className="mt-5 inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors no-underline">
                একাউন্ট ভেরিফাই করুন
              </Link>
            </>)}
        </div>
      </div>);
    }
    // Active user sees clean blank placeholder ready for future logic
    return (<div className="min-h-[60vh] flex items-center justify-center px-3">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-dashed border-slate-300 p-8 text-center">
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">
          এই পেজটি আপাতত ব্ল্যাঙ্ক প্লেসহোল্ডার হিসেবে রাখা হয়েছে। পরবর্তীতে নির্দিষ্ট লজিক ও কনটেন্ট এখানে যুক্ত করা হবে।
        </p>
        <Link href="/dashboard" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e40af] hover:underline no-underline">
          <ArrowLeft className="w-4 h-4"/>
          ড্যাশবোর্ডে ফিরে যান
        </Link>
      </div>
    </div>);
}
