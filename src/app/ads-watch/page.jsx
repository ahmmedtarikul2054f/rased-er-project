import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { LockedPlaceholder } from "@/components/LockedPlaceholder";
export default async function AdsWatchPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    return (<AppShell user={user}>
      <LockedPlaceholder title="অ্যাড ওয়াচ (Ads Watch)" isActive={user.isActive} variant="bengali_verify"/>
    </AppShell>);
}
