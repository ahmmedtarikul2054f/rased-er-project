import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { AppShell } from "@/components/AppShell";
import { SocialSellModule } from "@/components/SocialSellModule";

export default async function FacebookSellPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await getSiteSettings();
  const cfg = settings.platformConfigs?.facebook || {};

  return (
    <AppShell user={user}>
      <SocialSellModule
        platform="facebook"
        rate={settings.rates.facebook}
        projectPassword={cfg.password || settings.projectPassword}
        noticeText={cfg.notice || ""}
        guideUrl={settings.guideLinks.facebook}
        showVideo={Boolean(cfg.showVideo)}
        customFields={cfg.customFields || []}
      />
    </AppShell>
  );
}
