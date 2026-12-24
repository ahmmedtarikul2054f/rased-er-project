"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NagadCheckoutPage() {
  const router = useRouter();
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [fee, setFee] = useState(50);
  const [nagadNumber, setNagadNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        if (d.activationFee) setFee(Number(d.activationFee));
        if (d.nagadNumber || d.bkashNumber) setNagadNumber(d.nagadNumber || d.bkashNumber);
      })
      .catch(() => {});
  }, []);

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/activation/nagad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderNumber, trxId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "পেমেন্ট জমা দিতে সমস্যা হয়েছে।");
      } else {
        setMsg(data.message || "রিকোয়েস্ট জমা হয়েছে। অ্যাডমিন অ্যাপ্রুভ করবেন।");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1600);
      }
    } catch {
      setErr("নেটওয়ার্ক সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#dde4ff] via-[#eceeff] to-[#f3e8ff] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-indigo-100 overflow-hidden">
        <div className="bg-gradient-to-r from-[#1e1b4b] via-[#1e40af] to-[#2563eb] text-white px-5 py-4 flex items-center justify-between">
          <Link href="/activate-account" className="text-xs font-bold text-indigo-100 no-underline">
            ← ফিরে যান
          </Link>
          <span className="text-sm font-extrabold">নগদ ম্যানুয়াল পেমেন্ট</span>
          <span className="text-xs font-extrabold text-amber-300">৳{fee}</span>
        </div>

        <form onSubmit={handlePay} className="p-5 space-y-4">
          <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-xs text-slate-800 space-y-1">
            <div className="font-extrabold text-orange-700">নগদ (Send Money) নির্দেশনা:</div>
            <p>
              নিচের নগদ নাম্বারে <b>৳{fee}</b> টাকা Send Money করে আপনার নগদ নাম্বার ও <b>TrxID</b> জমা দিন। অ্যাডমিন যাচাই করে ম্যানুয়ালি অ্যাকাউন্ট একটিভ করে দেবেন।
            </p>
            {nagadNumber && (
              <div className="pt-1 font-black text-base text-slate-900">নগদ নাম্বার: {nagadNumber}</div>
            )}
          </div>

          {err && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-bold">{err}</div>}
          {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">{msg}</div>}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">আপনার নগদ নাম্বার</label>
            <input
              type="tel"
              required
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">নগদ Transaction ID (TrxID)</label>
            <input
              type="text"
              required
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder="যেমন: 72AB9X4C"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm shadow-md cursor-pointer disabled:opacity-50"
          >
            {loading ? "জমা হচ্ছে..." : "পেমেন্ট ভেরিফিকেশনের জন্য জমা দিন"}
          </button>
        </form>
      </div>
    </div>
  );
}
