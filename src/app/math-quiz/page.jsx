"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ActivationGate from "@/components/ActivationGate";

const PLAT_META = {
  gmail: { name: "Gmail", cta: "জিমেইল সেল করুন", href: "/gmail" },
  facebook: { name: "Facebook", cta: "ফেসবুক সেল করুন", href: "/facebook" },
  instagram: { name: "Instagram", cta: "ইনস্টাগ্রাম সেল করুন", href: "/instagram" },
};

export default function MathQuizPage() {
  const [data, setData] = useState(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/features?type=math_quiz");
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
    if (!data?.nextQuestion || !answer.trim()) return;
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_math", questionId: data.nextQuestion.id, answer }),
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

  const plat = PLAT_META[data?.config?.reqPlatform] || PLAT_META.gmail;
  const reqCount = Number(data?.config?.reqCount || 10);
  const unused = Number(data?.unusedApproved || 0);
  const remaining = Math.max(0, reqCount - unused);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-[#1e40af] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-sm font-semibold bg-white/15 px-3 py-1.5 rounded-lg">
          ← ড্যাশবোর্ড
        </Link>
        <h1 className="font-extrabold text-sm sm:text-base">অঙ্ক করুন (ম্যাথ টাস্ক)</h1>
        <Link href="/withdraw" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          ওয়ালেট
        </Link>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : data?.locked ? (
          <ActivationGate title="অঙ্ক করুন লক করা আছে!" />
        ) : !data?.unlocked ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 text-center space-y-4">
            <div className="text-5xl">🔒</div>
            <h2 className="text-2xl font-extrabold text-slate-900">ম্যাথ টাস্ক লকড!</h2>
            <p className="text-sm text-slate-600">
              প্রতিটি টাস্কের জন্য নতুন {reqCount}টি Approved {plat.name} Sell থাকতে হবে।
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 py-2.5 px-4 text-xs font-bold text-slate-800">
              আপনার অব্যবহৃত Approved {plat.name}: {unused}টি
            </div>
            <div className="text-xs font-bold text-rose-600">
              আরও {remaining}টি অ্যাপ্রুভড সেল প্রয়োজন।
            </div>
            <Link
              href={plat.href}
              className="block w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm transition shadow-sm"
            >
              {plat.cta}
            </Link>
          </div>
        ) : !data?.nextQuestion ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-3">
            <div className="text-4xl">🎉</div>
            <h2 className="text-lg font-extrabold text-slate-900">বর্তমান সব অঙ্ক সমাধান হয়ে গেছে!</h2>
            <p className="text-xs text-slate-500">অ্যাডমিন নতুন অঙ্ক যোগ করলে আবার এখানে দেখতে পাবেন।</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              ✅ আনলকড • পুরস্কার: ৳{data.nextQuestion.reward}
            </div>
            <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 py-6 px-4 text-2xl sm:text-3xl font-black text-slate-900">
              {data.nextQuestion.question}
            </div>
            <input
              type="text"
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="সঠিক উত্তর লিখুন..."
              className="w-full max-w-xs mx-auto block rounded-xl border border-slate-300 px-4 py-3 text-center text-base font-bold outline-none focus:border-[#2563eb]"
            />
            {msg.text && (
              <div className={`rounded-xl px-4 py-2.5 text-xs font-bold ${msg.type === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                {msg.text}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full max-w-xs mx-auto block py-3 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-extrabold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? "যাচাই হচ্ছে..." : "✓ উত্তর জমা দিন"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}