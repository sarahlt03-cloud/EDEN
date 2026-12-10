import { requireManagerContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getIntlLocale, t } from "@/lib/translations";
import { CatalogSettings } from "./catalog-settings";
import { StaffManagement } from "./staff-management";
import { InvitationManager } from "./invitation-manager";

export default async function SettingsPage() {
  const { supabase, club, profile } = await requireManagerContext();
  const locale = await getLocale();
  const [clubResult, staffResult, categoryResult] = await Promise.all([
    supabase
      .from("clubs")
      .select("name, slug, email, status, created_at, currency")
      .eq("id", club.id)
      .single(),
    supabase
      .from("profiles")
      .select("id, full_name, username, active")
      .eq("club_id", club.id)
      .eq("role", "empleado")
      .order("full_name", { ascending: true }),
    supabase
      .from("product_categories")
      .select("id, name")
      .eq("club_id", club.id)
      .eq("active", true)
      .order("name", { ascending: true }),
  ]);

  if (clubResult.error) {
    console.error("Club settings load failed", clubResult.error);
    throw new Error(t(locale, "settings.loadError"));
  }
  if (staffResult.error) {
    console.error("Staff list load failed", staffResult.error);
    throw new Error(t(locale, "settings.staffLoadError"));
  }
  if (categoryResult.error) {
    console.error("Product category list load failed", categoryResult.error);
    throw new Error(t(locale, "settings.categoryLoadError"));
  }

  const ownClub = clubResult.data;
  const fields = [
    [t(locale, "settings.club"), ownClub.name],
    [t(locale, "settings.slug"), ownClub.slug],
    [t(locale, "settings.email"), ownClub.email || t(locale, "settings.noEmail")],
    [t(locale, "settings.username"), profile.username || t(locale, "settings.pendingUsername")],
    [t(locale, "settings.accountStatus"), ownClub.status === "activo" ? t(locale, "settings.active") : t(locale, "settings.suspended")],
    [
      t(locale, "settings.created"),
      new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "long" }).format(
        new Date(ownClub.created_at),
      ),
    ],
  ];

  return (
    <div className="space-y-7">
      <header>
        <p className="eden-kicker">
          {t(locale, "settings.eyebrow")}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">{t(locale, "settings.title")}</h1>
        <p className="mt-2 text-base leading-7 text-[#b7ad98]">
          {t(locale, "settings.description")}
        </p>
      </header>

      <section className="eden-panel max-w-3xl rounded-2xl p-5 sm:p-7">
        <h2 className="text-xl font-semibold text-[#f2ecdc]">{t(locale, "settings.clubAccount")}</h2>
        <dl className="mt-5 divide-y divide-[#302814]">
          {fields.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-4 sm:grid-cols-[minmax(160px,0.7fr)_1fr] sm:gap-6">
              <dt className="text-sm text-[#b7ad98]">{label}</dt>
              <dd className="break-words text-base font-medium text-[#f2ecdc]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <InvitationManager locale={locale} />
      <StaffManagement staff={staffResult.data} locale={locale} />
      <CatalogSettings
        categories={categoryResult.data}
        currency={ownClub.currency}
        locale={locale}
      />
    </div>
  );
}
