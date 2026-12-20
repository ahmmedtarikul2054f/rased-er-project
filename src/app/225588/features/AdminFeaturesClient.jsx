"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const TABS = [
  { id: "jobs", label: "💼 জব অ্যাপ্রুভাল" },
  { id: "proofs", label: "✅ মাইক্রোজব প্রুফ" },
  { id: "leaderboard", label: "🏆 লিডারবোর্ড" },
  { id: "target", label: "⚡ টার্গেট বোনাস" },
  { id: "gift", label: "🎁 গিফট কোড" },
  { id: "math", label: "🧮 অঙ্ক করুন" },
  { id: "quiz", label: "❓ কুইজ জব" },
  { id: "typing", label: "⌨️ টাইপিং জব" },
];

export default function AdminFeaturesClient({ adminEmail }) {
  const [tab, setTab] = useState("jobs");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [proofs, setProofs] = useState([]);
  const [giftCodes, setGiftCodes] = useState([]);

  // Config states
  const [jobCfg, setJobCfg] = useState({ serviceChargePercent: 10, paymentNumber: "01772609467" });
  const [lbCfg, setLbCfg] = useState({
    title: "সাপ্তাহিক রেফার লিডারবোর্ড",
    notice: "",
    prizes: { first: 5000, second: 3000, third: 1500 },
  });
  const [targetCfg, setTargetCfg] = useState({ enabled: true, goal: 20, bonus: 200, durationDays: 15 });
  const [mathCfg, setMathCfg] = useState({ enabled: true, reqPlatform: "gmail", reqCount: 10, rewardPerTask: 5, questions: [] });
  const [quizCfg, setQuizCfg] = useState({ enabled: true, cycleDays: 10, dailyLimit: 5, rewardPerQuiz: 0.2, questions: [] });
  const [typingCfg, setTypingCfg] = useState({ enabled: true, cycleDays: 10, dailyLimit: 5, rewardPerTask: 0.2 });

  // Form states for adding items
  const [newGift, setNewGift] = useState({ code: "", amount: "", maxUses: "100" });
  const [newMath, setNewMath] = useState({ question: "", answer: "", reward: "5" });
  const [newQuiz, setNewQuiz] = useState({ category: "সাধারণ জ্ঞান", question: "", A: "", B: "", C: "", D: "", correct: "A" });

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/features");
      const d = await res.json();
      setJobs(d.jobs || []);
      setProofs(d.proofs || []);
      setGiftCodes(d.giftCodes || []);
      const fc = d.featureConfigs || {};
      if (fc.jobPost) setJobCfg((p) => ({ ...p, ...fc.jobPost }));
      if (fc.leaderboard) setLbCfg((p) => ({ ...p, ...fc.leaderboard }));
      if (fc.targetBonus) setTargetCfg((p) => ({ ...p, ...fc.targetBonus }));
      if (fc.mathQuiz) setMathCfg((p) => ({ ...p, ...fc.mathQuiz }));
      if (fc.quizJob) setQuizCfg((p) => ({ ...p, ...fc.quizJob }));
      if (fc.typingJob) setTypingCfg((p) => ({ ...p, ...fc.typingJob }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qTab = params.get("tab");
    if (qTab && TABS.some((t) => t.id === qTab)) setTab(qTab);
    loadAll();
  }, []);

  const saveSection = async (section, data) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_feature_config", section, data }),
      });
      if (res.ok) alert("সফলভাবে সেভ হয়েছে!");
      else alert("সেভ করতে সমস্যা হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  const reviewJob = async (jobId, status) => {
    await fetch("/api/admin/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "review_job", jobId, status }),
    });
    loadAll();
  };

  const reviewProof = async (proofId, status) => {
    await fetch("/api/admin/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "review_proof", proofId, status }),
    });
    loadAll();
  };

  const createGift = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/admin/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_gift_code", ...newGift }),
    });
    const d = await res.json();
    if (!res.ok) alert(d.error || "ত্রুটি হয়েছে");
    else {
      setNewGift({ code: "", amount: "", maxUses: "100" });
      loadAll();
    }
  };

  const toggleGift = async (id, active) => {
    await fetch("/api/admin/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_gift_code", id, active }),
    });
    loadAll();
  };

  const deleteGift = async (id) => {
    if (!confirm("গিফট কোডটি মুছে ফেলবেন?")) return;
    await fetch("/api/admin/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_gift_code", id }),
    });
    loadAll();
  };

  const addMathQ = async (e) => {
    e.preventDefault();
    if (!newMath.question.trim() || !newMath.answer.trim()) return;
    const updated = {
      ...mathCfg,
      questions: [
        ...(mathCfg.questions || []),
        { id: "m_" + Date.now(), question: newMath.question.trim(), answer: newMath.answer.trim(), reward: Number(newMath.reward || mathCfg.rewardPerTask) },
      ],
    };
    setMathCfg(updated);
    setNewMath({ question: "", answer: "", reward: String(mathCfg.rewardPerTask) });
    await saveSection("mathQuiz", updated);
  };

  const removeMathQ = async (id) => {
    const updated = { ...mathCfg, questions: (mathCfg.questions || []).filter((q) => q.id !== id) };
    setMathCfg(updated);
    await saveSection("mathQuiz", updated);
  };

  const addQuizQ = async (e) => {
    e.preventDefault();
    if (!newQuiz.question.trim() || !newQuiz.A.trim() || !newQuiz.B.trim()) return;
    const updated = {
      ...quizCfg,
      questions: [
        ...(quizCfg.questions || []),
        {
          id: "q_" + Date.now(),
          category: newQuiz.category.trim() || "সাধারণ জ্ঞান",
          question: newQuiz.question.trim(),
          options: { A: newQuiz.A.trim(), B: newQuiz.B.trim(), C: newQuiz.C.trim(), D: newQuiz.D.trim() },
          correct: newQuiz.correct,
        },
      ],
    };
    setQuizCfg(updated);
    setNewQuiz({ category: newQuiz.category, question: "", A: "", B: "", C: "", D: "", correct: "A" });
    await saveSection("quizJob", updated);
  };

  const removeQuizQ = async (id) => {
    const updated = { ...quizCfg, questions: (quizCfg.questions || []).filter((q) => q.id !== id) };
    setQuizCfg(updated);
    await saveSection("quizJob", updated);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="bg-[#1e1b4b] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <div>
          <div className="font-extrabold text-sm sm:text-base">Bangladesh Top Work — ফিচার কন্ট্রোল</div>
          <div className="text-[11px] text-emerald-100">{adminEmail}</div>
        </div>
        <Link href="/225588" className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold">
          ← মেইন অ্যাডমিন প্যানেল
        </Link>
      </div>

      <div className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        {/* ট্যাব বার */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                tab === t.id
                  ? "bg-[#1e40af] text-white border-[#1e40af] shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : (
          <>
            {/* 1. জব পোস্ট অ্যাপ্রুভাল ও সেটিংস */}
            {tab === "jobs" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-end gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">সার্ভিস চার্জ (%)</label>
                    <input type="number" value={jobCfg.serviceChargePercent} onChange={(e) => setJobCfg({ ...jobCfg, serviceChargePercent: Number(e.target.value) })} className="w-32 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">অ্যাডমিন পেমেন্ট নাম্বার</label>
                    <input type="text" value={jobCfg.paymentNumber} onChange={(e) => setJobCfg({ ...jobCfg, paymentNumber: e.target.value })} className="w-48 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <button type="button" disabled={saving} onClick={() => saveSection("jobPost", jobCfg)} className="px-4 py-2 rounded-xl bg-[#1e40af] text-white text-xs font-bold cursor-pointer">
                    সেটিংস সেভ করুন
                  </button>
                </div>

                <div className="space-y-3">
                  {jobs.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">কোনো জব পোস্ট নেই।</div>
                  ) : (
                    jobs.map((j) => (
                      <div key={j._id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1 text-xs">
                          <div className="font-extrabold text-slate-900 text-sm">{j.title}</div>
                          <div className="text-slate-600">পোস্টদাতা: {j.posterName} • পরিমাণ: {j.quantity} × ৳{j.rewardPerTask} • মোট: <b>৳{j.totalCost}</b></div>
                          <div className="text-emerald-700 font-semibold">পেমেন্ট: {j.paymentMethod} • নাম্বার: {j.senderNumber} • TrxID: {j.trxId}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${j.status === "active" ? "bg-emerald-50 text-emerald-700" : j.status === "rejected" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>
                            {j.status === "active" ? "চলমান" : j.status === "rejected" ? "বাতিল" : "পেন্ডিং"}
                          </span>
                          {j.status !== "active" && (
                            <button onClick={() => reviewJob(j._id, "active")} className="px-3 py-1.5 rounded-lg bg-[#1e40af] text-white text-xs font-bold cursor-pointer">
                              ✓ Approve
                            </button>
                          )}
                          {j.status !== "rejected" && (
                            <button onClick={() => reviewJob(j._id, "rejected")} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer">
                              ✕ Reject
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 2. মাইক্রোজব প্রুফ অ্যাপ্রুভাল */}
            {tab === "proofs" && (
              <div className="space-y-3">
                {proofs.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">কোনো মাইক্রোজব প্রুফ জমা পড়েনি।</div>
                ) : (
                  proofs.map((p) => (
                    <div key={p._id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1 text-xs">
                        <div className="font-bold text-slate-900 text-sm">{p.jobTitle} — <span className="text-emerald-700">৳{p.reward}</span></div>
                        <div className="text-slate-600">ইউজার: {p.userName} (#{p.userNumericId})</div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800">{p.proofText}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {p.status === "pending" ? (
                          <>
                            <button onClick={() => reviewProof(p._id, "approved")} className="px-3.5 py-2 rounded-xl bg-[#1e40af] text-white text-xs font-bold cursor-pointer">
                              ✓ Approve (+৳{p.reward})
                            </button>
                            <button onClick={() => reviewProof(p._id, "rejected")} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer">
                              ✕ Reject
                            </button>
                          </>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.status === "approved" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                            {p.status === "approved" ? "অ্যাপ্রুভড" : "রিজেক্টেড"}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* 3. লিডারবোর্ড কন্ট্রোল */}
            {tab === "leaderboard" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">লিডারবোর্ড শিরোনাম</label>
                  <input
                    type="text"
                    value={lbCfg.title || ""}
                    onChange={(e) => setLbCfg({ ...lbCfg, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                    <label className="block text-xs font-extrabold text-amber-800 mb-1">🥇 ১ম স্থান পুরস্কার (৳)</label>
                    <input
                      type="number"
                      value={lbCfg.prizes?.first ?? 5000}
                      onChange={(e) =>
                        setLbCfg({ ...lbCfg, prizes: { ...(lbCfg.prizes || {}), first: Number(e.target.value) } })
                      }
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-bold"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <label className="block text-xs font-extrabold text-slate-700 mb-1">🥈 ২য় স্থান পুরস্কার (৳)</label>
                    <input
                      type="number"
                      value={lbCfg.prizes?.second ?? 3000}
                      onChange={(e) =>
                        setLbCfg({ ...lbCfg, prizes: { ...(lbCfg.prizes || {}), second: Number(e.target.value) } })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold"
                    />
                  </div>

                  <div className="rounded-xl bg-orange-50 border border-orange-200 p-3">
                    <label className="block text-xs font-extrabold text-orange-800 mb-1">🥉 ৩য় স্থান পুরস্কার (৳)</label>
                    <input
                      type="number"
                      value={lbCfg.prizes?.third ?? 1500}
                      onChange={(e) =>
                        setLbCfg({ ...lbCfg, prizes: { ...(lbCfg.prizes || {}), third: Number(e.target.value) } })
                      }
                      className="w-full rounded-lg border border-orange-300 bg-white px-3 py-2 text-sm font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">উপরের মাসিক স্যালারি / বোনাস নোটিশ</label>
                  <textarea
                    rows={3}
                    value={lbCfg.notice || ""}
                    onChange={(e) => setLbCfg({ ...lbCfg, notice: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveSection("leaderboard", lbCfg)}
                  className="px-5 py-2.5 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white text-sm font-bold cursor-pointer"
                >
                  লিডারবোর্ড সেভ করুন
                </button>
              </div>
            )}

            {/* 4. টার্গেট বোনাস কন্ট্রোল */}
            {tab === "target" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">টার্গেট ভেরিফাইড রেফার সংখ্যা</label>
                    <input type="number" value={targetCfg.goal} onChange={(e) => setTargetCfg({ ...targetCfg, goal: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">বোনাস টাকা (৳)</label>
                    <input type="number" value={targetCfg.bonus} onChange={(e) => setTargetCfg({ ...targetCfg, bonus: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">সময়সীমা (দিন)</label>
                    <input type="number" value={targetCfg.durationDays} onChange={(e) => setTargetCfg({ ...targetCfg, durationDays: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                </div>
                <button type="button" disabled={saving} onClick={() => saveSection("targetBonus", targetCfg)} className="px-5 py-2.5 rounded-xl bg-[#1e40af] text-white text-sm font-bold cursor-pointer">
                  টার্গেট বোনাস সেভ করুন
                </button>
              </div>
            )}

            {/* 5. গিফট কোড কন্ট্রোল */}
            {tab === "gift" && (
              <div className="space-y-4">
                <form onSubmit={createGift} className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">গিফট কোড</label>
                    <input type="text" required value={newGift.code} onChange={(e) => setNewGift({ ...newGift, code: e.target.value.toUpperCase() })} placeholder="BONUS50" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono uppercase" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">টাকা (৳)</label>
                    <input type="number" required step="0.5" value={newGift.amount} onChange={(e) => setNewGift({ ...newGift, amount: e.target.value })} placeholder="50" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">সর্বোচ্চ কতজন পাবে</label>
                    <input type="number" required value={newGift.maxUses} onChange={(e) => setNewGift({ ...newGift, maxUses: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <button type="submit" className="py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm cursor-pointer">
                    + কোড তৈরি করুন
                  </button>
                </form>

                <div className="space-y-2">
                  {giftCodes.map((g) => (
                    <div key={g._id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-extrabold text-slate-900 text-base">{g.code}</span>
                        <span className="ml-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">৳{g.amount}</span>
                        <span className="ml-2 text-xs text-slate-500">ব্যবহৃত: {g.usedCount || 0} / {g.maxUses}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleGift(g._id, !g.active)} className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${g.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          {g.active ? "চালু আছে" : "বন্ধ"}
                        </button>
                        <button onClick={() => deleteGift(g._id)} className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer">
                          মুছুন
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. অঙ্ক করুন (Math) কন্ট্রোল */}
            {tab === "math" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">আনলক শর্ত (প্ল্যাটফর্ম)</label>
                    <select value={mathCfg.reqPlatform} onChange={(e) => setMathCfg({ ...mathCfg, reqPlatform: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                      <option value="gmail">Approved Gmail</option>
                      <option value="facebook">Approved Facebook</option>
                      <option value="instagram">Approved Instagram</option>
                      <option value="none">কোনো শর্ত নেই</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">কতটি Approved লাগবে</label>
                    <input type="number" value={mathCfg.reqCount} onChange={(e) => setMathCfg({ ...mathCfg, reqCount: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">ডিফল্ট পুরস্কার (৳)</label>
                    <input type="number" step="0.5" value={mathCfg.rewardPerTask} onChange={(e) => setMathCfg({ ...mathCfg, rewardPerTask: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <button type="button" onClick={() => saveSection("mathQuiz", mathCfg)} className="py-2 rounded-xl bg-[#1e40af] text-white font-bold text-sm cursor-pointer">
                    শর্ত সেভ করুন
                  </button>
                </div>

                <form onSubmit={addMathQ} className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">নতুন অঙ্ক / প্রশ্ন</label>
                    <input type="text" required value={newMath.question} onChange={(e) => setNewMath({ ...newMath, question: e.target.value })} placeholder="যেমন: 45 + 55 = ?" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">সঠিক উত্তর</label>
                    <input type="text" required value={newMath.answer} onChange={(e) => setNewMath({ ...newMath, answer: e.target.value })} placeholder="100" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <button type="submit" className="py-2 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer">
                    + অঙ্ক যোগ করুন
                  </button>
                </form>

                <div className="space-y-2">
                  {(mathCfg.questions || []).map((q) => (
                    <div key={q.id} className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between text-sm">
                      <div>
                        <b>{q.question}</b> → উত্তর: <span className="text-emerald-700 font-bold">{q.answer}</span> (৳{q.reward})
                      </div>
                      <button onClick={() => removeMathQ(q.id)} className="text-xs font-bold text-rose-600 cursor-pointer">মুছুন</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. কুইজ জব কন্ট্রোল */}
            {tab === "quiz" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">সাইকেল (দিন)</label>
                    <input type="number" value={quizCfg.cycleDays} onChange={(e) => setQuizCfg({ ...quizCfg, cycleDays: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">দৈনিক লিমিট</label>
                    <input type="number" value={quizCfg.dailyLimit} onChange={(e) => setQuizCfg({ ...quizCfg, dailyLimit: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">প্রতি কুইজ টাকা (৳)</label>
                    <input type="number" step="0.05" value={quizCfg.rewardPerQuiz} onChange={(e) => setQuizCfg({ ...quizCfg, rewardPerQuiz: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <button type="button" onClick={() => saveSection("quizJob", quizCfg)} className="py-2 rounded-xl bg-[#1e40af] text-white font-bold text-sm cursor-pointer">
                    সেটিংস সেভ করুন
                  </button>
                </div>

                <form onSubmit={addQuizQ} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="text" value={newQuiz.category} onChange={(e) => setNewQuiz({ ...newQuiz, category: e.target.value })} placeholder="ক্যাটাগরি (যেমন: আল-কুরআন)" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    <input type="text" required value={newQuiz.question} onChange={(e) => setNewQuiz({ ...newQuiz, question: e.target.value })} placeholder="প্রশ্ন লিখুন..." className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input type="text" required value={newQuiz.A} onChange={(e) => setNewQuiz({ ...newQuiz, A: e.target.value })} placeholder="অপশন A" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
                    <input type="text" required value={newQuiz.B} onChange={(e) => setNewQuiz({ ...newQuiz, B: e.target.value })} placeholder="অপশন B" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
                    <input type="text" required value={newQuiz.C} onChange={(e) => setNewQuiz({ ...newQuiz, C: e.target.value })} placeholder="অপশন C" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
                    <input type="text" required value={newQuiz.D} onChange={(e) => setNewQuiz({ ...newQuiz, D: e.target.value })} placeholder="অপশন D" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <select value={newQuiz.correct} onChange={(e) => setNewQuiz({ ...newQuiz, correct: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
                      <option value="A">সঠিক উত্তর: A</option>
                      <option value="B">সঠিক উত্তর: B</option>
                      <option value="C">সঠিক উত্তর: C</option>
                      <option value="D">সঠিক উত্তর: D</option>
                    </select>
                    <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">
                      + কুইজ প্রশ্ন যোগ করুন
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {(quizCfg.questions || []).map((q) => (
                    <div key={q.id} className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-emerald-700">[{q.category}]</span> {q.question} — <b className="text-blue-700">উত্তর: {q.correct}</b>
                      </div>
                      <button onClick={() => removeQuizQ(q.id)} className="text-rose-600 font-bold cursor-pointer">মুছুন</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. টাইপিং জব কন্ট্রোল */}
            {tab === "typing" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">সাইকেল (দিন)</label>
                    <input type="number" value={typingCfg.cycleDays} onChange={(e) => setTypingCfg({ ...typingCfg, cycleDays: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">দৈনিক লিমিট</label>
                    <input type="number" value={typingCfg.dailyLimit} onChange={(e) => setTypingCfg({ ...typingCfg, dailyLimit: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">প্রতি অঙ্ক টাকা (৳)</label>
                    <input type="number" step="0.05" value={typingCfg.rewardPerTask} onChange={(e) => setTypingCfg({ ...typingCfg, rewardPerTask: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                </div>
                <button type="button" disabled={saving} onClick={() => saveSection("typingJob", typingCfg)} className="px-5 py-2.5 rounded-xl bg-[#1e40af] text-white text-sm font-bold cursor-pointer">
                  টাইপিং জব সেভ করুন
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}