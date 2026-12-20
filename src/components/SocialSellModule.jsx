"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { TextInput, useToaster } from "@gravity-ui/uikit";
import {
  PlayCircle,
  Copy,
  Check,
  History,
  ExternalLink,
  Megaphone,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
} from "lucide-react";

const PLATFORM_CONFIG = {
  facebook: {
    guideTitle: "Facebook Video Guide",
    guideSubtitle: "এই guide link ফলো করে সহজেই কাজ শিখে নিতে পারবেন।",
    guideBtnLabel: "Open Video Link",
    cardTitle: "Facebook Sell",
    passLabel: "প্রজেক্ট পাসওয়ার্ড",
    idLabel: "UID",
    idPlaceholder: "UID",
    passInputLabel: "Password",
    passPlaceholder: "Password",
    extraLabel: "Cookies",
    extraPlaceholder: "Cookies দিন",
    submitLabel: "SUBMIT FACEBOOK ID",
    historyLabel: "সম্পূর্ণ অ্যাক্টিভিটি হিস্টরি দেখুন",
    historyHref: "/facebook/history",
    accentBg: "bg-[#1877f2]",
    accentHover: "hover:bg-[#1565c0]",
    accentText: "text-[#1877f2]",
    accentBorder: "border-blue-200",
    accentSoftBg: "bg-blue-50/70",
  },
  gmail: {
    guideTitle: "ভিডিও",
    guideSubtitle: "এই প্রজেক্টের ভিডিও দেখতে এখানে ক্লিক করুন",
    guideBtnLabel: "ভিডিও দেখুন",
    cardTitle: "Gmail Sell",
    passLabel: "প্রজেক্ট পাসওয়ার্ড",
    idLabel: "জিমেইল এড্রেস",
    idPlaceholder: "example@gmail.com",
    passInputLabel: "পাসওয়ার্ড",
    passPlaceholder: "পাসওয়ার্ড লিখুন",
    extraLabel: "",
    extraPlaceholder: "",
    submitLabel: "SUBMIT GMAIL",
    historyLabel: "সম্পূর্ণ জিমেইল হিস্টরি দেখুন",
    historyHref: "/gmail/history",
    accentBg: "bg-[#ea4335]",
    accentHover: "hover:bg-[#d33426]",
    accentText: "text-[#ea4335]",
    accentBorder: "border-red-200",
    accentSoftBg: "bg-red-50/70",
  },
  instagram: {
    guideTitle: "Video",
    guideSubtitle: "Click here to watch this project video",
    guideBtnLabel: "Open Video",
    cardTitle: "Insta Sell",
    passLabel: "Project password:",
    idLabel: "Username",
    idPlaceholder: "@username",
    passInputLabel: "Password",
    passPlaceholder: "Password",
    extraLabel: "2FA Key",
    extraPlaceholder: "2FA Key",
    submitLabel: "SUBMIT INSTAGRAM ID",
    historyLabel: "সম্পূর্ণ ইনস্টাগ্রাম হিস্টরি দেখুন",
    historyHref: "/instagram/history",
    accentBg: "bg-[#e1306c]",
    accentHover: "hover:bg-[#c1255a]",
    accentText: "text-[#e1306c]",
    accentBorder: "border-pink-200",
    accentSoftBg: "bg-pink-50/70",
  },
};

export function SocialSellModule({
  platform,
  rate,
  projectPassword,
  noticeText = "",
  guideUrl,
  showVideo = false,
  customFields = [],
}) {
  const cfg = PLATFORM_CONFIG[platform];
  const { add } = useToaster();
  const [copied, setCopied] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [extraData, setExtraData] = useState("");
  const [customValues, setCustomValues] = useState({});
  const [loading, setLoading] = useState(false);

  const [historyItems, setHistoryItems] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/submissions?platform=${platform}`, { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setHistoryItems(d.items || []);
      }
    } finally {
      setHistoryLoading(false);
    }
  }, [platform]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(projectPassword);
    setCopied(true);
    add({
      name: `copy-${Date.now()}`,
      title: "কপি হয়েছে",
      content: `পাসওয়ার্ড (${projectPassword}) ক্লিপবোর্ডে কপি হয়েছে।`,
      theme: "success",
    });
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const cleanedCustom = {};
      for (const fieldName of customFields) {
        cleanedCustom[fieldName] = String(customValues[fieldName] || "").trim();
      }
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform,
          identifier,
          password,
          extraData,
          customFields: cleanedCustom,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        add({
          name: `err-${Date.now()}`,
          title: "সাবমিট ব্যর্থ",
          content: data.error || "সঠিক তথ্য দিন।",
          theme: "danger",
        });
      } else {
        add({
          name: `ok-${Date.now()}`,
          title: "সফল হয়েছে",
          content: data.message,
          theme: "success",
        });
        setIdentifier("");
        setPassword("");
        setExtraData("");
        setCustomValues({});
        loadHistory();
      }
    } finally {
      setLoading(false);
    }
  };

  const approvedCount = historyItems.filter((i) => i.status === "approved").length;
  const rejectedCount = historyItems.filter((i) => i.status === "rejected").length;
  const pendingCount = historyItems.filter((i) => i.status === "pending").length;
  const totalEarned = historyItems
    .filter((i) => i.status === "approved")
    .reduce((sum, i) => sum + Number(i.approvedAmount || 0), 0);

  const visibleItems =
    filter === "all" ? historyItems : historyItems.filter((i) => i.status === filter);

  return (
    <div className="max-w-3xl mx-auto space-y-3.5 pb-6">
      {noticeText && noticeText.trim() !== "" && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 shadow-sm">
          <Megaphone className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-900 leading-relaxed font-medium">
            <span className="font-extrabold text-amber-700 mr-1">নোটিশ:</span>
            {noticeText}
          </div>
        </div>
      )}

      {showVideo && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex items-center justify-between gap-3">
          <div>
            <div className={`flex items-center gap-2 font-bold text-sm ${cfg.accentText}`}>
              <PlayCircle className="w-4 h-4" />
              <span>{cfg.guideTitle}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{cfg.guideSubtitle}</p>
            <a
              href={guideUrl || "https://youtube.com"}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2.5 inline-flex items-center gap-1.5 ${cfg.accentBg} ${cfg.accentHover} text-white text-xs font-semibold px-3.5 py-2 rounded-lg no-underline`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {cfg.guideBtnLabel}
            </a>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h1 className="text-base font-bold text-slate-800">{cfg.cardTitle}</h1>
          <span className={`${cfg.accentBg} text-white text-xs font-bold px-3 py-1 rounded-full shrink-0`}>
            Rate: ৳{Number(rate || 0).toFixed(2)}
          </span>
        </div>

        <div
          className={`mt-4 p-3 rounded-xl border ${cfg.accentBorder} ${cfg.accentSoftBg} flex items-center justify-between gap-2`}
        >
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-slate-500">{cfg.passLabel}</div>
            <div className={`text-sm font-bold break-all ${cfg.accentText}`}>{projectPassword}</div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className={`${cfg.accentBg} ${cfg.accentHover} text-white text-xs font-bold px-3 py-2 rounded-lg inline-flex items-center gap-1 shrink-0`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "COPIED" : "COPY"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{cfg.idLabel}</label>
            <TextInput
              size="l"
              value={identifier}
              onUpdate={setIdentifier}
              placeholder={cfg.idPlaceholder}
              hasClear
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {cfg.passInputLabel}
            </label>
            <TextInput
              size="l"
              value={password}
              onUpdate={setPassword}
              placeholder={cfg.passPlaceholder}
              hasClear
            />
          </div>

          {cfg.extraLabel && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {cfg.extraLabel}
              </label>
              <TextInput
                size="l"
                value={extraData}
                onUpdate={setExtraData}
                placeholder={cfg.extraPlaceholder}
                hasClear
              />
            </div>
          )}

          {(customFields || []).map((fieldName) => (
            <div key={fieldName}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{fieldName}</label>
              <TextInput
                size="l"
                value={customValues[fieldName] || ""}
                onUpdate={(v) => setCustomValues((prev) => ({ ...prev, [fieldName]: v }))}
                placeholder={`${fieldName} দিন`}
                hasClear
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className={`w-full ${cfg.accentBg} ${cfg.accentHover} disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition-colors`}
          >
            {loading ? "সাবমিট হচ্ছে..." : cfg.submitLabel}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link
            href={cfg.historyHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 no-underline"
          >
            <History className="w-3.5 h-3.5" />
            {cfg.historyLabel}
          </Link>
        </div>
      </div>

      {/* Live Inline Activity History (Approved / Rejected / Pending) */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
            <History className="w-4 h-4 text-indigo-600" />
            <span>আপনার সাবমিশন হিস্টরি</span>
          </h2>
          <button
            type="button"
            onClick={loadHistory}
            className="text-[11px] font-bold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg"
          >
            <RefreshCw className="w-3 h-3" />
            রিফ্রেশ
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-2">
            <div className="text-[10px] font-semibold text-slate-500">মোট</div>
            <div className="text-sm font-extrabold text-slate-800">{historyItems.length}</div>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-2">
            <div className="text-[10px] font-semibold text-emerald-700">অ্যাপ্রুভড</div>
            <div className="text-sm font-extrabold text-emerald-700">{approvedCount}</div>
          </div>
          <div className="bg-rose-50 border border-rose-100 rounded-xl p-2">
            <div className="text-[10px] font-semibold text-rose-700">রিজেক্টেড</div>
            <div className="text-sm font-extrabold text-rose-700">{rejectedCount}</div>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-2">
            <div className="text-[10px] font-semibold text-indigo-700">মোট আয়</div>
            <div className="text-sm font-extrabold text-indigo-700">৳{totalEarned}</div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
          {[
            { key: "all", label: `সব (${historyItems.length})` },
            { key: "approved", label: `অ্যাপ্রুভড (${approvedCount})` },
            { key: "rejected", label: `রিজেক্টেড (${rejectedCount})` },
            { key: "pending", label: `পেন্ডিং (${pendingCount})` },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={
                filter === f.key
                  ? "py-1.5 rounded-lg bg-white text-slate-900 shadow-sm transition"
                  : "py-1.5 rounded-lg text-slate-500 hover:text-slate-800 transition"
              }
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Submission Items List */}
        {historyLoading ? (
          <div className="text-center text-xs text-slate-400 py-5">লোড হচ্ছে...</div>
        ) : visibleItems.length === 0 ? (
          <div className="text-center text-xs text-slate-400 py-5">
            এই ক্যাটাগরিতে এখনো কোনো সাবমিশন নেই।
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-0.5">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 truncate">{item.identifier}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {item.createdAt ? new Date(item.createdAt).toLocaleString("bn-BD") : ""}
                  </div>
                </div>

                <div className="text-right shrink-0 space-y-0.5">
                  {item.status === "approved" ? (
                    <>
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3 h-3" />
                        অ্যাপ্রুভড
                      </div>
                      <div className="text-xs font-extrabold text-[#1e40af]">
                        +৳{Number(item.approvedAmount || 0)}
                      </div>
                    </>
                  ) : item.status === "rejected" ? (
                    <>
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[11px]">
                        <XCircle className="w-3 h-3" />
                        রিজেক্টেড
                      </div>
                      <div className="text-[11px] font-bold text-rose-500">৳0 (যুক্ত হয়নি)</div>
                    </>
                  ) : (
                    <>
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold text-[11px]">
                        <Clock className="w-3 h-3" />
                        পেন্ডিং
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        বর্তমান রেট: ৳{Number(rate || 0)}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
