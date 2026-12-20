"use client";
import React, { useEffect, useState } from "react";
import { Modal, TextInput, Label, Loader, useToaster } from "@gravity-ui/uikit";
import { Briefcase, ExternalLink, Coins, X } from "lucide-react";
export function MicrojobClient() {
    const { add } = useToaster();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeJob, setActiveJob] = useState(null);
    const [proofText, setProofText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const loadJobs = () => {
        fetch("/api/microjobs")
            .then((r) => r.json())
            .then((d) => setJobs(d.jobs || []))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        loadJobs();
    }, []);
    const handleSubmitProof = async (e) => {
        e.preventDefault();
        if (!activeJob)
            return;
        setSubmitting(true);
        try {
            const res = await fetch("/api/microjobs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jobId: activeJob.id, proofText }),
            });
            const d = await res.json();
            if (!res.ok) {
                add({ name: `mj-err-${Date.now()}`, title: "ত্রুটি", content: d.error, theme: "danger" });
            }
            else {
                add({ name: `mj-ok-${Date.now()}`, title: "জমা হয়েছে!", content: d.message, theme: "success" });
                setActiveJob(null);
                setProofText("");
                loadJobs();
            }
        }
        finally {
            setSubmitting(false);
        }
    };
    return (<div className="space-y-4">
      {/* Orange Gradient Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#ff512f] to-[#f09819] text-white p-5 sm:p-6 text-center shadow-md">
        <span className="inline-block bg-white/20 text-white text-[11px] font-bold px-3 py-0.5 rounded-full mb-2">
          মাইক্রোজব • আনলিমিটেড আয়
        </span>
        <h1 className="text-lg sm:text-xl font-extrabold">ছোট ছোট কাজ করুন, তাৎক্ষণিক আয় করুন</h1>
        <p className="text-xs text-orange-100 mt-1">
          ইউটিউব সাবস্ক্রাইব, টেলিগ্রাম জয়েন, ফেসবুক পেজ ফলো করে সহজেই আয় করুন।
        </p>
      </div>

      {/* Jobs Grid */}
      {loading ? (<div className="py-12 flex justify-center">
          <Loader size="m"/>
        </div>) : jobs.length === 0 ? (<div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500 border border-slate-100">
          বর্তমানে কোনো মাইক্রোজব নেই।
        </div>) : (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => (<div key={job.id} onClick={() => !job.submissionStatus && setActiveJob(job)} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer flex flex-col">
              <div className="h-28 bg-gradient-to-br from-slate-800 to-slate-700 p-3 flex flex-col justify-between relative">
                <div className="flex items-center justify-between">
                  <span className="bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                    কাজ অ্যাভেলেবল
                  </span>
                  <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {job.category}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <Briefcase className="w-5 h-5 text-amber-300"/>
                  <span className="text-xs font-bold line-clamp-1">{job.title}</span>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <h3 className="text-sm font-bold text-slate-800">{job.title}</h3>
                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
                    <Coins className="w-4 h-4"/>৳ {job.reward.toFixed(2)} টাকা
                  </span>
                  {job.submissionStatus ? (<Label size="xs" theme={job.submissionStatus === "approved" ? "success" : "warning"}>
                      {job.submissionStatus}
                    </Label>) : (<span className="text-xs font-bold text-[#1e40af]">কাজ করুন →</span>)}
                </div>
              </div>
            </div>))}
        </div>)}

      {/* Task Proof Submission Modal */}
      <Modal open={Boolean(activeJob)} onClose={() => setActiveJob(null)}>
        {activeJob && (<div className="w-[380px] max-w-[92vw] p-5 bg-white rounded-2xl relative">
            <button type="button" onClick={() => setActiveJob(null)} className="absolute top-3 right-3 text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4"/>
            </button>
            <h2 className="text-base font-extrabold text-slate-900 pr-6">{activeJob.title}</h2>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">{activeJob.description}</p>

            {activeJob.targetUrl && (<a href={activeJob.targetUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline no-underline">
                <ExternalLink className="w-3.5 h-3.5"/>
                কাজের লিঙ্ক ওপেন করুন
              </a>)}

            <form onSubmit={handleSubmitProof} className="mt-4 space-y-3">
              <TextInput size="l" value={proofText} onUpdate={setProofText} placeholder="আপনার প্রুফ লিখুন (যেমন: ইউজারনেম / চ্যানেল নাম)"/>
              <button type="submit" disabled={submitting} className="w-full bg-[#1e40af] hover:bg-[#1e40af] text-white font-bold text-sm py-2.5 rounded-xl">
                {submitting ? "জমা হচ্ছে..." : `প্রুফ সাবমিট করুন (৳${activeJob.reward.toFixed(2)})`}
              </button>
            </form>
          </div>)}
      </Modal>
    </div>);
}
