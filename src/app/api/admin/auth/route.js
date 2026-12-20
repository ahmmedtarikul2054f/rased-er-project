import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  ensureDefaultAdmin,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export async function POST(req) {
  try {
    await ensureDefaultAdmin();
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "ইমেইল এবং পাসওয়ার্ড দিন।" }, { status: 400 });
    }

    const db = await getDb();
    const admin = await db.collection("admins").findOne({ email });
    if (!admin || !verifyAdminPassword(password, admin.passwordHash)) {
      return NextResponse.json({ error: "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।" }, { status: 401 });
    }

    const token = createAdminToken(String(admin._id));
    const res = NextResponse.json({
      success: true,
      admin: { id: String(admin._id), name: admin.name, email: admin.email },
    });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("POST /api/admin/auth error:", err);
    return NextResponse.json({ error: "লগইন করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
