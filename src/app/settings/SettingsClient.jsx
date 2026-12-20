"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TextInput, useToaster } from "@gravity-ui/uikit";
import { Camera, User, ArrowLeft, Trash2, ShieldCheck, CheckCircle2, Lock } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function compressAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("ছবি পড়া যায়নি।"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("সঠিক ইমেজ ফাইল দিন।"));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function SettingsClient({ user }) {
  const router = useRouter();
  const { add } = useToaster();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user.name || "");
  const [previewUrl, setPreviewUrl] = useState(user.image || "");
  const [uploadingPic, setUploadingPic] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePickPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPic(true);
    try {
      const dataUrl = await compressAvatarToDataUrl(file);
      setPreviewUrl(dataUrl);

      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarDataUrl: dataUrl }),
      });
      const d = await res.json();
      if (!res.ok) {
        add({ name: `pic-err-${Date.now()}`, title: "ত্রুটি", content: d.error || "ছবি আপলোড হয়নি।", theme: "danger" });
      } else {
        add({ name: `pic-ok-${Date.now()}`, title: "ছবি আপডেট হয়েছে!", content: "আপনার প্রোফাইল ছবি সেভ হয়েছে।", theme: "success" });
        router.refresh();
      }
    } catch (err) {
      add({ name: `pic-c-${Date.now()}`, title: "ত্রুটি", content: err?.message || "ছবি আপলোড করা যায়নি।", theme: "danger" });
    } finally {
      setUploadingPic(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemovePhoto = async () => {
    setUploadingPic(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ removeAvatar: true }),
      });
      if (res.ok) {
        setPreviewUrl("");
        add({ name: `pic-rm-${Date.now()}`, title: "ছবি মুছে ফেলা হয়েছে", content: "প্রোফাইল ছবি সরানো হয়েছে।", theme: "success" });
        router.refresh();
      }
    } finally {
      setUploadingPic(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        add({ name: `st-err-${Date.now()}`, title: "ত্রুটি", content: data.error, theme: "danger" });
        return;
      }

      if (currentPassword && newPassword) {
        const pwRes = await authClient.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions: false,
        });
        if (pwRes.error) {
          add({
            name: `pw-err-${Date.now()}`,
            title: "পাসওয়ার্ড আপডেট ব্যর্থ",
            content: pwRes.error.message || "বর্তমান পাসওয়ার্ড সঠিক নয়।",
            theme: "danger",
          });
          return;
        }
      }

      add({
        name: `st-ok-${Date.now()}`,
        title: "সেভ হয়েছে!",
        content: "আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে।",
        theme: "success",
      });
      setCurrentPassword("");
      setNewPassword("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto pb-8">
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-[#1e40af] via-[#1e40af] to-[#1e3a8a] relative">
          <div className="absolute top-3 right-3 text-[11px] font-bold bg-white/20 text-white px-2.5 py-0.5 rounded-full">
            ID: #{user.numericId}
          </div>
        </div>

        <div className="px-5 pb-6 -mt-12">
          {/* Interactive Profile Picture Uploader */}
          <div className="flex flex-col items-center">
            <div className="relative w-24 h-24">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-lg flex items-center justify-center overflow-hidden group relative"
                title="প্রোফাইল ছবি পরিবর্তন করুন"
              >
                {previewUrl ? (
                  <img src={previewUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-emerald-50 flex items-center justify-center">
                    <User className="w-11 h-11 text-[#1e40af]" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-bold">
                  {uploadingPic ? "..." : "বদলান"}
                </div>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPic}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1e40af] hover:bg-[#1e40af] text-white flex items-center justify-center cursor-pointer shadow-md border-2 border-white"
              >
                <Camera className="w-4 h-4" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePickPhoto}
              />
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                disabled={uploadingPic}
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-bold text-[#1e40af] bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-full inline-flex items-center gap-1 transition"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{uploadingPic ? "আপলোড হচ্ছে..." : "প্রোফাইল ছবি দিন"}</span>
              </button>
              {previewUrl && (
                <button
                  type="button"
                  disabled={uploadingPic}
                  onClick={handleRemovePhoto}
                  className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-full inline-flex items-center gap-1 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>মুছুন</span>
                </button>
              )}
            </div>

            <h1 className="mt-2 text-base font-extrabold text-slate-900">{user.name}</h1>
            <span
              className={`mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                user.isActive
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              {user.isActive ? "একটিভ অ্যাকাউন্ট" : "ইনঅ্যাক্টিভ অ্যাকাউন্ট"}
            </span>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">পূর্ণ নাম (Full Name)</label>
              <TextInput size="l" value={name} onUpdate={setName} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ইমেইল অ্যাড্রেস</label>
              <TextInput size="l" value={user.email || ""} disabled />
              <p className="text-[10px] text-slate-400 mt-0.5">Email change করা যাবে না।</p>
            </div>

            {user.mobile && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল নাম্বার</label>
                <TextInput size="l" value={user.mobile} disabled />
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                <Lock className="w-3.5 h-3.5 text-indigo-600" />
                <span>পাসওয়ার্ড পরিবর্তন (ঐচ্ছিক)</span>
              </div>
              <TextInput
                size="l"
                type="password"
                value={currentPassword}
                onUpdate={setCurrentPassword}
                placeholder="বর্তমান পাসওয়ার্ড"
              />
              <TextInput
                size="l"
                type="password"
                value={newPassword}
                onUpdate={setNewPassword}
                placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#1e40af] to-[#1e40af] hover:from-[#1e40af] hover:to-[#1e3a8a] text-white font-bold text-sm shadow-md transition disabled:opacity-60"
            >
              {loading ? "সেভ হচ্ছে..." : "প্রোফাইল সেভ করুন"}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1e40af]" />
              <span>আপনার ছবি ও তথ্য নিরাপদে সংরক্ষিত থাকে</span>
            </div>
          </form>

          <div className="mt-4 text-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 no-underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              ড্যাশবোর্ডে ফিরে যান
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}