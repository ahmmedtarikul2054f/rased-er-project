"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TextInput, useToaster } from "@gravity-ui/uikit";
import { ArrowLeft, X, Smartphone } from "lucide-react";
export default function NagadCheckoutPage() {
    const router = useRouter();
    const { add } = useToaster();
    const [selected, setSelected] = useState(false);
    const [senderNumber, setSenderNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const handlePay = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/activation/nagad", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ senderNumber }),
            });
            const data = await res.json();
            if (!res.ok) {
                add({ name: `ngd-err-${Date.now()}`, title: "ত্রুটি", content: data.error, theme: "danger" });
            }
            else {
                add({
                    name: `ngd-ok-${Date.now()}`,
                    title: "পেমেন্ট সম্পন্ন",
                    content: data.message,
                    theme: "success",
                });
                router.push("/dashboard");
                router.refresh();
            }
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="min-h-screen bg-[#f3f6f9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <Link href="/activate-account" className="text-slate-500 hover:text-slate-800">
            <ArrowLeft className="w-5 h-5"/>
          </Link>
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            CHECKOUT
          </span>
          <Link href="/activate-account" className="text-red-500 hover:text-red-700">
            <X className="w-5 h-5"/>
          </Link>
        </div>

        <div className="p-5">
          <div className="bg-blue-50/70 rounded-xl p-4 flex items-center gap-3 border border-blue-100">
            <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
              BD
            </div>
            <div>
              <div className="font-extrabold text-sm text-slate-900">BD TOP WORK</div>
              <div className="text-[11px] text-slate-500">Account Activation Checkout</div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className="bg-blue-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full">
              Mobile Banking
            </span>
          </div>

          <button type="button" onClick={() => setSelected(true)} className={`mt-4 w-full p-4 rounded-xl border-2 text-center transition-all ${selected ? "border-orange-500 bg-orange-50/40" : "border-slate-200 hover:border-orange-300"}`}>
            <Smartphone className="w-7 h-7 mx-auto text-orange-600 mb-1"/>
            <div className="font-extrabold text-base text-orange-600">নগদ (Nagad)</div>
            <div className="text-[11px] text-slate-500">ক্লিক করে পেমেন্ট নিশ্চিত করুন</div>
          </button>

          {selected && (<div className="mt-4 space-y-3">
              <TextInput size="l" value={senderNumber} onUpdate={setSenderNumber} placeholder="আপনার নগদ নাম্বার (01XXXXXXXXX)"/>
              <button type="button" disabled={loading} onClick={handlePay} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm py-3 rounded-xl">
                {loading ? "প্রসেসিং..." : "পেমেন্ট সম্পন্ন করুন (৳50.00)"}
              </button>
            </div>)}
        </div>

        <div className="bg-blue-600 text-white px-5 py-3.5 flex items-center justify-between text-xs font-bold">
          <span>PAYABLE AMOUNT</span>
          <span className="text-base">৳50.00</span>
        </div>
      </div>
    </div>);
}
