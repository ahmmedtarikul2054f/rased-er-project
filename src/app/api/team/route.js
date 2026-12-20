import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
    }

    const db = await getDb();
    const myCodes = Array.from(
      new Set([String(user.referralCode || ""), String(user.numericId || "")].filter(Boolean))
    );

    // Level 1: Direct referrals
    const lvl1Docs =
      myCodes.length > 0
        ? await db
            .collection("user")
            .find({ referredBy: { $in: myCodes } })
            .sort({ createdAt: -1 })
            .limit(300)
            .toArray()
        : [];

    const lvl1CodeToParent = new Map();
    const lvl1Codes = [];

    const lvl1Members = lvl1Docs.map((d) => {
      const refCode = String(d.referralCode || d.numericId || "");
      const numId = String(d.numericId || "");
      const parentLabel = `${d.name || "User"} (#${d.numericId || ""})`;
      if (refCode) {
        lvl1Codes.push(refCode);
        lvl1CodeToParent.set(refCode, parentLabel);
      }
      if (numId && numId !== refCode) {
        lvl1Codes.push(numId);
        lvl1CodeToParent.set(numId, parentLabel);
      }
      return {
        id: String(d._id),
        name: String(d.name || "Unknown"),
        numericId: Number(d.numericId || 0),
        image: d.image || null,
        isActive: Boolean(d.isActive),
        referredByName: "আপনি (ডাইরেক্ট)",
        joinedAt: d.createdAt ? new Date(d.createdAt).toISOString() : "",
      };
    });

    // Level 2: Referrals of Level 1 members
    const uniqueLvl1Codes = Array.from(new Set(lvl1Codes.filter(Boolean)));
    const lvl2Docs =
      uniqueLvl1Codes.length > 0
        ? await db
            .collection("user")
            .find({ referredBy: { $in: uniqueLvl1Codes } })
            .sort({ createdAt: -1 })
            .limit(300)
            .toArray()
        : [];

    const lvl2Members = lvl2Docs.map((d) => ({
      id: String(d._id),
      name: String(d.name || "Unknown"),
      numericId: Number(d.numericId || 0),
      image: d.image || null,
      isActive: Boolean(d.isActive),
      referredByName: lvl1CodeToParent.get(String(d.referredBy || "")) || String(d.referredBy || ""),
      joinedAt: d.createdAt ? new Date(d.createdAt).toISOString() : "",
    }));

    const lvl1Active = lvl1Members.filter((m) => m.isActive).length;
    const lvl2Active = lvl2Members.filter((m) => m.isActive).length;

    const levels = [
      {
        level: 1,
        title: "লেভেল ১ (ডাইরেক্ট রেফার)",
        subtitle: "যারা সরাসরি আপনার রেফার লিংক দিয়ে অ্যাকাউন্ট করেছে",
        demo: false,
        count: lvl1Members.length,
        activeCount: lvl1Active,
        members: lvl1Members,
      },
      {
        level: 2,
        title: "লেভেল ২ (২য় ধাপ রেফার)",
        subtitle: "আপনার লেভেল ১-এর সদস্যরা যাদের রেফার করেছে",
        demo: false,
        count: lvl2Members.length,
        activeCount: lvl2Active,
        members: lvl2Members,
      },
      {
        level: 3,
        title: "লেভেল ৩ (৩য় ধাপ রেফার)",
        subtitle: "শীঘ্রই চালু হবে (ডেমো)",
        demo: true,
        count: 0,
        activeCount: 0,
        members: [],
      },
      {
        level: 4,
        title: "লেভেল ৪ (৪র্থ ধাপ রেফার)",
        subtitle: "শীঘ্রই চালু হবে (ডেমো)",
        demo: true,
        count: 0,
        activeCount: 0,
        members: [],
      },
    ];

    return NextResponse.json({
      referralCode: user.referralCode || String(user.numericId),
      teamSize: lvl1Members.length + lvl2Members.length,
      activeSize: lvl1Active + lvl2Active,
      levels,
    });
  } catch (err) {
    console.error("GET /api/team error:", err);
    return NextResponse.json({ error: "টিম তথ্য লোড করা যায়নি।" }, { status: 500 });
  }
}