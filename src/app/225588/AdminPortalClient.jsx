"use client";

import AdminUserDeleteBtn from "@/components/AdminUserDeleteBtn";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useToaster } from "@gravity-ui/uikit";
import { ShieldCheck, Mail, Lock, Eye, EyeOff, LogOut, AlertCircle, ArrowRight } from "lucide-react";
import { AdminClient } from "@/app/admin/AdminClient";

export function AdminPortalClient({ initialAdmin }) {
  const router = useRouter();
  const { add } = useToaster();
  const [admin, setAdmin] = useState(initialAdmin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const d = await res.json();
      if (!res.ok) {
        setErrorMsg(d.error || "লগইন ব্যর্থ হয়েছে।");
      } else {
        setAdmin(d.admin);
        add({
          name: `adm-in-${Date.now()}`,
          title: "অ্যাডমিন লগইন সফল!",
          content: "স্বাগতম অ্যাডমিন প্যানেলে।",
          theme: "success",
        });
        router.refresh();
      }
    } catch {
      setErrorMsg("সার্ভারের সাথে সংযোগ করা যাচ্ছে না।");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAdmin(null);
    setEmail("");
    setPassword("");
    router.refresh();
  };

  if (!admin) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 px-4 py-8 justify-center items-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-[#1e40af] to-[#1e3a8a] text-white p-6 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-white/15 flex items-center justify-center mb-3">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-xl font-extrabold tracking-wide">Bangladesh Top Work</h1>
            <p className="text-xs text-emerald-100 mt-1">সুরক্ষিত অ্যাডমিন প্যানেল লগইন</p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {errorMsg && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">অ্যাডমিন ইমেইল</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bdtopwork.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#1e40af] focus:ring-2 focus:ring-emerald-100 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">পাসওয়ার্ড</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="অ্যাডমিন পাসওয়ার্ড দিন"
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#1e40af] focus:ring-2 focus:ring-emerald-100 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#1e40af] to-[#1e40af] hover:from-[#1e40af] hover:to-[#1e3a8a] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{loading ? "যাচাই হচ্ছে..." : "অ্যাডমিন লগইন করুন"}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Developed by <span className="font-bold text-emerald-400">Fahim Ahmmed</span>
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f6f9]">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#1e40af] to-[#1e3a8a] text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white text-[#1e40af] font-extrabold text-xs flex items-center justify-center shrink-0">
              AD
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm sm:text-base truncate">
                Bangladesh Top Work — Admin
              </div>
              <div className="text-[11px] text-emerald-100 truncate">{admin.email}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
            type="button"
            onClick={handleLogout}
            className="shrink-0 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-2 rounded-xl inline-flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-5">
        <AdminClient />
      </main>
    </div>
  );
}
