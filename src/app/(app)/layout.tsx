import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { getAppContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";

function AppLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#080808] text-[#d7cebb]">
      EDEN
    </main>
  );
}

async function AuthenticatedApp({ children }: { children: ReactNode }) {
  const context = await getAppContext();
  const locale = await getLocale();

  return (
    <AppShell
      clubName={context.club?.name ?? t(locale, "shell.clubManagement")}
      profileName={context.profile.full_name}
      username={context.profile.username ?? t(locale, "shell.administration")}
      isSuperadmin={context.profile.role === "superadmin"}
      isManager={context.profile.role === "administrador"}
      locale={locale}
    >
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </Suspense>
  );
}
