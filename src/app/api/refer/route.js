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
        const totalRefer = await db.collection("user").countDocuments({
            referredBy: user.referralCode,
        });
        const verifiedRefer = await db.collection("user").countDocuments({
            referredBy: user.referralCode,
            isActive: true,
        });
        const refTx = await db
            .collection("transactions")
            .aggregate([
            { $match: { userId: user.id, source: "referral_bonus", type: "credit" } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ])
            .toArray();
        const refIncome = refTx[0]?.total ? Number(refTx[0].total) : verifiedRefer * settings.referralBonus;
        return NextResponse.json({
            totalRefer,
            verifiedRefer,
            refIncome,
            referralCode: user.referralCode,
            referralBonus: settings.referralBonus,
        });
    }
    catch (err) {
        console.error("GET /api/refer error:", err);
        return NextResponse.json({ error: "রেফার তথ্য লোড করা যায়নি।" }, { status: 500 });
    }
}
