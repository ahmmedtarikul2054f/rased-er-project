import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getDb } from "@/lib/mongodb";

async function isAdmin(req) {
  const adminCookie = req.cookies.get("btw_admin_session")?.value;
  if (adminCookie && adminCookie.length > 5) return true;
  const user = await getCurrentUser();
  return Boolean(user && user.role === "admin");
}

/**
 * Formats a cell so Google Sheets & Excel keep the EXACT submitted value
 * without stripping leading zeros (017...), converting long UIDs to scientific
 * notation (6.15E+14), or turning strings into dates/formulas.
 */
function exactSheetCell(val) {
  const raw = String(val ?? "");
  if (!raw) return '""';

  const needsLiteralText =
    /^0\d+$/.test(raw) || // Leading zero numbers (e.g. 01712345678)
    /^\d{10,}$/.test(raw) || // Long numeric IDs (e.g. Facebook UID 100089..., 6155...)
    /^\d{1,4}[-/]\d{1,2}([-/]\d{1,4})?$/.test(raw) || // Date-like strings (e.g. 12/05)
    /^[=+\-@]/.test(raw); // Formula trigger characters

  if (needsLiteralText) {
    // Google Sheets & Excel exact text formula: ="EXACT_VALUE"
    const escapedInner = raw.replace(/"/g, '""');
    const formula = '="' + escapedInner + '"';
    return '"' + formula.replace(/"/g, '""') + '"';
  }

  return '"' + raw.replace(/"/g, '""') + '"';
}

export async function GET(req) {
  try {
    if (!(await isAdmin(req))) {
      return NextResponse.json({ error: "অ্যাডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 403 });
    }

    const type = req.nextUrl.searchParams.get("type") || "submissions";
    const platform = req.nextUrl.searchParams.get("platform") || "all";
    const userId = req.nextUrl.searchParams.get("userId") || "";
    const status = req.nextUrl.searchParams.get("status") || "all";
    const db = await getDb();

    let rows = [];
    let filename = "bd_top_work_sheet.csv";

    if (type === "submissions") {
      const filter = {};
      if (["facebook", "gmail", "instagram"].includes(platform)) filter.platform = platform;
      if (userId) filter.userId = userId;
      if (["pending", "approved", "rejected"].includes(status)) filter.status = status;

      const docs = await db
        .collection("account_submissions")
        .find(filter)
        .sort({ createdAt: -1 })
        .toArray();

      // Collect any dynamic custom field keys submitted by users in exact order
      const customKeySet = new Set();
      for (const d of docs) {
        const cf = d.customFields || d.fields || null;
        if (cf && typeof cf === "object" && !Array.isArray(cf)) {
          for (const k of Object.keys(cf)) {
            if (k) customKeySet.add(k);
          }
        }
      }
      const customKeys = Array.from(customKeySet);

      // Export ONLY submitted account fields (no user names/IDs), 100% verbatim
      const header = ["UID / Email / Username", "Password", "Cookies / 2FA / Extra", ...customKeys];
      rows.push(header);

      for (const d of docs) {
        const cf = (d.customFields || d.fields || {});
        const baseCols = [
          d.identifier ?? "",
          d.password ?? "",
          d.extraData ?? "",
        ];
        const extraCols = customKeys.map((k) => (cf && cf[k] !== undefined ? cf[k] : ""));
        rows.push([...baseCols, ...extraCols]);
      }

      const tag = userId ? "user_" + userId : platform;
      filename = "bd_top_work_" + tag + "_google_sheet.csv";
    } else if (type === "withdrawals") {
      const docs = await db.collection("withdrawals").find({}).sort({ createdAt: -1 }).toArray();
      rows.push(["User Name", "User ID", "Method", "Account Number", "Amount (BDT)", "Status", "Requested At"]);
      for (const w of docs) {
        rows.push([
          w.userName || "",
          w.userNumericId || w.userId || "",
          w.method || "",
          w.accountNumber || "",
          w.amount ?? 0,
          w.status || "pending",
          w.createdAt ? new Date(w.createdAt).toLocaleString("en-GB") : "",
        ]);
      }
      filename = "bd_top_work_withdrawals_google_sheet.csv";
    } else if (type === "users") {
      const docs = await db.collection("user").find({}).sort({ createdAt: -1 }).toArray();
      rows.push(["Name", "Numeric ID", "Email", "Mobile", "Balance (BDT)", "Active", "Referred By", "Joined At"]);
      for (const u of docs) {
        rows.push([
          u.name || "",
          u.numericId || "",
          u.email || "",
          u.mobile || "",
          u.balance ?? 0,
          u.isActive ? "Active" : "Inactive",
          u.referredBy || "",
          u.createdAt ? new Date(u.createdAt).toLocaleString("en-GB") : "",
        ]);
      }
      filename = "bd_top_work_users_google_sheet.csv";
    }

    // UTF-8 BOM + exact literal text encoding for Google Sheets
    const csvContent =
      "\uFEFF" + rows.map((r) => r.map(exactSheetCell).join(",")).join("\r\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="' + filename + '"',
      },
    });
  } catch (err) {
    console.error("GET /api/admin/export error:", err);
    return NextResponse.json({ error: "শিট ডাউনলোড ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}
