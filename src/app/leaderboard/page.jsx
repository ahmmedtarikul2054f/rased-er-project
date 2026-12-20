"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function LeaderboardPage() {
  const [config, setConfig] = useState({
    title: "সাপ্তাহিক রেফার লিডারবোর্ড",
    notice: "",
    prizes: { first: 5000, second: 3000, third: 1500 },
  });
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/features?type=leaderboard")
      .then((r) => r.json())
      .then((d) => {
        if (d.config) {
          setConfig({
            title: d.config.title || "সাপ্তাহিক রেফার লিডারবোর্ড",
            notice: d.config.notice || "",
            prizes: {
              first: Number(d.config.prizes?.first ?? 5000),
              second: Number(d.config.prizes?.second ?? 3000),
              third: Number(d.config.prizes?.third ?? 1500),
            },
          });
        }
        // সর্বদা যার রেফার বেশি সে সবার উপরে (১ নম্বরে)
        const sorted = [...(d.leaders || [])]
          .sort((a, b) => Number(b.referrals || 0) - Number(a.referrals || 0))
          .map((item, i) => ({ ...item, rank: i + 1 }));
        setLeaders(sorted);
      })
      .finally(() => setLoading(false));
  }, []);

  const prizeList = [
    {
      rank: 1,
      label: "১ম স্থান",
      medal: "🥇",
      amount: config.prizes.first,
      holder: leaders[0] || null,
      cardCls: "bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-900 border-amber-300 shadow-md",
    },
    {
      rank: 2,
      label: "২য় স্থান",
      medal: "🥈",
      amount: config.prizes.second,
      holder: leaders[1] || null,
      cardCls: "bg-gradient-to-br from-slate-200 to-slate-300 text-slate-900 border-slate-300 shadow-sm",
    },
    {
      rank: 3,
      label: "৩য় স্থান",
      medal: "🥉",
      amount: config.prizes.third,
      holder: leaders[2] || null,
      cardCls: "bg-gradient-to-br from-orange-300 to-amber-400 text-slate-900 border-orange-300 shadow-sm",
    },
  ];

  const getRankPrize = (rank) => {
    if (rank === 1) return config.prizes.first;
    if (rank === 2) return config.prizes.second;
    if (rank === 3) return config.prizes.third;
    return 0;
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-[#1e40af] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-sm font-semibold bg-white/15 px-3 py-1.5 rounded-lg">
          ← ড্যাশবোর্ড
        </Link>
        <h1 className="font-extrabold text-sm sm:text-base">লিডারবোর্ড</h1>
        <Link href="/referral-team" className="text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
          আমার টিম
        </Link>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-4">
        {/* উপরের নোটিশ */}
        {config.notice && (
          <div className="rounded-2xl bg-gradient-to-r from-[#1e1b4b] to-[#2563eb] text-white p-4 shadow-sm">
            <div className="text-xs font-extrabold uppercase tracking-wider opacity-90">
              📢 লিডারবোর্ড ও স্যালারি নোটিশ
            </div>
            <p className="text-sm font-semibold mt-1 leading-relaxed whitespace-pre-line">
              {config.notice}
            </p>
          </div>
        )}

        {/* ১ম, ২য়, ৩য় পুরস্কার কার্ড */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {prizeList.map((p) => (
            <div
              key={p.rank}
              className={`rounded-2xl border p-3 sm:p-4 text-center flex flex-col items-center justify-between space-y-1.5 ${p.cardCls}`}
            >
              <div className="text-2xl sm:text-3xl">{p.medal}</div>
              <div className="text-xs sm:text-sm font-extrabold">{p.label}</div>
              <div className="px-2.5 py-0.5 rounded-full bg-white/85 text-emerald-800 font-black text-xs sm:text-sm">
                ৳{p.amount}
              </div>
              <div className="text-[11px] font-bold truncate max-w-full opacity-90">
                {p.holder ? `${p.holder.name} (${p.holder.referrals})` : "খালি আছে"}
              </div>
            </div>
          ))}
        </div>

        {/* র‍্যাঙ্কিং লিস্ট (১ম সবার উপরে) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-extrabold text-slate-900 text-base">🏆 {config.title}</h2>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              মোট {leaders.length} জন
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
          ) : leaders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">এখনো কোনো রেফার র‍্যাঙ্কিং তৈরি হয়নি।</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaders.map((item) => {
                const prize = getRankPrize(item.rank);
                const badge =
                  item.rank === 1 ? "🥇" : item.rank === 2 ? "🥈" : item.rank === 3 ? "🥉" : `#${item.rank}`;
                return (
                  <div
                    key={item.rank}
                    className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 ${
                      item.rank === 1 ? "bg-amber-50/60" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                          item.rank === 1
                            ? "bg-amber-400 text-slate-900"
                            : item.rank === 2
                            ? "bg-slate-200 text-slate-800"
                            : item.rank === 3
                            ? "bg-orange-200 text-orange-900"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {badge}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-sm truncate">{item.name}</div>
                        {prize > 0 && (
                          <div className="text-[11px] font-bold text-emerald-700">
                            পুরস্কার: ৳{prize}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-sm font-extrabold text-emerald-700">
                        {item.referrals} রেফার
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}