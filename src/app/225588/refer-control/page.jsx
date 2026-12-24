"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AdminUserDeleteBtn from "@/components/AdminUserDeleteBtn";

export default function ReferControlPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [globalBonus, setGlobalBonus] = useState("20");
  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [search, setSearch] = useState("");
  const [customDrafts, setCustomDrafts] = useState({});
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/refer-control", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setData(d);
        setGlobalBonus(String(d.referralBonus ?? 20));
        setGlobalEnabled(d.referralEnabled !== false);
        const drafts = {};
        for (const u of d.users || []) {
          drafts[u.id] = u.customReferralBonus === null ? "" : String(u.customReferralBonus);
        }
        setCustomDrafts(drafts);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveGlobal = async () => {
    setSavingGlobal(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/refer-control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_global_refer",
          referralBonus: Number(globalBonus || 0),
          referralEnabled: globalEnabled,
        }),
      });
      const d = await res.json();
      setMsg(d.message || d.error || "");
      await load();
    } finally {
      setSavingGlobal(false);
    }
  };

  const saveUserRefer = async (u, overrideBlocked) => {
    setMsg("");
    const rawVal = customDrafts[u.id];
    const res = await fetch("/api/admin/refer-control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_user_refer",
        id: u.id,
        customReferralBonus: rawVal === "" ? null : Number(rawVal),
        referralBlocked: typeof overrideBlocked === "boolean" ? overrideBlocked : u.referralBlocked,
      }),
    });
    const d = await res.json();
    setMsg(d.message || d.error || "");
    await load();
  };

  const unban = async (id) => {
    if (!window.confirm("ব্যান তালিকা থেকে সরিয়ে দেবেন?")) return;
    await fetch("/api/admin/refer-control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unban_identity", id }),
    });
    await load();
  };

  const filteredUsers = (data?.users || []).filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.mobile.includes(q) ||
      u.email.toLowerCase().includes(q) ||
      String(u.numericId).includes(q)
    );
  });

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">রেফার কন্ট্রোল ও মেম্বার ম্যানেজমেন্ট</h1>
          <p className="text-xs text-slate-500">
            প্রতি রেফার বোনাস পরিবর্তন, ইউজার-ভিত্তিক রেফার রেট ও স্থায়ী মেম্বার ডিলিট/ব্যান
          </p>
        </div>
        <Link
          href="/225588"
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold no-underline hover:bg-slate-800"
        >
          ← অ্যাডমিন হোম
        </Link>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          {msg}
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">গ্লোবাল রেফার বোনাস সেটিংস</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              প্রতি সফল রেফারে বোনাস (৳ টাকা)
            </label>
            <input
              type="number"
              min="0"
              value={globalBonus}
              onChange={(e) => setGlobalBonus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900"
              placeholder="20"
            />
          </div>
          <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={globalEnabled}
              onChange={(e) => setGlobalEnabled(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            <span className="text-xs font-bold text-slate-800">
              রেফার বোনাস সিস্টেম {globalEnabled ? "চালু আছে" : "বন্ধ আছে"}
            </span>
          </label>
          <button
            type="button"
            disabled={savingGlobal}
            onClick={saveGlobal}
            className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer disabled:opacity-50"
          >
            {savingGlobal ? "সেভ হচ্ছে..." : "রেফার বোনাস সেভ করুন"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-slate-900">
            ইউজার-ভিত্তিক রেফার কন্ট্রোল ও ডিলিট ({filteredUsers.length})
          </h2>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, মোবাইল বা আইডি দিয়ে খুঁজুন..."
            className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        {loading ? (
          <p className="text-xs text-slate-400 py-6 text-center">লোড হচ্ছে...</p>
        ) : (
          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-extrabold text-slate-900">
                    {u.name} <span className="text-indigo-600">(#{u.numericId})</span> —{" "}
                    <span className="text-emerald-700">৳{u.balance.toFixed(2)}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {u.mobile} • {u.email} • মোট রেফার: <b>{u.referralCount} জন</b>
                    {u.referredBy ? " • রেফারার: #" + u.referredBy : ""}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={customDrafts[u.id] ?? ""}
                    onChange={(e) =>
                      setCustomDrafts((prev) => ({ ...prev, [u.id]: e.target.value }))
                    }
                    placeholder={"ডিফল্ট (৳" + globalBonus + ")"}
                    className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => saveUserRefer(u)}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer"
                  >
                    রেট সেভ
                  </button>
                  <button
                    type="button"
                    onClick={() => saveUserRefer(u, !u.referralBlocked)}
                    className={
                      "px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer " +
                      (u.referralBlocked
                        ? "bg-amber-500 text-white"
                        : "bg-slate-200 text-slate-800 hover:bg-slate-300")
                    }
                  >
                    {u.referralBlocked ? "রেফার বন্ধ" : "রেফার চালু"}
                  </button>
                  <AdminUserDeleteBtn user={u} onDeleted={load} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-red-200 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-red-700">
          স্থায়ীভাবে নিষিদ্ধ (ডিলিট + ব্যান) তালিকা ({(data?.banned || []).length})
        </h2>
        {(data?.banned || []).length === 0 ? (
          <p className="text-xs text-slate-400">এখনো কাউকে ব্যান করা হয়নি।</p>
        ) : (
          <div className="space-y-2 text-xs">
            {data.banned.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-red-50/70 border border-red-100"
              >
                <div>
                  <span className="font-bold text-slate-900">{b.nameOriginal}</span> (#{b.numericId}) —{" "}
                  <span className="text-slate-600">{b.mobileNormalized} • {b.emailLower}</span>
                </div>
                <button
                  type="button"
                  onClick={() => unban(b.id)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-red-300 text-red-700 text-[11px] font-bold cursor-pointer"
                >
                  আনব্যান
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
