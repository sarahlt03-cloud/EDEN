"use client";

import { useActionState } from "react";
import { createStaff, setStaffActive, type StaffFormState } from "./actions";
import { t, type Locale } from "@/lib/translations";

export type StaffMember = {
  id: string;
  full_name: string;
  username: string | null;
  active: boolean;
};

export function StaffManagement({
  staff,
  locale,
}: {
  staff: StaffMember[];
  locale: Locale;
}) {
  const [state, formAction, pending] = useActionState<StaffFormState, FormData>(
    createStaff,
    {},
  );

  return (
    <section className="eden-panel rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eden-kicker">{t(locale, "settings.staffTitle")}</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#b7ad98]">
            {t(locale, "settings.staffDescription")}
          </p>
        </div>
        <span className="rounded-full border border-[#91ad70]/40 bg-[#91ad70]/10 px-3 py-1 text-xs font-medium text-[#c1d9a5]">
          {staff.length}
        </span>
      </div>

      {staff.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-[#91ad70]/30 px-4 py-6 text-center text-sm text-[#b7ad98]">
          {t(locale, "settings.staffEmpty")}
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-[#302814]">
          {staff.map((member) => (
            <li
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-[#f2ecdc]">
                  {member.full_name}
                </p>
                <p className="mt-1 text-sm text-[#b7ad98]">
                  @{member.username ?? "—"}
                  <span
                    className={`ml-3 inline-flex rounded-full border px-2 py-0.5 text-xs ${
                      member.active
                        ? "border-[#91ad70]/40 bg-[#91ad70]/10 text-[#c1d9a5]"
                        : "border-white/15 bg-white/[0.04] text-[#b7ad98]"
                    }`}
                  >
                    {member.active
                      ? t(locale, "settings.staffActive")
                      : t(locale, "settings.staffInactive")}
                  </span>
                </p>
              </div>
              <form action={setStaffActive}>
                <input type="hidden" name="staff_id" value={member.id} />
                <input
                  type="hidden"
                  name="active"
                  value={String(!member.active)}
                />
                <button
                  type="submit"
                  className="eden-secondary-button min-h-9 rounded-lg px-3 py-1.5 text-sm"
                >
                  {member.active
                    ? t(locale, "settings.staffDeactivate")
                    : t(locale, "settings.staffReactivate")}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={formAction} className="mt-6 grid gap-4 border-t border-[#453719]/70 pt-6 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "settings.staffName")}
          <input
            name="full_name"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            className="eden-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "settings.staffEmail")}
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="eden-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "settings.staffUsername")}
          <input
            name="username"
            required
            minLength={3}
            maxLength={32}
            pattern="[a-z0-9][a-z0-9._-]{2,31}"
            autoComplete="off"
            className="eden-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "settings.staffPassword")}
          <input
            name="password"
            type="password"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
            className="eden-input mt-2"
          />
          <span className="mt-1 block text-xs text-[#9f957f]">
            {t(locale, "settings.staffPasswordHint")}
          </span>
        </label>
        {state.error && (
          <p
            role="alert"
            className="rounded-md border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300 sm:col-span-2"
          >
            {state.error}
          </p>
        )}
        {state.success && (
          <p
            role="status"
            className="rounded-md border border-[#91ad70]/40 bg-[#91ad70]/10 px-3 py-2 text-sm text-[#c1d9a5] sm:col-span-2"
          >
            {state.success}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="eden-primary-button w-full rounded-xl px-4 py-2.5 sm:col-span-2"
        >
          {pending
            ? t(locale, "settings.staffCreating")
            : t(locale, "settings.staffCreate")}
        </button>
      </form>
    </section>
  );
}
