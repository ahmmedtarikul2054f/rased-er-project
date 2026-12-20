"use client";

function getMethodStyle(method) {
  const m = String(method || "").toLowerCase();
  if (m.includes("bkash") || m.includes("বিকাশ")) {
    return {
      label: "বিকাশ (bKash)",
      cardCls: "bg-gradient-to-br from-pink-600 to-rose-600 text-white",
      subCls: "text-pink-100",
    };
  }
  if (m.includes("nagad") || m.includes("নগদ")) {
    return {
      label: "নগদ (Nagad)",
      cardCls: "bg-gradient-to-br from-orange-500 to-red-500 text-white",
      subCls: "text-orange-100",
    };
  }
  if (m.includes("rocket") || m.includes("রকেট")) {
    return {
      label: "রকেট (Rocket)",
      cardCls: "bg-gradient-to-br from-purple-700 to-fuchsia-700 text-white",
      subCls: "text-purple-100",
    };
  }
  if (m.includes("recharge") || m.includes("রিচার্জ")) {
    return {
      label: "মোবাইল রিচার্জ",
      cardCls: "bg-gradient-to-br from-blue-600 to-indigo-600 text-white",
      subCls: "text-blue-100",
    };
  }
  return {
    label: method || "পেমেন্ট",
    cardCls: "bg-gradient-to-br from-slate-800 to-slate-900 text-white",
    subCls: "text-slate-300",
  };
}

export default function WithdrawDetailsCard({ item }) {
  if (!item) return null;

  const methodInfo = getMethodStyle(item.method);
  const amount = Number(item.amount || 0);
  const charge = Number(item.charge || 0);
  const netAmount =
    item.netAmount !== undefined && item.netAmount !== null
      ? Number(item.netAmount)
      : Math.max(0, amount - charge);

  const status = String(item.status || "pending").toLowerCase();
  const statusBadge =
    status === "completed" || status === "approved" || status === "paid"
      ? { text: "কমপ্লিট", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" }
      : status === "rejected" || status === "cancelled" || status === "canceled"
      ? { text: "বাতিল (ফেরত)", cls: "bg-rose-50 text-rose-700 border-rose-200" }
      : { text: "পেন্ডিং", cls: "bg-amber-50 text-amber-700 border-amber-200" };

  const formattedDate = item.createdAt
    ? new Date(item.createdAt).toLocaleString("bn-BD", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "";

  const userCode = item.userNumericId || item.userShortId || "";
  const accountNumber = item.accountNumber || item.number || item.phone || "—";

  return (
    <div className="flex-1 min-w-0 space-y-2">
      {/* ইউজার, স্ট্যাটাস ও সময় */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-slate-900">
            {item.userName || "ইউজার"}
            {userCode ? (
              <span className="text-slate-500 font-semibold"> (#{userCode})</span>
            ) : null}
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadge.cls}`}
          >
            {statusBadge.text}
          </span>
        </div>
        {formattedDate && (
          <span className="text-[11px] text-slate-400">{formattedDate}</span>
        )}
      </div>

      {/* মোবাইলে ২+১ গ্রিড, ডেস্কটপে ৩ কলাম — মিডিয়াম ও পরিষ্কার */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <div className={`rounded-xl px-3 py-2 ${methodInfo.cardCls}`}>
          <div className={`text-[10px] font-semibold ${methodInfo.subCls}`}>মেথড</div>
          <div className="text-sm sm:text-[15px] font-extrabold leading-tight">
            {methodInfo.label}
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 sm:order-3">
          <div className="text-[10px] font-semibold text-emerald-700">পাঠাতে হবে</div>
          <div className="font-black text-emerald-700 text-base sm:text-lg leading-tight">
            ৳{netAmount}
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 sm:order-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
          <div className="text-[10px] font-semibold text-slate-500">নাম্বার</div>
          <div className="font-mono font-bold text-slate-900 text-sm sm:text-[15px] tracking-wide select-all leading-tight">
            {accountNumber}
          </div>
        </div>
      </div>
    </div>
  );
}