"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal, useToaster } from "@gravity-ui/uikit";
import {
  Megaphone,
  X,
  History,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  Phone,
  ShieldCheck,
  RefreshCw,
  Send,
  AlertTriangle,
  Smartphone,
} from "lucide-react";

const METHODS = [
  {
    id: "bKash",
    label: "বিকাশ",
    sub: "চার্জ ৳5",
    activeRing: "border-[#E2136E] bg-pink-50/70 text-[#E2136E]",
    dot: "bg-[#E2136E]",
  },
  {
    id: "Nagad",
    label: "নগদ",
    sub: "চার্জ ৳5",
    activeRing: "border-[#F6921E] bg-orange-50/70 text-[#d97706]",
    dot: "bg-[#F6921E]",
  },
  {
    id: "Rocket",
    label: "রকেট",
    sub: "চার্জ ৳5",
    activeRing: "border-[#8C3494] bg-purple-50/70 text-[#8C3494]",
    dot: "bg-[#8C3494]",
  },
  {
    id: "Mobile Recharge",
    label: "মোবাইল রিচার্জ",
    sub: "চার্জ ৳0 • মিনিমাম ৳20",
    activeRing: "border-[#1e40af] bg-emerald-50/80 text-[#1e3a8a]",
    dot: "bg-[#1e40af]",
  },
];

const RECHARGE_PRESETS = [20, 50, 100, 200];

export function WithdrawClient({ initialBalance, initialSettings }) {
  const router = useRouter();
  const { add } = useToaster();
  const [noticeOpen, setNoticeOpen] = useState(false);
  useEffect(() => {
    setNoticeOpen(true);
  }, []);
  const [viewTab, setViewTab] = useState("form");
  const [balance, setBalance] = useState(Number(initialBalance || 0));
  const [wSettings, setWSettings] = useState(
    initialSettings || {
      enabled: true,
      presets: [110, 200, 300, 500, 20000],
      charge: 5,
      noticeText: "",
    }
  );
  const [method, setMethod] = useState("bKash");
  const [selectedAmount, setSelectedAmount] = useState(
    initialSettings?.presets?.[0] || 110
  );
  const [accountNumber, setAccountNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [withdrawHistory, setWithdrawHistory] = useState([]);

  const loadWallet = async () => {
    setRefreshing(true);
    try {
      const r = await fetch("/api/withdraw", { cache: "no-store" });
      const d = await r.json();
      if (typeof d.balance === "number") setBalance(d.balance);
      if (d.withdrawalSettings) setWSettings(d.withdrawalSettings);
      setWithdrawHistory(d.withdrawHistory || []);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const isRecharge = method === "Mobile Recharge";
  const presets =
    Array.isArray(wSettings.presets) && wSettings.presets.length > 0
      ? wSettings.presets
      : [110, 200, 300, 500, 20000];

  const handleSelectMethod = (newMethod) => {
    setMethod(newMethod);
    if (newMethod === "Mobile Recharge") {
      setSelectedAmount(20);
    } else if (!presets.includes(Number(selectedAmount))) {
      setSelectedAmount(presets[0] || 110);
    }
  };

  const numericAmount = Number(selectedAmount || 0);
  const charge = isRecharge ? 0 : Number(wSettings.charge ?? 5);
  const netReceive = Math.max(0, numericAmount - charge);
  const minAmount = isRecharge ? 20 : Math.min(...presets);
  const belowMinAmount = !Number.isFinite(numericAmount) || numericAmount < minAmount;
  const insufficient = balance < numericAmount;

  const pendingTotal = withdrawHistory
    .filter((w) => w.status === "pending")
    .reduce((sum, w) => sum + Number(w.amount || 0), 0);
  const completedTotal = withdrawHistory
    .filter((w) => w.status === "approved" || w.status === "paid")
    .reduce((sum, w) => sum + Number(w.amount || 0), 0);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (belowMinAmount) {
      add({
        name: `wd-min-${Date.now()}`,
        title: `সর্বনিম্ন ৳${minAmount} টাকা`,
        content: `কমপক্ষে ৳${minAmount} টাকা দিন।`,
        theme: "danger",
      });
      return;
    }

    const cleanNum = accountNumber.replace(/\D/g, "");
    if (!/^01[3-9]\d{8}$/.test(cleanNum)) {
      add({
        name: `wd-num-${Date.now()}`,
        title: "সঠিক নাম্বার দিন",
        content: "অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (01XXXXXXXXX)।",
        theme: "danger",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: numericAmount,
          method,
          accountNumber: cleanNum,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        add({
          name: `wd-err-${Date.now()}`,
          title: "উইথড্র ব্যর্থ",
          content: d.error || "উইথড্র রিকোয়েস্ট পাঠানো যায়নি।",
          theme: "danger",
        });
      } else {
        if (typeof d.newBalance === "number") setBalance(d.newBalance);
        add({
          name: `wd-ok-${Date.now()}`,
          title: "উইথড্র রিকোয়েস্ট জমা হয়েছে!",
          content: `৳${numericAmount} ব্যালেন্স থেকে কাটা হয়েছে। এডমিন পেমেন্ট কমপ্লিট করা পর্যন্ত পেন্ডিং থাকবে।`,
          theme: "success",
        });
        setAccountNumber("");
        await loadWallet();
        router.refresh();
        setViewTab("withdraw");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-8">
      <Modal open={noticeOpen && Boolean(wSettings.noticeText)} onClose={() => setNoticeOpen(false)}>
        <div className="w-[340px] max-w-[90vw] p-6 bg-white rounded-2xl text-center relative">
          <button
            type="button"
            onClick={() => setNoticeOpen(false)}
            className="absolute top-3 right-3 w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
            <Megaphone className="w-6 h-6" />
          </div>
          <h2 className="text-base font-extrabold text-slate-900">উইথড্র নোটিশ</h2>
          <p className="mt-2 text-xs text-slate-600 leading-relaxed">{wSettings.noticeText}</p>
          <button
            type="button"
            onClick={() => setNoticeOpen(false)}
            className="mt-4 w-full bg-gradient-to-r from-[#1e40af] to-[#1e40af] hover:opacity-95 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm"
          >
            ঠিক আছে, বুঝেছি
          </button>
        </div>
      </Modal>

      {/* Premium Wallet Hero Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1e40af] via-[#1e40af] to-[#1e3a8a] text-white p-5 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/15 px-2.5 py-1 rounded-full">
              <Wallet className="w-3.5 h-3.5" />
              <span>বর্তমান ব্যালেন্স</span>
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
              ৳{balance.toFixed(2)}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={loadWallet}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
              title="রিফ্রেশ করুন"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                wSettings.enabled
                  ? "bg-emerald-300/25 text-emerald-50 border border-emerald-200/40"
                  : "bg-rose-500/40 text-rose-50 border border-rose-200/40"
              }`}
            >
              {wSettings.enabled ? "● উইথড্র চালু" : "● সাময়িক বন্ধ"}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-white/15 grid grid-cols-2 gap-3 text-xs">
          <div className="bg-white/10 rounded-xl px-3 py-2">
            <div className="text-[10px] text-emerald-100">পেন্ডিং উইথড্র</div>
            <div className="font-extrabold text-sm mt-0.5">৳{pendingTotal.toFixed(2)}</div>
          </div>
          <div className="bg-white/10 rounded-xl px-3 py-2">
            <div className="text-[10px] text-emerald-100">মোট কমপ্লিট পেমেন্ট</div>
            <div className="font-extrabold text-sm mt-0.5">৳{completedTotal.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* 2-Tab Segmented Switcher */}
      <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 text-xs font-bold">
        <button
          type="button"
          onClick={() => setViewTab("form")}
          className={`py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 transition ${
            viewTab === "form"
              ? "bg-[#1e40af] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          <span>উইথড্র করুন</span>
        </button>
        <button
          type="button"
          onClick={() => setViewTab("withdraw")}
          className={`py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 transition ${
            viewTab === "withdraw"
              ? "bg-[#1e40af] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>উইথড্র হিস্টরি ({withdrawHistory.length})</span>
        </button>
      </div>

      {/* TAB 1: WITHDRAW FORM */}
      {viewTab === "form" && (
        <form
          onSubmit={handleConfirm}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-5 space-y-5"
        >
          {!wSettings.enabled && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>এই মুহূর্তে উইথড্র সিস্টেম সাময়িকভাবে বন্ধ আছে। পরে আবার চেষ্টা করুন।</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-2">
              ১. পেমেন্ট মেথড সিলেক্ট করুন
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {METHODS.map((m) => {
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMethod(m.id)}
                    className={`relative p-3 rounded-xl border-2 text-center transition active:scale-95 ${
                      active
                        ? m.activeRing + " shadow-sm"
                        : "border-slate-100 bg-slate-50/70 text-slate-700 hover:border-slate-200"
                    }`}
                  >
                    <div className={`w-2.5 h-2.5 rounded-full mx-auto mb-1.5 ${m.dot}`} />
                    <div className="text-xs sm:text-sm font-extrabold">{m.label}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">
                      {m.id === "Mobile Recharge" ? "চার্জ ৳0 • মিনিমাম ৳20" : `চার্জ ৳${Number(wSettings.charge ?? 5)}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-extrabold text-slate-700">
                ২. {isRecharge ? "রিচার্জ অ্যামাউন্ট দিন (মিনিমাম ৳২০)" : "অ্যামাউন্ট সিলেক্ট করুন"}
              </label>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                চার্জ: ৳{charge}
              </span>
            </div>

            {isRecharge ? (
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-2">
                  {RECHARGE_PRESETS.map((amt) => {
                    const active = numericAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setSelectedAmount(amt)}
                        className={`py-2.5 px-2 rounded-xl border-2 text-center transition active:scale-95 ${
                          active
                            ? "border-[#1e40af] bg-emerald-50 text-[#1e3a8a] shadow-sm"
                            : "border-slate-100 bg-slate-50/70 text-slate-800 hover:border-slate-200"
                        }`}
                      >
                        <div className="text-sm font-extrabold tabular-nums">৳{amt}</div>
                        <div className="text-[10px] text-[#1e40af] font-semibold">চার্জ ৳0</div>
                      </button>
                    );
                  })}
                </div>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={20}
                    required
                    value={selectedAmount}
                    onChange={(e) => setSelectedAmount(e.target.value)}
                    placeholder="রিচার্জ অ্যামাউন্ট লিখুন (সর্বনিম্ন ২০ টাকা)"
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-bold rounded-xl border border-slate-200 focus:border-[#1e40af] focus:ring-2 focus:ring-emerald-100 outline-none transition"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                {presets.map((amt) => {
                  const active = numericAmount === Number(amt);
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setSelectedAmount(Number(amt))}
                      className={`py-3 px-2 rounded-xl border-2 text-center transition active:scale-95 ${
                        active
                          ? "border-[#1e40af] bg-emerald-50 text-[#1e3a8a] shadow-sm"
                          : "border-slate-100 bg-slate-50/70 text-slate-800 hover:border-slate-200"
                      }`}
                    >
                      <div className="text-sm sm:text-base font-extrabold tabular-nums">৳{amt}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">চার্জ: ৳{charge}</div>
                    </button>
                  );
                })}
              </div>
                <div className="relative">
                  <Wallet className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={minAmount}
                    required
                    value={selectedAmount}
                    onChange={(e) => setSelectedAmount(e.target.value)}
                    placeholder={`অথবা কাস্টম অ্যামাউন্ট লিখুন (সর্বনিম্ন ৳${minAmount})`}
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-bold rounded-xl border border-slate-200 focus:border-[#1e40af] focus:ring-2 focus:ring-emerald-100 outline-none transition"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              ৩. {isRecharge ? "আপনার মোবাইল রিচার্জ নাম্বার দিন" : `আপনার ${method} নাম্বার দিন`}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder={
                  isRecharge
                    ? "আপনার ১১ ডিজিটের মোবাইল নাম্বার লিখুন (01XXXXXXXXX)"
                    : `আপনার ১১ ডিজিটের ${method} নাম্বার লিখুন (01XXXXXXXXX)`
                }
                className="w-full pl-10 pr-4 py-3 text-sm font-semibold rounded-xl border border-slate-200 focus:border-[#1e40af] focus:ring-2 focus:ring-emerald-100 outline-none transition"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>ব্যালেন্স থেকে কাটবে</span>
              <span className="font-bold text-slate-800">৳{numericAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>সার্ভিস চার্জ</span>
              <span className={`font-bold ${charge === 0 ? "text-[#1e40af]" : "text-rose-600"}`}>
                {charge === 0 ? "৳0.00 (ফ্রি)" : `-৳${charge.toFixed(2)}`}
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-200 flex justify-between items-center">
              <span className="font-extrabold text-slate-800">আপনি মোট পাবেন</span>
              <span className="text-base font-extrabold text-[#1e40af]">৳{netReceive.toFixed(2)}</span>
            </div>
          </div>

          {belowMinAmount && (
            <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-center">
              {isRecharge ? "মোবাইল রিচার্জের জন্য সর্বনিম্ন ২০ টাকা দিতে হবে।" : `${method}-এ উইথড্র করার জন্য সর্বনিম্ন ৳${minAmount} টাকা দিতে হবে।`}
            </div>
          )}

          {!belowMinAmount && insufficient && (
            <div className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
              এই অ্যামাউন্টের জন্য আপনার বর্তমান ব্যালেন্স (৳{balance.toFixed(2)}) পর্যাপ্ত নয়।
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !wSettings.enabled || insufficient || belowMinAmount}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#1e40af] to-[#1e40af] hover:from-[#1e40af] hover:to-[#1e3a8a] disabled:opacity-50 text-white font-extrabold text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>
              {loading
                ? "প্রসেস হচ্ছে..."
                : isRecharge
                ? `৳${numericAmount} মোবাইল রিচার্জ কনফার্ম করুন`
                : `৳${numericAmount} উইথড্র কনফার্ম করুন`}
            </span>
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1e40af]" />
            <span>উইথড্র দিলে ব্যালেন্স থেকে টাকা কেটে যাবে এবং এডমিন পেমেন্ট কমপ্লিট না করা পর্যন্ত পেন্ডিং দেখাবে</span>
          </div>
        </form>
      )}

      {/* TAB 2: WITHDRAW HISTORY */}
      {viewTab === "withdraw" && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-800 mb-2">
            উইথড্র হিস্টরি ({withdrawHistory.length})
          </h2>
          {withdrawHistory.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-8">এখনো কোনো উইথড্র রিকোয়েস্ট নেই।</div>
          ) : (
            withdrawHistory.map((w) => {
              const net = Math.max(0, Number(w.amount || 0) - Number(w.charge || 0));
              return (
                <div
                  key={w.id}
                  className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-extrabold text-slate-900">
                      ৳{Number(w.amount || 0)} —{" "}
                      <span className="text-indigo-700">
                        {w.method === "Mobile Recharge" ? "মোবাইল রিচার্জ" : w.method}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      নাম্বার: {w.accountNumber} | প্রাপ্য: <strong>৳{net}</strong> (চার্জ ৳{w.charge || 0})
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {w.createdAt ? new Date(w.createdAt).toLocaleString("bn-BD") : ""}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {w.status === "approved" || w.status === "paid" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        কমপ্লিট
                      </span>
                    ) : w.status === "rejected" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 font-bold text-[11px]">
                        <XCircle className="w-3.5 h-3.5" />
                        বাতিল
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-bold text-[11px]">
                        <Clock className="w-3.5 h-3.5" />
                        পেন্ডিং
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
