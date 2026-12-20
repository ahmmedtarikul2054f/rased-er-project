import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";
    const updateFields = {};

    if (contentType.includes("application/json")) {
      const body = await req.json();
      if (body.name !== undefined) {
        const cleanName = String(body.name || "").trim();
        if (cleanName.length < 2) {
          return NextResponse.json({ error: "সঠিক পূর্ণ নাম দিন।" }, { status: 400 });
        }
        updateFields.name = cleanName;
      }
      if (body.removeAvatar === true) {
        updateFields.image = null;
      } else if (typeof body.avatarDataUrl === "string" && body.avatarDataUrl.startsWith("data:image/")) {
        if (body.avatarDataUrl.length > 600000) {
          return NextResponse.json({ error: "ছবির সাইজ অনেক বড়, আরেকটি ছবি দিন।" }, { status: 400 });
        }
        updateFields.image = body.avatarDataUrl;
      }
    } else {
      const formData = await req.formData();
      const name = String(formData.get("name") || "").trim();
      if (name.length >= 2) updateFields.name = name;
      const avatarDataUrl = String(formData.get("avatarDataUrl") || "");
      if (avatarDataUrl.startsWith("data:image/")) {
        updateFields.image = avatarDataUrl;
      }
    }

    if (Object.keys(updateFields).length === 0) {
      return NextResponse.json({ error: "আপডেট করার মতো কোনো তথ্য পাওয়া যায়নি।" }, { status: 400 });
    }

    const db = await getDb();
    const userFilter = ObjectId.isValid(user.id)
      ? { _id: new ObjectId(user.id) }
      : { email: user.email };

    await db.collection("user").updateOne(userFilter, { $set: updateFields });

    return NextResponse.json({
      success: true,
      image: updateFields.image !== undefined ? updateFields.image : user.image,
      message: "প্রোফাইল সফলভাবে আপডেট হয়েছে।",
    });
  } catch (err) {
    console.error("POST /api/settings error:", err);
    return NextResponse.json({ error: "সেটিংস আপডেট করা যায়নি।" }, { status: 500 });
  }
}