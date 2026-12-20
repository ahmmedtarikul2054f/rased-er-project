"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ActivationGate from "@/components/ActivationGate";

export default function TargetBonusPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [timeLeft, setTimeLeft] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/features?type=target_bonus");
      const d = await res.json();
      setData(d);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!data?.endTime) return;
    const tick = () => {
      const diff = Math.max(0, data.endTime - Date.now());
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${days} দিন ${hrs} ঘণ্টা ${mins} মিনিট ${secs} সেকেন্ড`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data?.endTime]);

  const handleClaim = async () => {
    setClaiming(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "claim_target_bonus" }),
      });
      const resData = await res.json();
      if (!res.ok) setMsg({ type: "error", text: resData.error });
      else {
        setMsg({ type: "success", text: resData.message });
        loadData();
      }
    } finally {
      setClaiming(false);
    }
  };

  const goal = Number(data?.config?.goal || 20);
  const bonus = Number(data?.config?.bonus || 200);
  const current = Number(data?.verifiedReferrals || 0);
  const pct = Math.min(100, Math.round((current / Math.max(1, goal)) * 100));
  const canClaim = !data?.claimed && current >= goal;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-[#1e40af] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-sm font-semibold bg-white/15 px-3 py-1.5 rounded-lg">
          ← ড্যাশবোর্ড
        </Link>
        <h1 className="font-extrabold text-sm sm:text-base">টার্গেট বোনাস</h1>
        <Link href="/referral-team" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          রেফার করুন
        </Link>
      </div>

      <div className="max-w-xl mx-auto px-4 pt-6">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : data?.locked ? (
          <ActivationGate title="টার্গেট বোনাস লক করা আছে!" />
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-5">
            {timeLeft && (
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                🕒 আপনার সময়: {timeLeft}
              </div>
            )}

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Referral Target Bonus ⚡</h2>
              <p className="text-sm text-slate-600 mt-1">
                {goal}টি verified referral complete করলে ৳{bonus} bonus claim করতে পারবেন।
              </p>
            </div>

            <div className="space-y-1.5 text-left">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-500">Progress: {pct}%</span>
                <span className="text-blue-600">{current} / {goal}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/70 py-4">
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">BONUS</div>
                <div className="text-xl font-black text-slate-900 mt-0.5">৳{bonus}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase">GOAL</div>
                <div className="text-xl font-black text-slate-900 mt-0.5">{goal} Verified</div>
              </div>
            </div>

            {msg.text && (
              <div className={`rounded-xl px-4 py-2.5 text-xs font-bold ${msg.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                {msg.text}
              </div>
            )}

            <button
              type="button"
              disabled={!canClaim || claiming}
              onClick={handleClaim}
              className={`w-full py-3.5 rounded-2xl font-extrabold text-sm tracking-wide transition ${
                data?.claimed
                  ? "bg-emerald-100 text-emerald-700 cursor-default"
                  : canClaim
                  ? "bg-[#1e40af] hover:bg-[#1e3a8a] text-white cursor-pointer shadow-sm"
                  : "bg-slate-200 text-slate-500 cursor-not-allowed"
              }`}
            >
              {data?.claimed
                ? "BONUS CLAIMED ✓"
                : claiming
                ? "ক্লেইম হচ্ছে..."
                : canClaim
                ? `CLAIM ৳${bonus} BONUS NOW`
                : "CLAIM BONUS (LOCKED)"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}