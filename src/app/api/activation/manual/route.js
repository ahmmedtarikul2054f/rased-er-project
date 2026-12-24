import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/settings";

const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "অনুগ্রহ করে প্রথমে লগইন করুন।" }, { status: 401 });
    }
    if (user.isActive) {
      return NextResponse.json({ error: "আপনার অ্যাকাউন্ট ইতিমধ্যেই একটিভ আছে।" }, { status: 400 });
    }

    const contentType = req.headers.get("content-type") || "";
    let senderNumber = "";
    let trxId = "";
    let method = "bkash_manual";
    let screenshotPath = "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      senderNumber = String(body.senderNumber || "").trim();
      trxId = String(body.trxId || "").trim().toUpperCase();
      method = String(body.method || "bkash_manual").trim();
    } else {
      const formData = await req.formData();
      senderNumber = String(formData.get("senderNumber") || "").trim();
      trxId = String(formData.get("trxId") || "").trim().toUpperCase();
      method = String(formData.get("method") || "bkash_manual").trim();
      const file = formData.get("screenshot");
      if (file && typeof file === "object" && file.size > 0) {
        if (!ALLOWED_MIMES.has(file.type)) {
          return NextResponse.json({ error: "শুধুমাত্র JPG, PNG বা WEBP ছবি আপলোড করুন।" }, { status: 400 });
        }
        if (file.size <= MAX_SIZE_BYTES) {
          const buffer = Buffer.from(await file.arrayBuffer());
          screenshotPath = "data:" + file.type + ";base64," + buffer.toString("base64");
        }
      }
    }

    if (!/^01[3-9]\d{8}$/.test(senderNumber.replace(/\D/g, ""))) {
      return NextResponse.json(
        { error: "সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)।" },
        { status: 400 }
      );
    }
    if (trxId.length < 6) {
      return NextResponse.json({ error: "সঠিক Transaction ID (TrxID) দিন।" }, { status: 400 });
    }

    const db = await getDb();
    const dup = await db.collection("activations").findOne({ trxId });
    if (dup) {
      return NextResponse.json({ error: "এই TrxID ইতিমধ্যেই ব্যবহার করা হয়েছে।" }, { status: 409 });
    }

    const existingPending = await db.collection("activations").findOne({
      userId: user.id,
      status: "pending",
    });
    if (existingPending) {
      return NextResponse.json(
        { error: "আপনার একটি অ্যাক্টিভেশন রিকোয়েস্ট ইতিমধ্যেই পেন্ডিং আছে।" },
        { status: 409 }
      );
    }

    const settings = await getSiteSettings();
    await db.collection("activations").insertOne({
      userId: user.id,
      userName: user.name,
      userNumericId: user.numericId,
      method,
      amount: Number(settings.activationFee ?? 50),
      senderNumber,
      trxId,
      screenshotPath,
      status: "pending",
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      activated: false,
      message: "আপনার অ্যাক্টিভেশন রিকোয়েস্ট সফলভাবে জমা হয়েছে। অ্যাডমিন যাচাই করে ম্যানুয়ালি অ্যাকাউন্ট একটিভ করে দেবেন।",
    });
  } catch (err) {
    console.error("POST /api/activation/manual error:", err);
    return NextResponse.json({ error: "রিকোয়েস্ট জমা দিতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
