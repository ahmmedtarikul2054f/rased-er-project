"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TextInput, useToaster } from "@gravity-ui/uikit";
import { Copy, Check, UploadCloud, AlertTriangle, PlayCircle, ArrowLeft } from "lucide-react";
export function ManualVerifyClient({ bkashNumber, fee, guideUrl, }) {
    const router = useRouter();
    const { add } = useToaster();
    const [copied, setCopied] = useState(false);
    const [senderNumber, setSenderNumber] = useState("");
    const [trxId, setTrxId] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const handleCopy = async () => {
        await navigator.clipboard.writeText(bkashNumber);
        setCopied(true);
        add({ name: `bk-cp-${Date.now()}`, title: "কপি হয়েছে", content: bkashNumber, theme: "success" });
        setTimeout(() => setCopied(false), 1800);
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const fd = new FormData();
            fd.append("senderNumber", senderNumber);
            fd.append("trxId", trxId);
            if (file)
                fd.append("screenshot", file);
            const res = await fetch("/api/activation/manual", { method: "POST", body: fd });
            const data = await res.json();
            if (!res.ok) {
                add({ name: `mv-err-${Date.now()}`, title: "ত্রুটি", content: data.error, theme: "danger" });
            }
            else {
                add({
                    name: `mv-ok-${Date.now()}`,
                    title: "জমা হয়েছে",
                    content: data.message,
                    theme: "success",
                });
                router.push("/dashboard");
            }
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="max-w-md mx-auto bg-white rounded-2xl shadow-md border border-slate-100 p-5 sm:p-6">
      <div className="text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center mb-2">
          BD
        </div>
        <h1 className="text-lg font-extrabold text-slate-900">অ্যাকাউন্ট অ্যাক্টিভেশন</h1>
        <p className="text-xs font-bold text-[#1e40af] mt-0.5">অ্যাক্টিভেশন ফি: ৳{fee}</p>
      </div>

      {/* Blue Instructions Box */}
      <div className="mt-4 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-slate-700 leading-relaxed">
        <div className="font-bold text-blue-700 mb-1">পেমেন্ট নির্দেশনা:</div>
        নিচের বিকাশ পার্সোনাল নাম্বারে <strong>৳{fee} টাকা Send Money</strong> করুন। এরপর আপনার নাম্বার, TrxID এবং পেমেন্টের স্ক্রিনশট জমা দিন।
        <a href={guideUrl || "https://youtube.com"} target="_blank" rel="noopener noreferrer" className="mt-2.5 w-full bg-[#1e40af] hover:bg-[#1e40af] text-white font-bold py-2 rounded-lg inline-flex items-center justify-center gap-1.5 no-underline">
          <PlayCircle className="w-4 h-4"/>
          অ্যাক্টিভেশন এর নিয়মাবলি দেখুন
        </a>
      </div>

      {/* Copyable bKash Number */}
      <div className="mt-3.5 p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center justify-between gap-2">
        <div className="text-xs sm:text-sm font-extrabold text-slate-800">
          bKash: <span className="text-[#1e40af]">{bkashNumber}</span>
        </div>
        <button type="button" onClick={handleCopy} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1">
          {copied ? <Check className="w-3.5 h-3.5"/> : <Copy className="w-3.5 h-3.5"/>}
          {copied ? "কপি হয়েছে" : "কপি করুন"}
        </button>
      </div>

      {/* Red Warning Box */}
      <div className="mt-3.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-700 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5"/>
        <span>
          <strong>সতর্কতা:</strong> ভুয়া TrxID বা স্ক্রিনশট সাবমিট করলে অ্যাকাউন্ট স্থায়ীভাবে ব্যান হতে পারে।
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <TextInput size="l" value={senderNumber} onUpdate={setSenderNumber} placeholder="আপনার পেমেন্ট নাম্বার (যেমন: 01XXXXXXXXX)"/>
        <TextInput size="l" value={trxId} onUpdate={setTrxId} placeholder="বিকাশ TrxID (যেমন: 8G... বা 9H...)"/>

        <label className="block border-2 border-dashed border-slate-200 hover:border-[#1e40af] rounded-xl p-4 text-center cursor-pointer transition-colors">
          <UploadCloud className="w-7 h-7 mx-auto text-slate-400 mb-1"/>
          <div className="text-xs font-semibold text-slate-600">
            {file ? file.name : "স্ক্রিনশট আপলোড করুন (JPG, PNG, WEBP)"}
          </div>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)}/>
        </label>

        <button type="submit" disabled={loading} className="w-full bg-[#1e40af] hover:bg-[#1e40af] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition-colors">
          {loading ? "সাবমিট হচ্ছে..." : "নিশ্চিত করুন"}
        </button>
      </form>

      <div className="mt-4 text-center">
        <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 no-underline">
          <ArrowLeft className="w-3.5 h-3.5"/>
          ড্যাশবোর্ডে ফিরে যান
        </Link>
      </div>
    </div>);
}
