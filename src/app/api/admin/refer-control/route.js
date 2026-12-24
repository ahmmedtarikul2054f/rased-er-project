import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb, normalizeBdMobile } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";

async function isAdmin(req) {
  const adminCookie = req.cookies.get("btw_admin_session")?.value;
  if (adminCookie && adminCookie.length > 5) return true;
  const user = await getCurrentUser();
  return Boolean(user && user.role === "admin");
}

export async function GET(req) {
  try {
    if (!(await isAdmin(req))) {
      return NextResponse.json({ error: "অ্যাডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 401 });
    }

    const db = await getDb();
    const settings = (await db.collection("site_settings").findOne({ _id: "global" })) || {};

    const usersRaw = await db
      .collection("user")
      .find({})
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray();

    const refCounts = new Map();
    for (const u of usersRaw) {
      const by = String(u.referredBy || "").trim();
      if (by) refCounts.set(by, (refCounts.get(by) || 0) + 1);
    }

    const users = usersRaw
      .filter((u) => u.role !== "admin")
      .map((u) => {
        const code = String(u.referralCode || u.numericId || "");
        return {
          id: String(u._id),
          name: String(u.name || ""),
          numericId: Number(u.numericId || 0),
          email: String(u.email || ""),
          mobile: String(u.mobile || ""),
          referralCode: code,
          referredBy: String(u.referredBy || ""),
          balance: Number(u.balance || 0),
          isActive: Boolean(u.isActive),
          referralCount: refCounts.get(code) || refCounts.get(String(u.numericId || "")) || 0,
          customReferralBonus:
            u.customReferralBonus === null || u.customReferralBonus === undefined
              ? null
              : Number(u.customReferralBonus),
          referralBlocked: Boolean(u.referralBlocked),
          createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : null,
        };
      });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [approvedAgg, pendingAgg, todayAgg, recentApprovedRaw, bannedRaw] = await Promise.all([
      db
        .collection("withdrawals")
        .aggregate([
          { $match: { status: "approved" } },
          {
            $group: {
              _id: null,
              totalNet: { $sum: { $ifNull: ["$netAmount", { $ifNull: ["$amount", 0] }] } },
              totalGross: { $sum: { $ifNull: ["$amount", 0] } },
              count: { $sum: 1 },
            },
          },
        ])
        .toArray(),
      db
        .collection("withdrawals")
        .aggregate([
          { $match: { status: "pending" } },
          {
            $group: {
              _id: null,
              total: { $sum: { $ifNull: ["$amount", 0] } },
              count: { $sum: 1 },
            },
          },
        ])
        .toArray(),
      db
        .collection("withdrawals")
        .aggregate([
          {
            $match: {
              status: "approved",
              $or: [
                { updatedAt: { $gte: startOfToday } },
                { createdAt: { $gte: startOfToday } },
              ],
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: { $ifNull: ["$amount", 0] } },
              count: { $sum: 1 },
            },
          },
        ])
        .toArray(),
      db
        .collection("withdrawals")
        .find({ status: "approved" })
        .sort({ updatedAt: -1, createdAt: -1 })
        .limit(50)
        .toArray(),
      db.collection("banned_identities").find({}).sort({ deletedAt: -1 }).limit(100).toArray(),
    ]);

    const recentApproved = recentApprovedRaw.map((w) => ({
      id: String(w._id),
      userName: String(w.userName || "Member"),
      userNumericId: Number(w.userNumericId || 0),
      method: String(w.method || ""),
      accountNumber: String(w.accountNumber || ""),
      amount: Number(w.amount || 0),
      date: (w.updatedAt || w.createdAt) ? new Date(w.updatedAt || w.createdAt).toISOString() : null,
    }));

    const banned = bannedRaw.map((b) => ({
      id: String(b._id),
      nameOriginal: String(b.nameOriginal || ""),
      mobileNormalized: String(b.mobileNormalized || ""),
      emailLower: String(b.emailLower || ""),
      numericId: Number(b.numericId || 0),
      deletedAt: b.deletedAt ? new Date(b.deletedAt).toISOString() : null,
    }));

    return NextResponse.json({
      referralBonus: Number(settings.referralBonus ?? 20),
      referralEnabled: settings.referralEnabled !== false,
      users,
      banned,
      withdrawStats: {
        totalApprovedAmount: Number(approvedAgg[0]?.totalGross || 0),
        totalApprovedNet: Number(approvedAgg[0]?.totalNet || 0),
        totalApprovedCount: Number(approvedAgg[0]?.count || 0),
        totalPendingAmount: Number(pendingAgg[0]?.total || 0),
        totalPendingCount: Number(pendingAgg[0]?.count || 0),
        todayApprovedAmount: Number(todayAgg[0]?.total || 0),
        todayApprovedCount: Number(todayAgg[0]?.count || 0),
        recentApproved,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/refer-control error:", err);
    return NextResponse.json({ error: "ডাটা লোড করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!(await isAdmin(req))) {
      return NextResponse.json({ error: "অ্যাডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 401 });
    }

    const body = await req.json();
    const action = String(body.action || "");
    const db = await getDb();

    if (action === "update_global_refer") {
      const referralBonus = Math.max(0, Number(body.referralBonus ?? 20));
      const referralEnabled = body.referralEnabled !== false;
      await db.collection("site_settings").updateOne(
        { _id: "global" },
        { $set: { referralBonus, referralEnabled, updatedAt: new Date() } },
        { upsert: true }
      );
      return NextResponse.json({
        success: true,
        message: "রেফার বোনাস ৳" + referralBonus + " (" + (referralEnabled ? "চালু" : "বন্ধ") + ") সেভ হয়েছে।",
      });
    }

    if (action === "update_user_refer") {
      const id = String(body.id || "");
      if (!ObjectId.isValid(id)) {
        return NextResponse.json({ error: "সঠিক ইউজার আইডি পাওয়া যায়নি।" }, { status: 400 });
      }
      const updateDoc = {};
      if (body.customReferralBonus === "" || body.customReferralBonus === null || body.customReferralBonus === undefined) {
        updateDoc.customReferralBonus = null;
      } else {
        updateDoc.customReferralBonus = Math.max(0, Number(body.customReferralBonus));
      }
      if (typeof body.referralBlocked === "boolean") {
        updateDoc.referralBlocked = body.referralBlocked;
      }
      await db.collection("user").updateOne({ _id: new ObjectId(id) }, { $set: updateDoc });
      return NextResponse.json({ success: true, message: "ইউজারের রেফার সেটিংস আপডেট হয়েছে।" });
    }

    if (action === "delete_and_ban_user") {
      const id = String(body.id || "");
      if (!ObjectId.isValid(id)) {
        return NextResponse.json({ error: "সঠিক ইউজার আইডি পাওয়া যায়নি।" }, { status: 400 });
      }
      const objId = new ObjectId(id);
      const target = await db.collection("user").findOne({ _id: objId });
      if (!target) {
        return NextResponse.json({ error: "ইউজার পাওয়া যায়নি।" }, { status: 404 });
      }
      if (target.role === "admin") {
        return NextResponse.json({ error: "অ্যাডমিন অ্যাকাউন্ট ডিলিট করা যাবে না।" }, { status: 403 });
      }

      const nameOriginal = String(target.name || "").trim();
      const nameLower = nameOriginal.toLowerCase();
      const emailLower = String(target.email || "").trim().toLowerCase();
      const mobileNormalized = normalizeBdMobile(target.mobile || "");

      await db.collection("banned_identities").insertOne({
        nameOriginal,
        nameLower,
        emailLower,
        mobileNormalized,
        numericId: Number(target.numericId || 0),
        deletedAt: new Date(),
        reason: "Admin permanent delete & ban",
      });

      const strId = String(target._id);
      await Promise.all([
        db.collection("user").deleteOne({ _id: objId }),
        db.collection("session").deleteMany({ $or: [{ userId: strId }, { userId: objId }] }),
        db.collection("account").deleteMany({ $or: [{ userId: strId }, { userId: objId }] }),
      ]);

      return NextResponse.json({
        success: true,
        message: nameOriginal + " স্থায়ীভাবে ডিলিট ও ব্যান হয়েছে। ওই নাম/মোবাইল/ইমেইল দিয়ে আর অ্যাকাউন্ট করা যাবে না।",
      });
    }

    if (action === "unban_identity") {
      const id = String(body.id || "");
      if (!ObjectId.isValid(id)) {
        return NextResponse.json({ error: "সঠিক আইডি নয়।" }, { status: 400 });
      }
      await db.collection("banned_identities").deleteOne({ _id: new ObjectId(id) });
      return NextResponse.json({ success: true, message: "ব্যান তালিকা থেকে সরানো হয়েছে।" });
    }

    return NextResponse.json({ error: "অজানা অ্যাকশন।" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin/refer-control error:", err);
    return NextResponse.json({ error: "অ্যাকশন সম্পন্ন করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
