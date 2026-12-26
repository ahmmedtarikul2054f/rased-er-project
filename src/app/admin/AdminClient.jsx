"use client";

import AdminWithdrawSummaryBanner from "@/components/AdminWithdrawSummaryBanner";
import AdminUserDeleteBtn from "@/components/AdminUserDeleteBtn";
import WithdrawDetailsCard from "@/components/WithdrawDetailsCard";
import ClearSubmissionsButton from "@/components/ClearSubmissionsButton";
import SubmissionDetailsCard from "@/components/SubmissionDetailsCard";
import React, { useEffect, useMemo, useState } from "react";
import { useToaster } from "@gravity-ui/uikit";
import { ArrowLeft, Download, CheckCircle2, XCircle, Users, Wallet, ShieldCheck, ClipboardList, Megaphone, Lock, Settings2, ChevronRight, RefreshCw, Search, Plus, Trash2, ExternalLink, SlidersHorizontal, Briefcase, Trophy, Target, Gift, Calculator, HelpCircle, Keyboard } from "lucide-react";
import {
  FacebookBrandIcon,
  GmailBrandIcon,
  InstagramBrandIcon,
} from "@/components/ProjectIcons";

const PLATFORM_META = {
  facebook: {
    label: "ফেসবুক (Facebook)",
    short: "ফেসবুক",
    icon: FacebookBrandIcon,
    badge: "bg-gradient-to-br from-[#1877F2] to-[#0C5DC7] text-white",
    accent: "text-[#1877F2]",
  },
  gmail: {
    label: "জিমেইল (Gmail)",
    short: "জিমেইল",
    icon: GmailBrandIcon,
    badge: "bg-white border border-red-100",
    accent: "text-[#EA4335]",
  },
  instagram: {
    label: "ইনস্টাগ্রাম (Instagram)",
    short: "ইনস্টাগ্রাম",
    icon: InstagramBrandIcon,
    badge: "bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] text-white",
    accent: "text-[#E1306C]",
  },
};

export function AdminClient() {
  const { add } = useToaster();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Navigation: "home" | "facebook" | "gmail" | "instagram" | "withdrawals" | "activations" | "users" | "microjobs" | "notices" | "admins"
  const [view, setView] = useState("home");
  useEffect(() => {
    if (view === "features_hub") {
      window.location.href = "/225588/features";
    }
    if (view === "refer_control") {
      window.location.href = "/225588/refer-control";
    }
    if (view === "leaderboard_admin") {
      window.location.href = "/225588/leaderboard";
    }
  }, [view]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showSectionSettings, setShowSectionSettings] = useState(false);

  // Forms & local states
  const [formSettings, setFormSettings] = useState({});
  const [presetsCsv, setPresetsCsv] = useState("110, 200, 300, 500, 20000");
  const [customAmounts, setCustomAmounts] = useState({});
  const [bulkRates, setBulkRates] = useState({});
  const [newPlatformCol, setNewPlatformCol] = useState("");
  const [actNotes, setActNotes] = useState({});
  const [userSearch, setUserSearch] = useState("");
  const [balInputs, setBalInputs] = useState({});
  const [mjTitle, setMjTitle] = useState("");
  const [mjDesc, setMjDesc] = useState("");
  const [mjReward, setMjReward] = useState("1");
  const [mjUrl, setMjUrl] = useState("");
  const [noticeSubTab, setNoticeSubTab] = useState("home_notice");
  const [newTutTitle, setNewTutTitle] = useState("");
  const [newTutUrl, setNewTutUrl] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");

  const load = async () => {
    setRefreshing(true);
    try {
      const r = await fetch("/api/admin", { cache: "no-store" });
      const d = await r.json();
      if (r.ok) {
        setData(d);
        setFormSettings(d.settings || {});
        if (d.settings?.withdrawalSettings?.presets) {
          setPresetsCsv(d.settings.withdrawalSettings.presets.join(", "));
        }
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (payload, okMsg) => {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (res.ok) {
      add({ name: `adm-ok-${Date.now()}`, title: "সফল!", content: okMsg, theme: "success" });
      await load();
      return true;
    } else {
      add({ name: `adm-e-${Date.now()}`, title: "ত্রুটি", content: d.error || "সমস্যা হয়েছে", theme: "danger" });
      return false;
    }
  };

  const isSocialView = view === "facebook" || view === "gmail" || view === "instagram";

  // Group submissions by user for the active platform
  const groupedByUser = useMemo(() => {
    if (!data?.submissions || !isSocialView) return [];
    const list = data.submissions.filter((s) => s.platform === view);
    const map = new Map();
    for (const item of list) {
      if (!map.has(item.userId)) {
        map.set(item.userId, {
          userId: item.userId,
          userName: item.userName,
          userNumericId: item.userNumericId,
          items: [],
          pendingCount: 0,
          approvedCount: 0,
          rejectedCount: 0,
        });
      }
      const g = map.get(item.userId);
      g.items.push(item);
      if (item.status === "pending") g.pendingCount++;
      else if (item.status === "approved") g.approvedCount++;
      else g.rejectedCount++;
    }
    return Array.from(map.values()).sort((a, b) => b.pendingCount - a.pendingCount || b.items.length - a.items.length);
  }, [data, view, isSocialView]);

  const activeUserGroup = useMemo(
    () => groupedByUser.find((g) => g.userId === selectedUserId) || null,
    [groupedByUser, selectedUserId]
  );

  const countPendingFor = (platform) =>
    (data?.submissions || []).filter((s) => s.platform === platform && s.status === "pending").length;

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    const list = data?.users || [];
    if (!q) return list;
    return list.filter(
      (u) =>
        String(u.name || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.mobile || "").includes(q) ||
        String(u.numericId || "").includes(q)
    );
  }, [data, userSearch]);

  const openSection = (target) => {
    setView(target);
    setSelectedUserId(null);
    setShowSectionSettings(false);
  };

  if (!data) {
    return (
      <div className="py-20 text-center space-y-2">
        <div className="w-8 h-8 border-4 border-[#1e40af] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-400">অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
      </div>
    );
  }

  // ==================== HOME VIEW (PRO SAAS CARD GRID) ====================
  if (view === "features_hub") {
    return <div className="p-12 text-center text-sm font-bold text-emerald-700">ফিচার কন্ট্রোল ওপেন হচ্ছে...</div>;
  }
  if (view === "refer_control") {
    return <div className="p-12 text-center text-sm font-bold text-amber-700">রেফার কন্ট্রোল ওপেন হচ্ছে...</div>;
  }
  if (view === "leaderboard_admin") {
    return <div className="p-12 text-center text-sm font-bold text-indigo-700">লিডারবোর্ড কন্ট্রোল ওপেন হচ্ছে...</div>;
  }

  if (view === "home") {
    const cards = [
      {
        id: "facebook",
        title: "ফেসবুক",
        sub: `রেট ৳${formSettings.rates?.facebook ?? 6}`,
        icon: FacebookBrandIcon,
        badgeClass: "bg-gradient-to-br from-[#1877F2] to-[#0C5DC7] text-white shadow-blue-200",
        count: countPendingFor("facebook"),
        countLabel: "পেন্ডিং",
      },
      {
        id: "gmail",
        title: "জিমেইল",
        sub: `রেট ৳${formSettings.rates?.gmail ?? 10}`,
        icon: GmailBrandIcon,
        badgeClass: "bg-white border border-red-100 shadow-red-100",
        count: countPendingFor("gmail"),
        countLabel: "পেন্ডিং",
      },
      {
        id: "instagram",
        title: "ইনস্টাগ্রাম",
        sub: `রেট ৳${formSettings.rates?.instagram ?? 4}`,
        icon: InstagramBrandIcon,
        badgeClass: "bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] text-white shadow-pink-200",
        count: countPendingFor("instagram"),
        countLabel: "পেন্ডিং",
      },
      {
        id: "withdrawals",
        title: "উইথড্র",
        sub: "পেমেন্ট রিকোয়েস্ট",
        icon: Wallet,
        badgeClass: "bg-gradient-to-br from-emerald-500 to-[#2563eb] text-white shadow-emerald-200",
        count: data.stats?.pendingWithdrawals || 0,
        countLabel: "পেন্ডিং",
      },
      {
        id: "activations",
        title: "অ্যাক্টিভেশন",
        sub: `ফি ৳${formSettings.activationFee ?? 50}`,
        icon: ShieldCheck,
        badgeClass: "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-indigo-200",
        count: data.stats?.pendingActivations || 0,
        countLabel: "পেন্ডিং",
      },
      {
        id: "users",
        title: "ইউজার লিস্ট",
        sub: `একটিভ ${data.stats?.activeUsers || 0} জন`,
        icon: Users,
        badgeClass: "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-200",
        count: data.stats?.totalUsers || 0,
        countLabel: "মোট",
        neutralBadge: true,
      },
      {
        id: "microjobs",
        title: "মাইক্রোজব",
        sub: "টাস্ক ম্যানেজ",
        icon: ClipboardList,
        badgeClass: "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-200",
        count: (data.microjobs || []).length,
        countLabel: "কাজ",
        neutralBadge: true,
      },
      {
        id: "notices",
        title: "নোটিশ ও সাপোর্ট",
        sub: "হোম নোটিশ • পপআপ",
        icon: Megaphone,
        badgeClass: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-200",
        count: 0,
      },
      {
        id: "admins",
        title: "অ্যাডমিন",
        sub: "নতুন অ্যাডমিন বানান",
        icon: Lock,
        badgeClass: "bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-slate-300",
        count: (data.admins || []).length,
        countLabel: "জন",
        neutralBadge: true,
      },
      {
        id: "features_hub",
        title: "ফিচার কন্ট্রোল",
        sub: "জব • কুইজ • গিফট • বোনাস • লিডারবোর্ড",
        icon: Trophy,
        badgeClass: "bg-gradient-to-br from-emerald-500 to-[#2563eb] text-white shadow-emerald-200",
        count: 8,
        countLabel: "৮টি ফিচার",
        href: "/225588/features",
      },
      {
        id: "refer_control",
        title: "রেফার",
        sub: "রেফার বোনাস • কাস্টম রেট",
        icon: Gift,
        badgeClass: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-200",
        count: `৳${formSettings.referralBonus ?? 20}`,
        countLabel: "বোনাস",
        href: "/225588/refer-control",
      },
      {
        id: "leaderboard_admin",
        title: "লিডারবোর্ড",
        sub: "যাকে ইচ্ছা লিডারবোর্ডে বসান",
        icon: Trophy,
        badgeClass: "bg-gradient-to-br from-yellow-500 to-amber-600 text-white shadow-amber-200",
        countLabel: "ম্যানেজ",
        href: "/225588/leaderboard",
      },
      
      
      
      
      
      
      
      
      
    ];

    return (
      <div className="space-y-5 pb-10 animate-fadeIn">
        {/* Top Live KPI Summary Strip */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">অ্যাডমিন কন্ট্রোল সেন্টার</h1>
            <p className="text-xs text-slate-500">যেকোনো কার্ডে ক্লিক করে সরাসরি পরিচালনা করুন</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm active:scale-95 transition"
            title="রিফ্রেশ করুন"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-[#1e40af]" : ""}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500">মোট ইউজার</div>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">{data.stats?.totalUsers || 0}</div>
          </div>
          <div className="bg-white rounded-2xl p-3.5 border border-emerald-100 shadow-sm">
            <div className="text-[11px] font-semibold text-emerald-700">একটিভ ইউজার</div>
            <div className="text-xl font-extrabold text-[#1e40af] mt-0.5">{data.stats?.activeUsers || 0}</div>
          </div>
          <div className="bg-white rounded-2xl p-3.5 border border-amber-100 shadow-sm">
            <div className="text-[11px] font-semibold text-amber-700">পেন্ডিং কাজ</div>
            <div className="text-xl font-extrabold text-amber-600 mt-0.5">{data.stats?.pendingSubmissions || 0}</div>
          </div>
          <div className="bg-white rounded-2xl p-3.5 border border-rose-100 shadow-sm">
            <div className="text-[11px] font-semibold text-rose-700">পেন্ডিং উইথড্র</div>
            <div className="text-xl font-extrabold text-rose-600 mt-0.5">{data.stats?.pendingWithdrawals || 0}</div>
          </div>
        </div>

        {/* Clean ERP / App Card Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {cards.map((c) => {
            const IconComp = c.icon;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => openSection(c.id)}
                className="group relative bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-200 active:scale-[0.97] transition-all duration-150 text-left flex flex-col justify-between"
              >
                {c.count > 0 && (
                  <span
                    className={`absolute top-3 right-3 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      c.neutralBadge
                        ? "bg-slate-100 text-slate-600"
                        : "bg-rose-500 text-white shadow-sm animate-pulse"
                    }`}
                  >
                    {c.count} {c.countLabel}
                  </span>
                )}

                <div
                  className={`w-12 h-12 rounded-2xl ${c.badgeClass} shadow-md flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform`}
                >
                  <IconComp className="w-6 h-6" />
                </div>

                <div>
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#1e40af] transition-colors">
                    {c.title}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{c.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== SHARED SECTION HEADER ====================
  const SectionHeader = ({ title, subtitle, backLabel = "হোম", onBack, rightSlot }) => (
    <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onBack || (() => openSection("home"))}
          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 shrink-0 active:scale-95 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </button>
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">{title}</h2>
          {subtitle && <p className="text-[11px] text-slate-500 truncate">{subtitle}</p>}
        </div>
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
    </div>
  );

  // ==================== SOCIAL PLATFORM VIEW (FACEBOOK / GMAIL / INSTAGRAM) ====================
  if (isSocialView) {
    const meta = PLATFORM_META[view];
    const pCfg = formSettings.platformConfigs?.[view] || {
      password: formSettings.projectPassword || "",
      notice: "",
      showVideo: false,
      customFields: [],
    };
    const updatePCfg = (patch) =>
      setFormSettings({
        ...formSettings,
        platformConfigs: {
          ...(formSettings.platformConfigs || {}),
          [view]: { ...pCfg, ...patch },
        },
      });
    const liveRate = Number(formSettings.rates?.[view] ?? 0);

    // STEP 2: INSIDE A SPECIFIC USER
    if (activeUserGroup) {
      return (
        <div className="space-y-4 pb-10">
          <SectionHeader
            title={`${activeUserGroup.userName} (#${activeUserGroup.userNumericId || ""})`}
            subtitle={`${meta.short} — মোট ${activeUserGroup.items.length}টি | পেন্ডিং ${activeUserGroup.pendingCount} | অ্যাপ্রুভড ${activeUserGroup.approvedCount} | রিজেক্টেড ${activeUserGroup.rejectedCount}`}
            backLabel="ইউজার লিস্ট"
            onBack={() => setSelectedUserId(null)}
            rightSlot={
              <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/admin/export?type=submissions&platform=${view}&userId=${activeUserGroup.userId}`}
                className="bg-[#1e40af] hover:bg-[#1e3a8a] text-white text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 no-underline shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>এই ইউজারের শিট</span>
              </a>
              <ClearSubmissionsButton platform={view} userId={activeUserGroup.userId} label="ইউজারের চেক করা ক্লিয়ার"  />
            </div>
            }
          />

          {/* Bulk Action Bar for this User */}
          {activeUserGroup.pendingCount > 0 && (
            <div className="bg-white rounded-2xl p-3.5 border border-indigo-100 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-extrabold text-slate-800">
                  সব পেন্ডিং ({activeUserGroup.pendingCount}টি) একসাথে:
                </span>
                <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">ফিক্সড রেট: ৳{liveRate}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    act(
                      {
                        action: "bulk_review_user_submissions",
                        userId: activeUserGroup.userId,
                        platform: view,
                        decision: "approved",
                        overrideRate: bulkRates[activeUserGroup.userId],
                      },
                      `${activeUserGroup.userName}-এর সব পেন্ডিং অ্যাপ্রুভ হয়েছে!`
                    )
                  }
                  className="bg-[#1e40af] hover:bg-[#1e3a8a] text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  সব Approve ({activeUserGroup.pendingCount})
                </button>
                <button
                  type="button"
                  onClick={() =>
                    act(
                      {
                        action: "bulk_review_user_submissions",
                        userId: activeUserGroup.userId,
                        platform: view,
                        decision: "rejected",
                      },
                      "সব পেন্ডিং রিজেক্ট হয়েছে"
                    )
                  }
                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  সব Reject
                </button>
              </div>
            </div>
          )}

          {/* Individual Submission Cards One by One */}
          <div className="space-y-2.5">
            {activeUserGroup.items.map((item, idx) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <SubmissionDetailsCard item={item} index={idx} liveRate={liveRate} />

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.status === "pending" ? (
                    <>
                      
                      <button
                        type="button"
                        onClick={() =>
                          act(
                            {
                              action: "review_submission",
                              id: item.id,
                              decision: "approved",
                              customAmount: Number(customAmounts[item.id] ?? liveRate),
                            },
                            "অ্যাপ্রুভ হয়েছে ও ব্যালেন্সে টাকা যুক্ত হয়েছে!"
                          )
                        }
                        className="bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 active:scale-95 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          act(
                            { action: "review_submission", id: item.id, decision: "rejected" },
                            "রিজেক্ট হয়েছে (৳0)"
                          )
                        }
                        className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 active:scale-95 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  ) : item.status === "approved" ? (
                    <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      অ্যাপ্রুভড (+৳{item.approvedAmount})
                    </span>
                  ) : (
                    <span className="px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 font-extrabold inline-flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      রিজেক্টেড (৳0)
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // STEP 1: PLATFORM OVERVIEW (1-CLICK GOOGLE SHEET ALL USERS + QUICK SETTINGS + USER LIST)
    return (
      <div className="space-y-4 pb-10">
        <SectionHeader
          title={meta.label}
          subtitle={`বর্তমান রেট: ৳${liveRate} • পাসওয়ার্ড: ${pCfg.password || "-"}`}
          rightSlot={
            <>
              <button
                type="button"
                onClick={() => setShowSectionSettings(!showSectionSettings)}
                className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                  showSectionSettings
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>রেট / পাসওয়ার্ড / নোটিশ</span>
              </button>
              <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/admin/export?type=submissions&platform=${view}`}
                className="bg-[#1e40af] hover:bg-[#1e3a8a] text-white text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 no-underline shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>সব ইউজারের Google Sheet</span>
              </a>
              <ClearSubmissionsButton platform={view} label="চেক করা সব ক্লিয়ার"  />
            </div>
              
            </>
          }
        />

        {/* Inline Platform Settings Drawer (Rate, Password, Notice, Video, Custom Columns) */}
        {showSectionSettings && (
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-indigo-200 shadow-sm space-y-4">
            <div className="text-sm font-extrabold text-indigo-700">
              {meta.label} — রেট, পাসওয়ার্ড, নোটিশ ও কাস্টম কলাম
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">প্রজেক্ট পাসওয়ার্ড</label>
                <input
                  type="text"
                  value={pCfg.password || ""}
                  onChange={(e) => updatePCfg({ password: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">আজকের রেট (৳)</label>
                <input
                  type="number"
                  value={formSettings.rates?.[view] ?? 0}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      rates: { ...(formSettings.rates || {}), [view]: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(pCfg.showVideo)}
                    onChange={(e) => updatePCfg({ showVideo: e.target.checked })}
                    className="w-4 h-4 accent-[#1e40af]"
                  />
                  <span>ভিডিও গাইড দেখান</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {meta.short} পেজের উপরের নোটিশ (ফাঁকা রাখলে দেখাবে না)
              </label>
              <input
                type="text"
                value={pCfg.notice || ""}
                onChange={(e) => updatePCfg({ notice: e.target.value })}
                placeholder="যেকোনো জরুরি নোটিশ লিখুন..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                ফর্মে কাস্টম কলাম যোগ করুন (যেমন: 2FA Key, Recovery Mail)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPlatformCol}
                  onChange={(e) => setNewPlatformCol(e.target.value)}
                  placeholder="নতুন কলামের নাম..."
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const name = newPlatformCol.trim();
                    if (!name) return;
                    const curr = pCfg.customFields || [];
                    if (curr.includes(name)) return;
                    updatePCfg({ customFields: [...curr, name] });
                    setNewPlatformCol("");
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs hover:bg-indigo-100 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>যোগ করুন</span>
                </button>
              </div>
              {(pCfg.customFields || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(pCfg.customFields || []).map((col) => (
                    <span
                      key={col}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold"
                    >
                      {col}
                      <button
                        type="button"
                        onClick={() => updatePCfg({ customFields: pCfg.customFields.filter((c) => c !== col) })}
                        className="text-rose-600 font-extrabold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={async () => {
                const ok = await act(
                  {
                    action: "update_settings",
                    settings: {
                      ...formSettings,
                      platformConfigs: formSettings.platformConfigs,
                      rates: formSettings.rates,
                    },
                  },
                  `${meta.short} সেটিংস সেভ হয়েছে!`
                );
                if (ok) setShowSectionSettings(false);
              }}
              className="w-full py-2.5 rounded-xl bg-[#1e40af] hover:bg-[#1e40af] text-white font-bold text-sm shadow-sm"
            >
              সেভ করুন
            </button>
          </div>
        )}

        {/* User-by-User List */}
        <div className="space-y-2.5">
          {groupedByUser.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center text-xs font-semibold text-slate-400 border border-slate-100">
              এখনো কোনো ইউজার {meta.short} সাবমিট করেনি।
            </div>
          ) : (
            groupedByUser.map((group) => (
              <div
                key={group.userId}
                onClick={() => setSelectedUserId(group.userId)}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:border-emerald-300 hover:shadow-md active:scale-[0.99] transition cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 truncate">
                    {group.userName}{" "}
                    <span className="text-xs font-semibold text-slate-400">
                      (#{group.userNumericId || group.userId.slice(-5)})
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      মোট: {group.items.length}টি
                    </span>
                    {group.pendingCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        পেন্ডিং: {group.pendingCount}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                      অ্যাপ্রুভড: {group.approvedCount}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                      রিজেক্টেড: {group.rejectedCount}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ==================== WITHDRAWALS VIEW ====================
  if (view === "withdrawals") {
    return (
      <div className="space-y-4 pb-10">
        <SectionHeader
          title="উইথড্র রিকোয়েস্ট"
          subtitle={`মোট ${(data.withdrawals || []).length}টি রিকোয়েস্ট`}
          rightSlot={
            <>
              <button
                type="button"
                onClick={() => setShowSectionSettings(!showSectionSettings)}
                className="px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Settings2 className="w-3.5 h-3.5" />
        <AdminWithdrawSummaryBanner />
                <span>উইথড্র সেটিংস</span>
              </button>
              <a
                href="/api/admin/export?type=withdrawals"
                className="bg-[#1e40af] text-white text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 no-underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>শিট</span>
              </a>
            </>
          }
        />

        {showSectionSettings && (
          <div className="bg-white rounded-2xl p-4 border border-indigo-200 shadow-sm space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(formSettings.withdrawalSettings?.enabled)}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    withdrawalSettings: { ...(formSettings.withdrawalSettings || {}), enabled: e.target.checked },
                  })
                }
                className="w-4 h-4 accent-[#1e40af]"
              />
              <span>উইথড্র সিস্টেম চালু রাখুন</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">প্রিসেট অ্যামাউন্ট (কমা দিয়ে)</label>
                <input
                  type="text"
                  value={presetsCsv}
                  onChange={(e) => setPresetsCsv(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">বিকাশ/নগদ/রকেট চার্জ (৳)</label>
                <input
                  type="number"
                  value={formSettings.withdrawalSettings?.charge ?? 5}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      withdrawalSettings: { ...(formSettings.withdrawalSettings || {}), charge: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">উইথড্র নোটিশ</label>
              <input
                type="text"
                value={formSettings.withdrawalSettings?.noticeText || ""}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    withdrawalSettings: { ...(formSettings.withdrawalSettings || {}), noticeText: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                const presets = presetsCsv
                  .split(",")
                  .map((x) => Number(x.trim()))
                  .filter((n) => !Number.isNaN(n) && n > 0);
                const ok = await act(
                  {
                    action: "update_settings",
                    settings: {
                      ...formSettings,
                      withdrawalSettings: { ...(formSettings.withdrawalSettings || {}), presets },
                    },
                  },
                  "উইথড্র সেটিংস সেভ হয়েছে!"
                );
                if (ok) setShowSectionSettings(false);
              }}
              className="w-full py-2.5 rounded-xl bg-[#1e40af] text-white font-bold text-sm"
            >
              সেভ করুন
            </button>
          </div>
        )}

        <div className="space-y-2.5">
          {(data.withdrawals || []).length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-400">কোনো উইথড্র রিকোয়েস্ট নেই।</div>
          ) : (
            (data.withdrawals || []).map((w) => {
              const net = Math.max(0, Number(w.amount || 0) - Number(w.charge || 0));
              return (
                <div
                  key={w.id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <WithdrawDetailsCard item={w} />
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {w.status === "pending" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => act({ action: "review_withdrawal", id: w.id, decision: "approved" }, "পেমেন্ট কমপ্লিট হয়েছে!")}
                          className="bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-bold px-3.5 py-2 rounded-xl"
                        >
                          পেমেন্ট কমপ্লিট
                        </button>
                        <button
                          type="button"
                          onClick={() => act({ action: "review_withdrawal", id: w.id, decision: "rejected" }, "বাতিল ও ব্যালেন্স রিফান্ড হয়েছে")}
                          className="bg-rose-50 text-rose-600 border border-rose-200 font-bold px-3 py-2 rounded-xl"
                        >
                          বাতিল
                        </button>
                      </>
                    ) : (
                      <span
                        className={`px-3 py-1 rounded-full font-extrabold ${
                          w.status === "approved" || w.status === "paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {w.status === "approved" || w.status === "paid" ? "কমপ্লিট" : "বাতিল"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ==================== ACTIVATIONS VIEW ====================
  if (view === "activations") {
    return (
      <div className="space-y-4 pb-10">
        <SectionHeader
          title="অ্যাকাউন্ট অ্যাক্টিভেশন"
          subtitle={`অ্যাক্টিভেশন ফি: ৳${formSettings.activationFee ?? 50} • বিকাশ: ${formSettings.bkashNumber || ""}`}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowSectionSettings(!showSectionSettings)}
              className="px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>ফি ও নাম্বার এডিট</span>
            </button>
          }
        />

        {showSectionSettings && (
          <div className="bg-white rounded-2xl p-4 border border-indigo-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-bold mb-1">অ্যাক্টিভেশন ফি (৳)</label>
              <input
                type="number"
                value={formSettings.activationFee ?? 50}
                onChange={(e) => setFormSettings({ ...formSettings, activationFee: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">বিকাশ পেমেন্ট নাম্বার</label>
              <input
                type="text"
                value={formSettings.bkashNumber || ""}
                onChange={(e) => setFormSettings({ ...formSettings, bkashNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                const ok = await act(
                  { action: "update_settings", settings: formSettings },
                  "অ্যাক্টিভেশন ফি ও নাম্বার আপডেট হয়েছে!"
                );
                if (ok) setShowSectionSettings(false);
              }}
              className="py-2.5 rounded-xl bg-[#1e40af] text-white font-bold text-sm"
            >
              সেভ করুন
            </button>
          </div>
        )}

        <div className="space-y-2.5">
          {(data.activations || []).length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-400">কোনো অ্যাক্টিভেশন রিকোয়েস্ট নেই।</div>
          ) : (
            (data.activations || []).map((a) => (
              <div
                key={a.id}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="font-extrabold text-slate-900 text-sm">
                    {a.userName} (#{a.userNumericId}) — ৳{a.amount}
                  </div>
                  <div className="text-slate-600">
                    নাম্বার: <strong>{a.senderNumber}</strong> • TrxID: <strong>{a.trxId}</strong>
                  </div>
                  {a.adminNote && <div className="text-rose-600 font-semibold">নোট: {a.adminNote}</div>}
                  {a.screenshotPath && (
                    <a
                      href={a.screenshotPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 font-bold hover:underline"
                    >
                      <span>স্ক্রিনশট দেখুন</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {a.status === "pending" ? (
                    <>
                      <input
                        type="text"
                        value={actNotes[a.id] || ""}
                        onChange={(e) => setActNotes({ ...actNotes, [a.id]: e.target.value })}
                        placeholder="বাতিলের কারণ (ঐচ্ছিক)"
                        className="w-40 px-2.5 py-2 text-xs rounded-xl border border-slate-200 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          act(
                            { action: "review_activation", id: a.id, decision: "approved", adminNote: actNotes[a.id] || "" },
                            "অ্যাকাউন্ট একটিভ হয়েছে!"
                          )
                        }
                        className="bg-[#1e40af] text-white font-bold px-3.5 py-2 rounded-xl"
                      >
                        এপ্রুভ
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          act(
                            { action: "review_activation", id: a.id, decision: "rejected", adminNote: actNotes[a.id] || "সঠিক পেমেন্ট তথ্য পাওয়া যায়নি" },
                            "অ্যাক্টিভেশন বাতিল হয়েছে"
                          )
                        }
                        className="bg-rose-50 text-rose-600 border border-rose-200 font-bold px-3 py-2 rounded-xl"
                      >
                        বাতিল
                      </button>
                    </>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-full font-extrabold ${
                        a.status === "approved" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {a.status === "approved" ? "এপ্রুভড" : "বাতিল"}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ==================== USERS VIEW ====================
  if (view === "users") {
    return (
      <div className="space-y-4 pb-10">
        <SectionHeader
          title={`ইউজার ম্যানেজমেন্ট (${filteredUsers.length})`}
          subtitle={`একটিভ: ${data.stats?.activeUsers || 0} জন`}
          rightSlot={
            <a
              href="/api/admin/export?type=users"
              className="bg-[#1e40af] text-white text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 no-underline"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ইউজার শিট</span>
            </a>
          }
        />

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="নাম, ইমেইল, মোবাইল বা আইডি দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-xl border border-slate-200 outline-none focus:border-[#1e40af]"
          />
        </div>

        <div className="space-y-2.5">
          {filteredUsers.map((u) => (
            <div
              key={u.id}
              className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-extrabold text-slate-900 text-sm">
                  {u.name} <span className="text-slate-400 font-semibold">(#{u.numericId})</span>
                </div>
                <div className="text-slate-500 mt-0.5">
                  {u.mobile || "-"} • {u.email}
                </div>
                <div className="mt-1 font-extrabold text-[#1e40af]">ব্যালেন্স: ৳{Number(u.balance || 0).toFixed(2)}</div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    act(
                      { action: "update_user", id: u.id, isActive: !u.isActive },
                      u.isActive ? "ইউজার ইনঅ্যাক্টিভ করা হয়েছে" : "ইউজার একটিভ করা হয়েছে!"
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl font-bold ${
                    u.isActive
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {u.isActive ? "একটিভ ✓" : "একটিভ করুন"}
                </button>
                <input
                  type="number"
                  value={balInputs[u.id] || ""}
                  onChange={(e) => setBalInputs({ ...balInputs, [u.id]: e.target.value })}
                  placeholder="+/- ৳"
                  className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-200 outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const delta = Number(balInputs[u.id] || 0);
                    if (!delta) return;
                    act({ action: "update_user", id: u.id, balanceDelta: delta }, "ব্যালেন্স আপডেট হয়েছে!");
                    setBalInputs({ ...balInputs, [u.id]: "" });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold"
                >
                  আপডেট
                </button>
                <AdminUserDeleteBtn user={u} onDeleted={load} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== MICROJOBS VIEW ====================
  if (view === "microjobs") {
    return (
      <div className="space-y-4 pb-10">
        <SectionHeader title="মাইক্রোজব ম্যানেজমেন্ট" subtitle={`মোট ${(data.microjobs || []).length}টি কাজ`} />

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
          <div className="text-xs font-extrabold text-slate-800">নতুন মাইক্রোজব যোগ করুন</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={mjTitle}
              onChange={(e) => setMjTitle(e.target.value)}
              placeholder="কাজের শিরোনাম"
              className="px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
            />
            <input
              type="number"
              value={mjReward}
              onChange={(e) => setMjReward(e.target.value)}
              placeholder="টাকা (৳)"
              className="px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
            />
            <input
              type="text"
              value={mjUrl}
              onChange={(e) => setMjUrl(e.target.value)}
              placeholder="কাজের লিংক (URL)"
              className="px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
            />
            <input
              type="text"
              value={mjDesc}
              onChange={(e) => setMjDesc(e.target.value)}
              placeholder="সংক্ষিপ্ত নিয়মাবলি"
              className="px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
            />
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!mjTitle.trim()) return;
              const ok = await act(
                { action: "create_microjob", title: mjTitle, description: mjDesc, reward: Number(mjReward || 1), targetUrl: mjUrl },
                "নতুন মাইক্রোজব যোগ হয়েছে!"
              );
              if (ok) {
                setMjTitle("");
                setMjDesc("");
                setMjUrl("");
              }
            }}
            className="w-full py-2.5 rounded-xl bg-[#1e40af] text-white font-bold text-sm"
          >
            + কাজ যোগ করুন
          </button>
        </div>

        <div className="space-y-2">
          {(data.microjobs || []).map((j) => (
            <div key={j.id} className="bg-white rounded-2xl p-3.5 border border-slate-100 flex items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-extrabold text-slate-900">{j.title} — ৳{j.reward}</div>
                <div className="text-slate-500">{j.description}</div>
              </div>
              <button
                type="button"
                onClick={() => act({ action: "delete_microjob", id: j.id }, "কাজ ডিলিট হয়েছে")}
                className="p-2 rounded-xl bg-rose-50 text-rose-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== NOTICES, POPUP & SUPPORT VIEW (CLEAN 3 SUB-TABS) ====================
  if (view === "notices") {
    return (
      <div className="space-y-4 pb-10">
        <SectionHeader title="নোটিশ, পপআপ ও সাপোর্ট" subtitle="হোম নোটিশ, ওয়েলকাম পপআপ ও সাপোর্ট লিংক" />

        <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm text-xs font-bold">
          {[
            { id: "home_notice", label: "হোম নোটিশ" },
            { id: "popup", label: "ওয়েলকাম পপআপ" },
            { id: "support", label: "সাপোর্ট ও ভিডিও" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setNoticeSubTab(t.id)}
              className={`py-2 rounded-xl transition ${
                noticeSubTab === t.id ? "bg-[#1e40af] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm space-y-4">
          {noticeSubTab === "home_notice" && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                হোম পেজের চলমান স্ক্রলিং নোটিশ
              </label>
              <textarea
                rows={3}
                value={formSettings.noticeText || ""}
                onChange={(e) => setFormSettings({ ...formSettings, noticeText: e.target.value })}
                className="w-full p-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-[#1e40af]"
              />
            </div>
          )}

          {noticeSubTab === "popup" && (
            <div className="space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formSettings.welcomePopup?.enabled !== false}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      welcomePopup: { ...(formSettings.welcomePopup || {}), enabled: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-[#1e40af]"
                />
                <span>ড্যাশবোর্ডে ওয়েলকাম পপআপ চালু রাখুন</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">পপআপ শিরোনাম</label>
                  <input
                    type="text"
                    value={formSettings.welcomePopup?.title || ""}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        welcomePopup: { ...(formSettings.welcomePopup || {}), title: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">টেলিগ্রাম লিংক</label>
                  <input
                    type="text"
                    value={formSettings.supportLinks?.telegram || ""}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        supportLinks: { ...(formSettings.supportLinks || {}), telegram: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">হেল্পলাইন নাম্বার</label>
                  <input
                    type="text"
                    value={formSettings.welcomePopup?.helplineNumber || ""}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        welcomePopup: { ...(formSettings.welcomePopup || {}), helplineNumber: e.target.value },
                      })
                    }
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">এডমিন নাম্বার</label>
                  <input
                    type="text"
                    value={formSettings.welcomePopup?.adminNumber || ""}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        welcomePopup: { ...(formSettings.welcomePopup || {}), adminNumber: e.target.value },
                      })
                    }
                    placeholder="018XXXXXXXX"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">পপআপ বিবরণ</label>
                <textarea
                  rows={2}
                  value={formSettings.welcomePopup?.description || ""}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      welcomePopup: { ...(formSettings.welcomePopup || {}), description: e.target.value },
                    })
                  }
                  className="w-full p-3 text-sm rounded-xl border border-slate-200 outline-none"
                />
              </div>
            </div>
          )}

          {noticeSubTab === "support" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: "whatsapp", label: "হোয়াটসঅ্যাপ নাম্বার / লিংক" },
                  { key: "helpline", label: "হেল্পলাইন লিংক" },
                  { key: "admin", label: "এডমিন সাপোর্ট লিংক" },
                  { key: "facebook", label: "ফেসবুক পেজ লিংক" },
                  { key: "youtube", label: "ইউটিউব চ্যানেল লিংক" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-bold mb-1">{f.label}</label>
                    <input
                      type="text"
                      value={formSettings.supportLinks?.[f.key] || ""}
                      onChange={(e) =>
                        setFormSettings({
                          ...formSettings,
                          supportLinks: { ...(formSettings.supportLinks || {}), [f.key]: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-bold mb-1">সাপোর্ট সময়</label>
                  <input
                    type="text"
                    value={formSettings.supportPage?.hoursText || ""}
                    onChange={(e) =>
                      setFormSettings({
                        ...formSettings,
                        supportPage: { ...(formSettings.supportPage || {}), hoursText: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-700">টিউটোরিয়াল ভিডিও যোগ করুন</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newTutTitle}
                    onChange={(e) => setNewTutTitle(e.target.value)}
                    placeholder="ভিডিওর নাম"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none"
                  />
                  <input
                    type="text"
                    value={newTutUrl}
                    onChange={(e) => setNewTutUrl(e.target.value)}
                    placeholder="YouTube / Video লিংক"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTutTitle.trim() || !newTutUrl.trim()) return;
                      const curr = Array.isArray(formSettings.tutorials) ? formSettings.tutorials : [];
                      setFormSettings({
                        ...formSettings,
                        tutorials: [...curr, { title: newTutTitle.trim(), url: newTutUrl.trim() }],
                      });
                      setNewTutTitle("");
                      setNewTutUrl("");
                    }}
                    className="px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs"
                  >
                    + টিউটোরিয়াল যোগ
                  </button>
                </div>
                {(formSettings.tutorials || []).map((tut, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                    <span className="font-bold truncate">{tut.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormSettings({
                          ...formSettings,
                          tutorials: formSettings.tutorials.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-rose-600 font-bold"
                    >
                      মুছুন
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => act({ action: "update_settings", settings: formSettings }, "সফলভাবে সেভ হয়েছে!")}
            className="w-full py-3 rounded-xl bg-[#1e40af] hover:bg-[#1e40af] text-white font-bold text-sm shadow-sm"
          >
            সেভ করুন
          </button>
        </div>
      </div>
    );
  }

  // ==================== ADMINS VIEW ====================
  return (
    <div className="space-y-4 pb-10">
      <SectionHeader title="অ্যাডমিন অ্যাকাউন্ট" subtitle="নতুন অ্যাডমিন বানান অথবা পুরনো অ্যাডমিন ডিলিট করুন" />

      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
        <div className="text-xs font-extrabold text-slate-800">নতুন অ্যাডমিন তৈরি করুন</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={newAdminName}
            onChange={(e) => setNewAdminName(e.target.value)}
            placeholder="অ্যাডমিনের নাম"
            className="px-3 py-2.5 text-sm rounded-xl border border-slate-200 outline-none"
          />
          <input
            type="email"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder="ইমেইল অ্যাড্রেস"
            className="px-3 py-2.5 text-sm rounded-xl border border-slate-200 outline-none"
          />
          <input
            type="password"
            value={newAdminPass}
            onChange={(e) => setNewAdminPass(e.target.value)}
            placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
            className="px-3 py-2.5 text-sm rounded-xl border border-slate-200 outline-none"
          />
        </div>
        <button
          type="button"
          onClick={async () => {
            if (!newAdminEmail.trim() || newAdminPass.length < 6) return;
            const ok = await act(
              {
                action: "create_admin",
                name: newAdminName.trim() || "Admin",
                email: newAdminEmail.trim().toLowerCase(),
                password: newAdminPass,
              },
              "নতুন অ্যাডমিন তৈরি হয়েছে!"
            );
            if (ok) {
              setNewAdminName("");
              setNewAdminEmail("");
              setNewAdminPass("");
            }
          }}
          className="w-full py-2.5 rounded-xl bg-[#1e40af] text-white font-bold text-sm"
        >
          + নতুন অ্যাডমিন বানান
        </button>
      </div>

      <div className="space-y-2">
        {(data.admins || []).map((adm) => (
          <div key={adm.id} className="bg-white rounded-2xl p-3.5 border border-slate-100 flex items-center justify-between text-xs">
            <div>
              <div className="font-extrabold text-slate-900">{adm.name}</div>
              <div className="text-slate-500">{adm.email}</div>
            </div>
            {(data.admins || []).length > 1 && (
              <button
                type="button"
                onClick={() => act({ action: "delete_admin", id: adm.id }, "অ্যাডমিন ডিলিট হয়েছে")}
                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-bold"
              >
                ডিলিট
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}