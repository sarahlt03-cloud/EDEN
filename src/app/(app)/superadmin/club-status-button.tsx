import { changeClubStatus } from "./actions";
import { t, type Locale } from "@/lib/translations";

export function ClubStatusButton({
  clubId,
  status,
  locale,
}: {
  clubId: string;
  status: string;
  locale: Locale;
}) {
  const nextStatus = status === "activo" ? "suspendido" : "activo";
  const label =
    nextStatus === "activo"
      ? t(locale, "superadmin.activate")
      : t(locale, "superadmin.suspend");

  return (
    <form action={changeClubStatus}>
      <input type="hidden" name="club_id" value={clubId} />
      <input type="hidden" name="status" value={nextStatus} />
      <button
        className={`min-h-10 rounded-md border px-3 text-sm font-medium transition ${
          nextStatus === "suspendido"
            ? "border-red-900/70 text-red-300 hover:bg-red-950/40"
            : "border-[#91ad70]/60 text-[#c1d9a5] hover:bg-[#91ad70]/10"
        }`}
      >
        {label}
      </button>
    </form>
  );
}
