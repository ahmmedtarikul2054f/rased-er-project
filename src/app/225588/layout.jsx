import React from "react";
import { cookies } from "next/headers";
import "./admin-ui.css";
import AdminProShell from "./AdminProShell";

export default async function SecretAdminLayout({ children }) {
  const cookieStore = await cookies();
  const hasSession = Boolean(cookieStore.get("btw_admin_session")?.value);

  return <AdminProShell hasSession={hasSession}>{children}</AdminProShell>;
}