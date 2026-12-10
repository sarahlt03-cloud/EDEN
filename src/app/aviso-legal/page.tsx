import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";

export default async function AvisoLegalPage() {
  const locale = await getLocale();

  return (
    <main className="relative min-h-screen bg-[#080808] px-6 py-16 text-[#f2ecdc]">
      <div className="absolute right-6 top-6">
        <LanguageSwitcher locale={locale} />
      </div>
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-[#d7ad45] hover:text-[#f2d879]">
          EDEN
        </Link>
        <h1 className="mt-8 text-4xl font-semibold">{t(locale, "legal.title")}</h1>
        <p className="mt-6 leading-8 text-[#b7ad98]">
          {t(locale, "legal.body")}
        </p>
      </article>
    </main>
  );
}
