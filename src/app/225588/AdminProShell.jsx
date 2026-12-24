"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Activity,
  Gift,
} from "lucide-react";
import AdminWithdrawSummaryBanner from "@/components/AdminWithdrawSummaryBanner";

export default function AdminProShell({ hasSession, children }) {
  const pathname = usePathname();
  const isFeatures = pathname?.startsWith("/225588/features");
  const isRefer = pathname?.startsWith("/225588/refer-control");
  const isDashboard = !isFeatures && !isRefer;

  // Logged-out admin login screen (clean, no admin stats exposed)
  if (!hasSession) {
    return (
      <div
        className="min-h-screen w-full"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(37,99,235,0.28), transparent 45%), linear-gradient(145deg, #0f172a 0%, #1e1b4b 55%, #1e3a8a 100%)",
        }}
      >
        {children}
      </div>
    );
  }

  return (
    <div className="btw-admin-pro min-h-screen flex flex-col lg:flex-row text-slate-800">
      {/* Desktop Left Dark Command Sidebar */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 text-white sticky top-0 h-screen border-r border-white/10 shadow-2xl"
        style={{
          background:
            "linear-gradient(180deg, #0f172a 0%, #17153b 52%, #1e1b4b 100%)",
        }}
      >
        {/* Brand Emblem */}
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-[#1e1b4b] shadow-lg shrink-0"
              style={{
                background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
              }}
            >
              BTW
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black tracking-wide text-white truncate">
                BD TOP WORK
              </div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                <ShieldCheck className="w-3 h-3" />
                <span>Admin ERP Pro</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
          <div className="px-3 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-300/60">
            কন্ট্রোল মেনু
          </div>

          <Link
            href="/225588"
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold no-underline transition-all ${
              isDashboard
                ? "bg-gradient-to-r from-[#2563eb] to-[#1e40af] text-white shadow-lg shadow-blue-900/40 border border-white/15"
                : "text-indigo-100/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <LayoutGrid className={`w-4 h-4 ${isDashboard ? "text-[#fbbf24]" : ""}`} />
            <span>মেইন ড্যাশবোর্ড</span>
          </Link>

          <Link
            href="/225588/refer-control"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold no-underline transition-all ${
              isRefer
                ? "bg-gradient-to-r from-[#2563eb] to-[#1e40af] text-white shadow-lg shadow-blue-900/40 border border-white/15"
                : "text-indigo-100/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-3">
              <Gift className={`w-4 h-4 ${isRefer ? "text-[#fbbf24]" : "text-amber-300"}`} />
              <span>রেফার কন্ট্রোল</span>
            </span>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              NEW
            </span>
          </Link>

          <Link
            href="/225588/features"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold no-underline transition-all ${
              isFeatures
                ? "bg-gradient-to-r from-[#2563eb] to-[#1e40af] text-white shadow-lg shadow-blue-900/40 border border-white/15"
                : "text-indigo-100/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-3">
              <Sparkles className={`w-4 h-4 ${isFeatures ? "text-[#fbbf24]" : ""}`} />
              <span>ফিচার কন্ট্রোল</span>
            </span>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#fbbf24]/20 text-[#fbbf24] border border-[#fbbf24]/30">
              ৮টি
            </span>
          </Link>

          <div className="pt-4">
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-300/60">
              কুইক লিংক
            </div>
            <Link
              href="/dashboard"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-indigo-100/75 hover:bg-white/10 hover:text-white no-underline transition-all"
            >
              <span>ইউজার সাইট দেখুন</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-75" />
            </Link>
          </div>
        </nav>

        {/* Bottom Live Status & Credit */}
        <div className="p-3.5 border-t border-white/10 space-y-2.5">
          <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <Activity className="w-3.5 h-3.5" />
              <span>সিস্টেম অনলাইন</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="text-center text-[10px] text-indigo-300/60 font-medium">
            Developed by Fahim Ahmmed
          </div>
        </div>
      </aside>

      {/* Main Right Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile / Tablet Quick-Switch Command Strip */}
        <div
          className="lg:hidden sticky top-0 z-40 px-3 py-2.5 text-white shadow-md border-b border-white/10"
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
          }}
        >
          <div className="flex items-center justify-between gap-2 max-w-5xl mx-auto">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-[11px] text-[#1e1b4b]"
                style={{
                  background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
                }}
              >
                BTW
              </div>
              <span className="text-xs font-extrabold tracking-wide">
                ADMIN PRO
              </span>
            </div>

            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl border border-white/10">
              <Link
                href="/225588"
                className={`px-2 py-1 rounded-lg text-[11px] font-bold no-underline transition ${
                  isDashboard
                    ? "bg-[#fbbf24] text-[#1e1b4b] shadow-sm"
                    : "text-indigo-100 hover:text-white"
                }`}
              >
                ড্যাশবোর্ড
              </Link>
              <Link
                href="/225588/refer-control"
                className={`px-2 py-1 rounded-lg text-[11px] font-bold no-underline transition ${
                  isRefer
                    ? "bg-[#fbbf24] text-[#1e1b4b] shadow-sm"
                    : "text-amber-300 hover:text-white"
                }`}
              >
                রেফার
              </Link>
              <Link
                href="/225588/features"
                className={`px-2 py-1 rounded-lg text-[11px] font-bold no-underline transition ${
                  isFeatures
                    ? "bg-[#fbbf24] text-[#1e1b4b] shadow-sm"
                    : "text-indigo-100 hover:text-white"
                }`}
              >
                ফিচার (৮)
              </Link>
            </div>
          </div>
        </div>

        {/* Admin Page Content (Always visible when logged in!) */}
        <div className="btw-admin-content flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
          {/* Total Withdraw Paid Summary Banner (visible on Dashboard, Withdrawals & Refer Control) */}
          <AdminWithdrawSummaryBanner />

          {/* Prominent Refer Control + Member Delete/Ban Card on Main Dashboard */}
          {isDashboard && (
            <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/225588/refer-control"
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 text-slate-950 shadow-md border border-amber-500/30 no-underline hover:brightness-95 transition"
              >
                <div>
                  <div className="text-sm font-black">🎁 রেফার কন্ট্রোল (বোনাস ও রেট)</div>
                  <div className="text-[11px] font-semibold text-slate-800 mt-0.5">
                    প্রতি রেফার টাকা পরিবর্তন, ইউজার রেট ও রেফার চালু/বন্ধ
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-slate-950 text-amber-300 text-xs font-extrabold shrink-0">
                  খুলুন →
                </span>
              </Link>

              <Link
                href="/225588/refer-control"
                className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md border border-red-400/30 no-underline hover:brightness-95 transition"
              >
                <div>
                  <div className="text-sm font-black">🚫 মেম্বার ডিলিট ও স্থায়ী ব্যান</div>
                  <div className="text-[11px] font-medium text-red-100 mt-0.5">
                    অসাধু মেম্বার মুছে দিন — ওই নাম/নাম্বারে আর অ্যাকাউন্ট হবে না
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-white text-red-700 text-xs font-extrabold shrink-0">
                  খুলুন →
                </span>
              </Link>
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
