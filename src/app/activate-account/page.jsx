import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { getDb } from "@/lib/mongodb";
import { ActivateClient } from "./ActivateClient";

export default async function ActivateAccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await getSiteSettings();
  const db = await getDb();

  const rawActivations = await db
    .collection("activations")
    .find({
      $or: [{ userId: user.id }, { userNumericId: user.numericId }],
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .toArray();

  const activations = rawActivations.map((a) => ({
    id: String(a._id),
    amount: Number(a.amount || settings.activationFee),
    method: String(a.method || "bkash_manual"),
    senderNumber: String(a.senderNumber || ""),
    trxId: String(a.trxId || ""),
    status: String(a.status || "pending"),
    adminNote: String(a.adminNote || ""),
    createdAt: a.createdAt ? new Date(a.createdAt).toISOString() : "",
    reviewedAt: a.reviewedAt ? new Date(a.reviewedAt).toISOString() : "",
  }));

  return (
    <ActivateClient
      fee={settings.activationFee}
      isActive={user.isActive}
      activations={activations}
    />
  );
}
