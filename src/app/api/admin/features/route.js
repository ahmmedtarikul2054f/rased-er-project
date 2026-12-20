import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/admin-auth";

export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = await getDb();
    const settingsDoc = await db.collection("settings").findOne({ _id: "global" });
    const jobs = await db.collection("micro_jobs").find({}).sort({ createdAt: -1 }).toArray();
    const proofs = await db.collection("micro_job_proofs").find({}).sort({ createdAt: -1 }).toArray();
    const giftCodes = await db.collection("gift_codes").find({}).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      featureConfigs: settingsDoc?.featureConfigs || {},
      jobs: jobs.map((j) => ({ ...j, _id: String(j._id) })),
      proofs: proofs.map((p) => ({ ...p, _id: String(p._id) })),
      giftCodes: giftCodes.map((g) => ({ ...g, _id: String(g._id) })),
    });
  } catch (err) {
    console.error("admin features GET error:", err);
    return NextResponse.json({ error: "Failed to load" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { action } = body;
    const db = await getDb();

    if (action === "save_feature_config") {
      const { section, data } = body;
      if (!section || !data) return NextResponse.json({ error: "Invalid data" }, { status: 400 });
      await db.collection("settings").updateOne(
        { _id: "global" },
        { $set: { [`featureConfigs.${section}`]: data, updatedAt: new Date() } },
        { upsert: true }
      );
      return NextResponse.json({ ok: true });
    }

    if (action === "review_job") {
      const { jobId, status } = body; // "active" | "rejected"
      if (!ObjectId.isValid(jobId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
      await db.collection("micro_jobs").updateOne(
        { _id: new ObjectId(jobId) },
        { $set: { status, reviewedAt: new Date() } }
      );
      return NextResponse.json({ ok: true });
    }

    if (action === "review_proof") {
      const { proofId, status } = body; // "approved" | "rejected"
      if (!ObjectId.isValid(proofId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
      const proof = await db.collection("micro_job_proofs").findOne({ _id: new ObjectId(proofId) });
      if (!proof || proof.status !== "pending") {
        return NextResponse.json({ error: "Already reviewed" }, { status: 400 });
      }
      await db.collection("micro_job_proofs").updateOne(
        { _id: proof._id },
        { $set: { status, reviewedAt: new Date() } }
      );
      if (status === "approved") {
        const uid = String(proof.userId);
        const userFilter = ObjectId.isValid(uid)
          ? { $or: [{ _id: new ObjectId(uid) }, { _id: uid }, { id: uid }] }
          : { $or: [{ _id: uid }, { id: uid }] };
        await db.collection("user").updateOne(userFilter, { $inc: { balance: Number(proof.reward || 0) } });
        if (ObjectId.isValid(proof.jobId)) {
          await db.collection("micro_jobs").updateOne(
            { _id: new ObjectId(proof.jobId) },
            { $inc: { completedCount: 1 } }
          );
        }
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "create_gift_code") {
      const code = String(body.code || "").trim().toUpperCase();
      const amount = Number(body.amount || 0);
      const maxUses = Number(body.maxUses || 100);
      if (!code || amount <= 0) return NextResponse.json({ error: "কোড ও টাকা দিন।" }, { status: 400 });
      const exists = await db.collection("gift_codes").findOne({ code });
      if (exists) return NextResponse.json({ error: "এই কোডটি আগে থেকেই আছে।" }, { status: 400 });
      await db.collection("gift_codes").insertOne({
        code,
        amount,
        maxUses,
        usedCount: 0,
        active: true,
        createdAt: new Date(),
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "toggle_gift_code") {
      const { id, active } = body;
      await db.collection("gift_codes").updateOne({ _id: new ObjectId(id) }, { $set: { active: Boolean(active) } });
      return NextResponse.json({ ok: true });
    }

    if (action === "delete_gift_code") {
      await db.collection("gift_codes").deleteOne({ _id: new ObjectId(body.id) });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("admin features POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}