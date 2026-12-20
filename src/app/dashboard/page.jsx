import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { getDb } from "@/lib/mongodb";
import { AppShell } from "@/components/AppShell";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await getSiteSettings();
  const db = await getDb();

  const latestDoc = await db
    .collection("activations")
    .findOne(
      { $or: [{ userId: user.id }, { userNumericId: user.numericId }] },
      { sort: { createdAt: -1 } }
    );

  const latestActivation = latestDoc
    ? {
        status: String(latestDoc.status || "pending"),
        trxId: String(latestDoc.trxId || ""),
        adminNote: String(latestDoc.adminNote || ""),
      }
    : null;

  return (
    <AppShell user={user}>
      <DashboardClient user={user} settings={settings} latestActivation={latestActivation} />
    </AppShell>
  );
}
