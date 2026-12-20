"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  UserCog,
  CreditCard,
  History,
  Headphones,
  Users,
  LogOut,
  Star,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";

/* Custom Sleek Duo-Tone Bottom Nav Icons */
function IconSupport({ active }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <path
        d="M4 13v-1a8 8 0 0 1 16 0v1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="2.5"
        y="12"
        width="4"
        height="6.5"
        rx="2"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.35" : "0.22"}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="17.5"
        y="12"
        width="4"
        height="6.5"
        rx="2"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.35" : "0.22"}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M19.5 18.5v.5a2.5 2.5 0 0 1-2.5 2.5h-3.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12.5" cy="21.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

function IconWallet({ active }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <rect
        x="2.5"
        y="5.5"
        width="19"
        height="14"
        rx="3.5"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.28" : "0.18"}
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path
        d="M5.5 5.5V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M15 10.5h6.5v4H15a2 2 0 0 1 0-4Z"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.45" : "0.25"}
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle cx="15.5" cy="12.5" r="1" fill="currentColor" />
    </svg>
  );
}

function IconHome() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
      <path
        d="M3.5 10.7 11.2 4.3a1.3 1.3 0 0 1 1.6 0l7.7 6.4c.5.4.2 1.3-.5 1.3h-1.2v7.2a1.8 1.8 0 0 1-1.8 1.8h-3.2v-5.2a1.8 1.8 0 0 0-3.6 0V21H7a1.8 1.8 0 0 1-1.8-1.8V12H4c-.7 0-1-.9-.5-1.3Z"
        fill="#ffffff"
        fillOpacity="0.95"
      />
    </svg>
  );
}

function IconTeam({ active }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <circle
        cx="9"
        cy="8"
        r="3.2"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.35" : "0.22"}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M3 19c0-3 2.7-5 6-5s6 2 6 5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle
        cx="16.8"
        cy="9"
        r="2.4"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.3" : "0.18"}
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M16.5 14.3c2.4.4 4.5 1.9 4.5 4.7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconProfile({ active }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <circle
        cx="12"
        cy="8"
        r="3.6"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.38" : "0.22"}
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path
        d="M4.5 19.5c0-3.4 3.4-5.5 7.5-5.5s7.5 2.1 7.5 5.5"
        fill={active ? "#fbbf24" : "currentColor"}
        fillOpacity={active ? "0.22" : "0.14"}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AppShell({ user, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const displayName = user?.name || "User";
  const balanceText = Number(user?.balance || 0).toFixed(2);
  const isVerified = Boolean(
    user?.isActivated || user?.isActive || user?.accountStatus === "active"
  );

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U";

  const joinedLabel = (() => {
    try {
      if (!user?.createdAt) return "Dec 2026";
      const d = new Date(user.createdAt);
      return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    } catch {
      return "Dec 2026";
    }
  })();

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  const isSupport = pathname === "/support";
  const isWithdraw = pathname?.startsWith("/withdraw");
  const isHome = pathname === "/dashboard";
  const isTeam = pathname === "/referral-team";
  const isProfile = pathname === "/settings";

  return (
    <div className="min-h-screen flex flex-col pb-28" style={{ background: "linear-gradient(180deg, #dde4ff 0%, #eceeff 48%, #f3e8ff 100%)", backgroundAttachment: "fixed" }}>
      {/* Top Royal Indigo & Gold Curved Header */}
      <header
        className="sticky top-0 z-30 text-white rounded-b-[24px] shadow-[0_8px_22px_rgba(30,64,175,0.28)]"
        style={{
          background:
            "linear-gradient(135deg, #1e1b4b 0%, #1e40af 60%, #2563eb 100%)",
        }}
      >
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 pt-3 pb-4">
          {/* Row 1: Menu + Brand + Gold Wallet Pill */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center transition-colors shrink-0"
            >
              <Menu className="w-5 h-5 text-white" />
            </button>

            <Link
              href="/dashboard"
              className="text-[13px] sm:text-base font-black tracking-wider uppercase text-white no-underline truncate text-center"
            >
              BANGLADESH TOP WORK
            </Link>

            <Link
              href="/withdraw"
              className="shrink-0 rounded-full px-3 py-1.5 text-xs sm:text-sm font-black text-[#1e1b4b] flex items-center gap-1 no-underline shadow-[0_3px_12px_rgba(245,158,11,0.4)] hover:brightness-105 transition"
              style={{
                background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
              }}
            >
              <span>৳{balanceText}</span>
            </Link>
          </div>

          {/* Row 2: Gold Avatar + Welcome Name + Verified Badge */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#fbbf24] text-[#1e1b4b] border-2 border-white flex items-center justify-center overflow-hidden shrink-0 font-extrabold text-xs shadow-sm">
                {user?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <div className="leading-tight min-w-0">
                <div className="text-[10px] font-semibold text-blue-200">
                  স্বাগতম
                </div>
                <div className="text-sm font-extrabold text-white truncate">
                  {displayName}
                </div>
              </div>
            </div>

            <Link
              href={isVerified ? "/settings" : "/activate"}
              className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold bg-white/15 hover:bg-white/25 border border-white/20 text-white px-2.5 py-1 rounded-full no-underline transition-colors"
            >
              <Star
                className={`w-3 h-3 ${
                  isVerified
                    ? "text-[#fbbf24] fill-[#fbbf24]"
                    : "text-blue-200"
                }`}
              />
              <span>{isVerified ? "Verified" : "Unverified"}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Left Slide-out Sidebar Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0f172a]/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[285px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
            <div
              className="flex items-center justify-between px-4 py-3.5 text-white"
              style={{
                background:
                  "linear-gradient(135deg, #1e1b4b 0%, #1e40af 100%)",
              }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#fbbf24] text-[#1e1b4b] font-black text-xs flex items-center justify-center shadow-sm">
                  BD
                </div>
                <span className="font-extrabold text-sm tracking-wide text-white">
                  BD TOP WORK
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 text-center border-b border-slate-100">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#fbbf24] text-[#1e1b4b] border-2 border-[#1e40af] flex items-center justify-center overflow-hidden font-black text-lg shadow-sm">
                {user?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <h3 className="mt-2.5 font-extrabold text-slate-900 text-sm">
                {displayName}
              </h3>
              <div className="mt-1 flex items-center justify-center gap-2 text-xs">
                {user?.numericId && (
                  <span className="text-slate-500 font-semibold">
                    ID: #{user.numericId}
                  </span>
                )}
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isVerified
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {isVerified ? "• Active" : "• Inactive"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                <div>
                  <div className="text-[10px] uppercase text-slate-400 font-bold">
                    Balance
                  </div>
                  <div className="text-xs font-extrabold text-[#1e40af]">
                    ৳ {balanceText}
                  </div>
                </div>
                <div className="border-l border-slate-200">
                  <div className="text-[10px] uppercase text-slate-400 font-bold">
                    Joined
                  </div>
                  <div className="text-xs font-bold text-slate-700">
                    {joinedLabel}
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    router.push("/settings");
                  }}
                  className="py-2 px-3 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white text-xs font-bold transition-colors"
                >
                  প্রোফাইল
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    router.push("/support");
                  }}
                  className="py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors"
                >
                  সাপোর্ট
                </button>
              </div>
            </div>

            <nav className="p-3 space-y-4 flex-1 text-sm">
              <div>
                <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  MAIN NAVIGATION
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-[#1e40af] font-medium no-underline"
                >
                  <LayoutDashboard className="w-4 h-4 text-blue-600" />
                  Dashboard
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-[#1e40af] font-medium no-underline"
                >
                  <UserCog className="w-4 h-4 text-indigo-600" />
                  Profile Update
                </Link>
              </div>

              <div>
                <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  FINANCE
                </div>
                <Link
                  href="/withdraw"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-[#1e40af] font-medium no-underline"
                >
                  <CreditCard className="w-4 h-4 text-amber-600" />
                  Withdraw Funds
                </Link>
                <Link
                  href="/withdraw?tab=history"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-[#1e40af] font-medium no-underline"
                >
                  <History className="w-4 h-4 text-blue-500" />
                  Payment History
                </Link>
              </div>

              <div>
                <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  TEAM &amp; SUPPORT
                </div>
                <Link
                  href="/referral-team"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-[#1e40af] font-medium no-underline"
                >
                  <Users className="w-4 h-4 text-purple-600" />
                  My Team
                </Link>
                <Link
                  href="/support"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-[#1e40af] font-medium no-underline"
                >
                  <Headphones className="w-4 h-4 text-rose-500" />
                  Helpline
                </Link>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  ACCOUNT
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-red-600 hover:bg-red-50 font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </div>
            </nav>

            <div className="px-4 py-2.5 text-center text-[10px] text-slate-400 border-t border-slate-100">
              Developed by Fahim Ahmmed
            </div>
          </aside>
        </div>
      )}

      {/* Middle Page Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-5 py-5">
        {children}
      </main>

      {/* Bottom Dark Floating Pill Navigation Bar with Sleek Duo-Tone Icons */}
      <footer className="fixed bottom-0 inset-x-0 z-30 pointer-events-none px-3 pb-3 pt-1">
        <div
          className="pointer-events-auto max-w-lg mx-auto border border-white/15 rounded-[24px] h-[66px] shadow-[0_12px_30px_rgba(30,27,75,0.45)] grid grid-cols-5 items-center px-2 relative"
          style={{
            background:
              "linear-gradient(135deg, #17153b 0%, #1e1b4b 55%, #1e296b 100%)",
          }}
        >
          {/* Help */}
          <Link
            href="/support"
            className={`group flex flex-col items-center justify-center gap-0.5 no-underline transition-all ${
              isSupport ? "text-[#fbbf24]" : "text-indigo-200/80 hover:text-white"
            }`}
          >
            <div
              className={`w-10 h-7 rounded-xl flex items-center justify-center transition-all ${
                isSupport
                  ? "bg-[#fbbf24]/18 shadow-[0_0_12px_rgba(251,191,36,0.28)]"
                  : "group-hover:bg-white/10"
              }`}
            >
              <IconSupport active={isSupport} />
            </div>
            <span className="text-[10.5px] font-bold leading-none">হেল্প</span>
          </Link>

          {/* Wallet */}
          <Link
            href="/withdraw"
            className={`group flex flex-col items-center justify-center gap-0.5 no-underline transition-all ${
              isWithdraw ? "text-[#fbbf24]" : "text-indigo-200/80 hover:text-white"
            }`}
          >
            <div
              className={`w-10 h-7 rounded-xl flex items-center justify-center transition-all ${
                isWithdraw
                  ? "bg-[#fbbf24]/18 shadow-[0_0_12px_rgba(251,191,36,0.28)]"
                  : "group-hover:bg-white/10"
              }`}
            >
              <IconWallet active={isWithdraw} />
            </div>
            <span className="text-[10.5px] font-bold leading-none">ওয়ালেট</span>
          </Link>

          {/* Center Floating Home Button */}
          <div className="flex flex-col items-center justify-center relative -top-4">
            <Link
              href="/dashboard"
              aria-label="হোম"
              className={`w-[56px] h-[56px] rounded-full text-white border-[4px] border-[#f3e8ff] flex items-center justify-center no-underline shadow-[0_8px_22px_rgba(37,99,235,0.55)] hover:scale-105 active:scale-95 transition-all ${
                isHome
                  ? "ring-2 ring-[#fbbf24]"
                  : "ring-1 ring-white/25"
              }`}
              style={{
                background:
                  "linear-gradient(135deg, #3b82f6 0%, #2563eb 55%, #1e40af 100%)",
              }}
            >
              <IconHome />
            </Link>
            <span
              className={`text-[10px] font-extrabold leading-none mt-1 ${
                isHome ? "text-[#fbbf24]" : "text-indigo-200/85"
              }`}
            >
              হোম
            </span>
          </div>

          {/* Team */}
          <Link
            href="/referral-team"
            className={`group flex flex-col items-center justify-center gap-0.5 no-underline transition-all ${
              isTeam ? "text-[#fbbf24]" : "text-indigo-200/80 hover:text-white"
            }`}
          >
            <div
              className={`w-10 h-7 rounded-xl flex items-center justify-center transition-all ${
                isTeam
                  ? "bg-[#fbbf24]/18 shadow-[0_0_12px_rgba(251,191,36,0.28)]"
                  : "group-hover:bg-white/10"
              }`}
            >
              <IconTeam active={isTeam} />
            </div>
            <span className="text-[10.5px] font-bold leading-none">টিম</span>
          </Link>

          {/* Profile */}
          <Link
            href="/settings"
            className={`group flex flex-col items-center justify-center gap-0.5 no-underline transition-all ${
              isProfile ? "text-[#fbbf24]" : "text-indigo-200/80 hover:text-white"
            }`}
          >
            <div
              className={`w-10 h-7 rounded-xl flex items-center justify-center transition-all ${
                isProfile
                  ? "bg-[#fbbf24]/18 shadow-[0_0_12px_rgba(251,191,36,0.28)]"
                  : "group-hover:bg-white/10"
              }`}
            >
              <IconProfile active={isProfile} />
            </div>
            <span className="text-[10.5px] font-bold leading-none">প্রোফাইল</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}

export default AppShell;