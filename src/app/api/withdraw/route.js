import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/settings";
export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user)
            return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
        const [db, settings] = await Promise.all([getDb(), getSiteSettings()]);
        const [withdrawHistory, incomeHistory] = await Promise.all([
            db.collection("withdrawals").find({ userId: user.id }).sort({ createdAt: -1 }).limit(50).toArray(),
            db.collection("transactions").find({ userId: user.id }).sort({ createdAt: -1 }).limit(50).toArray(),
        ]);
        return NextResponse.json({
            balance: user.balance,
            isActive: user.isActive,
            withdrawalSettings: settings.withdrawalSettings,
            withdrawHistory: withdrawHistory.map((w) => ({
                id: String(w._id),
                amount: w.amount,
                charge: w.charge || 0,
                method: w.method,
                accountNumber: w.accountNumber,
                status: w.status,
                adminNote: w.adminNote || "",
                createdAt: w.createdAt,
            })),
            incomeHistory: incomeHistory.map((t) => ({
                id: String(t._id),
                type: t.type,
                source: t.source,
                amount: t.amount,
                note: t.note,
                createdAt: t.createdAt,
            })),
        });
    }
    catch (err) {
        console.error("GET /api/withdraw error:", err);
        return NextResponse.json({ error: "ওয়ালেট তথ্য লোড করা যায়নি।" }, { status: 500 });
    }
}
export async function POST(req) {
    try {
        const user = await getCurrentUser();
        if (!user)
            return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
        const settings = await getSiteSettings();
        if (!settings.withdrawalSettings.enabled) {
            return NextResponse.json({ error: "বর্তমানে উইথড্র সাময়িকভাবে বন্ধ আছে। পরে চেষ্টা করুন।" }, { status: 403 });
        }
        if (!user.isActive) {
            return NextResponse.json({ error: "উইথড্র করার আগে আপনার অ্যাকাউন্ট একটিভ করুন।" }, { status: 403 });
        }
        const body = await req.json();
        const amount = Number(body.amount);
        const method = String(body.method || "");
        const accountNumber = String(body.accountNumber || "").trim();
        if (!["bKash", "Rocket", "Nagad", "Mobile Recharge"].includes(method)) {
      return NextResponse.json({ error: "সঠিক পেমেন্ট মেথড সিলেক্ট করুন।" }, { status: 400 });
    }
    const isRecharge = method === "Mobile Recharge";
    if (isRecharge) {
      if (!Number.isFinite(amount) || amount < 20) {
        return NextResponse.json({ error: "মোবাইল রিচার্জের জন্য সর্বনিম্ন ২০ টাকা দিতে হবে।" }, { status: 400 });
      }
    } else {
      const minMfs = settings.withdrawalSettings.presets.length > 0
        ? Math.min(...settings.withdrawalSettings.presets)
        : 110;
      if (!Number.isFinite(amount) || amount < minMfs) {
        return NextResponse.json({ error: `সর্বনিম্ন ৳${minMfs} টাকা উইথড্র করা যাবে।` }, { status: 400 });
      }
    }
    if (!/^01[3-9]\d{8}$/.test(accountNumber)) {
      return NextResponse.json({ error: "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন।" }, { status: 400 });
    }

    const charge = isRecharge ? 0 : Number(settings.withdrawalSettings.charge || 0);
        const totalDeduct = amount;
    const netAmount = Math.max(0, amount - charge);
        const db = await getDb();
        const userFilter = ObjectId.isValid(user.id)
            ? { _id: new ObjectId(user.id), balance: { $gte: totalDeduct } }
            : { email: user.email, balance: { $gte: totalDeduct } };
        const updated = await db.collection("user").findOneAndUpdate(userFilter, { $inc: { balance: -totalDeduct } }, { returnDocument: "after" });
        if (!updated) {
            return NextResponse.json({ error: "আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।" }, { status: 400 });
        }
        await db.collection("withdrawals").insertOne({
            userId: user.id,
            userName: user.name,
            userNumericId: user.numericId,
            amount,
            charge,
      netAmount,
      method,
            accountNumber,
            status: "pending",
            createdAt: new Date(),
        });
        await db.collection("transactions").insertOne({
            userId: user.id,
            type: "debit",
            source: "withdrawal",
            amount: totalDeduct,
            note: `উইথড্র রিকোয়েস্ট (${method} - ${accountNumber})`,
            createdAt: new Date(),
        });
        return NextResponse.json({
            success: true,
            newBalance: Number(updated.balance || 0),
            message: `৳${amount} উইথড্র রিকোয়েস্ট সফলভাবে জমা হয়েছে!`,
        });
    }
    catch (err) {
        console.error("POST /api/withdraw error:", err);
        return NextResponse.json({ error: "উইথড্র রিকোয়েস্ট প্রক্রিয়ায় সমস্যা হয়েছে।" }, { status: 500 });
    }
}
