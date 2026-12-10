import { getAppContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";
import { PasswordForm } from "./password-form";

export default async function AccountPage() {
  const { profile } = await getAppContext();
  const locale = await getLocale();

  return (
    <div className="max-w-2xl space-y-7">
      <header>
        <p className="eden-kicker">{profile.full_name}</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">
          {t(locale, "account.title")}
        </h1>
        <p className="mt-2 text-base leading-7 text-[#b7ad98]">
          {t(locale, "account.description")}
        </p>
      </header>
      <section className="eden-panel rounded-2xl p-5 sm:p-7">
        <PasswordForm locale={locale} />
      </section>
    </div>
  );
}
