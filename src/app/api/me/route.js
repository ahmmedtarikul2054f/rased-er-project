import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
export async function GET() {
    try {
        const user = await getCurrentUser();
        const settings = await getSiteSettings();
        if (!user) {
            return NextResponse.json({ user: null, settings }, { status: 200 });
        }
        return NextResponse.json({ user, settings }, { status: 200 });
    }
    catch (err) {
        console.error("GET /api/me error:", err);
        return NextResponse.json({ error: "সার্ভার ত্রুটি হয়েছে।" }, { status: 500 });
    }
}
