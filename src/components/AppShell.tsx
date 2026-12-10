"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { logout } from "@/app/app-actions";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { t, type Locale, type TranslationKey } from "@/lib/translations";

type NavItem = {
  label: TranslationKey;
  href: string;
  icon:
    | "overview"
    | "members"
    | "settings"
    | "clubs"
    | "sales"
    | "inventory"
    | "finance"
    | "insights";
};

function NavIcon({ name }: { name: NavItem["icon"] }) {
  const shared = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
  };

  if (name === "overview") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></svg>;
  }
  if (name === "members") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20v-1.6a5.5 5.5 0 0 1 11 0V20zM16 5.2a3.2 3.2 0 0 1 0 6.1M17 14.2a5.5 5.5 0 0 1 3.5 5.1V20" /></svg>;
  }
  if (name === "settings") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1.9-1.5 2.6-1.4-.5a7.8 7.8 0 0 1-1.5.9l-.2 1.5h-3l-.2-1.5a7.8 7.8 0 0 1-1.5-.9l-1.4.5-1.5-2.6 1.1-.9a7 7 0 0 1 0-1.8l-1.1-.9 1.5-2.6 1.4.5a7.8 7.8 0 0 1 1.5-.9l.2-1.5h3l.2 1.5a7.8 7.8 0 0 1 1.5.9l1.4-.5 1.5 2.6-1.1.9a7 7 0 0 1 0 1.8z" transform="translate(-1 -1)" /></svg>;
  }
  if (name === "inventory") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}><path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5 12 12l8.5-4.5M12 12v9M8 5.2l8.5 4.5" /></svg>;
  }
  if (name === "sales" || name === "insights") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}><path d="M4 19.5h16M6.5 16v-4M11.5 16V6M16.5 16V9M21 16V4" /></svg>;
  }
  if (name === "finance") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="M3.5 9h17M7 14h4" /></svg>;
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}><path d="M3.5 20V7.5L12 3l8.5 4.5V20zM8 20v-6h8v6M7.5 9.5h.1M12 9.5h.1M16.5 9.5h.1" /></svg>;
}

function Navigation({
  items,
  pathname,
  locale,
  onNavigate,
  isManager,
}: {
  items: NavItem[];
  pathname: string;
  locale: Locale;
  onNavigate?: () => void;
  isManager: boolean;
}) {
  const visibleItems = items.filter(({ href }) => href !== "/ajustes" || isManager);
  return visibleItems.map(({ label, href, icon }) => {
    const active = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition ${
          active
            ? "border border-[#91ad70]/30 bg-[#91ad70]/10 font-semibold text-[#c1d9a5] shadow-[inset_3px_0_0_#91ad70]"
            : "border border-transparent text-[#c6bead] hover:bg-white/[0.04] hover:text-[#fffaf0]"
        }`}
      >
        <span className={`size-5 shrink-0 ${active ? "text-[#c1d9a5]" : "text-[#d7ad45]"}`}>
          <NavIcon name={icon} />
        </span>
        {t(locale, label)}
      </Link>
    );
  });
}

const GREETINGS: Record<Locale, string> = {
  es: "¡Hola, {name}! Que tengas un gran día",
  en: "Hello, {name}! Have a great day",
  fr: "Bonjour, {name} ! Excellente journée",
  ru: "Здравствуйте, {name}! Отличного дня",
} as Record<Locale, string>;

export function AppShell({
  children,
  clubName,
  profileName,
  username,
  isSuperadmin,
  isManager,
  locale,
}: {
  children: ReactNode;
  clubName: string;
  profileName: string;
  username: string;
  isSuperadmin: boolean;
  isManager: boolean;
  locale: Locale;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const items: NavItem[] = isSuperadmin
    ? [{ label: "nav.clubs", href: "/superadmin", icon: "clubs" }]
    : [
        { label: "nav.dashboard", href: "/dashboard", icon: "overview" },
        { label: "nav.sales", href: "/ventas", icon: "sales" },
        { label: "nav.members", href: "/socios", icon: "members" },
        { label: "nav.inventory", href: "/inventario", icon: "inventory" },
        { label: "nav.finance", href: "/finanzas", icon: "finance" },
        { label: "nav.insights", href: "/insights", icon: "insights" },
        ...(isManager
          ? [{ label: "nav.settings" as const, href: "/ajustes", icon: "settings" as const }]
          : []),
      ];
  const displayName = profileName || username;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="min-h-screen bg-[#080808] text-[#f2ecdc]">
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-[#d7ad45]/15 bg-[#0b0a08]/95 px-4 py-6 shadow-[18px_0_60px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-transform md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link href={isSuperadmin ? "/superadmin" : "/dashboard"} className="mb-8 block border-b border-[#d7ad45]/15 px-2 pb-5">
          <Image
            src="/eden/eden-logo-lockup.png"
            alt="EDEN"
            width={840}
            height={300}
            className="h-auto w-full max-w-[170px] mix-blend-screen"
          />
        </Link>
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#988d76]">
          {isSuperadmin
            ? t(locale, "shell.administration")
            : t(locale, "shell.yourSpace")}
        </p>
        <nav className="space-y-1">
          <Navigation items={items} pathname={pathname} locale={locale} isManager={isManager} />
        </nav>
        <div className="mt-auto border-t border-[#d7ad45]/15 pt-4">
          <LanguageSwitcher locale={locale} />
        </div>
      </aside>

      {mobileOpen && (
        <button
          aria-label={t(locale, "shell.closeMenu")}
          className="fixed inset-0 z-20 bg-black/70 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 flex min-h-[76px] items-center justify-between gap-4 border-b border-[#d7ad45]/15 bg-[#0b0a08]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="rounded-lg border border-[#453719] px-3 py-2 text-[#d7ad45] md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={t(locale, "shell.openMenu")}
            >
              ☰
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#988d76]">
                {isSuperadmin
                  ? t(locale, "shell.ownerPanel")
                  : (GREETINGS[locale] ?? GREETINGS.es).replace(
                      "{name}",
                      displayName.split(/\s+/)[0],
                    )}
              </p>
              <p className="truncate text-base font-semibold text-[#f2ecdc] sm:text-lg">
                {clubName}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="md:hidden">
              <LanguageSwitcher locale={locale} />
            </div>
            <details className="group relative">
              <summary
                aria-label={t(locale, "shell.accountMenu")}
                className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-[#91ad70]/35 bg-[#91ad70]/10 text-sm font-bold text-[#c1d9a5] transition hover:bg-[#91ad70]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c1d9a5]"
              >
                {initials}
              </summary>
              <div className="absolute right-0 top-full z-30 mt-3 w-56 rounded-xl border border-[#91ad70]/25 bg-[#11120f] p-2 shadow-2xl">
                <div className="border-b border-white/10 px-3 py-2">
                  <p className="truncate text-sm font-semibold text-[#f2ecdc]">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-[#b7ad98]">@{username}</p>
                </div>
                <Link
                  href="/cuenta"
                  className="mt-1 block rounded-lg px-3 py-2 text-sm text-[#d7cebb] hover:bg-white/[0.05] hover:text-[#c1d9a5]"
                >
                  {t(locale, "shell.account")}
                </Link>
                <form action={logout}>
                  <button className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#d7cebb] hover:bg-white/[0.05] hover:text-[#c1d9a5]">
                    {t(locale, "shell.logout")}
                  </button>
                </form>
              </div>
            </details>
            <div className="hidden max-w-40 sm:block">
              <p className="truncate text-sm font-semibold">{displayName}</p>
              <p className="truncate text-xs text-[#b7ad98]">@{username}</p>
            </div>
          </div>
        </header>

        <nav className="flex gap-2 overflow-x-auto border-b border-[#d7ad45]/10 bg-[#0b0a08]/70 px-4 py-3 md:hidden">
          <Navigation
            items={items}
            pathname={pathname}
            locale={locale}
            isManager={isManager}
            onNavigate={() => setMobileOpen(false)}
          />
        </nav>
        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
