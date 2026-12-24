"use client";

import { useEffect, useState } from "react";

export default function GlobalError({ error, reset }) {
  const [retrying, setRetrying] = useState(true);

  useEffect(() => {
    const key = "btw_auto_retry_ts";
    const last = Number(sessionStorage.getItem(key) || "0");
    const now = Date.now();
    // Auto-retry once silently if not retried in the last 10 seconds
    if (now - last > 10000) {
      sessionStorage.setItem(key, String(now));
      const t = setTimeout(() => {
        reset();
      }, 400);
      return () => clearTimeout(t);
    } else {
      setRetrying(false);
    }
  }, [error, reset]);

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-gradient-to-b from-[#dde4ff] via-[#eceeff] to-[#f3e8ff]">
      <div className="w-full max-w-sm rounded-3xl bg-white/95 border border-indigo-100 shadow-xl p-6 text-center">
        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl font-bold">
          {retrying ? "⟳" : "!"}
        </div>
        <h2 className="text-lg font-bold text-slate-900 mb-1.5">
          {retrying ? "পুনরায় কানেক্ট হচ্ছে..." : "নেটওয়ার্ক সাময়িকভাবে বিচ্ছিন্ন হয়েছে"}
        </h2>
        <p className="text-sm text-slate-600 mb-5">
          {retrying
            ? "অনুগ্রহ করে ১ সেকেন্ড অপেক্ষা করুন।"
            : "সার্ভার কানেকশন রিসেট হয়েছে। নিচের বাটনে ক্লিক করে আবার চেষ্টা করুন।"}
        </p>
        <button
          onClick={() => {
            setRetrying(true);
            window.location.reload();
          }}
          className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[#1e1b4b] via-[#1e40af] to-[#2563eb] shadow-md active:scale-95 transition"
        >
          আবার চেষ্টা করুন
        </button>
      </div>
    </div>
  );
}