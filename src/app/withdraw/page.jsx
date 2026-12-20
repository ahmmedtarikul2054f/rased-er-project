import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { AppShell } from "@/components/AppShell";
import { WithdrawClient } from "./WithdrawClient";
export default async function WithdrawPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    const settings = await getSiteSettings();
    return (<AppShell user={user}>
      <WithdrawClient initialBalance={user.balance} initialSettings={settings.withdrawalSettings}/>
    </AppShell>);
}
