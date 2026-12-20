import { redirect } from "next/navigation";
import {
  Headphones,
  Send,
  Shield,
  Youtube,
  ChevronRight,
  VideoOff,
  PlayCircle,
  Clock,
  PhoneCall,
} from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { AppShell } from "@/components/AppShell";
import { FacebookBrandIcon, WhatsAppBrandIcon } from "@/components/ProjectIcons";

function formatHref(val, type = "url") {
  const v = String(val || "").trim();
  if (!v) return "";
  if (/^(https?:\/\/|tel:|mailto:|\/)/i.test(v)) return v;
  const digits = v.replace(/\D/g, "");
  if (type === "whatsapp") {
    if (/^01[3-9]\d{8}$/.test(digits)) return `https://wa.me/88${digits}`;
    if (/^8801[3-9]\d{8}$/.test(digits)) return `https://wa.me/${digits}`;
  }
  if (/^01[3-9]\d{8}$/.test(digits)) return `tel:${digits}`;
  if (/^8801[3-9]\d{8}$/.test(digits)) return `tel:+${digits}`;
  return `https://${v}`;
}

export default async function SupportPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await getSiteSettings();
  const links = settings.supportLinks || {};
  const wp = settings.welcomePopup || {};
  const hoursText =
    settings.supportPage?.hoursText ||
    "সকাল ৯টা থেকে রাত ১১টা পর্যন্ত প্রতিদিন সরাসরি সাপোর্ট পাবেন।";

  const channels = [
    {
      title: "টেলিগ্রাম চ্যানেল",
      sub: "প্রতিদিনের আপডেট ও পেমেন্ট প্রুফ দেখুন",
      href: formatHref(links.telegram || "https://t.me"),
      icon: Send,
      badge: "bg-gradient-to-br from-sky-400 to-blue-600 text-white",
    },
    ...(links.whatsapp
      ? [
          {
            title: "হোয়াটসঅ্যাপ সাপোর্ট",
            sub: "সরাসরি WhatsApp-এ মেসেজ দিন",
            href: formatHref(links.whatsapp, "whatsapp"),
            icon: WhatsAppBrandIcon,
            badge: "bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white",
          },
        ]
      : []),
    {
      title: "হেল্পলাইন সাপোর্ট",
      sub: wp.helplineNumber ? `নাম্বার: ${wp.helplineNumber}` : "যেকোনো সমস্যায় হেল্পলাইনে যোগাযোগ করুন",
      href: formatHref(links.helpline || wp.helplineNumber || "https://t.me"),
      icon: Headphones,
      badge: "bg-gradient-to-br from-emerald-500 to-[#2563eb] text-white",
    },
    {
      title: "এডমিন সাপোর্ট",
      sub: wp.adminNumber ? `নাম্বার: ${wp.adminNumber}` : "সরাসরি এডমিনের সাথে কথা বলুন",
      href: formatHref(links.admin || wp.adminNumber || "https://t.me"),
      icon: Shield,
      badge: "bg-gradient-to-br from-indigo-500 to-violet-600 text-white",
    },
    {
      title: "ফেসবুক পেজ",
      sub: "আমাদের অফিসিয়াল ফেসবুক পেজে যুক্ত থাকুন",
      href: formatHref(links.facebook || "https://facebook.com"),
      icon: FacebookBrandIcon,
      badge: "bg-gradient-to-br from-[#1877F2] to-[#0C5DC7] text-white",
    },
    {
      title: "ইউটিউব চ্যানেল",
      sub: "কাজের ভিডিও ও গাইডলাইন দেখুন",
      href: formatHref(links.youtube || "https://youtube.com"),
      icon: Youtube,
      badge: "bg-gradient-to-br from-red-500 to-rose-600 text-white",
    },
  ];

  const tutorials = Array.isArray(settings.tutorials) ? settings.tutorials : [];

  return (
    <AppShell user={user}>
      <div className="max-w-3xl mx-auto space-y-4 pb-8">
        {/* Hero Support Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-[#1e40af] via-[#1e40af] to-[#1e3a8a] text-white p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold">কাস্টমার সাপোর্ট ও হেল্পলাইন</h1>
              <p className="text-xs text-emerald-100 mt-0.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{hoursText}</span>
              </p>
            </div>
          </div>

          {(wp.helplineNumber || wp.adminNumber) && (
            <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap gap-2 text-xs">
              {wp.helplineNumber && (
                <a
                  href={formatHref(wp.helplineNumber)}
                  className="bg-white/15 hover:bg-white/25 text-white font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 no-underline"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>হেল্পলাইন: {wp.helplineNumber}</span>
                </a>
              )}
              {wp.adminNumber && (
                <a
                  href={formatHref(wp.adminNumber)}
                  className="bg-white/15 hover:bg-white/25 text-white font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 no-underline"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>এডমিন: {wp.adminNumber}</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Support Channels */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-5">
          <h2 className="text-sm font-extrabold text-slate-800 mb-3">যোগাযোগের মাধ্যমসমূহ</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {channels.map((ch) => {
              const IconComp = ch.icon;
              return (
                <a
                  key={ch.title}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-emerald-200 hover:shadow-sm active:scale-[0.99] transition no-underline"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl ${ch.badge} shadow-sm flex items-center justify-center shrink-0`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold text-slate-800 truncate">
                        {ch.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{ch.sub}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Training Tutorials */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-5">
          <h2 className="text-sm font-extrabold text-rose-600 mb-3 flex items-center gap-1.5">
            <PlayCircle className="w-4 h-4" />
            <span>কাজের টিউটোরিয়াল ভিডিও ({tutorials.length})</span>
          </h2>
          {tutorials.length > 0 ? (
            <div className="space-y-2.5">
              {tutorials.map((t, idx) => (
                <a
                  key={idx}
                  href={formatHref(t.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-rose-50/40 hover:bg-rose-50 transition no-underline"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                      <PlayCircle className="w-4 h-4" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                      {t.title}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-rose-500 shrink-0" />
                </a>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400">
              <VideoOff className="w-8 h-8 mb-2 opacity-60" />
              <div className="text-xs font-medium">এখনো কোনো টিউটোরিয়াল যুক্ত করা হয়নি।</div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
