import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { AppShell } from "@/components/AppShell";
import { ReferClient } from "./ReferClient";
export default async function ReferPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    const settings = await getSiteSettings();
    return (<AppShell user={user}>
      <ReferClient referralCode={user.referralCode} referralBonus={settings.referralBonus}/>
    </AppShell>);
}
