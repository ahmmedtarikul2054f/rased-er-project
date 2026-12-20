"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LockOpen,
  ChevronRight,
  Zap,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export function ActivateClient({ fee, isActive, activations = [] }) {
  const [showMethods, setShowMethods] = useState(false);
  const latest = activations[0] || null;
  const isPending = !isActive && latest?.status === "pending";
  const isRejected = !isActive && latest?.status === "rejected";

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f6f9]">
      <header className="bg-[#1e40af] text-white py-3.5 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-center gap-2 px-4">
          <div className="w-7 h-7 rounded-md bg-white text-[#1e40af] font-extrabold text-xs flex items-center justify-center">
            BD
          </div>
          <span className="font-bold text-base">Bangladesh Top Work</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-md border border-slate-100 p-6 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
            <LockOpen className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Unlock Account</h1>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            আপনার অ্যাকাউন্টটি সম্পূর্ণভাবে আনলক ও ভেরিফাই করতে এককালীন অ্যাক্টিভেশন ফি প্রদান করুন।
          </p>

          <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              ONE-TIME FEE
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
              ৳{Number(fee || 0).toFixed(2)}
            </div>
          </div>

          {isActive ? (
            <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1.5">
              <div className="flex items-center justify-center gap-1.5 font-extrabold text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#1e40af]" />
                <span>অ্যাক্টিভেশন এপ্রুভ হয়েছে!</span>
              </div>
              <p className="text-emerald-700">আপনার অ্যাকাউন্টটি এখন সম্পূর্ণ একটিভ আছে।</p>
              {latest?.trxId && (
                <p className="text-[11px] text-emerald-700 font-semibold">
                  TrxID: {latest.trxId} | অ্যামাউন্ট: ৳{latest.amount}
                </p>
              )}
            </div>
          ) : (
            <>
              {isPending && (
                <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-extrabold text-amber-800">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>আপনার পেমেন্ট রিকোয়েস্ট পেন্ডিং আছে</span>
                  </div>
                  <p className="text-amber-700">
                    নাম্বার: <strong>{latest.senderNumber}</strong> | TrxID: <strong>{latest.trxId}</strong>
                  </p>
                  <p className="text-[11px] text-amber-700">
                    এডমিন আপনার পেমেন্ট যাচাই করে শীঘ্রই অ্যাকাউন্ট একটিভ করে দেবেন।
                  </p>
                </div>
              )}

              {isRejected && (
                <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-left text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-extrabold text-rose-800">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>আপনার অ্যাক্টিভেশন রিকোয়েস্ট বাতিল হয়েছে</span>
                  </div>
                  <p className="text-rose-700">
                    নাম্বার: <strong>{latest.senderNumber}</strong> | TrxID: <strong>{latest.trxId}</strong>
                  </p>
                  {latest.adminNote && (
                    <p className="text-rose-800 font-semibold bg-white/80 rounded-lg px-2.5 py-1.5 mt-1">
                      কারণ: {latest.adminNote}
                    </p>
                  )}
                  <p className="text-[11px] text-rose-700">
                    সঠিক তথ্য দিয়ে নিচের বাটন থেকে আবার পেমেন্ট সাবমিট করুন।
                  </p>
                </div>
              )}

              {!isPending &&
                (!showMethods ? (
                  <button
                    type="button"
                    onClick={() => setShowMethods(true)}
                    className="mt-5 w-full bg-[#4f46e5] hover:bg-[#4338ca] text-white font-bold text-sm py-3 rounded-xl inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>{isRejected ? "আবার পেমেন্ট সাবমিট করুন" : "Activate Now"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="mt-5 space-y-2.5 text-left">
                    <div className="text-xs font-bold text-slate-600 text-center mb-2">
                      পেমেন্ট মেথড বেছে নিন
                    </div>

                    <Link
                      href="/checkout/nagad"
                      className="flex items-center justify-between p-3 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-50 transition-colors no-underline"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center">
                          <Zap className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">নগদ অটো পেমেন্ট</div>
                          <div className="text-[11px] text-slate-500">ইনস্ট্যান্ট অটোমেটিক পেমেন্ট সফল</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>

                    <Link
                      href="/manual-verify"
                      className="flex items-center justify-between p-3 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50 transition-colors no-underline"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-[#1e40af] text-white flex items-center justify-center">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">বিকাশ ম্যানুয়াল ভেরিফাই</div>
                          <div className="text-[11px] text-slate-500">সেন্ড মানি করে TrxID সাবমিট দিন</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  </div>
                ))}
            </>
          )}

          {activations.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100 text-left space-y-2">
              <div className="text-[11px] font-bold text-slate-500 uppercase">আপনার পেমেন্ট হিস্ট্রি</div>
              {activations.map((a) => (
                <div
                  key={a.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-slate-800">
                      ৳{a.amount} — {a.trxId}
                    </div>
                    <div className="text-slate-500">{a.senderNumber}</div>
                    {a.status === "rejected" && a.adminNote && (
                      <div className="text-rose-600 font-medium mt-0.5">কারণ: {a.adminNote}</div>
                    )}
                  </div>
                  <span
                    className={
                      a.status === "approved"
                        ? "px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold"
                        : a.status === "rejected"
                        ? "px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold"
                        : "px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold"
                    }
                  >
                    {a.status === "approved" ? "এপ্রুভড" : a.status === "rejected" ? "বাতিল" : "পেন্ডিং"}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4">
            <Link href="/dashboard" className="text-xs text-slate-500 hover:underline no-underline">
              ← ড্যাশবোর্ডে ফিরে যান
            </Link>
          </div>
        </div>

        <p className="mt-5 text-[11px] text-slate-400">
          Developed by <span className="text-[#1e40af] font-semibold">Fahim Ahmmed</span>
        </p>
      </div>
    </div>
  );
}
