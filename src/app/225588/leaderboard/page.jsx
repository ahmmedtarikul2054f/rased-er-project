"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Trash2, Edit3, PlusCircle } from "lucide-react";

function maskPhone(p) {
  const s = String(p || "").replace(/\D/g, "");
  if (s.length >= 11) return s.slice(0, 3) + "****" + s.slice(-4);
  return s || "017****0000";
}

export default function AdminLeaderboardPage() {
  const [entries, setEntries] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [editId, setEditId] = useState("");
  const [rank, setRank] = useState("1");
  const [name, setName] = useState("");
  const [referrals, setReferrals] = useState("50");
  const [salary, setSalary] = useState("5000");
  const [address, setAddress] = useState("ঢাকা, বাংলাদেশ");
  const [mobileMasked, setMobileMasked] = useState("017****1234");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/leaderboard", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setEntries(d.entries || []);
        setUsers(d.users || []);
        if (!editId) {
          setRank(String((d.entries || []).length + 1));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditId("");
    setRank(String(entries.length + 1));
    setName("");
    setReferrals("50");
    setSalary("5000");
    setAddress("ঢাকা, বাংলাদেশ");
    setMobileMasked("017****1234");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editId || undefined,
          rank: Number(rank || 1),
          name,
          referrals: Number(referrals || 0),
          salary: Number(salary || 0),
          address,
          mobileMasked,
        }),
      });
      const d = await res.json();
      setMsg(d.message || d.error || "");
      if (res.ok) {
        resetForm();
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setRank(String(item.rank));
    setName(item.name);
    setReferrals(String(item.referrals));
    setSalary(String(item.salary));
    setAddress(item.address);
    setMobileMasked(item.mobileMasked);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("লিডারবোর্ড থেকে এই এন্ট্রি মুছে ফেলবেন?")) return;
    await fetch("/api/admin/leaderboard?id=" + encodeURIComponent(id), { method: "DELETE" });
    await load();
  };

  return (
    <div className="max-w-4xl mx-auto p-3 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span>লিডারবোর্ড কন্ট্রোল</span>
          </h1>
          <p className="text-xs text-slate-500">
            যাকে ইচ্ছা যেকোনো র‍্যাংকে (#1, #2, #3...) লিডারবোর্ডে বসান, এডিট করুন বা মুছুন
          </p>
        </div>
        <Link
          href="/225588"
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold no-underline"
        >
          ← অ্যাডমিন হোম
        </Link>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          {msg}
        </div>
      )}

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            {editId ? "লিডারবোর্ড এন্ট্রি এডিট করুন" : "নতুন নাম লিডারবোর্ডে বসান"}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-rose-600 cursor-pointer"
            >
              বাতিল করুন
            </button>
          )}
        </div>

        {/* Optional Quick Pick from Registered Users */}
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            রেজিস্টার্ড ইউজার থেকে বেছে নিন (ঐচ্ছিক — চাইলে নিচে নিজের মতো যেকোনো নাম লিখুন)
          </label>
          <select
            defaultValue=""
            onChange={(e) => {
              const u = users.find((x) => x.id === e.target.value);
              if (u) {
                setName(u.name);
                setMobileMasked(maskPhone(u.mobile));
              }
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-slate-50"
          >
            <option value="">-- ইউজার সিলেক্ট করুন (অথবা নিচে নিজে লিখুন) --</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} (#{u.numericId}) — {u.mobile}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">র‍্যাংক (#)</label>
            <input
              type="number"
              min="1"
              required
              value={rank}
              onChange={(e) => setRank(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">নাম</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেকোনো নাম লিখুন"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">মোট রেফার</label>
            <input
              type="number"
              min="0"
              required
              value={referrals}
              onChange={(e) => setReferrals(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">স্যালারি / আয় (৳)</label>
            <input
              type="number"
              min="0"
              required
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল (মাস্কড)</label>
            <input
              type="text"
              value={mobileMasked}
              onChange={(e) => setMobileMasked(e.target.value)}
              placeholder="017****1234"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-slate-700 mb-1">ঠিকানা</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="ঢাকা, বাংলাদেশ"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#1e40af] to-[#2563eb] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{saving ? "সেভ হচ্ছে..." : editId ? "আপডেট সেভ করুন" : "লিডারবোর্ডে যুক্ত করুন"}</span>
        </button>
      </form>

      {/* Current Leaderboard List */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900">
          বর্তমান লিডারবোর্ড তালিকা ({entries.length} জন)
        </h2>
        {loading ? (
          <p className="text-xs text-slate-400 py-6 text-center">লোড হচ্ছে...</p>
        ) : entries.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">এখনো কোনো এন্ট্রি নেই। ওপর থেকে যুক্ত করুন।</p>
        ) : (
          <div className="space-y-2">
            {entries.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center">
                    #{item.rank}
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900 text-sm">{item.name}</div>
                    <div className="text-[11px] text-slate-500">
                      রেফার: <b>{item.referrals}</b> • স্যালারি: <b className="text-emerald-700">৳{item.salary}</b> • {item.mobileMasked} • {item.address}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-100 text-indigo-700 font-bold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>এডিট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ডিলিট</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
