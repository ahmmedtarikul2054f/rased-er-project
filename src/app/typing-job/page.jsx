"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ActivationGate from "@/components/ActivationGate";

export default function TypingJobPage() {
  const [data, setData] = useState(null);
  const [answer, setAnswer] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/features?type=typing_job");
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!data?.challenge || answer.trim() === "") return;
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_typing",
          a: data.challenge.a,
          b: data.challenge.b,
          answer,
        }),
      });
      const d = await res.json();
      if (!res.ok) setMsg({ type: "error", text: d.error });
      else {
        setMsg({ type: "success", text: d.message });
        setAnswer("");
        loadData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const limitReached = data && data.todayCount >= (data.config?.dailyLimit || 5);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-[#1e40af] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-sm font-semibold bg-white/15 px-3 py-1.5 rounded-lg">
          ← ড্যাশবোর্ড
        </Link>
        <h1 className="font-extrabold text-sm sm:text-base">টাইপিং জব</h1>
        <Link href="/withdraw" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          ওয়ালেট
        </Link>
      </div>

      <div className="max-w-md mx-auto px-4 pt-6 space-y-3.5">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : data?.locked ? (
          <ActivationGate title="টাইপিং জব লক করা আছে!" />
        ) : (
          <>
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="w-full bg-white rounded-2xl border border-slate-200 px-4 py-3 flex items-center justify-between text-left shadow-sm cursor-pointer"
            >
              <div>
                <div className="text-sm font-extrabold text-slate-900">🕒 টাইপিং হিস্ট্রি দেখুন</div>
                <div className="text-[11px] text-slate-500">আপনার পূর্বের সফল কাজসমূহ ({data.history?.length || 0})</div>
              </div>
              <span className="text-slate-400 font-bold">{showHistory ? "▼" : "›"}</span>
            </button>

            {showHistory && (
              <div className="bg-white rounded-2xl border border-slate-200 max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
                {!data.history?.length ? (
                  <div className="p-4 text-center text-slate-400">কোনো হিস্ট্রি নেই</div>
                ) : (
                  data.history.map((h) => (
                    <div key={h._id} className="px-4 py-2.5 flex justify-between">
                      <span className="font-mono font-bold text-slate-700">{h.expression}</span>
                      <span className="font-bold text-emerald-700">+৳{Number(h.reward).toFixed(2)}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800">
              <span>📅 {data.config?.cycleDays || 10} দিনের সাইকেল</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#1e40af] text-white text-[11px]">
                আর {data.daysLeft || 10} দিন বাকি
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded-xl border border-slate-200 py-2.5 px-2">
                <div className="text-[11px] text-slate-500">আজকের কাজ</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {data.todayCount || 0} / {data.config?.dailyLimit || 5}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 px-2">
                <div className="text-[11px] text-emerald-700">আজকের আয়</div>
                <div className="text-sm font-extrabold text-emerald-700 mt-0.5">
                  ৳{Number(data.todayEarned || 0).toFixed(2)}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 py-2.5 px-2">
                <div className="text-[11px] text-slate-500">প্রতি অঙ্ক</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  ৳{Number(data.config?.rewardPerTask || 0.2).toFixed(2)}
                </div>
              </div>
            </div>

            {msg.text && (
              <div className={`rounded-xl px-4 py-2.5 text-xs font-bold ${msg.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                {msg.text}
              </div>
            )}

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 text-center space-y-4">
              {limitReached ? (
                <div className="py-4 space-y-1">
                  <div className="text-3xl">🎉</div>
                  <div className="font-extrabold text-emerald-700">আজকের টাইপিং লিমিট পূর্ণ হয়েছে!</div>
                  <div className="text-xs text-slate-500">আগামীকাল আবার কাজ করতে পারবেন।</div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">যোগফল টাইপ করুন</h2>
                    <p className="text-xs text-slate-500 mt-0.5">নিচের অঙ্কটি হিসাব করে সঠিক সংখ্যা টাইপ করে সাবমিট করুন</p>
                  </div>

                  <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 py-5 px-4 flex items-center justify-center gap-3 text-3xl font-black text-slate-900">
                    <span>{data.challenge?.a}</span>
                    <span className="text-[#1e40af]">+</span>
                    <span>{data.challenge?.b}</span>
                    <span className="text-slate-400">=</span>
                    <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl">?</span>
                  </div>

                  <input
                    type="number"
                    required
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="যোগফল লিখুন..."
                    className="w-48 mx-auto block rounded-xl border border-slate-300 px-4 py-3 text-center text-base font-extrabold outline-none focus:border-[#2563eb]"
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-56 mx-auto block py-3 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-extrabold text-sm cursor-pointer shadow-sm disabled:opacity-60"
                  >
                    {submitting ? "সাবমিট হচ্ছে..." : "✓ সাবমিট করুন"}
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}