"use client";

import React, { useEffect, useState } from "react";
import { useToaster } from "@gravity-ui/uikit";
import {
  Users,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  User,
  Award,
  Sparkles,
  Lock,
} from "lucide-react";

const LEVEL_STYLES = {
  1: {
    badge: "bg-gradient-to-br from-[#1e40af] to-[#1e40af] text-white",
    border: "border-emerald-200",
    pill: "bg-emerald-50 text-emerald-700",
  },
  2: {
    badge: "bg-gradient-to-br from-indigo-500 to-blue-600 text-white",
    border: "border-indigo-200",
    pill: "bg-indigo-50 text-indigo-700",
  },
  3: {
    badge: "bg-slate-200 text-slate-500",
    border: "border-slate-200",
    pill: "bg-slate-100 text-slate-500",
  },
  4: {
    badge: "bg-slate-200 text-slate-500",
    border: "border-slate-200",
    pill: "bg-slate-100 text-slate-500",
  },
};

export function TeamClient() {
  const { add } = useToaster();
  const [data, setData] = useState(null);
  const [openLevel, setOpenLevel] = useState(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/team", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  const referralLink =
    typeof window !== "undefined" && data?.referralCode
      ? `${window.location.origin}/register?ref=${data.referralCode}`
      : "";

  const handleCopyLink = async () => {
    if (!referralLink) return;
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    add({
      name: `ref-copy-${Date.now()}`,
      title: "রেফার লিংক কপি হয়েছে!",
      content: "আপনার বন্ধুদের সাথে লিংকটি শেয়ার করুন।",
      theme: "success",
    });
    setTimeout(() => setCopied(false), 1800);
  };

  if (!data) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center text-xs font-semibold text-slate-400">
        আপনার রেফারেল টিম লোড হচ্ছে...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-8">
      {/* Hero Summary Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1e40af] via-[#1e40af] to-[#1e3a8a] text-white p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/15 px-2.5 py-1 rounded-full">
              <Users className="w-3.5 h-3.5" />
              <span>আমার রেফারেল টিম</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              মোট সদস্য: {data.teamSize || 0} জন
            </h1>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-yellow-200" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="bg-white/15 rounded-xl p-2.5">
            <div className="text-[10px] text-emerald-100">একটিভ সদস্য</div>
            <div className="text-base font-extrabold mt-0.5">{data.activeSize || 0}</div>
          </div>
          <div className="bg-white/15 rounded-xl p-2.5">
            <div className="text-[10px] text-emerald-100">লেভেল ১</div>
            <div className="text-base font-extrabold mt-0.5">{data.levels?.[0]?.count || 0}</div>
          </div>
          <div className="bg-white/15 rounded-xl p-2.5">
            <div className="text-[10px] text-emerald-100">লেভেল ২</div>
            <div className="text-base font-extrabold mt-0.5">{data.levels?.[1]?.count || 0}</div>
          </div>
        </div>

        {/* Copyable Referral Link Bar */}
        {referralLink && (
          <div className="bg-white/15 border border-white/20 rounded-xl p-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] text-emerald-100 font-semibold">আপনার ডাইরেক্ট রেফার লিংক</div>
              <div className="text-xs font-bold truncate">{referralLink}</div>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="shrink-0 bg-white text-[#1e3a8a] hover:bg-emerald-50 text-xs font-extrabold px-3 py-2 rounded-lg inline-flex items-center gap-1 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "কপি হয়েছে" : "কপি"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Levels 1 to 4 List */}
      <div className="space-y-3">
        {(data.levels || []).map((lvl) => {
          const style = LEVEL_STYLES[lvl.level] || LEVEL_STYLES[3];
          const isOpen = !lvl.demo && openLevel === lvl.level;

          return (
            <div
              key={lvl.level}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition ${
                lvl.demo ? "border-slate-100 opacity-75" : style.border
              }`}
            >
              <div
                onClick={() => {
                  if (!lvl.demo) setOpenLevel(isOpen ? null : lvl.level);
                }}
                className={`p-4 flex items-center justify-between gap-3 ${
                  lvl.demo ? "cursor-default" : "cursor-pointer hover:bg-slate-50/70"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl ${style.badge} font-extrabold text-sm flex flex-col items-center justify-center shrink-0 shadow-sm`}
                  >
                    <span className="text-[9px] leading-none opacity-85">LVL</span>
                    <span className="text-base leading-tight">{lvl.level}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-sm font-extrabold text-slate-900">{lvl.title}</h2>
                      {lvl.demo && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                          <Lock className="w-2.5 h-2.5" />
                          ডেমো
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{lvl.subtitle}</p>
                    {!lvl.demo && (
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] font-bold">
                        <span className={`px-2 py-0.5 rounded-full ${style.pill}`}>
                          সদস্য: {lvl.count} জন
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                          <UserCheck className="w-3 h-3" />
                          একটিভ: {lvl.activeCount}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {!lvl.demo ? (
                  <button
                    type="button"
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 transition"
                  >
                    <span>{isOpen ? "বন্ধ" : "দেখুন"}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                ) : (
                  <span className="shrink-0 text-[11px] font-bold text-slate-400 inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    শীঘ্রই
                  </span>
                )}
              </div>

              {/* Expanded Members List for Level 1 & Level 2 */}
              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/60 p-3.5 space-y-2">
                  {lvl.members.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-5">
                      {lvl.level === 1
                        ? "এখনো আপনার রেফার লিংক দিয়ে কেউ জয়েন করেনি। উপরের লিংকটি শেয়ার করুন!"
                        : "আপনার লেভেল ১-এর সদস্যরা এখনো কাউকে রেফার করেনি।"}
                    </div>
                  ) : (
                    lvl.members.map((m) => (
                      <div
                        key={m.id}
                        className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between gap-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center overflow-hidden shrink-0">
                            {m.image ? (
                              <img src={m.image} alt={m.name} className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-4 h-4 text-[#1e40af]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-extrabold text-slate-900 truncate">
                              {m.name}{" "}
                              <span className="text-[11px] font-semibold text-slate-400">
                                (#{m.numericId})
                              </span>
                            </div>
                            {lvl.level === 2 && m.referredByName && (
                              <div className="text-[10px] font-semibold text-indigo-600 truncate">
                                রেফারকারী: {m.referredByName}
                              </div>
                            )}
                            <div className="text-[10px] text-slate-400">
                              জয়েন: {m.joinedAt ? new Date(m.joinedAt).toLocaleDateString("bn-BD") : ""}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            m.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {m.isActive ? "একটিভ" : "ইনঅ্যাক্টিভ"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}