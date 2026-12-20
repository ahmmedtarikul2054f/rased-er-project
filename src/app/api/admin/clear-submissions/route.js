import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/admin-auth";

export async function POST(req) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { platform, userId } = body || {};

    const db = await getDb();

    // শুধু approved ও rejected ডিলিট হবে — pending ও ব্যালেন্স ১০০% সেফ থাকবে
    const filter = {
      status: { $in: ["approved", "rejected", "Approved", "Rejected"] },
    };

    if (platform && String(platform).toLowerCase() !== "all") {
      const safePlat = String(platform).replace(/[^a-z0-9_-]/gi, "");
      if (safePlat) {
        const platRx = new RegExp("^" + safePlat + "$", "i");
        filter.$or = [{ platform: platRx }, { type: platRx }];
      }
    }

    if (userId) {
      const uidStr = String(userId);
      const idMatches = [uidStr];
      if (ObjectId.isValid(uidStr)) {
        idMatches.push(new ObjectId(uidStr));
      }
      filter.userId = { $in: idMatches };
    }

    const result = await db.collection("account_submissions").deleteMany(filter);

    return NextResponse.json({
      ok: true,
      deletedCount: result.deletedCount || 0,
    });
  } catch (err) {
    console.error("clear-submissions error:", err);
    return NextResponse.json({ error: "ক্লিয়ার করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
