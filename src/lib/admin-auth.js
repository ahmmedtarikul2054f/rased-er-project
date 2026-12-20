import crypto from "crypto";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export const ADMIN_COOKIE_NAME = "btw_admin_session";
const SECRET = process.env.BETTER_AUTH_SECRET || "dev-fallback-secret-change-in-production-32chars";

export function hashAdminPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyAdminPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, key] = stored.split(":");
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createAdminToken(adminId) {
  const payload = Buffer.from(
    JSON.stringify({ id: String(adminId), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data?.id || Date.now() > Number(data.exp || 0)) return null;
    return data;
  } catch {
    return null;
  }
}

export async function ensureDefaultAdmin() {
  const db = await getDb();
  const count = await db.collection("admins").countDocuments();
  if (count === 0) {
    await db.collection("admins").insertOne({
      name: "Super Admin",
      email: "admin@bdtopwork.com",
      passwordHash: hashAdminPassword("Admin@225588"),
      createdAt: new Date(),
    });
  }
}

export async function getCurrentAdmin() {
  try {
    await ensureDefaultAdmin();
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const verified = verifyAdminToken(token);
    if (!verified?.id || !ObjectId.isValid(verified.id)) return null;

    const db = await getDb();
    const doc = await db.collection("admins").findOne({ _id: new ObjectId(verified.id) });
    if (!doc) return null;

    return {
      id: String(doc._id),
      name: String(doc.name || "Admin"),
      email: String(doc.email || ""),
      createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    };
  } catch {
    return null;
  }
}
