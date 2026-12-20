import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { SubmissionHistoryView } from "@/components/SubmissionHistoryView";
export default async function FacebookHistoryPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    return (<AppShell user={user}>
      <SubmissionHistoryView platform="facebook" title="Facebook Sales Activity" backHref="/facebook"/>
    </AppShell>);
}
