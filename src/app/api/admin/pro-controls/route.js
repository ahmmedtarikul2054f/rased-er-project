import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";

async function isAuthorizedAdmin() {
  const cookieStore = await cookies();
  if (cookieStore.get("btw_admin_session")?.value) return true;
  const user = await getCurrentUser();
  return Boolean(user && user.role === "admin");
}

export async function GET() {
  try {
    if (!(await isAuthorizedAdmin())) {
      return NextResponse.json({ error: "অ্যাডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 403 });
    }
    const db = await getDb();
    const [withdrawals, users, settings] = await Promise.all([
      db.collection("withdrawals").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("user").find({}).sort({ createdAt: -1 }).limit(500).toArray(),
      getSiteSettings(),
    ]);

    const approvedList = withdrawals.filter((w) => w.status === "approved");
    const pendingList = withdrawals.filter((w) => w.status === "pending");

    const totalPaidAmount = approvedList.reduce(
      (sum, w) => sum + Number(w.netAmount ?? w.payableAmount ?? w.amount ?? 0),
      0
    );
    const pendingAmount = pendingList.reduce(
      (sum, w) => sum + Number(w.netAmount ?? w.payableAmount ?? w.amount ?? 0),
      0
    );

    return NextResponse.json({
      referralBonus: Number(settings.referralBonus ?? 20),
      paymentSummary: {
        totalPaidAmount,
        totalPaidCount: approvedList.length,
        pendingAmount,
        pendingCount: pendingList.length,
        recentPaid: approvedList.slice(0, 50).map((w) => ({
          id: String(w._id),
          userName: String(w.userName || "User"),
          userNumericId: Number(w.userNumericId || 0),
          method: String(w.method || ""),
          accountNumber: String(w.accountNumber || w.number || ""),
          amount: Number(w.netAmount ?? w.payableAmount ?? w.amount ?? 0),
          date: w.reviewedAt || w.createdAt || null,
        })),
      },
      members: users.map((u) => ({
        id: String(u._id),
        name: String(u.name || ""),
        email: String(u.email || ""),
        mobile: String(u.mobile || ""),
        numericId: Number(u.numericId || 0),
        balance: Number(u.balance || 0),
        isActive: Boolean(u.isActive || u.isActivated || u.accountStatus === "active"),
        role: String(u.role || "user"),
        referredBy: String(u.referredBy || ""),
        createdAt: u.createdAt || null,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/pro-controls error:", err);
    return NextResponse.json({ error: "ডাটা লোড করা যায়নি।" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!(await isAuthorizedAdmin())) {
      return NextResponse.json({ error: "অ্যাডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 403 });
    }
    const body = await req.json();
    const action = String(body.action || "");
    const db = await getDb();

    if (action === "update_referral_bonus") {
      const amount = Number(body.referralBonus);
      if (Number.isNaN(amount) || amount < 0 || amount > 100000) {
        return NextResponse.json({ error: "সঠিক রেফার বোনাস টাকা দিন।" }, { status: 400 });
      }
      await db.collection("site_settings").updateOne(
        { _id: "global" },
        { $set: { referralBonus: amount, updatedAt: new Date() } },
        { upsert: true }
      );
      return NextResponse.json({
        success: true,
        referralBonus: amount,
        message: `রেফার বোনাস সফলভাবে ৳${amount} সেট করা হয়েছে!`,
      });
    }

    if (action === "delete_member") {
      const id = String(body.userId || "");
      if (!ObjectId.isValid(id)) {
        return NextResponse.json({ error: "ভুল ইউজার আইডি।" }, { status: 400 });
      }
      const oid = new ObjectId(id);
      const target = await db.collection("user").findOne({ _id: oid });
      if (!target) {
        return NextResponse.json({ error: "ইউজার পাওয়া যায়নি।" }, { status: 404 });
      }
      if (target.role === "admin") {
        return NextResponse.json({ error: "অ্যাডমিন অ্যাকাউন্ট এখান থেকে ডিলিট করা যাবে না।" }, { status: 400 });
      }

      await Promise.all([
        db.collection("user").deleteOne({ _id: oid }),
        db.collection("session").deleteMany({ $or: [{ userId: id }, { userId: oid }] }),
        db.collection("account").deleteMany({ $or: [{ userId: id }, { userId: oid }] }),
      ]);

      return NextResponse.json({
        success: true,
        message: `${target.name || "মেম্বার"} সফলভাবে ডিলিট করা হয়েছে।`,
      });
    }

    return NextResponse.json({ error: "অজানা অ্যাকশন।" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin/pro-controls error:", err);
    return NextResponse.json({ error: "অ্যাকশন সম্পন্ন করা যায়নি।" }, { status: 500 });
  }
}