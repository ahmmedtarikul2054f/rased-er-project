"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ActivationGate from "@/components/ActivationGate";

export default function QuizJobPage() {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/features?type=quiz_job");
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
    if (!data?.question || !selected) return;
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_quiz",
          questionId: data.question.id,
          selectedOption: selected,
        }),
      });
      const d = await res.json();
      if (!res.ok) setMsg({ type: "error", text: d.error });
      else {
        setMsg({ type: "success", text: d.message });
        setSelected("");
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
        <h1 className="font-extrabold text-sm sm:text-base">কুইজ জব</h1>
        <Link href="/withdraw" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          ওয়ালেট
        </Link>
      </div>

      <div className="max-w-md mx-auto px-4 pt-6">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : data?.locked ? (
          <ActivationGate title="কুইজ জব লক করা আছে!" />
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            {/* সাইকেল ব্যানার */}
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800">
              <span>📅 {data.config?.cycleDays || 10} দিনের সাইকেল</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#1e40af] text-white text-[11px]">
                আর {data.daysLeft || 10} দিন বাকি
              </span>
            </div>

            {/* ৩টি স্ট্যাট বক্স */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-slate-200 py-2.5 px-2">
                <div className="text-[11px] text-slate-500">দৈনিক লিমিট</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {data.todayCount || 0} / {data.config?.dailyLimit || 5} টি
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 py-2.5 px-2">
                <div className="text-[11px] text-emerald-700">আজকের আয়</div>
                <div className="text-sm font-extrabold text-emerald-700 mt-0.5">
                  ৳{Number(data.todayEarned || 0).toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 py-2.5 px-2">
                <div className="text-[11px] text-slate-500">প্রতি কুইজ</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  ৳{Number(data.config?.rewardPerQuiz || 0.2).toFixed(2)}
                </div>
              </div>
            </div>

            {/* হিস্ট্রি বাটন */}
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="w-full flex items-center justify-between rounded-xl bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800 cursor-pointer"
            >
              <span>🕒 কুইজের হিস্ট্রি ও রেকর্ড ({data.history?.length || 0})</span>
              <span>{showHistory ? "▼" : "›"}</span>
            </button>

            {showHistory && (
              <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                {!data.history?.length ? (
                  <div className="p-4 text-center text-slate-400">কোনো রেকর্ড নেই</div>
                ) : (
                  data.history.map((h) => (
                    <div key={h._id} className="p-2.5 flex justify-between gap-2">
                      <span className="truncate text-slate-700">{h.question}</span>
                      <span className="shrink-0 font-bold text-emerald-700">+৳{Number(h.reward).toFixed(2)}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {msg.text && (
              <div className={`rounded-xl px-4 py-2.5 text-xs font-bold ${msg.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                {msg.text}
              </div>
            )}

            {limitReached ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-1">
                <div className="text-2xl">✅</div>
                <div className="font-extrabold text-emerald-800 text-sm">আজকের সব কুইজ সম্পন্ন হয়েছে!</div>
                <div className="text-xs text-emerald-700">আগামীকাল আবার নতুন কুইজ খেলতে পারবেন।</div>
              </div>
            ) : !data.question ? (
              <div className="p-6 text-center text-xs text-slate-500">অ্যাডমিন এখনো কুইজ প্রশ্ন যোগ করেননি।</div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center space-y-2">
                  {data.question.category && (
                    <span className="inline-block px-3 py-0.5 rounded-full bg-[#1e40af] text-white text-[11px] font-bold">
                      {data.question.category}
                    </span>
                  )}
                  <div className="text-sm font-extrabold text-slate-900 leading-relaxed">
                    {data.question.question}
                  </div>
                </div>

                <div className="space-y-2">
                  {Object.entries(data.question.options || {}).map(([key, val]) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setSelected(key)}
                      className={`w-full flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition cursor-pointer ${
                        selected === key
                          ? "border-[#1e40af] bg-emerald-50 text-emerald-900"
                          : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-extrabold ${selected === key ? "bg-[#1e40af] text-white" : "bg-slate-100 text-slate-600"}`}>
                        {key}
                      </span>
                      <span>{val}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={!selected || submitting}
                  className="w-full py-3 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-extrabold text-sm transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "যাচাই হচ্ছে..." : "✈ উত্তর জমা দিন"}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}