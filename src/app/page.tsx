import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";

export default async function Home() {
  const locale = await getLocale();

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#080808] text-[#f2ecdc]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-52 -top-56 -z-10 size-[44rem] rounded-full bg-[#d7ad45]/[0.09] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-72 -left-48 -z-10 size-[38rem] rounded-full bg-[#9f7024]/[0.06] blur-3xl"
      />

      <header className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-5 sm:px-8 lg:px-10">
        <Link href="/" aria-label="EDEN" className="shrink-0">
          <Image
            src="/eden/eden-logo-lockup.png"
            alt="EDEN"
            width={840}
            height={300}
            priority
            className="h-auto w-36 mix-blend-screen sm:w-44"
          />
        </Link>
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden sm:block">
            <LanguageSwitcher locale={locale} />
          </div>
          <Link
            href="/privacidad"
            className="hidden text-sm text-[#b7ad98] transition hover:text-[#f2d879] sm:inline"
          >
            {t(locale, "home.privacy")}
          </Link>
          <Link
            href="/login"
            className="eden-primary-button eden-header-login min-h-10 rounded-full px-5 py-2 text-sm"
          >
            {t(locale, "home.access")}
          </Link>
          <div className="sm:hidden">
            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      </header>

      <section className="mx-auto flex min-h-[calc(100svh-96px)] max-w-7xl items-center px-5 pb-16 pt-8 sm:px-8 lg:px-10 lg:pb-24 lg:pt-12">
        <div className="max-w-4xl">
          <p className="eden-kicker">{t(locale, "home.eyebrow")}</p>
          <h1 className="mt-6 font-serif text-5xl font-medium leading-[1.05] tracking-[-0.035em] text-[#f5efdf] sm:text-6xl lg:text-7xl">
            {t(locale, "home.heading")}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#b7ad98] sm:text-xl">
            {t(locale, "home.description")}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="eden-primary-button rounded-full px-7 py-3"
            >
              {t(locale, "home.access")}
              <span aria-hidden="true" className="ml-2 text-lg">↗</span>
            </Link>
            <Link
              href="/aviso-legal"
              className="eden-secondary-button rounded-full px-6 py-3"
            >
              {t(locale, "home.legal")}
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-[#d7ad45]/10 px-5 py-6 text-xs text-[#786e5b] sm:px-8 lg:px-10">
        <span>EDEN · {t(locale, "shell.clubManagement")}</span>
        <div className="flex gap-5">
          <Link className="transition hover:text-[#f2d879]" href="/privacidad">
            {t(locale, "home.privacy")}
          </Link>
          <Link className="transition hover:text-[#f2d879]" href="/aviso-legal">
            {t(locale, "home.legal")}
          </Link>
        </div>
      </footer>
    </main>
  );
}
