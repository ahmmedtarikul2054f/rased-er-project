"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function JobPostPage() {
  const [tab, setTab] = useState("create");
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({ serviceChargePercent: 10, paymentNumber: "01772609467" });
  const [myJobs, setMyJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    title: "",
    jobLink: "",
    videoLink: "",
    quantity: "",
    rewardPerTask: "",
    description: "",
    image: "",
    paymentMethod: "bKash",
    senderNumber: "",
    trxId: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/features?type=job_post");
      const data = await res.json();
      if (data.config) setConfig(data.config);
      if (data.myJobs) setMyJobs(data.myJobs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const qty = Number(form.quantity || 0);
  const rwd = Number(form.rewardPerTask || 0);
  const baseCost = qty * rwd;
  const chargePercent = Number(config.serviceChargePercent || 10);
  const serviceCharge = Number(((baseCost * chargePercent) / 100).toFixed(2));
  const totalCost = Number((baseCost + serviceCharge).toFixed(2));

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (!form.title.trim() || !form.jobLink.trim() || qty < 1 || rwd <= 0) {
      setMsg({ type: "error", text: "কাজের শিরোনাম, লিংক, পরিমাণ ও মূল্য সঠিকভাবে দিন।" });
      return;
    }
    setStep(2);
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_job_post", ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "error", text: data.error || "সমস্যা হয়েছে।" });
      } else {
        setMsg({ type: "success", text: data.message });
        setForm({
          title: "",
          jobLink: "",
          videoLink: "",
          quantity: "",
          rewardPerTask: "",
          description: "",
          image: "",
          paymentMethod: "bKash",
          senderNumber: "",
          trxId: "",
        });
        setStep(1);
        setTab("history");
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
        <h1 className="font-extrabold tracking-wide text-sm sm:text-base">BANGLADESH TOP WORK</h1>
        <Link href="/micro-jobs" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          Available Jobs
        </Link>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        {/* অরেঞ্জ ব্যানার */}
        <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white p-5 shadow-sm">
          <div className="text-xs font-semibold opacity-90">◎ Micro Task • Quick Review</div>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-1">নতুন কাজ পোস্ট করুন</h2>
          <p className="text-xs sm:text-sm opacity-95 mt-1">
            আপনার কাজের অফার দিন, ইউজার কাজ করবে, অ্যাডমিন রিভিউয়ের পর পেমেন্ট হবে।
          </p>
        </div>

        {/* ট্যাব বাটন */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => { setTab("history"); setStep(1); }}
            className={`px-4 py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
              tab === "history"
                ? "bg-[#1e40af] text-white border-[#1e40af]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            🕒 জব হিস্ট্রি ({myJobs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("create")}
            className={`px-4 py-3 rounded-xl font-bold text-sm border transition cursor-pointer ${
              tab === "create"
                ? "bg-[#1e40af] text-white border-[#1e40af]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            ➕ নতুন কাজ পোস্ট
          </button>
        </div>

        {msg.text && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-semibold border ${
              msg.type === "error"
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {msg.text}
          </div>
        )}

        {tab === "create" ? (
          step === 1 ? (
            <form onSubmit={handleNextStep} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-emerald-700 mb-1.5">💼 কাজের শিরোনাম</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="যেমন: YouTube চ্যানেল সাবস্ক্রাইব করুন"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-700 mb-1.5">🔗 কাজের লিংক</label>
                <input
                  type="url"
                  required
                  value={form.jobLink}
                  onChange={(e) => setForm({ ...form, jobLink: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-700 mb-1.5">▶ টিউটোরিয়াল ভিডিও লিংক (Optional)</label>
                <input
                  type="url"
                  value={form.videoLink}
                  onChange={(e) => setForm({ ...form, videoLink: e.target.value })}
                  placeholder="YouTube / Drive / direct video link"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                />
                <p className="text-[11px] text-slate-500 mt-1">ইউজার কাজ জমা দেওয়ার আগে এই ভিডিও দেখে নিতে পারবে।</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-emerald-700 mb-1.5">📚 কাজের পরিমাণ</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="যেমন: 50"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-emerald-700 mb-1.5">💰 প্রতি কাজের মূল্য (৳)</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    required
                    value={form.rewardPerTask}
                    onChange={(e) => setForm({ ...form, rewardPerTask: e.target.value })}
                    placeholder="যেমন: 2"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                  />
                  <p className="text-[11px] font-semibold text-emerald-700 mt-1">{chargePercent}% সার্ভিস চার্জ প্রযোজ্য</p>
                </div>
              </div>

              {/* মোট খরচের হিসাব */}
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-2.5">
                <div className="text-xs font-bold text-emerald-800">🧮 মোট খরচের হিসাব</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="bg-white rounded-xl p-3 border border-emerald-100">
                    <div className="text-[11px] text-slate-500">কাজের মূল টাকা</div>
                    <div className="text-lg font-extrabold text-slate-900">৳{baseCost.toFixed(2)}</div>
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-emerald-100">
                    <div className="text-[11px] text-slate-500">{chargePercent}% সার্ভিস চার্জ</div>
                    <div className="text-lg font-extrabold text-emerald-700">৳{serviceCharge.toFixed(2)}</div>
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-emerald-100">
                    <div className="text-[11px] text-slate-500">মোট পরিশোধ</div>
                    <div className="text-lg font-extrabold text-emerald-700">৳{totalCost.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-700 mb-1.5">🖼️ ছবি নির্বাচন করুন (Optional)</label>
                <input type="file" accept="image/*" onChange={handleImage} className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-slate-50" />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-700 mb-1.5">📝 কাজের বিবরণ</label>
                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="কাজটি কীভাবে করতে হবে এবং প্রুফ হিসেবে কী দিতে হবে তা বিস্তারিত লিখুন..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-extrabold text-sm transition cursor-pointer shadow-sm"
              >
                → পরের ধাপ (পেমেন্ট করুন)
              </button>
              <p className="text-center text-xs text-slate-500">পেমেন্ট সম্পন্ন হলে পোস্টটি অ্যাডমিন রিভিউতে যাবে।</p>
            </form>
          ) : (
            <form onSubmit={handleFinalSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900">ধাপ ২: অ্যাডমিনকে পেমেন্ট করুন</h3>
                <button type="button" onClick={() => setStep(1)} className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">
                  ← এডিট করুন
                </button>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-1 text-sm">
                <div>মোট পাঠাতে হবে: <span className="font-black text-emerald-700 text-lg">৳{totalCost.toFixed(2)}</span></div>
                <div>পেমেন্ট নাম্বার (Send Money): <span className="font-mono font-extrabold text-slate-900 select-all">{config.paymentNumber}</span></div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">মেথড</label>
                  <select
                    value={form.paymentMethod}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  >
                    <option value="bKash">বিকাশ (bKash)</option>
                    <option value="Nagad">নগদ (Nagad)</option>
                    <option value="Rocket">রকেট (Rocket)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">যে নাম্বার থেকে পাঠিয়েছেন</label>
                  <input
                    type="text"
                    required
                    value={form.senderNumber}
                    onChange={(e) => setForm({ ...form, senderNumber: e.target.value })}
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Transaction ID (TrxID)</label>
                  <input
                    type="text"
                    required
                    value={form.trxId}
                    onChange={(e) => setForm({ ...form, trxId: e.target.value })}
                    placeholder="যেমন: BI78X9..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-extrabold text-sm transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? "সাবমিট হচ্ছে..." : "✓ পেমেন্ট কনফার্ম ও জব সাবমিট করুন"}
              </button>
            </form>
          )
        ) : (
          <div className="space-y-3">
            {loading ? (
              <div className="bg-white rounded-2xl p-6 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
            ) : myJobs.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">আপনি এখনো কোনো কাজ পোস্ট করেননি।</div>
            ) : (
              myJobs.map((j) => (
                <div key={j._id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900">{j.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      সম্পন্ন: {j.completedCount || 0}/{j.quantity} • প্রতি কাজ: ৳{j.rewardPerTask} • মোট: ৳{j.totalCost}
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      j.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : j.status === "rejected"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {j.status === "active" ? "চলমান" : j.status === "rejected" ? "বাতিল" : "অ্যাডমিন রিভিউ"}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}