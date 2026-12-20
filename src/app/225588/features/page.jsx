import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminFeaturesClient from "./AdminFeaturesClient";

export default async function AdminFeaturesPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/225588");
  return <AdminFeaturesClient adminEmail={admin.email} />;
}