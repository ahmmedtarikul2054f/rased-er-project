import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "./auth";
import { getDb } from "./mongodb";
export async function getCurrentUser() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });
    if (!session?.user)
        return null;
    const db = await getDb();
    const rawId = session.user.id;
    const query = ObjectId.isValid(rawId)
        ? { $or: [{ _id: new ObjectId(rawId) }, { id: rawId }, { email: session.user.email }] }
        : { $or: [{ id: rawId }, { email: session.user.email }] };
    const userDoc = await db.collection("user").findOne(query);
    if (!userDoc)
        return null;
    return {
        id: String(userDoc._id),
        name: String(userDoc.name || ""),
        email: String(userDoc.email || ""),
        image: userDoc.image || null,
        numericId: Number(userDoc.numericId || 34408),
        referralCode: String(userDoc.referralCode || userDoc.numericId || "34408"),
        referredBy: userDoc.referredBy ? String(userDoc.referredBy) : null,
        mobile: String(userDoc.mobile || ""),
        balance: Number(userDoc.balance || 0),
        isActive: Boolean(userDoc.isActive),
        role: userDoc.role === "admin" ? "admin" : "user",
        createdAt: userDoc.createdAt ? new Date(userDoc.createdAt).toISOString() : new Date().toISOString(),
    };
}
