import { ClubForm } from "./club-form";
import { ClubStatusButton } from "./club-status-button";
import { requireSuperadminContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { countLabel, t } from "@/lib/translations";

export default async function SuperadminPage() {
  const { supabase } = await requireSuperadminContext();
  const locale = await getLocale();
  const { data: clubs, error } = await supabase
    .from("clubs")
    .select("id, name, slug, email, status, created_at")
    .order("name", { ascending: true });

  if (error) {
    console.error("Club list load failed", error);
    throw new Error(t(locale, "superadmin.loadError"));
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="eden-kicker">
          {t(locale, "superadmin.eyebrow")}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">
          {t(locale, "superadmin.title")}
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-[#b7ad98]">
          {t(locale, "superadmin.description")}
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(340px,0.8fr)]">
        <section className="eden-panel min-w-0 rounded-2xl p-4 sm:p-6">
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-[#f2ecdc]">{t(locale, "superadmin.accounts")}</h2>
            <p className="mt-1 text-sm text-[#b7ad98]">
              {countLabel(locale, "club", clubs.length)}
            </p>
          </div>
          {clubs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#453719] px-5 py-10 text-center text-sm text-[#b7ad98]">
              {t(locale, "superadmin.empty")}
            </div>
          ) : (
            <div className="space-y-3">
              {clubs.map((club) => (
                <article
                  key={club.id}
                  className="eden-panel flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
                >
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-[#f2ecdc]">{club.name}</h3>
                    <p className="mt-1 truncate text-sm text-[#b7ad98]">
                      @{club.slug} · {club.email || t(locale, "superadmin.noEmail")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        club.status === "activo"
                          ? "border-[#91ad70]/50 bg-[#91ad70]/10 text-[#c1d9a5]"
                          : "border-red-900/70 bg-red-950/30 text-red-300"
                      }`}
                    >
                      {club.status === "activo"
                        ? t(locale, "superadmin.active")
                        : t(locale, "superadmin.suspended")}
                    </span>
                    <ClubStatusButton
                      clubId={club.id}
                      status={club.status}
                      locale={locale}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <ClubForm locale={locale} />
      </div>
    </div>
  );
}
