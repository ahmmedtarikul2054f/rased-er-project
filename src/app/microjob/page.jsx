import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { MicrojobClient } from "./MicrojobClient";
export default async function MicrojobPage() {
    const user = await getCurrentUser();
    if (!user)
        redirect("/login");
    return (<AppShell user={user}>
      <MicrojobClient />
    </AppShell>);
}
