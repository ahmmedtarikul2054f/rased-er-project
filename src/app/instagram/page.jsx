import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getSiteSettings } from "@/lib/settings";
import { AppShell } from "@/components/AppShell";
import { SocialSellModule } from "@/components/SocialSellModule";

export default async function InstagramSellPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await getSiteSettings();
  const cfg = settings.platformConfigs?.instagram || {};

  return (
    <AppShell user={user}>
      <SocialSellModule
        platform="instagram"
        rate={settings.rates.instagram}
        projectPassword={cfg.password || settings.projectPassword}
        noticeText={cfg.notice || ""}
        guideUrl={settings.guideLinks.instagram}
        showVideo={Boolean(cfg.showVideo)}
        customFields={cfg.customFields || []}
      />
    </AppShell>
  );
}
