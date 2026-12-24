import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { getTypingUnlockStatus, getMathUnlockStatus } from "@/lib/task-gates";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
    const db = await getDb();
    const [typing, math] = await Promise.all([
      getTypingUnlockStatus(db, user),
      getMathUnlockStatus(db, user),
    ]);
    return NextResponse.json({ typing, math });
  } catch (err) {
    console.error("GET /api/task-gates error:", err);
    return NextResponse.json({ error: "স্ট্যাটাস লোড করা যায়নি।" }, { status: 500 });
  }
}