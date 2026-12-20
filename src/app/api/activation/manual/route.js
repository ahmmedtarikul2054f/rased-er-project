import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/settings";
const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
export async function POST(req) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "অনুগ্রহ করে প্রথমে লগইন করুন।" }, { status: 401 });
        }
        if (user.isActive) {
            return NextResponse.json({ error: "আপনার অ্যাকাউন্ট ইতিমধ্যেই একটিভ আছে।" }, { status: 400 });
        }
        const formData = await req.formData();
        const senderNumber = String(formData.get("senderNumber") || "").trim();
        const trxId = String(formData.get("trxId") || "").trim().toUpperCase();
        const file = formData.get("screenshot");
        if (!/^01[3-9]\d{8}$/.test(senderNumber)) {
            return NextResponse.json({ error: "সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)।" }, { status: 400 });
        }
        if (trxId.length < 6) {
            return NextResponse.json({ error: "সঠিক বিকাশ TrxID দিন।" }, { status: 400 });
        }
        const db = await getDb();
        const dup = await db.collection("activations").findOne({ trxId });
        if (dup) {
            return NextResponse.json({ error: "এই TrxID ইতিমধ্যেই ব্যবহার করা হয়েছে।" }, { status: 409 });
        }
        let screenshotPath = "";
        if (file && file.size > 0) {
            if (!ALLOWED_MIMES.has(file.type)) {
                return NextResponse.json({ error: "শুধুমাত্র JPG, PNG বা WEBP ছবি আপলোড করুন।" }, { status: 400 });
            }
            if (file.size > MAX_SIZE_BYTES) {
                return NextResponse.json({ error: "ছবির সাইজ ৫ এমবি-র কম হতে হবে।" }, { status: 400 });
            }
            const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
            const fileName = `act_${user.numericId}_${crypto.randomBytes(6).toString("hex")}.${ext}`;
            const uploadDir = path.join(process.cwd(), "public", "uploads", "activations");
            await mkdir(uploadDir, { recursive: true });
            const buffer = Buffer.from(await file.arrayBuffer());
            await writeFile(path.join(uploadDir, fileName), buffer);
            screenshotPath = `/uploads/activations/${fileName}`;
        }
        const settings = await getSiteSettings();
        await db.collection("activations").insertOne({
            userId: user.id,
            userName: user.name,
            userNumericId: user.numericId,
            method: "bkash_manual",
            amount: settings.activationFee,
            senderNumber,
            trxId,
            screenshotPath,
            status: "pending",
            createdAt: new Date(),
        });
        return NextResponse.json({
            success: true,
            message: "আপনার অ্যাক্টিভেশন রিকোয়েস্ট সফলভাবে জমা হয়েছে। এডমিন যাচাই করে অ্যাকাউন্ট একটিভ করে দেবেন।",
        });
    }
    catch (err) {
        console.error("POST /api/activation/manual error:", err);
        return NextResponse.json({ error: "রিকোয়েস্ট জমা দিতে সমস্যা হয়েছে।" }, { status: 500 });
    }
}
