import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { TeamClient } from "./TeamClient";
export default async function ReferralTeamPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    return (<AppShell user={user}>
      <TeamClient />
    </AppShell>);
}
