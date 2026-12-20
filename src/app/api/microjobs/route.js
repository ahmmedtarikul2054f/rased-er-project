import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
        }
        const db = await getDb();
        const jobs = await db
            .collection("microjobs")
            .find({ isAvailable: true })
            .sort({ createdAt: -1 })
            .toArray();
        const mySubs = await db
            .collection("microjob_submissions")
            .find({ userId: user.id })
            .toArray();
        const submittedMap = new Map(mySubs.map((s) => [String(s.jobId), String(s.status)]));
        return NextResponse.json({
            jobs: jobs.map((j) => ({
                id: String(j._id),
                title: j.title,
                description: j.description || "",
                reward: Number(j.reward || 1),
                targetUrl: j.targetUrl || "",
                thumbnail: j.thumbnail || "",
                category: j.category || "Task",
                submissionStatus: submittedMap.get(String(j._id)) || null,
            })),
        });
    }
    catch (err) {
        console.error("GET /api/microjobs error:", err);
        return NextResponse.json({ error: "মাইক্রোজব লোড করা যায়নি।" }, { status: 500 });
    }
}
export async function POST(req) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
        }
        const body = await req.json();
        const jobId = String(body.jobId || "").trim();
        const proofText = String(body.proofText || "").trim();
        if (!ObjectId.isValid(jobId) || proofText.length < 3) {
            return NextResponse.json({ error: "কাজের সঠিক প্রুফ দিন।" }, { status: 400 });
        }
        const db = await getDb();
        const job = await db.collection("microjobs").findOne({ _id: new ObjectId(jobId), isAvailable: true });
        if (!job) {
            return NextResponse.json({ error: "কাজটি পাওয়া যায়নি।" }, { status: 404 });
        }
        const exists = await db.collection("microjob_submissions").findOne({
            userId: user.id,
            jobId,
        });
        if (exists) {
            return NextResponse.json({ error: "আপনি ইতিমধ্যেই এই কাজটি সাবমিট করেছেন।" }, { status: 409 });
        }
        await db.collection("microjob_submissions").insertOne({
            jobId,
            jobTitle: job.title,
            userId: user.id,
            userName: user.name,
            reward: Number(job.reward || 1),
            proofText,
            status: "pending",
            createdAt: new Date(),
        });
        return NextResponse.json({
            success: true,
            message: "কাজের প্রুফ সফলভাবে জমা হয়েছে!",
        });
    }
    catch (err) {
        console.error("POST /api/microjobs error:", err);
        return NextResponse.json({ error: "সাবমিট করতে সমস্যা হয়েছে।" }, { status: 500 });
    }
}
