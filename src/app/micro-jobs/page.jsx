"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function MicroJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [myProofs, setMyProofs] = useState([]);
  const [tab, setTab] = useState("jobs");
  const [selectedJob, setSelectedJob] = useState(null);
  const [proofText, setProofText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/features?type=micro_jobs");
      const data = await res.json();
      setJobs(data.jobs || []);
      setMyProofs(data.myProofs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_micro_job", jobId: selectedJob._id, proofText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "error", text: data.error });
      } else {
        setMsg({ type: "success", text: data.message });
        setSelectedJob(null);
        setProofText("");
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
        <h1 className="font-extrabold text-sm sm:text-base">মাইক্রোজব (Available Jobs)</h1>
        <Link href="/job-post" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          + জব পোস্ট
        </Link>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTab("jobs")}
            className={`py-2.5 rounded-xl font-bold text-sm border cursor-pointer ${
              tab === "jobs" ? "bg-[#1e40af] text-white border-[#1e40af]" : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            📋 চালু কাজসমূহ ({jobs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("history")}
            className={`py-2.5 rounded-xl font-bold text-sm border cursor-pointer ${
              tab === "history" ? "bg-[#1e40af] text-white border-[#1e40af]" : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            🕒 আমার জমা দেওয়া ({myProofs.length})
          </button>
        </div>

        {msg.text && (
          <div className={`rounded-xl px-4 py-3 text-sm font-semibold border ${msg.type === "error" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
            {msg.text}
          </div>
        )}

        {tab === "jobs" ? (
          loading ? (
            <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">বর্তমানে কোনো চালু মাইক্রোজব নেই।</div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => (
                <div key={job._id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">{job.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 whitespace-pre-line">{job.description}</p>
                    </div>
                    <span className="shrink-0 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-black text-sm">
                      ৳{job.rewardPerTask}
                    </span>
                  </div>

                  {job.image && (
                    <img src={job.image} alt={job.title} className="w-full max-h-48 object-cover rounded-xl border border-slate-100" />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                        বাকি: {Math.max(0, job.quantity - (job.completedCount || 0))} / {job.quantity}
                      </span>
                      <a href={job.jobLink} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold">
                        🔗 কাজের লিংক
                      </a>
                      {job.videoLink && (
                        <a href={job.videoLink} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold">
                          ▶ ভিডিও গাইড
                        </a>
                      )}
                    </div>

                    {job.alreadySubmitted ? (
                      <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold">জমা দেওয়া হয়েছে ✓</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="px-4 py-2 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white text-xs font-bold cursor-pointer"
                      >
                        প্রুফ জমা দিন →
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-2.5">
            {myProofs.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">এখনো কোনো প্রুফ জমা দেননি।</div>
            ) : (
              myProofs.map((p) => (
                <div key={p._id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{p.jobTitle}</div>
                    <div className="text-xs text-slate-500 mt-0.5">আয়: ৳{p.reward} • প্রুফ: {p.proofText}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.status === "approved" ? "bg-emerald-50 text-emerald-700" : p.status === "rejected" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>
                    {p.status === "approved" ? "অ্যাপ্রুভড" : p.status === "rejected" ? "রিজেক্টেড" : "পেন্ডিং"}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {selectedJob && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitProof} className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">কাজের প্রুফ জমা দিন</h3>
              <button type="button" onClick={() => setSelectedJob(null)} className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer">✕</button>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
              <div className="font-bold text-slate-900">{selectedJob.title}</div>
              <div className="mt-1">আয়: <span className="font-bold text-emerald-700">৳{selectedJob.rewardPerTask}</span></div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">কাজের প্রমাণ (ইউজারনেম / লিংক / বিবরণ)</label>
              <textarea
                rows={4}
                required
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder="আপনার কাজের প্রমাণ এখানে লিখুন..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#2563eb]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-[#1e40af] hover:bg-[#1e3a8a] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? "জমা হচ্ছে..." : "প্রুফ সাবমিট করুন"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}