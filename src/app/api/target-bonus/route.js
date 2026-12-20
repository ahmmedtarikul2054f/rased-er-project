import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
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
        const verifiedCount = await db.collection("user").countDocuments({
            referredBy: user.referralCode,
            isActive: true,
        });
        const claimed = await db.collection("bonus_claims").findOne({
            userId: user.id,
            targetCount: settings.targetBonusGoal,
        });
        return NextResponse.json({
            verifiedCount,
            goal: settings.targetBonusGoal,
            bonusAmount: settings.targetBonusAmount,
            claimed: Boolean(claimed),
            eligible: verifiedCount >= settings.targetBonusGoal && !claimed,
        });
    }
    catch (err) {
        console.error("GET /api/target-bonus error:", err);
        return NextResponse.json({ error: "বোনাস তথ্য লোড করা যায়নি।" }, { status: 500 });
    }
}
export async function POST() {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
        }
        const db = await getDb();
        const settings = await getSiteSettings();
        const verifiedCount = await db.collection("user").countDocuments({
            referredBy: user.referralCode,
            isActive: true,
        });
        if (verifiedCount < settings.targetBonusGoal) {
            return NextResponse.json({ error: `বোনাস ক্লেইম করতে কমপক্ষে ${settings.targetBonusGoal}টি ভেরিফাইড রেফার প্রয়োজন।` }, { status: 400 });
        }
        const existing = await db.collection("bonus_claims").findOne({
            userId: user.id,
            targetCount: settings.targetBonusGoal,
        });
        if (existing) {
            return NextResponse.json({ error: "আপনি ইতিমধ্যেই এই বোনাস ক্লেইম করেছেন।" }, { status: 409 });
        }
        await db.collection("bonus_claims").insertOne({
            userId: user.id,
            targetCount: settings.targetBonusGoal,
            bonusAmount: settings.targetBonusAmount,
            claimedAt: new Date(),
        });
        const userFilter = ObjectId.isValid(user.id) ? { _id: new ObjectId(user.id) } : { email: user.email };
        await db.collection("user").updateOne(userFilter, {
            $inc: { balance: settings.targetBonusAmount },
        });
        await db.collection("transactions").insertOne({
            userId: user.id,
            type: "credit",
            source: "target_bonus",
            amount: settings.targetBonusAmount,
            note: `${settings.targetBonusGoal}টি ভেরিফাইড রেফারেল টার্গেট বোনাস`,
            createdAt: new Date(),
        });
        return NextResponse.json({
            success: true,
            message: `অভিনন্দন! ৳${settings.targetBonusAmount} বোনাস আপনার ওয়ালেটে যুক্ত হয়েছে।`,
        });
    }
    catch (err) {
        console.error("POST /api/target-bonus error:", err);
        return NextResponse.json({ error: "বোনাস ক্লেইম করতে সমস্যা হয়েছে।" }, { status: 500 });
    }
}
