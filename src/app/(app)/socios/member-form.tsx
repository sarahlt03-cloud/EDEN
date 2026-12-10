"use client";

import { useActionState } from "react";
import { createMember, type MemberFormState } from "./actions";
import { t, type Locale } from "@/lib/translations";

export function MemberForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState<MemberFormState, FormData>(
    createMember,
    {},
  );

  return (
    <section className="eden-panel rounded-2xl p-5 sm:p-6">
      <p className="eden-kicker">
        {t(locale, "members.newRecord")}
      </p>
      <h2 className="mt-2 text-xl font-semibold text-[#f2ecdc]">{t(locale, "members.addTitle")}</h2>
      <p className="mt-2 text-sm leading-6 text-[#b7ad98]">
        {t(locale, "members.privateData")}
      </p>

      <form action={formAction} className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "members.fullName")} <span className="text-[#d7ad45]">*</span>
          <input
            name="full_name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            className="eden-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "members.email")}
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            className="eden-input mt-2"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-[#d7cebb]">
            {t(locale, "members.phone")}
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={40}
              className="eden-input mt-2"
            />
          </label>
          <label className="block text-sm font-medium text-[#d7cebb]">
            {t(locale, "members.number")}
            <input
              name="member_number"
              maxLength={40}
              className="mt-2 min-h-11 w-full rounded-md border border-[#453719] bg-[#080808] px-3 py-2.5 text-base text-[#f2ecdc] outline-none focus:border-[#d7ad45] focus:ring-2 focus:ring-[#d7ad45]/20"
            />
          </label>
        </div>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "members.notes")}
          <textarea
            name="notes"
            rows={3}
            maxLength={1000}
            className="eden-input mt-2"
          />
        </label>
        {state.error && (
          <p role="alert" className="rounded-md border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="rounded-md border border-[#91ad70]/40 bg-[#91ad70]/10 px-3 py-2 text-sm text-[#c1d9a5]">
            {state.success}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="eden-primary-button w-full rounded-xl px-4 py-2.5"
        >
          {pending ? t(locale, "members.saving") : t(locale, "members.save")}
        </button>
      </form>
    </section>
  );
}
