import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { SubmissionHistoryView } from "@/components/SubmissionHistoryView";
export default async function GmailHistoryPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    return (<AppShell user={user}>
      <SubmissionHistoryView platform="gmail" title="Gmail Sales Activity" backHref="/gmail"/>
    </AppShell>);
}
