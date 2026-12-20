"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Modal } from "@gravity-ui/uikit";
import { AlertTriangle, Zap, Clock, Info, X, Send, Headphones, Shield, Facebook, Mail, Instagram,
  Twitter,
  MessageCircle, Tv, Crown, Target, Users, Gift, Calculator, ClipboardList, HelpCircle, Keyboard, } from "lucide-react";
import { FacebookBrandIcon, GmailBrandIcon, InstagramBrandIcon, XBrandIcon, WhatsAppBrandIcon } from "@/components/ProjectIcons";
const PROJECTS = [
  {
    label: "ফেসবুক সেল",
    href: "/facebook",
    icon: FacebookBrandIcon,
    badgeClass: "bg-gradient-to-br from-[#1877F2] to-[#0C5DC7] text-white shadow-blue-200",
  },
  {
    label: "জিমেইল সেল",
    href: "/gmail",
    icon: GmailBrandIcon,
    badgeClass: "bg-white border border-red-100 shadow-red-100",
  },
  {
    label: "ইনস্টা সেল",
    href: "/instagram",
    icon: InstagramBrandIcon,
    badgeClass: "bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] text-white shadow-pink-200",
  },
  {
    label: "টুইটার (X)",
    href: "/twitter",
    icon: XBrandIcon,
    badgeClass: "bg-gradient-to-br from-slate-800 to-black text-white shadow-slate-300",
  },
  {
    label: "হোয়াটসঅ্যাপ",
    href: "/whatsapp",
    icon: WhatsAppBrandIcon,
    badgeClass: "bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-emerald-200",
  },
  {
    label: "অ্যাড ওয়াচ",
    href: "/ads-watch",
    icon: Tv,
    badgeClass: "bg-gradient-to-br from-emerald-500 to-[#2563eb] text-white shadow-emerald-200",
  },
  {
    label: "লিডারবোর্ড",
    href: "/leaderboard",
    icon: Crown,
    badgeClass: "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-200",
  },
  {
    label: "টার্গেট বোনাস",
    href: "/target-bonus",
    icon: Target,
    badgeClass: "bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-200",
  },
  {
    label: "রেফার",
    href: "/refer",
    icon: Users,
    badgeClass: "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-indigo-200",
  },
  {
    label: "গিফট কোড",
    href: "/gift-code",
    icon: Gift,
    badgeClass: "bg-gradient-to-br from-orange-500 to-pink-500 text-white shadow-orange-200",
  },
  {
    label: "ম্যাথ কুইজ",
    href: "/math-quiz",
    icon: Calculator,
    badgeClass: "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-200",
  },
  {
    label: "মাইক্রোজব",
    href: "/microjob",
    icon: ClipboardList,
    badgeClass: "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-200",
  },
  {
    label: "কুইজ জব",
    href: "/quiz-job",
    icon: HelpCircle,
    badgeClass: "bg-gradient-to-br from-teal-500 to-[#2563eb] text-white shadow-teal-200",
  },
  {
    label: "টাইপিং জব",
    href: "/typing-job",
    icon: Keyboard,
    badgeClass: "bg-gradient-to-br from-fuchsia-500 to-pink-600 text-white shadow-fuchsia-200",
  },
];
export function DashboardClient({ latestActivation = null, user, settings, }) {
    const wp = settings.welcomePopup || {};
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  useEffect(() => {
    if (wp.enabled !== false) setWelcomeOpen(true);
  }, [wp.enabled]);
  const formatActionHref = (val, fallback) => {
    const v = String(val || "").trim();
    if (!v) return fallback;
    if (/^(https?:\/\/|tel:|mailto:|\/)/i.test(v)) return v;
    const digits = v.replace(/\D/g, "");
    if (/^01[3-9]\d{8}$/.test(digits)) return "tel:" + digits;
    if (/^8801[3-9]\d{8}$/.test(digits)) return "tel:+" + digits;
    return "https://" + v;
  };
    const [age, setAge] = useState({ days: 234, hours: 4, minutes: 42, seconds: 0 });
    useEffect(() => {
        const launchMs = new Date(settings.launchDate).getTime();
        const tick = () => {
            const diff = Math.max(0, Math.floor((Date.now() - launchMs) / 1000));
            const days = Math.floor(diff / 86400);
            const hours = Math.floor((diff % 86400) / 3600);
            const minutes = Math.floor((diff % 3600) / 60);
            const seconds = diff % 60;
            setAge({ days, hours, minutes, seconds });
        };
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [settings.launchDate]);
    const pad = (n) => String(n).padStart(2, "0");
    return (<div className="space-y-4">
      {/* Welcome Popup Modal (Gravity UI Modal) */}
      <Modal open={welcomeOpen} onClose={() => setWelcomeOpen(false)}>
        <div className="w-[340px] max-w-[90vw] p-6 text-center relative bg-white rounded-2xl">
          <button
            type="button"
            onClick={() => setWelcomeOpen(false)}
            className="absolute top-3 right-3 w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-2.5">
            <Info className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">{wp.title || "Welcome!"}</h2>
          <p className="mt-2 text-xs text-slate-600 leading-relaxed">
            {wp.description || "প্রতিদিনের সকল কাজের আপডেট, পেমেন্ট প্রুফ এবং হেল্পলাইন সাপোর্ট পেতে আমাদের অফিসিয়াল টেলিগ্রাম চ্যানেলে জয়েন করুন।"}
          </p>

          <a
            href={formatActionHref(settings.supportLinks?.telegram, "https://t.me")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 inline-flex items-center justify-center gap-2 bg-[#1e40af] hover:bg-[#1e40af] text-white text-xs font-bold px-5 py-2.5 rounded-full no-underline"
          >
            <Send className="w-3.5 h-3.5" />
            {wp.telegramBtnText || "Join Telegram"}
          </a>

          <p className="mt-3.5 text-[11px] font-medium text-rose-600">
            {wp.warningText || "যেকোনো সমস্যায় সরাসরি আমাদের হেল্পলাইন অথবা এডমিনের সাথে যোগাযোগ করুন।"}
          </p>

          {(wp.helplineNumber || wp.adminNumber) && (
            <div className="mt-2.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] text-slate-700 space-y-1">
              {wp.helplineNumber && (
                <div>
                  হেল্পলাইন নাম্বার: <a href={formatActionHref(wp.helplineNumber, "#")} className="font-bold text-blue-600">{wp.helplineNumber}</a>
                </div>
              )}
              {wp.adminNumber && (
                <div>
                  এডমিন নাম্বার: <a href={formatActionHref(wp.adminNumber, "#")} className="font-bold text-emerald-700">{wp.adminNumber}</a>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <a
              href={formatActionHref(settings.supportLinks?.helpline || wp.helplineNumber, "/support")}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 rounded-lg inline-flex items-center justify-center gap-1.5 no-underline"
            >
              <Headphones className="w-3.5 h-3.5" />
              {wp.helplineBtnText || "হেল্পলাইন"}
            </a>
            <a
              href={formatActionHref(settings.supportLinks?.admin || wp.adminNumber, "/support")}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 rounded-lg inline-flex items-center justify-center gap-1.5 no-underline"
            >
              <Shield className="w-3.5 h-3.5" />
              {wp.adminBtnText || "এডমিন"}
            </a>
          </div>
        </div>
      </Modal>

      {/* Inactive Account Red-Coral Banner */}
      {!user.isActive && (<div className="rounded-2xl bg-gradient-to-r from-[#ff4b5c] to-[#ff6b4a] text-white p-5 sm:p-6 text-center shadow-md">
          <AlertTriangle className="w-7 h-7 mx-auto mb-1.5 text-yellow-200"/>
          <h2 className="text-lg sm:text-xl font-extrabold">আপনার অ্যাকাউন্ট একটিভ নয়!</h2>
          <p className="text-xs sm:text-sm text-rose-100 mt-1">
            {latestActivation?.status === "pending"
              ? `আপনার অ্যাক্টিভেশন রিকোয়েস্ট (TrxID: ${latestActivation.trxId}) পেন্ডিং আছে। এডমিন যাচাই করে শীঘ্রই একটিভ করবেন।`
              : latestActivation?.status === "rejected"
              ? `আপনার অ্যাক্টিভেশন রিকোয়েস্ট বাতিল হয়েছে${latestActivation.adminNote ? " (" + latestActivation.adminNote + ")" : ""}। সঠিক তথ্য দিয়ে আবার সাবমিট করুন।`
              : "সব প্রজেক্ট আনলক করতে এবং উইথড্র সুবিধা পেতে এখনই অ্যাকাউন্ট একটিভ করুন।"}
          </p>
          <Link href="/activate-account" className="mt-3.5 inline-flex items-center gap-1.5 bg-white text-rose-600 font-bold text-xs sm:text-sm px-5 py-2 rounded-full shadow hover:bg-rose-50 transition-colors no-underline">
            <Zap className="w-4 h-4 fill-rose-600"/>
            {latestActivation?.status === "pending"
              ? "পেন্ডিং স্ট্যাটাস দেখুন"
              : latestActivation?.status === "rejected"
              ? "বাতিল হয়েছে — আবার দিন"
              : "Active Now"}
          </Link>
        </div>)}


      {/* Notice Marquee Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 px-3 py-2 flex items-center gap-3 overflow-hidden">
        <span className="shrink-0 bg-blue-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-md">
          Notice
        </span>
        <div className="overflow-hidden flex-1">
          <div className="notice-marquee text-xs sm:text-sm font-medium text-slate-700">
            {settings.noticeText}
          </div>
        </div>
      </div>

      {/* 12-Item Project Grid (আমাদের প্রজেক্ট সমূহ) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-5 rounded-full bg-indigo-600"/>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-800">
            আমাদের প্রজেক্ট সমূহ
          </h3>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-4">
          {PROJECTS.map((item) => {
            const IconComp = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border border-slate-100 bg-white hover:border-emerald-200 hover:shadow-md active:scale-95 transition-all duration-150 text-center no-underline"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${item.badgeClass} shadow-md flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform duration-150`}
                >
                  <IconComp className="w-6 h-6" />
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-[#1e40af] leading-tight">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>);
}
