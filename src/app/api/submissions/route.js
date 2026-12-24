import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/settings";
const submitSchema = z.object({
    platform: z.enum(["facebook", "gmail", "instagram"]),
    identifier: z.string().min(3, "সঠিক আইডি/ইমেইল/ইউজারনেম দিন।"),
    password: z.string().min(3, "সঠিক পাসওয়ার্ড দিন।"),
    extraData: z.string().optional().default(""),
  customFields: z.record(z.string(), z.string()).optional().default({}),
});
export async function GET(req) {
    try {
        const user = await getCurrentUser();
        if (!user)
            return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
        const platform = req.nextUrl.searchParams.get("platform");
        const db = await getDb();
        const filter = { userId: user.id };
        if (platform && ["facebook", "gmail", "instagram"].includes(platform)) {
            filter.platform = platform;
        }
        const items = await db
            .collection("account_submissions")
            .find(filter)
            .sort({ createdAt: -1 })
            .limit(100)
            .toArray();
        return NextResponse.json({
            items: items.map((doc) => ({
                id: String(doc._id),
                platform: doc.platform,
                identifier: doc.identifier,
                extraData: doc.extraData || "",
        customFields: doc.customFields || {},
                rate: Number(doc.rate || 0),
                approvedAmount: doc.status === "approved" ? Number(doc.approvedAmount ?? doc.rate ?? 0) : 0,
                status: doc.status,
                createdAt: doc.createdAt,
            })),
        });
    }
    catch (err) {
        console.error("GET /api/submissions error:", err);
        return NextResponse.json({ error: "হিস্ট্রি লোড করা যায়নি।" }, { status: 500 });
    }
}
export async function POST(req) {
    try {
        const user = await getCurrentUser();
        if (!user)
            return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
        const json = await req.json();
        const parsed = submitSchema.safeParse(json);
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.issues[0]?.message || "সঠিক তথ্য দিন।" }, { status: 400 });
        }
        const { platform, identifier, password, extraData, customFields } = parsed.data;
        const settings = await getSiteSettings();

    // STRICT_ADMIN_PASSWORD_CHECK
    const expectedPass = String(
      settings?.platformConfigs?.[platform]?.password ||
      settings?.platforms?.[platform]?.password ||
      settings?.passwords?.[platform] ||
      settings?.[platform + "Password"] ||
      settings?.projectPassword ||
      ""
    ).trim();
    if (expectedPass && String(password || "").trim() !== expectedPass) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড ভুল হয়েছে! অ্যাডমিনের দেওয়া আজকের সঠিক পাসওয়ার্ড ছাড়া সাবমিট করা যাবে না।" },
        { status: 400 }
      );
    }

        const rate = settings.rates[platform];
        const db = await getDb();
        await db.collection("account_submissions").insertOne({
            userId: user.id,
            userName: user.name,
            userNumericId: user.numericId,
            platform,
            identifier: identifier.trim(),
            password: password.trim(),
            extraData: extraData.trim(),
      customFields: customFields || {},
            rate,
            status: "pending",
            createdAt: new Date(),
        });
        return NextResponse.json({
            success: true,
            message: "সফলভাবে সাবমিট হয়েছে! এডমিন যাচাই করে ব্যালেন্স যুক্ত করবেন।",
        });
    }
    catch (err) {
        console.error("POST /api/submissions error:", err);
        return NextResponse.json({ error: "সাবমিট করতে সমস্যা হয়েছে।" }, { status: 500 });
    }
}
