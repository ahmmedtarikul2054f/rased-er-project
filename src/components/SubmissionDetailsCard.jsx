"use client";

const PLATFORM_LABELS = {
  facebook: {
    id: "আইডি",
    password: "পাসওয়ার্ড",
    extra: "Cookies",
  },
  gmail: {
    id: "জিমেইল",
    password: "পাসওয়ার্ড",
    extra: "Recovery Mail",
  },
  instagram: {
    id: "আইডি / ইউজারনেম",
    password: "পাসওয়ার্ড",
    extra: "2FA / Email",
  },
};

const IGNORE_KEYS = new Set([
  "_id",
  "id",
  "userId",
  "userNumericId",
  "userName",
  "userEmail",
  "userPhone",
  "userShortId",
  "user",
  "platform",
  "status",
  "rate",
  "amount",
  "payout",
  "earned",
  "approvedAmount",
  "submittedRate",
  "liveRate",
  "extraLabel",
  "createdAt",
  "updatedAt",
  "reviewedAt",
  "reviewedBy",
  "adminNote",
  "__v",
]);

export default function SubmissionDetailsCard({ item, index = 0, liveRate = null }) {
  if (!item) return null;

  const platformKey = String(item.platform || "facebook").toLowerCase();
  const labels = PLATFORM_LABELS[platformKey] || PLATFORM_LABELS.facebook;
  const extraFieldLabel = item.extraLabel || labels.extra;

  const rows = [];
  const usedKeys = new Set();

  const addFirstFound = (keys, label) => {
    for (const k of keys) {
      const val = item[k];
      if (
        val !== undefined &&
        val !== null &&
        typeof val !== "object" &&
        String(val).trim() !== ""
      ) {
        rows.push({ label, value: String(val) });
        usedKeys.add(k);
        return;
      }
    }
  };

  // ১. মেইন ফিল্ডগুলো (আইডি, পাসওয়ার্ড, Cookies / Recovery / 2FA)
  addFirstFound(
    ["accountIdentifier", "accountId", "identifier", "uid", "email", "username", "fbId"],
    labels.id
  );
  addFirstFound(["password", "pass", "accountPassword"], labels.password);
  addFirstFound(
    [
      "extraData",
      "cookies",
      "cookie",
      "extraInfo",
      "extra",
      "twoFa",
      "twoFactor",
      "recoveryEmail",
      "recovery",
    ],
    extraFieldLabel
  );

  // ২. কাস্টম ফিল্ড বা বাড়তি কোনো সাবমিট করা ফিল্ড (ইউজার যে নামে দিয়েছে সে নামেই)
  Object.entries(item).forEach(([key, val]) => {
    if (IGNORE_KEYS.has(key) || usedKeys.has(key)) return;
    if (val === undefined || val === null) return;

    if (typeof val === "object" && !Array.isArray(val)) {
      Object.entries(val).forEach(([subKey, subVal]) => {
        if (subVal !== undefined && subVal !== null && String(subVal).trim() !== "") {
          rows.push({ label: subKey, value: String(subVal) });
        }
      });
    } else if (typeof val === "string" || typeof val === "number") {
      if (String(val).trim() !== "") {
        const niceLabel =
          key === "cookies" || key === "cookie"
            ? "Cookies"
            : key === "twoFa" || key === "twoFactor" || key === "twoFA"
            ? "2FA"
            : key === "recoveryEmail" || key === "recovery"
            ? "Recovery Mail"
            : key === "extraData" || key === "extraInfo" || key === "extra"
            ? extraFieldLabel
            : key;
        rows.push({ label: niceLabel, value: String(val) });
      }
    }
  });

  const status = String(item.status || "pending").toLowerCase();
  const statusBadge =
    status === "approved"
      ? { text: "অ্যাপ্রুভড", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" }
      : status === "rejected"
      ? { text: "রিজেক্টেড", cls: "bg-rose-50 text-rose-700 border-rose-200" }
      : { text: "পেন্ডিং", cls: "bg-amber-50 text-amber-700 border-amber-200" };

  const displayRate =
    status === "approved"
      ? item.approvedAmount ?? item.payout ?? item.amount ?? item.rate ?? liveRate
      : liveRate ?? item.rate ?? 0;

  const formattedDate = item.createdAt
    ? new Date(item.createdAt).toLocaleString("bn-BD", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "";

  return (
    <div className="flex-1 min-w-0 space-y-2">
      {/* হেডার লাইন */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-900 text-white text-xs font-bold">
          #{index + 1}
        </span>
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadge.cls}`}
        >
          {statusBadge.text}
        </span>
        <span className="text-xs font-bold text-emerald-700">
          রেট: ৳{displayRate ?? 0}
        </span>
        {formattedDate && (
          <span className="text-[11px] text-slate-400">• {formattedDate}</span>
        )}
      </div>

      {/* সব সাবমিট করা তথ্য পর পর নিচে নিচে */}
      <div className="space-y-1 text-sm">
        {rows.map((row, i) => (
          <div key={i} className="leading-snug break-all">
            <span className="font-semibold text-slate-500">{row.label}: </span>
            <span className="font-medium text-slate-900">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}