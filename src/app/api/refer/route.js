import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/settings";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
    }
    const db = await getDb();
    const settings = await getSiteSettings();

    const codeStr = String(user.referralCode || user.numericId || "").trim();
    const numId = Number(user.numericId || 0);
    const matchVals = [codeStr, "#" + codeStr];
    if (numId > 0) {
      matchVals.push(String(numId), "#" + numId, numId);
    }

    const refFilter = { referredBy: { $in: matchVals } };

    const [totalRefer, verifiedRefer, refTx] = await Promise.all([
      db.collection("user").countDocuments(refFilter),
      db.collection("user").countDocuments({ ...refFilter, isActive: true }),
      db
        .collection("transactions")
        .aggregate([
          { $match: { userId: user.id, source: "referral_bonus", type: "credit" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ])
        .toArray(),
    ]);

    const globalBonus = Number(settings.referralBonus ?? 20);
    const refIncome = refTx[0]?.total ? Number(refTx[0].total) : 0;

    return NextResponse.json({
      totalRefer,
      verifiedRefer,
      refIncome,
      referralCode: codeStr,
      referralBonus: globalBonus,
    });
  } catch (err) {
    console.error("GET /api/refer error:", err);
    return NextResponse.json({ error: "রেফার তথ্য লোড করা যায়নি।" }, { status: 500 });
  }
}
