import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "./auth";
import { withMongoRetry, resetMongoClient, isMongoTransientError } from "./mongodb";

export async function getCurrentUser() {
  const hdrs = await headers();
  let session = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      session = await auth.api.getSession({ headers: hdrs });
      break;
    } catch (err) {
      if (attempt < 2 && isMongoTransientError(err)) {
        resetMongoClient();
        await new Promise((r) => setTimeout(r, 150 * (attempt + 1)));
        continue;
      }
      if (attempt < 2) {
        resetMongoClient();
        await new Promise((r) => setTimeout(r, 150 * (attempt + 1)));
        continue;
      }
      console.error("[getCurrentUser] session error after retries:", err?.message || err);
      return null;
    }
  }

  if (!session?.user) return null;

  try {
    const userDoc = await withMongoRetry(async (db) => {
      const rawId = session.user.id;
      const query = ObjectId.isValid(rawId)
        ? { $or: [{ _id: new ObjectId(rawId) }, { id: rawId }, { email: session.user.email }] }
        : { $or: [{ id: rawId }, { email: session.user.email }] };
      return db.collection("user").findOne(query);
    });

    if (!userDoc) return null;

    return {
      id: String(userDoc._id),
      name: String(userDoc.name || ""),
      email: String(userDoc.email || ""),
      image: userDoc.image ? String(userDoc.image) : null,
      numericId: Number(userDoc.numericId || 34408),
      referralCode: String(userDoc.referralCode || userDoc.numericId || "34408"),
      referredBy: userDoc.referredBy ? String(userDoc.referredBy) : null,
      mobile: String(userDoc.mobile || ""),
      balance: Number(userDoc.balance || 0),
      isActive: Boolean(userDoc.isActive),
      role: userDoc.role === "admin" ? "admin" : "user",
      createdAt: userDoc.createdAt
        ? new Date(userDoc.createdAt).toISOString()
        : new Date().toISOString(),
    };
  } catch (err) {
    console.error("[getCurrentUser] user lookup error:", err?.message || err);
    return null;
  }
}