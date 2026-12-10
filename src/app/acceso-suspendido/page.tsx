import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";

export default async function SuspendedAccessPage() {
  const locale = await getLocale();

  return (
    <main className="relative grid min-h-screen place-items-center bg-[#080808] px-5 py-12 text-[#f2ecdc]">
      <div className="absolute right-6 top-6">
        <LanguageSwitcher locale={locale} />
      </div>
      <section className="w-full max-w-lg rounded-xl border border-[#453719] bg-[#121210] p-7 text-center sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d7ad45]">
          EDEN
        </p>
        <h1 className="mt-4 text-2xl font-semibold">{t(locale, "suspended.title")}</h1>
        <p className="mt-3 text-base leading-7 text-[#b7ad98]">
          {t(locale, "suspended.description")}
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center rounded-md border border-[#453719] px-4 text-sm font-semibold text-[#f2d879] hover:border-[#d7ad45]"
        >
          {t(locale, "suspended.back")}
        </Link>
      </section>
    </main>
  );
}
