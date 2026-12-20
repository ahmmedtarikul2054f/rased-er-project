import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/admin-auth";

const PLATFORM_HEADERS = {
  facebook: { id: "ID", password: "Password", extra: "Cookies" },
  gmail: { id: "Gmail", password: "Password", extra: "Recovery Mail" },
  instagram: { id: "Username", password: "Password", extra: "2FA / Email" },
};

function csvEscape(val) {
  const s = val === undefined || val === null ? "" : String(val);
  if (/[",\r\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export async function GET(req) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const rawPlat = (
      searchParams.get("platform") ||
      searchParams.get("type") ||
      searchParams.get("project") ||
      ""
    ).trim();
    const safePlat = rawPlat.replace(/[^a-z0-9_-]/gi, "");
    const platform = safePlat.toLowerCase();
    const userId = searchParams.get("userId");

    const db = await getDb();

    const filter = {};
    if (safePlat && platform !== "all") {
      const platRx = new RegExp("^" + safePlat + "$", "i");
      filter.$or = [{ platform: platRx }, { type: platRx }];
    }

    if (userId) {
      const uidStr = String(userId);
      const idMatches = [uidStr];
      if (ObjectId.isValid(uidStr)) {
        idMatches.push(new ObjectId(uidStr));
      }
      filter.userId = { $in: idMatches };
    }

    const items = await db
      .collection("account_submissions")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    const settingsDoc = await db.collection("settings").findOne({ _id: "global" });
    const customColsSet = new Set();

    const cfgFields = settingsDoc?.platformConfigs?.[platform]?.customFields;
    if (Array.isArray(cfgFields)) {
      cfgFields.forEach((f) => {
        const name = typeof f === "string" ? f : f?.label || f?.name;
        if (name) customColsSet.add(String(name));
      });
    }

    items.forEach((item) => {
      const obj =
        item.customFields && typeof item.customFields === "object"
          ? item.customFields
          : item.customValues && typeof item.customValues === "object"
          ? item.customValues
          : item.extraData && typeof item.extraData === "object"
          ? item.extraData
          : null;
      if (obj) {
        Object.keys(obj).forEach((k) => {
          if (k && String(obj[k] ?? "").trim() !== "") customColsSet.add(k);
        });
      }
    });

    const customCols = Array.from(customColsSet);
    const h = PLATFORM_HEADERS[platform] || PLATFORM_HEADERS.facebook;

    const hasExtra = items.some((item) => {
      const v =
        typeof item.extraData === "string"
          ? item.extraData
          : item.cookies ||
            item.cookie ||
            item.extraInfo ||
            item.extra ||
            item.twoFa ||
            item.recoveryEmail ||
            "";
      return String(v).trim() !== "";
    });

    const headers = [h.id, h.password];
    if (hasExtra) headers.push(h.extra);
    customCols.forEach((c) => headers.push(c));

    const lines = [headers.map(csvEscape).join(",")];

    for (const item of items) {
      const idVal =
        item.accountIdentifier ||
        item.accountId ||
        item.identifier ||
        item.uid ||
        item.email ||
        item.username ||
        "";
      const passVal = item.password || item.pass || "";
      const extraVal =
        typeof item.extraData === "string"
          ? item.extraData
          : item.cookies ||
            item.cookie ||
            item.extraInfo ||
            item.extra ||
            item.twoFa ||
            item.recoveryEmail ||
            "";

      const customObj =
        item.customFields && typeof item.customFields === "object"
          ? item.customFields
          : item.customValues && typeof item.customValues === "object"
          ? item.customValues
          : item.extraData && typeof item.extraData === "object"
          ? item.extraData
          : {};

      const row = [idVal, passVal];
      if (hasExtra) row.push(extraVal);
      customCols.forEach((c) => row.push(customObj[c] ?? ""));

      lines.push(row.map(csvEscape).join(","));
    }

    const csvContent = "\uFEFF" + lines.join("\r\n");
    const filename = (platform || "all") + "-" + (userId ? "user" : "all") + "-sheet.csv";

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="' + filename + '"',
      },
    });
  } catch (err) {
    console.error("export error:", err);
    return NextResponse.json({ error: "এক্সপোর্ট করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
