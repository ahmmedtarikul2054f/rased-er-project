import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { SettingsClient } from "./SettingsClient";
export default async function SettingsPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    return (<AppShell user={user}>
      <SettingsClient user={user}/>
    </AppShell>);
}
