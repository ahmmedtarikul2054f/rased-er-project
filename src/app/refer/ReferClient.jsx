"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useToaster } from "@gravity-ui/uikit";
import { Users, Wallet, Gift, Copy, Check, Info, ArrowLeft } from "lucide-react";
export function ReferClient({ referralCode, referralBonus }) {
    const { add } = useToaster();
    const [stats, setStats] = useState({ totalRefer: 0, refIncome: 0 });
    const [copied, setCopied] = useState(false);
    const [origin, setOrigin] = useState("");
    useEffect(() => {
        setOrigin(window.location.origin);
        fetch("/api/refer")
            .then((r) => r.json())
            .then((d) => setStats({ totalRefer: d.totalRefer || 0, refIncome: d.refIncome || 0 }));
    }, []);
    const referUrl = `${origin || "https://bdtopwork.com"}/register?ref=${referralCode}`;
    const handleCopy = async () => {
        await navigator.clipboard.writeText(referUrl);
        setCopied(true);
        add({ name: `ref-cp-${Date.now()}`, title: "লিঙ্ক কপি হয়েছে!", content: referUrl, theme: "success" });
        setTimeout(() => setCopied(false), 1800);
    };
    return (<div className="max-w-2xl mx-auto space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 text-center">
          <Users className="w-6 h-6 mx-auto text-indigo-600 mb-1"/>
          <div className="text-xl font-extrabold text-slate-900">{stats.totalRefer}</div>
          <div className="text-xs text-slate-500">Total Refer</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 text-center">
          <Wallet className="w-6 h-6 mx-auto text-blue-600 mb-1"/>
          <div className="text-xl font-extrabold text-slate-900">৳{stats.refIncome.toFixed(2)}</div>
          <div className="text-xs text-slate-500">Ref Income</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-center">
        <Gift className="w-10 h-10 mx-auto text-amber-500 mb-2"/>
        <h1 className="text-lg font-extrabold text-slate-900">আপনার বন্ধুকে শেয়ার করুন</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          প্রতিটি ভেরিফাইড রেফারে পাবেন <strong className="text-indigo-600">৳{referralBonus} টাকা</strong> বোনাস!
        </p>

        <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-700 break-all">
          {referUrl}
        </div>

        <button type="button" onClick={handleCopy} className="mt-3.5 w-full bg-[#4f46e5] hover:bg-[#4338ca] text-white font-bold text-sm py-3 rounded-xl inline-flex items-center justify-center gap-2 transition-colors">
          {copied ? <Check className="w-4 h-4"/> : <Copy className="w-4 h-4"/>}
          {copied ? "লিঙ্ক কপি হয়েছে" : "লিঙ্ক কপি করুন"}
        </button>

        <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-100 text-[11px] text-blue-700 flex items-center justify-center gap-1.5">
          <Info className="w-4 h-4 shrink-0"/>
          <span>আপনার রেফারেল লিঙ্ক দিয়ে বন্ধু অ্যাকাউন্ট তৈরি করে একটিভ করলেই বোনাস অটোমেটিক যুক্ত হবে।</span>
        </div>

        <div className="mt-4">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 no-underline">
            <ArrowLeft className="w-3.5 h-3.5"/>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>);
}
