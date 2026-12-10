"use client";

import { useActionState } from "react";
import { createClubAccount, type ClubFormState } from "./actions";
import { t, type Locale } from "@/lib/translations";

export function ClubForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState<ClubFormState, FormData>(
    createClubAccount,
    {},
  );

  return (
    <section className="eden-panel rounded-2xl p-5 sm:p-6">
      <p className="eden-kicker">
        {t(locale, "superadmin.newCustomer")}
      </p>
      <h2 className="mt-2 text-xl font-semibold text-[#f2ecdc]">{t(locale, "superadmin.createTitle")}</h2>
      <p className="mt-2 text-sm leading-6 text-[#b7ad98]">
        {t(locale, "superadmin.createDescription")}
      </p>

      <form action={formAction} className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "superadmin.clubName")}
          <input
            name="name"
            required
            minLength={2}
            maxLength={120}
            className="eden-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "superadmin.slug")}
          <input
            name="slug"
            required
            minLength={2}
            maxLength={80}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            placeholder="purple-mouse"
            className="eden-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "superadmin.email")}
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="eden-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "superadmin.username")}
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
          {t(locale, "superadmin.initialPassword")}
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
            {t(locale, "superadmin.passwordHint")}
          </span>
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
          {pending ? t(locale, "superadmin.creating") : t(locale, "superadmin.create")}
        </button>
      </form>
    </section>
  );
}
