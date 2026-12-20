"use client";
import React, { useEffect, useState } from "react";
import { Progress, Loader, useToaster } from "@gravity-ui/uikit";
import { Gift, Lock, CheckCircle2 } from "lucide-react";
export function TargetBonusClient() {
    const { add } = useToaster();
    const [data, setData] = useState(null);
    const [claiming, setClaiming] = useState(false);
    const load = () => {
        fetch("/api/target-bonus")
            .then((r) => r.json())
            .then(setData);
    };
    useEffect(() => {
        load();
    }, []);
    const handleClaim = async () => {
        setClaiming(true);
        try {
            const res = await fetch("/api/target-bonus", { method: "POST" });
            const d = await res.json();
            if (!res.ok) {
                add({ name: `tb-err-${Date.now()}`, title: "ত্রুটি", content: d.error, theme: "danger" });
            }
            else {
                add({ name: `tb-ok-${Date.now()}`, title: "বোনাস সফল!", content: d.message, theme: "success" });
                load();
            }
        }
        finally {
            setClaiming(false);
        }
    };
    if (!data) {
        return (<div className="py-16 flex justify-center">
        <Loader size="l"/>
      </div>);
    }
    const pct = Math.min(100, Math.round((data.verifiedCount / Math.max(1, data.goal)) * 100));
    return (<div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8 text-center">
      <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mb-3">
        <Gift className="w-6 h-6"/>
      </div>
      <h1 className="text-xl font-extrabold text-slate-900">Referral Target Bonus</h1>
      <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
        {data.goal}টি Verified Referral complete করলেই পাচ্ছেন ৳{data.bonusAmount} টাকা বোনাস!
      </p>

      <div className="mt-6 text-left">
        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
          <span className="text-slate-600">Progress: {pct}%</span>
          <span className="text-indigo-600">
            {data.verifiedCount}/{data.goal}
          </span>
        </div>
        <Progress value={pct} theme={pct >= 100 ? "success" : "info"} size="m"/>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
          <div className="text-[10px] font-bold uppercase text-slate-400">BONUS</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1">৳{data.bonusAmount}</div>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
          <div className="text-[10px] font-bold uppercase text-slate-400">GOAL</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1">{data.goal} Verified</div>
        </div>
      </div>

      <button type="button" disabled={!data.eligible || claiming} onClick={handleClaim} className={`mt-6 w-full py-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors ${data.claimed
            ? "bg-emerald-100 text-emerald-700 cursor-default"
            : data.eligible
                ? "bg-[#1e40af] hover:bg-[#1e40af] text-white"
                : "bg-slate-200 text-slate-500 cursor-not-allowed"}`}>
        {data.claimed ? (<>
            <CheckCircle2 className="w-4 h-4"/>
            BONUS CLAIMED
          </>) : data.eligible ? (claiming ? "CLAIMING..." : "CLAIM BONUS NOW") : (<>
            <Lock className="w-4 h-4"/>
            CLAIM BONUS (LOCKED)
          </>)}
      </button>
    </div>);
}
