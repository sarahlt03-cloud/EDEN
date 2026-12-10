import { MemberForm } from "./member-form";
import { requireClubContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { countLabel, getIntlLocale, t } from "@/lib/translations";

export default async function MembersPage() {
  const { supabase, club } = await requireClubContext();
  const locale = await getLocale();
  const { data: members, error } = await supabase
    .from("members")
    .select("id, full_name, email, phone, member_number, status, joined_at")
    .order("full_name", { ascending: true });

  if (error) {
    console.error("Member list load failed", error);
    throw new Error(t(locale, "members.loadError"));
  }

  return (
    <div className="space-y-7">
      <header>
        <p className="eden-kicker">
          {club.name}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">{t(locale, "members.title")}</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-[#b7ad98]">
          {t(locale, "members.description")}
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]">
        <section className="eden-panel min-w-0 rounded-2xl p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#f2ecdc]">{t(locale, "members.list")}</h2>
              <p className="mt-1 text-sm text-[#b7ad98]">
                {countLabel(locale, "member", members.length)}
              </p>
            </div>
          </div>
          {members.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d7ad45]/25 bg-black/10 px-5 py-10 text-center">
              <p className="font-medium text-[#f2ecdc]">{t(locale, "members.emptyTitle")}</p>
              <p className="mt-2 text-sm leading-6 text-[#b7ad98]">
                {t(locale, "members.emptyDescription")}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#453719] text-xs uppercase tracking-[0.12em] text-[#b7ad98]">
                    <th scope="col" className="px-3 py-3 font-semibold">{t(locale, "members.columnName")}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{t(locale, "members.columnNumber")}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{t(locale, "members.columnJoined")}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{t(locale, "members.columnStatus")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#302814]">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-white/[0.025]">
                      <td className="px-3 py-4">
                        <p className="font-semibold text-[#f2ecdc]">{member.full_name}</p>
                        <p className="mt-1 text-xs text-[#b7ad98]">
                          {member.email || member.phone || t(locale, "members.noContact")}
                        </p>
                      </td>
                      <td className="px-3 py-4 text-[#d7cebb]">
                        {member.member_number || "—"}
                      </td>
                      <td className="px-3 py-4 text-[#d7cebb]">
                        {new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "medium" }).format(
                          new Date(`${member.joined_at}T12:00:00`),
                        )}
                      </td>
                      <td className="px-3 py-4">
                        <span className="inline-flex rounded-full border border-[#91ad70]/50 bg-[#91ad70]/10 px-2.5 py-1 text-xs font-medium text-[#c1d9a5]">
                          {member.status === "activo"
                            ? t(locale, "members.statusActive")
                            : member.status === "pendiente"
                              ? t(locale, "members.statusPending")
                              : member.status === "inactivo"
                                ? t(locale, "members.statusInactive")
                                : member.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <MemberForm locale={locale} />
      </div>
    </div>
  );
}
