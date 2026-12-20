import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { AppShell } from "@/components/AppShell";
import { ManualVerifyClient } from "./ManualVerifyClient";
export default async function ManualVerifyPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    const settings = await getSiteSettings();
    return (<AppShell user={user}>
      <ManualVerifyClient bkashNumber={settings.bkashNumber} fee={settings.activationFee} guideUrl={settings.guideLinks.activation}/>
    </AppShell>);
}
