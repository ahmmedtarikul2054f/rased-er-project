"use client";

import React, { useEffect, useState } from "react";

export default function AdminWithdrawSummaryBanner({ compact = false }) {
  const [stats, setStats] = useState(null);
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/refer-control", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.withdrawStats) setStats(d.withdrawStats);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!stats) return null;

  return (
    <div className="mb-4 rounded-2xl bg-gradient-to-r from-[#1e1b4b] via-[#1e40af] to-[#2563eb] text-white p-4 shadow-lg border border-indigo-400/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-indigo-200 font-bold">
            মোট উইথড্র পেমেন্ট সামারি (BD TOP WORK)
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-amber-300">
              ৳{Number(stats.totalApprovedAmount || 0).toLocaleString("en-US")}
            </span>
            <span className="text-xs font-semibold text-indigo-100">
              মোট পেইড ({stats.totalApprovedCount} টি পেমেন্ট)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm border border-white/15">
            <div className="text-[10px] text-indigo-200">পেন্ডিং উইথড্র</div>
            <div className="font-extrabold text-amber-200">
              ৳{Number(stats.totalPendingAmount || 0).toLocaleString("en-US")} ({stats.totalPendingCount} টি)
            </div>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm border border-white/15">
            <div className="text-[10px] text-indigo-200">আজকের পেমেন্ট</div>
            <div className="font-extrabold text-emerald-300">
              ৳{Number(stats.todayApprovedAmount || 0).toLocaleString("en-US")} ({stats.todayApprovedCount} টি)
            </div>
          </div>
          {!compact && (
            <button
              type="button"
              onClick={() => setShowList((v) => !v)}
              className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2 transition cursor-pointer"
            >
              {showList ? "লিস্ট লুকান" : "পেমেন্ট প্রুফ লিস্ট"}
            </button>
          )}
        </div>
      </div>

      {showList && !compact && (
        <div className="mt-4 rounded-xl bg-white text-slate-900 p-3 max-h-80 overflow-y-auto">
          <div className="text-xs font-extrabold text-slate-700 mb-2">
            সর্বশেষ সফল পেমেন্ট তালিকা (স্ক্রিনশট রেডি)
          </div>
          {(stats.recentApproved || []).length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">এখনো কোনো পেমেন্ট অ্যাপ্রুভ হয়নি।</p>
          ) : (
            <div className="space-y-1.5 text-xs">
              {stats.recentApproved.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div>
                    <span className="font-bold text-slate-900">{w.userName}</span>{" "}
                    <span className="text-slate-500">(#{w.userNumericId})</span>
                    <div className="text-[11px] text-slate-500">
                      {w.method} • {w.accountNumber}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-emerald-700">৳{w.amount}</div>
                    <div className="text-[10px] text-slate-400">
                      {w.date ? new Date(w.date).toLocaleDateString("bn-BD") : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
