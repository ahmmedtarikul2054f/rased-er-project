import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
export async function GET() {
    try {
        const db = await getDb();
        const entries = await db
            .collection("leaderboard_entries")
            .find({})
            .sort({ rank: 1 })
            .limit(20)
            .toArray();
        return NextResponse.json({
            entries: entries.map((e) => ({
                id: String(e._id),
                rank: Number(e.rank),
                name: String(e.name),
                referrals: Number(e.referrals),
                salary: Number(e.salary),
                address: String(e.address),
                mobileMasked: String(e.mobileMasked),
                avatar: String(e.avatar || ""),
            })),
        });
    }
    catch (err) {
        console.error("GET /api/leaderboard error:", err);
        return NextResponse.json({ error: "লিডারবোর্ড লোড করা যায়নি।" }, { status: 500 });
    }
}
