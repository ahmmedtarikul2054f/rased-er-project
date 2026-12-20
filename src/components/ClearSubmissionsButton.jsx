"use client";

import { useState } from "react";

export default function ClearSubmissionsButton({
  platform,
  userId = null,
  label = "চেক করা ক্লিয়ার",
  onCleared,
}) {
  const [loading, setLoading] = useState(false);

  const handleClear = async () => {
    const msg = userId
      ? "এই ইউজারের সব অ্যাপ্রুভড ও রিজেক্টেড সাবমিশন ডেটাবেজ থেকে স্থায়ীভাবে মুছে ফেলতে চান? (পেন্ডিং ও ইউজারের ব্যালেন্স সেফ থাকবে)"
      : "এই প্ল্যাটফর্মের সব ইউজারের অ্যাপ্রুভড ও রিজেক্টেড সাবমিশন ডেটাবেজ থেকে স্থায়ীভাবে মুছে ফেলতে চান? (পেন্ডিং ও ইউজারের ব্যালেন্স সেফ থাকবে)";

    if (!window.confirm(msg)) return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/clear-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, userId: userId || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "ক্লিয়ার করতে ব্যর্থ হয়েছে।");
        return;
      }

      if (data.deletedCount > 0) {
        alert(`মোট ${data.deletedCount}টি চেক করা সাবমিশন স্থায়ীভাবে ক্লিয়ার করা হয়েছে।`);
        if (typeof onCleared === "function") {
          await onCleared();
        } else {
          window.location.reload();
        }
      } else {
        alert("ক্লিয়ার করার মতো কোনো অ্যাপ্রুভড বা রিজেক্টেড সাবমিশন পাওয়া যায়নি।");
      }
    } catch {
      alert("নেটওয়ার্ক সমস্যা হয়েছে, আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleClear}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-60"
    >
      <span>🗑️</span>
      <span>{loading ? "ক্লিয়ার হচ্ছে..." : label}</span>
    </button>
  );
}
