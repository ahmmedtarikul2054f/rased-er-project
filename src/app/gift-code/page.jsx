"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ActivationGate from "@/components/ActivationGate";

export default function GiftCodePage() {
  const [data, setData] = useState(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/features?type=gift_code");
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRedeem = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "redeem_gift_code", code }),
      });
      const d = await res.json();
      if (!res.ok) setMsg({ type: "error", text: d.error });
      else {
        setMsg({ type: "success", text: d.message });
        setCode("");
        loadData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-[#1e40af] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-sm font-semibold bg-white/15 px-3 py-1.5 rounded-lg">
          ← ড্যাশবোর্ড
        </Link>
        <h1 className="font-extrabold text-sm sm:text-base">গিফট কোড</h1>
        <Link href="/withdraw" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          ওয়ালেট
        </Link>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-6 space-y-5">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : data?.locked ? (
          <ActivationGate title="গিফট কোড লক করা আছে!" />
        ) : (
          <>
            <div className="text-center font-extrabold text-indigo-900 tracking-wide text-sm">
              🎁 GIFT CODE REDEMPTION
            </div>

            <form
              onSubmit={handleRedeem}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-4"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl">
                🎁
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">Redeem Your Code</h2>

              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ENTER CODE"
                className="w-full rounded-2xl bg-slate-100 border border-slate-200 px-4 py-3.5 text-center font-mono font-extrabold tracking-widest text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
              />

              {msg.text && (
                <div className={`rounded-xl px-4 py-2.5 text-xs font-bold ${msg.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                  {msg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm transition cursor-pointer shadow-sm disabled:opacity-60"
              >
                {submitting ? "যাচাই হচ্ছে..." : "✓ Claim Gift Now"}
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 font-bold text-slate-900 text-sm">
                Redemption History
              </div>
              {!data?.history?.length ? (
                <div className="p-6 text-center text-xs text-slate-500">No codes redeemed yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold">
                      <tr>
                        <th className="px-4 py-2.5">Code</th>
                        <th className="px-4 py-2.5">Amount</th>
                        <th className="px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.history.map((h) => (
                        <tr key={h._id}>
                          <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{h.code}</td>
                          <td className="px-4 py-2.5 font-bold text-emerald-700">৳{h.amount}</td>
                          <td className="px-4 py-2.5">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                              {h.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="text-center">
              <Link href="/dashboard" className="text-xs font-bold text-slate-500 hover:text-slate-800">
                ← Back to Dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}