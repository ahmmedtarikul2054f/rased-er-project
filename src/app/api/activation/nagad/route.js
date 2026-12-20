import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/settings";
export async function POST(req) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "অনুগ্রহ করে প্রথমে লগইন করুন।" }, { status: 401 });
        }
        if (user.isActive) {
            return NextResponse.json({ error: "আপনার অ্যাকাউন্ট ইতিমধ্যেই একটিভ আছে।" }, { status: 400 });
        }
        const body = await req.json();
        const senderNumber = String(body.senderNumber || user.mobile || "").trim();
        const trxId = String(body.trxId || `NGD${Date.now()}`).trim().toUpperCase();
        const isSandbox = process.env.NAGAD_SANDBOX_MODE !== "false";
        const db = await getDb();
        const settings = await getSiteSettings();
        await db.collection("activations").insertOne({
            userId: user.id,
            userName: user.name,
            userNumericId: user.numericId,
            method: "nagad_auto",
            amount: settings.activationFee,
            senderNumber,
            trxId,
            status: isSandbox ? "approved" : "pending",
            createdAt: new Date(),
        });
        if (isSandbox) {
            const userFilter = ObjectId.isValid(user.id) ? { _id: new ObjectId(user.id) } : { email: user.email };
            await db.collection("user").updateOne(userFilter, { $set: { isActive: true } });
            // Credit referrer ৳20 bonus if referredBy exists
            if (user.referredBy) {
                const refUser = await db.collection("user").findOne({
                    $or: [{ referralCode: user.referredBy }, { numericId: Number(user.referredBy) || -1 }],
                });
                if (refUser) {
                    await db.collection("user").updateOne({ _id: refUser._id }, { $inc: { balance: settings.referralBonus } });
                    await db.collection("transactions").insertOne({
                        userId: String(refUser._id),
                        type: "credit",
                        source: "referral_bonus",
                        amount: settings.referralBonus,
                        note: `রেফারেল বোনাস (${user.name} #${user.numericId})`,
                        createdAt: new Date(),
                    });
                }
            }
            return NextResponse.json({
                success: true,
                activated: true,
                message: "নগদ পেমেন্ট সফল হয়েছে! আপনার অ্যাকাউন্ট এখন একটিভ।",
            });
        }
        return NextResponse.json({
            success: true,
            activated: false,
            message: "পেমেন্ট ভেরিফিকেশনের জন্য জমা দেওয়া হয়েছে।",
        });
    }
    catch (err) {
        console.error("POST /api/activation/nagad error:", err);
        return NextResponse.json({ error: "নগদ পেমেন্ট প্রসেস করতে সমস্যা হয়েছে।" }, { status: 500 });
    }
}
