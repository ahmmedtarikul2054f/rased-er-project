"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";

export default function AdminUserDeleteBtn({ user, onDeleted }) {
  const [busy, setBusy] = useState(false);

  if (!user || user.role === "admin") return null;

  const handleDelete = async () => {
    const ok = window.confirm(
      'সতর্কতা: "' +
        user.name +
        '" (#' +
        (user.numericId || "") +
        ') কে স্থায়ীভাবে ডিলিট ও ব্যান করবেন?\n\nডিলিট করলে তার কোনো অস্তিত্ব থাকবে না এবং এই নাম, মোবাইল বা ইমেইল দিয়ে আর কখনো অ্যাকাউন্ট করতে পারবে না।'
    );
    if (!ok) return;

    setBusy(true);
    try {
      const res = await fetch("/api/admin/refer-control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_and_ban_user", id: user.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "ডিলিট করতে সমস্যা হয়েছে।");
      } else {
        alert(data.message || "স্থায়ীভাবে ডিলিট ও ব্যান হয়েছে।");
        if (typeof onDeleted === "function") onDeleted();
        else window.location.reload();
      }
    } catch {
      alert("নেটওয়ার্ক ত্রুটি হয়েছে।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleDelete}
      title="স্থায়ীভাবে ডিলিট ও ব্যান করুন"
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer shadow-sm"
    >
      <Trash2 className="w-3.5 h-3.5" />
      <span>{busy ? "..." : "ডিলিট"}</span>
    </button>
  );
}
