import { NextResponse } from "next/server";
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
    const trxId = String(body.trxId || "").trim().toUpperCase();

    if (!/^01[3-9]\d{8}$/.test(senderNumber.replace(/\D/g, ""))) {
      return NextResponse.json(
        { error: "সঠিক ১১ ডিজিটের নগদ নাম্বার দিন (যেমন: 017XXXXXXXX)।" },
        { status: 400 }
      );
    }
    if (trxId.length < 6) {
      return NextResponse.json({ error: "সঠিক নগদ Transaction ID (TrxID) দিন।" }, { status: 400 });
    }

    const db = await getDb();
    const dupTrx = await db.collection("activations").findOne({ trxId });
    if (dupTrx) {
      return NextResponse.json({ error: "এই TrxID ইতিমধ্যেই ব্যবহার করা হয়েছে।" }, { status: 409 });
    }

    const existingPending = await db.collection("activations").findOne({
      userId: user.id,
      status: "pending",
    });
    if (existingPending) {
      return NextResponse.json(
        { error: "আপনার একটি অ্যাক্টিভেশন রিকোয়েস্ট ইতিমধ্যেই পেন্ডিং আছে। অ্যাডমিন অ্যাপ্রুভ করা পর্যন্ত অপেক্ষা করুন।" },
        { status: 409 }
      );
    }

    const settings = await getSiteSettings();
    await db.collection("activations").insertOne({
      userId: user.id,
      userName: user.name,
      userNumericId: user.numericId,
      method: "nagad_manual",
      amount: Number(settings.activationFee ?? 50),
      senderNumber,
      trxId,
      status: "pending",
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      activated: false,
      message: "আপনার নগদ পেমেন্ট রিকোয়েস্ট জমা হয়েছে। অ্যাডমিন যাচাই করে ম্যানুয়ালি অ্যাকাউন্ট একটিভ করে দেবেন।",
    });
  } catch (err) {
    console.error("POST /api/activation/nagad error:", err);
    return NextResponse.json({ error: "নগদ পেমেন্ট জমা দিতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
