import { getCurrentAdmin } from "@/lib/admin-auth";
import { AdminPortalClient } from "./AdminPortalClient";

export default async function SecretAdminPage() {
  const admin = await getCurrentAdmin();
  return <AdminPortalClient initialAdmin={admin} />;
}
