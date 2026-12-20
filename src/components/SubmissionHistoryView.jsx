"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Label, Loader } from "@gravity-ui/uikit";
import { ArrowLeft, Inbox } from "lucide-react";
export function SubmissionHistoryView({ platform, title, backHref, }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        fetch(`/api/submissions?platform=${platform}`)
            .then((r) => r.json())
            .then((d) => setItems(d.items || []))
            .finally(() => setLoading(false));
    }, [platform]);
    return (<div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline no-underline">
          <ArrowLeft className="w-4 h-4"/>
          Back
        </Link>
        <h1 className="text-sm sm:text-base font-bold text-slate-800">{title}</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-3 bg-slate-50 border-b border-slate-100 px-4 py-3 text-xs font-bold text-slate-600">
          <div>ID Details</div>
          <div className="text-center">Status</div>
          <div className="text-right">Rate</div>
        </div>

        {loading ? (<div className="py-12 flex justify-center">
            <Loader size="m"/>
          </div>) : items.length === 0 ? (<div className="py-12 text-center text-slate-400">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-60"/>
            <div className="text-sm font-medium">কোনো তথ্য পাওয়া যায়নি</div>
          </div>) : (<div className="divide-y divide-slate-100">
            {items.map((item) => {
                const displayAmount = item.status === "rejected"
                    ? 0
                    : item.status === "approved"
                        ? Number(item.approvedAmount ?? item.rate)
                        : Number(item.rate);
                return (<div key={item.id} className="grid grid-cols-3 items-center px-4 py-3 text-xs sm:text-sm">
                  <div className="font-medium text-slate-800 truncate pr-2">{item.identifier}</div>
                  <div className="text-center">
                    <Label size="xs" theme={item.status === "approved"
                        ? "success"
                        : item.status === "rejected"
                            ? "danger"
                            : "warning"}>
                      {item.status === "approved"
                        ? "Approved"
                        : item.status === "rejected"
                            ? "Rejected"
                            : "Pending"}
                    </Label>
                  </div>
                  <div className={`text-right font-bold ${item.status === "rejected" ? "text-rose-500 line-through" : "text-emerald-700"}`}>
                    ৳{displayAmount.toFixed(2)}
                  </div>
                </div>);
            })}
          </div>)}
      </div>
    </div>);
}
