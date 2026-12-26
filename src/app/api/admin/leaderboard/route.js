import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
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
    const [entriesRaw, usersRaw] = await Promise.all([
      db.collection("leaderboard_entries").find({}).sort({ rank: 1, createdAt: 1 }).toArray(),
      db.collection("user").find({ role: { $ne: "admin" } }).sort({ createdAt: -1 }).limit(200).toArray(),
    ]);

    return NextResponse.json({
      entries: entriesRaw.map((e) => ({
        id: String(e._id),
        rank: Number(e.rank || 1),
        name: String(e.name || ""),
        referrals: Number(e.referrals || 0),
        salary: Number(e.salary || 0),
        address: String(e.address || ""),
        mobileMasked: String(e.mobileMasked || ""),
        avatar: String(e.avatar || ""),
      })),
      users: usersRaw.map((u) => ({
        id: String(u._id),
        name: String(u.name || ""),
        numericId: Number(u.numericId || 0),
        mobile: String(u.mobile || ""),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/leaderboard error:", err);
    return NextResponse.json({ error: "লিডারবোর্ড লোড করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    if (!(await isAdmin(req))) {
      return NextResponse.json({ error: "অ্যাডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 401 });
    }
    const body = await req.json();
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim();
    const rank = Math.max(1, Number(body.rank || 1));
    const referrals = Math.max(0, Number(body.referrals || 0));
    const salary = Math.max(0, Number(body.salary || 0));
    const address = String(body.address || "বাংলাদেশ").trim();
    const mobileMasked = String(body.mobileMasked || "017****0000").trim();
    const avatar = String(body.avatar || "").trim();

    if (!name) {
      return NextResponse.json({ error: "নাম লিখুন।" }, { status: 400 });
    }

    const db = await getDb();
    const doc = {
      rank,
      name,
      referrals,
      salary,
      address,
      mobileMasked,
      avatar,
      updatedAt: new Date(),
    };

    if (id && ObjectId.isValid(id)) {
      await db.collection("leaderboard_entries").updateOne({ _id: new ObjectId(id) }, { $set: doc });
      return NextResponse.json({ success: true, message: "লিডারবোর্ড আপডেট হয়েছে!" });
    }

    await db.collection("leaderboard_entries").insertOne({ ...doc, createdAt: new Date() });
    return NextResponse.json({ success: true, message: "লিডারবোর্ডে নতুন নাম যুক্ত হয়েছে!" });
  } catch (err) {
    console.error("POST /api/admin/leaderboard error:", err);
    return NextResponse.json({ error: "সেভ করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    if (!(await isAdmin(req))) {
      return NextResponse.json({ error: "অ্যাডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 401 });
    }
    const id = req.nextUrl.searchParams.get("id") || "";
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "সঠিক আইডি নয়।" }, { status: 400 });
    }
    const db = await getDb();
    await db.collection("leaderboard_entries").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true, message: "লিডারবোর্ড থেকে মুছে ফেলা হয়েছে।" });
  } catch (err) {
    console.error("DELETE /api/admin/leaderboard error:", err);
    return NextResponse.json({ error: "ডিলিট করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
